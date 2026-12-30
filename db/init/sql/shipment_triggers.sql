CREATE OR REPLACE FUNCTION check_arrival_temperature()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
	IF NEW.arrival_temperature IS NOT NULL AND NEW.arrival_temperature IS DISTINCT FROM OLD.arrival_temperature THEN
		IF NEW.arrival_temperature < 2 OR NEW.arrival_temperature > 8 OR NEW.excursion = true THEN
			NEW.state := 'quarantined';
		ELSE
			NEW.state := 'accepted';
		END IF;
	END IF;	
	RETURN NEW;
END;
$$;


CREATE TRIGGER shipment_update_trigger
BEFORE UPDATE OF arrival_temperature ON shipments
FOR EACH ROW
EXECUTE FUNCTION check_arrival_temperature();


CREATE OR REPLACE FUNCTION send_alert_on_dispatch()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
	IF NEW.state = 'in-transit' THEN
		PERFORM create_alert(
			'Shipment dispatched',
			format(
				'Shipment with id %s has been dispatched to site %s and is now in-transit',
				NEW.id,
				NEW.destination
			),
			NEW.destination
		);
	END IF;	
	RETURN NEW;
END;
$$;


CREATE TRIGGER dispatch_alert_trigger
AFTER UPDATE OF state ON shipments
FOR EACH ROW
WHEN (NEW.state = 'in-transit' AND OLD.state IS DISTINCT FROM 'in-transit')
EXECUTE FUNCTION send_alert_on_dispatch();