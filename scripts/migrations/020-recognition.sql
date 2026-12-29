-- Only successful recognition requests. No frame, media, label or filename.
CREATE TABLE recognition_usage (
  owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  request_key uuid NOT NULL,
  request_hash text NOT NULL CHECK (length(request_hash)=64),
  result_hash text NOT NULL CHECK (length(result_hash)=64),
  media_key uuid NOT NULL,
  kind text NOT NULL CHECK(kind IN ('image','video')),
  period_start timestamptz NOT NULL,
  tier text NOT NULL CHECK(tier IN ('free','pro')),
  created_at timestamptz NOT NULL DEFAULT now(),
  reversed_at timestamptz,
  PRIMARY KEY(owner_id,request_key)
);
CREATE INDEX recognition_period ON recognition_usage(owner_id,tier,period_start,kind) WHERE reversed_at IS NULL;
CREATE INDEX recognition_expiry ON recognition_usage(created_at);
CREATE INDEX recognition_history ON recognition_usage(owner_id,created_at DESC);
REVOKE ALL ON recognition_usage FROM PUBLIC;
