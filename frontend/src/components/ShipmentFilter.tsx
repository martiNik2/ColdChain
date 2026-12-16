
interface FilterProps {
	stateFilter: string | undefined
	setStateFilter: (state: string | undefined) => void
}

export default function ShipmentFilter({ stateFilter, setStateFilter }: FilterProps){
	return (
		<div className="w-full md:max-w-2xl p-2 border border-active/40 rounded-xl space-y-4">
			<h3 className="text-center text-xl font-semibold">
				Filter shipments
			</h3>
			<div className="flex flex-col gap-2 text-xl p-2">
				<div className="flex justify-around items-center">
					<label className="text-slate-600 text-lg">Shipment state</label>
					<select
						value={stateFilter ?? ""}
						onChange={(event) =>
							setStateFilter(event.target.value === "" ? undefined : event.target.value)
						}
						className="border-2 border-active/20 rounded-lg p-2"
					>
						<option value="">All</option>
						<option value="in-transit">in-transit</option>
						<option value="delivered">delivered</option>
						<option value="created">created</option>
						<option value="quarantined">quarantined</option>
						<option value="accepted">accepted</option>
						<option value="discarded">discarded</option>
					</select>
				</div>
			</div>
		</div>
	)
}