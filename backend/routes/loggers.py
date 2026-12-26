import datetime
from typing import Annotated
from pydantic import AfterValidator
from fastapi import APIRouter, Depends, HTTPException, status, Body
from utils.auth import AuthContext, require_role
from data.dtos import UpdateLoggerDTO
from data.models import Logger
import data.data_access as d
import uuid
import utils.logger_utils as l

loggers_router=APIRouter(tags=['Loggers'])

@loggers_router.get('/loggers', response_model=list[Logger])
async def get_loggers(auth : AuthContext = Depends(require_role('admin','dispatcher','quality_officer'))):
	async with d.get_transaction() as tr:
		loggers=await d.query_db(
			tr,
			'SELECT * FROM loggers',
			(),
			Logger
		)

		return loggers

@loggers_router.get('/loggers/{id}', response_model=Logger)
async def get_logger(id:uuid.UUID, auth : AuthContext = Depends(require_role('admin','dispatcher','quality_officer'))):
	async with d.get_transaction() as tr:
		logger=await d.query_db(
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
	async with d.get_transaction() as tr:

		logger = await d.query_db(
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
	async with d.get_transaction() as tr:
		db_logger = await d.query_db(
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

		updated_logger = await d.query_db(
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
