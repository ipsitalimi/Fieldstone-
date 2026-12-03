import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { FilterBar, SearchField, SelectFilter } from "@/components/shared/FilterBar";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { convert, formatMoney } from "@/lib/currency";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/tenants/")({
  head: () => ({ meta: [{ title: "Tenants — FIELDSTONE" }] }),
  component: TenantsPage,
});

function TenantsPage() {
  const { data, currency, remove } = useData();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [dialog, setDialog] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const rows = useMemo(
    () =>
      data.tenants.map((tenant) => {
        const property = data.properties.find((p) => p.id === tenant.propertyId);
        const unit = data.units.find((u) => u.id === tenant.unitId);
        const lease = data.leases.find((l) => l.id === tenant.leaseId);
        const balance = data.payments
          .filter((p) => p.tenantId === tenant.id)
          .reduce((sum, p) => sum + convert(Math.max(0, p.amount - p.amountPaid), p.currency, currency), 0);
        return {
          ...tenant,
          propertyName: property?.name || "—",
          unitNumber: unit?.unitNumber || "—",
          leaseStatus: lease?.status || "—",
          balance,
        };
      }),
    [data, currency]
  );

  const filtered = rows.filter((row) => {
    const term = query.trim().toLowerCase();
    const matchesTerm = !term || `${row.name} ${row.email} ${row.phone}`.toLowerCase().includes(term);
    return matchesTerm && (!status || row.status === status) && (!propertyId || row.propertyId === propertyId);
  });

  const active = rows.filter((r) => r.status === "Active");
  const totalOutstanding = rows.reduce((sum, r) => sum + r.balance, 0);

  const columns = [
    {
      key: "name",
      header: "Tenant",
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-medium">{row.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">{row.email}</p>
        </div>
      ),
    },
    { key: "phone", header: "Phone", render: (row) => <span className="tnum text-[12px] text-muted-foreground">{row.phone}</span> },
    { key: "propertyName", header: "Property" },
    { key: "unitNumber", header: "Unit" },
    { key: "leaseStatus", header: "Lease status", render: (row) => <StatusPill value={row.leaseStatus} /> },
    {
      key: "balance",
      header: "Outstanding",
      align: "right",
      render: (row) =>
        row.balance > 0 ? <span className="tnum text-[#8C4335]">{formatMoney(row.balance, currency)}</span> : <span className="tnum text-muted-foreground">—</span>,
    },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
    {
      key: "actions",
      header: "",
      sortable: false,
      align: "right",
      width: 96,
      render: (row) => (
        <div className="flex justify-end gap-1" onClick={(event) => event.stopPropagation()}>
          <button
            type="button"
            onClick={() => setDialog({ record: data.tenants.find((t) => t.id === row.id) })}
            className="rounded-[3px] px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setPendingDelete(row)}
            className="rounded-[3px] px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-[#F3E4DF] hover:text-[#7C3A2B]"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="fs-fade space-y-6">
      <PageHeader
        eyebrow="Portfolio"
        title="Tenants"
        subtitle="Everyone renting across the portfolio, with their current lease and outstanding balance."
        actions={
          <Button
            onClick={() => setDialog({ create: true })}
            className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add tenant
          </Button>
        }
      />

      <MetricStrip
        columns={4}
        items={[
          { label: "Tenants on record", value: rows.length, note: `${rows.filter((r) => r.status === "Past").length} past tenancies` },
          { label: "Active tenancies", value: active.length, note: "Current leases" },
          { label: "Outstanding balance", value: formatMoney(totalOutstanding, currency, { compact: true }), note: "Across all tenants", noteTone: "warning" },
          {
            label: "Average rent",
            value: formatMoney(
              active.length
                ? data.leases
                    .filter((l) => l.status !== "Expired")
                    .reduce((sum, l) => sum + convert(l.rent, l.currency, currency), 0) /
                    data.leases.filter((l) => l.status !== "Expired").length
                : 0,
              currency,
              { compact: true }
            ),
            note: "Across current leases",
          },
        ]}
      />

      <FilterBar>
        <SearchField value={query} onChange={setQuery} placeholder="Search name, email or phone" className="w-full sm:w-[280px]" />
        <SelectFilter value={propertyId} onChange={setPropertyId} placeholder="All properties" options={data.properties.map((p) => ({ value: p.id, label: p.name }))} />
        <SelectFilter value={status} onChange={setStatus} placeholder="All tenants" options={[{ value: "Active", label: "Active" }, { value: "Past", label: "Past" }]} />
        <span className="ml-auto text-[11px] text-muted-foreground">
          {filtered.length} of {rows.length} tenants
        </span>
      </FilterBar>

      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <DataTable
          columns={columns}
          rows={filtered}
          pageSize={10}
          onRowClick={(row) => navigate({ to: "/tenants/$tenantId", params: { tenantId: row.id } })}
          emptyTitle="No tenants match these filters"
          emptyDescription="Adjust the filters, or add a tenant to the workspace."
          emptyAction={
            <Button onClick={() => setDialog({ create: true })} className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))]">
              <Users className="h-3.5 w-3.5" />
              Add tenant
            </Button>
          }
        />
      </div>

      <RecordDialog open={Boolean(dialog)} kind="tenant" record={dialog?.record} onClose={() => setDialog(null)} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(next) => (!next ? setPendingDelete(null) : null)}
        title={`Delete ${pendingDelete?.name || "tenant"}?`}
        description="This removes the tenant along with their leases and payment history. The unit becomes vacant. This cannot be undone."
        onConfirm={() => {
          remove("tenant", pendingDelete.id);
          toast.success("Tenant deleted");
          setPendingDelete(null);
        }}
      />
    </div>
  );
}