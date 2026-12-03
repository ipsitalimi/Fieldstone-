import { useNavigate } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { formatMoney } from "@/lib/currency";
import { percent } from "@/lib/format";

export function PropertyPerformanceTable({ rows, currency }) {
  const navigate = useNavigate();

  const columns = [
    {
      key: "name",
      header: "Property",
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-medium text-foreground">{row.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">{row.type}</p>
        </div>
      ),
    },
    {
      key: "city",
      header: "Location",
      render: (row) => (
        <div>
          <p className="text-[12.5px]">{row.city}</p>
          <p className="text-[11px] text-muted-foreground">{row.region}</p>
        </div>
      ),
    },
    { key: "units", header: "Units", align: "right", render: (row) => <span className="tnum">{row.units}</span> },
    {
      key: "occupancy",
      header: "Occupancy",
      align: "right",
      sortValue: (row) => row.occupancy,
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <span className="h-[3px] w-14 overflow-hidden rounded-full bg-[hsl(var(--stone)/0.7)]">
            <span className="block h-full rounded-full bg-[hsl(var(--forest))]" style={{ width: `${Math.round(row.occupancy * 100)}%` }} />
          </span>
          <span className="tnum w-9 text-right">{percent(row.occupancy)}</span>
        </div>
      ),
    },
    {
      key: "monthlyIncome",
      header: "Monthly income",
      align: "right",
      render: (row) => <span className="tnum">{formatMoney(row.monthlyIncome, currency)}</span>,
    },
    {
      key: "outstanding",
      header: "Outstanding",
      align: "right",
      render: (row) => (
        <span className={row.outstanding > 0 ? "tnum text-[#8C4335]" : "tnum text-muted-foreground"}>
          {row.outstanding > 0 ? formatMoney(row.outstanding, currency) : "—"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: false,
      render: (row) => <StatusPill value={row.status} />,
    },
    {
      key: "open",
      header: "",
      sortable: false,
      align: "right",
      width: 36,
      render: () => <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />,
    },
  ];

  return (
    <section className="rounded-sm border border-border bg-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-5 py-4">
        <div>
          <h2 className="serif text-[19px] leading-none">Property performance</h2>
          <p className="mt-1.5 text-[11.5px] text-muted-foreground">Contracted income and collection position by asset</p>
        </div>
        <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{rows.length} assets</span>
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        pageSize={6}
        onRowClick={(row) => navigate({ to: "/properties/$propertyId", params: { propertyId: row.id } })}
      />
    </section>
  );
}

export default PropertyPerformanceTable;