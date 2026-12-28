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
		state=COALESCE(s_state, state),
		excursion=COALESCE(s_excursion, excursion),
		arrival_temperature=COALESCE(s_arrival_temperature, arrival_temperature),
		release_actor_id=COALESCE(s_release_actor_id, release_actor_id)
	WHERE id=s_id
	RETURNING *;
END;
$$;

CREATE OR REPLACE FUNCTION check_shipments_late()
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
	v_shipment RECORD;
BEGIN
	FOR v_shipment IN 
		UPDATE shipments
		SET late_alert_triggered = true
		WHERE 
			state = 'in-transit'
			AND (NOW() - expected_arrival) > INTERVAL '2 hours'
			AND late_alert_triggered = false
		RETURNING id, origin, destination
	LOOP
		PERFORM create_alert(
			'Shipment late',
			format(
				'Shipment with id %s is late by 2 hours, headed to %s.',
				v_shipment.id,
				v_shipment.destination
			),
			v_shipment.origin
		);
		PERFORM create_alert(
			'Shipment late',
			format(
				'Shipment with id %s is late by 2 hours, headed to %s.',
				v_shipment.id,
				v_shipment.destination
			),
			v_shipment.destination
		);
	END LOOP;
END;
$$;


CREATE OR REPLACE FUNCTION check_shipments_no_readings()
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
	v_shipment RECORD;
BEGIN
	FOR v_shipment IN 
		UPDATE shipments
		SET no_readings_alert_triggered = true
		WHERE 
			state = 'in-transit'
			AND (NOW() - last_reading) > INTERVAL '2 hours'
			AND no_readings_alert_triggered = false
		RETURNING id, origin, destination, last_reading
	LOOP
		PERFORM create_alert(
			'Shipment signal lost',
			format(
				'Shipment with id %s has not sent a reading in 2 hours with last reading at %s, headed to %s',
				v_shipment.id,
				v_shipment.last_reading,
				v_shipment.destination
			),
			v_shipment.origin
		);
		PERFORM create_alert(
			'Shipment signal lost',
			format(
				'Shipment with id %s has not sent a reading in 2 hours with last reading at %s, headed to %s',
				v_shipment.id,
				v_shipment.last_reading,
				v_shipment.destination
			),
			v_shipment.destination
		);
	END LOOP;
END;
$$;
