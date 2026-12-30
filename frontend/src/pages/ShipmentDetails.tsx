import { getShipmentReadings } from "@/queries/reading-queries"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "react-oidc-context"
import { useParams } from "react-router"
import ErrorPage from "./Error"
import LoadingPage from "./Loading"
import { useProfileInfo } from "@/hooks/useProfileInfo"
import { hasPermission } from "@/utils/auth-utils"
import ReadingsChart from "@/components/ReadingsChart"
import ShipmentCard from "@/components/ShipmentCard"



export default function ShipmentDetails(){
	const auth = useAuth()
	const { id } = useParams()
	const { mainRole } = useProfileInfo()
	const canView = hasPermission({role:mainRole}, "view:readings")
	const { data, isError, error, isLoading} = useQuery({
		queryKey: ['readings', id],
		queryFn: () => getShipmentReadings(id, auth.user?.access_token),
		enabled: (id !== undefined && auth.user !== undefined)	
	})

	if (!auth.isAuthenticated || auth.error) {
		return (
			<ErrorPage
				status_code={401}
				error_message="Unauthenticated"
				error_description="You have to be signed in to access this page"
			/>
		)
	}

	if (isLoading || auth.isLoading){
		return <LoadingPage />
	}	

	if (!canView) {
		return <ErrorPage
			status_code={403}
			error_message="Unauthorized"
			error_description="You do not have the permissions required for this page"
		/>
	}

	if (isError && error || !data){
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


	return (
		<div className="w-full p-4 flex flex-col gap-10 items-center">
			<h1 className="text-3xl font-bold pb-6">Shipment details</h1>
			{
				data[1].length > 0
				? <ReadingsChart readings={data[1]} />
				: <div className="text-center">No readings received yet</div>
			}
			{
				data[1].length > 0
				? (
					<div className="w-full md:max-w-4xl flex md:flex-row flex-col justify-around gap-4">
						<div className="text-center">max temperature: {Math.max(...data[1].map((reading) => reading.temperature))}</div>
						<div className="text-center">min temperature: {Math.min(...data[1].map((reading) => reading.temperature))}</div>
					</div>
				)
				: null
			}
			<ShipmentCard 
				shipment={data[0]}
				onDispatch={()=>{}}
				onReview={()=>{}}
				onReceive={()=>{}}
			/>	
		</div>
	)
}