import { cn } from "@/lib/utils";

const COLUMNS = {
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

export function MetricStrip({ items, columns = 6, className }) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 overflow-hidden rounded-sm border-l border-t border-border bg-card sm:grid-cols-3",
        COLUMNS[columns] || COLUMNS[6],
        className
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="border-b border-r border-border px-4 py-4 sm:px-5 sm:py-5">
          <p className="eyebrow leading-none">{item.label}</p>
          <p className="mt-2.5 tnum text-[19px] font-semibold leading-none tracking-[-0.02em] text-foreground sm:mt-3 sm:text-[22px]">{item.value}</p>
          {item.note ? (
            <p
              className={cn(
                "mt-2 text-[11px] leading-tight",
                item.noteTone === "warning" ? "text-[#8A6A2F]" : "text-muted-foreground"
              )}
            >
              {item.note}
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export default MetricStrip;