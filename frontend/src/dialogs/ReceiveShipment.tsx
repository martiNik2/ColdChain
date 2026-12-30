import Button from "@/components/Button";


interface ReceiveShipmentDialogProps {
	receiveAction: (formData: FormData) => void
	toggleDialog: () => void
}


export default function ReceiveShipmentDialog({ receiveAction, toggleDialog }: ReceiveShipmentDialogProps) {
	return (
		<form action={receiveAction} className="flex flex-col p-4 pb-4 text-center text-xl items-center">
			<div className="flex flex-col gap-4 items-center">
				<label className="text-center">Enter the receipt temperature</label>
				<input
					className="p-1 rounded-xl border border-active/50 w-3/4 max-w-xl"
					name="temperature"
					type="number"
					required
					step={0.01} />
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