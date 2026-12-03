import { useNavigate } from "@tanstack/react-router";
import { MONTHS_SHORT, relativeDate, toDate } from "@/lib/format";

export function UpcomingActivity({ events }) {
  const navigate = useNavigate();

  return (
    <section className="flex h-full flex-col lg:border-l lg:border-border lg:pl-6">
      <div className="flex items-baseline justify-between border-b border-border pb-3">
        <h2 className="serif text-[19px] leading-none">Upcoming activity</h2>
        <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Next 60 days</span>
      </div>
      <ul className="divide-y divide-border">
        {events.map((event) => {
          const date = toDate(event.date);
          return (
            <li key={event.id}>
              <button
                type="button"
                onClick={() => navigate({ to: event.propertyId ? "/properties/$propertyId" : "/financials", params: event.propertyId ? { propertyId: event.propertyId } : undefined })}
                className="flex w-full items-center gap-3.5 py-3 text-left transition-colors hover:bg-[hsl(var(--softgrey)/0.35)]"
              >
                <span className="w-9 shrink-0 text-center">
                  <span className="tnum block text-[15px] font-medium leading-none text-foreground">{date ? date.getDate() : "—"}</span>
                  <span className="mt-0.5 block text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                    {date ? MONTHS_SHORT[date.getMonth()] : ""}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] text-foreground">{event.title}</span>
                  <span className="block text-[11px] text-muted-foreground">
                    {event.type} · {relativeDate(event.date)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default UpcomingActivity;