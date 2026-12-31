-- Historical offers are immutable. New prices receive new identifiers and versions.
CREATE TABLE price_catalog (
  offer text PRIMARY KEY,
  version integer NOT NULL CHECK (version > 0),
  months integer NOT NULL CHECK (months IN (1,6,12)),
  amount integer NOT NULL CHECK (amount > 0),
  currency text NOT NULL CHECK (currency='IDR'),
  UNIQUE (offer,version,months,amount,currency)
);
INSERT INTO price_catalog VALUES
  ('local-monthly-1',1,1,69000,'IDR'),
  ('local-1m-v2',2,1,69000,'IDR'),
  ('local-6m-v2',2,6,372000,'IDR'),
  ('local-12m-v2',2,12,690000,'IDR');

ALTER TABLE subscriptions
  DROP CONSTRAINT subscriptions_offer_check,
  DROP CONSTRAINT subscriptions_amount_check,
  ADD COLUMN months integer NOT NULL DEFAULT 1,
  ADD COLUMN price_version integer NOT NULL DEFAULT 1,
  ADD COLUMN renewal text NOT NULL DEFAULT 'automatic' CHECK (renewal IN ('automatic','manual')),
  ADD COLUMN provider text NOT NULL DEFAULT 'local' CHECK (provider='local'),
  ADD COLUMN anchor_at timestamptz,
  ADD COLUMN renewal_consent_at timestamptz,
  ADD COLUMN mandate_id text UNIQUE,
  ADD COLUMN terms_version text NOT NULL DEFAULT 'sandbox-v1',
  ADD FOREIGN KEY (offer,price_version,months,amount,currency)
    REFERENCES price_catalog(offer,version,months,amount,currency);
UPDATE subscriptions SET anchor_at=consent_at, renewal_consent_at=consent_at, mandate_id='test_'||id;
ALTER TABLE subscriptions ADD CONSTRAINT recurring_permission CHECK (
  (renewal='automatic' AND renewal_consent_at IS NOT NULL AND mandate_id IS NOT NULL)
  OR (renewal='manual' AND renewal_consent_at IS NULL AND mandate_id IS NULL)
);
ALTER TABLE subscriptions ADD UNIQUE(owner_id,id);

-- A cycle is a payment order. Retain failed manual attempts without consuming the next period.
ALTER TABLE cycles
  DROP CONSTRAINT cycles_subscription_id_number_key,
  ADD COLUMN order_id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  ADD COLUMN owner_id text,
  ADD COLUMN request_key uuid,
  ADD COLUMN request_hash text,
  ADD COLUMN method text NOT NULL DEFAULT 'recurring' CHECK(method IN ('single','recurring','flex')),
  ADD COLUMN opened_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  ADD COLUMN expires_at timestamptz,
  ADD COLUMN completed_at timestamptz,
  ADD COLUMN terms_version text NOT NULL DEFAULT 'sandbox-v1',
  ADD COLUMN language varchar(2) CHECK(language IN ('id','en'));
UPDATE cycles c SET owner_id=s.owner_id,
  request_key=CASE WHEN c.number=1 THEN s.request_key END,
  opened_at=c.due_at, expires_at=CASE WHEN c.number=1 THEN c.due_at + interval '1 day' END,
  completed_at=CASE WHEN c.status='paid' THEN c.due_at END
FROM subscriptions s WHERE s.id=c.subscription_id;
ALTER TABLE cycles
  ALTER COLUMN owner_id SET NOT NULL,
  ADD FOREIGN KEY (owner_id,subscription_id) REFERENCES subscriptions(owner_id,id) ON DELETE CASCADE,
  ADD UNIQUE(owner_id,request_key);
CREATE UNIQUE INDEX one_paid_period ON cycles(subscription_id,number)
  WHERE status IN ('pending','retrying','paid');
CREATE UNIQUE INDEX one_open_order ON cycles(owner_id) WHERE status IN ('pending','retrying');
CREATE INDEX order_history ON cycles(owner_id,opened_at DESC);
CREATE TABLE payment_reviews (
  fingerprint text PRIMARY KEY,
  subscription_id uuid NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  reason text NOT NULL
);

-- A local mailbox belongs to one browser profile. Only a hash of the device cookie is persisted.
CREATE TABLE local_identities (
  owner_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  alias varchar(80) NOT NULL,
  device_hash text NOT NULL,
  google_subject text UNIQUE,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  terms_version text NOT NULL DEFAULT 'sandbox-v2',
  UNIQUE (device_hash, alias)
);
CREATE TABLE login_challenges (
  fingerprint text PRIMARY KEY,
  device_hash text NOT NULL,
  target text NOT NULL UNIQUE,
  alias varchar(80),
  purpose text NOT NULL CHECK(purpose IN ('login','register','link','unlink','legacy')),
  destination jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 0 CHECK(attempts>=0),
  consumed_at timestamptz
);
CREATE INDEX challenge_expiry ON login_challenges(created_at);
