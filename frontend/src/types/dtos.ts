import type { CalendarDateString, IsoTimestampString } from "./date-types"
import type { ShipmentState } from "./domain-types"

export type CreateShipmentDTO = {
	product: string
	lots: string
	doses: number
	origin: string
	destination: string
	logger_id: string
	expected_arrival: IsoTimestampString
}

export type UpdateShipmentDTO = {
	id: string
	state?: ShipmentState | null
	excursion?: boolean | null
	arrival_temperature?: number | null
	release_actor_id?: string | null
}

export type UpdateLoggerDTO = {
	id: string
	calibration_date: CalendarDateString
}

export type CreateAlertDTO = {
	title: string
	body: string
	target_site: string
}

export type CreateAuditDTO = {
	actor_id: string
	action: string
	target: string
	description: string
}