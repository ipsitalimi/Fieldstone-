import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { DoorOpen, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { FilterBar, SearchField, SelectFilter } from "@/components/shared/FilterBar";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { monthlyRentOf, occupancyOf } from "@/lib/calculations";
import { UNIT_STATUSES, UNIT_TYPES } from "@/lib/forms";
import { formatMoney } from "@/lib/currency";
import { formatDate, percent } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/units")({
  head: () => ({ meta: [{ title: "Units — FIELDSTONE" }] }),
  validateSearch: (search) => ({ focus: search.focus || undefined }),
  component: UnitsPage,
});

function UnitsPage() {
  const { data, currency, remove } = useData();
  const { focus } = Route.useSearch();

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(focus === "vacant" ? "Vacant" : "");
  const [propertyId, setPropertyId] = useState("");
  const [type, setType] = useState("");
  const [dialog, setDialog] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const rows = useMemo(
    () =>
      data.units.map((unit) => {
        const property = data.properties.find((p) => p.id === unit.propertyId);
        const tenant = data.tenants.find((t) => t.id === unit.tenantId);
        const lease = data.leases.find((l) => l.id === unit.leaseId);
        return { ...unit, propertyName: property?.name || "—", city: property?.city || "", tenantName: tenant?.name, lease };
      }),
    [data]
  );

  const filtered = rows.filter((row) => {
    const term = query.trim().toLowerCase();
    const matchesTerm = !term || `${row.unitNumber} ${row.propertyName} ${row.tenantName || ""} ${row.type}`.toLowerCase().includes(term);
    return matchesTerm && (!status || row.status === status) && (!propertyId || row.propertyId === propertyId) && (!type || row.type === type);
  });

  const occ = occupancyOf(data.units);
  const occupiedRent = monthlyRentOf(data.units, currency);

  const columns = [
    { key: "unitNumber", header: "Unit", render: (row) => <span className="font-medium">{row.unitNumber}</span> },
    {
      key: "propertyName",
      header: "Property",
      render: (row) => (
        <Link
          to="/properties/$propertyId"
          params={{ propertyId: row.propertyId }}
          onClick={(event) => event.stopPropagation()}
          className="text-[12.5px] hover:underline"
        >
          {row.propertyName}
        </Link>
      ),
    },
    { key: "type", header: "Type" },
    {
      key: "layout",
      header: "Beds / baths",
      sortable: false,
      render: (row) => (row.bedrooms ? `${row.bedrooms} / ${row.bathrooms}` : "—"),
    },
    { key: "area", header: "Area", align: "right", render: (row) => <span className="tnum">{row.area ? row.area.toLocaleString("en-US") : "—"}</span> },
    { key: "rent", header: "Monthly rent", align: "right", render: (row) => <span className="tnum">{formatMoney(row.rent, row.currency || currency)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
    { key: "tenantName", header: "Current tenant", sortable: false, render: (row) => row.tenantName || <span className="text-muted-foreground">—</span> },
    {
      key: "lease",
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
      width: 96,
      render: (row) => (
        <div className="flex justify-end gap-1" onClick={(event) => event.stopPropagation()}>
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
        title="Units"
        subtitle="Rentable inventory across every property, with tenancy and availability at a glance."
        actions={
          <Button
            onClick={() => setDialog({ create: true })}
            className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add unit
          </Button>
        }
      />

      <MetricStrip
        columns={4}
        items={[
          { label: "Rentable units", value: occ.total, note: `${data.properties.length} properties` },
          { label: "Occupied", value: occ.occupied, note: `${percent(occ.rate)} occupancy` },
          { label: "Vacant", value: occ.vacant, note: `${occ.maintenance} in maintenance` },
          {
            label: "Average rent",
            value: formatMoney(occ.occupied ? occupiedRent / occ.occupied : 0, currency, { compact: true }),
            note: "Per occupied unit, monthly",
          },
        ]}
      />

      <FilterBar>
        <SearchField value={query} onChange={setQuery} placeholder="Search unit, property or tenant" className="w-full sm:w-[280px]" />
        <SelectFilter value={propertyId} onChange={setPropertyId} placeholder="All properties" options={data.properties.map((p) => ({ value: p.id, label: p.name }))} />
        <SelectFilter value={status} onChange={setStatus} placeholder="All statuses" options={UNIT_STATUSES.map((s) => ({ value: s, label: s }))} />
        <SelectFilter value={type} onChange={setType} placeholder="All unit types" options={UNIT_TYPES.map((t) => ({ value: t, label: t }))} />
        <span className="ml-auto text-[11px] text-muted-foreground">
          {filtered.length} of {rows.length} units
        </span>
      </FilterBar>

      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <DataTable
          columns={columns}
          rows={filtered}
          pageSize={12}
          emptyTitle="No units match these filters"
          emptyDescription="Adjust the filters, or add a unit to the portfolio."
          emptyAction={
            <Button onClick={() => setDialog({ create: true })} className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))]">
              <DoorOpen className="h-3.5 w-3.5" />
              Add unit
            </Button>
          }
        />
      </div>

      <RecordDialog open={Boolean(dialog)} kind="unit" record={dialog?.record} onClose={() => setDialog(null)} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(next) => (!next ? setPendingDelete(null) : null)}
        title={`Delete unit ${pendingDelete?.unitNumber || ""}?`}
        description="This removes the unit and any leases or payments linked to it. This cannot be undone."
        onConfirm={() => {
          remove("unit", pendingDelete.id);
          toast.success("Unit deleted");
          setPendingDelete(null);
        }}
      />
    </div>
  );
}