import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useData } from "@/lib/store";
import { occupancyOf, outstandingOf } from "@/lib/calculations";
import { formatMoney } from "@/lib/currency";
import { formatDate, percent } from "@/lib/format";
import { StatusPill } from "@/components/shared/StatusPill";

function Fact({ label, value, note }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
      <dd className="mt-1.5 text-[13.5px] text-foreground">{value}</dd>
      {note ? <dd className="mt-0.5 text-[11px] text-muted-foreground">{note}</dd> : null}
    </div>
  );
}

export function PropertyOverviewTab({ property }) {
  const { data, currency } = useData();
  const units = data.units.filter((u) => u.propertyId === property.id);
  const occ = occupancyOf(units);
  const payments = data.payments.filter((p) => p.propertyId === property.id);
  const openMaintenance = data.maintenance.filter(
    (m) => m.propertyId === property.id && ["Open", "In Progress", "Pending"].includes(m.status)
  );
  const tenancies = data.leases
    .filter((l) => l.propertyId === property.id && l.status !== "Expired")
    .map((lease) => ({
      ...lease,
      tenant: data.tenants.find((t) => t.id === lease.tenantId),
      unit: data.units.find((u) => u.id === lease.unitId),
    }))
    .slice(0, 4);

  return (
    <div className="space-y-8">
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label="Address" value={property.address} note={`${property.city}, ${property.region}`} />
        <Fact label="Asset type" value={property.type} note={property.status} />
        <Fact label="Acquired" value={formatDate(property.acquired)} note={`Held in ${property.currency}`} />
        <Fact label="Rentable units" value={`${occ.total} units`} note={`${occ.occupied} occupied · ${occ.vacant} vacant`} />
        <Fact label="Occupancy" value={percent(occ.rate)} note={`${occ.vacant} vacant · ${occ.maintenance} in maintenance`} />
        <Fact
          label="Outstanding rent"
          value={formatMoney(outstandingOf(payments, currency), currency)}
          note={`${payments.filter((p) => p.status !== "Paid").length} unpaid invoices`}
        />
        <Fact
          label="Open maintenance"
          value={`${openMaintenance.length} ${openMaintenance.length === 1 ? "request" : "requests"}`}
          note={`${openMaintenance.filter((m) => ["High", "Urgent"].includes(m.priority)).length} high priority`}
        />
        <Fact label="Local currency" value={property.currency} note="Transactions recorded in this currency" />
      </dl>

      {property.notes ? (
        <div className="border-t border-border pt-5">
          <p className="eyebrow">Notes</p>
          <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-muted-foreground">{property.notes}</p>
        </div>
      ) : null}

      <div className="grid gap-8 border-t border-border pt-6 lg:grid-cols-2">
        <div>
          <div className="flex items-baseline justify-between">
            <h3 className="serif text-[17px]">Current tenancies</h3>
            <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{tenancies.length} shown</span>
          </div>
          <ul className="mt-3 divide-y divide-border">
            {tenancies.length === 0 ? (
              <li className="py-4 text-[12px] text-muted-foreground">No active tenancies at this property.</li>
            ) : (
              tenancies.map((lease) => (
                <li key={lease.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium">{lease.tenant?.name || "Tenant"}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {lease.unit?.unitNumber} · until {formatDate(lease.endDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="tnum text-[12.5px]">{formatMoney(lease.rent, lease.currency)}</p>
                    <StatusPill value={lease.status} className="mt-1" />
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <h3 className="serif text-[17px]">Maintenance queue</h3>
            <Link to="/maintenance" className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">
              All requests <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-border">
            {openMaintenance.length === 0 ? (
              <li className="py-4 text-[12px] text-muted-foreground">No open maintenance requests.</li>
            ) : (
              openMaintenance.slice(0, 4).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium">{item.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.category} · due {formatDate(item.dueDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusPill value={item.priority} />
                    <span className="text-[10.5px] text-muted-foreground">{item.status}</span>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default PropertyOverviewTab;