import pytest
from httpx import ASGITransport, AsyncClient
from data.data_access import get_transaction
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



@pytest.fixture
async def get_db():
	async with get_transaction() as tr:
		yield tr
