-- Test and live subscriptions must never be interchangeable.
ALTER TABLE subscriptions DROP CONSTRAINT subscriptions_provider_check,
  ADD CONSTRAINT subscription_channel CHECK (
    provider='local' OR (provider IN ('xendit-test','xendit-live')
      AND renewal='manual' AND clock_offset=0)
  );

ALTER TABLE cycles
  ADD COLUMN provider_requested_at timestamptz,
  ADD COLUMN provider_session_id text UNIQUE,
  ADD COLUMN settlement_id text UNIQUE,
  ADD COLUMN settled_at timestamptz,
  ADD UNIQUE(subscription_id,order_id),
  ADD CHECK ((settlement_id IS NULL AND settled_at IS NULL) OR
    (settlement_id IS NOT NULL AND settled_at IS NOT NULL AND payment_id IS NOT NULL));

ALTER TABLE payment_reviews
  ADD COLUMN order_id uuid,
  ADD COLUMN payment_id text,
  ADD FOREIGN KEY (subscription_id,order_id) REFERENCES cycles(subscription_id,order_id) ON DELETE CASCADE;
CREATE INDEX reviews_order ON payment_reviews(subscription_id,order_id);
