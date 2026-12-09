CREATE OR REPLACE PROCEDURE create_logger(
	logger_calibration_date DATE
)
LANGUAGE plpgsql
AS $$
BEGIN
	INSERT INTO loggers(calibration_date)
	VALUES (logger_calibration_date);
END;
$$;

CREATE OR REPLACE PROCEDURE update_logger(
	logger_id UUID,
	logger_calibration_date DATE
)
LANGUAGE plpgsql
AS $$
BEGIN
	UPDATE loggers
	SET calibration_date=logger_calibration_date
	WHERE id=logger_id;
END;
$$;
