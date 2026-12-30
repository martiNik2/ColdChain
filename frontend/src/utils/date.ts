import { format, parseISO} from 'date-fns'
import type {
	IsoTimestampString,
	DatetimeLocalString
} from '../types/date-types'

export function datetimeLocalToIso(date: DatetimeLocalString){
	const isoDate = parseISO(date)
	return isoDate.toISOString()
}

export function isoToDisplayDatetimeLocal(date: IsoTimestampString){
	const parsedIso = parseISO(date)
	return format(parsedIso, 'PPP p')
}

export function isoToDateLocal(date: IsoTimestampString){
	const parsedIso = parseISO(date)
	return format(parsedIso, 'PP')
}

export function isoToReadingsChartDisplay(date: IsoTimestampString){
	const parsedIso = parseISO(date)
	return format(parsedIso, 'H:m')
}