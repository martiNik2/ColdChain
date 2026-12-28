from main import app
from data.data_access import query_db, get_transaction
import pytest
from data.models import Alert, Shipment, Logger
import datetime


@pytest.fixture(autouse=True, scope='module')
async def setup_transit():
	async with get_transaction() as tr:
		logger = await query_db(
			tr,
			'SELECT * FROM create_logger(%s)',
			(datetime.datetime.now().date().isoformat(),),
			Logger
		)

		if not logger:
			raise RuntimeError('failed to create logger')

		expected_delivery = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=2)
		shipment = await query_db(
			tr,
			'SELECT * FROM create_shipment(%s,%s,%s,%s,%s,%s,%s)',
			('pfizer','lot2',200,'central-store','pharmacy-2',logger[0].id,expected_delivery.isoformat()),
			Shipment
		)

		if not shipment:
			raise RuntimeError('failed to create shipment')

		shipment = await query_db(
			tr,
			'SELECT * FROM update_shipment(%s,%s,%s,%s,%s)',
			(shipment[0].id, 'in-transit', None, None, None),
			Shipment
		)

		if not shipment:
			raise RuntimeError('failed to update shipment')
			
	try:
		yield (logger[0], shipment[0])

	finally:
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM alerts',
				(shipment[0].id,)
			)
			await query_db(
				tr,
				'DELETE FROM readings WHERE shipment_id = %s',
				(shipment[0].id,)
			)
			await query_db(
				tr,
				"DELETE FROM shipments WHERE id = %s",
				(shipment[0].id, )
			)
			await query_db(
				tr,
				"DELETE FROM loggers WHERE id = %s",
				(logger[0].id,)
			)


@pytest.mark.integration
@pytest.mark.anyio
async def test_late_shipment_alert(client, setup_transit):
	async with get_transaction() as tr:
		await query_db(
			tr,
			'SELECT check_shipments_late()',
			()
		)

	async with get_transaction() as tr:
		shipment = await query_db(
			tr,
			'SELECT * FROM shipments WHERE id = %s',
			(setup_transit[1].id,),
			Shipment
		)

		assert shipment is not None
		assert len(shipment) == 1

		assert shipment[0].late_alert_triggered is True

	async with get_transaction() as tr:
		query = await tr.execute("SELECT * FROM alerts WHERE body ILIKE %s",(f"%{shipment[0].id}%",))
		ob = await query.fetchall()

		assert ob is not None

		assert len(ob) == 2


@pytest.mark.integration
@pytest.mark.anyio
async def test_late_shipment_duplicate_alert(client, setup_transit):
	async with get_transaction() as tr:
		await query_db(
			tr,
			'SELECT check_shipments_late()',
			()
		)

	async with get_transaction() as tr:
		shipment = await query_db(
			tr,
			'SELECT * FROM shipments WHERE id = %s',
			(setup_transit[1].id,),
			Shipment
		)

		assert shipment is not None
		assert len(shipment) == 1

		assert shipment[0].late_alert_triggered is True

	async with get_transaction() as tr:
		query = await tr.execute("SELECT * FROM alerts WHERE body ILIKE %s",(f"%{shipment[0].id}%",))
		ob = await query.fetchall()

		assert ob is not None

		assert len(ob) == 2

	async with get_transaction() as tr:
		await query_db(
			tr,
			'DELETE FROM alerts',
			()
		)


@pytest.mark.integration
@pytest.mark.anyio
async def test_alert_no_shipment_readings(client, setup_transit):
	last_reading = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5)

	async with get_transaction() as tr:
		await query_db(
			tr,
			'UPDATE shipments SET last_reading = %s WHERE id =%s',
			(last_reading.isoformat(), setup_transit[1].id)
		)

	async with get_transaction() as tr:
		await query_db(
			tr,
			'SELECT check_shipments_no_readings()',
			()
		)

	async with get_transaction() as tr:
		shipment = await query_db(
			tr,
			'SELECT * FROM shipments WHERE id = %s',
			(setup_transit[1].id,),
			Shipment
		)

		assert shipment is not None
		assert len(shipment) == 1

		assert shipment[0].no_readings_alert_triggered is True

	async with get_transaction() as tr:
		query = await tr.execute("SELECT * FROM alerts WHERE body ILIKE %s",(f"%{shipment[0].id}%",))
		ob = await query.fetchall()

		assert ob is not None

		assert len(ob) == 2


@pytest.mark.integration
@pytest.mark.anyio
async def test_alert_no_shipment_readings_duplicate(client, setup_transit):
	async with get_transaction() as tr:
		await query_db(
			tr,
			'SELECT check_shipments_no_readings()',
			()
		)

	async with get_transaction() as tr:
		shipment = await query_db(
			tr,
			'SELECT * FROM shipments WHERE id = %s',
			(setup_transit[1].id,),
			Shipment
		)

		assert shipment is not None
		assert len(shipment) == 1

		assert shipment[0].no_readings_alert_triggered is True

	async with get_transaction() as tr:
		query = await tr.execute("SELECT * FROM alerts WHERE body ILIKE %s",(f"%{shipment[0].id}%",))
		ob = await query.fetchall()

		assert ob is not None

		assert len(ob) == 2