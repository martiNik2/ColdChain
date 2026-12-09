import asyncio
import data.models
import datetime
import data.data_access as data_access
from fastapi import FastAPI

app = FastAPI(lifespan=data_access.db_pool_lifespan)

@app.get('/')
async def main():
	print('nice!!!!!!')
	

