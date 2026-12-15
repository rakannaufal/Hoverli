CREATE TABLE IF NOT EXISTS subscriptions(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
 request_key uuid NOT NULL, offer text NOT NULL CHECK (offer='local-monthly-1'),
 amount integer NOT NULL CHECK(amount=69000), currency text NOT NULL CHECK(currency='IDR'),
 consent_at timestamptz NOT NULL DEFAULT now(),
 status text NOT NULL CHECK(status IN ('pending','paid','retrying','ended','failed')),
 paid_through timestamptz, grace_until timestamptz, cancelled_at timestamptz,
 last_cycle integer NOT NULL DEFAULT 0 CHECK(last_cycle>=0),
 clock_offset integer NOT NULL DEFAULT 0 CHECK(clock_offset BETWEEN 0 AND 3660),
 UNIQUE(owner_id, request_key)
);
CREATE UNIQUE INDEX IF NOT EXISTS one_subscription ON subscriptions(owner_id)
 WHERE status IN ('pending','paid','retrying');
CREATE INDEX IF NOT EXISTS latest_order ON subscriptions(owner_id,consent_at DESC);
CREATE TABLE IF NOT EXISTS cycles(
 id text PRIMARY KEY, subscription_id uuid NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
 number integer NOT NULL CHECK(number>0), due_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
 status text NOT NULL CHECK(status IN ('pending','retrying','failed','paid','cancelled')),
 payment_id text UNIQUE, CHECK(ends_at>due_at), UNIQUE(subscription_id,number)
);
CREATE TABLE IF NOT EXISTS receipts(
 fingerprint text PRIMARY KEY, cycle_id text NOT NULL REFERENCES cycles(id) ON DELETE CASCADE,
 event text NOT NULL, received_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS boards(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
 title varchar(90) NOT NULL, version integer NOT NULL DEFAULT 1, updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(owner_id,id)
);
CREATE INDEX IF NOT EXISTS owned_boards ON boards(owner_id,updated_at DESC);
CREATE TABLE IF NOT EXISTS board_items(
 board_id uuid REFERENCES boards(id) ON DELETE CASCADE, position integer NOT NULL CHECK(position BETWEEN 0 AND 29),
 example_id varchar(8) NOT NULL, engine varchar(10) NOT NULL, revision varchar(12) NOT NULL,
 locale varchar(2) NOT NULL CHECK(locale IN ('id','en')), note varchar(1500) NOT NULL DEFAULT '',
 reason varchar(500) NOT NULL DEFAULT '', PRIMARY KEY(board_id,position), UNIQUE(board_id,example_id,engine)
);
CREATE TABLE IF NOT EXISTS shares(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), board_id uuid NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
 subscription_id uuid NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
 token_hash text NOT NULL UNIQUE, snapshot jsonb NOT NULL, expires_at timestamptz NOT NULL,
 revoked_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shares_board ON shares(board_id,expires_at);
CREATE INDEX IF NOT EXISTS shares_order ON shares(subscription_id) WHERE revoked_at IS NULL;
CREATE TABLE IF NOT EXISTS request_counts(
 key_hash text PRIMARY KEY, count integer NOT NULL, reset_at timestamptz NOT NULL
);
