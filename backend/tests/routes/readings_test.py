import uuid

from data.dtos import CreateReadingDTO
from main import app
from utils.auth import AuthContext, get_auth_context
from data.data_access import query_db, get_transaction
import pytest
from data.models import Logger, Reading, Shipment
import datetime



@pytest.fixture(autouse=True, scope='module')
async def setup_db():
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


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_no_token_integration(client, setup_db):
	res = await client.get(f'/shipments/{setup_db[1].id}/readings')

	assert res.status_code == 401



@pytest.mark.integration
@pytest.mark.anyio
async def test_get_no_readings_integration(client, setup_db):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='dispatcher',
		site='central-store'
	)
	try:

		res = await client.get(
			f'/shipments/{setup_db[1].id}/readings',
			headers={'Authorization':'Bearer token'}
		)

		assert res.status_code == 200
		assert res.json() == []
	
	finally:
		app.dependency_overrides.pop(get_auth_context, None)


@pytest.mark.integration
@pytest.mark.anyio
async def test_post_reading_not_intransit_integration(client, setup_db):
	now = datetime.datetime.now(datetime.timezone.utc)
	create_reading = CreateReadingDTO(
		logger_id=setup_db[0].id,
		time = now,
		temperature= 3.4
	)

	res = await client.post(
		'/readings',
		json=create_reading.model_dump(mode='json')
	)

	assert res.status_code == 409
	assert res.json() == {
		'detail' :'Readings are only accepted while shipment is in transit'
	}

	
@pytest.mark.integration
@pytest.mark.anyio
async def test_post_valid_reading_integration(client, setup_db):
	async with get_transaction() as tr:
		await query_db(
			tr,
			'SELECT id FROM update_shipment(%s,%s,%s,%s,%s)',
			(setup_db[1].id, 'in-transit', None, None, None)
		)

	now = datetime.datetime.now(datetime.timezone.utc)

	res = await client.post(
		'/readings',
		json=CreateReadingDTO(
			logger_id= setup_db[0].id,
			time = now,
			temperature = 6.8
		).model_dump(mode='json')
	)

	assert res.status_code == 201
	body = res.json()
	assert body["status"] == "accepted"
	assert body["reading"] == {
		"shipment_id": str(setup_db[1].id),
    	"time": now.strftime("%Y-%m-%dT%H:%M:%S.%fZ"),
    	"temperature": 6.8,
	}


@pytest.mark.integration
@pytest.mark.anyio
async def test_post_duplicate_reading_integration(client, setup_db):
	now = datetime.datetime.now(datetime.timezone.utc)
	payload= CreateReadingDTO(
		logger_id=setup_db[0].id,
		time=now,
		temperature=2.3
	)

	res = await client.post(
		'/readings',
		json=payload.model_dump(mode='json')
	)

	assert res.status_code == 201

	dup_reading = await client.post(
		'/readings',
		json=payload.model_dump(mode='json')
	)

	assert dup_reading.status_code == 200


@pytest.mark.integration
@pytest.mark.anyio
async def test_post_invalid_logger_id_integration(client, setup_db):
	now = datetime.datetime.now(datetime.timezone.utc)
	random_id = uuid.uuid4()
	payload = CreateReadingDTO(
		logger_id= random_id,
		time=now,
		temperature=2.3
	)

	res = await client.post(
		'/readings',
		json=payload.model_dump(mode='json')
	)

	assert res.status_code == 401


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_readings_integration(client, setup_db):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='receiver',
		site='pharmacy-2'
	)
	try:
		headers = {
			'Authorization' : 'Bearer token'
		}
		res = await client.get(
			f'/shipments/{setup_db[1].id}/readings',
			headers=headers
		)

		assert res.status_code == 200

		body = res.json()
		assert isinstance(body, list) and len(body) >= 1
		reading = Reading.model_validate(body[0])
		assert reading.shipment_id == setup_db[1].id

	finally:
		app.dependency_overrides.pop(get_auth_context, None)

