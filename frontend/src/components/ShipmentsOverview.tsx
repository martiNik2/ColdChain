import type { Shipment } from "../types/domain-types"

interface ShipmentsOverviewProps {
	shipments: Shipment[] | undefined
}

export default function ShipmentsOverview({ shipments }: ShipmentsOverviewProps){
	if (shipments===undefined || shipments.length===0){
		return <div className="text-center p-4 border border-active/40 rounded-lg w-full md:max-w-2xl">
			No data was found
		</div>
	}

	const excursionShipments = shipments.filter((s) => s.excursion === true)
	const percentageOfExcursion = Math.round((excursionShipments.length / shipments.length) * 100)
	
	return (
		<div className="w-full md:max-w-2xl p-4 border border-active/40 rounded-xl space-y-4 flex flex-col">
			<h2 className="text-xl text-center font-semibold">Shipments overview</h2>
			<div className="flex justify-between">
				<div>Total shipments:</div>
				<div>{shipments.length}</div>
			</div>	
			<div className="flex justify-between">
				<div>Total excursions:</div>
				<div>{excursionShipments.length}</div>
			</div>	
			<div className="flex justify-between">
				<div>Percentage of excursion:</div>
				<div>{percentageOfExcursion}%</div>
			</div>	
		</div>
	)
}