import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Building2, LayoutGrid, List, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { FilterBar, SearchField, SelectFilter } from "@/components/shared/FilterBar";
import { Segmented } from "@/components/shared/Segmented";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PropertyPlate } from "@/components/properties/PropertyPlate";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { propertyRows } from "@/lib/calculations";
import { PROPERTY_STATUSES, PROPERTY_TYPES } from "@/lib/forms";
import { formatMoney } from "@/lib/currency";
import { percent } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/properties/")({
  head: () => ({ meta: [{ title: "Properties — FIELDSTONE" }] }),
  validateSearch: (search) => ({ city: search.city || undefined }),
  component: PropertiesPage,
});

function PropertiesPage() {
  const { data, currency, remove } = useData();
  const navigate = useNavigate();
  const { city } = Route.useSearch();

  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [cityFilter, setCityFilter] = useState(city || "");
  const [view, setView] = useState("list");
  const [dialog, setDialog] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const rows = useMemo(() => propertyRows(data, currency), [data, currency]);
  const cities = useMemo(() => Array.from(new Set(data.properties.map((p) => p.city))).sort(), [data.properties]);

  const filtered = rows.filter((row) => {
    const term = query.trim().toLowerCase();
    const matchesTerm = !term || `${row.name} ${row.city} ${row.address} ${row.type}`.toLowerCase().includes(term);
    return matchesTerm && (!type || row.type === type) && (!status || row.status === status) && (!cityFilter || row.city === cityFilter);
  });

  const columns = [
    {
      key: "name",
      header: "Property",
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-medium">{row.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">{row.address}</p>
        </div>
      ),
    },
    { key: "type", header: "Type" },
    { key: "city", header: "Location", render: (row) => `${row.city}` },
    { key: "units", header: "Units", align: "right" },
    { key: "occupancy", header: "Occupancy", align: "right", sortValue: (r) => r.occupancy, render: (row) => <span className="tnum">{percent(row.occupancy)}</span> },
    {
      key: "monthlyIncome",
      header: "Monthly income",
      align: "right",
      render: (row) => <span className="tnum">{formatMoney(row.monthlyIncome, currency)}</span>,
    },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
    {
      key: "actions",
      header: "",
      sortable: false,
      align: "right",
      width: 90,
      render: (row) => (
        <div className="flex items-center justify-end gap-1" onClick={(event) => event.stopPropagation()}>
          <button
            type="button"
            onClick={() => setDialog({ kind: "property", record: data.properties.find((p) => p.id === row.id) })}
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
        title="Properties"
        subtitle="Every asset in the portfolio, with occupancy, contracted income and collection position."
        actions={
          <>
            <Segmented
              options={[
                { value: "list", label: "List" },
                { value: "grid", label: "Grid" },
              ]}
              value={view}
              onChange={setView}
            />
            <Button
              onClick={() => setDialog({ kind: "property" })}
              className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add property
            </Button>
          </>
        }
      />

      <FilterBar>
        <SearchField value={query} onChange={setQuery} placeholder="Search by name, address or city" className="w-full sm:w-[280px]" />
        <SelectFilter value={type} onChange={setType} placeholder="All types" options={PROPERTY_TYPES.map((t) => ({ value: t, label: t }))} />
        <SelectFilter value={status} onChange={setStatus} placeholder="All statuses" options={PROPERTY_STATUSES.map((s) => ({ value: s, label: s }))} />
        <SelectFilter value={cityFilter} onChange={setCityFilter} placeholder="All cities" options={cities.map((c) => ({ value: c, label: c }))} />
        <span className="ml-auto text-[11px] text-muted-foreground">
          {filtered.length} of {rows.length} properties
        </span>
      </FilterBar>

      {view === "list" ? (
        <div className="overflow-hidden rounded-sm border border-border bg-card">
          <DataTable
            columns={columns}
            rows={filtered}
            pageSize={9}
            onRowClick={(row) => navigate({ to: "/properties/$propertyId", params: { propertyId: row.id } })}
            emptyTitle="No properties match these filters"
            emptyDescription="Adjust the search or filters, or add a new property to the portfolio."
            emptyAction={
              <Button onClick={() => setDialog({ kind: "property" })} className="h-8 rounded-sm bg-[hsl(var(--forest))] text-[12px] text-[hsl(var(--ivory))]">
                Add property
              </Button>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border px-6 py-16 text-center">
          <Building2 className="mx-auto h-5 w-5 text-muted-foreground" />
          <p className="serif mt-3 text-[19px]">No properties match these filters</p>
          <p className="mt-1 text-[12px] text-muted-foreground">Adjust the search or filters to see assets.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((row, index) => (
            <article
              key={row.id}
              onClick={() => navigate({ to: "/properties/$propertyId", params: { propertyId: row.id } })}
              className="group cursor-pointer overflow-hidden rounded-sm border border-border bg-card transition-colors hover:border-[hsl(var(--sage))]"
            >
              <PropertyPlate seed={index} className="h-[126px]" />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="serif truncate text-[17px] leading-tight">{row.name}</h3>
                    <p className="mt-1 truncate text-[11px] text-muted-foreground">
                      {row.type} · {row.city}
                    </p>
                  </div>
                  <StatusPill value={row.status} />
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3">
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">Units</dt>
                    <dd className="tnum mt-1 text-[13px] font-medium">{row.units}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">Occupancy</dt>
                    <dd className="tnum mt-1 text-[13px] font-medium">{percent(row.occupancy)}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">Income</dt>
                    <dd className="tnum mt-1 text-[13px] font-medium">{formatMoney(row.monthlyIncome, currency, { compact: true })}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      )}

      <RecordDialog
        open={Boolean(dialog)}
        kind={dialog?.kind}
        record={dialog?.record}
        onClose={() => setDialog(null)}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(next) => (!next ? setPendingDelete(null) : null)}
        title={`Delete ${pendingDelete?.name || "property"}?`}
        description={`This removes the property along with its units, leases, payments, expenses, documents and maintenance records. Existing tenants are marked as past. This cannot be undone.`}
        onConfirm={() => {
          remove("property", pendingDelete.id);
          toast.success("Property deleted");
          setPendingDelete(null);
        }}
      />
    </div>
  );
}