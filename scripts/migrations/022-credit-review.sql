-- Reject invalid duties before looking up a case. Re-check the maker at approval.
ALTER TABLE credit_cases ADD COLUMN proposed_at timestamptz;
DO $migration$
DECLARE
 old_fn text:=pg_get_functiondef('credit_operation(text,text,text,text)'::regprocedure);
 guard text:=' SELECT * INTO STRICT ticket FROM credit_cases WHERE id=target::uuid FOR UPDATE;';
 approve text:='    IF op=''credit-approve'' THEN';
BEGIN
 IF strpos(old_fn,guard)=0 OR strpos(old_fn,approve)=0 THEN RAISE EXCEPTION 'Unexpected credit schema'; END IF;
 old_fn:=replace(old_fn,guard,$guard$
 IF target !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
   OR NOT ((op='credit-check' AND duty='support') OR (op='credit-propose' AND duty='finance')
   OR (op IN ('credit-approve','credit-decline') AND checker)) THEN RAISE EXCEPTION 'Access denied'; END IF;
 -- The operations lock serializes staff. Take the owner lock before locking the receipt.
 SELECT * INTO STRICT ticket FROM credit_cases WHERE id=target::uuid;
$guard$);
 old_fn:=replace(old_fn,'maker=session_user WHERE','maker=session_user,proposed_at=clock_timestamp() WHERE');
 EXECUTE replace(old_fn,approve,approve||$approval$
      IF NOT EXISTS(SELECT 1 FROM operations_staff WHERE principal=ticket.maker AND duty='finance'
        AND revoked_at IS NULL AND duty_since<=ticket.proposed_at AND expires_at>clock_timestamp())
      THEN RAISE EXCEPTION 'Inactive requester'; END IF;
$approval$);
END $migration$;
