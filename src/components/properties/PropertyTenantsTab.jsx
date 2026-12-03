import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { useData } from "@/lib/store";
import { formatMoney } from "@/lib/currency";
import { formatDate } from "@/lib/format";

export function PropertyTenantsTab({ property }) {
  const { data, currency } = useData();

  const rows = data.tenants
    .filter((t) => t.propertyId === property.id)
    .map((tenant) => {
      const lease = data.leases.find((l) => l.id === tenant.leaseId);
      const unit = data.units.find((u) => u.id === tenant.unitId);
      const balance = data.payments
        .filter((p) => p.tenantId === tenant.id && p.status !== "Paid")
        .reduce((sum, p) => sum + Math.max(0, p.amount - p.amountPaid), 0);
      return { ...tenant, lease, unit, balance };
    });

  const columns = [
    { key: "name", header: "Tenant", render: (row) => <span className="font-medium">{row.name}</span> },
    { key: "email", header: "Contact", render: (row) => <span className="text-[12px] text-muted-foreground">{row.email}</span> },
    { key: "unit", header: "Unit", sortable: false, render: (row) => row.unit?.unitNumber || "—" },
    { key: "lease", header: "Lease", sortable: false, render: (row) => (row.lease ? `${formatDate(row.lease.startDate)} – ${formatDate(row.lease.endDate)}` : "—") },
    {
      key: "balance",
      header: "Outstanding",
      align: "right",
      render: (row) => (row.balance > 0 ? <span className="tnum text-[#8C4335]">{formatMoney(row.balance, currency)}</span> : <span className="tnum text-muted-foreground">—</span>),
    },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
  ];

  return (
    <div className="overflow-hidden rounded-sm border border-border bg-card">
      <DataTable columns={columns} rows={rows} pageSize={10} emptyTitle="No tenants at this property" emptyDescription="Tenants appear here once a lease is recorded." />
    </div>
  );
}

export default PropertyTenantsTab;