import { useState } from "react";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { formatMoney } from "@/lib/currency";
import { formatDate } from "@/lib/format";

export function PropertyUnitsTab({ property }) {
  const { data, currency } = useData();
  const [dialog, setDialog] = useState(null);

  const rows = data.units
    .filter((u) => u.propertyId === property.id)
    .map((unit) => ({
      ...unit,
      tenant: data.tenants.find((t) => t.id === unit.tenantId),
      lease: data.leases.find((l) => l.id === unit.leaseId),
    }));

  const columns = [
    { key: "unitNumber", header: "Unit", render: (row) => <span className="font-medium">{row.unitNumber}</span> },
    { key: "type", header: "Type" },
    {
      key: "layout",
      header: "Beds / baths",
      sortable: false,
      render: (row) => (row.bedrooms ? `${row.bedrooms} / ${row.bathrooms}` : "—"),
    },
    { key: "area", header: "Area", align: "right", render: (row) => <span className="tnum">{row.area ? `${row.area.toLocaleString("en-US")} sq ft` : "—"}</span> },
    { key: "rent", header: "Rent", align: "right", render: (row) => <span className="tnum">{formatMoney(row.rent, row.currency || currency)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
    { key: "tenant", header: "Current tenant", sortable: false, render: (row) => row.tenant?.name || <span className="text-muted-foreground">—</span> },
    {
      key: "leaseEnd",
      header: "Lease ends",
      sortable: false,
      render: (row) => (row.lease ? formatDate(row.lease.endDate) : <span className="text-muted-foreground">—</span>),
    },
    {
      key: "availableDate",
      header: "Available",
      sortable: false,
      render: (row) => (row.status === "Occupied" ? <span className="text-muted-foreground">—</span> : formatDate(row.availableDate)),
    },
    {
      key: "actions",
      header: "",
      sortable: false,
      align: "right",
      render: (row) => (
        <button
          type="button"
          onClick={() => setDialog({ record: row })}
          className="rounded-[3px] px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          Edit
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-muted-foreground">
          {rows.length} units · {rows.filter((r) => r.status === "Occupied").length} occupied
        </p>
        <Button
          onClick={() => setDialog({ create: true })}
          className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add unit
        </Button>
      </div>
      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <DataTable columns={columns} rows={rows} pageSize={10} emptyTitle="No units recorded" emptyDescription="Add the first unit for this property." />
      </div>
      <RecordDialog
        open={Boolean(dialog)}
        kind="unit"
        record={dialog?.record}
        defaults={{ propertyId: property.id }}
        onClose={() => setDialog(null)}
      />
    </div>
  );
}

export default PropertyUnitsTab;