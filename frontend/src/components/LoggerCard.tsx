import type { Logger } from "../types/domain-types";
import Button from "./Button";
import { isCalibrationExpired } from "../utils/calibration-date";
import { useProfileInfo } from "../hooks/useProfileInfo";
import { hasPermission } from "../types/auth-types";

interface LoggerCardProps {
	logger: Logger
	setId: (id: string) => void
	openDialog: (b: boolean) => void	
}

export default function LoggerCard({ logger, openDialog, setId }: LoggerCardProps) {
	const {mainRole} = useProfileInfo()
	const canRecalibrate = hasPermission( { role:mainRole }, "update:loggers")

	return (
		<dl className="border-2 border-primary/40 rounded-2xl p-4 bg-primary-tint space-y-2 divide-y divide-slate-200/70 md:w-full md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-3 md:space-y-0 md:divide-y-0">
			<div className="flex flex-row items-baseline justify-between text-lg gap-4 py-2 first:pt-0 last:pb-0 md:col-span-2">
				<dt className="text-sm text-slate-700 shrink-0">
					Logger Id
				</dt>
				<dd className="font-semibold text-sm text-slate-900 text-right">
					{logger.id.slice(0, 6) + "..."}
				</dd>
			</div>
			<div className="flex flex-row items-baseline justify-between text-lg gap-4 py-2 first:pt-0 last:pb-0 md:col-span-2">
				<dt className="text-sm text-slate-700 shrink-0">
					Calibration date
				</dt>
				<dd className="font-semibold text-sm text-slate-900 text-right">
					{logger.calibration_date}
				</dd>
			</div>
			<div className="flex flex-row items-baseline justify-between text-lg gap-4 py-2 first:pt-0 last:pb-0 md:col-span-2">
				<dt className="text-sm text-slate-700 shrink-0">
					Expired
				</dt>
				<dd className="font-semibold text-sm text-slate-900 text-right">
					{isCalibrationExpired(logger.calibration_date) ? 'Yes' : 'No'}
				</dd>
			</div>
			<div className="flex flex-row items-baseline justify-between text-lg gap-4 py-2 first:pt-0 last:pb-0 md:col-span-2">
				<dt className="text-sm text-slate-700 shrink-0">
					Active on another shipment
				</dt>
				<dd className="font-semibold text-sm text-slate-900 text-right">
					{logger.active_on_shipment ? 'Yes' : 'No'}
				</dd>
			</div>
			<div className="flex flex-row justify-center md:col-span-2">
				{canRecalibrate && <Button key={logger.id} OnClick={() => {
					setId(logger.id)
					openDialog(true)
				}}>
					Recalibrate
				</Button>}
			</div>
		</dl>
	)
}