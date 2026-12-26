from main import app
from utils.auth import AuthContext, get_auth_context
from data.data_access import query_db, get_transaction
import pytest
from data.models import Logger
import datetime
from fastapi.routing import APIRoute

def mock_auth_context():
    print("MOCK AUTH CALLED")
    return AuthContext(
        user_id='2',
        role='dispatcher',
        site='central-store'
    )
@pytest.mark.integration
@pytest.mark.anyio
async def test_get_no_token_integration(client):
	res = await client.get('/loggers')

	assert res.status_code == 401


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_invalid_role_integration(client):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='receiver',
		site='central-store'
	)
	try:
		res = await client.get(
			'/loggers',
			headers={'Authorization':'Bearer token'}
		)

		assert res.status_code == 403
	finally:
		app.dependency_overrides.pop(get_auth_context, None)


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_no_loggers_integration(client):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='dispatcher',
		site='central-store'
	)
	try:

		res = await client.get(
			'/loggers',
			headers={'Authorization':'Bearer token'}
		)

		assert res.status_code == 200
		assert res.json() == []
	
	finally:
		app.dependency_overrides.pop(get_auth_context, None)


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_loggers_integration(client):
	now = datetime.datetime.now().date().isoformat()
	past = (datetime.datetime.now() - datetime.timedelta(weeks=3)).date().isoformat()

	async with get_transaction() as tr:
		loggers = await query_db(
			tr,
			"""
			INSERT INTO loggers (calibration_date)
			VALUES
			(%s),(%s)
			RETURNING *
			""",
			(now, past),
			Logger
		)

	if not loggers:
		raise RuntimeError('could not fetch records from the database')

	inserted_ids = [str(logger.id) for logger in loggers]


	app.dependency_overrides[get_auth_context] = mock_auth_context

	try:
		route_deps = {
    		dep.call
    		for route in app.routes
    		if isinstance(route, APIRoute)
    		for dep in route.dependant.dependencies
		}
		assert get_auth_context in route_deps, route_deps
		res = await client.get(
			'/loggers',
			headers={'Authorization':'Bearer token'}
		)
		assert res.status_code == 200

		body = res.json()
		returned_ids = [row["id"] for row in body]
		assert set(inserted_ids).issubset(returned_ids)

	finally:
		app.dependency_overrides.pop(get_auth_context, None)
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM loggers WHERE id = ANY(%s)',
				(inserted_ids,)
			)

	
@pytest.mark.integration
@pytest.mark.anyio
async def test_get_logger_by_id_integration(client):
	now = datetime.datetime.now().date().isoformat()

	async with get_transaction() as tr:
		loggers = await query_db(
			tr,
			'SELECT * FROM create_logger(%s)',
			(now,),
			Logger
		)

	if not loggers:
		raise RuntimeError('could not fetch records from database')

	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='dispatcher',
		site='central-store'
	)
	try:
		res = await client.get(
			f'/loggers/{loggers[0].id}',
			headers={'Authorization':'Bearer token'}
		)

		body = res.json()
		assert res.status_code == 200
		assert body["calibration_date"] == now

	finally:
		app.dependency_overrides.pop(get_auth_context, None)
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM loggers WHERE id = %s',
				(loggers[0].id,),
			)


@pytest.mark.integration
@pytest.mark.anyio
async def test_post_logger_integration(client):
	now = datetime.datetime.now().date().isoformat()

	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='dispatcher',
		site='central-store'
	)
	id = None
	try:
		headers = {
			'Content-Type': 'application/json',
			'Authorization' : 'Bearer token'
		}
		payload = {'calibration_date': f'{now}'}
		res = await client.post('/loggers', headers=headers, json=payload)

		assert res.status_code == 201

		body = res.json()
		id = str(body["id"]) if body["id"] else None
		if not id:
			raise RuntimeError('could not parse the id from the response')

		assert body["calibration_date"] == now
	finally:
		app.dependency_overrides.pop(get_auth_context, None)
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM loggers WHERE id = %s',
				(id,)
			)


@pytest.mark.integration
@pytest.mark.anyio
async def test_put_logger_integration(client):
	calibration_date = datetime.datetime(2026, 12, 30).date().isoformat()
	now = datetime.datetime.now().date().isoformat()

	async with get_transaction() as tr:
		loggers = await query_db(
			tr,
			'SELECT * FROM create_logger(%s)',
			(calibration_date,),
			Logger
		)

	if not loggers:
		raise RuntimeError('could not fetch records from the database')


	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='dispatcher',
		site='central-store'
	)
	try:
		headers = {
			'Content-Type': 'application/json',
			'Authorization' : 'Bearer token'
		}
		payload = {
			'id': str(loggers[0].id),
			'calibration_date': f'{now}'
		}

		res = await client.put('/loggers', headers=headers, json=payload)

		assert res.status_code == 200

		body = res.json()
		assert body["calibration_date"] == now
	finally:
		app.dependency_overrides.pop(get_auth_context, None)
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM loggers WHERE id = %s',
				(loggers[0].id,)
			)

