import { useCreateLoggerMutation, useCreateShipmentMutation, useUpdateLoggerMutation, useUpdateShipmentMutation } from "@/hooks/mutations";
import { createLoggerRequest, updateLoggerRequest } from "@/queries/logger-queries";
import { createShipmentsRequest, updateShipmentsRequest } from "@/queries/shipment-queries";
import type { CreateShipmentDTO, UpdateLoggerDTO, UpdateShipmentDTO } from "@/types/dtos";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";


vi.mock('@/queries/shipment-queries', () => ({
	createShipmentsRequest: vi.fn(),
	updateShipmentsRequest: vi.fn(),
}))

vi.mock('@/queries/logger-queries', () => ({
	createLoggerRequest: vi.fn(),
	updateLoggerRequest: vi.fn(),
}))

function createWrapper(queryClient: QueryClient){
	return ({children}: {children: ReactNode}) => 
		createElement(QueryClientProvider, { client: queryClient }, children)
}

describe('create shipment mutation', ()=>{
	let queryClient: QueryClient
	let invalidateSpy: ReturnType<typeof vi.spyOn>

	beforeEach(()=>{
		vi.clearAllMocks()

		queryClient = new QueryClient({
			defaultOptions: {mutations:{
				retry:false
			}}
		})

		invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
	})

	it('forwards payload and invalidates shipments on success',async () => {
		vi.mocked(createShipmentsRequest).mockResolvedValue(undefined)

		const { result } = renderHook(() => useCreateShipmentMutation('token'), {
			wrapper: createWrapper(queryClient)
		})

		const dto = {
			destination: 'adf',
			doses: 200,
			expected_arrival: '2026-12-21T17:03:00Z',
			logger_id:'23213j',
			lots:'34',
			origin:'342',
			product:'424"'
		}
		result.current.mutate(dto)

		await waitFor(() => expect(result.current.isSuccess).toBe(true))
		expect(createShipmentsRequest).toHaveBeenCalledWith(dto, 'token')
		expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['shipments'] })
	})

	it('detects failures in the function and acts acordingly',async () => {
		vi.mocked(createShipmentsRequest).mockRejectedValue(new Error('Shipment creation failed. Check the inputs then try again'))

		const { result } = renderHook(() => useCreateShipmentMutation('token'), {
			wrapper: createWrapper(queryClient)
		})

		const dto = {
			doses: 200,
			expected_arrival: '2026-12-21T17:03:00Z',
			logger_id:'23213j',
			lots:'34',
			origin:'342',
			product:'424'
		} as unknown as CreateShipmentDTO
		result.current.mutate(dto)

		await waitFor(() => expect(result.current.isError).toBe(true))
		expect(createShipmentsRequest).toHaveBeenCalledWith(dto, 'token')
		expect(invalidateSpy).not.toHaveBeenCalled()
	})
})

describe('update shipment mutation', ()=>{
	let queryClient: QueryClient
	let invalidateSpy: ReturnType<typeof vi.spyOn>

	beforeEach(()=>{
		vi.clearAllMocks()

		queryClient = new QueryClient({
			defaultOptions: {mutations:{
				retry:false
			}}
		})

		invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
	})

	it('forwards payload and invalidates shipments on success', async () => {
		vi.mocked(updateShipmentsRequest).mockResolvedValue(undefined)

		const { result } = renderHook(() => useUpdateShipmentMutation('token'), {
			wrapper: createWrapper(queryClient)
		})

		const dto = {
			id: '324243',
			state: 'in-transit'
		} as UpdateShipmentDTO
		result.current.mutate({shipment: dto})

		await waitFor(() => expect(result.current.isSuccess).toBe(true))
		expect(updateShipmentsRequest).toHaveBeenCalledWith(dto, undefined, 'token')
		expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['shipments'] })
	})

	it('detects failures in the function and acts acordingly',async () => {
		vi.mocked(updateShipmentsRequest).mockRejectedValue(new Error('Failed to update shipment. Check the inputs then try again'))

		const { result } = renderHook(() => useUpdateShipmentMutation('token'), {
			wrapper: createWrapper(queryClient)
		})

		const dto = {
			field: 'adsfas'
		} as unknown as UpdateShipmentDTO
		result.current.mutate({shipment: dto})

		await waitFor(() => expect(result.current.isError).toBe(true))
		expect(updateShipmentsRequest).toHaveBeenCalledWith(dto, undefined, 'token')
		expect(invalidateSpy).not.toHaveBeenCalled()
	})
})

describe('create logger mutation', ()=>{
	let queryClient: QueryClient
	let invalidateSpy: ReturnType<typeof vi.spyOn>

	beforeEach(()=>{
		vi.clearAllMocks()

		queryClient = new QueryClient({
			defaultOptions: {mutations:{
				retry:false
			}}
		})

		invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
	})

	it('forwards payload and invalidates loggers on success',async () => {
		vi.mocked(createLoggerRequest).mockResolvedValue(undefined)

		const { result } = renderHook(() => useCreateLoggerMutation('token'), {
			wrapper: createWrapper(queryClient)
		})

		const calibration_date='2026-01-30'
		result.current.mutate({ calibration_date })

		await waitFor(() => expect(result.current.isSuccess).toBe(true))
		expect(createLoggerRequest).toHaveBeenCalledWith(calibration_date, 'token')
		expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['loggers'] })
	})

	it('detects failures in the function and acts acordingly',async () => {
		vi.mocked(createLoggerRequest).mockRejectedValue(new Error('The calibration date must be within a year'))

		const { result } = renderHook(() => useCreateLoggerMutation('token'), {
			wrapper: createWrapper(queryClient)
		})

		const calibration_date='2020-01-30'
		result.current.mutate({calibration_date})

		await waitFor(() => expect(result.current.isError).toBe(true))
		expect(createLoggerRequest).toHaveBeenCalledWith(calibration_date, 'token')
		expect(invalidateSpy).not.toHaveBeenCalled()
	})
})

describe('update logger mutation', ()=>{
	let queryClient: QueryClient
	let invalidateSpy: ReturnType<typeof vi.spyOn>

	beforeEach(()=>{
		vi.clearAllMocks()

		queryClient = new QueryClient({
			defaultOptions: {mutations:{
				retry:false
			}}
		})

		invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
	})

	it('forwards payload and invalidates loggers on success',async () => {
		vi.mocked(updateLoggerRequest).mockResolvedValue(undefined)

		const { result } = renderHook(() => useUpdateLoggerMutation('token'), {
			wrapper: createWrapper(queryClient)
		})

		const dto = {
			id: 'asdfas',
			calibration_date: '2026-09-12'
		} as UpdateLoggerDTO
		result.current.mutate(dto)

		await waitFor(() => expect(result.current.isSuccess).toBe(true))
		expect(updateLoggerRequest).toHaveBeenCalledWith(dto, 'token')
		expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['loggers'] })
	})

	it('detects failures in the function and acts acordingly',async () => {
		vi.mocked(updateLoggerRequest).mockRejectedValue(new Error('The calibration date must be within a year'))

		const { result } = renderHook(() => useUpdateLoggerMutation('token'), {
			wrapper: createWrapper(queryClient)
		})

		const dto = {
			id: 'asdfas',
			calibration_date: '2026-09-12'
		} as UpdateLoggerDTO
		result.current.mutate(dto)

		await waitFor(() => expect(result.current.isError).toBe(true))
		expect(updateLoggerRequest).toHaveBeenCalledWith(dto, 'token')
		expect(invalidateSpy).not.toHaveBeenCalled()
	})
})