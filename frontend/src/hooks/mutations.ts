import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { CreateShipmentDTO, UpdateLoggerDTO, UpdateShipmentDTO } from "../types/dtos"
import { createLoggerRequest, updateLoggerRequest } from "../queries/logger-queries"
import { createShipmentsRequest, updateShipmentsRequest } from "../queries/shipment-queries"
import { useAlert } from "./useAlert"

export const useUpdateLoggerMutation = () => {
	const queryClient = useQueryClient()
	const setAlert = useAlert.getState().setAlert

	return useMutation({
		mutationFn: (logger: UpdateLoggerDTO) =>
			updateLoggerRequest(logger),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['loggers'] })
			setAlert({
				variant: 'success',
				title: 'Success!',
				message: 'Logger updated successfully'
			})
		},
		onError: (error) => setAlert({
			variant: 'error',
			title: 'Failed to update logger',
			message: error?.message
		})
	})
}

export const useCreateLoggerMutation = () => {
	const queryClient = useQueryClient()
	const setAlert = useAlert.getState().setAlert

	return useMutation({
		mutationFn: ({ calibration_date } : { calibration_date: string }) => 
			createLoggerRequest(calibration_date),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['loggers'] })
			setAlert({
					variant: 'success',
					title: 'Success!',
					message: 'Logger created successfully'
				})
		},
		onError: (error) => setAlert({
			variant: 'error',
			title: 'Failed to create logger',
			message: error?.message
		})
	})
}

export const useCreateShipmentMutation = () => {
	const queryClient = useQueryClient()
	const setAlert = useAlert.getState().setAlert

	return useMutation({
		mutationFn: (shipment: CreateShipmentDTO) => createShipmentsRequest(shipment),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey:['shipments'] })
			setAlert({
				title: 'Success!',
				message: 'Shipment created successfully',
				variant:'success'
			})
		},
		onError:(error) => setAlert({
			message: error.message,
			title: 'Error',
			variant: 'error'
		})
	})
}

export const useUpdateShipmentMutation = () => {
	const queryClient = useQueryClient()
	const setAlert = useAlert.getState().setAlert

	return useMutation({
		mutationFn: (shipment: UpdateShipmentDTO) => updateShipmentsRequest(shipment),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['shipments'] })
			setAlert({
				title: 'Success!',
				message: 'Shipment dispatched successfully',
				variant: 'success'
			})
		},
		onError: () => setAlert({
			title: 'Failure',
			message: 'Shipment could not be dispatched',
			variant: 'error'
		})
	})
}