import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle, Panel } from "@/components/AppShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requiredTorque, suggestServo } from "@/lib/calc";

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
  const need = requiredTorque(Number(mass), Number(dist), Number(margin));
  const servo = suggestServo(need);
  return (
    <>
      <PageTitle kicker="mass × distance × margin" title="Torque calculator" />
      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <div className="grid gap-4">
            <div className="grid gap-1.5"><Label htmlFor="m">Mass the joint lifts (kg)</Label><Input id="m" type="number" step="0.1" value={mass} onChange={(e) => setMass(e.target.value)} /></div>
            <div className="grid gap-1.5"><Label htmlFor="d">Distance from hinge to centre of mass (cm)</Label><Input id="d" type="number" step="0.5" value={dist} onChange={(e) => setDist(e.target.value)} /></div>
            <div className="grid gap-1.5"><Label htmlFor="g">Safety margin (1.5–2 recommended)</Label><Input id="g" type="number" step="0.05" value={margin} onChange={(e) => setMargin(e.target.value)} /></div>
          </div>
        </Panel>
        <Panel>
          <p className="font-mono text-xs uppercase text-muted-foreground">Required torque</p>
          <p className="mt-2 font-mono text-5xl font-bold text-primary" data-testid="torque">{need} <span className="text-xl">kg·cm</span></p>
          <p className="mt-6 font-mono text-xs uppercase text-muted-foreground">Suggested servo</p>
          <p className="mt-1 text-xl font-semibold">{servo ? `${servo.model} (${servo.rated} kg·cm)` : "Too much for hobby servos"}</p>
          {!servo && <p className="mt-2 text-sm text-muted-foreground">Shorten the lever, lighten the limb, add gearing, or step up to a stronger actuator.</p>}
        </Panel>
      </div>
    </>
  );
}
