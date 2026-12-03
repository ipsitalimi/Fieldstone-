import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/shared/ChartTooltip";

export function OutstandingChart({ data, currency }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }} barSize={12}>
          <CartesianGrid horizontal={false} stroke="#E4DFD4" strokeDasharray="2 4" />
          <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#7C7C73" }} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
          <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={132} tick={{ fontSize: 10, fill: "#5F6058" }} />
          <Tooltip content={<ChartTooltip currency={currency} />} cursor={{ fill: "#F1EFE9" }} />
          <Bar dataKey="outstanding" name="Outstanding" radius={[0, 1, 1, 0]}>
            {data.map((entry, index) => (
              <Cell key={entry.id} fill={index === 0 ? "#8C4335" : "#A9B5A5"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default OutstandingChart;