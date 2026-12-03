import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Save } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/store";
import { CURRENCIES, REFERENCE_NOTE, RATES } from "@/lib/currency";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/settings")({
  head: () => ({ meta: [{ title: "Settings — FIELDSTONE" }] }),
  component: SettingsPage,
});

function Section({ title, description, children, action }) {
  return (
    <section className="border-t border-border pt-6 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="serif text-[18px]">{title}</h2>
          {description ? <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function SettingsPage() {
  const { settings, updateSettings, resetData, data } = useData();
  const [workspace, setWorkspace] = useState(settings.workspace);
  const [profile, setProfile] = useState(settings.profile);
  const [confirmReset, setConfirmReset] = useState(false);

  const notifications = settings.notifications || {};

  return (
    <div className="fs-fade space-y-8">
      <PageHeader
        eyebrow="Administration"
        title="Settings"
        subtitle="Workspace details, reporting preferences and personal settings for this prototype."
      />

      <div className="max-w-4xl space-y-8">
        <Section
          title="Workspace information"
          description="The name shown across the platform and on exported reports."
          action={
            <Button
              onClick={() => {
                updateSettings({ workspace: workspace.trim() || "Northstar Realty" });
                toast.success("Workspace updated");
              }}
              className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </Button>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Workspace name</Label>
              <Input value={workspace} onChange={(event) => setWorkspace(event.target.value)} className="h-9 rounded-sm border-border bg-card text-[13px]" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Workspace reference</Label>
              <Input value="NST-0042" readOnly className="h-9 rounded-sm border-border bg-muted/50 text-[13px] text-muted-foreground" />
            </div>
          </div>
        </Section>

        <Section
          title="Reporting currency"
          description="All dashboard and analytics figures are converted into this currency. Original amounts and currencies are always preserved on each record."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Reporting currency</Label>
              <Select value={settings.currency} onValueChange={(value) => updateSettings({ currency: value })}>
                <SelectTrigger className="h-9 rounded-sm border-border bg-card text-[13px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      {currency.code} — {currency.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Default reporting period</Label>
              <Select value={String(settings.period)} onValueChange={(value) => updateSettings({ period: Number(value) })}>
                <SelectTrigger className="h-9 rounded-sm border-border bg-card text-[13px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">Last 3 months</SelectItem>
                  <SelectItem value="6">Last 6 months</SelectItem>
                  <SelectItem value="12">Last 12 months</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-4 rounded-sm border border-border bg-card p-4">
            <p className="eyebrow">Illustrative reference rates</p>
            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-[12px] sm:grid-cols-5">
              {CURRENCIES.map((currency) => (
                <div key={currency.code} className="flex items-baseline justify-between gap-2">
                  <span className="text-muted-foreground">{currency.code}</span>
                  <span className="tnum">{RATES[currency.code]}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">{REFERENCE_NOTE}</p>
          </div>
        </Section>

        <Section title="Notification preferences" description="Choose which portfolio alerts appear in the top navigation.">
          <div className="divide-y divide-border rounded-sm border border-border bg-card">
            {[
              { key: "overdueRent", label: "Overdue rent", detail: "Alert when invoices pass their due date" },
              { key: "leaseExpiry", label: "Lease expiries", detail: "Alert when a lease ends within 60 days" },
              { key: "maintenance", label: "Maintenance", detail: "Alert on high-priority and open requests" },
              { key: "weeklyDigest", label: "Weekly digest", detail: "A weekly portfolio summary (simulated)" },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 px-4 py-3">
                <div>
                  <p className="text-[12.5px] font-medium">{item.label}</p>
                  <p className="text-[11px] text-muted-foreground">{item.detail}</p>
                </div>
                <Switch
                  checked={Boolean(notifications[item.key])}
                  onCheckedChange={(checked) => updateSettings({ notifications: { ...notifications, [item.key]: checked } })}
                />
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="User profile"
          description="Your details as they appear in the workspace."
          action={
            <Button
              onClick={() => {
                updateSettings({ profile });
                toast.success("Profile updated");
              }}
              className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </Button>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Full name</Label>
              <Input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} className="h-9 rounded-sm border-border bg-card text-[13px]" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Role</Label>
              <Input value={profile.role} onChange={(event) => setProfile({ ...profile, role: event.target.value })} className="h-9 rounded-sm border-border bg-card text-[13px]" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Email</Label>
              <Input value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} className="h-9 rounded-sm border-border bg-card text-[13px]" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Phone</Label>
              <Input value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} className="h-9 rounded-sm border-border bg-card text-[13px]" />
            </div>
          </div>
        </Section>

        <Section
          title="Application"
          description="This prototype stores everything in your browser. Restoring the demo data replaces your local changes with the seeded portfolio."
        >
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-border bg-card p-4">
            <div className="text-[12px] text-muted-foreground">
              {data.properties.length} properties · {data.units.length} units · {data.tenants.length} tenants · {data.payments.length} payments
            </div>
            <Button
              variant="outline"
              onClick={() => setConfirmReset(true)}
              className="h-8 rounded-sm border-border bg-card px-3 text-[12px] text-[#8C4335] hover:bg-[#F3E4DF] hover:text-[#7C3A2B]"
            >
              Restore demo data
            </Button>
          </div>
        </Section>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Restore the demo dataset?"
        description="Every change you have made in this browser will be replaced with the original seeded portfolio."
        confirmLabel="Restore data"
        onConfirm={() => {
          resetData();
          setConfirmReset(false);
          toast.success("Demo data restored");
        }}
      />
    </div>
  );
}