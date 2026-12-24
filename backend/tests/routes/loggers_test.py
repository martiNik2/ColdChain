from backend.main import app
from fastapi.testclient import TestClient
from data.data_access import query_db, get_transaction
import pytest
from data.models import Logger
import datetime



@pytest.mark.integration
@pytest.mark.anyio
async def test_get_no_loggers_integration(client):
	res = await client.get('/loggers')
	assert res.status_code == 200
	assert res.json() == []
	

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

	inserted_ids = {str(logger.id) for logger in loggers}

	try:
		res = await client.get('/loggers')
		assert res.status_code == 200

		body = res.json()
		returned_ids = [row["id"] for row in body]
		assert set(inserted_ids).issubset(returned_ids)

	finally:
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

	try:
		res = await client.get(f'/loggers/{loggers[0].id}')

		body = res.json()
		assert res.status_code == 200
		assert body["calibration_date"] == now

	finally:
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

	id = None
	try:
		headers = {'Content-Type': 'application/json'}
		payload = {'calibration_date': f'{now}'}
		res = await client.post('/loggers', headers=headers, json=payload)

		body = res.json()
		id = str(body["id"]) if body["id"] else None

		if not id:
			raise RuntimeError('could not parse the id from the response')

		assert res.status_code == 201
		assert body["calibration_date"] == now
	finally:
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

	try:
		headers = {'Content-Type': 'application/json'}
		payload = {
			'id': str(loggers[0].id),
			'calibration_date': f'{now}'
		}

		res = await client.put('/loggers', headers=headers, json=payload)

		body = res.json()
		assert res.status_code == 200
		assert body["calibration_date"] == now
	finally:
		async with get_transaction() as tr:
			await query_db(
				tr,
				'DELETE FROM loggers WHERE id = %s',
				(loggers[0].id,)
			)

