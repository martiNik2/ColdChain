CREATE OR REPLACE FUNCTION create_alert(
	a_title TEXT,
	a_body TEXT,
	a_target_site TEXT
)
RETURNS SETOF alerts
LANGUAGE plpgsql
AS $$
BEGIN
	RETURN QUERY
	INSERT INTO alerts(title, body, target_site)
	VALUES (a_title, a_body, a_target_site)
	RETURNING *;
END;
$$;

