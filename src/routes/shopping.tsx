import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageTitle, Panel } from "@/components/AppShell";
import { budget, budgetByPhase, parseQty } from "@/lib/calc";
import { partsQuery } from "@/lib/data";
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

function Shopping() {
  const parts = useQuery(partsQuery).data ?? [];
  const byPhase = budgetByPhase(parts);
  const total = budget(parts);
  return (
    <>
      <PageTitle kicker={`Total est. $${total.low}–$${total.high} · spent $${total.spent}`} title="Shopping list by phase" />
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {PHASES.map((name, i) => (
          <div key={name} className="rounded-lg border bg-card p-3">
            <p className="font-mono text-xs text-primary">PHASE 0{i + 1}</p>
            <p className="mt-1 font-mono text-sm font-semibold">{byPhase[i]?.high ? `$${byPhase[i]?.low}–$${byPhase[i]?.high}` : "—"}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4">
        {PHASES.map((name, i) => {
          const rows = parts.filter((p) => p.phase === i + 1);
          const t = byPhase[i] ?? { low: 0, high: 0, spent: 0 };
          return (
            <Panel key={name} className="overflow-x-auto">
              <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                <h2 className="min-w-0 font-semibold"><span className="mr-2 font-mono text-primary">0{i + 1}</span>{name}</h2>
                <span className="font-mono text-sm text-muted-foreground">${t.low}–${t.high}{t.spent ? ` · spent $${t.spent}` : ""}</span>
              </div>
              {rows.length === 0 ? <p className="text-sm text-muted-foreground">Nothing to buy</p> : (
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="text-left font-mono text-xs uppercase text-muted-foreground">
                    <tr><th className="py-1">Item</th><th>Qty</th><th>Each</th><th>Line total</th><th>Status</th><th>Paid</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((p) => {
                      const [lo, hi] = parseQty(p.qty);
                      return (
                        <tr key={p.id} className="border-t">
                          <td className="py-2 pr-3">{p.item}</td>
                          <td className="pr-3 font-mono">{p.qty}</td>
                          <td className="pr-3 font-mono">${p.est_low}–{p.est_high}</td>
                          <td className="pr-3 font-mono">${p.est_low * lo}–{p.est_high * hi}</td>
                          <td className="pr-3">{p.status}</td>
                          <td className="font-mono">{p.actual != null ? `$${p.actual}` : "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </Panel>
          );
        })}
      </div>
    </>
  );
}
