-- Login restrictions are independent from billing, boards and staff grants.
CREATE TABLE customer_access (
  owner_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  suspended_at timestamptz,
  version integer NOT NULL CHECK (version>0)
);
REVOKE ALL ON customer_access FROM PUBLIC;

-- Serialize issuance with suspension. Either the new session is deleted by the
-- manager's transaction or this check sees the committed suspension.
CREATE FUNCTION check_customer_session() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
  PERFORM id FROM "user" WHERE id=NEW."userId" FOR SHARE;
  IF EXISTS (SELECT FROM customer_access WHERE owner_id=NEW."userId" AND suspended_at IS NOT NULL)
    THEN RAISE EXCEPTION 'Session unavailable'; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION check_customer_session() FROM PUBLIC;
CREATE TRIGGER customer_session_guard BEFORE INSERT OR UPDATE OF "userId" ON "session"
  FOR EACH ROW EXECUTE FUNCTION check_customer_session();

-- Only called from the authenticated access branch of operate(). No raw email
-- from a live customer, Google subject, session token or private board is returned.
CREATE FUNCTION customer_operation(op text,target_id text,choice text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER STRICT
SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  result jsonb;
  source text := split_part(choice,':',1);
  segment text := split_part(choice,':',2);
  needle text := lower(substr(choice,length(source)+length(segment)+3));
  address text;
  blocked timestamptz;
  revision integer;
  reason text := split_part(choice,':',2);
BEGIN
  IF target_id<>'' AND target_id !~ '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$'
    THEN RAISE EXCEPTION 'Invalid customer'; END IF;
  IF op IN ('customers','customer') THEN
    IF source NOT IN ('local','doku-live','doku-test','xendit-live','xendit-test')
       OR segment NOT IN ('all','free','pro','expired','suspended')
       OR length(needle)>80 OR length(choice)>128
       OR (op='customer' AND (target_id='' OR segment<>'all' OR needle<>''))
      THEN RAISE EXCEPTION 'Invalid filter'; END IF;
    WITH matches AS (
      SELECT u.id,u.name,coalesce(l.alias,left(u.email,1)||'•••@'||split_part(u.email,'@',2)) AS email,
        u."createdAt" AS joined, a.suspended_at, coalesce(a.version,0) AS version,
        coalesce(l.google_subject,i.google_subject) IS NOT NULL AS google,
        access_plan.plan
      FROM "user" u
      LEFT JOIN local_identities l ON l.owner_id=u.id
      LEFT JOIN identity_profiles i ON i.owner_id=u.id
      LEFT JOIN customer_access a ON a.owner_id=u.id
      CROSS JOIN LATERAL (
        SELECT CASE WHEN bool_or(s.status IN ('paid','retrying')
          AND s.paid_through + CASE WHEN s.renewal='automatic' AND s.cancelled_at IS NULL
            THEN interval '7 days' ELSE interval '0 days' END > now()+s.clock_offset*interval '1 day')
          THEN 'pro' WHEN count(s.paid_through)>0 THEN 'expired' ELSE 'free' END AS plan
        FROM subscriptions s WHERE s.owner_id=u.id AND s.provider=source
      ) access_plan
      WHERE u."emailVerified" AND (CASE WHEN source='local' THEN l.owner_id ELSE i.owner_id END) IS NOT NULL
        AND (CASE WHEN op='customer' THEN u.id=target_id ELSE u.id>target_id END)
        AND (segment='all' OR segment=access_plan.plan OR (segment='suspended' AND a.suspended_at IS NOT NULL))
        AND (needle='' OR strpos(lower(u.name),needle)>0 OR u.id=needle
          OR strpos(lower(l.alias),needle)>0
          OR (left(needle,5)='mail:' AND substr(needle,6)=
            encode(sha256(convert_to(lower(coalesce(l.alias,u.email)),'UTF8')),'hex')))
      ORDER BY u.id LIMIT 21
    )
    SELECT CASE WHEN op='customer' THEN (
      SELECT to_jsonb(m)||jsonb_build_object('sessions',
        (SELECT count(*) FROM "session" WHERE "userId"=m.id AND "expiresAt">now()))
      FROM matches m)
      ELSE jsonb_build_object('more',(SELECT count(*)>20 FROM matches),'rows',coalesce((
        SELECT jsonb_agg(t ORDER BY t.id) FROM (
          SELECT id,name,email,plan,suspended_at FROM matches ORDER BY id LIMIT 20
        ) t),'[]'::jsonb)) END INTO result;
    IF result IS NULL THEN RAISE EXCEPTION 'Customer unavailable'; END IF;
    RETURN result;
  END IF;

  IF op NOT IN ('customer-suspend','customer-signout','customer-resume')
     OR choice !~ '^(0|[1-9][0-9]{0,9}):(request|security|policy|resolved)$'
     OR (op='customer-resume')<>(reason='resolved')
    THEN RAISE EXCEPTION 'Invalid action'; END IF;
  SELECT u.email INTO STRICT address FROM "user" u WHERE u.id=target_id AND u."emailVerified"
    AND (EXISTS(SELECT FROM identity_profiles WHERE owner_id=u.id)
      OR EXISTS(SELECT FROM local_identities WHERE owner_id=u.id)) FOR UPDATE;
  SELECT suspended_at,version INTO blocked,revision FROM customer_access WHERE owner_id=target_id;
  IF split_part(choice,':',1)<>coalesce(revision,0)::text OR (op='customer-resume')<>(blocked IS NOT NULL)
    THEN RAISE EXCEPTION 'Stale customer'; END IF;
  INSERT INTO customer_access(owner_id,suspended_at,version)
    VALUES(target_id,CASE WHEN op='customer-suspend' THEN clock_timestamp() END,coalesce(revision,0)+1)
    ON CONFLICT(owner_id) DO UPDATE SET suspended_at=excluded.suspended_at,version=excluded.version;
  DELETE FROM login_challenges WHERE target=address;
  DELETE FROM "session" WHERE "userId"=target_id;
  RETURN jsonb_build_object('ok',true);
END $$;
REVOKE ALL ON FUNCTION customer_operation(text,text,text) FROM PUBLIC;

-- Preserve the deployed grants and the existing authorization/MFA checks from 013.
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
  ELSIF op IN ('customers','customer','customer-signout','customer-suspend','customer-resume')
      AND duty_now='access' THEN
    result := customer_operation(op,target_id,choice);
    subject_id := CASE WHEN op='customers' THEN 'customers' WHEN op='customer' THEN target_id
      ELSE target_id||':'||split_part(choice,':',2) END;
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
