import { useAuth } from "react-oidc-context"
import ErrorPage from "./Error"
import LoadingPage from "./Loading"
import ShipmentCard from "../components/ShipmentCard"
import Button from "../components/Button"
import { useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { getShipmentsRequest } from "../queries/shipment-queries"
import Dialog from "../components/Dialog"
import { useState } from "react"
import type { UpdateShipmentDTO } from "../types/dtos"
import Alert, { type AlertProps } from "../components/Alert"
import { useUpdateShipmentMutation } from "../hooks/mutations"

export default function ShipmentsPage(){
	const auth = useAuth()
	const nav = useNavigate()
	const shipmentMutation = useUpdateShipmentMutation()
	const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null)
	const [alert, setAlert] = useState<AlertProps & { id: number} | null>(null)
	const [dialogOpen, setDialogOpen] = useState(false)
	const { isLoading, error, data: shipments} = useQuery({
		queryKey: ['shipments'],
		queryFn: getShipmentsRequest,
		enabled: auth.isAuthenticated
	})

	if (auth.isLoading || isLoading){
		return <LoadingPage/>
	}

	if (!auth.isAuthenticated || auth.error){
		return <ErrorPage status_code={401}
		error_message="Unauthenticated"
		error_description="You cannot view this page because you are not signed in."
		/>
	}

	if (error || !shipments){
		return (
			<ErrorPage
				status_code={500}
				error_message={error?.message ?? 'Internal server error'}
				error_description={
					error 
					? String(error.cause ?? 'an unknown error has occurred')
					: 'An unknown error has occurred'
				}
			/>
		)
	}

	const dispatchAction = (_formData: FormData) => {
		if (!selectedShipmentId)
			return

		shipmentMutation.mutate({
			id: selectedShipmentId ?? 'null',
			state: 'in-transit'
		} as UpdateShipmentDTO,
		{
			onSuccess: () => setAlert({
				id: Date.now(),
				title: 'Success!',
				message: 'Shipment dispatched successfully',
				variant: 'success'
			}),
			onError: () => setAlert({
				id: Date.now(),
				title: 'Failure',
				message: 'Shipment could not be dispatched',
				variant: 'error'
			})
		}
	)	
		setDialogOpen(false)
		setSelectedShipmentId(null)
	}

	const handleDispatchShipment = (shipmentId: string) => {
		setSelectedShipmentId(shipmentId)
		setDialogOpen(true)
	}

	return (
		<>
		{alert && <Alert 
			key={alert.id}
			message={alert.message}
			title={alert.title}
			variant={alert.variant}
		/>}

		<Dialog
			isDialogOpen={dialogOpen}
			onClose={() => setDialogOpen(false)}
			action={dispatchAction}
		>
			<div className="flex flex-col p-4 pb-12 text-center text-xl">
			Are you sure you want to dispatch this shipment?
			</div>
		</Dialog>
		<div className="p-6">
			<div className="flex flex-row pb-8 justify-between items-center">
				<h1 className="text-3xl font-bold">
					Shipments
				</h1>
				<Button OnClick={()=> nav('/shipments/create')}>
					Create
				</Button>
			</div>
			<div className="space-y-8">
			{
				shipments.length > 0
				? shipments.map(
					(shipment)=>
					<ShipmentCard key={shipment.id} shipment={shipment} setId={handleDispatchShipment}/>
				)
				: <div className="text-center text-xl md:col-span-3">
					No shipments available.
				</div>
			}
			</div>
		</div>
		</>
	)
}