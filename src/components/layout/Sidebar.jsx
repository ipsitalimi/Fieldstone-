import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  DoorOpen,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  UsersRound,
  Wallet,
  Wrench,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useData } from "@/lib/store";
import { useAuth } from "@/lib/AuthContext";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const GROUPS = [
  {
    label: "Portfolio",
    items: [
      { label: "Overview", to: "/", icon: LayoutDashboard },
      { label: "Properties", to: "/properties", icon: Building2 },
      { label: "Units", to: "/units", icon: DoorOpen },
      { label: "Tenants", to: "/tenants", icon: Users },
      { label: "Leases", to: "/leases", icon: FileText },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Financials", to: "/financials", icon: Wallet },
      { label: "Maintenance", to: "/maintenance", icon: Wrench },
      { label: "Analytics", to: "/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Team", to: "/team", icon: UsersRound },
      { label: "Documents", to: "/documents", icon: FolderOpen },
      { label: "Settings", to: "/settings", icon: Settings },
    ],
  },
];

export function SidebarNav({ onNavigate }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { settings, data } = useData();
  const { logout } = useAuth();
  const profile = settings?.profile || {};
  const displayName = profile.name || "Alex Morgan";
  const displayRole = profile.role || "Portfolio Administrator";

  const isActive = (to) => (to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`));

  return (
    <div className="flex h-full flex-col bg-[hsl(var(--forest))] text-[hsl(var(--ivory))]">
      <Link to="/" onClick={onNavigate} className="block px-5 pb-5 pt-6">
        <span className="serif block pl-[0.28em] text-[17px] tracking-[0.28em] text-[hsl(var(--ivory))]">FIELDSTONE</span>
        <span className="mt-2 block text-[9px] uppercase tracking-[0.17em] text-[hsl(var(--sage)/0.75)]">
          Property operations, considered.
        </span>
      </Link>

      <div className="px-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-sm border border-white/10 bg-white/[0.045] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.08]"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] bg-[hsl(var(--sage)/0.2)] text-[9.5px] font-semibold tracking-[0.04em] text-[hsl(var(--ivory))]">
                {initials(settings?.workspace || "Northstar Realty")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[8.5px] uppercase tracking-[0.15em] text-white/40">Workspace</span>
                <span className="block truncate text-[12px] font-medium text-white/90">{settings?.workspace}</span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/40" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-60">
            <DropdownMenuLabel className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Active workspace
            </DropdownMenuLabel>
            <DropdownMenuItem className="flex items-center justify-between">
              <span>{settings?.workspace}</span>
              <Check className="h-3.5 w-3.5 text-[hsl(var(--forest))]" />
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/settings" onClick={onNavigate}>
                Workspace settings
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <nav className="mt-6 flex-1 overflow-y-auto px-3 pb-4 scrollbar-thin">
        {GROUPS.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mb-1.5 px-3 text-[8.5px] font-medium uppercase tracking-[0.19em] text-[hsl(var(--sage)/0.55)]">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.to);
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={onNavigate}
                      className={cn(
                        "group relative flex items-center gap-2.5 rounded-[3px] px-3 py-2.5 text-[12.5px] transition-colors lg:py-[7px]",
                        active
                          ? "bg-white/[0.09] font-medium text-white"
                          : "text-[hsl(var(--sage)/0.92)] hover:bg-white/[0.05] hover:text-white"
                      )}
                    >
                      {active ? <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-[hsl(var(--sage))]" /> : null}
                      <Icon className={cn("h-[15px] w-[15px] shrink-0", active ? "text-[hsl(var(--ivory))]" : "text-[hsl(var(--sage)/0.75)]")} />
                      <span className="truncate">{item.label}</span>
                      {item.to === "/maintenance" && data?.maintenance?.length ? (
                        <span className="ml-auto tnum text-[10px] text-[hsl(var(--sage)/0.6)]">
                          {data.maintenance.filter((m) => ["Open", "In Progress"].includes(m.status)).length}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-[3px] px-2 py-2 text-left transition-colors hover:bg-white/[0.06]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--sage)/0.22)] text-[10.5px] font-semibold text-[hsl(var(--ivory))]">
                {initials(displayName)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium text-white/92">{displayName}</span>
                <span className="block truncate text-[10px] text-[hsl(var(--sage)/0.7)]">{displayRole}</span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/35" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-56">
            <DropdownMenuLabel className="text-[11px] font-normal text-muted-foreground">
              {profile.email || "alex.morgan@northstarrealty.com"}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/settings" onClick={onNavigate}>
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings" onClick={onNavigate}>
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
  );
}

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[258px] shrink-0 border-r border-black/10 lg:block">
      <SidebarNav />
    </aside>
  );
}

export default Sidebar;