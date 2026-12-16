import { create } from 'zustand'
import { ALERT_DURATION, type AlertProps } from '../components/Alert'

type ActiveAlert = { id: number } & AlertProps



type AlertState = {
	alert: ActiveAlert | null,
	setAlert: (alertProps: AlertProps) => void,
	clearAlert: () => void
}

let dismissTimer: number | undefined

export const useAlert = create<AlertState>((set)=>({
	alert: null,
	setAlert: ({title, message, variant}) => {
		if (dismissTimer)
			window.clearTimeout(dismissTimer)	

		set({alert: {
			id: Date.now(),
			title,
			message,
			variant
		}})

		window.setTimeout(() => {
			set({alert: null})
			dismissTimer = undefined
		}, ALERT_DURATION+200)
	},
	clearAlert: () => {
		if (dismissTimer){
			window.clearTimeout(dismissTimer)
			dismissTimer = undefined
		}

		set({alert: null})
	}
}))
