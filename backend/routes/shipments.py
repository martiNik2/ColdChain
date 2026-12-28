from fastapi import APIRouter, Depends
from utils.auth import AuthContext, require_role
from data.models import Logger, Shipment
from fastapi import APIRouter, HTTPException, status, Body
import data.data_access as d
import data.dtos as dto
import uuid


shipments_router = APIRouter(tags=['Shipments'])



@shipments_router.get('/shipments', response_model=list[Shipment])
async def get_shipments(destination: str | None = None, auth : AuthContext = Depends(require_role('admin','dispatcher','quality_officer','receiver'))):
	async with d.get_transaction() as tr:
		shipments = await d.query_db(
			tr,
			'SELECT * FROM shipments WHERE (%s::text IS NULL OR destination = %s)',
			(destination, destination),
			Shipment
		)

		return shipments

@shipments_router.get('/shipments/{id}', response_model=Shipment)
async def get_shipment(id: uuid.UUID, auth : AuthContext = Depends(require_role('admin','dispatcher','quality_officer','receiver'))):
	async with d.get_transaction() as tr:
		shipments = await d.query_db(
			tr,
			'SELECT * FROM shipments WHERE id = %s',
			(id,),
			Shipment
		)

		if not shipments:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail='No shipments found'
			)

		return shipments[0]

@shipments_router.post('/shipments', response_model=Shipment, status_code=status.HTTP_201_CREATED)
async def create_shipment(
	shipment: dto.CreateShipmentDTO,
	auth : AuthContext = Depends(require_role('dispatcher'))
	):
	async with d.get_transaction() as tr:
		logger = await d.query_db(
			tr,
			'SELECT * FROM loggers WHERE id = %s',
			(shipment.logger_id,),
			Logger
		)

		if not logger:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail='The logger was not found'
			)

		if logger[0].active_on_shipment == True:
			raise HTTPException(
				status_code=status.HTTP_400_BAD_REQUEST,
				detail='The logger is already on an active shipment'
			)

		shipments = await d.query_db(
			tr,
			'SELECT * FROM create_shipment(%s,%s,%s,%s,%s,%s,%s)',
			tuple(shipment.model_dump().values()),
			Shipment
		)

		if not shipments:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail='No shipments found'
			)

		return shipments[0]

@shipments_router.put('/shipments', response_model=Shipment)
async def put_shipment(
	shipment: dto.UpdateShipmentDTO,
	auth : AuthContext = Depends(require_role('dispatcher','quality_officer','receiver'))
	):
	async with d.get_transaction() as tr:
		updated_shipment = await d.query_db(
			tr,
			'SELECT * FROM update_shipment(%s,%s,%s,%s::REAL,%s)',
			tuple(shipment.model_dump().values()),
			Shipment
		)

		if not updated_shipment:
			raise HTTPException(
				status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
				detail='An unknown error has occurred while updating shipment'
			)

		return updated_shipment[0]