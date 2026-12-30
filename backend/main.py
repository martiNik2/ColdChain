import routes.loggers as l
import routes.shipments as s
import routes.alerts as a
import routes.readings as r
import routes.audit_entries as e
import data.data_access as data_access
from fastapi import FastAPI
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
app.include_router(a.alerts_router)
app.include_router(r.readings_router)
app.include_router(e.audit_router)


@app.get('/health/ready')
def health_check():
	return {'status':'ok'}
