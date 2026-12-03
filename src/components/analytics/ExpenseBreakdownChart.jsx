import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/shared/ChartTooltip";

export function ExpenseBreakdownChart({ data, currency }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }} barSize={12}>
          <CartesianGrid horizontal={false} stroke="#E4DFD4" strokeDasharray="2 4" />
          <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#7C7C73" }} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
          <YAxis type="category" dataKey="category" tickLine={false} axisLine={false} width={132} tick={{ fontSize: 10, fill: "#5F6058" }} />
          <Tooltip content={<ChartTooltip currency={currency} />} cursor={{ fill: "#F1EFE9" }} />
          <Bar dataKey="amount" name="Expenses" fill="#D8D2C7" radius={[0, 1, 1, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ExpenseBreakdownChart;