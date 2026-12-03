import { useEffect, useState } from "react";
import { Outlet, useRouterState } from "@tanstack/react-router";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { AppLoader } from "@/components/shared/AppLoader";
import { GlobalSearch } from "@/components/navigation/GlobalSearch";
import { useData } from "@/lib/store";

export function AppShell() {
  const { ready, settings } = useData();
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const handler = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  if (!ready) return <AppLoader />;

  return (
    <div className="min-h-screen bg-[hsl(var(--ivory))]">
      <Sidebar />
      <div className="lg:pl-[258px]">
        <Topbar onOpenSearch={() => setSearchOpen(true)} />
        <main className="mx-auto w-full max-w-[1460px] px-4 pb-16 pt-7 sm:px-6 lg:px-10">
          <Outlet />
        </main>
        <footer className="mx-auto flex w-full max-w-[1460px] flex-col gap-1 border-t border-border px-4 py-5 text-[10.5px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <span>
            FIELDSTONE · {settings?.workspace} — a front-end prototype. All records are stored in this browser.
          </span>
          <span>Property operations, considered.</span>
        </footer>
      </div>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}

export default AppShell;