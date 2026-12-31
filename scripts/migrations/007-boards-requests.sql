-- Reject legacy ownership conflicts instead of silently repairing a private share.
ALTER TABLE shares ADD COLUMN owner_id text;
UPDATE shares s SET owner_id=b.owner_id FROM boards b WHERE b.id=s.board_id;
ALTER TABLE shares ALTER COLUMN owner_id SET NOT NULL,
  ADD FOREIGN KEY (owner_id,board_id) REFERENCES boards(owner_id,id) ON DELETE CASCADE,
  ADD FOREIGN KEY (owner_id,subscription_id) REFERENCES subscriptions(owner_id,id) ON DELETE CASCADE;

-- Keep tombstones after deletion so a delayed retry cannot recreate a deleted board.
CREATE TABLE board_requests (
  owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  request_key uuid NOT NULL,
  request_hash text NOT NULL,
  board_id uuid NOT NULL,
  share_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(owner_id,request_key)
);
CREATE INDEX board_request_expiry ON board_requests(created_at);
