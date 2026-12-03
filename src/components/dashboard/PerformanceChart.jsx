import { Area, Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/shared/ChartTooltip";
import { formatMoney } from "@/lib/currency";

export function PerformanceChart({ series, currency }) {
  return (
    <div className="h-[268px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={series} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#263B32" stopOpacity={0.16} />
              <stop offset="100%" stopColor="#263B32" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#E4DFD4" strokeDasharray="2 4" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 10, fill: "#7C7C73" }}
            dy={8}
            interval="preserveStartEnd"
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 10, fill: "#7C7C73" }}
            width={64}
            tickFormatter={(value) => formatMoney(value, currency, { compact: true })}
          />
          <Tooltip content={<ChartTooltip currency={currency} />} cursor={{ stroke: "#A9B5A5", strokeDasharray: "3 3" }} />
          <Bar dataKey="expenses" name="Operating expenses" fill="#C9C3B4" barSize={series.length > 8 ? 10 : 16} radius={[1, 1, 0, 0]} />
          <Area
            type="monotone"
            dataKey="income"
            name="Rental income"
            stroke="#263B32"
            strokeWidth={1.6}
            fill="url(#incomeFill)"
            activeDot={{ r: 3, strokeWidth: 0, fill: "#263B32" }}
          />
          <Line
            type="monotone"
            dataKey="noi"
            name="Net operating income"
            stroke="#35483A"
            strokeWidth={1.1}
            strokeDasharray="4 3"
            dot={false}
            activeDot={{ r: 2.5, strokeWidth: 0, fill: "#35483A" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export default PerformanceChart;