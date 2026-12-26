import { createLoggerRequest, getLoggersRequest, updateLoggerRequest } from "@/queries/logger-queries";
import type { Logger } from "@/types/domain-types";
import type { UpdateLoggerDTO } from "@/types/dtos";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";




describe('logger get fetch request function', () => {
	const fetchMock = vi.fn<typeof fetch>()

	beforeEach(() => {
		vi.stubGlobal('fetch', fetchMock)
	})

	afterEach(() => {
		vi.unstubAllGlobals()
		fetchMock.mockReset()
	})

	it('sends a get request and returns an array of loggers', async () => {
		const payload = [
			{
				"id": "9e339978-b1fc-4f66-a1e1-6fdf192c754d",
				"calibration_date": "2026-03-10",
				"active_on_shipment": false
			},
			{
				"id": "58226eb0-6ed2-45e7-9bc1-18cdcde6570f",
				"calibration_date": "2026-01-01",
				"active_on_shipment": false
			},
			{
				"id": "0e984970-f387-4023-9e9b-54242d65f5df",
				"calibration_date": "2026-12-12",
				"active_on_shipment": true
			}
		] as Logger[]

		fetchMock.mockResolvedValue(new Response(
			JSON.stringify(payload),
			{
				status: 200,
				headers: {
					'Content-Type':'application/json'
				}
			}
		))

		const result = await getLoggersRequest('token')
		expect(result).toEqual(payload)
		expect(fetchMock).toHaveBeenCalledTimes(1)
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/loggers'),
			expect.objectContaining({
				"headers":{
					'Authorization' : 'Bearer token'
				}
			})
		)
	})

	it('sends a get request and returns no loggers', async () => {
		const payload = [] as Logger[]

		fetchMock.mockResolvedValue(new Response(
			JSON.stringify(payload),
			{
				status: 200,
				headers: {
					'Content-Type':'application/json'
				}
			}
		))

		const result = await getLoggersRequest()
		expect(result).toEqual(payload)
	})

	it('sends a get request that returns a non-ok status', async () => {
		fetchMock.mockResolvedValue(new Response(
			null,
			{
				status:500
			}
		))

		await expect(getLoggersRequest()).rejects.toThrow()
	})
})

describe('logger creation fetch request function', ()=>{
	const fetchMock = vi.fn<typeof fetch>()

	beforeEach(()=>{
		vi.stubGlobal('fetch', fetchMock)
	})

	afterEach(()=>{
		vi.unstubAllGlobals()
		fetchMock.mockReset()
	})

	it('creates a logger via a post request', async () => {
		const requestPayload = '2026-04-25'		

		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 201}
		))

		await createLoggerRequest(requestPayload)

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/loggers'),
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify({calibration_date: requestPayload})
			})
		)
	})

	it('tries to create a logger with an invalid calibration date', async () => {
		const requestPayload = '2011-11-05'
		
		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 422}
		))

		await expect(createLoggerRequest(requestPayload))
			.rejects.toThrow(
				'The calibration date must be within a year'
			)

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/loggers'),
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify({calibration_date: requestPayload})
			})
		)
	})

	it('tries to create a logger and receives an internal error', async () => {
		const requestPayload = '2026-11-05'
		
		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 500}
		))

		await expect(createLoggerRequest(requestPayload))
			.rejects.toThrow()

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/loggers'),
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify({calibration_date: requestPayload})
			})
		)
	})
})

describe('logger update PUT request function', ()=>{
	const fetchMock = vi.fn<typeof fetch>()

	beforeEach(()=>{
		vi.stubGlobal('fetch', fetchMock)
	})

	afterEach(()=>{
		vi.unstubAllGlobals()
		fetchMock.mockReset()
	})

	it('updates a logger via a PUT request', async () => {
		const requestPayload = {
			id: "51f6832f-4749-42ec-a0f9-efc08f63e6b8",
			calibration_date: '2026-04-25'
		} as UpdateLoggerDTO

		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 200}
		))

		await updateLoggerRequest(requestPayload)

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/loggers'),
			expect.objectContaining({
				method: 'PUT',
				body: JSON.stringify(requestPayload)
			})
		)
	})

	it('tries to update a logger with an invalid calibration date', async () => {
		const requestPayload = {
			id: "51f6832f-4749-42ec-a0f9-efc08f63e6b8",
			calibration_date: '2022-04-25'
		} as UpdateLoggerDTO

		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 422}
		))

		await expect(
			updateLoggerRequest(requestPayload)
		).rejects.toThrow('The calibration date must be within a year')

		

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/loggers'),
			expect.objectContaining({
				method: 'PUT',
				body: JSON.stringify(requestPayload)
			})
		)
	})
	
	it('tries updates a non-existent logger', async () => {
		const requestPayload = {
			id: "51f6832f-4749-4aec-a0f9-e2c08f63e6b8",
			calibration_date: '2026-04-25'
		} as UpdateLoggerDTO

		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 404}
		))

		await expect(updateLoggerRequest(requestPayload)).rejects.toThrow('The logger was not found')

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/loggers'),
			expect.objectContaining({
				method: 'PUT',
				body: JSON.stringify(requestPayload)
			})
		)
	})

	it('tries to update a logger but receives an unknown error', async () => {
		const requestPayload = {
			id: "51f6832f-4749-4aec-a0f9-e2c08f63e6b8",
			calibration_date: '2026-04-25'
		} as UpdateLoggerDTO

		fetchMock.mockResolvedValue(new Response(
			null,
			{status: 500}
		))

		await expect(updateLoggerRequest(requestPayload)).rejects.toThrow('An unexpected error has occurred')

		expect(fetchMock).toHaveBeenCalledOnce()
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/api/loggers'),
			expect.objectContaining({
				method: 'PUT',
				body: JSON.stringify(requestPayload)
			})
		)
	})
})