import { useMemo, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Building2,
  ChevronDown,
  ChevronRight,
  DoorOpen,
  FileText,
  LogOut,
  Menu,
  Plus,
  Receipt,
  Search,
  Settings,
  User,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarNav } from "@/components/layout/Sidebar";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { needsAttention } from "@/lib/calculations";
import { useData } from "@/lib/store";
import { useAuth } from "@/lib/AuthContext";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const SECTION_LABELS = {
  properties: "Properties",
  units: "Units",
  tenants: "Tenants",
  leases: "Leases",
  financials: "Financials",
  maintenance: "Maintenance",
  analytics: "Analytics",
  team: "Team",
  documents: "Documents",
  settings: "Settings",
};

const ADD_ITEMS = [
  { kind: "property", label: "Property", icon: Building2 },
  { kind: "unit", label: "Unit", icon: DoorOpen },
  { kind: "tenant", label: "Tenant", icon: Users },
  { kind: "lease", label: "Lease", icon: FileText },
  { kind: "payment", label: "Payment", icon: Wallet },
  { kind: "expense", label: "Expense", icon: Receipt },
  { kind: "maintenance", label: "Maintenance request", icon: Wrench },
];

const PERIODS = [
  { value: 3, label: "Last 3 months" },
  { value: 6, label: "Last 6 months" },
  { value: 12, label: "Last 12 months" },
];

export function Topbar({ onOpenSearch }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const { data, settings, updateSettings } = useData();
  const { logout } = useAuth();
  const [addKind, setAddKind] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const profile = settings?.profile || {};
  const displayName = profile.name || "Alex Morgan";
  const displayRole = profile.role || "Portfolio Administrator";

  const alerts = useMemo(() => {
    const prefs = settings?.notifications || {};
    const allowed = (key) => {
      if (key === "overdue") return prefs.overdueRent !== false;
      if (key === "leases") return prefs.leaseExpiry !== false;
      if (key === "maintenance" || key === "tasks") return prefs.maintenance !== false;
      return true;
    };
    return needsAttention(data).filter((item) => item.count > 0 && allowed(item.key));
  }, [data, settings]);

  const period = settings?.period || 6;

  const crumbs = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    if (!parts.length) return [{ label: "Portfolio" }, { label: "Overview" }];
    const [first, second] = parts;
    const section = ["financials", "maintenance", "analytics"].includes(first)
      ? "Operations"
      : ["team", "documents", "settings"].includes(first)
        ? "Administration"
        : "Portfolio";
    const list = [{ label: section }, { label: SECTION_LABELS[first] || first, to: `/${first}` }];
    if (second) {
      let name = "Detail";
      if (first === "properties") name = data.properties.find((p) => p.id === second)?.name || name;
      if (first === "tenants") name = data.tenants.find((t) => t.id === second)?.name || name;
      list.push({ label: name });
    }
    return list;
  }, [pathname, data]);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-[hsl(var(--ivory)/0.92)] backdrop-blur-sm">
      <div className="flex h-[60px] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-sm border border-border text-foreground lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[264px] border-0 bg-transparent p-0">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        <span className="min-w-0 truncate text-[13px] font-medium text-foreground sm:hidden">
          {crumbs[crumbs.length - 1]?.label}
        </span>

        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-[11.5px] sm:flex">
          {crumbs.map((crumb, index) => (
            <span key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
              {index > 0 ? <ChevronRight className="h-3 w-3 shrink-0 text-[hsl(var(--stone))]" /> : null}
              {crumb.to && index < crumbs.length - 1 ? (
                <Link to={crumb.to} className="truncate text-muted-foreground transition-colors hover:text-foreground">
                  {crumb.label}
                </Link>
              ) : (
                <span className={cn("truncate", index === crumbs.length - 1 ? "font-medium text-foreground" : "text-muted-foreground")}>
                  {crumb.label}
                </span>
              )}
            </span>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden items-center gap-2 rounded-sm border border-border bg-card px-2.5 py-[6px] text-[11.5px] text-muted-foreground transition-colors hover:border-[hsl(var(--sage))] hover:text-foreground md:flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="w-[122px] text-left">Search portfolio</span>
            <kbd className="rounded-[2px] border border-border bg-muted px-1 py-[1px] text-[9px] tracking-wide">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            className="flex h-8 w-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="hidden items-center gap-1.5 rounded-sm border border-border bg-card px-2.5 py-[6px] text-[11.5px] font-medium text-foreground transition-colors hover:border-[hsl(var(--sage))] sm:flex"
              >
                {PERIODS.find((p) => p.value === period)?.label}
                <ChevronDown className="h-3 w-3 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Reporting period
              </DropdownMenuLabel>
              {PERIODS.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onClick={() => updateSettings({ period: option.value })}
                  className={cn("text-[12.5px]", period === option.value && "font-medium")}
                >
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="relative flex h-8 w-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {alerts.length ? (
                  <span className="absolute right-1.5 top-1.5 h-[5px] w-[5px] rounded-full bg-[#9B4A3B] ring-2 ring-[hsl(var(--ivory))]" />
                ) : null}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[290px]">
              <DropdownMenuLabel className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                <span>Portfolio alerts</span>
                <span className="tnum text-[10px] normal-case tracking-normal">{alerts.length}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {alerts.length === 0 ? (
                <div className="px-2 py-4 text-center text-[12px] text-muted-foreground">You are all caught up.</div>
              ) : (
                alerts.map((alert) => (
                  <DropdownMenuItem
                    key={alert.key}
                    className="flex items-start gap-2.5 py-2"
                    onClick={() => navigate({ to: alert.href, search: alert.search })}
                  >
                    <span className="mt-[2px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F3E4DF] text-[10px] font-semibold text-[#7C3A2B]">
                      {alert.count}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12px] font-medium">{alert.label}</span>
                      <span className="block text-[10.5px] text-muted-foreground">{alert.detail}</span>
                    </span>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="h-8 gap-1 rounded-sm bg-[hsl(var(--forest))] px-2.5 text-[11.5px] font-medium text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]">
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Add</span>
                <ChevronDown className="hidden h-3 w-3 opacity-70 sm:block" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Create record
              </DropdownMenuLabel>
              {ADD_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <DropdownMenuItem key={item.kind} onClick={() => setAddKind(item.kind)} className="gap-2.5 text-[12.5px]">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    {item.label}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="ml-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--forest))] text-[10px] font-semibold text-[hsl(var(--ivory))]"
                aria-label="Account menu"
              >
                {initials(displayName)}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="pb-1">
                <span className="block text-[12.5px] font-medium text-foreground">{displayName}</span>
                <span className="block text-[10.5px] font-normal text-muted-foreground">{displayRole}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/settings">
                  <User className="mr-2 h-3.5 w-3.5" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/settings">
                  <Settings className="mr-2 h-3.5 w-3.5" />
                  Preferences
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => logout()}>
                <LogOut className="mr-2 h-3.5 w-3.5" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <RecordDialog open={Boolean(addKind)} kind={addKind} onClose={() => setAddKind(null)} />
    </header>
  );
}

export default Topbar;