import pytest
from data.models import Shipment
from data.data_access import get_transaction, query_db






@pytest.mark.integration
@pytest.mark.anyio
async def test_confirm_arrival_integration(client, setup_transit_valid):
	response = await client.post(
		'/loggers/confirm_arrival',
		json={
			'logger_id': str(setup_transit_valid[0].id)
		}
	)

	assert response.status_code == 200
	assert response.json() == {'status':'success'}


@pytest.mark.integration
@pytest.mark.anyio
async def test_arrival_temperature_integration(client, setup_transit_valid):
	async with get_transaction() as tr:
		updated_shipment = await query_db(
			tr,
			'SELECT * FROM update_shipment(%s,NULL,NULL,%s::REAL,NULL)',
			(setup_transit_valid[1].id, 4.5),
			Shipment
		)	

	assert updated_shipment is not None

	assert updated_shipment[0].id == setup_transit_valid[1].id
	assert updated_shipment[0].state == 'accepted'
	assert updated_shipment[0].arrival_temperature == 4.5