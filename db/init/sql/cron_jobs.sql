SELECT cron.schedule('check late shipments', '*/5 * * * *', 'PERFORM check_shipments_late()');
SELECT cron.schedule('check lost shipments', '*/5 * * * *', 'PERFORM check_shipments_no_readings()');
