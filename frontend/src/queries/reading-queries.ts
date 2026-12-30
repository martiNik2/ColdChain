import type { Reading, Shipment } from "@/types/domain-types"
import { API_URL } from "@/utils/api-url"




export const getShipmentReadings = async (id?: string, token?: string)
	: Promise<[Shipment, Reading[]]> => {
	const headers = {
		'Authorization': `Bearer ${token}`
	}

	const [shipmentResponse, readingsResponse] = await Promise.all([
		fetch(`${API_URL}/shipments/${id}`, { headers }),
		fetch(`${API_URL}/shipments/${id}/readings`, { headers }),
	])

	if (!readingsResponse.ok || !shipmentResponse.ok){
		throw new Error('Could not fetch shipment readings, try again.')
	}

	const [shipment, readings] = await Promise.all([
		shipmentResponse.json(),
		readingsResponse.json(),
	]) as [Shipment, Reading[]]

	return [shipment, readings]
}