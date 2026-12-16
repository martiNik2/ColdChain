import { useAuth } from "react-oidc-context";
import LoggerCard from "../components/LoggerCard";
import LoadingPage from "./Loading";
import ErrorPage from "./Error";
import Button from "../components/Button";
import { useState } from "react";
import Dialog from "../components/Dialog";
import { useQuery } from "@tanstack/react-query";
import { getLoggersRequest } from "../queries/logger-queries";
import Alert, { type AlertProps } from "../components/Alert";
import type { UpdateLoggerDTO } from "../types/dtos";
import { useCreateLoggerMutation, useUpdateLoggerMutation } from "../hooks/mutations";



export default function LoggersPage() {
	const [updateLoggerDialog, setUpdateLoggerDialog] = useState(false)
	const [createLoggerDialog, setCreateLoggerDialog] = useState(false)
	const [selectedLoggerId, setSelectedLoggerId] = useState<string | null>(null)
	const [alert, setAlert] = useState<AlertProps & { id: number} | null>(null)
	const auth = useAuth()
	const updateLoggerMutation = useUpdateLoggerMutation()
	const createLoggerMutation = useCreateLoggerMutation()

	const {isLoading, data: loggers, error} = useQuery({
		queryKey:['loggers'],
		queryFn: getLoggersRequest,
		enabled: auth.isAuthenticated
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

	if (error || !loggers){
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

	const updateLogger = (logger: UpdateLoggerDTO) => {
		updateLoggerMutation.mutate(
			logger,
			{
				onSuccess: () => setAlert({
					id: Date.now(),
					variant: 'success',
					title: 'Success!',
					message: 'Logger updated successfully'
				}),
				onError: (error) => setAlert({
					id: Date.now(),
					variant: 'error',
					title: 'Failed to update logger',
					message: error?.message
				})
			}
		)
	}

	const createLogger = (formData: FormData) => {
		const date = String(formData.get('calibrationDate') ?? "") 
		createLoggerMutation.mutate(
			{calibration_date: date},
			{
				onSuccess: () => setAlert({
					id: Date.now(),
					variant: 'success',
					title: 'Success!',
					message: 'Logger created successfully'
				}),
				onError: (error) => setAlert({
					id: Date.now(),
					variant: 'error',
					title: 'Failed to create logger',
					message: error?.message
				})
			}
		)
		setCreateLoggerDialog(false)
	}

	const handleCalibrationConfirm = (formData: FormData) => {
		const modifiedDate = String(formData.get("calibrationDate") ?? "")
		if (selectedLoggerId === null)
			return

		const logger = { id: selectedLoggerId, calibration_date: modifiedDate } as UpdateLoggerDTO
		updateLogger(logger)
		setUpdateLoggerDialog(false)
	}

	return (
		<>
		<Dialog
		isDialogOpen={updateLoggerDialog}
		onClose={() => {
			setUpdateLoggerDialog(false)
			setSelectedLoggerId(null)
		}}
		action={handleCalibrationConfirm}>
				<div className="flex flex-col items-center gap-4 px-4 pt-4 pb-6">
					<h1 className="text-center text-xl font-semibold">Update logger</h1>
					<label>The date of the last calibration:</label>
					<input
					 	key={selectedLoggerId ?? 'input'}
						type="date"
						required
						name="calibrationDate"
						className="bg-primary/10 rounded-xl p-2"
					/>
				</div>
		</Dialog>
		<div className="p-4 space-y-8 md:space-y-0 md:grid md:grid-cols-3 md:gap-6">
			<div className="flex flex-row justify-between items-center md:col-span-3">
				<h1 className="text-3xl font-bold">
					Loggers
				</h1>
				{ alert && 
				<Alert
				key={alert.id}
				message={alert.message}
				title={alert.title}
				variant={alert.variant}
				/>}
				<Dialog
					isDialogOpen={createLoggerDialog}
					onClose={() => setCreateLoggerDialog(false)}
					action={createLogger}>
					<div className="flex flex-col items-center gap-4 px-4 pt-4 pb-6">
						<h1 className="text-center text-xl font-semibold">Register logger</h1>
						<label>The date of the last calibration:</label>
						<input
							type="date"
							required
							name="calibrationDate"
							className="bg-primary/10 rounded-xl p-2"
						/>
					</div>
				</Dialog>
				<Button OnClick={() => setCreateLoggerDialog(true)}>
					Register logger
				</Button>
			</div>
			{
				loggers.length > 0 ?
					loggers.map((logger) => (
						<LoggerCard
						key={logger.id}
						logger={logger}
						setId={(id: string) => setSelectedLoggerId(id)}
						openDialog={() => setUpdateLoggerDialog(true)}
						/>
					))
					: <div className="text-center text-xl md:col-span-3">No loggers available.</div>
			}
		</div>
		</>
	)
}