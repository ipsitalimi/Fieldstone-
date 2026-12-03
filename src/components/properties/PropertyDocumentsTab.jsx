import { useState } from "react";
import { FileText, Plus } from "lucide-react";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { StatusPill } from "@/components/shared/StatusPill";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { formatDate } from "@/lib/format";

export function PropertyDocumentsTab({ property }) {
  const { data } = useData();
  const [open, setOpen] = useState(false);
  const documents = data.documents.filter((d) => d.propertyId === property.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-muted-foreground">{documents.length} documents held for this property</p>
        <Button
          onClick={() => setOpen(true)}
          className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add document
        </Button>
      </div>

      {documents.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border px-6 py-12 text-center">
          <FileText className="mx-auto h-5 w-5 text-muted-foreground" />
          <p className="serif mt-3 text-[18px]">No documents yet</p>
          <p className="mt-1 text-[12px] text-muted-foreground">Add leases, insurance and compliance records for this property.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-sm border border-border bg-card">
          {documents.map((document) => (
            <li key={document.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-[3px] border border-border bg-[hsl(var(--ivory))] text-muted-foreground">
                <FileText className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium">{document.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {document.category} · uploaded {formatDate(document.uploadDate)}
                  {document.expiryDate ? ` · expires ${formatDate(document.expiryDate)}` : ""}
                </p>
              </div>
              <span className="tnum text-[11px] text-muted-foreground">{document.size}</span>
              <StatusPill value={document.status} />
            </li>
          ))}
        </ul>
      )}

      <RecordDialog open={open} kind="document" defaults={{ propertyId: property.id }} onClose={() => setOpen(false)} />
    </div>
  );
}

export default PropertyDocumentsTab;