-- Distinct reporting mandate. No customer or operator table grants for owners.
ALTER TABLE operations_staff DROP CONSTRAINT operations_staff_duty_check,
  ADD CONSTRAINT operations_staff_duty_check CHECK(duty IN
    ('support','finance','reviewer','access','auditor','editor','owner'));

CREATE INDEX proposal_history ON operations_proposals(action,target,requester,evidence,created_at);
CREATE INDEX proposal_reference ON operations_proposals((id::text));
CREATE TABLE support_escalations(
  ticket uuid PRIMARY KEY REFERENCES support_tickets(id) ON DELETE CASCADE,
  team text NOT NULL CHECK(team IN ('finance','access','editor')),
  sent_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  resolved_at timestamptz
);
CREATE TABLE release_checks(
  artifact text NOT NULL CHECK(artifact ~ '^[a-f0-9]{64}$'),
  scope text NOT NULL CHECK(scope IN ('gallery','accounts','manual-test','manual-live')),
  evidence text NOT NULL CHECK(evidence ~ '^[a-f0-9]{64}$'),
  baseline text NOT NULL CHECK(baseline ~ '^[a-f0-9]{64}$' AND baseline<>artifact),
  demo text NOT NULL CHECK(demo ~ '^[a-f0-9]{64}$'),
  license text NOT NULL CHECK(license ~ '^[a-f0-9]{64}$'),
  accessibility text NOT NULL CHECK(accessibility ~ '^[a-f0-9]{64}$'),
  archive text NOT NULL CHECK(archive ~ '^[a-f0-9]{64}$'),
  changes jsonb NOT NULL CHECK(jsonb_typeof(changes)='array' AND octet_length(changes::text)<=65536),
  expires_at timestamptz NOT NULL, PRIMARY KEY(artifact,scope,evidence)
);
CREATE TABLE gallery_daily(
  day date NOT NULL,
  event text NOT NULL CHECK(event IN ('search_empty','search_found') OR event ~ '^demo:[a-z0-9-]{1,64}$'),
  hits bigint NOT NULL DEFAULT 1 CHECK(hits>0), PRIMARY KEY(day,event)
);
REVOKE ALL ON gallery_daily,release_checks,support_escalations FROM PUBLIC;
CREATE FUNCTION count_gallery(metric text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER STRICT
SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
  INSERT INTO gallery_daily(day,event) VALUES((now() AT TIME ZONE 'Asia/Jakarta')::date,metric)
  ON CONFLICT(day,event) DO UPDATE SET hits=gallery_daily.hits+1;
END
$$;
REVOKE ALL ON FUNCTION count_gallery(text) FROM PUBLIC;

CREATE FUNCTION business_summary(source text, days integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER STRICT SET search_path = pg_catalog, public, pg_temp
SET timezone='Asia/Jakarta' AS $$
DECLARE
  finish timestamptz := statement_timestamp();
  begin_at timestamptz := date_trunc('day',finish)-(days-1)*interval '1 day';
  result jsonb;
BEGIN
  IF source NOT IN ('local','doku-live','doku-test','xendit-live','xendit-test')
    OR days NOT IN (7,30,90) THEN RAISE EXCEPTION 'Invalid report'; END IF;
  WITH people AS (
    SELECT u.id,u."createdAt" AS joined FROM "user" u
    WHERE u."emailVerified" AND CASE WHEN source='local'
      THEN EXISTS (SELECT FROM local_identities l WHERE l.owner_id=u.id)
      ELSE EXISTS (SELECT FROM identity_profiles i WHERE i.owner_id=u.id) END
  ), plans AS (
    SELECT s.*, s.status IN ('paid','retrying') AND paid_through +
      CASE WHEN renewal='automatic' AND cancelled_at IS NULL THEN interval '7 days' ELSE interval '0 days' END
      > finish+clock_offset*interval '1 day' AS active FROM subscriptions s WHERE provider=source
  ), payments AS (
    SELECT c.owner_id,c.completed_at,c.due_at,c.ends_at,p.amount,p.renewal
    FROM cycles c JOIN plans p ON p.id=c.subscription_id
    WHERE c.status='paid' AND c.payment_id IS NOT NULL AND c.completed_at<finish
  ), initial AS (
    SELECT DISTINCT owner_id FROM payments WHERE due_at<=begin_at AND ends_at>begin_at AND completed_at<begin_at
  ), current_pro AS (
    SELECT DISTINCT owner_id FROM plans WHERE active
  ), customers AS (
    SELECT count(*) AS users,count(c.owner_id) AS pro,count(i.owner_id) AS starting,
      count(*) FILTER(WHERE joined>=begin_at) AS joined,
      count(*) FILTER(WHERE joined>=begin_at AND p.id IN (SELECT owner_id FROM payments WHERE completed_at>=begin_at)) AS converted,
      count(*) FILTER(WHERE i.owner_id IS NOT NULL AND c.owner_id IS NULL) AS lost,
      count(*) FILTER(WHERE joined<begin_at AND i.owner_id IS NULL) AS starting_free
    FROM people p LEFT JOIN initial i ON i.owner_id=p.id LEFT JOIN current_pro c ON c.owner_id=p.id
  ), months AS (
    SELECT m::date AS month,coalesce(sum(p.amount),0) AS gross FROM
      generate_series(date_trunc('month',finish)-interval '5 months',date_trunc('month',finish),interval '1 month') m
    LEFT JOIN payments p ON p.completed_at>=m AND p.completed_at<m+interval '1 month' GROUP BY m
  ), usage AS (
    SELECT event,sum(hits) AS hits FROM gallery_daily WHERE day BETWEEN begin_at::date AND finish::date GROUP BY event
  ), activity AS (
    SELECT action,count(*) AS total FROM operations_audit WHERE occurred_at>=begin_at AND occurred_at<finish
      AND action IN ('claim','close','reopen','escalate','resolve-escalation','approve','decline','release',
        'refund-approve','refund-reject','refund-propose','settlement','review','grant','revoke','customer-suspend','customer-resume')
      GROUP BY action
  )
  SELECT jsonb_build_object('from',begin_at,'to',finish,'provider',source,
    'customers',(SELECT to_jsonb(customers) FROM customers),
    'mrr',(SELECT round(coalesce(sum(amount::numeric/months),0)) FROM plans
      WHERE active AND renewal='automatic' AND cancelled_at IS NULL),
    'payments',(SELECT jsonb_build_object('gross',coalesce(sum(amount) FILTER(WHERE completed_at>=begin_at),0),
      'manual',coalesce(sum(amount) FILTER(WHERE completed_at>=begin_at AND renewal='manual'),0),
      'previous',coalesce(sum(amount) FILTER(WHERE completed_at>=begin_at-(finish-begin_at) AND completed_at<begin_at),0),
      'last',max(completed_at)) FROM payments),
    'months',(SELECT jsonb_agg(months ORDER BY month) FROM months),
    'refunds',(SELECT jsonb_build_object('open',count(*) FILTER(WHERE f.status IN ('requested','proposed')),
      'approved',coalesce(sum(f.amount) FILTER(WHERE f.status='approved' AND f.decided_at>=begin_at),0),'paid',NULL)
      FROM refund_requests f JOIN cycles c USING(order_id) JOIN plans p ON p.id=c.subscription_id),
    'tickets',(SELECT jsonb_build_object('open',count(*) FILTER(WHERE closed_at IS NULL),
      'closed',count(*) FILTER(WHERE closed_at>=begin_at),
      'hours',round(avg(extract(epoch FROM closed_at-created_at)/3600) FILTER(WHERE closed_at>=begin_at),1))
      FROM support_tickets),
    'activity',coalesce((SELECT jsonb_agg(activity ORDER BY total DESC,action) FROM activity),'[]'),
    'popular',coalesce((SELECT jsonb_agg(d) FROM (SELECT substr(event,6) AS demo,hits FROM usage
      WHERE event LIKE 'demo:%' ORDER BY hits DESC,event LIMIT 10) d),'[]'),
    'searches',(SELECT sum(hits) FROM usage WHERE event LIKE 'search_%'),
    'empty',(SELECT sum(hits) FROM usage WHERE event='search_empty')
  ) INTO result;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION business_summary(text,integer) FROM PUBLIC;

-- Read models are private to the decision service, never exposed to application roles.
CREATE VIEW workspace_refunds AS
      SELECT f.id,f.order_id,s.provider,f.amount,s.amount AS paid,
        s.amount-(SELECT coalesce(sum(a.amount),0) FROM refund_requests a
          WHERE a.order_id=f.order_id AND a.status<>'rejected') AS remaining,
        f.reason,CASE WHEN stale THEN 'requested' ELSE f.status END AS status,
        f.created_at,c.due_at AS start,c.ends_at AS "end",c.terms_version,
        CASE WHEN NOT stale THEN f.proposer END AS proposer,
        CASE WHEN NOT stale THEN f.proposed_at END AS proposed_at,
        CASE WHEN NOT stale THEN f.evidence END AS evidence,
        CASE WHEN NOT stale THEN f.proposal_id END AS proposal_id,
        (c.status<>'paid' OR c.payment_id IS DISTINCT FROM f.payment_id OR EXISTS (
          SELECT FROM payment_reviews v WHERE v.subscription_id=c.subscription_id
            AND (v.order_id=c.order_id OR v.order_id IS NULL) AND v.resolved_at IS NULL)) AS blocked,
        f.rejection,f.decided_at
      FROM refund_requests f JOIN cycles c ON c.order_id=f.order_id
      JOIN subscriptions s ON s.id=c.subscription_id
      CROSS JOIN LATERAL (SELECT f.status='proposed' AND (f.proposed_at<=statement_timestamp()-interval '24 hours'
        OR NOT EXISTS (SELECT FROM operations_staff a WHERE a.principal=f.proposer AND a.duty='finance'
          AND a.revoked_at IS NULL AND a.duty_since<=f.proposed_at AND a.expires_at>statement_timestamp())) AS stale) x;
CREATE VIEW workspace_unsettled AS
      SELECT c.order_id,c.payment_id,s.provider,s.amount,c.completed_at,
        EXISTS(SELECT FROM operations_proposals x JOIN operations_staff a ON x.requester=a.principal
          WHERE x.action='settlement' AND x.target=c.order_id::text AND x.approved_at IS NULL AND x.declined_at IS NULL
          AND x.created_at>clock_timestamp()-interval '24 hours' AND a.duty='finance' AND a.duty_since<=x.created_at
          AND a.revoked_at IS NULL AND a.expires_at>clock_timestamp()) AS pending
      FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
      WHERE c.status='paid' AND c.payment_id IS NOT NULL AND c.completed_at IS NOT NULL AND c.settlement_id IS NULL;
CREATE VIEW workspace_reviews AS
  SELECT v.case_id,v.reason,v.order_id,v.payment_id,v.created_at,s.provider
  FROM payment_reviews v JOIN subscriptions s ON s.id=v.subscription_id WHERE v.resolved_at IS NULL;
REVOKE ALL ON workspace_refunds,workspace_unsettled,workspace_reviews FROM PUBLIC;

CREATE FUNCTION finance_work(kind text,channel text,period_end timestamptz,page_no integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER STRICT
SET search_path = pg_catalog, public, pg_temp SET timezone='UTC' AS $$
DECLARE
  period_start timestamptz := period_end-interval '30 days';
  result jsonb;
BEGIN
  IF channel NOT IN ('all','local','doku-test','doku-live','xendit-test','xendit-live')
    OR period_end NOT BETWEEN now()-interval '1 day' AND clock_timestamp() OR page_no NOT BETWEEN 0 AND 10000
    THEN RAISE EXCEPTION 'Invalid queue'; END IF;
  IF kind='summary' THEN
    WITH jobs AS (
      SELECT provider, 'refund' AS kind FROM workspace_refunds WHERE status='requested'
        AND created_at>=period_start AND created_at<period_end
      UNION ALL SELECT provider,'review' FROM workspace_reviews WHERE created_at>=period_start AND created_at<period_end
      UNION ALL SELECT provider,'unsettled' FROM workspace_unsettled WHERE completed_at>=period_start AND completed_at<period_end
    )
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT provider,jobs.kind,count(*) AS total FROM jobs GROUP BY provider,jobs.kind
    ) t;
  ELSIF kind='refund' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (SELECT * FROM workspace_refunds
      WHERE status='requested' AND created_at>=period_start AND created_at<period_end
        AND (channel='all' OR provider=channel) ORDER BY created_at,id LIMIT 50 OFFSET page_no*50) t;
  ELSIF kind='review' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (SELECT * FROM workspace_reviews
      WHERE created_at>=period_start AND created_at<period_end AND (channel='all' OR provider=channel)
      ORDER BY created_at,case_id LIMIT 50 OFFSET page_no*50) t;
  ELSIF kind='unsettled' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (SELECT * FROM workspace_unsettled
      WHERE completed_at>=period_start AND completed_at<period_end AND (channel='all' OR provider=channel)
      ORDER BY pending,completed_at,order_id LIMIT 50 OFFSET page_no*50) t;
  ELSE RAISE EXCEPTION 'Unknown queue'; END IF;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION finance_work(text,text,timestamptz,integer) FROM PUBLIC;
CREATE OR REPLACE FUNCTION operate(op text, target_id text, choice text, proof text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER STRICT
SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  duty_now text;
  duty_start timestamptz;
  mandate text;
  wanted text;
  p operations_proposals%ROWTYPE;
  r payment_reviews%ROWTYPE;
  result jsonb;
  subject_id text := target_id;
BEGIN
  IF current_setting('transaction_isolation') <> 'read committed'
    OR NOT EXISTS (SELECT FROM pg_roles a WHERE a.rolname=session_user
        AND a.rolcanlogin AND NOT a.rolsuper AND NOT a.rolcreaterole AND NOT a.rolcreatedb
        AND NOT a.rolbypassrls AND NOT a.rolreplication AND NOT a.rolinherit
        AND NOT EXISTS(SELECT FROM pg_auth_members WHERE member=a.oid)
        AND NOT has_any_column_privilege(a.oid,'public.operations_mfa','INSERT,UPDATE'))
  THEN RAISE EXCEPTION 'Access denied'; END IF;
  IF op<>'business' THEN PERFORM pg_advisory_xact_lock(80432); END IF;
  DELETE FROM operations_mfa m
    WHERE m.transaction_id=pg_current_xact_id() AND m.backend_pid=pg_backend_pid()
      AND m.principal=session_user AND m.action=op AND m.target=target_id
      AND m.decision=choice AND m.evidence=proof
      AND m.verified_at BETWEEN transaction_timestamp() AND clock_timestamp()
      AND transaction_timestamp()>clock_timestamp()-interval '10 minutes';
  IF NOT FOUND THEN RAISE EXCEPTION 'Fresh MFA required'; END IF;
  DELETE FROM operations_mfa WHERE transaction_id IN (
    SELECT transaction_id FROM operations_mfa WHERE verified_at<=clock_timestamp()-interval '10 minutes'
    ORDER BY verified_at LIMIT 100
  );
  SELECT duty,duty_since,coalesce(review_scope,'release') INTO duty_now,duty_start,mandate FROM operations_staff
    WHERE principal=session_user AND revoked_at IS NULL AND expires_at>clock_timestamp() FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Access denied'; END IF;
  IF op='session' AND target_id='' AND choice='' THEN
    SELECT jsonb_build_object('principal',session_user,'duty',duty,'scope',review_scope,
       'expires',expires_at,'since',duty_since) INTO result FROM operations_staff WHERE principal=session_user;
  ELSIF op='business' AND duty_now='owner' AND target_id IN ('7','30','90') THEN
    result := business_summary(choice,target_id::integer);
  ELSIF op='access-summary' AND duty_now='access' AND target_id='' AND choice='' THEN
    SELECT jsonb_build_object('expiring',(SELECT count(*) FROM operations_staff WHERE revoked_at IS NULL
        AND expires_at BETWEEN now() AND now()+interval '7 days'),
      'waiting',(SELECT count(*) FROM operations_proposals x JOIN operations_staff a ON a.principal=x.requester
        WHERE x.action='grant' AND x.requester<>session_user AND x.target<>session_user::text
          AND x.approved_at IS NULL AND x.declined_at IS NULL AND x.created_at>now()-interval '24 hours'
          AND a.duty='access' AND a.duty_since<=x.created_at AND a.revoked_at IS NULL AND a.expires_at>now()))
      INTO result;
  ELSIF op='finance-work' AND (duty_now='finance' OR (duty_now='reviewer' AND mandate='finance'))
      AND target_id IN ('refund','review','unsettled') THEN
    result := finance_work(target_id,split_part(choice,'|',1),split_part(choice,'|',2)::timestamptz,split_part(choice,'|',3)::integer);
  ELSIF op='catalog-checks' AND duty_now='editor' AND target_id='' AND choice='' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT prop.target,prop.decision,prop.created_at,prop.declined_at,k.changes,
        k.expires_at>now() AS valid FROM operations_proposals prop LEFT JOIN release_checks k
        ON k.artifact=prop.target AND k.scope=prop.decision AND k.evidence=prop.evidence
      WHERE prop.action='release' AND prop.requester=session_user AND prop.created_at>=duty_start
      ORDER BY prop.created_at DESC LIMIT 5) t;
  ELSIF op='escalate' AND duty_now='support' AND choice IN ('access','editor','finance') THEN
    INSERT INTO support_escalations(ticket,team)
      SELECT id,choice FROM support_tickets WHERE id=target_id::uuid AND closed_at IS NULL
        AND assigned_to=session_user AND assigned_at>=duty_start
      ON CONFLICT(ticket) DO UPDATE SET team=excluded.team,sent_at=excluded.sent_at,resolved_at=NULL
        WHERE support_escalations.resolved_at IS NOT NULL
      RETURNING to_jsonb(ticket) INTO STRICT result;
  ELSIF op='escalations' AND duty_now IN ('access','editor','finance') AND target_id='' AND choice='' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (SELECT ticket,sent_at FROM support_escalations
      WHERE team=duty_now AND resolved_at IS NULL ORDER BY sent_at,ticket LIMIT 50) t;
  ELSIF op='resolve-escalation' AND duty_now IN ('access','editor','finance') THEN
    UPDATE support_escalations SET resolved_at=clock_timestamp()
      WHERE team=duty_now AND ticket=target_id::uuid AND sent_at=choice::timestamptz AND resolved_at IS NULL
      RETURNING to_jsonb(ticket) INTO STRICT result;
  ELSIF op IN ('refund-list','refund-propose','refund-approve','refund-reject','finance-report','finance-export')
      AND (duty_now='finance' OR (duty_now='reviewer' AND mandate='finance')) THEN
    result := refund_operation(CASE WHEN op='finance-export' THEN 'finance-report' ELSE op END,target_id,choice,proof);
    IF op IN ('finance-report','finance-export') THEN
      result := result||jsonb_build_object('work',finance_work('summary','all',(result->>'to')::timestamptz,0));
    END IF;
  ELSIF op IN ('customers','customer','customer-signout','customer-suspend','customer-resume')
      AND duty_now='access' THEN
    result := customer_operation(op,target_id,choice);
    subject_id := CASE WHEN op='customers' THEN 'customers' WHEN op='customer' THEN target_id
      ELSE target_id||':'||split_part(choice,':',2) END;
  ELSIF op='staff' AND duty_now='access' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT principal,duty,review_scope,expires_at,revoked_at FROM operations_staff
      WHERE principal::text>target_id ORDER BY principal::text LIMIT 100) t;
  ELSIF op='support-report' AND duty_now='support' AND target_id='' AND choice='' THEN
    SELECT coalesce(jsonb_agg(summary),'[]') INTO result FROM (
      SELECT t.topic,count(*) AS open,count(*) FILTER (WHERE s.principal IS NULL) AS unassigned,
        min(t.created_at) AS oldest
      FROM support_tickets t LEFT JOIN operations_staff s ON s.principal=t.assigned_to
        AND s.duty='support' AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp() AND s.duty_since<=t.assigned_at
      WHERE t.closed_at IS NULL GROUP BY t.topic ORDER BY min(t.created_at),t.topic
    ) summary;
  ELSIF op IN ('tickets','tickets-closed') AND duty_now='support' THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT id,topic,language,created_at,closed_at,s.principal AS assigned_to,coalesce(s.principal=session_user,false) AS assigned_to_me,
        (SELECT team FROM support_escalations WHERE ticket=t.id AND resolved_at IS NULL) AS escalation
      FROM support_tickets t LEFT JOIN operations_staff s ON s.principal=t.assigned_to
        AND s.duty='support' AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp() AND s.duty_since<=t.assigned_at
      WHERE (closed_at IS NULL)=(op='tickets') AND (choice='' OR (op='tickets' AND
        ((choice='mine' AND s.principal=session_user) OR (choice='unassigned' AND s.principal IS NULL))))
      ORDER BY CASE WHEN op='tickets' THEN created_at END ASC,closed_at DESC,id LIMIT 50) t;
  ELSIF op='claim' AND duty_now='support' THEN
    UPDATE support_tickets t SET assigned_to=session_user,assigned_at=clock_timestamp()
      WHERE id=target_id::uuid AND closed_at IS NULL AND (
        assigned_to IS NULL OR assigned_to=session_user OR NOT EXISTS (
          SELECT FROM operations_staff WHERE principal=t.assigned_to AND duty='support' AND
            revoked_at IS NULL AND expires_at>clock_timestamp() AND duty_since<=t.assigned_at))
      RETURNING to_jsonb(t.id) INTO STRICT result;
  ELSIF op='ticket' AND duty_now='support' THEN
    SELECT to_jsonb(t) INTO STRICT result FROM (
      SELECT id,topic,language,message,reply_to,example_id,engine,revision,
        (SELECT team FROM support_escalations WHERE ticket=id AND resolved_at IS NULL) AS escalation
      FROM support_tickets
      WHERE id=target_id::uuid AND closed_at IS NULL AND assigned_to=session_user AND assigned_at>=duty_start) t;
  ELSIF op='close' AND duty_now='support' AND length(trim(choice)) BETWEEN 5 AND 120
    AND choice !~ '[[:cntrl:]@]|[0-9]{6}|://|/share/' THEN
    UPDATE support_tickets SET closed_at=clock_timestamp(),closure=trim(choice)
      WHERE id=target_id::uuid AND closed_at IS NULL AND assigned_to=session_user AND assigned_at>=duty_start
        AND NOT EXISTS(SELECT FROM support_escalations WHERE ticket=target_id::uuid AND resolved_at IS NULL)
      RETURNING to_jsonb(closed_at) INTO STRICT result;
  ELSIF op='reopen' AND duty_now='support' THEN
    UPDATE support_tickets t SET closed_at=NULL,assigned_to=NULL,assigned_at=NULL
      WHERE id=target_id::uuid AND closed_at IS NOT NULL AND (assigned_to IS NULL OR assigned_to=session_user
        OR NOT EXISTS(SELECT FROM operations_staff WHERE principal=t.assigned_to
          AND duty='support' AND revoked_at IS NULL AND expires_at>clock_timestamp() AND duty_since<=t.assigned_at))
      RETURNING to_jsonb(id) INTO STRICT result;
  ELSIF op='unsettled' AND (duty_now='finance' OR (duty_now='reviewer' AND mandate='finance')) THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT c.order_id,c.payment_id,s.provider,s.amount,c.completed_at,
        EXISTS(SELECT FROM operations_proposals x JOIN operations_staff a ON x.requester=a.principal
          WHERE x.action='settlement' AND x.target=c.order_id::text AND x.approved_at IS NULL AND x.declined_at IS NULL
          AND x.created_at>clock_timestamp()-interval '24 hours' AND a.duty='finance' AND a.duty_since<=x.created_at
          AND a.revoked_at IS NULL AND a.expires_at>clock_timestamp()) AS pending
      FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
      WHERE c.status='paid' AND c.payment_id IS NOT NULL AND c.completed_at IS NOT NULL AND c.settlement_id IS NULL
      ORDER BY pending,c.completed_at,c.order_id LIMIT 50
    ) t;
  ELSIF op='reviews' AND (duty_now='finance' OR (duty_now='reviewer' AND mandate='finance')) THEN
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT case_id,reason,order_id,payment_id,created_at FROM payment_reviews
      WHERE resolved_at IS NULL ORDER BY created_at,case_id LIMIT 50) t;
  ELSIF op='audit' AND duty_now='auditor' THEN
    subject_id := 'audit';
    WITH filters AS (
      SELECT CASE WHEN choice='' THEN coalesce(nullif(target_id,'')::bigint,0)
        ELSE coalesce(nullif(split_part(choice,'|',1),'')::bigint,0) END AS cursor_id,
        nullif(split_part(choice,'|',2),'')::date AS since,
        nullif(split_part(choice,'|',3),'')::date AS until_day,
        nullif(split_part(choice,'|',4),'') AS person,nullif(split_part(choice,'|',5),'') AS kind,
        CASE WHEN choice<>'' THEN nullif(target_id,'') END AS item
    )
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM (
      SELECT h.*,coalesce(prop.target,f.id::text,split_part(h.subject,':',1)) AS related,
        coalesce(prop.id,f.proposal_id) AS proposal
      FROM operations_audit h CROSS JOIN filters q
      LEFT JOIN operations_proposals prop ON (h.action IN ('approve','decline') AND prop.id::text=h.subject)
        OR (h.action=prop.action AND h.subject=prop.target AND h.reference=prop.evidence AND h.actor=prop.requester
          AND prop.id=(SELECT y.id FROM operations_proposals y WHERE y.action=h.action AND y.target=h.subject
            AND y.requester=h.actor AND y.evidence=h.reference AND y.created_at<=h.occurred_at ORDER BY y.created_at DESC LIMIT 1))
      LEFT JOIN refund_requests f ON (h.action IN ('refund-approve','refund-reject') AND f.proposal_id::text=h.subject)
        OR (h.action='refund-propose' AND f.id::text=h.subject AND h.reference=f.evidence)
      WHERE h.id>q.cursor_id AND (q.since IS NULL OR h.occurred_at>=q.since::timestamp AT TIME ZONE 'Asia/Jakarta')
        AND (q.until_day IS NULL OR h.occurred_at<(q.until_day+1)::timestamp AT TIME ZONE 'Asia/Jakarta')
        AND (q.person IS NULL OR h.actor::text=q.person)
        AND (q.kind IS NULL OR h.action=q.kind OR (q.kind='access-changes' AND
          (h.action IN ('grant','revoke','customer-suspend','customer-resume','customer-signout') OR prop.action='grant')))
        AND (q.item IS NULL OR q.item IN (h.subject,split_part(h.subject,':',1),prop.id::text,prop.target,f.id::text,f.proposal_id::text))
      ORDER BY h.id LIMIT 100) t;
  ELSIF op='pending' AND duty_now IN ('reviewer','access') THEN
    WITH proposals AS (
      SELECT x.id,x.requester,x.action,x.target,x.decision,x.evidence,x.created_at,
        s.amount,s.provider,NULL::bigint AS remaining,false AS blocked,
        CASE WHEN k.artifact IS NOT NULL THEN jsonb_build_object('baseline',k.baseline,
          'demo',k.demo,'license',k.license,'accessibility',k.accessibility,'archive',k.archive,
          'count',jsonb_array_length(k.changes),'changes',(SELECT coalesce(jsonb_agg(d),'[]')
          FROM (SELECT value FROM jsonb_array_elements(k.changes) LIMIT 3) d)) END AS checks
      FROM operations_proposals x JOIN operations_staff a ON a.principal=x.requester
      LEFT JOIN payment_reviews v ON x.action='review' AND v.case_id::text=x.target
      LEFT JOIN cycles c ON x.action='settlement' AND c.order_id::text=x.target
      LEFT JOIN subscriptions s ON s.id=coalesce(c.subscription_id,v.subscription_id)
      LEFT JOIN release_checks k ON x.action='release' AND k.artifact=x.target AND k.scope=x.decision
        AND k.evidence=x.evidence AND k.expires_at>clock_timestamp()
      WHERE x.approved_at IS NULL AND x.declined_at IS NULL AND (x.action='grant')=(duty_now='access')
      AND a.duty=CASE x.action WHEN 'grant' THEN 'access' WHEN 'release' THEN 'editor' ELSE 'finance' END
      AND a.duty_since<=x.created_at AND a.revoked_at IS NULL AND a.expires_at>clock_timestamp()
      AND (duty_now='access' OR (x.action='release')=(mandate='release')) AND x.created_at>clock_timestamp()-interval '24 hours'
      UNION ALL
      SELECT proposal_id,proposer,'refund',order_id::text,reason,evidence,proposed_at,amount,provider,
        remaining,blocked,NULL FROM workspace_refunds
        WHERE duty_now='reviewer' AND mandate='finance' AND status='proposed'
    )
    SELECT coalesce(jsonb_agg(t),'[]') INTO result FROM
      (SELECT * FROM proposals ORDER BY created_at,id LIMIT 100) t;
  ELSIF op='revoke' AND duty_now='access' AND target_id<>session_user::text THEN
    UPDATE operations_staff SET revoked_at=clock_timestamp() WHERE principal::text=target_id AND revoked_at IS NULL
      RETURNING to_jsonb(principal) INTO STRICT result;
  ELSIF (op='grant' AND duty_now='access' AND target_id<>session_user::text
        AND choice IN ('support','editor','finance','access','reviewer','reviewer-finance','auditor','owner')
        AND target_id ~ '^[a-z_][a-z0-9_]{2,62}$')
     OR (op='review' AND duty_now='finance' AND choice IN ('refunded','reconciled','no-charge')
        AND EXISTS(SELECT FROM payment_reviews WHERE case_id::text=target_id AND resolved_at IS NULL))
     OR (op='settlement' AND duty_now='finance' AND choice ~ '^txn_[a-zA-Z0-9_-]{8,100}$'
        AND EXISTS(SELECT FROM cycles WHERE order_id::text=target_id AND status='paid' AND payment_id IS NOT NULL
          AND completed_at IS NOT NULL AND settlement_id IS NULL))
     OR (op='release' AND duty_now='editor' AND target_id ~ '^[a-f0-9]{64}$'
        AND choice IN ('gallery','accounts','manual-test','manual-live')) THEN
    IF EXISTS (SELECT FROM operations_proposals x JOIN operations_staff a ON a.principal=x.requester
        WHERE x.action=op AND x.target=target_id AND (op<>'release' OR x.decision=choice)
          AND x.approved_at IS NULL AND x.declined_at IS NULL AND x.created_at>clock_timestamp()-interval '24 hours'
          AND a.duty=duty_now AND a.duty_since<=x.created_at AND a.revoked_at IS NULL AND a.expires_at>clock_timestamp())
    THEN RAISE EXCEPTION 'Already proposed'; END IF;
    INSERT INTO operations_proposals(requester,action,target,decision,evidence,created_at)
      VALUES(session_user,op,target_id,choice,proof,clock_timestamp()) RETURNING to_jsonb(id) INTO result;
  ELSIF op IN ('approve','decline') AND duty_now IN ('access','reviewer') THEN
    SELECT * INTO STRICT p FROM operations_proposals WHERE id=target_id::uuid
      AND approved_at IS NULL AND requester<>session_user AND created_at>clock_timestamp()-interval '24 hours'
      AND declined_at IS NULL AND (action='grant')=(duty_now='access')
      AND (duty_now='access' OR (action='release')=(mandate='release')) FOR UPDATE;
    wanted := CASE p.action WHEN 'grant' THEN 'access' WHEN 'release' THEN 'editor' ELSE 'finance' END;
    IF NOT EXISTS (SELECT FROM operations_staff WHERE principal=p.requester AND duty=wanted AND duty_since<=p.created_at
      AND revoked_at IS NULL AND expires_at>clock_timestamp()) THEN RAISE EXCEPTION 'Inactive requester'; END IF;
    IF p.action='grant' AND p.target=session_user::text THEN RAISE EXCEPTION 'Access denied'; END IF;
    IF op='approve' AND p.action='release' AND NOT EXISTS(
      SELECT FROM release_checks WHERE artifact=p.target AND scope=p.decision AND evidence=p.evidence
        AND expires_at>clock_timestamp()) THEN RAISE EXCEPTION 'Release evidence required'; END IF;
    IF op='decline' THEN
      UPDATE operations_proposals SET declined_by=session_user,declined_at=clock_timestamp()
        WHERE id=p.id RETURNING to_jsonb(id) INTO result;
    ELSIF p.action='grant' THEN
      IF NOT EXISTS(SELECT FROM pg_roles WHERE rolname::text=p.target
        AND rolcanlogin AND NOT rolsuper AND NOT rolcreaterole AND NOT rolcreatedb
        AND NOT rolbypassrls AND NOT rolreplication AND NOT rolinherit
        AND NOT EXISTS(SELECT FROM pg_auth_members WHERE member=pg_roles.oid)
        AND NOT has_any_column_privilege(oid,'public.operations_mfa','INSERT,UPDATE')
        AND has_function_privilege(oid,'public.operate(text,text,text,text)','EXECUTE')) THEN
        RAISE EXCEPTION 'Invalid principal';
      END IF;
      INSERT INTO operations_staff(principal,duty,expires_at,review_scope)
        VALUES(p.target::name,CASE WHEN p.decision='reviewer-finance' THEN 'reviewer' ELSE p.decision END,
          clock_timestamp()+interval '30 days',CASE WHEN p.decision='reviewer-finance' THEN 'finance' END)
        ON CONFLICT(principal) DO UPDATE SET duty=excluded.duty,review_scope=excluded.review_scope,expires_at=excluded.expires_at,revoked_at=NULL,
          duty_since=clock_timestamp()
        WHERE operations_staff.duty_since<p.created_at AND
          (operations_staff.revoked_at IS NULL OR operations_staff.revoked_at<p.created_at);
      IF NOT FOUND THEN RAISE EXCEPTION 'Grant revoked'; END IF;
    ELSIF p.action='review' THEN
      SELECT * INTO STRICT r FROM payment_reviews WHERE case_id=p.target::uuid AND resolved_at IS NULL FOR UPDATE;
      -- A decision records provider evidence. It can never create a paid period.
      IF p.decision='reconciled' AND NOT EXISTS(SELECT FROM cycles WHERE order_id=r.order_id
         AND status='paid' AND payment_id=r.payment_id AND settlement_id IS NOT NULL) THEN
         RAISE EXCEPTION 'Paid receipt required';
      END IF;
      IF p.decision IN ('no-charge','refunded') AND EXISTS(SELECT FROM cycles WHERE order_id=r.order_id
         AND status='paid' AND (r.payment_id IS NULL OR payment_id=r.payment_id)) THEN
         RAISE EXCEPTION 'Entitlement adjustment required';
      END IF;
      UPDATE payment_reviews SET resolved_at=clock_timestamp(),decision=p.decision WHERE case_id=r.case_id;
    ELSIF p.action='settlement' THEN
      UPDATE cycles SET settlement_id=p.decision,settled_at=clock_timestamp()
        WHERE order_id=p.target::uuid AND payment_id IS NOT NULL AND status='paid' AND settlement_id IS NULL;
      IF NOT FOUND THEN RAISE EXCEPTION 'Unmatched payment'; END IF;
    END IF;
    IF op='approve' THEN
      UPDATE operations_proposals SET approver=session_user,approved_at=clock_timestamp()
        WHERE id=p.id RETURNING to_jsonb(id) INTO result;
    END IF;
  ELSE
    RAISE EXCEPTION 'Access denied';
  END IF;
  INSERT INTO operations_audit(action,subject,reference) VALUES(op,subject_id,proof);
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION operate(text,text,text,text) FROM PUBLIC;
