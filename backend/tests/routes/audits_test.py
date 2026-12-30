from data.dtos import CreateAuditDTO
from main import app
from utils.auth import AuthContext, get_auth_context
from data.data_access import query_db, get_transaction
import pytest
import uuid
from data.models import AuditEntry





@pytest.mark.integration
@pytest.mark.anyio
async def test_get_no_token_integration(client):
	res = await client.get('/audit_entries')

	assert res.status_code == 401


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_invalid_role_integration(client):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='3',
		role='receiver',
		site='pharmacy-1'
	)
	try:
		res = await client.get(
			'/audit_entries',
			headers={'Authorization':'Bearer token'}
		)

		assert res.status_code == 403
	finally:
		app.dependency_overrides.pop(get_auth_context, None)


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_no_audit_entries_integration(client):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='admin',
		site='pharmacy-2'
	)
	try:

		res = await client.get(
			'/audit_entries',
			headers={'Authorization':'Bearer token'}
		)

		assert res.status_code == 200
		assert res.json() == []
	
	finally:
		app.dependency_overrides.pop(get_auth_context, None)


@pytest.mark.integration
@pytest.mark.anyio
async def test_get_audit_entries_integration(client):
	dispatcher_id = uuid.uuid4()
	shipment_id = uuid.uuid4()
	async with get_transaction() as tr:
		audits = await query_db(
			tr,
			'SELECT * FROM create_audit(%s,%s,%s,%s)',
			(dispatcher_id, 'dispatch', str(shipment_id), 'Shipment was dispatched'),
			AuditEntry
		)

	if not audits:
		raise RuntimeError('could not fetch records from the database')


	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
        user_id='2',
        role='admin',
        site='central-store'
    )

	try:
		res = await client.get(
			'/audit_entries',
			headers={'Authorization':'Bearer token'}
		)
		assert res.status_code == 200

		body = res.json()
		returned_audit = AuditEntry.model_validate_json(body)

		assert returned_audit.actor_id == dispatcher_id
		assert returned_audit.target == shipment_id

	finally:
		app.dependency_overrides.pop(get_auth_context, None)
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM audit_entries',
				()
			)

	
@pytest.mark.integration
@pytest.mark.anyio
async def test_post_audit_integration(client):
	app.dependency_overrides[get_auth_context] = lambda : AuthContext(
		user_id='2',
		role='quality_officer',
		site='central-store'
	)

	obj = CreateAuditDTO(
		actor_id=uuid.uuid4(), 
		action='receipt', 
		target='shipment 32',
		description="None"
	)

	try:
		headers = {
			'Content-Type': 'application/json',
			'Authorization' : 'Bearer token'
		}
		payload = obj.model_dump(mode="json")
		res = await client.post('/audit_entries', headers=headers, json=payload)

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
				'DELETE FROM audit_entries',
				()
			)
