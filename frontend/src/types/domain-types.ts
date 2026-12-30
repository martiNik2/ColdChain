import type { CalendarDateString, IsoTimestampString } from "./date-types"

export type Role = 'admin' |'dispatcher' |'quality_officer' |'receiver'	
export type ShipmentState = 'created' | 'in-transit' 
| 'delivered' | 'quarantined' | 'accepted' | 'discarded'


export type Alert = {
	id: string,
	title: string,
	body: string
	target_site: string
}



export type User = {
	id: string,
	name: string,
	email: string,
	site: string,
	role: Role
}

export type AuditEntry = {
	id: string,
	actorId: string,
	action: string,
	target: string,
	description?: string,
	timestamp: IsoTimestampString
}

export type Logger = {
	id: string,
	calibration_date: CalendarDateString,
	active_on_shipment: boolean
}

export type Reading = {
	shipment_id: string,
	time: IsoTimestampString,
	temperature: number
}

export type Shipment = {
	id: string,
	product: string,
	lots: string,
	doses: number,
	origin: string,
	destination: string,
	logger_id: string,
	expected_arrival: IsoTimestampString,
	state: ShipmentState,
	excursion: boolean,
	arrival_temperature?: number,
	release_actor_id?: string,
	last_reading: IsoTimestampString | undefined,
	no_readings_alert_triggered: boolean,
	late_alert_triggered: boolean
}