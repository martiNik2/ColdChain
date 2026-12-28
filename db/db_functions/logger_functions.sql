CREATE OR REPLACE FUNCTION create_logger(
	logger_calibration_date DATE
)
RETURNS SETOF loggers
LANGUAGE plpgsql
AS $$
BEGIN
	RETURN QUERY
	INSERT INTO loggers(calibration_date)
	VALUES (logger_calibration_date)
	RETURNING *;
END;
$$;

CREATE OR REPLACE FUNCTION update_logger(
	logger_id UUID,
	logger_active_on_shipment BOOLEAN
)
RETURNS SETOF loggers
LANGUAGE plpgsql
AS $$
BEGIN
	RETURN QUERY
	UPDATE loggers
	SET 
		active_on_shipment = logger_active_on_shipment
	WHERE id=logger_id
	RETURNING *;
END;
$$;

CREATE OR REPLACE FUNCTION update_logger(
	logger_id UUID,
	logger_calibration_date DATE
)
RETURNS SETOF loggers
LANGUAGE plpgsql
AS $$
BEGIN
	RETURN QUERY
	UPDATE loggers
	SET 
		calibration_date = logger_calibration_date
	WHERE id=logger_id
	RETURNING *;
END;
$$;

