-- Web processes can check a particular decision but cannot enumerate staff.
CREATE FUNCTION release_approved(artifact text, scope text, proof text)
RETURNS boolean LANGUAGE sql STABLE STRICT SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp AS $$
 SELECT EXISTS(
    SELECT 1 FROM operations_proposals p
      JOIN operations_staff e ON p.requester=e.principal
      JOIN operations_staff r ON p.approver=r.principal
    WHERE p.action='release' AND p.target=artifact AND p.decision=scope AND p.evidence=proof
      AND p.approved_at>now()-interval '30 days' AND p.approver<>p.requester
      AND e.duty='editor' AND r.duty='reviewer'
      AND least(e.expires_at,r.expires_at)>now() AND e.revoked_at IS NULL AND r.revoked_at IS NULL
 );
$$;
REVOKE ALL ON FUNCTION release_approved(text,text,text) FROM PUBLIC;
