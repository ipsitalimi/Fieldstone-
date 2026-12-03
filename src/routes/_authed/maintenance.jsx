import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Wrench } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { FilterBar, SearchField, SelectFilter } from "@/components/shared/FilterBar";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { MAINTENANCE_CATEGORIES, MAINTENANCE_STATUSES, PRIORITIES } from "@/lib/forms";
import { convert, formatMoney } from "@/lib/currency";
import { formatDate, monthKeyOf } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/maintenance")({
  head: () => ({ meta: [{ title: "Maintenance — FIELDSTONE" }] }),
  validateSearch: (search) => ({ focus: search.focus || undefined }),
  component: MaintenancePage,
});

function MaintenancePage() {
  const { data, currency, remove } = useData();
  const { focus } = Route.useSearch();

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState(focus === "high" ? "High" : "");
  const [category, setCategory] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [dialog, setDialog] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const rows = useMemo(
    () =>
      data.maintenance
        .map((item) => {
          const property = data.properties.find((p) => p.id === item.propertyId);
          const unit = data.units.find((u) => u.id === item.unitId);
          return { ...item, propertyName: property?.name || "—", unitNumber: unit?.unitNumber || "" };
        })
        .sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1)),
    [data]
  );

  const filtered = rows.filter((row) => {
    const term = query.trim().toLowerCase();
    const matchesTerm = !term || `${row.title} ${row.category} ${row.vendor || ""} ${row.propertyName}`.toLowerCase().includes(term);
    return (
      matchesTerm &&
      (!status || row.status === status) &&
      (!priority || row.priority === priority) &&
      (!category || row.category === category) &&
      (!propertyId || row.propertyId === propertyId)
    );
  });

  const open = rows.filter((r) => r.status === "Open").length;
  const inProgress = rows.filter((r) => r.status === "In Progress").length;
  const highPriority = rows.filter((r) => ["High", "Urgent"].includes(r.priority) && !["Completed", "Cancelled"].includes(r.status)).length;
  const completedThisMonth = rows.filter((r) => r.status === "Completed" && monthKeyOf(r.dueDate) === monthKeyOf(new Date())).length;
  const openCost = rows
    .filter((r) => !["Completed", "Cancelled"].includes(r.status))
    .reduce((sum, r) => sum + convert(r.estimatedCost || 0, r.currency, currency), 0);

  const columns = [
    {
      key: "title",
      header: "Request",
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-medium">{row.title}</p>
          <p className="truncate text-[11px] text-muted-foreground">
            {row.category} · {row.propertyName}
            {row.unitNumber ? ` · ${row.unitNumber}` : ""}
          </p>
        </div>
      ),
    },
    { key: "priority", header: "Priority", render: (row) => <StatusPill value={row.priority} /> },
    { key: "vendor", header: "Vendor", render: (row) => row.vendor || <span className="text-muted-foreground">Unassigned</span> },
    { key: "submittedDate", header: "Submitted", render: (row) => formatDate(row.submittedDate) },
    { key: "dueDate", header: "Due", render: (row) => formatDate(row.dueDate) },
    {
      key: "estimatedCost",
      header: "Est. / actual",
      align: "right",
      render: (row) => (
        <span className="tnum text-[12px]">
          {formatMoney(row.estimatedCost || 0, row.currency, { compact: true })} / {row.actualCost ? formatMoney(row.actualCost, row.currency, { compact: true }) : "—"}
        </span>
      ),
    },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
    {
      key: "actions",
      header: "",
      sortable: false,
      align: "right",
      width: 96,
      render: (row) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => setDialog({ record: data.maintenance.find((m) => m.id === row.id) })}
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
        eyebrow="Operations"
        title="Maintenance"
        subtitle="Requests, vendors and costs across the portfolio, ordered by the date they fall due."
        actions={
          <Button
            onClick={() => setDialog({ create: true })}
            className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
          >
            <Plus className="h-3.5 w-3.5" />
            New request
          </Button>
        }
      />

      <MetricStrip
        columns={5}
        items={[
          { label: "Open", value: open, note: "Awaiting assignment" },
          { label: "In progress", value: inProgress, note: "Work underway" },
          { label: "High priority", value: highPriority, note: "Needs attention", noteTone: highPriority ? "warning" : undefined },
          { label: "Completed this month", value: completedThisMonth, note: "Closed out" },
          { label: "Estimated open cost", value: formatMoney(openCost, currency, { compact: true }), note: "Across open requests" },
        ]}
      />

      <FilterBar>
        <SearchField value={query} onChange={setQuery} placeholder="Search request, vendor or property" className="w-full sm:w-[280px]" />
        <SelectFilter value={status} onChange={setStatus} placeholder="All statuses" options={MAINTENANCE_STATUSES.map((s) => ({ value: s, label: s }))} />
        <SelectFilter value={priority} onChange={setPriority} placeholder="All priorities" options={PRIORITIES.map((p) => ({ value: p, label: p }))} />
        <SelectFilter value={propertyId} onChange={setPropertyId} placeholder="All properties" options={data.properties.map((p) => ({ value: p.id, label: p.name }))} />
        <SelectFilter value={category} onChange={setCategory} placeholder="All categories" options={MAINTENANCE_CATEGORIES.map((c) => ({ value: c, label: c }))} />
        <span className="ml-auto text-[11px] text-muted-foreground">
          {filtered.length} of {rows.length} requests
        </span>
      </FilterBar>

      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <DataTable
          columns={columns}
          rows={filtered}
          pageSize={10}
          emptyTitle="No maintenance requests match"
          emptyDescription="Adjust the filters, or raise a new request."
          emptyAction={
            <Button onClick={() => setDialog({ create: true })} className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))]">
              <Wrench className="h-3.5 w-3.5" />
              New request
            </Button>
          }
        />
      </div>

      <RecordDialog open={Boolean(dialog)} kind="maintenance" record={dialog?.record} onClose={() => setDialog(null)} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(next) => (!next ? setPendingDelete(null) : null)}
        title="Delete this request?"
        description="The maintenance request will be removed from the queue. This cannot be undone."
        onConfirm={() => {
          remove("maintenance", pendingDelete.id);
          toast.success("Request deleted");
          setPendingDelete(null);
        }}
      />
    </div>
  );
}