import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/shared/ChartTooltip";

export function CollectionRateChart({ series }) {
  return (
    <div className="h-[230px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 8, right: 10, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="collectionFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#35483A" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#35483A" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#E4DFD4" strokeDasharray="2 4" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#7C7C73" }} dy={8} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#7C7C73" }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
          <Tooltip content={<ChartTooltip unit="percent" />} cursor={{ stroke: "#A9B5A5", strokeDasharray: "3 3" }} />
          <Area type="monotone" dataKey="rate" name="Collection rate" stroke="#35483A" strokeWidth={1.5} fill="url(#collectionFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default CollectionRateChart;