import { useEffect, useState } from "react"
import { twMerge } from "tailwind-merge"

const VariantClassNames : Record<MessageVariant, string> = {
	success: 'border-green-600',
	info: 'border-blue-500',
	error: 'border-excursion'
}

export const ALERT_DURATION = 4000

type MessageVariant = 'info' | 'error' | 'success'

export interface AlertProps {
	variant: MessageVariant
	title: string
	message: string
}

export default function Alert({ variant = 'success', title, message } :AlertProps){
	const borderClass = VariantClassNames[variant]
	const [animationClass, setAnimationClass] = useState('animate-alert-in')

	useEffect(()=>{
		const outTimer = window.setTimeout(()=>{
			setAnimationClass('animate-alert-out')
		}, ALERT_DURATION)

		return () => window.clearTimeout(outTimer)
	}, [])

	return (
		<div className=
			{twMerge(
				"fixed top-50 left-1/2 -translate-x-1/2 flex flex-col gap-4 w-3/5 md:max-w-xl max-h-[30dvh] bg-slate-100 items-center border-t-20 rounded-2xl text-black p-4 shadow-lg z-50",
				borderClass,
				animationClass
			)}>
			<span className="text-xl">{title}</span>
			<span className="text-center">{message}</span>
		</div>
	)
}