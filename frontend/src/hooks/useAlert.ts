import { create } from 'zustand'
import type { AlertProps } from '../components/Alert'

type ActiveAlert = { id: number } & AlertProps

const ALERT_DURATION = 4000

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
