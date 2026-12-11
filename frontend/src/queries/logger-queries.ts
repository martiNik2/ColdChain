import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { CalendarDateString } from "../types/date-types"
import type { Logger } from "../types/domain-types"
import { API_URL } from "../utils/api-url"



export const getLoggersRequest = async () : Promise<Logger[]> => {
	const response = await fetch(`${API_URL}/loggers`)

	if (!response.ok){
		throw new Error('Failed to fetch loggers')
	}

	return response.json()
}

const updateLoggerRequest = async (
	loggerId: string, 
	calibrationDate: CalendarDateString
) : Promise<void> => {
	const response = await fetch(
		`${API_URL}/loggers/${loggerId}`,
		{
			headers: {
				'Content-Type' : 'application/json'
			},
			method: 'PUT',
			body: JSON.stringify({ calibration_date : calibrationDate })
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

const createLoggerRequest = async (calibration_date: CalendarDateString) => {
	const response = await fetch(
		`${API_URL}/loggers`,
		{
			headers: {
				'Content-Type' : 'application/json'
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

export const useUpdateLoggerMutation = () => {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: ({ id, date }: { id: string, date: CalendarDateString }) =>
			updateLoggerRequest(id, date),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['loggers'] })
	})
}

export const useCreateLoggerMutation = () => {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: ({ calibration_date } : { calibration_date: string }) => 
			createLoggerRequest(calibration_date),
		onSuccess: () => 
			queryClient.invalidateQueries({ queryKey: ['loggers'] })
	})
}