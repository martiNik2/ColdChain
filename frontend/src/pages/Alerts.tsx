import { useProfileInfo } from "@/hooks/useProfileInfo"
import { hasPermission } from "@/utils/auth-utils"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "react-oidc-context"
import ErrorPage from "./Error"
import { getAlertsRequest } from "@/queries/alert-queries"
import LoadingPage from "./Loading"
import AlertCard from "@/components/AlertCard"



export default function AlertsPage(){
	const auth = useAuth()
	const {mainRole, site} = useProfileInfo()
	const canView = hasPermission({ role:mainRole }, "view:alerts")

	const {isLoading, data: alerts, error} = useQuery({
		queryKey:['alerts', site],
		queryFn: () => getAlertsRequest(auth.user?.access_token),
		enabled: auth.isAuthenticated && canView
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

	if (error || !alerts){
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
		<div className="p-6 space-y-4">
			<div className="text-3xl font-bold">Alerts</div>
			<div className="flex flex-col gap-4 items-center">
				{ alerts.length > 0
				? alerts.map((alert)=><AlertCard key={alert.id} alert={alert} />)
				: <div className="pt-4 text-2xl">No alerts received.</div>
				}
			</div>
		</div>
	)
}