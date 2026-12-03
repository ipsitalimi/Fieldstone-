import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store";
import { ACCESS_LEVELS } from "@/lib/forms";
import { initials } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/team")({
  head: () => ({ meta: [{ title: "Team — FIELDSTONE" }] }),
  component: TeamPage,
});

const ACCESS_COPY = {
  Administrator: "Full access, including workspace settings and team management.",
  Manager: "Manage properties, leases, finance and reporting.",
  Editor: "Create and edit operational records.",
  Viewer: "Read-only access to reporting.",
};

function TeamPage() {
  const { data, remove } = useData();
  const [dialog, setDialog] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const rows = data.team;

  const columns = [
    {
      key: "name",
      header: "Member",
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[hsl(var(--sage)/0.3)] text-[10px] font-semibold text-[hsl(var(--forest))]">
            {initials(row.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium">{row.name}</p>
            <p className="truncate text-[11px] text-muted-foreground">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: "role", header: "Role" },
    { key: "phone", header: "Phone", render: (row) => <span className="tnum text-[12px] text-muted-foreground">{row.phone || "—"}</span> },
    {
      key: "accessLevel",
      header: "Access level",
      render: (row) => (
        <div className="flex items-center gap-2">
          <StatusPill value={row.accessLevel} tone={row.accessLevel === "Administrator" ? "positive" : "info"} />
        </div>
      ),
    },
    {
      key: "notes",
      header: "Scope",
      sortable: false,
      render: (row) => <span className="text-[11.5px] text-muted-foreground">{ACCESS_COPY[row.accessLevel] || row.notes || "—"}</span>,
    },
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
            Remove
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="fs-fade space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Team"
        subtitle="Who has access to the workspace, and what they can do. This prototype simulates team management locally."
        actions={
          <Button
            onClick={() => setDialog({ create: true })}
            className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
          >
            <Plus className="h-3.5 w-3.5" />
            Invite member
          </Button>
        }
      />

      <MetricStrip
        columns={4}
        items={[
          { label: "Team members", value: rows.length, note: "With workspace access" },
          { label: "Administrators", value: rows.filter((r) => r.accessLevel === "Administrator").length, note: "Full permissions" },
          { label: "Managers", value: rows.filter((r) => r.accessLevel === "Manager").length, note: "Operational permissions" },
          { label: "Read-only", value: rows.filter((r) => r.accessLevel === "Viewer").length, note: "Reporting access" },
        ]}
      />

      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <DataTable columns={columns} rows={rows} pageSize={10} emptyTitle="No team members" emptyDescription="Invite a colleague to collaborate on the portfolio." />
      </div>

      <div className="flex items-start gap-3 rounded-sm border border-border bg-card p-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--forest))]" />
        <div>
          <p className="text-[12.5px] font-medium">Access levels in this workspace</p>
          <ul className="mt-2 space-y-1 text-[11.5px] text-muted-foreground">
            {ACCESS_LEVELS.map((level) => (
              <li key={level}>
                <span className="font-medium text-foreground">{level}</span> — {ACCESS_COPY[level]}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <RecordDialog open={Boolean(dialog)} kind="team" record={dialog?.record} onClose={() => setDialog(null)} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(next) => (!next ? setPendingDelete(null) : null)}
        title={`Remove ${pendingDelete?.name || "member"}?`}
        description="They will lose access to this workspace. This is simulated in the prototype."
        confirmLabel="Remove"
        onConfirm={() => {
          remove("team", pendingDelete.id);
          toast.success("Team member removed");
          setPendingDelete(null);
        }}
      />
    </div>
  );
}