import datetime
from main import app
from utils.auth import AuthContext, get_auth_context

import pytest
from data.models import Logger, Shipment
from data.data_access import get_transaction, query_db


@pytest.mark.integration
@pytest.mark.anyio
async def test_shipments_get_no_token(client):
	res = await client.get('/shipments')

	assert res.status_code == 401


@pytest.mark.integration
@pytest.mark.anyio
async def test_shipments_get_none_integration(client):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='3',
		site='pharmacy-2',
		role='receiver'
	)
	try:
		res = await client.get(
			'/shipments',
			headers={'Authorization' : 'Bearer token'}
		)

		assert res.status_code == 200
		assert res.json() == []
	finally:
		app.dependency_overrides.pop(get_auth_context, None)


@pytest.mark.integration
@pytest.mark.anyio
async def test_shipments_get_integration(client):
	async with get_transaction() as tr:
		now = datetime.datetime.now().date().isoformat()
		exp = datetime.datetime(2027, 1, 23, tzinfo=datetime.timezone.utc).isoformat()

		loggers = await query_db(
			tr,
			'SELECT * FROM create_logger(%s)',
			(now,),
			Logger
		)

		if not loggers:
			raise RuntimeError('could not create logger')

		shipments = await query_db(
			tr,
			'SELECT * FROM create_shipment(%s,%s,%s,%s,%s,%s,%s)',
			('TG vaccines', 'lot2', 200, 'central-store', 'pharmacy-1', loggers[0].id, exp),
			Shipment
		)

		if not shipments:
			raise RuntimeError('could not create shipment')

	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='3',
		site='pharmacy-1',
		role='receiver'
	)

	try:
		res = await client.get(
			'/shipments',
			headers={'Authorization' : 'Bearer token'}
		)
		assert res.status_code == 200

		body = res.json()
		res_ids = {shipment["id"] for shipment in body}
		assert str(shipments[0].id) in res_ids

		res = await client.get(
			f'/shipments/{shipments[0].id}',
			headers={'Authorization' : 'Bearer token'}
		)
		assert res.status_code == 200

		body = res.json()
		assert body["id"] == str(shipments[0].id)

	finally:
		app.dependency_overrides.pop(get_auth_context, None)
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM shipments WHERE id = %s',
				(shipments[0].id,),
			)

			await query_db(
				tr,
				'DELETE FROM loggers WHERE id = %s',
				(loggers[0].id,),
			)


@pytest.mark.integration
@pytest.mark.anyio
async def test_shipments_post_integration(client):
	async with get_transaction() as tr:
		now = datetime.datetime.now().date().isoformat()

		loggers = await query_db(
			tr,
			'SELECT * FROM create_logger(%s)',
			(now,),
			Logger
		)

		if not loggers:
			raise RuntimeError('could not create logger')


	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='3',
		site='pharmacy-2',
		role='dispatcher'
	)
	try:
		exp = datetime.datetime(2027, 1, 23, tzinfo=datetime.timezone.utc).isoformat()
		payload = {
			"product" :"TG vaccines",
			"lots" : "lot 23",
			"doses" : 100,
			"origin" : "central-store",
			"destination": "pharmacy-2",
			"logger_id": str(loggers[0].id),
			"expected_arrival": exp
		}

		res = await client.post(
			'/shipments',
			json=payload,
			headers={'Authorization' : 'Bearer token'}
		)
		assert res.status_code == 201

		body = res.json()
		assert body["logger_id"] == str(loggers[0].id)
		assert body["release_actor_id"] is None

	finally:
		app.dependency_overrides.pop(get_auth_context, None)
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM shipments WHERE logger_id = %s',
				(loggers[0].id,),
			)

			await query_db(
				tr,
				'DELETE FROM loggers WHERE id = %s',
				(loggers[0].id,),
			)



@pytest.mark.integration
@pytest.mark.anyio
async def test_shipments_put_integration(client):
	async with get_transaction() as tr:
		now = datetime.datetime.now().date().isoformat()
		exp = datetime.datetime(2027, 1, 23, tzinfo=datetime.timezone.utc).isoformat()

		loggers = await query_db(
			tr,
			'SELECT * FROM create_logger(%s)',
			(now,),
			Logger
		)

		if not loggers:
			raise RuntimeError('could not create logger')

		shipments = await query_db(
			tr,
			'SELECT * FROM create_shipment(%s,%s,%s,%s,%s,%s,%s)',
			('TG vaccines', 'lot2', 200, 'central-store', 'pharmacy-1', loggers[0].id, exp),
			Shipment
		)

		if not shipments:
			raise RuntimeError('could not create shipment')

	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='3',
		site='pharmacy-2',
		role='quality_officer'
	)
	try:
		exp = datetime.datetime(2027, 1, 23, tzinfo=datetime.timezone.utc).isoformat()
		payload = {
			"id":str(shipments[0].id),
			"state": "in-transit",
			"excursion" : True
		}

		res = await client.put(
			'/shipments',
			json=payload,
			headers={'Authorization' : 'Bearer token'}
			)
		assert res.status_code == 200

		body = res.json()
		assert body["id"] == str(shipments[0].id)
		assert body["state"] == 'in-transit'
		assert body["excursion"] == True

	finally:
		app.dependency_overrides.pop(get_auth_context, None)
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM shipments WHERE id = %s',
				(shipments[0].id,),
			)

			await query_db(
				tr,
				'DELETE FROM loggers WHERE id = %s',
				(loggers[0].id,),
			)