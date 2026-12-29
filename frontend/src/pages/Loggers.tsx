import { useAuth } from "react-oidc-context";
import LoggerCard from "../components/LoggerCard";
import LoadingPage from "./Loading";
import ErrorPage from "./Error";
import Button from "../components/Button";
import { useRef, useState, type JSX } from "react";
import Dialog from "../components/Dialog";
import { useQuery } from "@tanstack/react-query";
import { getLoggersRequest } from "../queries/logger-queries";
import type { UpdateLoggerDTO } from "../types/dtos";
import { useCreateLoggerMutation, useUpdateLoggerMutation } from "../hooks/mutations";
import { useProfileInfo } from "../hooks/useProfileInfo";
import { hasPermission } from "@/utils/auth-utils";



export default function LoggersPage() {
	const [selectedLoggerId, setSelectedLoggerId] = useState<string | null>(null)
	const [currentDialog, setCurrentDialog] = useState<JSX.Element | null>(null)
	const auth = useAuth()
	const {mainRole} = useProfileInfo()
	const canView = hasPermission({ role:mainRole }, "view:loggers")
	const updateLoggerMutation = useUpdateLoggerMutation(auth.user?.access_token)
	const createLoggerMutation = useCreateLoggerMutation(auth.user?.access_token)
	const canCreate = hasPermission({ role:mainRole }, "create:loggers")

	const dialogRef = useRef<HTMLDialogElement>(null)
	const {isLoading, data: loggers, error} = useQuery({
		queryKey:['loggers'],
		queryFn: () => getLoggersRequest(auth.user?.access_token),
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

	const updateLogger = (logger: UpdateLoggerDTO) =>
		updateLoggerMutation.mutate(logger)
	

	const createLogger = (formData: FormData) => {
		const date = String(formData.get('calibrationDate') ?? "") 
		createLoggerMutation.mutate({calibration_date: date})
		toggleDialog()
	}

	const handleCalibrationConfirm = (formData: FormData) => {
		const modifiedDate = String(formData.get("calibrationDate") ?? "")
		if (selectedLoggerId === null)
			return

		const logger = { id: selectedLoggerId, calibration_date: modifiedDate } as UpdateLoggerDTO
		updateLogger(logger)
		toggleDialog()
	}

	const toggleDialog = () => {
		if (!dialogRef.current)
			return

		dialogRef.current.hasAttribute("open")
		? dialogRef.current.close()
		: dialogRef.current.showModal()
	}

	const createLoggerDialog = (
		<form
		action={createLogger}
		className="flex flex-col items-center gap-4 px-4 pt-4 pb-6">
			<h1 className="text-center text-xl font-semibold">Register logger</h1>
			<label>The date of the last calibration:</label>
			<input
				type="date"
				required
				name="calibrationDate"
				className="bg-primary/10 rounded-xl p-2"
			/>
			<div className="flex flex-row gap-6 pt-6">
				<Button OnClick={toggleDialog}>
					Cancel
				</Button>
				<Button type="submit">
					Confirm
				</Button>
			</div>
		</form>
	)

	const calibrateLoggerDialog = (
		<form
		action={handleCalibrationConfirm}
		className="flex flex-col items-center gap-4 px-4 pt-4 pb-6">
			<h1 className="text-center text-xl font-semibold">Update logger</h1>
			<label>The date of the last calibration:</label>
			<input
				key={selectedLoggerId ?? 'input'}
				type="date"
				required
				name="calibrationDate"
				className="bg-primary/10 rounded-xl p-2"
			/>
			<div className="flex flex-row gap-6 pt-6">
				<Button OnClick={toggleDialog}>
					Cancel
				</Button>
				<Button type="submit">
					Confirm
				</Button>
			</div>
		</form>
	)

	return (
		<>
		<Dialog
			ref={dialogRef}
			toggleDialog={toggleDialog}
		>
		{currentDialog}	
		</Dialog>
		<div className="p-6 space-y-8 md:space-y-0 md:grid md:grid-cols-3 md:gap-6">
			<div className="flex flex-row justify-between items-center md:col-span-3">
				<h1 className="text-3xl font-bold">
					Loggers
				</h1>
				
				{canCreate &&
				<Button OnClick={() => {
					setSelectedLoggerId(null)
					setCurrentDialog(createLoggerDialog)
					toggleDialog()
				}}>
					Register logger
				</Button>}
			</div>
			{
				loggers.length > 0 ?
					loggers.map((logger) => (
						<LoggerCard
						onClick={() => {
							setSelectedLoggerId(logger.id)
							setCurrentDialog(calibrateLoggerDialog)
							toggleDialog()
						}}
						key={logger.id}
						logger={logger}
						/>
					))
					: <div className="text-center text-xl md:col-span-3">No loggers available.</div>
			}
		</div>
		</>
	)
}