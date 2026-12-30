from pydantic import BaseModel, EmailStr, Field, AwareDatetime
from typing import Annotated, Literal
import datetime
import uuid # using uuid v4, NOT v7

ShipmentState = Literal['created','in-transit','delivered','quarantined','accepted','discarded']

class Alert(BaseModel):
	id: uuid.UUID
	title: str
	body: str
	target_site: str

class Logger(BaseModel):
	id: uuid.UUID
	calibration_date: datetime.date
	active_on_shipment: bool

class User(BaseModel):
	id: uuid.UUID 
	name: str
	role: str
	site: str
	email: EmailStr

class Shipment(BaseModel):
	id: uuid.UUID
	product: str
	lots: str
	doses: Annotated[int, Field(gt=0)]
	origin: str
	destination: str
	logger_id: uuid.UUID
	expected_arrival: AwareDatetime
	state: ShipmentState = 'created'
	excursion: bool = False 
	arrival_temperature: float | None = None
	release_actor_id: uuid.UUID | None = None
	last_reading: AwareDatetime | None = None
	no_readings_alert_triggered: bool
	late_alert_triggered: bool
	
class Reading(BaseModel):
	shipment_id: uuid.UUID
	time: AwareDatetime
	temperature: float

class AuditEntry(BaseModel):
	id: uuid.UUID
	actor_id: uuid.UUID
	action: str
	target: str
	description: str | None = None
	time: AwareDatetime