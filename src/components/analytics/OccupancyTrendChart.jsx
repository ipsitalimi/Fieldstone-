import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/shared/ChartTooltip";

export function OccupancyTrendChart({ series }) {
  return (
    <div className="h-[230px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={series} margin={{ top: 8, right: 10, left: -14, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#E4DFD4" strokeDasharray="2 4" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#7C7C73" }} dy={8} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#7C7C73" }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
          <Tooltip content={<ChartTooltip unit="percent" />} cursor={{ stroke: "#A9B5A5", strokeDasharray: "3 3" }} />
          <Line type="monotone" dataKey="rate" name="Occupancy" stroke="#263B32" strokeWidth={1.6} dot={{ r: 2, fill: "#263B32", strokeWidth: 0 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default OccupancyTrendChart;