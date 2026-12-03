import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Building2, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusPill } from "@/components/shared/StatusPill";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { PropertyPlate } from "@/components/properties/PropertyPlate";
import { PropertyOverviewTab } from "@/components/properties/PropertyOverviewTab";
import { PropertyUnitsTab } from "@/components/properties/PropertyUnitsTab";
import { PropertyTenantsTab } from "@/components/properties/PropertyTenantsTab";
import { PropertyFinancialsTab } from "@/components/properties/PropertyFinancialsTab";
import { PropertyMaintenanceTab } from "@/components/properties/PropertyMaintenanceTab";
import { PropertyDocumentsTab } from "@/components/properties/PropertyDocumentsTab";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { occupancyOf, outstandingOf, monthlyRentOf } from "@/lib/calculations";
import { formatMoney } from "@/lib/currency";
import { formatDate, percent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/properties/$propertyId")({
  head: () => ({ meta: [{ title: "Property — FIELDSTONE" }] }),
  component: PropertyDetailPage,
});

function PropertyDetailPage() {
  const { propertyId } = Route.useParams();
  const { data, currency, remove } = useData();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const property = data.properties.find((p) => p.id === propertyId);
  const units = useMemo(() => data.units.filter((u) => u.propertyId === propertyId), [data.units, propertyId]);
  const index = data.properties.findIndex((p) => p.id === propertyId);

  if (!property) {
    return (
      <EmptyState
        icon={Building2}
        title="Property not found"
        description="This asset may have been removed from the workspace."
        action={
          <Button asChild className="h-8 rounded-sm bg-[hsl(var(--forest))] text-[12px] text-[hsl(var(--ivory))]">
            <Link to="/properties">Back to properties</Link>
          </Button>
        }
      />
    );
  }

  const occ = occupancyOf(units);
  const payments = data.payments.filter((p) => p.propertyId === propertyId);
  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "units", label: "Units", count: units.length },
    { key: "tenants", label: "Tenants", count: data.tenants.filter((t) => t.propertyId === propertyId).length },
    { key: "financials", label: "Financials" },
    { key: "maintenance", label: "Maintenance", count: data.maintenance.filter((m) => m.propertyId === propertyId).length },
    { key: "documents", label: "Documents", count: data.documents.filter((d) => d.propertyId === propertyId).length },
  ];

  return (
    <div className="fs-fade space-y-6">
      <Link to="/properties" className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" />
        All properties
      </Link>

      <PageHeader
        eyebrow={`${property.type} · ${property.city}`}
        title={property.name}
        subtitle={`${property.address}, ${property.city}, ${property.region}`}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setEditing(true)}
              className="h-8 gap-1.5 rounded-sm border-border bg-card px-3 text-[12px]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              variant="outline"
              onClick={() => setDeleting(true)}
              className="h-8 gap-1.5 rounded-sm border-border bg-card px-3 text-[12px] text-[#8C4335] hover:bg-[#F3E4DF] hover:text-[#7C3A2B]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </>
        }
        meta={
          <>
            <StatusPill value={property.status} />
            <span>Acquired {formatDate(property.acquired)}</span>
            <span className="text-[hsl(var(--stone))]">·</span>
            <span className="tnum">
              {occ.total} units · {percent(occ.rate)} occupied
            </span>
            <span className="text-[hsl(var(--stone))]">·</span>
            <span className="tnum">{formatMoney(monthlyRentOf(units, currency), currency)} monthly</span>
            <span className="text-[hsl(var(--stone))">·</span>
            <span className="tnum">{formatMoney(outstandingOf(payments, currency), currency)} outstanding</span>
          </>
        }
      />

      <div className="overflow-hidden rounded-sm border border-border">
        <PropertyPlate seed={index} className="h-[142px]" />
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-border">
        {tabs.map((item) => (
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
            {item.count !== undefined ? <span className="tnum ml-1.5 text-[10.5px] text-muted-foreground">{item.count}</span> : null}
          </button>
        ))}
      </div>

      <div>
        {tab === "overview" ? <PropertyOverviewTab property={property} /> : null}
        {tab === "units" ? <PropertyUnitsTab property={property} /> : null}
        {tab === "tenants" ? <PropertyTenantsTab property={property} /> : null}
        {tab === "financials" ? <PropertyFinancialsTab property={property} /> : null}
        {tab === "maintenance" ? <PropertyMaintenanceTab property={property} /> : null}
        {tab === "documents" ? <PropertyDocumentsTab property={property} /> : null}
      </div>

      <RecordDialog open={editing} kind="property" record={property} onClose={() => setEditing(false)} />

      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete ${property.name}?`}
        description="This removes the property along with its units, leases, payments, expenses, documents and maintenance records. Existing tenants are marked as past. This cannot be undone."
        onConfirm={() => {
          remove("property", property.id);
          toast.success("Property deleted");
          navigate({ to: "/properties" });
        }}
      />
    </div>
  );
}