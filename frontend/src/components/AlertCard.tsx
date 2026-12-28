import type { Alert } from "@/types/domain-types";



interface AlertCardProps {
	alert: Alert
}

export default function AlertCard({alert} : AlertCardProps){
	return (
		<div className="flex flex-col items-center border-2 border-primary/40 rounded-2xl py-4 px-2 gap-2 bg-primary-tint w-full md:max-w-3xl">
			<div className="text-2xl font-medium">
				{alert.title}
			</div>
			<div className="text-lg text-center">
				{alert.body}
			</div>
		</div>
	)
}