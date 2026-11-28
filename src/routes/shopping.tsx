import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageTitle, Panel, QueryState } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { budget, budgetByPhase, parseQty, usd } from "@/lib/calc";
import { partsQuery, useUpdate } from "@/lib/data";
import { PHASES } from "@/lib/seed";

export const Route = createFileRoute("/shopping")({
  head: () => ({
    meta: [
      { title: "Shopping list — Humanoid Build Tracker" },
      { name: "description", content: "Parts to buy for each build phase, with prices." },
      { property: "og:title", content: "Shopping list — Humanoid Build Tracker" },
      { property: "og:description", content: "Parts to buy for each build phase, with prices." },
    ],
  }),
  component: Shopping,
});

const ZERO = { low: 0, high: 0, spent: 0 };
const badge: Record<string, string> = { needed: "text-muted-foreground", ordered: "text-primary", received: "text-primary font-semibold" };

function Shopping() {
  const q = useQuery(partsQuery);
  const parts = q.data ?? [];
  const update = useUpdate("parts");
  const byPhase = budgetByPhase(parts);
  const total = budget(parts);
  return (
    <>
      <PageTitle kicker={`Total est. ${usd(total.low)}–${usd(total.high)} · spent ${usd(total.spent)}`} title="Shopping by phase" />
      <QueryState pending={q.isPending} error={q.error} retry={() => q.refetch()}>
        <div className="-mx-4 mb-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-6 lg:px-0">
          {PHASES.map((name, i) => {
            const t = byPhase[i] ?? ZERO;
            return (
              <a key={name} href={`#phase-${i + 1}`} className="min-w-32 shrink-0 snap-start rounded-lg border bg-card p-3">
                <p className="font-mono text-xs text-primary">PHASE 0{i + 1}</p>
                <p className="mt-1 font-mono text-sm font-semibold">{t.high ? `${usd(t.low)}–${usd(t.high)}` : "—"}</p>
              </a>
            );
          })}
        </div>
        <div className="grid gap-4">
          {PHASES.map((name, i) => {
            const rows = parts.filter((p) => p.phase === i + 1);
            const t = byPhase[i] ?? ZERO;
            return (
              <Panel key={name}>
                <div id={`phase-${i + 1}`} className="mb-3 grid scroll-mt-32 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                  <h2 className="min-w-0 font-semibold"><span className="mr-2 font-mono text-primary">0{i + 1}</span>{name}</h2>
                  <span className="text-right font-mono text-sm text-muted-foreground">{usd(t.low)}–{usd(t.high)}{t.spent ? <><br className="md:hidden" /><span className="md:ml-2">spent {usd(t.spent)}</span></> : null}</span>
                </div>
                {rows.length === 0 ? <p className="text-sm text-muted-foreground">Nothing to buy</p> : (
                  <ul className="grid divide-y">
                    {rows.map((p) => {
                      const [lo, hi] = parseQty(p.qty);
                      return (
                        <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                          <div className="min-w-0">
                            <p className="text-sm">{p.item}</p>
                            <p className="mt-1 font-mono text-xs text-muted-foreground">
                              qty {p.qty} × {usd(p.est_low)}–{usd(p.est_high)} = <span className="text-foreground">{usd(p.est_low * lo)}–{usd(p.est_high * hi)}</span>
                              {p.actual != null && <> · paid {usd(p.actual)}</>}
                            </p>
                          </div>
                          {p.status === "needed"
                            ? <Button size="sm" variant="outline" className="h-11 md:h-9" onClick={() => update.mutate({ id: p.id, patch: { status: "ordered" } })}>Mark ordered</Button>
                            : <span className={`font-mono text-xs capitalize ${badge[p.status] ?? ""}`}>{p.status}</span>}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Panel>
            );
          })}
        </div>
      </QueryState>
    </>
  );
}
