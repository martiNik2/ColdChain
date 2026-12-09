CREATE OR REPLACE PROCEDURE create_shipment(
	s_product TEXT,
	s_lots TEXT,
	s_doses SMALLINT,
	s_origin TEXT,
	s_destination TEXT,
	s_logger_id UUID,
	s_expected_arrival TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
BEGIN
	INSERT INTO shipments(product, lots, doses, origin, destination, logger_id, expected_arrival)
	VALUES (s_product, s_lots, s_doses, s_origin, s_destination, s_logger_id, s_expected_arrival);
END;
$$;

CREATE OR REPLACE PROCEDURE update_shipment(
	s_id UUID,
	s_state TEXT,
	s_excursion BOOLEAN,
	s_arrival_temperature REAL,
	s_release_actor_id UUID
)
LANGUAGE plpgsql
AS $$
BEGIN
	UPDATE shipments
	SET 
		state=s_state,
		excursion=s_excursion,
		arrival_temperature=s_arrival_temperature,
		release_actor_id=s_release_actor_id
	WHERE id=s_id;
END;
$$;
