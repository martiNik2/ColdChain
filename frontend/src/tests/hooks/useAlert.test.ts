import { useAlert } from "@/hooks/useAlert";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const initialState = useAlert.getState()

describe('useAlert', ()=>{
	beforeEach(()=>{
		useAlert.setState(initialState, true)
		vi.useFakeTimers()
	})

	afterEach(()=>{
		vi.useRealTimers()
	})

	it('shows and clears an alert', () => {
		useAlert.getState().setAlert({
			message:'shipment created successfully',
			title:'success!',
			variant: 'success'
		})

		expect(useAlert.getState().alert).toMatchObject({
			message:'shipment created successfully',
			title:'success!',
			variant: 'success'
		})

		useAlert.getState().clearAlert()
		expect(useAlert.getState().alert).toBeNull()
	})

	it('checks the functionality of the alert timer',() =>{
		useAlert.getState().setAlert({
			message:'shipment created successfully',
			title:'success!',
			variant: 'success'
		})

		expect(useAlert.getState().alert).not.toBeNull()

		vi.advanceTimersByTime(2000)
		expect(useAlert.getState().alert).not.toBeNull()

		vi.advanceTimersByTime(3000)
		expect(useAlert.getState().alert).toBeNull()
	})
})