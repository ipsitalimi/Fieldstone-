import { cn } from "@/lib/utils";

export function Segmented({ options, value, onChange, className, size = "sm" }) {
  return (
    <div
      role="group"
      className={cn("inline-flex items-center gap-0.5 rounded-sm border border-border bg-card p-0.5", className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "rounded-[3px] font-medium transition-colors",
              size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-[12px]",
              active ? "bg-[hsl(var(--forest))] text-[hsl(var(--ivory))]" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default Segmented;