import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";
import { PageTitle, Panel } from "@/components/AppShell";
import { ExportButton } from "@/components/ExportButton";
import { budget } from "@/lib/calc";
import { partsQuery, stepsQuery } from "@/lib/data";
import { PHASES } from "@/lib/seed";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview — Humanoid Build Tracker" },
      { name: "description", content: "Progress, budget and next steps for the humanoid build." },
      { property: "og:title", content: "Humanoid Build Tracker" },
      { property: "og:description", content: "Progress, budget and next steps for the humanoid build." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

const usd = (n: number) => `$${Math.round(n).toLocaleString()}`;

function Overview() {
  const parts = useQuery(partsQuery).data ?? [];
  const steps = useQuery(stepsQuery).data ?? [];
  const done = steps.filter((s) => s.done).length;
  const pct = steps.length ? Math.round((done / steps.length) * 100) : 0;
  const b = budget(parts);
  const received = parts.filter((p) => p.status === "received").length;
  const next = steps.filter((s) => !s.done).slice(0, 5);

  return (
    <>
      <PageTitle kicker="Goal: pose & move slowly" title="Build overview"><ExportButton /></PageTitle>
      <div className="grid gap-4 md:grid-cols-3">
        <Panel>
          <p className="font-mono text-xs uppercase text-muted-foreground">Build progress</p>
          <p className="mt-2 font-mono text-4xl font-bold text-primary">{pct}%</p>
          <Progress value={pct} className="mt-3" />
          <p className="mt-2 text-sm text-muted-foreground">{done} of {steps.length} steps done</p>
        </Panel>
        <Panel>
          <p className="font-mono text-xs uppercase text-muted-foreground">Budget</p>
          <p className="mt-2 font-mono text-4xl font-bold">{usd(b.spent)}</p>
          <p className="mt-2 text-sm text-muted-foreground">spent of {usd(b.low)}–{usd(b.high)} estimated</p>
        </Panel>
        <Panel>
          <p className="font-mono text-xs uppercase text-muted-foreground">Parts received</p>
          <p className="mt-2 font-mono text-4xl font-bold">{received}<span className="text-xl text-muted-foreground">/{parts.length}</span></p>
          <Link to="/parts" className="mt-2 inline-block text-sm text-primary underline">Manage parts</Link>
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Panel>
          <h2 className="font-semibold">Next up</h2>
          <ul className="mt-3 grid gap-2">
            {next.map((s) => (
              <li key={s.id} className="flex gap-3 text-sm"><span className="font-mono text-primary">P{s.phase}</span>{s.title}</li>
            ))}
            {next.length === 0 && <li className="text-sm text-muted-foreground">Every step is done. Time to make it move.</li>}
          </ul>
          <Link to="/plan" className="mt-4 inline-block text-sm text-primary underline">Open build plan</Link>
        </Panel>
        <Panel>
          <h2 className="font-semibold">Phases</h2>
          <ul className="mt-3 grid gap-3">
            {PHASES.map((name, i) => {
              const ps = steps.filter((s) => s.phase === i + 1);
              const d = ps.filter((s) => s.done).length;
              return (
                <li key={name}>
                  <div className="flex justify-between text-sm"><span>{i + 1}. {name}</span><span className="font-mono text-muted-foreground">{d}/{ps.length}</span></div>
                  <Progress value={ps.length ? (d / ps.length) * 100 : 0} className="mt-1 h-1.5" />
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </>
  );
}
