import uuid
from pydantic import BaseModel, Field, AwareDatetime
from typing import Annotated
from data.models import ShipmentState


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
	state: ShipmentState
	excursion: bool | None = None
	arrival_temperature: float | None = None
	release_actor_id: uuid.UUID | None = None
