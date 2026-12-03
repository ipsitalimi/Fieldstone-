import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Mail, Pencil, Phone, Trash2, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusPill } from "@/components/shared/StatusPill";
import { DataTable } from "@/components/shared/DataTable";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { convert, formatMoney } from "@/lib/currency";
import { formatDate, initials, monthKeyOf } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/tenants/$tenantId")({
  head: () => ({ meta: [{ title: "Tenant — FIELDSTONE" }] }),
  component: TenantDetailPage,
});

function TenantDetailPage() {
  const { tenantId } = Route.useParams();
  const { data, currency, remove } = useData();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const tenant = data.tenants.find((t) => t.id === tenantId);

  if (!tenant) {
    return (
      <EmptyState
        icon={Users}
        title="Tenant not found"
        description="This tenant may have been removed from the workspace."
        action={
          <Button asChild className="h-8 rounded-sm bg-[hsl(var(--forest))] text-[12px] text-[hsl(var(--ivory))]">
            <Link to="/tenants">Back to tenants</Link>
          </Button>
        }
      />
    );
  }

  const property = data.properties.find((p) => p.id === tenant.propertyId);
  const unit = data.units.find((u) => u.id === tenant.unitId);
  const lease = data.leases.find((l) => l.id === tenant.leaseId);
  const payments = data.payments.filter((p) => p.tenantId === tenant.id).sort((a, b) => (a.dueDate < b.dueDate ? 1 : -1));
  const outstanding = payments.reduce((sum, p) => sum + convert(Math.max(0, p.amount - p.amountPaid), p.currency, currency), 0);
  const maintenance = data.maintenance.filter((m) => m.unitId === tenant.unitId);
  const history = data.leases.filter((l) => l.tenantId === tenant.id && l.status === "Expired");

  const paymentColumns = [
    { key: "dueDate", header: "Due", render: (row) => formatDate(row.dueDate) },
    { key: "period", header: "Period", render: (row) => monthKeyOf(row.dueDate) },
    { key: "amount", header: "Amount", align: "right", render: (row) => <span className="tnum">{formatMoney(row.amount, row.currency)}</span> },
    { key: "amountPaid", header: "Received", align: "right", render: (row) => <span className="tnum">{formatMoney(row.amountPaid || 0, row.currency)}</span> },
    { key: "method", header: "Method", render: (row) => row.method || "—" },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
  ];

  return (
    <div className="fs-fade space-y-6">
      <Link to="/tenants" className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" />
        All tenants
      </Link>

      <PageHeader
        eyebrow={`Tenant · ${tenant.status === "Active" ? "Current tenancy" : "Past tenancy"}`}
        title={tenant.name}
        subtitle={`${property?.name || "—"}${unit ? ` · ${unit.unitNumber}` : ""}`}
        actions={
          <>
            <Button variant="outline" onClick={() => setEditing(true)} className="h-8 gap-1.5 rounded-sm border-border bg-card px-3 text-[12px]">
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
            <StatusPill value={tenant.status} />
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3 w-3" />
              {tenant.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3 w-3" />
              {tenant.phone}
            </span>
            <span className="text-[hsl(var(--stone))]">·</span>
            <span>Since {formatDate(tenant.moveInDate)}</span>
          </>
        }
      />

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section>
            <h2 className="serif text-[18px]">Current lease</h2>
            {lease ? (
              <dl className="mt-3 grid gap-x-8 gap-y-4 rounded-sm border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Term</dt>
                  <dd className="mt-1.5 text-[13px]">
                    {formatDate(lease.startDate)} – {formatDate(lease.endDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Monthly rent</dt>
                  <dd className="tnum mt-1.5 text-[13px]">{formatMoney(lease.rent, lease.currency)}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Deposit</dt>
                  <dd className="tnum mt-1.5 text-[13px]">{formatMoney(lease.deposit, lease.currency)}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Status</dt>
                  <dd className="mt-1.5">
                    <StatusPill value={lease.status} />
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-[12.5px] text-muted-foreground">No lease recorded for this tenant.</p>
            )}
          </section>

          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="serif text-[18px]">Payment history</h2>
              <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{payments.length} records</span>
            </div>
            <div className="mt-3 overflow-hidden rounded-sm border border-border bg-card">
              <DataTable columns={paymentColumns} rows={payments} pageSize={8} emptyTitle="No payments recorded" />
            </div>
          </section>

          <section>
            <h2 className="serif text-[18px]">Maintenance requests</h2>
            {maintenance.length === 0 ? (
              <p className="mt-2 text-[12.5px] text-muted-foreground">No maintenance requests raised at this unit.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border rounded-sm border border-border bg-card">
                {maintenance.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-medium">{item.title}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {item.category} · submitted {formatDate(item.submittedDate)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusPill value={item.priority} />
                      <span className="text-[11px] text-muted-foreground">{item.status}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="serif text-[18px]">Previous tenancy history</h2>
            {history.length === 0 ? (
              <p className="mt-2 text-[12.5px] text-muted-foreground">This is the tenant's first tenancy with Northstar Realty.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border rounded-sm border border-border bg-card">
                {history.map((item) => {
                  const pastUnit = data.units.find((u) => u.id === item.unitId);
                  return (
                    <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div>
                        <p className="text-[12.5px]">{pastUnit?.unitNumber || "Unit"}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatDate(item.startDate)} – {formatDate(item.endDate)}
                        </p>
                      </div>
                      <span className="tnum text-[12px] text-muted-foreground">{formatMoney(item.rent, item.currency)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4 lg:border-l lg:border-border lg:pl-8">
          <div className="rounded-sm border border-border bg-card p-5">
            <p className="eyebrow">Outstanding balance</p>
            <p className="tnum mt-2 text-[26px] font-semibold leading-none">{formatMoney(outstanding, currency)}</p>
            <p className="mt-2 text-[11.5px] text-muted-foreground">
              {payments.filter((p) => p.status !== "Paid").length} unpaid invoices on record
            </p>
            <dl className="mt-5 space-y-3 border-t border-border pt-4 text-[12px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Property</dt>
                <dd className="text-right">{property?.name || "—"}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Unit</dt>
                <dd>{unit?.unitNumber || "—"}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Unit rent</dt>
                <dd className="tnum">{unit ? formatMoney(unit.rent, unit.currency) : "—"}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Move-in</dt>
                <dd>{formatDate(tenant.moveInDate)}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[hsl(var(--sage)/0.35)] text-[13px] font-semibold text-[hsl(var(--forest))]">
              {initials(tenant.name)}
            </span>
            <div>
              <p className="text-[12.5px] font-medium">{tenant.name}</p>
              <p className="text-[11px] text-muted-foreground">{tenant.email}</p>
            </div>
          </div>

          {tenant.notes ? (
            <div className="mt-6 border-t border-border pt-4">
              <p className="eyebrow">Notes</p>
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{tenant.notes}</p>
            </div>
          ) : null}
        </aside>
      </div>

      <RecordDialog open={editing} kind="tenant" record={tenant} onClose={() => setEditing(false)} />

      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete ${tenant.name}?`}
        description="This removes the tenant along with their leases and payment history. The unit becomes vacant. This cannot be undone."
        onConfirm={() => {
          remove("tenant", tenant.id);
          toast.success("Tenant deleted");
          navigate({ to: "/tenants" });
        }}
      />
    </div>
  );
}