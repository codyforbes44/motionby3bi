import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageTitle, Panel } from "@/components/AppShell";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { ExportButton } from "@/components/ExportButton";
import { stepsQuery, useUpdate } from "@/lib/data";
import { PHASES } from "@/lib/seed";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: "Build plan — Humanoid Build Tracker" },
      { name: "description", content: "Six-phase build plan with checklists and notes." },
      { property: "og:title", content: "Build plan — Humanoid Build Tracker" },
      { property: "og:description", content: "Six-phase build plan with checklists and notes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Plan,
});

function Plan() {
  const steps = useQuery(stepsQuery).data ?? [];
  const update = useUpdate("plan_steps");
  return (
    <>
      <PageTitle kicker="Six phases" title="Build plan"><ExportButton /></PageTitle>
      <div className="grid gap-4">
        {PHASES.map((name, i) => (
          <Panel key={name}>
            <h2 className="font-semibold"><span className="mr-2 font-mono text-primary">0{i + 1}</span>{name}</h2>
            <ul className="mt-3 grid gap-3">
              {steps.filter((s) => s.phase === i + 1).map((s) => (
                <li key={s.id} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] sm:items-center">
                  <label className="flex min-w-0 items-start gap-3 text-sm">
                    <Checkbox className="mt-0.5" checked={s.done} onCheckedChange={(v) => update.mutate({ id: s.id, patch: { done: v === true } })} />
                    <span className={s.done ? "text-muted-foreground line-through" : ""}>{s.title}</span>
                  </label>
                  <Input className="h-8" placeholder="Notes" defaultValue={s.notes} onBlur={(e) => e.target.value !== s.notes && update.mutate({ id: s.id, patch: { notes: e.target.value } })} />
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
    </>
  );
}
