import type { Reading } from "@/types/domain-types";
import { isoToReadingsChartDisplay } from "@/utils/date";
import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, Tooltip, XAxis, YAxis } from "recharts";


interface ReadingsChartProps {
	readings: Reading[]
}

export default function ReadingsChart({ readings } : ReadingsChartProps){
	const displayReadings = useMemo(() => {
		return readings.map((reading) => {
			const parsed = Date.parse(reading.time)
			return {
				...reading,
				time: Number.isNaN(parsed)
					? reading.time
					: isoToReadingsChartDisplay(reading.time),
			}
		})
	}, [readings])

	return (
		<LineChart
			className="w-full aspect-[1.618] max-w-5xl md:max-h-120 mx-auto"
			responsive
			data={displayReadings}
		>
			<CartesianGrid strokeDasharray="5 5"/>
			<XAxis
				dataKey="time"
				minTickGap={28}
				interval="preserveStartEnd"
				tick={{fontSize:12}}
			/>
			<YAxis
				unit=" °C"
				dataKey="temperature"
				tick={{fontSize:12}}
				width={42}
			/>
			<Tooltip />
			<ReferenceLine
				y={2}
				stroke="#dc2626"
				strokeDasharray="5 5"
				label={{ value: "2°C min", position: "insideTopRight", fill: "#dc2626", fontSize: 12 }}
			/>
			<ReferenceLine
				y={8}
				stroke="#dc2626"
				strokeDasharray="5 5"
				label={{ value: "8°C max", position: "insideBottomRight", fill: "#dc2626", fontSize: 12 }}
			/>
			<Line
				dataKey="temperature"
				dot={{r:2.5}}
				activeDot={{r:5.0}}
			/>
		</LineChart>
	)
}