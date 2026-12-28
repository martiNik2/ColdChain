import pytest
import datetime
from httpx import ASGITransport, AsyncClient
from data.models import Logger, Shipment
from data.data_access import get_transaction, query_db
from main import app

@pytest.fixture(scope='session')
def anyio_backend():
	return "asyncio"


@pytest.fixture(scope='session')
async def client():
	transport = ASGITransport(app=app)
	async with app.router.lifespan_context(app):
		async with AsyncClient(transport=transport, base_url="http://test") as ac:
			yield ac


@pytest.fixture(autouse=True, scope='module')
async def setup_db(request):
	if request.node.get_closest_marker("integration") is None:
		return

	async with get_transaction() as tr:
		logger = await query_db(
			tr,
			'SELECT * FROM create_logger(%s)',
			(datetime.datetime.now().date().isoformat(),),
			Logger
		)

		if not logger:
			raise RuntimeError('failed to create logger')

		shipment = await query_db(
			tr,
			'SELECT * FROM create_shipment(%s,%s,%s,%s,%s,%s,%s)',
			('pfizer','lot2',200,'central-store','pharmacy-2',logger[0].id,datetime.datetime.now(datetime.timezone.utc).isoformat()),
			Shipment
		)

		if not shipment:
			raise RuntimeError('failed to create shipment')
			
	try:
		yield (logger[0], shipment[0])

	finally:
		async with get_transaction() as tr:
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


@pytest.fixture(autouse=True, scope='module')
async def setup_transit_late(request):
	if request.node.get_closest_marker("integration") is None:
		return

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
				()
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


@pytest.fixture(autouse=True, scope='module')
async def setup_transit_valid(request):
	if request.node.get_closest_marker("integration") is None:
		return

	async with get_transaction() as tr:
		logger = await query_db(
			tr,
			'SELECT * FROM create_logger(%s)',
			(datetime.datetime.now().date().isoformat(),),
			Logger
		)

		if not logger:
			raise RuntimeError('failed to create logger')

		expected_delivery = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=3)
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
				()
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
