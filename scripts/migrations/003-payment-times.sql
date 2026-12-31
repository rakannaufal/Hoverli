-- Keep the original provider schedule when confirmation changes the effective start.
ALTER TABLE cycles ADD COLUMN scheduled_at timestamptz;
UPDATE cycles SET scheduled_at=due_at;
ALTER TABLE cycles ALTER COLUMN scheduled_at SET NOT NULL;
ALTER TABLE subscriptions ADD COLUMN anchor_cycle integer NOT NULL DEFAULT 0 CHECK (anchor_cycle>=0 AND anchor_cycle<=last_cycle);
