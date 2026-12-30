INSERT INTO loggers(id, calibration_date)
VALUES('cb89d6a3-31b6-44ac-9d24-a7e9bcb1d80f', '2026-11-28');
INSERT INTO loggers(id, calibration_date)
VALUES('cccccccc-31b6-44ac-9d24-a7e9bcb1d80f', '2026-11-28');
-- SELECT NULL FROM create_logger('2026-12-12');
-- SELECT NULL FROM create_logger('2026-10-21');
-- SELECT NULL FROM create_logger('2026-09-30');
-- SELECT NULL FROM create_logger('2026-08-31');
-- SELECT NULL FROM create_logger('2026-01-01');
-- SELECT NULL FROM create_logger('2026-12-12');
-- SELECT NULL FROM create_logger('2026-10-21');
-- SELECT NULL FROM create_logger('2026-09-29');
-- SELECT NULL FROM create_logger('2026-09-15');
-- SELECT NULL FROM create_logger('2026-06-01');
-- SELECT NULL FROM create_logger('2026-03-10');
-- SELECT NULL FROM create_logger('2026-01-01');

INSERT INTO shipments(logger_id, product, lots, doses, origin, destination, expected_arrival, state, arrival_temperature)
VALUES(
	'cccccccc-31b6-44ac-9d24-a7e9bcb1d80f',
	'Comirnaty 30mcg/0.3mL',
	'23t,45h',
	100::SMALLINT,
	'central-store',
	'pharmacy-2',
	NOW() + INTERVAL '12 hours',
	'quarantined',
	-1.2::REAL
);

-- SELECT NULL FROM create_shipment(
--     'Comirnaty 30mcg/0.3mL',
--     'lot1,lot2',
--     200::SMALLINT,
--     'central-store',
--     'pharmacy-1',
--     (SELECT id FROM loggers WHERE active_on_shipment = false LIMIT 1),
--     NOW() + INTERVAL '4 hours'
-- );

-- SELECT NULL FROM create_shipment(
--     'Spikevax 0.1mg/mL',
--     'LOT-2026-A1,LOT-2026-A2',
--     350::SMALLINT,
--     'central-store',
--     'pharmacy-2',
--     (SELECT id FROM loggers WHERE active_on_shipment = false LIMIT 1),
--     NOW() + INTERVAL '6 hours'
-- );

-- SELECT NULL FROM create_shipment(
--     'Vaxzevria 5x10^10 vp',
--     'LOT-2026-B4',
--     500::SMALLINT,
--     'central-store',
--     'pharmacy-1',
--     (SELECT id FROM loggers WHERE active_on_shipment = false LIMIT 1),
--     NOW() + INTERVAL '3 hours'
-- );

-- SELECT NULL FROM create_shipment(
--     'Priorix MMR',
--     'LOT-2026-C9,LOT-2026-C10',
--     150::SMALLINT,
--     'central-store',
--     'pharmacy-1',
--     (SELECT id FROM loggers WHERE active_on_shipment = false LIMIT 1),
--     NOW() + INTERVAL '8 hours'
-- );

-- SELECT NULL FROM create_shipment(
--     'Engerix-B 20mcg/mL',
--     'LOT-2026-D2',
--     400::SMALLINT,
--     'central-store',
--     'pharmacy-2',
--     (SELECT id FROM loggers WHERE active_on_shipment = false LIMIT 1),
--     NOW() + INTERVAL '5 hours'
-- );

-- SELECT NULL FROM update_shipment(
--     (SELECT id FROM shipments WHERE excursion = false LIMIT 1),
--     'quarantined',
--     true,
--     10.2,
-- 	NULL
-- );

-- SELECT NULL FROM update_shipment(
--     (SELECT id FROM shipments WHERE destination = 'pharmacy-2' LIMIT 1),
--     'in-transit',
--     false,
--     NULL,
-- 	NULL
-- );

-- SELECT NULL FROM update_shipment(
--     (SELECT id FROM shipments WHERE excursion = false ORDER BY doses LIMIT 1),
--     'delivered',
--     true,
--     NULL,
-- 	NULL
-- );



