-- Run once as project administrator in an EMPTY, dedicated Supabase project.
-- Disable Data API first. Use psql \password for each login afterwards.
BEGIN;
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_class WHERE relnamespace='public'::regnamespace
             AND relkind IN ('r','p','v','m') AND relname NOT LIKE 'pg_%') THEN
    RAISE EXCEPTION 'Use a new dedicated project';
  END IF;
END $$;
CREATE ROLE hoverli_owner LOGIN NOINHERIT;
CREATE ROLE hoverli_app LOGIN NOINHERIT;
CREATE ROLE hoverli_public LOGIN NOINHERIT;
CREATE ROLE hoverli_retention LOGIN NOINHERIT;
CREATE ROLE hoverli_mfa LOGIN NOINHERIT;
CREATE ROLE hoverli_report LOGIN NOINHERIT;
REVOKE CREATE ON SCHEMA public FROM PUBLIC,anon,authenticated,service_role;
GRANT USAGE,CREATE ON SCHEMA public TO hoverli_owner;
GRANT USAGE ON SCHEMA public TO hoverli_app,hoverli_public,hoverli_retention,hoverli_mfa,hoverli_report;
ALTER ROLE hoverli_owner SET search_path = public,pg_temp;
COMMIT;
