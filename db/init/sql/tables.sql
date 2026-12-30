CREATE TABLE IF NOT EXISTS loggers(
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	calibration_date DATE,
	active_on_shipment BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS shipments(
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	product TEXT NOT NULL,
	lots TEXT NOT NULL,
	doses SMALLINT NOT NULL,
	origin TEXT NOT NULL,
	destination TEXT NOT NULL,
	logger_id UUID NOT NULL,
	expected_arrival TIMESTAMPTZ NOT NULL,
	state TEXT DEFAULT 'created',
	excursion BOOLEAN NOT NULL DEFAULT false,
	arrival_temperature REAL,
	release_actor_id UUID,
	last_reading TIMESTAMPTZ,
	no_readings_alert_triggered BOOLEAN NOT NULL DEFAULT false,
	late_alert_triggered BOOLEAN NOT NULL DEFAULT false,
	CONSTRAINT logger_id_fk FOREIGN KEY (logger_id) REFERENCES loggers(id)
);

CREATE TABLE IF NOT EXISTS readings(
	shipment_id UUID,
	time TIMESTAMPTZ NOT NULL,
	temperature REAL NOT NULL,
	PRIMARY KEY (shipment_id, time),
	CONSTRAINT shipment_fk FOREIGN KEY (shipment_id) REFERENCES shipments(id)
);

CREATE TABLE IF NOT EXISTS audit_entries(
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	actor_id UUID NOT NULL,
	action TEXT NOT NULL,
	target TEXT NOT NULL,
	description TEXT,
	time TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS alerts(
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	title TEXT NOT NULL,
	body TEXT NOT NULL,
	target_site TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS shipment_id_idx ON shipments(id);
CREATE INDEX IF NOT EXISTS logger_id_idx ON loggers(id);