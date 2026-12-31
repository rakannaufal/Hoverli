-- Ticket-scoped support access. No filenames, customer identity or free text.
CREATE TABLE credit_cases(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id text NOT NULL,
 request_key uuid NOT NULL,
 reason text NOT NULL CHECK (reason IN ('duplicate','unavailable','incorrect')),
 created_at timestamptz NOT NULL DEFAULT now(),
 state text NOT NULL DEFAULT 'open' CHECK(state IN ('open','checked','proposed','approved','declined')),
 support_by name,
 maker name,
 reviewer name,
 decided_at timestamptz,
 UNIQUE(owner_id,request_key),
 FOREIGN KEY(owner_id,request_key) REFERENCES recognition_usage ON DELETE CASCADE,
 CHECK(maker IS NULL OR maker IS DISTINCT FROM reviewer),
 CHECK(state<>'approved' OR (maker IS NOT NULL AND reviewer IS NOT NULL))
);
CREATE INDEX credit_queue ON credit_cases(state,created_at);
REVOKE ALL ON credit_cases FROM PUBLIC;

CREATE FUNCTION credit_operation(op text,target text,duty text,mandate text) RETURNS jsonb
LANGUAGE plpgsql SET search_path=pg_catalog,public,pg_temp AS $$
DECLARE
 ticket credit_cases%ROWTYPE;
 items jsonb;
 checker boolean:=duty='reviewer' AND mandate='finance';
BEGIN
 IF op='credit-list' AND target='' AND (duty IN ('support','finance','auditor') OR checker) THEN
   SELECT coalesce(jsonb_agg(r),'[]'::jsonb) INTO items FROM (
    SELECT c.id, c.created_at, c.state,c.reason,u.kind,u.tier,u.created_at AS used_at,u.reversed_at
    FROM credit_cases c JOIN recognition_usage u USING(owner_id,request_key)
    WHERE u.created_at>now()-interval '90 days' AND (duty='auditor' OR
       (u.reversed_at IS NULL AND ((duty='support' AND c.state='open') OR
        (duty='finance' AND c.state='checked') OR (checker AND c.state='proposed'))))
    ORDER BY CASE WHEN duty='auditor' THEN c.created_at END DESC,c.created_at,c.id LIMIT 50
   ) r;
   RETURN items;
 END IF;
 SELECT * INTO STRICT ticket FROM credit_cases WHERE id=target::uuid FOR UPDATE;
 PERFORM pg_advisory_xact_lock(hashtextextended(ticket.owner_id,0));
 PERFORM 1 FROM recognition_usage WHERE owner_id=ticket.owner_id AND request_key=ticket.request_key
    AND reversed_at IS NULL AND created_at>now()-interval '90 days' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Not available'; END IF;
 IF op='credit-check' AND duty='support' AND ticket.state='open' THEN
    UPDATE credit_cases SET state='checked',support_by=session_user WHERE id=ticket.id;
 ELSIF op='credit-propose' AND duty='finance' AND ticket.state='checked' AND ticket.support_by<>session_user THEN
    UPDATE credit_cases SET state='proposed',maker=session_user WHERE id=ticket.id;
 ELSIF op IN ('credit-approve','credit-decline') AND checker AND ticket.state='proposed'
        AND session_user<>ticket.maker AND session_user<>ticket.support_by THEN
    IF op='credit-approve' THEN
      UPDATE recognition_usage SET reversed_at=clock_timestamp()
        WHERE owner_id=ticket.owner_id AND request_key=ticket.request_key AND reversed_at IS NULL;
      IF NOT FOUND THEN RAISE EXCEPTION 'Not available'; END IF;
    END IF;
    UPDATE credit_cases SET state=CASE WHEN op='credit-approve' THEN 'approved' ELSE 'declined' END,
      reviewer=session_user,decided_at=clock_timestamp() WHERE id=ticket.id;
 ELSE RAISE EXCEPTION 'Access denied';
 END IF;
 RETURN to_jsonb(ticket.id);
END $$;
REVOKE ALL ON FUNCTION credit_operation(text,text,text,text) FROM PUBLIC;

-- Preserve the same transaction-bound staff proof and audit path as vouchers.
DO $migration$
DECLARE
 previous text:=pg_get_functiondef('operate(text,text,text,text)'::regprocedure);
 anchor text:='  ELSIF op=''business'' AND duty_now=''owner''';
BEGIN
 IF strpos(previous,anchor)=0 THEN RAISE EXCEPTION 'Unexpected operations schema'; END IF;
 EXECUTE replace(previous,anchor,$branch$  ELSIF op IN ('credit-list','credit-check','credit-propose','credit-approve','credit-decline') AND choice='' THEN
    result:=credit_operation(op,target_id,duty_now,mandate);
$branch$||anchor);
END $migration$;
