import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { CreateShipmentDTO, UpdateLoggerDTO, UpdateShipmentDTO } from "../types/dtos"
import { createLoggerRequest, updateLoggerRequest } from "../queries/logger-queries"
import { createShipmentsRequest, updateShipmentsRequest } from "../queries/shipment-queries"

export const useUpdateLoggerMutation = () => {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: (logger: UpdateLoggerDTO) =>
			updateLoggerRequest(logger),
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