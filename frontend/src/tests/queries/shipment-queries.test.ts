import { createShipmentsRequest, getShipmentsRequest, updateShipmentsRequest } from "@/queries/shipment-queries";
import type { CreateShipmentDTO, UpdateShipmentDTO } from "@/types/dtos";
import type { Shipment } from "@/types/domain-types";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";




describe('shipment get fetch request function', () => {
	const fetchMock = vi.fn<typeof fetch>()

	beforeEach(() => {
		vi.stubGlobal('fetch', fetchMock)
	})

	afterEach(() => {
		vi.unstubAllGlobals()
		fetchMock.mockReset()
	})

	it('sends a get request and returns an array of shipments', async () => {
		const payload = [
			{
				"id": "e14d5354-defc-4694-a492-83a5791a4da1",
				"product": "Comirnaty 30mcg/0.3mL",
				"lots": "lot1,lot2",
				"doses": 200,
				"origin": "central-store",
				"destination": "pharmacy-1",
				"logger_id": "0e984970-f387-4023-9e9b-54242d65f5df",
				"expected_arrival": "2026-12-16T22:02:46.279660Z",
				"state": "quarantined",
				"excursion": true,
				"arrival_temperature": 10.2,
				"release_actor_id": null
			},
			{
				"id": "7537a5e7-712d-4e64-96cf-2bc2427eb3ae",
				"product": "Spikevax 0.1mg/mL",
				"lots": "LOT-2026-A1,LOT-2026-A2",
				"doses": 350,
				"origin": "central-store",
				"destination": "pharmacy-2",
				"logger_id": "1d9f8825-8470-4176-8389-0738b55dcc5d",
				"expected_arrival": "2026-12-17T00:02:46.283106Z",
				"state": "in-transit",
				"excursion": false,
				"arrival_temperature": null,
				"release_actor_id": null
			}]

		fetchMock.mockResolvedValue(new Response(
			JSON.stringify(payload),
			{
				status: 200,
				headers: {
					'Content-Type':'application/json'
				}
			}
		))

		const result = await getShipmentsRequest('token')
		expect(result).toEqual(payload)
		expect(fetchMock).toHaveBeenCalledTimes(1)
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/shipments'),
			expect.objectContaining({
				headers:{
					'Authorization':'Bearer token'
				}
			})
		)
	})

	it('sends a get request and returns no shipments, an empty array', async () => {
		const payload = [] as Shipment[]

		fetchMock.mockResolvedValue(new Response(
			JSON.stringify(payload),
			{
				status: 200,
				headers: {
					'Content-Type':'application/json'
				}
			}
		))

		const result = await getShipmentsRequest()
		expect(result).toEqual(payload)
	})

	it('sends a get request that returns a non-ok status', async () => {
		fetchMock.mockResolvedValue(new Response(
			null,
			{
				status:500
			}
		))

		await expect(getShipmentsRequest()).rejects.toThrow()
	})

	it('sends a get request with a destination query parameter', async () => {
		const payload = [
			{
				"id": "e14d5354-defc-4694-a492-83a5791a4da1",
				"product": "Comirnaty 30mcg/0.3mL",
				"lots": "lot1,lot2",
				"doses": 200,
				"origin": "central-store",
				"destination": "pharmacy-2",
				"logger_id": "0e984970-f387-4023-9e9b-54242d65f5df",
				"expected_arrival": "2026-12-16T22:02:46.279660Z",
				"state": "quarantined",
				"excursion": true,
				"arrival_temperature": 10.2,
				"release_actor_id": null
			},
			{
				"id": "7537a5e7-712d-4e64-96cf-2bc2427eb3ae",
				"product": "Spikevax 0.1mg/mL",
				"lots": "LOT-2026-A1,LOT-2026-A2",
				"doses": 350,
				"origin": "central-store",
				"destination": "pharmacy-2",
				"logger_id": "1d9f8825-8470-4176-8389-0738b55dcc5d",
				"expected_arrival": "2026-12-17T00:02:46.283106Z",
				"state": "in-transit",
				"excursion": false,
				"arrival_temperature": null,
				"release_actor_id": null
			}]

		fetchMock.mockResolvedValue(new Response(
			JSON.stringify(payload),
			{
				status: 200,
				headers: {
					'Content-Type':'application/json'
				}
			}
		))
		const result = await getShipmentsRequest('token', 'pharmacy-2')
		expect(result).toEqual(payload)
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('destination=pharmacy-2'),
			expect.objectContaining({
				headers:{
					'Authorization': 'Bearer token'
				}
			})
		)
	})
})

describe('shipment creation fetch request function', ()=>{
	const fetchMock = vi.fn<typeof fetch>()

	beforeEach(()=>{
		vi.stubGlobal('fetch', fetchMock)
	})

	afterEach(()=>{
		vi.unstubAllGlobals()
		fetchMock.mockReset()
	})

	it('creates a shipment via a post request', async () => {
		const requestPayload = {
			destination:'slk',
			doses: 200,
			expected_arrival: new Date().toISOString(),
			logger_id: 'bed12ee1-ce8d-49cc-b466-cf9dcde18f2a',
			lots: '234d, 3243s',
			origin: 'central-store',
			product: 'Gynagol300'
		} as CreateShipmentDTO
		
		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 201}
		))

		await createShipmentsRequest(requestPayload)
		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/shipments'),
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify(requestPayload)
			})
		)
	})

	it('tries to create a shipment with an invalid logger', async () => {
		const requestPayload = {
			destination:'slk',
			doses: 200,
			expected_arrival: new Date().toISOString(),
			logger_id: 'bed12ee1-ce8d-49cc-b466-cf9dcde18f2a',
			lots: '234d, 3243s',
			origin: 'central-store',
			product: 'Gynagol300'
		} as CreateShipmentDTO
		
		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 400}
		))

		await expect(createShipmentsRequest(requestPayload))
			.rejects.toThrow(
				'The logger selected is active on another shipment. Try again with a valid logger'
			)

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/shipments'),
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify(requestPayload)
			})
		)
	})

	it('tries to create a shipment with invalid data', async () => {
		const requestPayload = {
			destination:'',
			doses: 200.3,
			expected_arrival: new Date().toJSON(),
			logger_id: 'bed12ee1-ce8d-49cc-b466-cf9dcde18f2a',
			lots: '234d, 3243s',
			origin: 'central-store',
			product: 'Gynagol300'
		} as CreateShipmentDTO
		
		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 422}
		))

		await expect(createShipmentsRequest(requestPayload))
			.rejects.toThrow('Shipment creation failed. Check the inputs then try again')

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/shipments'),
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify(requestPayload)
			})
		)
	})

	it('tries to create a shipment and returns an unknown error', async () => {
		const requestPayload = {
			destination:'',
			doses: 200.3,
			expected_arrival: new Date().toJSON(),
			logger_id: 'bed12ee1-ce8d-49cc-b466-cf9dcde18f2a',
			lots: '234d, 3243s',
			origin: 'central-store',
			product: 'Gynagol300'
		} as CreateShipmentDTO
		
		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 500}
		))

		await expect(createShipmentsRequest(requestPayload))
			.rejects.toThrow()

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/shipments'),
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify(requestPayload)
			})
		)
	})
})

describe('shipment update function request', () => {
	const fetchMock = vi.fn<typeof fetch>()

	beforeEach(() => {
		vi.stubGlobal('fetch', fetchMock)
	})

	afterEach(() => {
		vi.unstubAllGlobals()
		fetchMock.mockReset()
	})

	it('updates a shipment via a put request', async () => {
		const requestPayload = {
			id: 'bed12ee1-ce8d-49cc-b466-cf9dcde18f2a',
			arrival_temperature: 3.7,
			excursion: false,
			release_actor_id: null,
			state: 'delivered'
		} as UpdateShipmentDTO

		fetchMock.mockResolvedValue(new Response(
			null,
			{ status: 201 }
		))

		await updateShipmentsRequest(requestPayload)
		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/shipments'),
			expect.objectContaining({
				method: 'PUT',
				body: JSON.stringify(requestPayload)
			})
		)
	})

	it('tries to update a shipment with invalid data', async () => {
		const requestPayload = {
			id: 'bed12ee1-ce8d-49cc-b466-cf9dcde18f2a',
			arrival_temperature: 3.7,
			excursion: false,
			release_actor_id: null,
			state: 'delivered'
		} as UpdateShipmentDTO

		fetchMock.mockResolvedValue(new Response(
			null,
			{ status: 422 }
		))

		await expect(updateShipmentsRequest(requestPayload))
			.rejects.toThrow(
				'Failed to update shipment. Check the inputs then try again'
			)

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/shipments'),
			expect.objectContaining({
				method: 'PUT',
				body: JSON.stringify(requestPayload)
			})
		)
	})

	it('tries to update a shipment but faces an internal error', async () => {
		const requestPayload = {
			id: 'bed12ee1-ce8d-49cc-b466-cf9dcde18f2a',
			arrival_temperature: 3.7,
			excursion: false,
			release_actor_id: null,
			state: 'delivered'
		} as UpdateShipmentDTO


		fetchMock.mockResolvedValue(new Response(
			null,
			{ status: 500 }
		))

		await expect(updateShipmentsRequest(requestPayload))
			.rejects.toThrow('Failed to update shipment')

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/shipments'),
			expect.objectContaining({
				method: 'PUT',
				body: JSON.stringify(requestPayload)
			})
		)
	})
})