import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { useData } from "@/lib/store";
import { formatMoney } from "@/lib/currency";
import { formatDate } from "@/lib/format";

export function PropertyMaintenanceTab({ property }) {
  const { data, currency } = useData();

  const rows = data.maintenance
    .filter((m) => m.propertyId === property.id)
    .map((item) => ({ ...item, unit: data.units.find((u) => u.id === item.unitId) }));

  const columns = [
    {
      key: "title",
      header: "Request",
      render: (row) => (
        <div>
          <p className="text-[12.5px] font-medium">{row.title}</p>
          <p className="text-[11px] text-muted-foreground">
            {row.category}
            {row.unit ? ` · ${row.unit.unitNumber}` : ""}
          </p>
        </div>
      ),
    },
    { key: "priority", header: "Priority", render: (row) => <StatusPill value={row.priority} /> },
    { key: "vendor", header: "Vendor", render: (row) => row.vendor || "—" },
    { key: "submittedDate", header: "Submitted", render: (row) => formatDate(row.submittedDate) },
    { key: "dueDate", header: "Due", render: (row) => formatDate(row.dueDate) },
    {
      key: "estimatedCost",
      header: "Est. / actual",
      align: "right",
      render: (row) => (
        <span className="tnum">
          {formatMoney(row.estimatedCost || 0, currency, { compact: true })} / {row.actualCost ? formatMoney(row.actualCost, currency, { compact: true }) : "—"}
        </span>
      ),
    },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
  ];

  return (
    <div className="overflow-hidden rounded-sm border border-border bg-card">
      <DataTable columns={columns} rows={rows} pageSize={10} emptyTitle="No maintenance requests" emptyDescription="Requests raised for this property will appear here." />
    </div>
  );
}

export default PropertyMaintenanceTab;