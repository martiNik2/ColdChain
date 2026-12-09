CREATE OR REPLACE PROCEDURE create_audit(
	a_actor_id UUID,
	a_action TEXT,
	a_target TEXT
)
LANGUAGE plpgsql
AS $$
BEGIN
	INSERT INTO audit_entries(actor_id, action, target)
	VALUES (a_actor_id, a_action, a_target);
END;
$$;