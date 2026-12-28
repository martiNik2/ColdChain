import type { Alert } from "@/types/domain-types";
import type { CreateAlertDTO } from "@/types/dtos";
import { API_URL } from "@/utils/api-url";




export const getAlertsRequest = async (token?: string): Promise<Alert[]> => {
	const response = await fetch(
		`${API_URL}/alerts`,
		{
			headers:{
				'Authorization': `Bearer ${token}`
			}
		}
	)

	if (!response.ok){
		throw new Error('Failed to fetch alerts')
	}

	return response.json()
}

export const createAlertRequest = async (alert: CreateAlertDTO, token?: string) => {
	const response = await fetch(
		`${API_URL}/alerts`,
		{
			method:'POST',
			headers:{
				'Content-Type':'application/json',
				'Authorization' : `Bearer ${token}`
			},
			body: JSON.stringify(alert)
		}
	)

	if (!response.ok){
		throw new Error('failed to create alert')
	}
}