import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageTitle, Panel } from "@/components/AppShell";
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

function Joints() {
  const joints = useQuery(jointsQuery).data ?? [];
  const update = useUpdate("joints");
  const field = (j: Joint, key: keyof Joint, num: boolean, w = "w-20") => (
    <Input aria-label={`${j.name} ${String(key)}`} className={`h-8 ${w}`} type={num ? "number" : "text"} defaultValue={(j[key] as string | number | null) ?? ""}
      onBlur={(e) => update.mutate({ id: j.id, patch: { [key]: num ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value } })} />
  );
  return (
    <>
      <PageTitle kicker="12 DOF to start" title="Joints" />
      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-left font-mono text-xs uppercase text-muted-foreground">
            <tr><th className="py-1">Joint</th><th>Servo</th><th>ID</th><th>Needs kg·cm</th><th>Rated kg·cm</th><th>Min °</th><th>Max °</th><th /></tr>
          </thead>
          <tbody>
            {joints.map((j) => {
              const short = j.needed_torque != null && j.needed_torque > j.chosen_torque;
              return (
                <tr key={j.id} className="border-t">
                  <td className="py-2 pr-3 font-medium">{j.name}</td>
                  <td className="pr-3">{field(j, "servo_model", false, "w-28")}</td>
                  <td className="pr-3">{field(j, "servo_id", true, "w-16")}</td>
                  <td className="pr-3">{field(j, "needed_torque", true)}</td>
                  <td className="pr-3">{field(j, "chosen_torque", true)}</td>
                  <td className="pr-3">{field(j, "min_angle", true)}</td>
                  <td className="pr-3">{field(j, "max_angle", true)}</td>
                  <td className="font-mono text-xs">{short ? <span className="text-destructive">Too weak</span> : j.needed_torque != null ? <span className="text-primary">OK</span> : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
