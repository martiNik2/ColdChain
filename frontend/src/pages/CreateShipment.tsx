import { useAuth } from "react-oidc-context";
import LoadingPage from "./Loading";
import ErrorPage from "./Error";
import { isCalibrationExpired } from "../utils/calibration-date";
import Button from "../components/Button";
import type { CreateShipmentDTO } from "../types/dtos";
import { datetimeLocalToIso, isoToDateLocal } from "../utils/date";
import { useQuery } from "@tanstack/react-query";
import { getLoggersRequest } from "../queries/logger-queries";
import { useCreateShipmentMutation } from "../queries/shipment-queries";
import { useState } from "react";
import Alert, { ALERT_DURATION, type AlertProps } from "../components/Alert";
import { useNavigate } from "react-router";

export default function CreateShipmentPage(){
	const auth = useAuth()
	const navigate = useNavigate()
	const [alert, setAlert] = useState<AlertProps | null>(null)
	const createShipment = useCreateShipmentMutation()
	const { isLoading, error, data: loggers } = useQuery({
		queryKey: ['loggers'],
		queryFn: getLoggersRequest,
		enabled: auth.isAuthenticated
	})

	if (auth.isLoading || isLoading){
		return <LoadingPage/>
	}

	if (!auth.isAuthenticated || auth.error){
		return <ErrorPage
		status_code={401}
		error_message="Unauthenticated"
		error_description="You need to be signed in to use this page."
		/>
	}

	if (error){
		return <ErrorPage
		status_code={500}
		error_message={error.message}
		error_description={String(error?.cause ?? 'An unknown error has occurred')}
		/>
	}

	const availableLoggers = loggers?.filter((logger)=>
		isCalibrationExpired(logger.calibration_date)===false
	)

	const handleSubmit = async (formData: FormData)=>{
		const expectedArrival = String(formData.get('expectedArrival')).trim()
		const isoExpectedArrival = datetimeLocalToIso(expectedArrival)

		const createShipmentData = {
			product: String(formData.get('product')).trim(),
			lots: String(formData.get('lots')).trim(),
			doses: Number(formData.get('doses')),
			origin: String(formData.get('origin')).trim(),
			destination: String(formData.get('destination')).trim(),
			logger_id: String(formData.get('loggerId')).trim(),
			expected_arrival: isoExpectedArrival
		} as CreateShipmentDTO

		createShipment.mutate(createShipmentData,{
			onSuccess: () => {
				setAlert({
					title: 'Success!',
					message: 'Shipment created successfully',
					variant:'success'
				})
				const timeout = window.setTimeout(()=>{
					navigate('/shipments')
					window.clearTimeout(timeout)
				}, ALERT_DURATION)
			},
			onError: (error) => setAlert({
				message: error.message,
				title: 'Error',
				variant: 'error'
			})
		})

		console.log(createShipment)
	}

	return (
		<>
		{ alert &&
		<Alert
		key={`${alert.variant}-${alert.title ?? ""}-${alert.message}`}
		message={alert.message}	
		title={alert.title}	
		variant={alert.variant}	
		/>
		}
		<form action={handleSubmit} className="p-4 bg-linear-to-t from-primary-tint to-primary/20 space-y-8 md:max-w-3xl md:mx-auto md:m-12 md:border md:border-active/30 md:rounded-xl md:shadow-sm">
			<h1 className="text-3xl font-semibold">
				Create shipment
			</h1>
			<div className="flex flex-col gap-2">
				<label htmlFor="shipment-product" className="text-base font-medium text-slate-700">Shipment product *</label>
				<input
				type="text"
				id="shipment-product"
				name="product"
				required
				minLength={1}
				maxLength={50}
				placeholder="Product 324ff"
				className="border rounded-md border-primary/50 p-2 bg-primary-tint"
				/>
			</div>
			<div className="flex flex-col gap-2">
				<label htmlFor="shipment-lots" className="text-base font-medium text-slate-700">Shipment lots *</label>
				<input
				type="text"
				id="shipment-lots"
				name="lots"
				required
				minLength={1}
				maxLength={100}
				placeholder="lot 23f, lot 1ss, ..."
				className="border rounded-md border-primary/50 p-2 bg-primary-tint"
				/>
			</div>
			<div className="flex flex-col gap-2">
				<label htmlFor="shipment-doses" className="text-base font-medium text-slate-700">Number of doses *</label>
				<input
				type="number"
				id="shipment-doses"
				name="doses"
				required
				min={1}
				placeholder="300"
				className="border rounded-md border-primary/50 p-2 bg-primary-tint"
				/>
			</div>
			<div className="flex flex-col gap-2">
				<label htmlFor="shipment-origin" className="text-base font-medium text-slate-700">Origin *</label>
				<input
				type="text"
				id="shipment-origin"
				name="origin"
				required
				minLength={1}
				maxLength={50}
				placeholder="site-23SSUG"
				className="border rounded-md border-primary/50 p-2 bg-primary-tint"
				/>
			</div>
			<div className="flex flex-col gap-2">
				<label htmlFor="shipment-destination" className="text-base font-medium text-slate-700">Destination *</label>
				<input
				type="text" 
				id="shipment-destination"
				name="destination"
				required
				minLength={1}
				maxLength={50}
				placeholder="site-JFE32"
				className="border rounded-md border-primary/50 p-2 bg-primary-tint"
				/>
			</div>
			<div className="flex flex-col gap-2">
				<label htmlFor="shipment-logger" className="text-base font-medium text-slate-700">Logger *</label>
				<select
					name="loggerId"
					id="shipment-logger"
					defaultValue=""
					required
					className="border rounded-md border-primary/50 p-2 bg-primary-tint"
				>
					<option value="" disabled>select a logger</option>
					{
						availableLoggers?.length==0
						? <option value="empty" disabled>
							No loggers available. Register loggers to use
						</option>
						:
						availableLoggers?.map((logger)=>
						<option key={logger.id} value={logger.id}>
							#{logger.id.slice(0,5)}... - Calibrated {isoToDateLocal(logger.calibration_date)}
						</option>
						)
					}
				</select>
			</div>
			<div className="flex flex-col gap-2">
				<label htmlFor="shipment-arrival" className="text-base font-medium text-slate-700">Expected arrival *</label>
				<input
				id="shipment-arrival"
				type="datetime-local"
				name="expectedArrival"
				required
				className="border rounded-md border-primary/50 p-2 bg-primary-tint"
				/>
			</div>
			<div className="flex justify-center">
				<Button type="submit">
					Create
				</Button>
			</div>
		</form>
		</>
	)
}