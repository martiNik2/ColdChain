import { useAuth } from "react-oidc-context"
import ErrorPage from "./Error"
import LoadingPage from "./Loading"
import ShipmentCard from "../components/ShipmentCard"
import Button from "../components/Button"
import { useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { getShipmentsRequest } from "../queries/shipment-queries"
import Dialog from "../components/Dialog"
import { useMemo, useState } from "react"
import type { UpdateShipmentDTO } from "../types/dtos"
import { useUpdateShipmentMutation } from "../hooks/mutations"
import { useProfileInfo } from "../hooks/useProfileInfo"
import ShipmentFilter from "../components/ShipmentFilter"
import ShipmentsOverview from "../components/ShipmentsOverview"
import { hasPermission } from "@/utils/auth-utils"

export default function ShipmentsPage(){
	const auth = useAuth()
	const nav = useNavigate()
	const { site, mainRole } = useProfileInfo()
	const canView = hasPermission({role: mainRole}, "view:shipments")
	const shipmentMutation = useUpdateShipmentMutation(auth.user?.access_token)
	const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null)
	const [dialogOpen, setDialogOpen] = useState(false)
	const [stateFilter, setStateFilter] = useState<string | undefined>(undefined)
	const isReceiver = mainRole?.toLowerCase() === 'receiver'
	const shipmentFilter = useMemo<string | undefined>(()=>{
		const destination = isReceiver && site ? site : undefined

		return destination
	},[isReceiver, site])
	const canCreate = hasPermission({role: mainRole}, "create:shipments")

	const { isLoading, error, data: shipments} = useQuery({
		queryKey: ['shipments', shipmentFilter],
		queryFn: () => getShipmentsRequest(auth.user?.access_token, shipmentFilter),
		enabled: auth.isAuthenticated && canView
	})

	if (auth.isLoading || isLoading){
		return <LoadingPage/>
	}

	if (!auth.isAuthenticated || auth.error){
		return <ErrorPage status_code={401}
			error_message="Unauthenticated"
			error_description="You have to be signed in to access this page"
		/>
	}

	if (!canView) {
		return <ErrorPage
			status_code={403}
			error_message="Unauthorized"
			error_description="You do not have the permissions required for this page"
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
			id: selectedShipmentId,
			state: 'in-transit'
		} as UpdateShipmentDTO,
		
	)	
		setDialogOpen(false)
		setSelectedShipmentId(null)
	}

	const handleDispatchShipment = (shipmentId: string) => {
		setSelectedShipmentId(shipmentId)
		setDialogOpen(true)
	}

	let activeShipments = shipments.filter((element)=> {
		if (stateFilter===undefined || stateFilter==='')
			return true

		return element.state === stateFilter
	})

	return (
		<>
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
			<div className="flex flex-col gap-6 pb-8 items-center">
				<div className="flex flex-row justify-between items-center w-full">
					<h1 className="text-3xl font-bold">
						Shipments
					</h1>
					{canCreate && 
					<Button OnClick={()=> nav('/shipments/create')}>
						Create
					</Button>}
				</div>
				<ShipmentFilter stateFilter={stateFilter} setStateFilter={setStateFilter} />
				<ShipmentsOverview shipments={shipments}/>
			</div>
			<div className="space-y-8">
			{
				activeShipments.length > 0
				? activeShipments.map(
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