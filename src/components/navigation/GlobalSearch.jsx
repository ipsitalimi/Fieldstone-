import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Building2, FileText, FolderOpen, Search, Users, Wrench } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useData } from "@/lib/store";
import { formatMoney } from "@/lib/currency";

const QUICK = [
  { label: "Portfolio overview", href: "/", hint: "Dashboard" },
  { label: "Properties", href: "/properties", hint: "Portfolio" },
  { label: "Tenants", href: "/tenants", hint: "Portfolio" },
  { label: "Financials", href: "/financials", hint: "Operations" },
  { label: "Maintenance", href: "/maintenance", hint: "Operations" },
];

export function GlobalSearch({ open, onOpenChange }) {
  const { data, currency } = useData();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const groups = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    const propertyName = (id) => data.properties.find((p) => p.id === id)?.name || "";

    const properties = data.properties
      .filter((p) => `${p.name} ${p.city} ${p.type}`.toLowerCase().includes(term))
      .slice(0, 4)
      .map((p) => ({ id: p.id, title: p.name, sub: `${p.city} · ${p.type}`, href: "/properties/$propertyId", params: { propertyId: p.id }, icon: Building2 }));

    const tenants = data.tenants
      .filter((t) => `${t.name} ${t.email}`.toLowerCase().includes(term))
      .slice(0, 4)
      .map((t) => ({ id: t.id, title: t.name, sub: `${t.email} · ${t.status}`, href: "/tenants/$tenantId", params: { tenantId: t.id }, icon: Users }));

    const leases = data.leases
      .filter((l) => {
        const tenant = data.tenants.find((t) => t.id === l.tenantId)?.name || "";
        return `${tenant} ${propertyName(l.propertyId)}`.toLowerCase().includes(term);
      })
      .slice(0, 3)
      .map((l) => ({
        id: l.id,
        title: `${data.tenants.find((t) => t.id === l.tenantId)?.name || "Tenant"} — ${propertyName(l.propertyId)}`,
        sub: `Lease · ${formatMoney(l.rent, l.currency)} monthly`,
        href: "/leases",
        icon: FileText,
      }));

    const maintenance = data.maintenance
      .filter((m) => `${m.title} ${m.category} ${propertyName(m.propertyId)}`.toLowerCase().includes(term))
      .slice(0, 3)
      .map((m) => ({ id: m.id, title: m.title, sub: `${propertyName(m.propertyId)} · ${m.status}`, href: "/maintenance", icon: Wrench }));

    const documents = data.documents
      .filter((d) => `${d.name} ${d.category}`.toLowerCase().includes(term))
      .slice(0, 2)
      .map((d) => ({ id: d.id, title: d.name, sub: `${d.category} · ${d.status}`, href: "/documents", icon: FolderOpen }));

    return [
      { label: "Properties", items: properties },
      { label: "Tenants", items: tenants },
      { label: "Leases", items: leases },
      { label: "Maintenance", items: maintenance },
      { label: "Documents", items: documents },
    ].filter((group) => group.items.length);
  }, [query, data]);

  const flat = groups.flatMap((group) => group.items);

  const go = (item) => {
    onOpenChange(false);
    if (item.params) navigate({ to: item.href, params: item.params });
    else navigate({ to: item.href });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] w-[calc(100%-1.5rem)] max-w-[560px] translate-y-0 gap-0 overflow-hidden rounded-sm border-border bg-[hsl(var(--ivory))] p-0 sm:w-full">
        <DialogTitle className="sr-only">Search the portfolio</DialogTitle>
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && flat.length) go(flat[0]);
              if (event.key === "Escape") onOpenChange(false);
            }}
            placeholder="Search properties, tenants, leases, maintenance…"
            className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded-[2px] border border-border bg-card px-1.5 py-[2px] text-[9.5px] text-muted-foreground">ESC</kbd>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {!query.trim() ? (
            <div className="px-1 py-1">
              <p className="px-2 py-2 text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">Jump to</p>
              {QUICK.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    navigate({ to: item.href });
                  }}
                  className="flex w-full items-center justify-between rounded-[3px] px-2 py-2 text-left text-[12.5px] transition-colors hover:bg-[hsl(var(--softgrey))]"
                >
                  <span>{item.label}</span>
                  <span className="text-[10.5px] text-muted-foreground">{item.hint}</span>
                </button>
              ))}
            </div>
          ) : groups.length === 0 ? (
            <p className="px-3 py-8 text-center text-[12px] text-muted-foreground">
              No records match “{query}”. Try a property, tenant or unit name.
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.label} className="mb-1">
                <p className="px-2 py-1.5 text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">{group.label}</p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={`${group.label}-${item.id}`}
                      type="button"
                      onClick={() => go(item)}
                      className="flex w-full items-center gap-2.5 rounded-[3px] px-2 py-2 text-left transition-colors hover:bg-[hsl(var(--softgrey))]"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px]">{item.title}</span>
                        <span className="block truncate text-[10.5px] text-muted-foreground">{item.sub}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[10px] text-muted-foreground">
          <span>{flat.length ? `${flat.length} results` : "Search across the workspace"}</span>
          <span className="hidden sm:inline">Enter to open first result</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default GlobalSearch;