import { formatMoney } from "@/lib/currency";

export function ChartTooltip({ active, payload, label, currency = "INR", unit }) {
  if (!active || !payload || !payload.length) return null;
  const heading = payload[0]?.payload?.full || label;
  return (
    <div className="min-w-[170px] rounded-sm border border-border bg-card px-3 py-2.5 shadow-sm">
      <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{heading}</p>
      <div className="mt-2 space-y-1.5">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-5 text-[11.5px]">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="h-[6px] w-[6px] rounded-full" style={{ background: entry.color || entry.fill || entry.stroke }} />
              {entry.name}
            </span>
            <span className="tnum font-medium text-foreground">
              {unit === "percent" ? `${Math.round(entry.value)}%` : formatMoney(entry.value, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ChartTooltip;