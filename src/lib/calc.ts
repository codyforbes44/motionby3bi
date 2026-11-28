// Pure build math: torque sizing and budget ranges.

export type ServoSuggestion = { model: string; rated: number } | null;

export const SERVOS = [
  { model: "STS3215", rated: 30 },
  { model: "STS3250", rated: 50 },
] as const;

/** Required torque in kg·cm = mass (kg) × distance to centre of mass (cm) × safety margin. */
export function requiredTorque(massKg: number, distanceCm: number, margin: number): number {
  if (massKg <= 0 || distanceCm <= 0 || margin <= 0) return 0;
  return Math.round(massKg * distanceCm * margin * 10) / 10;
}

/** Smallest servo whose rated torque covers the need; null when hobby servos can't. */
export function suggestServo(neededKgCm: number): ServoSuggestion {
  for (const s of SERVOS) if (neededKgCm <= s.rated) return { model: s.model, rated: s.rated };
  return null;
}

/** "10–14" → [10, 14]; "1" → [1, 1]; "—" or blank → [1, 1]. */
export function parseQty(qty: string): [number, number] {
  const nums = qty.match(/\d+(\.\d+)?/g)?.map(Number) ?? [];
  const lo = nums[0] ?? 1;
  const hi = nums[1] ?? lo;
  return [lo, hi];
}

export type BudgetPart = { qty: string; est_low: number; est_high: number; actual: number | null };

/** Estimated low/high total (unit price × quantity range) and the sum actually spent. */
export function budget(parts: BudgetPart[]) {
  let low = 0, high = 0, spent = 0;
  for (const p of parts) {
    const [qLo, qHi] = parseQty(p.qty);
    low += p.est_low * qLo;
    high += p.est_high * qHi;
    spent += p.actual ?? 0;
  }
  return { low, high, spent };
}

/** Budget per build phase (1–6); phases with no parts return zeros. */
export function budgetByPhase<P extends BudgetPart & { phase: number }>(parts: P[], phases = 6) {
  return Array.from({ length: phases }, (_, i) => budget(parts.filter((p) => p.phase === i + 1)));
}

/** Whole-dollar price with thousands separators: 1153 → "$1,153". */
export function usd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}
