CREATE OR REPLACE FUNCTION create_shipment(
	s_product TEXT,
	s_lots TEXT,
	s_doses SMALLINT,
	s_origin TEXT,
	s_destination TEXT,
	s_logger_id UUID,
	s_expected_arrival TIMESTAMPTZ
)
RETURNS SETOF shipments
LANGUAGE plpgsql
AS $$
BEGIN
	UPDATE loggers
	SET active_on_shipment = true
	WHERE id = s_logger_id;
	RETURN QUERY
	INSERT INTO shipments(product, lots, doses, origin, destination, logger_id, expected_arrival)
	VALUES (s_product, s_lots, s_doses, s_origin, s_destination, s_logger_id, s_expected_arrival)
	RETURNING *;
END;
$$;

CREATE OR REPLACE FUNCTION update_shipment(
	s_id UUID,
	s_state TEXT,
	s_excursion BOOLEAN,
	s_arrival_temperature REAL,
	s_release_actor_id UUID
)
RETURNS SETOF shipments
LANGUAGE plpgsql
AS $$
BEGIN
	RETURN QUERY
	UPDATE shipments
	SET 
		state=s_state,
		excursion=COALESCE(s_excursion, excursion),
		arrival_temperature=COALESCE(s_arrival_temperature, arrival_temperature),
		release_actor_id=COALESCE(s_release_actor_id, release_actor_id)
	WHERE id=s_id
	RETURNING *;
END;
$$;
