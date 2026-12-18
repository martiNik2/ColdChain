import { datetimeLocalToIso, isoToDateLocal, isoToDisplayDatetimeLocal } from "@/utils/date";
import { describe, expect, it } from "vitest";


describe('date utilities test',() => {
	it('convert a local datetime format to ISO format', ()=>{
		const result = datetimeLocalToIso('2002-03-12T06:32')
		expect(result).toBe('2002-03-12T06:32:00.000Z')
	}),
	
	it('converts iso datetime to readable local datetime', () => {
		const result = isoToDisplayDatetimeLocal('2024-12-22T19:48:45.685Z')
		expect(result).toBe('December 22nd, 2024 7:48 PM')
	}),

	it('converts iso readable date local', () => {
		const result = isoToDateLocal('2024-12-22T19:48:45.685Z')
		expect(result).toBe('Dec 22, 2024')
	})
})

