import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, RefreshCw } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { FilterBar, SearchField, SelectFilter } from "@/components/shared/FilterBar";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { formatMoney } from "@/lib/currency";
import { formatDate, percent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/leases")({
  head: () => ({ meta: [{ title: "Leases — FIELDSTONE" }] }),
  validateSearch: (search) => ({ focus: search.focus || undefined }),
  component: LeasesPage,
});

function addMonthsTo(dateStr, months) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const next = new Date(y, m - 1 + months, d);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
}

const TABS = [
  { key: "all", label: "All leases" },
  { key: "Active", label: "Active" },
  { key: "Expiring", label: "Expiring" },
  { key: "Pending Renewal", label: "Renewals" },
  { key: "Expired", label: "Expired" },
];

function LeasesPage() {
  const { data, currency, remove } = useData();
  const { focus } = Route.useSearch();

  const [tab, setTab] = useState(focus === "expiring" ? "Expiring" : "all");
  const [query, setQuery] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [dialog, setDialog] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const rows = useMemo(
    () =>
      data.leases.map((lease) => {
        const tenant = data.tenants.find((t) => t.id === lease.tenantId);
        const property = data.properties.find((p) => p.id === lease.propertyId);
        const unit = data.units.find((u) => u.id === lease.unitId);
        return {
          ...lease,
          tenantName: tenant?.name || "—",
          propertyName: property?.name || "—",
          unitNumber: unit?.unitNumber || "—",
        };
      }),
    [data]
  );

  const counts = {
    all: rows.length,
    Active: rows.filter((r) => r.status === "Active").length,
    Expiring: rows.filter((r) => r.status === "Expiring").length,
    "Pending Renewal": rows.filter((r) => r.status === "Pending Renewal").length,
    Expired: rows.filter((r) => r.status === "Expired").length,
  };

  const filtered = rows.filter((row) => {
    const term = query.trim().toLowerCase();
    const matchesTerm = !term || `${row.tenantName} ${row.propertyName} ${row.unitNumber}`.toLowerCase().includes(term);
    const matchesTab = tab === "all" || row.status === tab;
    return matchesTerm && matchesTab && (!propertyId || row.propertyId === propertyId);
  });

  const current = rows.filter((r) => r.status !== "Expired");
  const monthlyRent = current.reduce((sum, r) => sum + r.rent, 0);
  const deposits = current.reduce((sum, r) => sum + (r.deposit || 0), 0);

  const columns = [
    {
      key: "tenantName",
      header: "Tenant",
      render: (row) => (
        <Link
          to="/tenants/$tenantId"
          params={{ tenantId: row.tenantId }}
          onClick={(event) => event.stopPropagation()}
          className="text-[12.5px] font-medium hover:underline"
        >
          {row.tenantName}
        </Link>
      ),
    },
    {
      key: "propertyName",
      header: "Property / unit",
      render: (row) => (
        <div>
          <p className="text-[12.5px]">{row.propertyName}</p>
          <p className="text-[11px] text-muted-foreground">{row.unitNumber}</p>
        </div>
      ),
    },
    {
      key: "startDate",
      header: "Term",
      sortValue: (row) => row.startDate,
      render: (row) => (
        <span className="text-[12px] text-muted-foreground">
          {formatDate(row.startDate)} – {formatDate(row.endDate)}
        </span>
      ),
    },
    { key: "rent", header: "Monthly rent", align: "right", render: (row) => <span className="tnum">{formatMoney(row.rent, row.currency || currency)}</span> },
    { key: "deposit", header: "Deposit", align: "right", render: (row) => <span className="tnum">{formatMoney(row.deposit || 0, row.currency || currency)}</span> },
    { key: "frequency", header: "Frequency" },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
    {
      key: "actions",
      header: "",
      sortable: false,
      align: "right",
      width: 160,
      render: (row) => (
        <div className="flex justify-end gap-1">
          {row.status !== "Expired" ? (
            <button
              type="button"
              onClick={() => setDialog({ record: { ...row, endDate: addMonthsTo(row.endDate, 12), rent: Math.round(row.rent * 1.05), status: "Active" }, renewing: true })}
              className="rounded-[3px] px-2 py-1 text-[11px] text-[hsl(var(--forest))] transition-colors hover:bg-[hsl(var(--sage)/0.25)]"
            >
              Renew
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setDialog({ record: row })}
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
        title="Leases"
        subtitle="Terms, renewals and expiries across every tenancy in the portfolio."
        actions={
          <Button
            onClick={() => setDialog({ create: true })}
            className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
          >
            <Plus className="h-3.5 w-3.5" />
            New lease
          </Button>
        }
      />

      <MetricStrip
        columns={4}
        items={[
          { label: "Current leases", value: current.length, note: `${counts.Expired} expired on record` },
          { label: "Expiring in 60 days", value: counts.Expiring, note: "Renewal conversations due", noteTone: counts.Expiring ? "warning" : undefined },
          { label: "Contracted rent", value: formatMoney(monthlyRent, currency, { compact: true }), note: "Across current leases" },
          { label: "Deposits held", value: formatMoney(deposits, currency, { compact: true }), note: `${percent(current.length ? counts.Active / current.length : 0)} of leases active` },
        ]}
      />

      <div className="flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[12.5px] transition-colors",
              tab === item.key
                ? "border-[hsl(var(--forest))] font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
            <span className="tnum ml-1.5 text-[10.5px] text-muted-foreground">{counts[item.key]}</span>
          </button>
        ))}
      </div>

      <FilterBar>
        <SearchField value={query} onChange={setQuery} placeholder="Search tenant, property or unit" className="w-full sm:w-[280px]" />
        <SelectFilter value={propertyId} onChange={setPropertyId} placeholder="All properties" options={data.properties.map((p) => ({ value: p.id, label: p.name }))} />
        <span className="ml-auto text-[11px] text-muted-foreground">
          {filtered.length} of {rows.length} leases
        </span>
      </FilterBar>

      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <DataTable
          columns={columns}
          rows={filtered}
          pageSize={10}
          emptyTitle="No leases in this view"
          emptyDescription="Change the tab or filters, or record a new lease."
          emptyAction={
            <Button onClick={() => setDialog({ create: true })} className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))]">
              <RefreshCw className="h-3.5 w-3.5" />
              New lease
            </Button>
          }
        />
      </div>

      <RecordDialog
        open={Boolean(dialog)}
        kind="lease"
        record={dialog?.record}
        onClose={() => setDialog(null)}
        onSaved={() => {
          if (dialog?.renewing) toast.success("Lease renewed", { description: "Term extended by 12 months with a 5% rent review." });
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(next) => (!next ? setPendingDelete(null) : null)}
        title="Delete this lease?"
        description="The lease and its payment records will be removed. This cannot be undone."
        onConfirm={() => {
          remove("lease", pendingDelete.id);
          toast.success("Lease deleted");
          setPendingDelete(null);
        }}
      />
    </div>
  );
}