import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { PageTitle, Panel, QueryState } from "@/components/AppShell";
import { ExportButton } from "@/components/ExportButton";
import { budget, usd } from "@/lib/calc";
import { partsQuery, stepsQuery, useUpdate } from "@/lib/data";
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

function Overview() {
  const pq = useQuery(partsQuery);
  const sq = useQuery(stepsQuery);
  const update = useUpdate("plan_steps");
  const parts = pq.data ?? [];
  const steps = sq.data ?? [];
  const done = steps.filter((s) => s.done).length;
  const pct = steps.length ? Math.round((done / steps.length) * 100) : 0;
  const b = budget(parts);
  const received = parts.filter((p) => p.status === "received").length;
  const next = steps.filter((s) => !s.done).slice(0, 5);

  return (
    <>
      <PageTitle kicker="Goal: pose & move slowly" title="Build overview"><ExportButton className="hidden md:inline-flex" /></PageTitle>
      <QueryState pending={pq.isPending || sq.isPending} error={pq.error ?? sq.error} retry={() => { pq.refetch(); sq.refetch(); }}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          <Panel className="col-span-2 md:col-span-1">
            <p className="font-mono text-xs uppercase text-muted-foreground">Build progress</p>
            <p className="mt-2 font-mono text-4xl font-bold text-primary">{pct}%</p>
            <Progress value={pct} className="mt-3" />
            <p className="mt-2 text-sm text-muted-foreground">{done} of {steps.length} steps done</p>
          </Panel>
          <Panel>
            <p className="font-mono text-xs uppercase text-muted-foreground">Spent</p>
            <p className="mt-2 font-mono text-2xl font-bold md:text-4xl">{usd(b.spent)}</p>
            <p className="mt-2 text-xs text-muted-foreground md:text-sm">of {usd(b.low)}–{usd(b.high)} est.</p>
          </Panel>
          <Panel>
            <p className="font-mono text-xs uppercase text-muted-foreground">Received</p>
            <p className="mt-2 font-mono text-2xl font-bold md:text-4xl">{received}<span className="text-base text-muted-foreground md:text-xl">/{parts.length}</span></p>
            <Link to="/parts" className="mt-2 inline-flex min-h-11 items-center text-sm text-primary underline">Manage parts</Link>
          </Panel>
        </div>
        <div className="mt-3 grid gap-3 md:mt-4 md:grid-cols-2 md:gap-4">
          <Panel>
            <h2 className="font-semibold">Next up</h2>
            <ul className="mt-2 grid">
              {next.map((s) => (
                <li key={s.id}>
                  <label className="flex min-h-12 items-center gap-3 text-sm">
                    <Checkbox className="size-5" checked={s.done} onCheckedChange={(v) => update.mutate({ id: s.id, patch: { done: v === true } })} />
                    <span className="shrink-0 font-mono text-primary">P{s.phase}</span><span className="min-w-0">{s.title}</span>
                  </label>
                </li>
              ))}
              {next.length === 0 && <li className="text-sm text-muted-foreground">Every step is done. Time to make it move.</li>}
            </ul>
            <Link to="/plan" className="mt-2 inline-flex min-h-11 items-center text-sm text-primary underline">Open build plan</Link>
          </Panel>
          <Panel>
            <h2 className="font-semibold">Phases</h2>
            <ul className="mt-3 grid gap-3">
              {PHASES.map((name, i) => {
                const ps = steps.filter((s) => s.phase === i + 1);
                const d = ps.filter((s) => s.done).length;
                return (
                  <li key={name}>
                    <div className="flex justify-between gap-2 text-sm"><span className="min-w-0">{i + 1}. {name}</span><span className="shrink-0 font-mono text-muted-foreground">{d}/{ps.length}</span></div>
                    <Progress value={ps.length ? (d / ps.length) * 100 : 0} className="mt-1 h-1.5" />
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </QueryState>
    </>
  );
}
