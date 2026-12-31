-- Approved discounts create immutable prices, so every existing settlement and
-- refund path continues to use the amount actually ordered.
CREATE TABLE vouchers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL CHECK(provider IN ('local','doku-test','doku-live','xendit-test','xendit-live')),
  code text NOT NULL CHECK(code ~ '^[A-Z0-9][A-Z0-9-]{3,23}$'),
  kind text NOT NULL CHECK(kind IN ('percent','fixed')),
  value integer NOT NULL CHECK(value BETWEEN 1 AND 182000 AND (kind='fixed' OR value<=90)),
  months integer NOT NULL CHECK(months IN (0,1,6,12)),
  quota integer NOT NULL CHECK(quota BETWEEN 1 AND 100000),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL CHECK(ends_at>starts_at AND ends_at<=starts_at+interval '366 days'),
  state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','approved','paused','rejected')),
  creator name NOT NULL DEFAULT session_user,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  reviewer name,
  reviewed_at timestamptz,
  UNIQUE(provider,code),
  CHECK(creator IS DISTINCT FROM reviewer AND (state='pending')=(reviewer IS NULL)
    AND (reviewer IS NULL)=(reviewed_at IS NULL))
);
REVOKE ALL ON vouchers FROM PUBLIC;
CREATE INDEX voucher_campaigns ON vouchers(provider,created_at DESC,id);
ALTER TABLE price_catalog ADD COLUMN voucher_id uuid REFERENCES vouchers(id),
  ADD COLUMN base_offer text REFERENCES price_catalog(offer),
  ADD UNIQUE(voucher_id,months), ADD CHECK((voucher_id IS NULL)=(base_offer IS NULL));
CREATE INDEX subscription_offer ON subscriptions(offer,owner_id) INCLUDE(status,last_cycle);

-- Pricing checks do not reserve inventory. Only checkout takes the row lock,
-- then counts again with a fresh READ COMMITTED snapshot in the same transaction.
CREATE FUNCTION voucher_price(coupon text, buyer text, base text, gateway text, reserve boolean)
RETURNS TABLE(sku text, payable integer) LANGUAGE plpgsql SECURITY DEFINER STRICT
SET search_path=pg_catalog,public,pg_temp AS $$
DECLARE v record;
BEGIN
  IF reserve THEN
    IF current_setting('transaction_isolation')<>'read committed' THEN RAISE EXCEPTION 'Isolation'; END IF;
    SELECT * INTO v FROM vouchers WHERE code=coupon AND provider=gateway FOR UPDATE;
  ELSE
    SELECT * INTO v FROM vouchers WHERE code=coupon AND provider=gateway;
  END IF;
  IF NOT FOUND OR v.state<>'approved' OR v.starts_at>clock_timestamp() OR v.ends_at<=clock_timestamp() THEN RETURN; END IF;
  IF (SELECT count(*)>=v.quota OR bool_or(s.owner_id=buyer)
      FROM price_catalog p JOIN subscriptions s USING(offer)
      WHERE p.voucher_id=v.id AND (s.status='pending' OR s.last_cycle>0)) THEN RETURN; END IF;
  RETURN QUERY SELECT p.offer,p.amount FROM price_catalog p WHERE p.voucher_id=v.id AND p.base_offer=base;
END $$;
REVOKE ALL ON FUNCTION voucher_price(text,text,text,text,boolean) FROM PUBLIC;

-- Called exclusively inside operate after its transaction-bound MFA and staff checks.
CREATE FUNCTION voucher_operation(op text, target text, payload text, duty text, scope_now text)
RETURNS jsonb LANGUAGE plpgsql STRICT SET search_path=pg_catalog,public,pg_temp AS $$
DECLARE
  v record;
  args text[]:=string_to_array(payload,'|');
  gateway text:=args[1];
  result jsonb;
  page_no integer;
BEGIN
  IF gateway IS NULL OR gateway NOT IN ('local','doku-test','doku-live','xendit-test','xendit-live')
    OR NOT (duty IN ('owner','finance','auditor','support') OR (duty='reviewer' AND scope_now='finance'))
    THEN RAISE EXCEPTION 'Access denied'; END IF;
  IF op='vouchers' AND cardinality(args)=2 AND args[2] ~ '^[0-9]{1,5}$'
    AND (target ~ '^[A-Z0-9][A-Z0-9-]{3,23}$' OR (target='' AND duty<>'support')) THEN
    page_no:=args[2]::integer;
    WITH campaigns AS (
      SELECT * FROM vouchers WHERE provider=gateway AND (target='' OR code=target)
      ORDER BY created_at DESC,id LIMIT 21 OFFSET page_no*20
    ), stats AS (
      SELECT c.*,n.reserved,n.paid,n.discount,n.sales,
        CASE WHEN state='rejected' THEN state WHEN ends_at<=clock_timestamp() THEN 'expired'
          WHEN state<>'approved' THEN state WHEN starts_at>clock_timestamp() THEN 'scheduled'
          WHEN n.reserved+n.paid>=quota THEN 'full' ELSE 'active' END AS status
      FROM campaigns c CROSS JOIN LATERAL (
        SELECT count(*) FILTER(WHERE s.status='pending' AND s.last_cycle=0) AS reserved,
          count(*) FILTER(WHERE s.last_cycle>0) AS paid,
          coalesce(sum(b.amount-s.amount) FILTER(WHERE s.last_cycle>0),0) AS discount,
          coalesce(sum(s.amount) FILTER(WHERE s.last_cycle>0),0) AS sales
        FROM price_catalog p JOIN price_catalog b ON p.base_offer=b.offer
        JOIN subscriptions s ON s.offer=p.offer WHERE p.voucher_id=c.id
      ) n
    )
    SELECT coalesce(jsonb_agg(CASE WHEN duty='support' THEN
      to_jsonb(x)-ARRAY['creator','reviewer','reviewed_at','created_at','paid','reserved','sales','discount','quota','id']
      ELSE to_jsonb(x) END ORDER BY x.created_at DESC,x.id),'[]'::jsonb) INTO result FROM stats x;
    RETURN result;
  ELSIF op='voucher-create' AND duty='finance' AND cardinality(args)=7
    AND target ~ '^[A-Z0-9][A-Z0-9-]{3,23}$' AND args[2] IN ('fixed','percent')
    AND args[3] ~ '^[1-9][0-9]{0,5}$' AND args[4] IN ('0','1','6','12')
    AND args[5] ~ '^[1-9][0-9]{0,5}$' AND args[6] ~ '^[0-9]{10}$' AND args[7] ~ '^[0-9]{10}$' THEN
    INSERT INTO vouchers(provider,code,kind,value,months,quota,starts_at,ends_at)
      VALUES(gateway,target,args[2],args[3]::int,args[4]::int,args[5]::int,to_timestamp(args[6]::bigint),to_timestamp(args[7]::bigint))
      RETURNING * INTO v;
    IF v.ends_at<=clock_timestamp() OR EXISTS(SELECT FROM price_catalog p
       WHERE p.version=4 AND p.voucher_id IS NULL AND v.months IN (0,p.months)
       AND p.amount-(CASE WHEN v.kind='percent' THEN p.amount*v.value/100 ELSE v.value END)<10000)
      THEN RAISE EXCEPTION 'Invalid campaign'; END IF;
  ELSIF cardinality(args)=1 AND (
      (duty='finance' AND op IN ('voucher-pause','voucher-resume')) OR
      (duty='reviewer' AND scope_now='finance' AND op IN ('voucher-approve','voucher-reject'))) THEN
    SELECT * INTO v FROM vouchers WHERE id=target::uuid AND provider=gateway FOR UPDATE;
    IF NOT FOUND OR v.ends_at<=clock_timestamp() THEN RAISE EXCEPTION 'Unavailable'; END IF;
    IF op IN ('voucher-approve','voucher-reject') AND v.state='pending' AND v.creator<>session_user THEN
      IF op='voucher-approve' THEN
        IF NOT EXISTS(SELECT FROM operations_staff a WHERE a.principal=v.creator AND a.duty='finance'
          AND a.duty_since<=v.created_at AND a.revoked_at IS NULL AND a.expires_at>clock_timestamp())
          THEN RAISE EXCEPTION 'Invalid creator'; END IF;
        INSERT INTO price_catalog(offer,version,months,amount,currency,voucher_id,base_offer)
        SELECT 'v-'||v.id||'-'||p.months,p.version,p.months,
          p.amount-(CASE WHEN v.kind='percent' THEN p.amount*v.value/100 ELSE v.value END),
          p.currency,v.id,p.offer FROM price_catalog p WHERE p.version=4 AND p.voucher_id IS NULL AND v.months IN (0,p.months);
        IF NOT FOUND THEN RAISE EXCEPTION 'Unknown price'; END IF;
      END IF;
      UPDATE vouchers SET reviewer=session_user,reviewed_at=clock_timestamp(),
        state=CASE WHEN op='voucher-approve' THEN 'approved' ELSE 'rejected' END WHERE id=v.id;
    ELSIF op='voucher-pause' AND v.state='approved' THEN UPDATE vouchers SET state='paused' WHERE id=v.id;
    ELSIF op='voucher-resume' AND v.state='paused' THEN UPDATE vouchers SET state='approved' WHERE id=v.id;
    ELSE RAISE EXCEPTION 'Stale decision'; END IF;
  ELSE RAISE EXCEPTION 'Access denied'; END IF;
  RETURN to_jsonb(v.id);
END $$;
REVOKE ALL ON FUNCTION voucher_operation(text,text,text,text,text) FROM PUBLIC;

-- Retain the single MFA gate, grants and audit writer from migration 017.
DO $migration$
DECLARE
  previous text:=pg_get_functiondef('operate(text,text,text,text)'::regprocedure);
  anchor text:='  ELSIF op=''business'' AND duty_now=''owner''';
BEGIN
  IF strpos(previous,anchor)=0 THEN RAISE EXCEPTION 'Unexpected operations schema'; END IF;
  EXECUTE replace(previous,anchor,$branch$  ELSIF op IN ('vouchers','voucher-create','voucher-approve','voucher-reject','voucher-pause','voucher-resume') THEN
    result := voucher_operation(op,target_id,choice,duty_now,mandate);
    subject_id := CASE WHEN op='vouchers' THEN '' ELSE result #>> '{}' END;
$branch$||anchor);
END $migration$;
