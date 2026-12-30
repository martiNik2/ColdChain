import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { CreateAuditDTO, CreateShipmentDTO, UpdateLoggerDTO, UpdateShipmentDTO } from "../types/dtos"
import { createLoggerRequest, updateLoggerRequest } from "../queries/logger-queries"
import { createShipmentsRequest, updateShipmentsRequest } from "../queries/shipment-queries"
import { useAlert } from "./useAlert"

export const useUpdateLoggerMutation = (token?: string) => {
	const queryClient = useQueryClient()
	const setAlert = useAlert.getState().setAlert

	return useMutation({
		mutationFn: (logger: UpdateLoggerDTO) =>
			updateLoggerRequest(logger, token),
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

export const useCreateLoggerMutation = (token?: string) => {
	const queryClient = useQueryClient()
	const setAlert = useAlert.getState().setAlert

	return useMutation({
		mutationFn: ({ calibration_date } : { calibration_date: string }) => 
			createLoggerRequest(calibration_date, token),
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

export const useCreateShipmentMutation = (token?: string) => {
	const queryClient = useQueryClient()
	const setAlert = useAlert.getState().setAlert

	return useMutation({
		mutationFn: (shipment: CreateShipmentDTO) => createShipmentsRequest(shipment, token),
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

export const useUpdateShipmentMutation = (token?: string) => {
	const queryClient = useQueryClient()
	const setAlert = useAlert.getState().setAlert

	return useMutation({
		mutationFn: ({shipment, audit}: {shipment: UpdateShipmentDTO, audit?: CreateAuditDTO}) =>
			updateShipmentsRequest(shipment, audit, token),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['shipments'] })
			setAlert({
				title: 'Success!',
				message: 'Shipment updated successfully',
				variant: 'success'
			})
		},
		onError: () => setAlert({
			title: 'Failure',
			message: 'Shipment could not be updated',
			variant: 'error'
		})
	})
}