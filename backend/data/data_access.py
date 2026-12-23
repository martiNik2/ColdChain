from typing import AsyncGenerator, LiteralString, Any, TypeVar
import psycopg
from psycopg.rows import class_row
from psycopg.conninfo import make_conninfo
from contextlib import asynccontextmanager
from fastapi import FastAPI
import psycopg_pool
import os

T = TypeVar('T')

db_host = os.getenv('POSTGRES_HOST', 'postgresql')
db_name = os.getenv('POSTGRES_DB', 'coldchaindb')
db_port = os.getenv('POSTGRES_PORT', '5432')
db_user = os.getenv('POSTGRES_USER')
db_password=os.getenv('POSTGRES_PASSWORD')

conn_info=make_conninfo(
	host=db_host,
	user=db_user, 
	password=db_password,
	port=db_port,
	dbname=db_name
)

connection_pool = psycopg_pool.AsyncConnectionPool(
	conninfo=conn_info,
	open=False
)

@asynccontextmanager
async def db_pool_lifespan(app: FastAPI):
	await connection_pool.open()
	await connection_pool.wait()
	try:
		yield
	finally:
		await connection_pool.close()

@asynccontextmanager
async def get_transaction():
	async with connection_pool.connection() as conn:
		async with conn.transaction():
			yield conn

async def query_db(
	 	conn: psycopg.AsyncConnection[Any],
		query: LiteralString, 
		args: tuple,
		row_type: type[T] = dict
	)-> list[T] | None:
	async with conn.cursor(row_factory=class_row(row_type)) as cur:
		await cur.execute(query, args)

		if cur.description != None:
			return await cur.fetchall()

		return None