import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageTitle, Panel, QueryState, fieldCls } from "@/components/AppShell";
import { Input } from "@/components/ui/input";
import { jointsQuery, useUpdate, type Joint } from "@/lib/data";

export const Route = createFileRoute("/joints")({
  head: () => ({
    meta: [
      { title: "Joints — Humanoid Build Tracker" },
      { name: "description", content: "Servo, ID, torque and angle limits for every joint." },
      { property: "og:title", content: "Joints — Humanoid Build Tracker" },
      { property: "og:description", content: "Servo, ID, torque and angle limits for every joint." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Joints,
});

const LABELS: Partial<Record<keyof Joint, string>> = {
  servo_model: "Servo", servo_id: "ID", needed_torque: "Needs kg·cm", chosen_torque: "Rated kg·cm", min_angle: "Min °", max_angle: "Max °",
};

function Verdict({ j }: { j: Joint }) {
  if (j.needed_torque == null) return <span className="font-mono text-xs text-muted-foreground">Not sized</span>;
  return j.needed_torque > j.chosen_torque
    ? <span className="rounded bg-destructive/15 px-2 py-0.5 font-mono text-xs text-destructive">Too weak</span>
    : <span className="rounded bg-primary/15 px-2 py-0.5 font-mono text-xs text-primary">OK</span>;
}

function Joints() {
  const q = useQuery(jointsQuery);
  const joints = q.data ?? [];
  const update = useUpdate("joints");
  const field = (j: Joint, key: keyof Joint, num: boolean, w = "md:w-20") => (
    <Input aria-label={`${j.name} ${LABELS[key]}`} className={`${fieldCls} w-full ${w}`} type={num ? "number" : "text"} inputMode={num ? "decimal" : undefined}
      defaultValue={(j[key] as string | number | null) ?? ""}
      onBlur={(e) => { const v = num ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value; if (v !== j[key]) update.mutate({ id: j.id, patch: { [key]: v } }); }} />
  );
  const groups = [
    { name: "Left side", rows: joints.filter((j) => j.name.startsWith("Left")) },
    { name: "Right side", rows: joints.filter((j) => j.name.startsWith("Right")) },
    { name: "Other", rows: joints.filter((j) => !/^(Left|Right)/.test(j.name)) },
  ].filter((g) => g.rows.length);
  const keys = ["servo_model", "servo_id", "needed_torque", "chosen_torque", "min_angle", "max_angle"] as const;

  return (
    <>
      <PageTitle kicker={`${joints.length} joints`} title="Joints" />
      <QueryState pending={q.isPending} error={q.error} retry={() => q.refetch()}>
        <div className="grid gap-5 md:hidden">
          {groups.map((g) => (
            <section key={g.name} aria-label={g.name}>
              <h2 className="mb-2 px-1 font-mono text-xs uppercase tracking-widest text-muted-foreground">{g.name}</h2>
              <ul className="grid gap-3">
                {g.rows.map((j) => (
                  <li key={j.id} className="rounded-lg border bg-card p-4 shadow-panel">
                    <div className="flex items-center justify-between gap-2"><p className="font-medium">{j.name}</p><Verdict j={j} /></div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {keys.map((k) => (
                        <label key={k} className="grid gap-1 text-xs text-muted-foreground">{LABELS[k]}{field(j, k, k !== "servo_model")}</label>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <Panel className="hidden overflow-x-auto md:block">
          <table className="w-full text-sm">
            <thead className="text-left font-mono text-xs uppercase text-muted-foreground">
              <tr><th className="py-1">Joint</th>{keys.map((k) => <th key={k}>{LABELS[k]}</th>)}<th /></tr>
            </thead>
            <tbody>
              {joints.map((j) => (
                <tr key={j.id} className="border-t">
                  <td className="py-2 pr-3 font-medium">{j.name}</td>
                  {keys.map((k) => <td key={k} className="pr-3">{field(j, k, k !== "servo_model", k === "servo_model" ? "md:w-28" : k === "servo_id" ? "md:w-16" : "md:w-20")}</td>)}
                  <td><Verdict j={j} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </QueryState>
    </>
  );
}
