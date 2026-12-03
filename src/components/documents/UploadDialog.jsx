import { useEffect, useState } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/store";
import { DOCUMENT_CATEGORIES } from "@/lib/forms";
import { daysFromToday, todayISO } from "@/lib/format";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function UploadDialog({ open, onOpenChange }) {
  const { data, create } = useData();
  const [file, setFile] = useState(null);
  const [category, setCategory] = useState("Lease Agreement");
  const [propertyId, setPropertyId] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setCategory("Lease Agreement");
    setPropertyId(data.properties[0]?.id || "");
    setExpiryDate("");
    setErrors({});
    setPending(false);
  }, [open]);

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!file) nextErrors.file = "Choose a file to record";
    if (!propertyId) nextErrors.property = "Select the related property";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const remaining = expiryDate ? daysFromToday(expiryDate) : null;
    const status = remaining === null ? "Valid" : remaining < 0 ? "Expired" : remaining <= 30 ? "Expiring" : "Valid";
    const extension = (file.name.split(".").pop() || "pdf").toUpperCase();

    setPending(true);
    window.setTimeout(() => {
      create("document", {
        name: file.name.replace(/\.[^.]+$/, ""),
        category,
        propertyId,
        uploadDate: todayISO(),
        expiryDate: expiryDate || null,
        status,
        size: `${Math.max(0.1, file.size / (1024 * 1024)).toFixed(1)} MB`,
        fileType: extension,
      });
      setPending(false);
      toast.success("Document recorded", {
        description: "Metadata is stored in this browser — no file leaves the prototype.",
      });
      onOpenChange(false);
    }, 320);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-sm border-border bg-[hsl(var(--ivory))] p-0 sm:w-full sm:max-w-[560px]">
        <DialogHeader className="border-b border-border px-4 py-5 text-left sm:px-6">
          <p className="eyebrow">Document library</p>
          <DialogTitle className="serif mt-1.5 text-[23px] font-normal leading-tight">Upload a document</DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            This prototype records document metadata only. No file is uploaded to a server.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4 px-4 py-5 sm:px-6">
          <label
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border border-dashed px-4 py-7 text-center transition-colors",
              errors.file ? "border-[#B4685A] bg-[#F7ECE8]" : "border-[hsl(var(--stone))] bg-card hover:border-[hsl(var(--sage))]"
            )}
          >
            <FileUp className="h-5 w-5 text-muted-foreground" />
            <span className="text-[12.5px] font-medium">{file ? file.name : "Choose a file"}</span>
            <span className="text-[11px] text-muted-foreground">PDF, DOCX, XLSX or images · up to 10 MB</span>
            <input type="file" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} />
          </label>
          {errors.file ? <p className="text-[11px] text-[#8C4335]">{errors.file}</p> : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="h-9 rounded-sm border-border bg-card text-[13px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DOCUMENT_CATEGORIES.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Related property</Label>
              <Select value={propertyId} onValueChange={setPropertyId}>
                <SelectTrigger className={cn("h-9 rounded-sm border-border bg-card text-[13px]", errors.property && "border-[#B4685A]")}>
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent>
                  {data.properties.map((property) => (
                    <SelectItem key={property.id} value={property.id}>
                      {property.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.property ? <p className="text-[11px] text-[#8C4335]">{errors.property}</p> : null}
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Expiry date (optional)</Label>
              <Input type="date" value={expiryDate} onChange={(event) => setExpiryDate(event.target.value)} className="h-9 rounded-sm border-border bg-card text-[13px]" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="h-9 rounded-sm text-[12.5px]">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="h-9 rounded-sm bg-[hsl(var(--forest))] px-4 text-[12.5px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
            >
              {pending ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : null}
              Add document
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default UploadDialog;