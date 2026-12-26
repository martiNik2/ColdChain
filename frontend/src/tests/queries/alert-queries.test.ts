


import { createAlertRequest, getAlertsRequest } from "@/queries/alert-queries";
import type { Alert } from "@/types/domain-types";
import type { CreateAlertDTO } from "@/types/dtos";
import { describe, expect, vi, it, beforeEach, afterEach } from "vitest";



describe('alert-queries', () => {
	const fetchMock = vi.fn<typeof fetch>()

	beforeEach(()=>{
		vi.stubGlobal('fetch', fetchMock)
	})

	afterEach(()=>{
		vi.unstubAllGlobals()
		fetchMock.mockReset()
	})

	it('tests the get function of alerts', async () => {
		const payload = [
			{
				id:'asdf',
				title:"adf",
				body:"asdfafsf",
				target_site:'adfsf'
			},
			{
				id:'3432g',
				title:"adf",
				body:"asdfafsf",
				target_site:'adfsf'
			}
		] as Alert[]

		fetchMock.mockResolvedValue(new Response(
			JSON.stringify(payload),
			{
				status:200
			}
		))

		const response = await getAlertsRequest('token')

		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/alerts'),
			expect.objectContaining({
				headers:{
					'Authorization': 'Bearer token'
				}
			})
		)
		expect(response).toEqual(payload)
	})
	
	it('tests the create function of alerts', async () => {
		const payload = {
			title:"adf",
			body:"asdfafsf",
			target_site:'adfsf'
		} as CreateAlertDTO

		fetchMock.mockResolvedValue(new Response(
			JSON.stringify({
				id:'adfa',
				...payload
			}),
			{
				status:201
			}
		))

		const response = await createAlertRequest(payload, 'token')

		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('/alerts'),
			expect.objectContaining({
				method:'POST',
				headers:{
					'Content-Type':'application/json',
					'Authorization': 'Bearer token'
				},
				body:JSON.stringify(payload)
			})
		)
		expect(response).toBeUndefined()
	})

	it('create alert with invalid payload', async () => {
		fetchMock.mockResolvedValue(new Response(
			JSON.stringify({detail:'invalid inputs'}),
			{
				status:422
			}	
		))

		const response = createAlertRequest({id:'invalid'} as unknown as CreateAlertDTO, 'token')

		await expect(response).rejects.toThrow('failed to create alert')
	})
})