CREATE OR REPLACE FUNCTION create_reading(
	r_shipment_id UUID,
	r_time TIMESTAMPTZ,
	r_temperature REAL
)
RETURNS SETOF readings
LANGUAGE plpgsql
AS $$
BEGIN
	RETURN QUERY
	INSERT INTO readings(shipment_id, time, temperature)
	VALUES (r_shipment_id, r_time, r_temperature)
	ON CONFLICT DO NOTHING
	RETURNING *;
END;
$$;

CREATE OR REPLACE FUNCTION get_readings_by_shipment(
	r_shipment_id UUID
)
RETURNS SETOF readings
LANGUAGE plpgsql
AS $$
BEGIN
	RETURN QUERY
	SELECT *
	FROM readings
	WHERE shipment_id = r_shipment_id
	ORDER BY time ASC;
END;
$$;
