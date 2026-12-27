from uuid import UUID
from fastapi import APIRouter, Depends, Header, HTTPException, Query, Response, status
from utils.auth import AuthContext, require_role
from data.dtos import CreateReadingDTO
from data.data_access import get_transaction, query_db
from data.models import Logger, Reading, Shipment

readings_router = APIRouter(tags=["Readings"])



@readings_router.post("/readings", status_code=status.HTTP_201_CREATED)
async def post_reading(
	reading: CreateReadingDTO,
	response: Response
):

	async with get_transaction() as tr:
		loggers = await query_db(
			tr,
			"SELECT * FROM loggers WHERE id = %s",
			(reading.logger_id,),
			Logger,
		)
		if not loggers:
			raise HTTPException(
				status_code=status.HTTP_401_UNAUTHORIZED,
				detail="Invalid logger API key",
			)
		logger = loggers[0]

		shipments = await query_db(
			tr,
			"""
			SELECT *
			FROM shipments
			WHERE logger_id = %s AND state = 'in-transit'
			LIMIT 1
			""",
			(logger.id,),
			Shipment,
		)

		if not shipments:
			raise HTTPException(
				status_code=status.HTTP_409_CONFLICT,
				detail="Readings are only accepted while shipment is in transit",
			)

		shipment_id = shipments[0].id

		inserted = await query_db(
			tr,
			"SELECT * FROM create_reading(%s, %s, %s::real)",
			(shipment_id, reading.time, reading.temperature),
			Reading,
		)

	if not inserted:
		response.status_code = status.HTTP_200_OK
		return {"status": "ignored", "detail": "Duplicate reading"}

	return {"status": "accepted", "reading": inserted[0]}


@readings_router.get("/shipments/{shipment_id}/readings")
async def get_shipment_readings(
	shipment_id: UUID,
	auth: AuthContext = Depends(require_role('admin','dispatcher','quality_officer','receiver'))
):
	async with get_transaction() as tr:
		readings = await query_db(
			tr,
			"SELECT * FROM get_readings_by_shipment(%s)",
			(shipment_id,),
			Reading,
		)

		if not readings:
			raise HTTPException(
				status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
				detail='failed to read records from database'
			)
	return readings
