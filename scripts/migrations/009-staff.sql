-- The authenticated login, never a client-supplied role, is the actor.
CREATE FUNCTION operate(op text, target_id text, choice text, proof text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER STRICT
SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  duty_now text;
  wanted text;
  p operations_proposals%ROWTYPE;
  r payment_reviews%ROWTYPE;
  result jsonb;
  subject_id text := target_id;
BEGIN
  IF length(target_id)>80 OR length(choice)>128 OR proof !~ '^[a-f0-9]{64}$'
     OR pg_catalog.clock_timestamp() - (SELECT backend_start FROM pg_catalog.pg_stat_activity WHERE pid=pg_backend_pid()) > interval '10 min' THEN
    RAISE EXCEPTION 'Invalid request or stale login';
  END IF;
  PERFORM pg_advisory_xact_lock(80432);
  SELECT duty INTO duty_now FROM operations_staff
    WHERE principal=session_user AND revoked_at IS NULL AND expires_at>clock_timestamp() FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Access denied'; END IF;
  IF op='tickets' AND duty_now='support' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT id,topic,language,created_at FROM support_tickets WHERE closed_at IS NULL
      ORDER BY created_at,id LIMIT 50) t;
  ELSIF op='ticket' AND duty_now='support' THEN
    SELECT to_jsonb(t) INTO STRICT result FROM (
      SELECT id,topic,language,message,reply_to,example_id,engine,revision FROM support_tickets
      WHERE id=target_id::uuid AND closed_at IS NULL) t;
  ELSIF op='close' AND duty_now='support' THEN
    UPDATE support_tickets SET closed_at=coalesce(closed_at,clock_timestamp())
      WHERE id=target_id::uuid RETURNING to_jsonb(closed_at) INTO STRICT result;
  ELSIF op='reviews' AND duty_now IN ('finance','reviewer') THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT case_id,reason,order_id,payment_id,created_at FROM payment_reviews
      WHERE resolved_at IS NULL ORDER BY created_at,case_id LIMIT 50) t;
  ELSIF op='audit' AND duty_now='auditor' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT * FROM operations_audit WHERE id>coalesce(nullif(target_id,'')::bigint,0)
      ORDER BY id LIMIT 100) t;
  ELSIF op='pending' AND duty_now IN ('reviewer','access') THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT * FROM operations_proposals WHERE approved_at IS NULL
      AND (action='grant')=(duty_now='access') AND created_at>clock_timestamp()-interval '24 hours'
      ORDER BY created_at DESC LIMIT 100) t;
  ELSIF op='revoke' AND duty_now='access' AND target_id<>session_user::text THEN
    UPDATE operations_staff SET revoked_at=clock_timestamp() WHERE principal::text=target_id
      RETURNING to_jsonb(principal) INTO STRICT result;
  ELSIF (op='grant' AND duty_now='access' AND target_id<>session_user::text
        AND choice IN ('support','editor','finance','access','reviewer','auditor')
        AND target_id ~ '^[a-z_][a-z0-9_]{2,62}$')
     OR (op='review' AND duty_now='finance' AND choice IN ('refunded','reconciled','no-charge')
        AND EXISTS(SELECT FROM payment_reviews WHERE case_id::text=target_id AND resolved_at IS NULL))
     OR (op='settlement' AND duty_now='finance' AND choice ~ '^txn_[a-zA-Z0-9_-]{8,100}$'
        AND EXISTS(SELECT FROM cycles WHERE order_id::text=target_id AND status='paid' AND settlement_id IS NULL))
     OR (op='release' AND duty_now='editor' AND target_id ~ '^[a-f0-9]{64}$'
        AND choice IN ('gallery','accounts','manual-test','manual-live')) THEN
    INSERT INTO operations_proposals(requester,action,target,decision,evidence)
      VALUES(session_user,op,target_id,choice,proof) RETURNING to_jsonb(id) INTO result;
  ELSIF op='approve' AND duty_now IN ('access','reviewer') THEN
    SELECT * INTO STRICT p FROM operations_proposals WHERE id=target_id::uuid
      AND approved_at IS NULL AND requester<>session_user AND created_at>clock_timestamp()-interval '24 hours'
      AND (action='grant')=(duty_now='access') FOR UPDATE;
    wanted := CASE p.action WHEN 'grant' THEN 'access' WHEN 'release' THEN 'editor' ELSE 'finance' END;
    IF NOT EXISTS (SELECT FROM operations_staff WHERE principal=p.requester AND duty=wanted
      AND revoked_at IS NULL AND expires_at>clock_timestamp()) THEN RAISE EXCEPTION 'Inactive requester'; END IF;
    IF p.action='grant' THEN
      IF p.target=session_user::text OR NOT EXISTS(SELECT FROM pg_roles WHERE rolname::text=p.target
        AND rolcanlogin AND NOT rolsuper AND NOT rolcreaterole AND NOT rolcreatedb
        AND has_function_privilege(oid,'public.operate(text,text,text,text)','EXECUTE')) THEN
        RAISE EXCEPTION 'Invalid principal';
      END IF;
      INSERT INTO operations_staff(principal,duty,expires_at)
        VALUES(p.target::name,p.decision,clock_timestamp()+interval '30 days')
        ON CONFLICT(principal) DO UPDATE SET duty=excluded.duty,expires_at=excluded.expires_at,revoked_at=NULL
        WHERE operations_staff.revoked_at IS NULL OR operations_staff.revoked_at<p.created_at;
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
    UPDATE operations_proposals SET approver=session_user,approved_at=clock_timestamp()
      WHERE id=p.id RETURNING to_jsonb(id) INTO result;
  ELSE
    RAISE EXCEPTION 'Access denied';
  END IF;
  INSERT INTO operations_audit(action,subject,reference) VALUES(op,subject_id,proof);
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION operate(text,text,text,text) FROM PUBLIC;
CREATE INDEX proposals_pending ON operations_proposals(created_at) WHERE approved_at IS NULL;
CREATE INDEX release_reviews ON operations_proposals(target,decision) WHERE action='release' AND approved_at IS NOT NULL;
