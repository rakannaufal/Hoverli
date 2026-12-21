ALTER TABLE payment_reviews
  ADD COLUMN case_id uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  ADD COLUMN resolved_at timestamptz,
  ADD COLUMN decision text CHECK (decision IN ('reconciled','refunded','no-charge')),
  ADD CHECK ((resolved_at IS NULL) = (decision IS NULL));
CREATE INDEX reviews_pending ON payment_reviews(subscription_id) WHERE resolved_at IS NULL;
CREATE INDEX counters_expiry ON request_counts(reset_at);
CREATE INDEX subscription_retention ON subscriptions(owner_id,paid_through) WHERE paid_through IS NOT NULL;

CREATE TABLE support_tickets(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 request_key uuid NOT NULL UNIQUE,
 request_hash char(64) NOT NULL,
 topic text NOT NULL CHECK(topic IN ('question','correction','account','billing','privacy','license')),
 language text NOT NULL CHECK(language IN ('id','en')),
 reply_to varchar(254),
 message varchar(1400) NOT NULL CHECK(length(message)>0),
 example_id varchar(8),
 engine varchar(32),
 revision varchar(12),
 created_at timestamptz NOT NULL DEFAULT now(),
 closed_at timestamptz
);
CREATE INDEX tickets_queue ON support_tickets(created_at) WHERE closed_at IS NULL;
CREATE INDEX tickets_purge ON support_tickets(closed_at) WHERE closed_at IS NOT NULL;
CREATE TABLE privacy_requests(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 due_at timestamptz NOT NULL DEFAULT now()+interval '24 hours',
 cancelled_at timestamptz,
 completed_at timestamptz,
 CHECK(cancelled_at IS NULL OR completed_at IS NULL)
);
CREATE UNIQUE INDEX one_erasure ON privacy_requests(owner_id) WHERE cancelled_at IS NULL AND completed_at IS NULL;
CREATE INDEX due_erasure ON privacy_requests(due_at) WHERE cancelled_at IS NULL AND completed_at IS NULL;

-- No customer roles here. Each operator authenticates using a distinct database identity.
CREATE TABLE operations_staff(
 principal name PRIMARY KEY,
 duty text NOT NULL CHECK(duty IN ('support','finance','reviewer','access','auditor','editor')),
 expires_at timestamptz NOT NULL,
 revoked_at timestamptz
);
CREATE TABLE operations_proposals(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 requester name NOT NULL,
 action text NOT NULL CHECK(action IN ('review','settlement','grant','release')),
 target text NOT NULL, decision text NOT NULL, evidence text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 approver name, approved_at timestamptz,
 CHECK (approver IS DISTINCT FROM requester AND (approved_at IS NULL)=(approver IS NULL))
);
CREATE TABLE operations_audit(
 id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
 actor name NOT NULL DEFAULT session_user,
 action text NOT NULL, subject text NOT NULL, reference text NOT NULL,
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX operations_history ON operations_audit(occurred_at);
REVOKE ALL ON operations_staff,operations_proposals,operations_audit FROM PUBLIC;
