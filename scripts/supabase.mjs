import pg from 'pg'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'

// Use only from the isolated schema-owner job. Runtime logins cannot read this table.
export async function checkMigrationHistory(db) {
  const files = readdirSync('scripts/migrations')
    .filter((name) => /^\d{3}-[\w-]+\.sql$/.test(name))
    .sort()
  const { rows } = await db.query('SELECT name,sha FROM public.guide_migrations ORDER BY name')
  if (
    !files.length ||
    rows.length > files.length ||
    rows.some(
      ({ name, sha }, i) =>
        files[i] !== name ||
        sha !==
          createHash('sha256')
            .update(readFileSync('scripts/migrations/' + files[i]))
            .digest('hex'),
    )
  )
    throw Error('Migration history mismatch')
  const pending = files.slice(rows.length)
  if (pending.length) throw Error('Pending migrations: ' + pending.join(', '))
  return rows.length
}

// This profile is strictly server-side. Neither Supabase Auth nor PostgREST
// authorizes a Hoverli user. Keep database grants independent of API roles.
const restricted = ['anon', 'authenticated', 'service_role']
export const supabaseRoles = {
  app: 'hoverli_app',
  public: 'hoverli_public',
  retention: 'hoverli_retention',
}

// verify-full protects the client connection. A shared pooler may still
// connect to PostgreSQL without TLS unless SSL enforcement is enabled.
export async function requireDatabaseTLS(db) {
  const result = await db.query('SELECT ssl FROM pg_catalog.pg_stat_ssl WHERE pid=pg_backend_pid()')
  if (result.rows[0]?.ssl !== true) throw Error('TLS required on the PostgreSQL connection')
}

export async function prepareSupabase(db, roles) {
  if (Object.entries(supabaseRoles).some(([key, value]) => roles[key] !== value))
    throw Error('Unexpected Supabase login')
  const ok = await db.query(
    `SELECT 1 WHERE current_user='hoverli_owner' AND session_user=current_user
    AND NOT EXISTS (SELECT FROM pg_class WHERE relnamespace='public'::regnamespace
      AND relkind IN ('r','p') AND relowner<>current_user::regrole)
    AND NOT EXISTS (SELECT FROM pg_roles WHERE rolname=ANY($1::name[])
      AND has_schema_privilege(oid,'public','CREATE'))
    AND (SELECT count(*) FROM pg_roles WHERE rolname=ANY($1::name[]))=3`,
    [restricted],
  )
  if (!ok.rowCount) throw Error('Dedicated Supabase project required')
  await db.query(`ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon, authenticated, service_role;`)
}

export async function protectSupabase(db) {
  const tables = await db.query(`SELECT relname FROM pg_class
    WHERE relnamespace='public'::regnamespace AND relkind IN ('r','p') AND relowner=current_user::regrole`)
  if (!tables.rows.some((row) => row.relname === 'guide_migrations'))
    throw Error('Unexpected schema owner')
  for (const row of tables.rows) {
    const name = 'public.' + pg.escapeIdentifier(row.relname)
    // SQL grants still constrain columns and operations. RLS denies the Data API
    // even if a table grant to an untrusted client role is accidentally restored.
    await db.query(`REVOKE ALL ON TABLE ${name} FROM PUBLIC,anon,authenticated,service_role;
      ALTER TABLE ${name} ENABLE ROW LEVEL SECURITY;
      DROP POLICY IF EXISTS hoverli_server ON ${name};
      CREATE POLICY hoverli_server ON ${name} TO hoverli_app,hoverli_public,hoverli_retention,hoverli_mfa,hoverli_report
        USING (true) WITH CHECK (true);`)
  }
  const views = await db.query(`SELECT relname FROM pg_class WHERE relnamespace='public'::regnamespace
    AND relkind='v' AND relowner=current_user::regrole`)
  for (const row of views.rows)
    await db.query(
      'REVOKE ALL ON public.' +
        pg.escapeIdentifier(row.relname) +
        ' FROM PUBLIC,anon,authenticated,service_role',
    )
  const routines = await db.query(`SELECT oid::regprocedure::text AS routine FROM pg_proc
    WHERE pronamespace='public'::regnamespace AND proowner=current_user::regrole AND prokind='f'`)
  for (const { routine } of routines.rows)
    await db.query('REVOKE ALL ON FUNCTION ' + routine + ' FROM PUBLIC,anon,authenticated,service_role')
  await db.query(`GRANT INSERT(principal,backend_pid,transaction_id,action,target,decision,evidence)
    ON public.operations_mfa TO hoverli_mfa;
    GRANT SELECT(order_id,payment_id,settlement_id,subscription_id,status,completed_at) ON public.cycles TO hoverli_report;
    GRANT SELECT(id,order_id,status,amount,decided_at) ON public.refund_requests TO hoverli_report;
    GRANT SELECT(id,amount,provider) ON public.subscriptions TO hoverli_report;`)
  await checkSupabase(db)
}

export async function checkSupabase(db) {
  const { rows } = await db.query(
    `SELECT current_user AS login, session_user AS principal,
    has_schema_privilege(current_user,'public','CREATE') AS ddl,
    (SELECT count(*) FROM pg_roles WHERE rolname=ANY($1::name[]))::integer AS api_roles,
    (SELECT relowner='hoverli_owner'::regrole FROM pg_class WHERE oid='public.cycles'::regclass) AS owns,
    (SELECT count(*) FROM pg_roles r WHERE r.rolname IN ('hoverli_app','hoverli_public','hoverli_retention','hoverli_mfa','hoverli_report')
       AND r.rolcanlogin AND NOT (r.rolsuper OR r.rolinherit OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication OR r.rolbypassrls)
       AND NOT has_schema_privilege(r.oid,'public','CREATE')
       AND NOT EXISTS (SELECT FROM pg_auth_members WHERE member=r.oid))::integer AS restricted_roles`,
    [restricted],
  )
  const state = rows[0]
  if (
    !state.owns ||
    state.login !== state.principal ||
    !['hoverli_owner', 'hoverli_public'].includes(state.login) ||
    state.ddl !== (state.login === 'hoverli_owner') ||
    state.api_roles !== 3 ||
    state.restricted_roles !== 5
  )
    throw Error('Unexpected Supabase privileges')
  const exposed = await db.query(
    `SELECT 1 FROM pg_roles r WHERE r.rolname=ANY($1::name[]) AND
      (EXISTS (SELECT FROM pg_class c WHERE c.relnamespace='public'::regnamespace
        AND c.relkind IN ('r','p') AND c.relowner='hoverli_owner'::regrole
        AND (NOT c.relrowsecurity OR has_any_column_privilege(r.oid,c.oid,'SELECT,INSERT,UPDATE,REFERENCES')
        OR has_table_privilege(r.oid,c.oid,'DELETE,TRUNCATE,TRIGGER')))
       OR EXISTS (SELECT FROM pg_proc p WHERE p.pronamespace='public'::regnamespace
        AND p.proowner='hoverli_owner'::regrole AND has_function_privilege(r.oid,p.oid,'EXECUTE')))`,
    [restricted],
  )
  if (exposed.rowCount) throw Error('Supabase API privileges detected')
}
