-- Do not reprice an invoice, subscription or existing renewal mandate.
INSERT INTO price_catalog (offer,version,months,amount,currency) VALUES
  ('pro-1m-v3',3,1,29000,'IDR'),
  ('pro-6m-v3',3,6,156000,'IDR'),
  ('pro-12m-v3',3,12,288000,'IDR');

ALTER TABLE cycles
  ADD COLUMN check_attempts smallint NOT NULL DEFAULT 0 CHECK (check_attempts BETWEEN 0 AND 10),
  ADD COLUMN check_after timestamptz;
CREATE INDEX pending_status_checks ON cycles (coalesce(check_after,provider_requested_at),order_id)
  WHERE status='pending' AND provider_requested_at IS NOT NULL;
