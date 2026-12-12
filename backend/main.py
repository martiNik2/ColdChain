import routes.loggers as l
import routes.shipments as s
import data.data_access as data_access
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(
	lifespan=data_access.db_pool_lifespan
)

if (os.getenv('FASTAPI_ENV','development') == 'development'):
	app.add_middleware(
		CORSMiddleware,
		allow_origins=['http://localhost:5173'],
		allow_credentials=True,
		allow_headers=['*'],
		allow_methods=['*']
	)

app.include_router(l.loggers_router)
app.include_router(s.shipments_router)

@app.get('/')
async def main():
	print('nice!!!!!!')
	

