import Button from "@/components/Button";


interface DispatchShipmentDialogProps {
	dispatchAction: (formData: FormData) => void
	toggleDialog: () => void
}


export default function DispatchShipmentDialog({ dispatchAction, toggleDialog } : DispatchShipmentDialogProps) {
	return (
		<form action={dispatchAction} className="flex flex-col p-4 pb-4 text-center text-xl items-center">
			<div className="text-center">
				Are you sure you want to dispatch this shipment?
			</div>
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
}