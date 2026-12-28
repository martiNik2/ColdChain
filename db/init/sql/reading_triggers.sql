CREATE OR REPLACE FUNCTION check_excursion()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
	ship RECORD;
	reading RECORD;
	time_counter INTERVAL := INTERVAL '0 minutes';
	prev_time TIMESTAMPTZ := NULL;
BEGIN
	SELECT * INTO ship FROM shipments WHERE id = NEW.shipment_id AND excursion = false;

	IF NOT FOUND OR COALESCE(ship.excursion, false) THEN
		RETURN NEW;
	END IF;

	IF NEW.temperature < 0 THEN
		UPDATE shipments
		SET excursion = true
		WHERE id = ship.id AND excursion = false;
		PERFORM create_alert(
			'Excursion detected',
			format(
				'Shipment with id %s has dropped below 0C at %s, headed to %s',
				ship.id,
				NEW.time,
				ship.destination
			),
			ship.origin
		);
		PERFORM create_alert(
			'Excursion detected',
			format(
				'Shipment with id %s has dropped below 0C at %s, headed to %s',
				ship.id,
				NEW.time,
				ship.destination
			),
			ship.destination
		);
	ELSE
		FOR reading IN
		  	SELECT time, temperature
			FROM(
				SELECT time, temperature
				FROM readings
				WHERE shipment_id = ship.id
				ORDER BY time DESC
				LIMIT 10
			) AS recent_readings
			ORDER BY time ASC
		LOOP
			IF reading.temperature < 2 OR reading.temperature > 8 THEN
				IF prev_time IS NOT NULL THEN
					time_counter := time_counter + (reading.time - prev_time);
				END IF;

				prev_time := reading.time;

				IF time_counter >= INTERVAL '30 minutes' THEN
					UPDATE shipments
					SET excursion = true
					WHERE id = ship.id AND excursion = false;

					PERFORM create_alert(
						'Excursion detected',
						format(
							'Shipment with id %s was outside the safe range for %s minutes, headed to %s',
							ship.id,
							time_counter,
							ship.destination
						),
						ship.origin
					);
					PERFORM create_alert(
						'Excursion detected',
						format(
							'Shipment with id %s was outside the safe range for %s minutes, headed to %s',
							ship.id,
							time_counter,
							ship.destination
						),
						ship.destination
					);
					EXIT;
				END IF;
			ELSE
				time_counter := INTERVAL '0 minutes';
				prev_time := NULL;
			END IF;
		END LOOP;
	END IF;
	RETURN NEW;
END;
$$;


CREATE TRIGGER reading_insert_trigger
AFTER INSERT ON readings
FOR EACH ROW
EXECUTE FUNCTION check_excursion();