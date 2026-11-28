import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { PageTitle, Panel, fieldCls, selectCls } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requiredTorque, suggestServo } from "@/lib/calc";
import { jointsQuery, useUpdate } from "@/lib/data";

export const Route = createFileRoute("/torque")({
  head: () => ({
    meta: [
      { title: "Torque calculator — Humanoid Build Tracker" },
      { name: "description", content: "Work out the torque a joint needs and which servo fits." },
      { property: "og:title", content: "Torque calculator — Humanoid Build Tracker" },
      { property: "og:description", content: "Work out the torque a joint needs and which servo fits." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Torque,
});

function Torque() {
  const [mass, setMass] = useState("1.5");
  const [dist, setDist] = useState("12");
  const [margin, setMargin] = useState("1.75");
  const [jointId, setJointId] = useState("");
  const joints = useQuery(jointsQuery).data ?? [];
  const update = useUpdate("joints");
  const need = requiredTorque(Number(mass), Number(dist), Number(margin));
  const servo = suggestServo(need);
  const apply = () => {
    const j = joints.find((x) => x.id === jointId);
    if (!j) return;
    update.mutate({ id: j.id, patch: { needed_torque: need } }, { onSuccess: () => toast(`${j.name} now needs ${need} kg·cm`) });
  };
  return (
    <>
      <PageTitle kicker="mass × distance × margin" title="Torque calculator" />
      <div className="grid gap-3 md:grid-cols-2 md:gap-4">
        <Panel className="sticky top-16 z-10 md:static md:order-2">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 md:block">
            <div>
              <p className="font-mono text-xs uppercase text-muted-foreground">Required torque</p>
              <p className="mt-1 font-mono text-4xl font-bold text-primary md:mt-2 md:text-5xl" data-testid="torque">{need} <span className="text-base md:text-xl">kg·cm</span></p>
            </div>
            <div className="text-right md:mt-6 md:text-left">
              <p className="font-mono text-xs uppercase text-muted-foreground">Suggested servo</p>
              <p className="mt-1 font-semibold md:text-xl">{servo ? `${servo.model} (${servo.rated} kg·cm)` : "Too much for hobby servos"}</p>
            </div>
          </div>
          {!servo && <p className="mt-2 text-sm text-muted-foreground">Shorten the lever, lighten the limb, add gearing, or step up to a stronger actuator.</p>}
        </Panel>
        <Panel className="md:order-1">
          <div className="grid gap-4">
            <div className="grid gap-1.5"><Label htmlFor="m">Mass the joint lifts (kg)</Label><Input id="m" className={fieldCls} type="number" inputMode="decimal" step="0.1" value={mass} onChange={(e) => setMass(e.target.value)} /></div>
            <div className="grid gap-1.5"><Label htmlFor="d">Distance from hinge to centre of mass (cm)</Label><Input id="d" className={fieldCls} type="number" inputMode="decimal" step="0.5" value={dist} onChange={(e) => setDist(e.target.value)} /></div>
            <div className="grid gap-1.5"><Label htmlFor="g">Safety margin (1.5–2 recommended)</Label><Input id="g" className={fieldCls} type="number" inputMode="decimal" step="0.05" value={margin} onChange={(e) => setMargin(e.target.value)} /></div>
            <div className="grid gap-1.5 border-t pt-4">
              <Label htmlFor="j">Save result to a joint</Label>
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                <select id="j" className={selectCls} value={jointId} onChange={(e) => setJointId(e.target.value)}>
                  <option value="">Choose a joint…</option>
                  {joints.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}
                </select>
                <Button className="h-11 md:h-9" disabled={!jointId || need <= 0} onClick={apply}>Apply to joint</Button>
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
