CREATE OR REPLACE FUNCTION check_arrival_temperature()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
	IF NEW.arrival_temperature IS NOT NULL THEN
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