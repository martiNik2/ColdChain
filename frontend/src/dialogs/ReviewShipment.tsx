import Button from "@/components/Button";


interface ReviewShipmentDialogProps {
	reviewAction: (formData: FormData) => void
	toggleDialog: () => void
}


export default function ReviewShipmentDialog({ reviewAction, toggleDialog }: ReviewShipmentDialogProps) {
	return (
		<form action={reviewAction} className="flex flex-col p-4 pb-4 text-center text-xl items-center">
			<div className="flex flex-col gap-6 items-center w-full">
				<div className="flex justify-between w-full items-center">
					<label className="font-medium text-left">Decision:</label>
					<select
						required
						name="decision"
						defaultValue=""
						className="border-2 border-active/30 rounded-md p-1"
					>
						<option value="" disabled>None</option>
						<option value="accepted">Accept</option>
						<option value="discarded">Discard</option>
					</select>
				</div>
				<div className="flex flex-col gap-4 w-full">
					<label className="w-full text-left font-medium">Justification</label>
					<textarea
						required
						name="justification"
						placeholder="This shipment was accepted due to the..."
						rows={3}
						className="p-1 border-2 border-active/30 text-base"
					/>
				</div>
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