import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, Upload } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { FilterBar, SearchField, SelectFilter } from "@/components/shared/FilterBar";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { UploadDialog } from "@/components/documents/UploadDialog";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { DOCUMENT_CATEGORIES, DOCUMENT_STATUSES } from "@/lib/forms";
import { formatDate } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/documents")({
  head: () => ({ meta: [{ title: "Documents — FIELDSTONE" }] }),
  component: DocumentsPage,
});

function DocumentsPage() {
  const { data, remove } = useData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const rows = data.documents
    .map((document) => ({
      ...document,
      propertyName: data.properties.find((p) => p.id === document.propertyId)?.name || "—",
    }))
    .sort((a, b) => (a.uploadDate < b.uploadDate ? 1 : -1));

  const filtered = rows.filter((row) => {
    const term = query.trim().toLowerCase();
    const matchesTerm = !term || `${row.name} ${row.category} ${row.propertyName}`.toLowerCase().includes(term);
    return matchesTerm && (!category || row.category === category) && (!status || row.status === status) && (!propertyId || row.propertyId === propertyId);
  });

  const columns = [
    {
      key: "name",
      header: "Document",
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border border-border bg-[hsl(var(--ivory))] text-muted-foreground">
            <FileText className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium">{row.name}</p>
            <p className="text-[11px] text-muted-foreground">
              {row.fileType} · {row.size}
            </p>
          </div>
        </div>
      ),
    },
    { key: "category", header: "Category" },
    { key: "propertyName", header: "Property" },
    { key: "uploadDate", header: "Uploaded", render: (row) => formatDate(row.uploadDate) },
    { key: "expiryDate", header: "Expires", render: (row) => (row.expiryDate ? formatDate(row.expiryDate) : <span className="text-muted-foreground">—</span>) },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
    {
      key: "actions",
      header: "",
      sortable: false,
      align: "right",
      width: 80,
      render: (row) => (
        <button
          type="button"
          onClick={() => setPendingDelete(row)}
          className="rounded-[3px] px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-[#F3E4DF] hover:text-[#7C3A2B]"
        >
          Delete
        </button>
      ),
    },
  ];

  return (
    <div className="fs-fade space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Documents"
        subtitle="Leases, insurance, compliance and inspection records held against each property."
        actions={
          <Button
            onClick={() => setUploadOpen(true)}
            className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload document
          </Button>
        }
      />

      <MetricStrip
        columns={4}
        items={[
          { label: "Documents", value: rows.length, note: "Across the portfolio" },
          { label: "Valid", value: rows.filter((r) => r.status === "Valid").length, note: "No action needed" },
          { label: "Expiring soon", value: rows.filter((r) => r.status === "Expiring").length, note: "Within 30 days", noteTone: "warning" },
          { label: "Expired", value: rows.filter((r) => r.status === "Expired").length, note: "Needs replacement" },
        ]}
      />

      <FilterBar>
        <SearchField value={query} onChange={setQuery} placeholder="Search document or property" className="w-full sm:w-[280px]" />
        <SelectFilter value={category} onChange={setCategory} placeholder="All categories" options={DOCUMENT_CATEGORIES.map((c) => ({ value: c, label: c }))} />
        <SelectFilter value={status} onChange={setStatus} placeholder="All statuses" options={DOCUMENT_STATUSES.map((s) => ({ value: s, label: s }))} />
        <SelectFilter value={propertyId} onChange={setPropertyId} placeholder="All properties" options={data.properties.map((p) => ({ value: p.id, label: p.name }))} />
        <span className="ml-auto text-[11px] text-muted-foreground">
          {filtered.length} of {rows.length} documents
        </span>
      </FilterBar>

      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <DataTable
          columns={columns}
          rows={filtered}
          pageSize={10}
          emptyTitle="No documents match these filters"
          emptyDescription="Adjust the filters, or record a new document."
          emptyAction={
            <Button onClick={() => setUploadOpen(true)} className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))]">
              <Upload className="h-3.5 w-3.5" />
              Upload document
            </Button>
          }
        />
      </div>

      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(next) => (!next ? setPendingDelete(null) : null)}
        title="Delete this document?"
        description="The document record will be removed from the library. This cannot be undone."
        onConfirm={() => {
          remove("document", pendingDelete.id);
          toast.success("Document deleted");
          setPendingDelete(null);
        }}
      />
    </div>
  );
}