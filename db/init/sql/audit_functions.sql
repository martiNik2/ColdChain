CREATE OR REPLACE FUNCTION create_audit(
	a_actor_id UUID,
	a_action TEXT,
	a_target TEXT,
	a_description TEXT
)
RETURNS SETOF audit_entries
LANGUAGE plpgsql
AS $$
BEGIN
	RETURN QUERY
	INSERT INTO audit_entries(actor_id, action, target, description)
	VALUES (a_actor_id, a_action, a_target, a_description)
	RETURNING *;
END;
$$;