from main import app
from utils.auth import AuthContext, get_auth_context
from data.data_access import query_db, get_transaction
import pytest
from data.models import Alert





@pytest.mark.integration
@pytest.mark.anyio
async def test_get_no_token_integration(client):
	res = await client.get('/alerts')

	assert res.status_code == 401


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_invalid_role_integration(client):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='admin',
		site='central-store'
	)
	try:
		res = await client.get(
			'/alerts',
			headers={'Authorization':'Bearer token'}
		)

		assert res.status_code == 403
	finally:
		app.dependency_overrides.pop(get_auth_context, None)


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_no_alerts_integration(client):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='receiver',
		site='pharmacy-2'
	)
	try:

		res = await client.get(
			'/alerts',
			headers={'Authorization':'Bearer token'}
		)

		assert res.status_code == 200
		assert res.json() == []
	
	finally:
		app.dependency_overrides.pop(get_auth_context, None)


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_alerts_integration(client):
	async with get_transaction() as tr:
		alerts = await query_db(
			tr,
			"""
			INSERT INTO alerts (title, body, target_site)
			VALUES
			(%s,%s,%s),(%s,%s,%s)
			RETURNING *
			""",
			('dispatch','shipment dispatched','central-store','excursion','shipment excursion','central-store'),
			Alert
		)

	if not alerts:
		raise RuntimeError('could not fetch records from the database')

	inserted_ids = [str(alert.id) for alert in alerts]


	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
        user_id='2',
        role='dispatcher',
        site='central-store'
    )

	try:
		res = await client.get(
			'/alerts',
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
				'DELETE FROM alerts WHERE id = ANY(%s)',
				(inserted_ids,)
			)

	
@pytest.mark.integration
@pytest.mark.anyio
async def test_post_alert_integration(client):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='quality_officer',
		site='central-store'
	)
	id = None
	try:
		headers = {
			'Content-Type': 'application/json',
			'Authorization' : 'Bearer token'
		}
		payload = {'title':'late','body':'shipment is 2 hours late','target_site':'central-store'}
		res = await client.post('/alerts', headers=headers, json=payload)

		assert res.status_code == 201

		body = res.json()
		id = str(body["id"]) if body["id"] else None
		if not id:
			raise RuntimeError('could not parse the id from the response')

	finally:
		app.dependency_overrides.pop(get_auth_context, None)
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM alerts WHERE id = %s',
				(id,)
			)
