import { Link } from "@tanstack/react-router";
import { useIsMutating } from "@tanstack/react-query";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Calculator, Download, LayoutDashboard, ListChecks, LogOut, Menu, Package, Cog, ShoppingCart, Check, Loader2, RotateCw, BookOpen } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { usePdfExport } from "@/components/ExportButton";

const NAV = [
  { to: "/", label: "Overview", short: "Home", icon: LayoutDashboard, tab: true },
  { to: "/parts", label: "Parts", short: "Parts", icon: Package, tab: true },
  { to: "/plan", label: "Build plan", short: "Plan", icon: ListChecks, tab: true },
  { to: "/shopping", label: "Shopping", short: "Shop", icon: ShoppingCart, tab: true },
  { to: "/joints", label: "Joints", short: "Joints", icon: Cog, tab: false },
  { to: "/torque", label: "Torque calc", short: "Torque", icon: Calculator, tab: false },
  { to: "/resources", label: "Resources", short: "Links", icon: BookOpen, tab: false },
] as const;

function SaveStatus() {
  const busy = useIsMutating() > 0;
  const [saved, setSaved] = useState(false);
  const was = useRef(false);
  useEffect(() => {
    if (was.current && !busy) { setSaved(true); const t = setTimeout(() => setSaved(false), 1500); was.current = busy; return () => clearTimeout(t); }
    was.current = busy;
    return undefined;
  }, [busy]);
  return (
    <span role="status" aria-live="polite" className="inline-flex min-w-16 items-center gap-1 font-mono text-xs text-muted-foreground">
      {busy ? <><Loader2 className="size-3 animate-spin" />Saving…</> : saved ? <><Check className="size-3 text-primary" />Saved</> : null}
    </span>
  );
}

export function AppShell({ email, children }: { email: string; children: ReactNode }) {
  const exportPdf = usePdfExport();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh bg-grid">
      <header className="sticky top-0 z-20 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
          <span className="shrink-0 font-mono text-sm font-bold uppercase tracking-widest text-primary">◆ Humanoid</span>
          <nav aria-label="Main" className="hidden min-w-0 items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} activeOptions={{ exact: true }}
                className="whitespace-nowrap rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                activeProps={{ className: "bg-secondary text-foreground" }}>{n.label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <SaveStatus />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="hidden md:inline-flex" aria-label="Account menu">Account</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel className="max-w-64 truncate font-mono text-xs">{email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={exportPdf}><Download />Export plan PDF</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => supabase.auth.signOut()}><LogOut />Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 md:pb-10 md:pt-8">{children}</main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <ul className="grid grid-cols-5">
          {NAV.filter((n) => n.tab).map((n) => (
            <li key={n.to}>
              <Link to={n.to} activeOptions={{ exact: true }} className="flex h-16 flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground"
                activeProps={{ className: "text-primary" }}>
                <n.icon className="size-5" aria-hidden />{n.short}
              </Link>
            </li>
          ))}
          <li>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger className="flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground">
                <Menu className="size-5" aria-hidden />More
              </SheetTrigger>
              <SheetContent side="bottom" className="pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <SheetHeader><SheetTitle>More</SheetTitle></SheetHeader>
                <div className="grid gap-1 px-4">
                  {NAV.filter((n) => !n.tab).map((n) => (
                    <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="flex h-12 items-center gap-3 rounded-md px-3 hover:bg-secondary">
                      <n.icon className="size-5 text-primary" aria-hidden />{n.label}
                    </Link>
                  ))}
                  <button type="button" onClick={() => { exportPdf(); setOpen(false); }} className="flex h-12 items-center gap-3 rounded-md px-3 text-left hover:bg-secondary">
                    <Download className="size-5 text-primary" aria-hidden />Export plan PDF
                  </button>
                  <div className="mt-2 border-t pt-3">
                    <p className="truncate px-3 font-mono text-xs text-muted-foreground">{email}</p>
                    <button type="button" onClick={() => supabase.auth.signOut()} className="mt-1 flex h-12 w-full items-center gap-3 rounded-md px-3 text-left hover:bg-secondary">
                      <LogOut className="size-5" aria-hidden />Sign out
                    </button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export function PageTitle({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-5 grid gap-3 md:mb-6 md:flex md:items-end md:justify-between">
      <div className="min-w-0">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">{kicker}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border bg-card p-4 shadow-panel md:p-5 ${className}`}>{children}</div>;
}

/** Loading skeleton or retry message for a page's queries; renders children once data is in. */
export function QueryState({ pending, error, retry, children }: { pending: boolean; error: unknown; retry: () => void; children: ReactNode }) {
  if (error) return (
    <Panel className="text-center">
      <p className="font-semibold">Couldn't load your build data.</p>
      <p className="mt-1 text-sm text-muted-foreground">Check your connection, then try again.</p>
      <Button className="mt-4 h-11" onClick={retry}><RotateCw />Try again</Button>
    </Panel>
  );
  if (pending) return (
    <div className="grid gap-3" aria-busy="true" aria-label="Loading">
      {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 w-full rounded-lg" />)}
    </div>
  );
  return <>{children}</>;
}

/** Big, tappable select styled like the inputs. */
export const selectCls = "h-11 w-full rounded-md border bg-input/30 px-2 text-sm md:h-9 focus-visible:outline-2 focus-visible:outline-ring";
export const fieldCls = "h-11 md:h-9";
