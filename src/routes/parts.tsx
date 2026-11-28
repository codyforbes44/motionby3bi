import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { PageTitle, Panel, QueryState, fieldCls, selectCls } from "@/components/AppShell";
import { ConfirmRemove } from "@/components/ConfirmRemove";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { budget, usd } from "@/lib/calc";
import { PHASES } from "@/lib/seed";
import { partsQuery, useInsert, useRemove, useUpdate, type Part } from "@/lib/data";

type Search = { cat?: string | undefined; status?: string | undefined };

export const Route = createFileRoute("/parts")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    cat: typeof s["cat"] === "string" ? s["cat"] : undefined,
    status: typeof s["status"] === "string" ? s["status"] : undefined,
  }),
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

function Chip({ active, children, search }: { active: boolean; children: string; search: Search }) {
  return (
    <Link to="/parts" search={search} className={`inline-flex h-9 shrink-0 items-center rounded-full border px-3 text-sm capitalize ${active ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
      {children}
    </Link>
  );
}

function Parts() {
  const { cat, status } = Route.useSearch();
  const q = useQuery(partsQuery);
  const parts = q.data ?? [];
  const update = useUpdate("parts");
  const insert = useInsert("parts");
  const remove = useRemove("parts");
  const [item, setItem] = useState("");
  const allCats = [...new Set(parts.map((p) => p.category))];
  const shown = parts.filter((p) => (!cat || p.category === cat) && (!status || p.status === status));
  const cats = allCats.filter((c) => shown.some((p) => p.category === c));
  const total = budget(parts);

  const set = (p: Part, patch: Record<string, unknown>) => update.mutate({ id: p.id, patch });
  const del = (p: Part) => {
    remove.mutate(p.id);
    toast(`Removed ${p.item}`, { action: { label: "Undo", onClick: () => insert.mutate({ ...p }) } });
  };
  const qty = (p: Part) => <Input aria-label={`Quantity of ${p.item}`} className={`${fieldCls} w-full md:w-20`} defaultValue={p.qty} onBlur={(e) => e.target.value !== p.qty && set(p, { qty: e.target.value })} />;
  const paid = (p: Part) => <Input aria-label={`Paid for ${p.item}`} className={`${fieldCls} w-full md:w-24`} type="number" inputMode="decimal" defaultValue={p.actual ?? ""} placeholder="$"
    onBlur={(e) => { const v = e.target.value === "" ? null : Number(e.target.value); if (v !== p.actual) set(p, { actual: v }); }} />;
  const phase = (p: Part) => (
    <select aria-label={`Phase of ${p.item}`} className={selectCls} value={p.phase} onChange={(e) => set(p, { phase: Number(e.target.value) })}>
      {PHASES.map((n, i) => <option key={n} value={i + 1}>{i + 1}. {n}</option>)}
    </select>
  );
  const stat = (p: Part) => (
    <select aria-label={`Status of ${p.item}`} className={`${selectCls} capitalize`} value={p.status} onChange={(e) => set(p, { status: e.target.value })}>
      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  );

  return (
    <>
      <PageTitle kicker={`Est. ${usd(total.low)}–${usd(total.high)} · spent ${usd(total.spent)}`} title="Parts" />
      <div className="sticky top-14 z-10 -mx-4 mb-4 grid gap-2 bg-background/90 px-4 py-2 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Chip active={!cat} search={{ status }}>All</Chip>
          {allCats.map((c) => <Chip key={c} active={cat === c} search={{ cat: c, status }}>{c}</Chip>)}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Chip active={!status} search={{ cat }}>Any status</Chip>
          {STATUSES.map((s) => <Chip key={s} active={status === s} search={{ cat, status: s }}>{s}</Chip>)}
        </div>
      </div>
      <QueryState pending={q.isPending} error={q.error} retry={() => q.refetch()}>
        <div className="grid gap-4">
          {cats.length === 0 && <Panel><p className="text-sm text-muted-foreground">No parts match these filters.</p></Panel>}
          {cats.map((c) => {
            const rows = shown.filter((p) => p.category === c);
            const sub = budget(rows);
            return (
              <section key={c} aria-label={c}>
                <div className="mb-2 flex items-baseline justify-between gap-3 px-1">
                  <h2 className="min-w-0 font-semibold">{c}</h2>
                  <span className="shrink-0 font-mono text-sm text-muted-foreground">{usd(sub.low)}–{usd(sub.high)}</span>
                </div>
                <ul className="grid gap-3 md:hidden">
                  {rows.map((p) => (
                    <li key={p.id} className="rounded-lg border bg-card p-4 shadow-panel">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                        <div className="min-w-0">
                          <p className="font-medium">{p.item}</p>
                          {p.notes && <p className="mt-0.5 text-xs text-muted-foreground">{p.notes}</p>}
                          <p className="mt-1 font-mono text-xs text-primary">{usd(p.est_low)}–{usd(p.est_high)} each</p>
                        </div>
                        <ConfirmRemove name={p.item} onConfirm={() => del(p)} />
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <label className="grid gap-1 text-xs text-muted-foreground">Qty{qty(p)}</label>
                        <label className="grid gap-1 text-xs text-muted-foreground">Paid{paid(p)}</label>
                        <label className="grid gap-1 text-xs text-muted-foreground">Phase{phase(p)}</label>
                        <label className="grid gap-1 text-xs text-muted-foreground">Status{stat(p)}</label>
                      </div>
                    </li>
                  ))}
                </ul>
                <Panel className="hidden overflow-x-auto md:block">
                  <table className="w-full text-sm">
                    <thead className="text-left font-mono text-xs uppercase text-muted-foreground">
                      <tr><th className="py-1">Item</th><th>Qty</th><th>Unit est.</th><th>Paid</th><th>Phase</th><th>Status</th><th /></tr>
                    </thead>
                    <tbody>
                      {rows.map((p) => (
                        <tr key={p.id} className="border-t align-top">
                          <td className="py-2 pr-3"><div>{p.item}</div>{p.notes && <div className="text-xs text-muted-foreground">{p.notes}</div>}</td>
                          <td className="py-2 pr-3">{qty(p)}</td>
                          <td className="whitespace-nowrap py-2 pr-3 font-mono">{usd(p.est_low)}–{usd(p.est_high)}</td>
                          <td className="py-2 pr-3">{paid(p)}</td>
                          <td className="w-40 py-2 pr-3">{phase(p)}</td>
                          <td className="w-28 py-2 pr-3">{stat(p)}</td>
                          <td className="py-2"><ConfirmRemove name={p.item} onConfirm={() => del(p)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Panel>
              </section>
            );
          })}
          <Panel>
            <form className="grid gap-2 sm:flex" onSubmit={(e) => { e.preventDefault(); if (!item.trim()) return; insert.mutate({ category: "Other", item: item.trim(), sort: parts.length }); setItem(""); }}>
              <Input aria-label="New part name" className={`${fieldCls} sm:max-w-md`} placeholder="Add a part…" value={item} onChange={(e) => setItem(e.target.value)} />
              <Button className="h-11 md:h-9" type="submit">Add part</Button>
            </form>
          </Panel>
        </div>
      </QueryState>
    </>
  );
}
