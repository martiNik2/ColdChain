import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { Shipment } from "../types/domain-types"
import type { CreateShipmentDTO, UpdateShipmentDTO } from "../types/dtos"
import { API_URL } from "../utils/api-url"




export const getShipmentsRequest = async () : Promise<Shipment[]> => {
	const response = await fetch(`${API_URL}/shipments`)

	if (!response.ok){
		throw new Error('Failed to fetch shipments')
	}

	return response.json()
}

const createShipmentsRequest = async (shipment: CreateShipmentDTO) => {
	console.log(JSON.stringify(shipment))
	const response = await fetch(
		`${API_URL}/shipments`,
		{
			headers: {
				'Content-Type':'application/json'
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

const updateShipmentsRequest = async (shipment: UpdateShipmentDTO) => {
	console.log(JSON.stringify(shipment))
	const response = await fetch(
		`${API_URL}/shipments`,
		{
			headers: {
				'Content-Type':'application/json'
			},
			method: 'POST',
			body: JSON.stringify(shipment)
		}
	)

	if (response.status==422){
		throw new Error('Shipment creation failed. Check the inputs then try again')
	}

	if (!response.ok){
		throw new Error('Failed to create shipment')
	}
}

export const useCreateShipmentMutation = () => {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: (shipment: CreateShipmentDTO) => createShipmentsRequest(shipment),
		onSuccess: () => queryClient.invalidateQueries({ queryKey:['shipments'] })
	})
}

export const useUpdateShipmentMutation = () => {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: (shipment: UpdateShipmentDTO) => updateShipmentsRequest(shipment),
		onSuccess: () => queryClient.invalidateQueries({ queryKey:['shipments'] })
	})
}