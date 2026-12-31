-- An approval reserves funds. Only a future provider reconciliation can prove a payout.
CREATE TABLE refund_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES cycles(order_id),
  payment_id text NOT NULL,
  request_key uuid NOT NULL,
  amount integer NOT NULL CHECK (amount>0),
  reason text NOT NULL CHECK (reason IN ('duplicate','mistake','service','other')),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','proposed','approved','rejected')),
  proposal_id uuid UNIQUE,
  proposer name,
  proposed_at timestamptz,
  evidence text CHECK (evidence ~ '^[a-f0-9]{64}$'),
  reviewer name,
  decided_at timestamptz,
  decision_evidence text CHECK (decision_evidence ~ '^[a-f0-9]{64}$'),
  rejection text CHECK (rejection IN ('policy','duplicate','evidence')),
  UNIQUE(order_id,request_key),
  CHECK (num_nonnulls(proposal_id,proposer,proposed_at,evidence)=
    CASE WHEN status='requested' THEN 0 ELSE 4 END),
  CHECK (num_nonnulls(reviewer,decided_at,decision_evidence)=
    CASE WHEN status IN ('approved','rejected') THEN 3 ELSE 0 END),
  CHECK (reviewer<>proposer AND decision_evidence<>evidence),
  CHECK ((status='rejected')=(rejection IS NOT NULL))
);
CREATE UNIQUE INDEX refund_pending ON refund_requests(order_id) WHERE status IN ('requested','proposed');
CREATE INDEX refund_queue ON refund_requests(created_at,id) WHERE status IN ('requested','proposed');
CREATE INDEX report_orders ON cycles(opened_at);
REVOKE ALL ON refund_requests FROM PUBLIC;

-- Bind the request to the original payment, even for a restricted application's direct INSERT.
CREATE FUNCTION reserve_refund() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  paid integer;
  subscription uuid;
BEGIN
  SELECT c.payment_id,s.amount,s.id INTO NEW.payment_id,paid,subscription
    FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
    WHERE c.order_id=NEW.order_id AND c.status='paid' AND c.payment_id IS NOT NULL
      AND c.completed_at IS NOT NULL AND s.currency='IDR' FOR UPDATE OF c;
  IF NOT FOUND OR EXISTS (SELECT FROM payment_reviews WHERE subscription_id=subscription
      AND (order_id=NEW.order_id OR order_id IS NULL) AND resolved_at IS NULL)
    OR NEW.amount>paid-(SELECT coalesce(sum(amount),0) FROM refund_requests
      WHERE order_id=NEW.order_id AND status<>'rejected')
  THEN RAISE EXCEPTION 'Refund unavailable' USING ERRCODE='P1201'; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION reserve_refund() FROM PUBLIC;
CREATE TRIGGER refund_reservation BEFORE INSERT ON refund_requests
  FOR EACH ROW EXECUTE FUNCTION reserve_refund();

-- A late provider-confirmed receipt identifies the payment, never the settlement.
-- Keep the review open until the usual independent settlement and reconciliation checks.
CREATE FUNCTION link_late_payment() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
  IF EXISTS (SELECT FROM receipts WHERE cycle_id=NEW.id AND event='payment_session.completed') THEN
    UPDATE payment_reviews SET payment_id=NEW.payment_id
    WHERE subscription_id=NEW.subscription_id AND order_id=NEW.order_id AND reason='unknown-session'
      AND payment_id IS NULL AND resolved_at IS NULL;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION link_late_payment() FROM PUBLIC;
CREATE TRIGGER late_payment AFTER UPDATE OF status ON cycles
  FOR EACH ROW WHEN (NEW.status='paid' AND NEW.payment_id IS NOT NULL AND NEW.provider_session_id IS NOT NULL)
  EXECUTE FUNCTION link_late_payment();
UPDATE payment_reviews r SET payment_id=c.payment_id FROM cycles c
  WHERE r.subscription_id=c.subscription_id AND r.order_id=c.order_id AND r.reason='unknown-session'
    AND r.payment_id IS NULL AND r.resolved_at IS NULL AND c.status='paid'
    AND c.payment_id IS NOT NULL AND c.provider_session_id IS NOT NULL
    AND EXISTS (SELECT FROM receipts WHERE cycle_id=c.id AND event='payment_session.completed');

-- Internal only. operate() supplies the per-action MFA check, serialization and audit.
CREATE FUNCTION refund_operation(op text,target_id text,choice text,proof text)
RETURNS jsonb LANGUAGE plpgsql STRICT SECURITY INVOKER
SET search_path = pg_catalog, public, pg_temp SET timezone = 'UTC' AS $$
DECLARE
  duty_now text;
  report_end timestamptz := clock_timestamp();
  report_start timestamptz := report_end-interval '30 days';
  result jsonb;
  r refund_requests%ROWTYPE;
  paid_amount integer;
  subscription uuid;
  active_proposal boolean;
BEGIN
  SELECT duty INTO duty_now FROM operations_staff WHERE principal=session_user
    AND duty IN ('finance','reviewer') AND revoked_at IS NULL AND expires_at>clock_timestamp() FOR SHARE;
  IF NOT FOUND OR proof !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Access denied'; END IF;
  IF op='finance-report' AND target_id='' AND choice='' THEN
    -- Mirror billing.reconcile without writing orders or changing access. Automatic
    -- plans have seven days of grace unless cancelled, including before the first retry.
    WITH active AS (
      SELECT provider,count(DISTINCT owner_id) AS customers,
        count(DISTINCT owner_id) FILTER (WHERE renewal='manual') AS manual,
        count(DISTINCT owner_id) FILTER (WHERE renewal='automatic') AS automatic
      FROM subscriptions WHERE status IN ('paid','retrying')
        AND paid_through + CASE WHEN renewal='automatic' AND cancelled_at IS NULL
          THEN interval '7 days' ELSE interval '0 days' END > report_end + clock_offset*interval '1 day'
      GROUP BY provider
    ), orders AS (
      SELECT s.provider,s.amount,c.status,c.settlement_id,c.order_id,
        c.status='paid' AND c.payment_id IS NOT NULL AS confirmed,
        EXISTS (SELECT FROM cycles prior JOIN subscriptions history ON history.id=prior.subscription_id
          WHERE prior.owner_id=c.owner_id AND history.provider=s.provider
            AND prior.status='paid' AND prior.payment_id IS NOT NULL
            AND (prior.opened_at,prior.order_id)<(c.opened_at,c.order_id)) AS has_prior
      FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
      WHERE c.opened_at>=report_start AND c.opened_at<report_end
    ), channels AS (
      SELECT p.provider,count(o.order_id) AS orders,
        count(*) FILTER (WHERE o.confirmed) AS paid,
        count(*) FILTER (WHERE o.confirmed AND NOT o.has_prior) AS first_payments,
        count(*) FILTER (WHERE o.confirmed AND o.has_prior) AS renewals,
        coalesce(a.customers,0) AS active_customers,coalesce(a.manual,0) AS active_manual,
        coalesce(a.automatic,0) AS active_automatic,
        count(*) FILTER (WHERE o.status IN ('pending','retrying')) AS pending,
        count(*) FILTER (WHERE o.status='cancelled') AS cancelled,
        count(*) FILTER (WHERE o.status='failed') AS failed,
        coalesce(sum(o.amount) FILTER (WHERE o.confirmed),0) AS gross,
        count(o.settlement_id) FILTER (WHERE o.status='paid') AS settled,
        coalesce(sum((SELECT sum(f.amount) FROM refund_requests f
          WHERE f.order_id=o.order_id AND f.status='approved')),0) AS approved,
        (SELECT count(*) FROM payment_reviews v JOIN subscriptions s ON s.id=v.subscription_id
          WHERE s.provider=p.provider AND v.resolved_at IS NULL) AS unresolved,
        NULL AS fees,NULL AS tax,NULL AS refunded,NULL AS chargebacks,NULL AS payout,NULL AS net
      FROM (VALUES ('local'),('xendit-test'),('xendit-live')) p(provider)
      LEFT JOIN orders o ON o.provider=p.provider LEFT JOIN active a ON a.provider=p.provider
      GROUP BY p.provider,a.customers,a.manual,a.automatic
    )
    SELECT jsonb_build_object('from',report_start,'to',report_end,'currency','IDR',
      'channels',jsonb_agg(channels ORDER BY provider)) INTO result FROM channels;
    RETURN result;
  ELSIF op='refund-list' AND target_id='' AND choice='' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT f.id,f.order_id,s.provider,f.amount,s.amount AS paid,
        s.amount-(SELECT coalesce(sum(a.amount),0) FROM refund_requests a
          WHERE a.order_id=f.order_id AND a.status<>'rejected') AS remaining,
        f.reason,CASE WHEN stale THEN 'requested' ELSE f.status END AS status,
        f.created_at,c.due_at AS start,c.ends_at AS "end",c.terms_version,
        CASE WHEN NOT stale THEN f.proposer END AS proposer,
        CASE WHEN NOT stale THEN f.proposed_at END AS proposed_at,
        CASE WHEN NOT stale THEN f.evidence END AS evidence,
        CASE WHEN NOT stale THEN f.proposal_id END AS proposal_id,
        (c.status<>'paid' OR c.payment_id IS DISTINCT FROM f.payment_id OR EXISTS (
          SELECT FROM payment_reviews v WHERE v.subscription_id=c.subscription_id
            AND (v.order_id=c.order_id OR v.order_id IS NULL) AND v.resolved_at IS NULL)) AS blocked,
        f.rejection,f.decided_at
      FROM refund_requests f JOIN cycles c ON c.order_id=f.order_id
      JOIN subscriptions s ON s.id=c.subscription_id
      CROSS JOIN LATERAL (SELECT f.status='proposed' AND (f.proposed_at<=report_end-interval '24 hours'
        OR NOT EXISTS (SELECT FROM operations_staff a WHERE a.principal=f.proposer AND a.duty='finance'
          AND a.revoked_at IS NULL AND a.duty_since<=f.proposed_at AND a.expires_at>report_end)) AS stale) x
      ORDER BY CASE WHEN f.status IN ('requested','proposed') THEN 0 ELSE 1 END,
        CASE WHEN f.status IN ('requested','proposed') THEN f.created_at END,
        f.decided_at DESC,f.id LIMIT 50
    ) t;
    RETURN result;
  ELSIF op='refund-propose' AND duty_now='finance' THEN
    SELECT * INTO STRICT r FROM refund_requests
      WHERE id=target_id::uuid AND status IN ('requested','proposed') FOR UPDATE;
  ELSIF op IN ('refund-approve','refund-reject') AND duty_now='reviewer' THEN
    SELECT * INTO STRICT r FROM refund_requests
      WHERE proposal_id=target_id::uuid AND status='proposed' AND proposer<>session_user
        AND evidence<>proof FOR UPDATE;
  ELSE
    RAISE EXCEPTION 'Access denied';
  END IF;

  SELECT s.amount,c.subscription_id INTO STRICT paid_amount,subscription
    FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
    WHERE c.order_id=r.order_id AND c.status='paid' AND c.payment_id=r.payment_id FOR UPDATE OF c;
  IF EXISTS (SELECT FROM payment_reviews WHERE subscription_id=subscription AND resolved_at IS NULL
      AND (order_id=r.order_id OR order_id IS NULL))
    OR paid_amount<(SELECT sum(amount) FROM refund_requests WHERE order_id=r.order_id AND status<>'rejected')
  THEN RAISE EXCEPTION 'Refund blocked'; END IF;

  active_proposal := r.status='proposed' AND r.proposed_at>clock_timestamp()-interval '24 hours'
    AND EXISTS (SELECT FROM operations_staff WHERE principal=r.proposer AND duty='finance'
      AND duty_since<=r.proposed_at AND revoked_at IS NULL AND expires_at>clock_timestamp());
  IF op='refund-propose' AND NOT active_proposal AND choice=r.amount::text THEN
    UPDATE refund_requests SET status='proposed',proposer=session_user,proposed_at=clock_timestamp(),
      proposal_id=gen_random_uuid(),evidence=proof WHERE id=r.id RETURNING * INTO r;
  ELSIF active_proposal AND ((op='refund-approve' AND choice=r.amount::text)
      OR (op='refund-reject' AND choice IN ('policy','duplicate','evidence'))) THEN
    UPDATE refund_requests SET status=CASE WHEN op='refund-approve' THEN 'approved' ELSE 'rejected' END,
      reviewer=session_user,decision_evidence=proof,decided_at=clock_timestamp(),
      rejection=CASE WHEN op='refund-reject' THEN choice END WHERE id=r.id RETURNING * INTO r;
  ELSE
    RAISE EXCEPTION 'Invalid refund decision';
  END IF;
  RETURN jsonb_build_object('id',r.id,'status',r.status,'proposal_id',r.proposal_id);
END $$;
REVOKE ALL ON FUNCTION refund_operation(text,text,text,text) FROM PUBLIC;
