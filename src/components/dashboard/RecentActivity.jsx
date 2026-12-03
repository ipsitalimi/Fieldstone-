import { Banknote, Building2, FileSignature, Wrench } from "lucide-react";
import { formatMoney } from "@/lib/currency";
import { formatShortDate, relativeDate } from "@/lib/format";

const ICONS = {
  Payment: Banknote,
  Tenancy: FileSignature,
  Maintenance: Wrench,
  Portfolio: Building2,
};

export function RecentActivity({ items, currency }) {
  return (
    <section>
      <div className="flex items-baseline justify-between border-b border-border pb-3">
        <h2 className="serif text-[19px] leading-none">Recent activity</h2>
        <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Latest across the portfolio</span>
      </div>
      <ul className="divide-y divide-border">
        {items.map((item) => {
          const Icon = ICONS[item.kind] || Building2;
          return (
            <li key={item.id} className="flex items-start gap-3.5 py-3.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] leading-snug text-foreground">{item.title}</p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.detail}</p>
              </div>
              <div className="shrink-0 text-right">
                {item.amount ? (
                  <p className="tnum text-[12.5px] font-medium text-foreground">{formatMoney(item.amount, currency)}</p>
                ) : null}
                <p className="text-[10.5px] text-muted-foreground">
                  {formatShortDate(item.date)} · {relativeDate(item.date)}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default RecentActivity;