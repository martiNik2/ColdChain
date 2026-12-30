import type { Shipment } from "../types/domain-types"
import type { CreateAuditDTO, CreateShipmentDTO, UpdateShipmentDTO } from "../types/dtos"
import { API_URL } from "../utils/api-url"

export const getShipmentsRequest = async (token?: string, destination?: string): Promise<Shipment[]> => {
	const url = new URL(`${API_URL}/shipments`)

	if (destination!== undefined && destination.trim() !== ''){
		url.searchParams.set('destination',destination)
	}

	const response = await fetch(url.toString(), {
		headers:{
			'Authorization': `Bearer ${token}`
		}
	})

	if (!response.ok) {
		throw new Error('Failed to fetch shipments')
	}

	return response.json()
}


export const createShipmentsRequest = async (shipment: CreateShipmentDTO, token?: string) => {
	const response = await fetch(
		`${API_URL}/shipments`,
		{
			headers: {
				'Content-Type':'application/json',
				'Authorization': `Bearer ${token}`
			},
			method: 'POST',
			body: JSON.stringify(shipment)
		}
	)

	if (response.status==400){
		throw new Error('The logger selected is active on another shipment. Try again with a valid logger')
	}

	if (response.status==422){
		throw new Error('Shipment creation failed. Check the inputs then try again')
	}

	if (!response.ok){
		throw new Error('Failed to create shipment')
	}
}

export const updateShipmentsRequest = async (shipment: UpdateShipmentDTO , audit?: CreateAuditDTO, token?: string) => {
	const response = await fetch(
		`${API_URL}/shipments`,
		{
			headers: {
				'Content-Type':'application/json',
				'Authorization': `Bearer ${token}`
			},
			method: 'PUT',
			body: JSON.stringify(shipment)
		}
	)

	if (response.status==422){
		throw new Error('Failed to update shipment. Check the inputs then try again')
	}

	if (!response.ok){
		throw new Error('Failed to update shipment')
	}

	if (audit === undefined || audit === null)
		return

	const auditResponse = await fetch(
		`${API_URL}/audit_entries`,
		{
			headers:{
				'Content-Type':'application/json',
				'Authorization':`Bearer ${token}`
			},
			method:"POST",
			body: JSON.stringify(audit)
		}
	)

	if (!auditResponse.ok){
		throw new Error('Failed to create audit. Try again later')
	}
}

