import type { jsPDF as JsPDF } from "jspdf";
import { budget, budgetByPhase, parseQty } from "./calc";
import type { Joint, Part, Step } from "./data";
import { PHASES } from "./seed";

/** Builds the full plan with current status. Pass the jsPDF class (loaded in the browser). */
export function buildPlanPdf(Ctor: typeof JsPDF, parts: Part[], steps: Step[], joints: Joint[]) {
  const doc = new Ctor({ unit: "mm", format: "a4" });
  let y = 18;
  const line = (text: string, size = 10, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    for (const l of doc.splitTextToSize(text, 180) as string[]) {
      if (y > 282) { doc.addPage(); y = 18; }
      doc.text(l, 15, y);
      y += size * 0.5;
    }
  };
  const b = budget(parts);
  const done = steps.filter((s) => s.done).length;
  line("Humanoid Build Plan", 18, true); y += 2;
  line(`Goal: pose and move slowly. Progress: ${done}/${steps.length} steps. Budget estimate $${b.low}–$${b.high}, spent $${b.spent}.`);
  y += 4;
  PHASES.forEach((name, i) => {
    line(`Phase ${i + 1}: ${name}`, 12, true);
    for (const s of steps.filter((s) => s.phase === i + 1)) {
      line(`[${s.done ? "x" : " "}] ${s.title}${s.notes ? ` — ${s.notes}` : ""}`);
    }
    y += 2;
  });
  line("Shopping list by phase", 14, true);
  const byPhase = budgetByPhase(parts);
  PHASES.forEach((name, i) => {
    const rows = parts.filter((p) => p.phase === i + 1);
    const t = byPhase[i] ?? { low: 0, high: 0, spent: 0 };
    line(`Phase ${i + 1}: ${name} — $${t.low}–$${t.high}${t.spent ? `, spent $${t.spent}` : ""}`, 11, true);
    if (!rows.length) line("Nothing to buy");
    for (const p of rows) {
      const [lo, hi] = parseQty(p.qty);
      line(`  ${p.item} · qty ${p.qty} · $${p.est_low * lo}–$${p.est_high * hi}`);
    }
  });
  y += 3;
  line("Parts", 14, true);
  for (const p of parts) {
    line(`${p.category} · ${p.item} · qty ${p.qty} · $${p.est_low}–${p.est_high} each · ${p.status}${p.actual != null ? ` · paid $${p.actual}` : ""}`);
  }
  y += 3;
  line("Joints", 14, true);
  for (const j of joints) {
    line(`${j.name}: ${j.servo_model} (ID ${j.servo_id ?? "–"}), needs ${j.needed_torque ?? "?"} kg·cm, rated ${j.chosen_torque} kg·cm, limits ${j.min_angle}° to ${j.max_angle}°`);
  }
  return doc;
}
