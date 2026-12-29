import datetime
from typing import Annotated
from pydantic import AfterValidator
from fastapi.encoders import jsonable_encoder
from fastapi import APIRouter, Depends, HTTPException, Response, status, Body
from utils.auth import AuthContext, require_role
from data.dtos import UpdateLoggerDTO
from data.models import Logger, Shipment
from data.data_access import get_transaction, query_db
import uuid
import utils.logger_utils as l

loggers_router=APIRouter(tags=['Loggers'])

@loggers_router.get('/loggers', response_model=list[Logger])
async def get_loggers(auth : AuthContext = Depends(require_role('admin','dispatcher','quality_officer'))):
	async with get_transaction() as tr:
		loggers=await query_db(
			tr,
			'SELECT * FROM loggers',
			(),
			Logger
		)

		return loggers

@loggers_router.get('/loggers/{id}', response_model=Logger)
async def get_logger(id:uuid.UUID):
	async with get_transaction() as tr:
		logger=await query_db(
			tr,
			'SELECT * FROM loggers WHERE id = %s',
			(id,),
			Logger
		)

		if not logger:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail=f"logger with id {id} was not found."
			)

		return logger[0]

@loggers_router.post('/loggers', response_model=Logger, status_code=status.HTTP_201_CREATED)
async def create_logger(
	calibration_date: Annotated[
		datetime.date, 
		Body(embed=True), 
		AfterValidator(l.check_calibration_date)
		]
	, auth: AuthContext = Depends(require_role('quality_officer'))
	):
	async with get_transaction() as tr:

		logger = await query_db(
			tr,
			'SELECT * FROM create_logger(%s)',
			(calibration_date,),
			Logger
		)

		if not logger:
			raise HTTPException(
				status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
				detail="an unknown error has occurred"
			)

		return logger[0]

@loggers_router.put('/loggers', response_model=Logger)
async def update_logger(logger: UpdateLoggerDTO, auth: AuthContext = Depends(require_role('quality_officer'))):
	async with get_transaction() as tr:
		db_logger = await query_db(
			tr,
			'SELECT * FROM loggers WHERE id = %s',
			(logger.id,),
			Logger
		)

		if not db_logger:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail='the logger does not exist'
			)

		updated_logger = await query_db(
			tr,
			'SELECT * FROM update_logger(%s,%s)',
			(logger.id, logger.calibration_date),
			Logger
		)

		if not updated_logger:
			raise HTTPException(
				status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
				detail='an unknown error has occurred'
			)

		return updated_logger[0]


@loggers_router.post('/loggers/confirm_arrival')
async def confirm_arrival(logger_id: uuid.UUID = Body(embed=True)):
	async with get_transaction() as tr:
		shipment = await query_db(
			tr,
			'SELECT * FROM shipments WHERE logger_id = %s AND state = %s',
			(logger_id, 'in-transit'),
			Shipment
		)

		if not shipment:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail='No logger in transit matches the id given'
			)


		if shipment[0].excursion:
			state = 'quarantined'
		else:
			state = 'delivered'

		mod_ship = await query_db(
			tr,
			'SELECT * FROM update_shipment(%s,%s,NULL,NULL,NULL)',
			(shipment[0].id, state),
			Shipment
		)

		if not mod_ship:
			raise HTTPException(
				status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
				detail='Failed to register shipment state'
			)

	return {'status':'success'}