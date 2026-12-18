import { isCalibrationExpired } from "@/utils/calibration-date";
import { addDays } from "date-fns";
import { describe, expect, it } from "vitest";


describe('detect if a calibration date is expired or not', ()=>{
	it('detects an expired logger calibration date', () => {
		const result = isCalibrationExpired('2013-09-30')
		expect(result).toBe(true)
	}),

	it('detects a valid logger calibrated 5 months ago', () => {
		const validDate = addDays(new Date(Date.now()), -150)
		const result = isCalibrationExpired(validDate.toISOString())
		expect(result).toBe(false)
	}),

	it('detects an invalid logger calibrated exactly 365 days ago', () => {
		const validDate = addDays(new Date(Date.now()), -365)
		const result = isCalibrationExpired(validDate.toISOString())
		expect(result).toBe(true)
	})
})