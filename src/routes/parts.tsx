import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { PageTitle, Panel } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { budget } from "@/lib/calc";
import { PHASES } from "@/lib/seed";
import { partsQuery, useInsert, useRemove, useUpdate } from "@/lib/data";

export const Route = createFileRoute("/parts")({
  head: () => ({
    meta: [
      { title: "Parts — Humanoid Build Tracker" },
      { name: "description", content: "Parts list with prices, quantities and order status." },
      { property: "og:title", content: "Parts — Humanoid Build Tracker" },
      { property: "og:description", content: "Parts list with prices, quantities and order status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Parts,
});

const STATUSES = ["needed", "ordered", "received"];

function Parts() {
  const parts = useQuery(partsQuery).data ?? [];
  const update = useUpdate("parts");
  const insert = useInsert("parts");
  const remove = useRemove("parts");
  const [item, setItem] = useState("");
  const cats = [...new Set(parts.map((p) => p.category))];
  const total = budget(parts);

  return (
    <>
      <PageTitle kicker={`Est. $${total.low}–$${total.high} · spent $${total.spent}`} title="Parts" />
      <div className="grid gap-4">
        {cats.map((c) => {
          const rows = parts.filter((p) => p.category === c);
          const sub = budget(rows);
          return (
            <Panel key={c} className="overflow-x-auto">
              <div className="mb-3 flex justify-between"><h2 className="font-semibold">{c}</h2><span className="font-mono text-sm text-muted-foreground">${sub.low}–${sub.high}</span></div>
              <table className="w-full min-w-[720px] text-sm">
                <thead className="text-left font-mono text-xs uppercase text-muted-foreground">
                  <tr><th className="py-1">Item</th><th>Qty</th><th>Unit est.</th><th>Paid</th><th>Phase</th><th>Status</th><th /></tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id} className="border-t align-top">
                      <td className="py-2 pr-3"><div>{p.item}</div>{p.notes && <div className="text-xs text-muted-foreground">{p.notes}</div>}</td>
                      <td className="py-2 pr-3"><Input className="h-8 w-20" defaultValue={p.qty} onBlur={(e) => e.target.value !== p.qty && update.mutate({ id: p.id, patch: { qty: e.target.value } })} /></td>
                      <td className="py-2 pr-3 font-mono">${p.est_low}–{p.est_high}</td>
                      <td className="py-2 pr-3"><Input aria-label={`Paid for ${p.item}`} className="h-8 w-24" type="number" defaultValue={p.actual ?? ""} placeholder="$"
                        onBlur={(e) => update.mutate({ id: p.id, patch: { actual: e.target.value === "" ? null : Number(e.target.value) } })} /></td>
                      <td className="py-2 pr-3">
                        <select aria-label={`Phase of ${p.item}`} className="h-8 rounded-md border bg-input/30 px-2" value={p.phase} onChange={(e) => update.mutate({ id: p.id, patch: { phase: Number(e.target.value) } })}>
                          {PHASES.map((n, i) => <option key={n} value={i + 1}>{i + 1}</option>)}
                        </select>
                      </td>
                      <td className="py-2 pr-3">
                        <select aria-label={`Status of ${p.item}`} className="h-8 rounded-md border bg-input/30 px-2" value={p.status} onChange={(e) => update.mutate({ id: p.id, patch: { status: e.target.value } })}>
                          {STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="py-2"><Button size="icon" variant="ghost" aria-label="Remove" onClick={() => remove.mutate(p.id)}><Trash2 /></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          );
        })}
        <Panel>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!item) return; insert.mutate({ category: "Other", item, sort: parts.length }); setItem(""); }}>
            <Input className="max-w-md" placeholder="Add a part…" value={item} onChange={(e) => setItem(e.target.value)} />
            <Button type="submit">Add part</Button>
          </form>
        </Panel>
      </div>
    </>
  );
}
