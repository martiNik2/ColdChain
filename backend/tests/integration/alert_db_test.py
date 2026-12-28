from data.dtos import CreateReadingDTO
from data.data_access import query_db, get_transaction
import pytest
from data.models import Alert, Shipment, Logger
import datetime


@pytest.mark.integration
@pytest.mark.anyio
async def test_dispatch_alert(client, setup_transit_late):
	async with get_transaction() as tr:
		shipment = await query_db(
			tr,
			'SELECT * FROM shipments WHERE id = %s',
			(setup_transit_late[1].id,),
			Shipment
		)

		assert shipment is not None
		assert len(shipment) == 1

		assert shipment[0].state == 'in-transit'

	async with get_transaction() as tr:
		alert = await query_db(
			tr,
			"SELECT * FROM alerts WHERE body ILIKE %s",
			(f"%{shipment[0].id}%",),
			Alert
		)

		assert alert is not None

		assert len(alert) == 1
		assert alert[0].title == "Shipment dispatched"

	async with get_transaction() as tr:
		await query_db(
			tr,
			'DELETE FROM alerts',
			()
		)


@pytest.mark.integration
@pytest.mark.anyio
async def test_late_shipment_alert(client, setup_transit_late):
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
			(setup_transit_late[1].id,),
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
async def test_late_shipment_duplicate_alert(client, setup_transit_late):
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
			(setup_transit_late[1].id,),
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
async def test_alert_no_shipment_readings(client, setup_transit_valid):
	last_reading = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5)

	async with get_transaction() as tr:
		await query_db(
			tr,
			'UPDATE shipments SET last_reading = %s WHERE id =%s',
			(last_reading.isoformat(), setup_transit_valid[1].id)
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
			(setup_transit_valid[1].id,),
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
async def test_alert_no_shipment_readings_duplicate(client, setup_transit_valid):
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
			(setup_transit_valid[1].id,),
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

	async with get_transaction() as tr:
		await query_db(
			tr,
			'DELETE FROM alerts',
			()
		)


@pytest.mark.integration
@pytest.mark.anyio
async def test_alert_excursion(client, setup_transit_valid):
	response = await client.post(
		'/readings',
		json=CreateReadingDTO(
			logger_id= setup_transit_valid[0].id,
			time = datetime.datetime.now(datetime.timezone.utc),
			temperature = -3
		).model_dump(mode='json')
	)

	assert response.status_code == 201

	async with get_transaction() as tr:
		shipment = await query_db(
			tr,
			'SELECT * FROM shipments WHERE id = %s',
			(setup_transit_valid[1].id,),
			Shipment
		)

		assert shipment is not None
		assert len(shipment) == 1

		assert shipment[0].excursion == True

	async with get_transaction() as tr:

		alert = await query_db(
			tr,
			'SELECT * FROM alerts WHERE body ILIKE %s',
			(f"%{shipment[0].id}%",),
			Alert
		)

		assert alert is not None

		assert len(alert) == 1
		assert alert[0].title == "Excursion detected"
