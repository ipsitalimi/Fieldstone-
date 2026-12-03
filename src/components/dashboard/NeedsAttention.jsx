import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

export function NeedsAttention({ items }) {
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="flex h-full flex-col lg:border-l lg:border-border lg:pl-6">
      <div className="flex items-baseline justify-between border-b border-border pb-3">
        <h2 className="serif text-[19px] leading-none">Needs attention</h2>
        <span className="tnum text-[11px] text-muted-foreground">{total} items</span>
      </div>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              to={item.href}
              search={item.search}
              className="group flex items-center gap-3.5 py-3.5 transition-colors hover:bg-[hsl(var(--softgrey)/0.35)]"
            >
              <span className="tnum w-6 text-[17px] font-medium leading-none text-foreground">{item.count}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12.5px] font-medium text-foreground">{item.label}</span>
                <span className="block text-[11px] text-muted-foreground">{item.detail}</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default NeedsAttention;