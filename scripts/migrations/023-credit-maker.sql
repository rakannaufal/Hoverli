-- The function argument "duty" identifies the checker. Qualify the maker's duty.
DO $migration$
DECLARE
 old_fn text:=pg_get_functiondef('credit_operation(text,text,text,text)'::regprocedure);
 check_maker text:='principal=ticket.maker AND duty=';
BEGIN
 IF strpos(old_fn,check_maker)=0 THEN RAISE EXCEPTION 'Missing maker guard'; END IF;
 EXECUTE replace(old_fn,check_maker,'principal=ticket.maker AND operations_staff.duty=');
END $migration$;
