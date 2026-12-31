import pg from 'pg'
export async function applyRoles(db, roles) {
  const names = [roles.app, roles.public, roles.retention]
  if (
    new Set(names).size !== 3 ||
    names.some((n) => typeof n !== 'string' || n === 'public' || !/^[a-z_][a-z0-9_]{2,62}$/.test(n))
  )
    throw Error('Three independent roles required')
  const check = await db.query(
    `SELECT rolname FROM pg_roles WHERE rolname=ANY($1::name[])
    AND rolcanlogin AND NOT rolsuper AND NOT rolcreatedb AND NOT rolcreaterole
    AND NOT rolreplication AND NOT rolbypassrls AND NOT rolinherit
    AND NOT EXISTS(SELECT 1 FROM pg_auth_members WHERE member=pg_roles.oid)
    AND NOT EXISTS(SELECT 1 FROM pg_class WHERE relowner=pg_roles.oid AND relnamespace='public'::regnamespace)
    AND NOT EXISTS(SELECT 1 FROM pg_database WHERE datname=current_database() AND datdba=pg_roles.oid)
    AND NOT has_database_privilege(oid,current_database(),'CREATE')
    AND NOT EXISTS(SELECT 1 FROM public.operations_staff WHERE principal=pg_roles.rolname)
    AND rolname<>current_user`,
    [names],
  )
  if (check.rowCount !== 3) throw Error('Unsafe runtime role')
  const [app, web, job] = names.map(pg.escapeIdentifier)
  await db.query(`
    SET LOCAL search_path TO pg_catalog, public, pg_temp;
    REVOKE CREATE ON SCHEMA public FROM ${app}, ${web}, ${job};
    REVOKE ALL ON TABLE
      public.guide_migrations, public."user", public."session", public."account", public."verification",
      public.subscriptions, public.cycles, public.receipts, public.boards, public.board_items,
      public.shares, public.request_counts, public.price_catalog, public.payment_reviews,
      public.local_identities, public.login_challenges, public.identity_profiles, public.oauth_challenges, public.customer_access,
      public.board_requests, public.recognition_usage, public.support_tickets, public.privacy_requests, public.operations_staff,
      public.vouchers, public.credit_cases, public.gallery_daily, public.release_checks, public.support_escalations,
      public.workspace_refunds, public.workspace_reviews, public.workspace_unsettled,
      public.operations_proposals, public.operations_audit, public.operations_mfa, public.refund_requests
      FROM PUBLIC, ${app}, ${web}, ${job};
    REVOKE ALL ON FUNCTION public.operate(text,text,text,text), public.release_approved(text,text,text),
      public.refund_operation(text,text,text,text), public.customer_operation(text,text,text), public.check_customer_session(),
      public.voucher_operation(text,text,text,text,text), public.voucher_price(text,text,text,text,boolean),
      public.credit_operation(text,text,text,text),
      public.count_gallery(text),public.business_summary(text,integer),public.finance_work(text,text,timestamptz,integer)
      FROM PUBLIC, ${app}, ${web}, ${job};
    GRANT EXECUTE ON FUNCTION public.count_gallery(text), public.release_approved(text,text,text) TO ${web};
    GRANT USAGE ON SCHEMA public TO ${app}, ${web}, ${job};
    GRANT SELECT,INSERT,UPDATE ON request_counts TO ${app},${web};
    GRANT SELECT(id,request_key,request_hash),INSERT(request_key,request_hash,topic,language,reply_to,message,example_id,engine,revision)
      ON support_tickets TO ${web};
    GRANT SELECT,INSERT,UPDATE(name) ON "user" TO ${app};
    GRANT SELECT(owner_id,suspended_at) ON customer_access TO ${app};
    GRANT SELECT,INSERT,UPDATE,DELETE ON "session",login_challenges,oauth_challenges,boards,board_items TO ${app};
    GRANT SELECT,INSERT,UPDATE(google_subject) ON identity_profiles TO ${app};
    GRANT SELECT,INSERT,UPDATE(revoked_at) ON shares TO ${app};
    GRANT SELECT,INSERT,UPDATE(cancelled_at) ON privacy_requests TO ${app};
    GRANT SELECT,INSERT ON board_requests,receipts TO ${app};
    GRANT SELECT,INSERT(owner_id,request_key,request_hash,result_hash,media_key,kind,period_start,tier),
      UPDATE(reversed_at) ON recognition_usage TO ${app};
    GRANT SELECT(owner_id,request_key,created_at),DELETE ON recognition_usage TO ${job};
    GRANT SELECT(id,owner_id,request_key,state,reason),INSERT(owner_id,request_key,reason) ON credit_cases TO ${app};
    GRANT EXECUTE ON FUNCTION voucher_price(text,text,text,text,boolean) TO ${app};
    GRANT SELECT ON price_catalog TO ${app};
    GRANT SELECT(id,order_id,request_key,amount,reason,status,created_at,decided_at,rejection),
      INSERT(order_id,request_key,amount,reason) ON refund_requests TO ${app};
    GRANT SELECT,INSERT(fingerprint,subscription_id,reason,order_id,payment_id) ON payment_reviews TO ${app};
    GRANT SELECT,INSERT(owner_id,request_key,offer,amount,currency,status,consent_at,months,price_version,renewal,
      renewal_consent_at,mandate_id,terms_version,provider),
      UPDATE(status,grace_until,paid_through,last_cycle,anchor_at,anchor_cycle,cancelled_at) ON subscriptions TO ${app};
    GRANT SELECT,INSERT(id,subscription_id,owner_id,number,due_at,ends_at,status,method,request_key,request_hash,
      opened_at,expires_at,terms_version,language,scheduled_at),
      UPDATE(status,payment_id,due_at,ends_at,completed_at,provider_session_id,provider_requested_at,doku_token,
        expires_at,check_attempts,check_after) ON cycles TO ${app};
    GRANT SELECT(id,owner_id,updated_at),DELETE ON boards TO ${job};
    GRANT SELECT(id,expires_at,revoked_at),DELETE ON shares TO ${job};
    GRANT SELECT(owner_id,request_key,created_at),DELETE ON board_requests TO ${job};
    GRANT SELECT(fingerprint,created_at),DELETE ON login_challenges,oauth_challenges TO ${job};
    GRANT SELECT(key_hash,reset_at),DELETE ON request_counts TO ${job};
    GRANT SELECT(id,"expiresAt"),DELETE ON "session","verification" TO ${job};
    GRANT SELECT(id,closed_at),DELETE ON support_tickets TO ${job};
    GRANT SELECT(id,owner_id,due_at,cancelled_at,completed_at),UPDATE(completed_at) ON privacy_requests TO ${job};
    GRANT SELECT(id,owner_id,paid_through,grace_until,clock_offset,status,renewal,cancelled_at) ON subscriptions TO ${job};
    GRANT SELECT(subscription_id,status) ON cycles TO ${job};
    GRANT SELECT(subscription_id,resolved_at) ON payment_reviews TO ${job};
    GRANT INSERT(action,subject,reference) ON operations_audit TO ${job};
  `)
  const bad = await db.query(
    `SELECT 1 FROM pg_roles r WHERE rolname=ANY($1::name[])
    AND (has_schema_privilege(oid,'public','CREATE') OR
         has_function_privilege(oid,'public.operate(text,text,text,text)','EXECUTE') OR
         has_function_privilege(oid,'public.refund_operation(text,text,text,text)','EXECUTE') OR
         has_function_privilege(oid,'public.customer_operation(text,text,text)','EXECUTE') OR
         has_any_column_privilege(oid,'public.vouchers','SELECT,INSERT,UPDATE') OR
         has_function_privilege(oid,'public.voucher_operation(text,text,text,text,text)','EXECUTE') OR
         has_any_column_privilege(oid,'public.customer_access','INSERT,UPDATE') OR
         has_table_privilege(oid,'public.customer_access','DELETE,TRUNCATE') OR
         has_column_privilege(oid,'refund_requests','status','INSERT,UPDATE') OR
         has_function_privilege(oid,'public.release_approved(text,text,text)','EXECUTE')<>(rolname=$2::name) OR
         has_any_column_privilege(oid,'public.operations_mfa','SELECT,INSERT,UPDATE,REFERENCES') OR
         has_table_privilege(oid,'public.operations_mfa','DELETE,TRUNCATE,TRIGGER') OR
         has_table_privilege(oid,'operations_audit','DELETE,UPDATE') OR
         has_column_privilege(oid,'payment_reviews','resolved_at','UPDATE,INSERT') OR
         has_column_privilege(oid,'cycles','settlement_id','UPDATE,INSERT'))`,
    [names, roles.public],
  )
  if (bad.rowCount) throw Error('Unexpected privileges')
}
