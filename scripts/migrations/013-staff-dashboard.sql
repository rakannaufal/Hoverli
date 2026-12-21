-- Existing reviewer accounts retain release review only. Finance needs a separate grant.
ALTER TABLE operations_staff ADD COLUMN review_scope text
  CHECK (review_scope IS NULL OR (duty='reviewer' AND review_scope IN ('release','finance')));
ALTER TABLE support_tickets ADD COLUMN assigned_to name, ADD COLUMN assigned_at timestamptz,
  ADD COLUMN closure varchar(120);
ALTER TABLE operations_proposals ADD COLUMN declined_at timestamptz,
  ADD COLUMN declined_by name,
  ADD CHECK ((declined_at IS NULL)=(declined_by IS NULL) AND
    (declined_at IS NULL OR (approved_at IS NULL AND declined_by<>requester)));
CREATE INDEX active_agents ON operations_staff(duty,expires_at) WHERE revoked_at IS NULL;
CREATE INDEX ticket_assignments ON support_tickets(assigned_to,created_at) WHERE closed_at IS NULL;
CREATE INDEX waiting_settlements ON cycles(completed_at,order_id)
  WHERE status='paid' AND payment_id IS NOT NULL AND settlement_id IS NULL;
CREATE INDEX open_decisions ON operations_proposals(action,target,created_at)
  WHERE approved_at IS NULL AND declined_at IS NULL;

-- The authenticated login, never a client-supplied role, is the actor.
CREATE OR REPLACE FUNCTION operate(op text, target_id text, choice text, proof text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER STRICT
SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  duty_now text;
  duty_start timestamptz;
  mandate text;
  wanted text;
  p operations_proposals%ROWTYPE;
  r payment_reviews%ROWTYPE;
  result jsonb;
  subject_id text := target_id;
BEGIN
  IF current_setting('transaction_isolation') <> 'read committed'
    OR NOT EXISTS (SELECT FROM pg_roles a WHERE a.rolname=session_user
        AND a.rolcanlogin AND NOT a.rolsuper AND NOT a.rolcreaterole AND NOT a.rolcreatedb
        AND NOT a.rolbypassrls AND NOT a.rolreplication AND NOT a.rolinherit
        AND NOT EXISTS(SELECT FROM pg_auth_members WHERE member=a.oid)
        AND NOT has_any_column_privilege(a.oid,'public.operations_mfa','INSERT,UPDATE'))
  THEN RAISE EXCEPTION 'Access denied'; END IF;
  PERFORM pg_advisory_xact_lock(80432);
  DELETE FROM operations_mfa m
    WHERE m.transaction_id=pg_current_xact_id() AND m.backend_pid=pg_backend_pid()
      AND m.principal=session_user AND m.action=op AND m.target=target_id
      AND m.decision=choice AND m.evidence=proof
      AND m.verified_at BETWEEN transaction_timestamp() AND clock_timestamp()
      AND transaction_timestamp()>clock_timestamp()-interval '10 minutes';
  IF NOT FOUND THEN RAISE EXCEPTION 'Fresh MFA required'; END IF;
  DELETE FROM operations_mfa WHERE transaction_id IN (
    SELECT transaction_id FROM operations_mfa WHERE verified_at<=clock_timestamp()-interval '10 minutes'
    ORDER BY verified_at LIMIT 100
  );
  SELECT duty,duty_since,coalesce(review_scope,'release') INTO duty_now,duty_start,mandate FROM operations_staff
    WHERE principal=session_user AND revoked_at IS NULL AND expires_at>clock_timestamp() FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Access denied'; END IF;
  IF op='session' AND target_id='' AND choice='' THEN
    SELECT jsonb_build_object('principal',session_user,'duty',duty,'scope',review_scope,
       'expires',expires_at,'since',duty_since) INTO result FROM operations_staff WHERE principal=session_user;
  ELSIF op IN ('refund-list','refund-propose','refund-approve','refund-reject','finance-report','finance-export')
      AND (duty_now='finance' OR (duty_now='reviewer' AND mandate='finance')) THEN
    result := refund_operation(CASE WHEN op='finance-export' THEN 'finance-report' ELSE op END,target_id,choice,proof);
  ELSIF op='staff' AND duty_now='access' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT principal,duty,review_scope,expires_at,revoked_at FROM operations_staff
      WHERE principal::text>target_id ORDER BY principal::text LIMIT 100) t;
  ELSIF op='support-report' AND duty_now='support' AND target_id='' AND choice='' THEN
    SELECT coalesce(jsonb_agg(summary),'[]') INTO result FROM (
      SELECT t.topic,count(*) AS open,count(*) FILTER (WHERE s.principal IS NULL) AS unassigned,
        min(t.created_at) AS oldest
      FROM support_tickets t LEFT JOIN operations_staff s ON s.principal=t.assigned_to
        AND s.duty='support' AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp() AND s.duty_since<=t.assigned_at
      WHERE t.closed_at IS NULL GROUP BY t.topic ORDER BY min(t.created_at),t.topic
    ) summary;
  ELSIF op IN ('tickets','tickets-closed') AND duty_now='support' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT id,topic,language,created_at,closed_at,s.principal AS assigned_to,coalesce(s.principal=session_user,false) AS assigned_to_me
      FROM support_tickets t LEFT JOIN operations_staff s ON s.principal=t.assigned_to
        AND s.duty='support' AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp() AND s.duty_since<=t.assigned_at
      WHERE (closed_at IS NULL)=(op='tickets')
      ORDER BY CASE WHEN op='tickets' THEN created_at END ASC,closed_at DESC,id LIMIT 50) t;
  ELSIF op='claim' AND duty_now='support' THEN
    UPDATE support_tickets t SET assigned_to=session_user,assigned_at=clock_timestamp()
      WHERE id=target_id::uuid AND closed_at IS NULL AND (
        assigned_to IS NULL OR assigned_to=session_user OR NOT EXISTS (
          SELECT FROM operations_staff WHERE principal=t.assigned_to AND duty='support' AND
            revoked_at IS NULL AND expires_at>clock_timestamp() AND duty_since<=t.assigned_at))
      RETURNING to_jsonb(t.id) INTO STRICT result;
  ELSIF op='ticket' AND duty_now='support' THEN
    SELECT to_jsonb(t) INTO STRICT result FROM (
      SELECT id,topic,language,message,reply_to,example_id,engine,revision FROM support_tickets
      WHERE id=target_id::uuid AND closed_at IS NULL AND assigned_to=session_user AND assigned_at>=duty_start) t;
  ELSIF op='close' AND duty_now='support' AND length(trim(choice)) BETWEEN 5 AND 120
    AND choice !~ '[[:cntrl:]@]|[0-9]{6}|://|/share/' THEN
    UPDATE support_tickets SET closed_at=clock_timestamp(),closure=trim(choice)
      WHERE id=target_id::uuid AND closed_at IS NULL AND assigned_to=session_user AND assigned_at>=duty_start
      RETURNING to_jsonb(closed_at) INTO STRICT result;
  ELSIF op='reopen' AND duty_now='support' THEN
    UPDATE support_tickets t SET closed_at=NULL,assigned_to=NULL,assigned_at=NULL
      WHERE id=target_id::uuid AND closed_at IS NOT NULL AND (assigned_to IS NULL OR assigned_to=session_user
        OR NOT EXISTS(SELECT FROM operations_staff WHERE principal=t.assigned_to
          AND duty='support' AND revoked_at IS NULL AND expires_at>clock_timestamp() AND duty_since<=t.assigned_at))
      RETURNING to_jsonb(id) INTO STRICT result;
  ELSIF op='unsettled' AND (duty_now='finance' OR (duty_now='reviewer' AND mandate='finance')) THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT c.order_id,c.payment_id,s.provider,s.amount,c.completed_at,
        EXISTS(SELECT FROM operations_proposals x JOIN operations_staff a ON x.requester=a.principal
          WHERE x.action='settlement' AND x.target=c.order_id::text AND x.approved_at IS NULL AND x.declined_at IS NULL
          AND x.created_at>clock_timestamp()-interval '24 hours' AND a.duty='finance' AND a.duty_since<=x.created_at
          AND a.revoked_at IS NULL AND a.expires_at>clock_timestamp()) AS pending
      FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
      WHERE c.status='paid' AND c.payment_id IS NOT NULL AND c.completed_at IS NOT NULL AND c.settlement_id IS NULL
      ORDER BY pending,c.completed_at,c.order_id LIMIT 50
    ) t;
  ELSIF op='reviews' AND (duty_now='finance' OR (duty_now='reviewer' AND mandate='finance')) THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT case_id,reason,order_id,payment_id,created_at FROM payment_reviews
      WHERE resolved_at IS NULL ORDER BY created_at,case_id LIMIT 50) t;
  ELSIF op='audit' AND duty_now='auditor' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT * FROM operations_audit WHERE id>coalesce(nullif(target_id,'')::bigint,0)
      ORDER BY id LIMIT 100) t;
  ELSIF op='pending' AND duty_now IN ('reviewer','access') THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT x.* FROM operations_proposals x JOIN operations_staff a ON a.principal=x.requester
      WHERE x.approved_at IS NULL AND x.declined_at IS NULL AND (x.action='grant')=(duty_now='access')
      AND a.duty=CASE x.action WHEN 'grant' THEN 'access' WHEN 'release' THEN 'editor' ELSE 'finance' END
      AND a.duty_since<=x.created_at AND a.revoked_at IS NULL AND a.expires_at>clock_timestamp()
      AND (duty_now='access' OR (x.action='release')=(mandate='release')) AND x.created_at>clock_timestamp()-interval '24 hours'
      ORDER BY x.created_at,x.id LIMIT 100) t;
  ELSIF op='revoke' AND duty_now='access' AND target_id<>session_user::text THEN
    UPDATE operations_staff SET revoked_at=clock_timestamp() WHERE principal::text=target_id AND revoked_at IS NULL
      RETURNING to_jsonb(principal) INTO STRICT result;
  ELSIF (op='grant' AND duty_now='access' AND target_id<>session_user::text
        AND choice IN ('support','editor','finance','access','reviewer','reviewer-finance','auditor')
        AND target_id ~ '^[a-z_][a-z0-9_]{2,62}$')
     OR (op='review' AND duty_now='finance' AND choice IN ('refunded','reconciled','no-charge')
        AND EXISTS(SELECT FROM payment_reviews WHERE case_id::text=target_id AND resolved_at IS NULL))
     OR (op='settlement' AND duty_now='finance' AND choice ~ '^txn_[a-zA-Z0-9_-]{8,100}$'
        AND EXISTS(SELECT FROM cycles WHERE order_id::text=target_id AND status='paid' AND payment_id IS NOT NULL
          AND completed_at IS NOT NULL AND settlement_id IS NULL))
     OR (op='release' AND duty_now='editor' AND target_id ~ '^[a-f0-9]{64}$'
        AND choice IN ('gallery','accounts','manual-test','manual-live')) THEN
    IF EXISTS (SELECT FROM operations_proposals x JOIN operations_staff a ON a.principal=x.requester
        WHERE x.action=op AND x.target=target_id AND (op<>'release' OR x.decision=choice)
          AND x.approved_at IS NULL AND x.declined_at IS NULL AND x.created_at>clock_timestamp()-interval '24 hours'
          AND a.duty=duty_now AND a.duty_since<=x.created_at AND a.revoked_at IS NULL AND a.expires_at>clock_timestamp())
    THEN RAISE EXCEPTION 'Already proposed'; END IF;
    INSERT INTO operations_proposals(requester,action,target,decision,evidence,created_at)
      VALUES(session_user,op,target_id,choice,proof,clock_timestamp()) RETURNING to_jsonb(id) INTO result;
  ELSIF op IN ('approve','decline') AND duty_now IN ('access','reviewer') THEN
    SELECT * INTO STRICT p FROM operations_proposals WHERE id=target_id::uuid
      AND approved_at IS NULL AND requester<>session_user AND created_at>clock_timestamp()-interval '24 hours'
      AND declined_at IS NULL AND (action='grant')=(duty_now='access')
      AND (duty_now='access' OR (action='release')=(mandate='release')) FOR UPDATE;
    wanted := CASE p.action WHEN 'grant' THEN 'access' WHEN 'release' THEN 'editor' ELSE 'finance' END;
    IF NOT EXISTS (SELECT FROM operations_staff WHERE principal=p.requester AND duty=wanted AND duty_since<=p.created_at
      AND revoked_at IS NULL AND expires_at>clock_timestamp()) THEN RAISE EXCEPTION 'Inactive requester'; END IF;
    IF p.action='grant' AND p.target=session_user::text THEN RAISE EXCEPTION 'Access denied'; END IF;
    IF op='decline' THEN
      UPDATE operations_proposals SET declined_by=session_user,declined_at=clock_timestamp()
        WHERE id=p.id RETURNING to_jsonb(id) INTO result;
    ELSIF p.action='grant' THEN
      IF NOT EXISTS(SELECT FROM pg_roles WHERE rolname::text=p.target
        AND rolcanlogin AND NOT rolsuper AND NOT rolcreaterole AND NOT rolcreatedb
        AND NOT rolbypassrls AND NOT rolreplication AND NOT rolinherit
        AND NOT EXISTS(SELECT FROM pg_auth_members WHERE member=pg_roles.oid)
        AND NOT has_any_column_privilege(oid,'public.operations_mfa','INSERT,UPDATE')
        AND has_function_privilege(oid,'public.operate(text,text,text,text)','EXECUTE')) THEN
        RAISE EXCEPTION 'Invalid principal';
      END IF;
      INSERT INTO operations_staff(principal,duty,expires_at,review_scope)
        VALUES(p.target::name,CASE WHEN p.decision='reviewer-finance' THEN 'reviewer' ELSE p.decision END,
          clock_timestamp()+interval '30 days',CASE WHEN p.decision='reviewer-finance' THEN 'finance' END)
        ON CONFLICT(principal) DO UPDATE SET duty=excluded.duty,review_scope=excluded.review_scope,expires_at=excluded.expires_at,revoked_at=NULL,
          duty_since=clock_timestamp()
        WHERE operations_staff.duty_since<p.created_at AND
          (operations_staff.revoked_at IS NULL OR operations_staff.revoked_at<p.created_at);
      IF NOT FOUND THEN RAISE EXCEPTION 'Grant revoked'; END IF;
    ELSIF p.action='review' THEN
      SELECT * INTO STRICT r FROM payment_reviews WHERE case_id=p.target::uuid AND resolved_at IS NULL FOR UPDATE;
      -- A decision records provider evidence. It can never create a paid period.
      IF p.decision='reconciled' AND NOT EXISTS(SELECT FROM cycles WHERE order_id=r.order_id
         AND status='paid' AND payment_id=r.payment_id AND settlement_id IS NOT NULL) THEN
         RAISE EXCEPTION 'Paid receipt required';
      END IF;
      IF p.decision IN ('no-charge','refunded') AND EXISTS(SELECT FROM cycles WHERE order_id=r.order_id
         AND status='paid' AND (r.payment_id IS NULL OR payment_id=r.payment_id)) THEN
         RAISE EXCEPTION 'Entitlement adjustment required';
      END IF;
      UPDATE payment_reviews SET resolved_at=clock_timestamp(),decision=p.decision WHERE case_id=r.case_id;
    ELSIF p.action='settlement' THEN
      UPDATE cycles SET settlement_id=p.decision,settled_at=clock_timestamp()
        WHERE order_id=p.target::uuid AND payment_id IS NOT NULL AND status='paid' AND settlement_id IS NULL;
      IF NOT FOUND THEN RAISE EXCEPTION 'Unmatched payment'; END IF;
    END IF;
    IF op='approve' THEN
      UPDATE operations_proposals SET approver=session_user,approved_at=clock_timestamp()
        WHERE id=p.id RETURNING to_jsonb(id) INTO result;
    END IF;
  ELSE
    RAISE EXCEPTION 'Access denied';
  END IF;
  INSERT INTO operations_audit(action,subject,reference) VALUES(op,subject_id,proof);
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION operate(text,text,text,text) FROM PUBLIC;


-- Web processes can check a particular decision but cannot enumerate staff.
CREATE OR REPLACE FUNCTION release_approved(artifact text, scope text, proof text)
RETURNS boolean LANGUAGE sql STABLE STRICT SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp AS $$
 SELECT EXISTS(
    SELECT 1 FROM operations_proposals p
      JOIN operations_staff e ON p.requester=e.principal
      JOIN operations_staff r ON p.approver=r.principal
    WHERE p.action='release' AND p.target=artifact AND p.decision=scope AND p.evidence=proof
      AND e.duty_since<=p.created_at AND r.duty_since<=p.approved_at
      AND p.approved_at>now()-interval '30 days' AND p.approver<>p.requester
      AND e.duty='editor' AND r.duty='reviewer' AND coalesce(r.review_scope,'release')='release'
      AND least(e.expires_at,r.expires_at)>now() AND e.revoked_at IS NULL AND r.revoked_at IS NULL
 );
$$;
REVOKE ALL ON FUNCTION release_approved(text,text,text) FROM PUBLIC;
