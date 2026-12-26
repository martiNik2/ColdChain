import type { CalendarDateString } from "../types/date-types"
import type { Logger } from "../types/domain-types"
import { API_URL } from "../utils/api-url"
import type { UpdateLoggerDTO } from "../types/dtos"



export const getLoggersRequest = async (token?: string) : Promise<Logger[]> => {
	const response = await fetch(`${API_URL}/loggers`, {
		headers:{
			'Authorization': `Bearer ${token}`
		}
	})

	if (!response.ok){
		throw new Error('Failed to fetch loggers')
	}

	return response.json()
}

export const updateLoggerRequest = async (logger: UpdateLoggerDTO, token?: string) : Promise<void> => {
	const response = await fetch(
		`${API_URL}/loggers`,
		{
			headers: {
				'Content-Type' : 'application/json',
				'Authorization': `Bearer ${token}`
			},
			method: 'PUT',
			body: JSON.stringify(logger)
		}
	)
	if (response.status==422){
		throw new Error('The calibration date must be within a year')
	}

	if (response.status==404){
		throw new Error('The logger was not found')
	}

	if (!response.ok){
		throw new Error('An unexpected error has occurred')
	}
}

export const createLoggerRequest = async (calibration_date: CalendarDateString, token?: string) => {
	const response = await fetch(
		`${API_URL}/loggers`,
		{
			headers: {
				'Content-Type' : 'application/json',
				'Authorization': `Bearer ${token}`
			},
			method: 'POST',
			body: JSON.stringify({ calibration_date })
		}
	)

	if (response.status==422){
		throw new Error('The calibration date must be within a year')
	}

	if (!response.ok){
		throw new Error('An unknown error has occurred')
	}
}
