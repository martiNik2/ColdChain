CREATE OR REPLACE PROCEDURE create_reading(
	r_shipment_id UUID,
	r_time TIMESTAMPTZ,
	r_temperature REAL
)
LANGUAGE plpgsql
AS $$
BEGIN
	INSERT INTO readings(shipment_id, time, temperature)
	VALUES (r_shipment_id, r_time, r_temperature);
END;
$$;