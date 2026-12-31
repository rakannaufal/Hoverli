-- Real accounts use the verified address and a single canonical Google issuer.
CREATE TABLE identity_profiles (
  owner_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  google_subject text UNIQUE CHECK (length(google_subject) BETWEEN 1 AND 255),
  terms_version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE login_challenges
  ALTER COLUMN device_hash DROP NOT NULL,
  ALTER COLUMN alias TYPE varchar(254),
  ADD COLUMN session_id text,
  ADD COLUMN language text NOT NULL DEFAULT 'id' CHECK (language IN ('id','en')),
  ADD COLUMN terms_version text,
  ADD COLUMN code_hash text;
-- Browser proof, PKCE verifier and nonce are derived from an expiring HttpOnly cookie.
CREATE TABLE oauth_challenges (
  fingerprint text PRIMARY KEY,
  state_hash text NOT NULL UNIQUE,
  purpose text NOT NULL CHECK (purpose IN ('login','register','link')),
  destination jsonb NOT NULL,
  language text NOT NULL CHECK (language IN ('id','en')),
  terms_version text,
  session_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((purpose='register') = (terms_version IS NOT NULL)),
  CHECK ((purpose='link') = (session_id IS NOT NULL))
);
CREATE INDEX oauth_expiry ON oauth_challenges(created_at);
