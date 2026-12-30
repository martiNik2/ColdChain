import datetime
import uuid
from fastapi import Body
from pydantic import AfterValidator, BaseModel, Field, AwareDatetime
from typing import Annotated
from data.models import ShipmentState
import utils.logger_utils as l



class UpdateLoggerDTO(BaseModel):
	id: uuid.UUID
	calibration_date: Annotated[datetime.date, AfterValidator(l.check_calibration_date)]

class CreateShipmentDTO(BaseModel):
	product: str
	lots: str
	doses: Annotated[int, Field(gt=0)]
	origin: str
	destination: str
	logger_id: uuid.UUID
	expected_arrival: AwareDatetime

class UpdateShipmentDTO(BaseModel):
	id: uuid.UUID
	state: ShipmentState | None = None
	excursion: bool | None = None
	arrival_temperature: float | None = None
	release_actor_id: uuid.UUID | None = None

class CreateAlertDTO(BaseModel):
	title: str
	body: str
	target_site: str

class CreateReadingDTO(BaseModel):
	logger_id: uuid.UUID
	time: AwareDatetime
	temperature: float

class CreateAuditDTO(BaseModel):
	actor_id: uuid.UUID
	action: str
	target: str
	description: str
