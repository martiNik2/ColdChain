import type { CalendarDateString } from "@/types/date-types";
import { differenceInCalendarDays, parseISO, startOfDay } from "date-fns";


export function isCalibrationExpired(date: CalendarDateString){
	const calibrationDate = startOfDay(parseISO(date))
	const now = startOfDay(new Date())
	return differenceInCalendarDays(now, calibrationDate) >= 365
}