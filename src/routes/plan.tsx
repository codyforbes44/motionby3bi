import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { PageTitle, QueryState } from "@/components/AppShell";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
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
  const q = useQuery(stepsQuery);
  const steps = q.data ?? [];
  const update = useUpdate("plan_steps");
  const current = steps.find((s) => !s.done)?.phase ?? 1;
  return (
    <>
      <PageTitle kicker="Six phases" title="Build plan"><ExportButton className="hidden md:inline-flex" /></PageTitle>
      <QueryState pending={q.isPending} error={q.error} retry={() => q.refetch()}>
        <div className="grid gap-3">
          {PHASES.map((name, i) => {
            const ps = steps.filter((s) => s.phase === i + 1);
            const d = ps.filter((s) => s.done).length;
            return (
              <details key={name} open={i + 1 === current} className="group rounded-lg border bg-card shadow-panel">
                <summary className="grid min-h-14 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-4 [&::-webkit-details-marker]:hidden">
                  <h2 className="min-w-0 font-semibold"><span className="mr-2 font-mono text-primary">0{i + 1}</span>{name}</h2>
                  <span className={`font-mono text-xs ${d === ps.length && ps.length ? "text-primary" : "text-muted-foreground"}`}>{d}/{ps.length}</span>
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <ul className="grid gap-4 border-t px-4 py-4">
                  {ps.map((s) => (
                    <li key={s.id} className="grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] md:items-start">
                      <label className="flex min-h-11 min-w-0 items-start gap-3 text-sm">
                        <Checkbox className="mt-0.5 size-5" checked={s.done} onCheckedChange={(v) => update.mutate({ id: s.id, patch: { done: v === true } })} />
                        <span className={s.done ? "text-muted-foreground line-through" : ""}>{s.title}</span>
                      </label>
                      <Textarea aria-label={`Notes for ${s.title}`} rows={2} className="min-h-11 text-sm" placeholder="Notes" defaultValue={s.notes}
                        onBlur={(e) => e.target.value !== s.notes && update.mutate({ id: s.id, patch: { notes: e.target.value } })} />
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      </QueryState>
    </>
  );
}
