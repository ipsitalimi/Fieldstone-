import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getFormConfig } from "@/lib/forms";
import { validateRecord } from "@/lib/validation";
import { useData } from "@/lib/store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

function FieldControl({ field, value, onChange }) {
  if (field.type === "select") {
    const options = field.optionsOf ? field.optionsOf({}) : field.options || [];
    return (
      <Select value={value ? String(value) : undefined} onValueChange={onChange}>
        <SelectTrigger className="h-9 rounded-sm border-border bg-card text-[13px]">
          <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={String(option.value)}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  if (field.type === "textarea") {
    return (
      <Textarea
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={field.placeholder}
        rows={3}
        className="rounded-sm border-border bg-card text-[13px]"
      />
    );
  }

  return (
    <Input
      type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
      value={value ?? ""}
      onChange={(event) => onChange(field.type === "number" ? (event.target.value === "" ? "" : Number(event.target.value)) : event.target.value)}
      placeholder={field.placeholder}
      min={field.min}
      className="h-9 rounded-sm border-border bg-card text-[13px]"
    />
  );
}

export function RecordDialog({ open, kind, record = null, defaults, onClose, onSaved }) {
  const { data, create, update } = useData();
  const config = getFormConfig(kind, data);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open || !config) return;
    setValues(record ? { ...config.defaults, ...record } : { ...config.defaults, ...defaults });
    setErrors({});
    setPending(false);
  }, [open, kind, record?.id]);

  if (!config) return null;

  const setValue = (name, value) => {
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "propertyId" && !record) next.unitId = "";
      return next;
    });
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateRecord(kind, values);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    setPending(true);
    window.setTimeout(() => {
      if (record) update(kind, record.id, values);
      else create(kind, values);
      setPending(false);
      toast.success(record ? `${config.noun} updated` : `${config.noun} created`, {
        description: record ? "Your changes have been saved locally." : "Added to the portfolio workspace.",
      });
      onSaved?.(values);
      onClose?.();
    }, 240);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onClose?.() : null)}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-sm border-border bg-[hsl(var(--ivory))] p-0 sm:w-full sm:max-w-[680px]">
        <DialogHeader className="border-b border-border px-4 py-5 text-left sm:px-6">
          <p className="eyebrow">{record ? "Edit record" : "New record"}</p>
          <DialogTitle className="serif mt-1.5 text-[23px] font-normal leading-tight">
            {record ? `Edit ${config.noun.toLowerCase()}` : `Add ${config.noun.toLowerCase()}`}
          </DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            Records are stored in this browser. Validation applies before saving.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-4 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
            {config.fields.map((field) => {
              const options = field.optionsOf ? field.optionsOf(values) : field.options || [];
              return (
                <div key={field.name} className={cn("flex flex-col gap-1.5", field.span === 2 && "sm:col-span-2")}>
                  <Label htmlFor={`field-${field.name}`} className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                    {field.label}
                    {field.required ? <span className="ml-1 text-[#9B4A3B]">*</span> : null}
                  </Label>
                  {field.type === "select" ? (
                    <Select
                      value={values[field.name] ? String(values[field.name]) : undefined}
                      onValueChange={(next) => setValue(field.name, next)}
                    >
                      <SelectTrigger
                        id={`field-${field.name}`}
                        className={cn("h-9 rounded-sm border-border bg-card text-[13px]", errors[field.name] && "border-[#B4685A]")}
                      >
                        <SelectValue placeholder={options.length ? `Select ${field.label.toLowerCase()}` : "Nothing available"} />
                      </SelectTrigger>
                      <SelectContent>
                        {options.map((option) => (
                          <SelectItem key={option.value} value={String(option.value)}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : field.type === "textarea" ? (
                    <Textarea
                      id={`field-${field.name}`}
                      value={values[field.name] ?? ""}
                      onChange={(event) => setValue(field.name, event.target.value)}
                      placeholder={field.placeholder}
                      rows={3}
                      className={cn("rounded-sm border-border bg-card text-[13px]", errors[field.name] && "border-[#B4685A]")}
                    />
                  ) : (
                    <Input
                      id={`field-${field.name}`}
                      type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
                      value={values[field.name] ?? ""}
                      onChange={(event) =>
                        setValue(
                          field.name,
                          field.type === "number" ? (event.target.value === "" ? "" : Number(event.target.value)) : event.target.value
                        )
                      }
                      placeholder={field.placeholder}
                      min={field.min}
                      className={cn("h-9 rounded-sm border-border bg-card text-[13px]", errors[field.name] && "border-[#B4685A]")}
                    />
                  )}
                  {errors[field.name] ? <p className="text-[11px] text-[#8C4335]">{errors[field.name]}</p> : null}
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={onClose} className="h-9 rounded-sm text-[12.5px]">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="h-9 rounded-sm bg-[hsl(var(--forest))] px-4 text-[12.5px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
            >
              {pending ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : null}
              {record ? "Save changes" : `Add ${config.noun.toLowerCase()}`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default RecordDialog;