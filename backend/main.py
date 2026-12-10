import routes.loggers as l
import data.data_access as data_access
from fastapi import FastAPI

app = FastAPI(
	lifespan=data_access.db_pool_lifespan
)

app.include_router(l.loggers_router)

@app.get('/')
async def main():
	print('nice!!!!!!')
	

