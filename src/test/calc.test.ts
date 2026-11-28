import { describe, expect, it } from "vitest";
import { budget, budgetByPhase, parseQty, requiredTorque, suggestServo, usd } from "@/lib/calc";

describe("torque sizing", () => {
  it("multiplies mass, distance and margin", () => {
    expect(requiredTorque(1.5, 10, 2)).toBe(30);
  });
  it("picks STS3215 up to 30 kg·cm", () => {
    expect(suggestServo(30)?.model).toBe("STS3215");
  });
  it("picks STS3250 between 30 and 50 kg·cm", () => {
    expect(suggestServo(31)?.model).toBe("STS3250");
  });
  it("suggests no hobby servo above 50 kg·cm", () => {
    expect(suggestServo(51)).toBeNull();
  });
});

describe("budget", () => {
  it("multiplies unit price ranges by quantity ranges", () => {
    expect(parseQty("10–14")).toEqual([10, 14]);
    const b = budget([
      { qty: "10–14", est_low: 15, est_high: 22, actual: 200 },
      { qty: "—", est_low: 20, est_high: 40, actual: null },
    ]);
    expect(b).toEqual({ low: 170, high: 348, spent: 200 });
  });
});

describe("budgetByPhase", () => {
  it("subtotals each phase and leaves empty phases at zero", () => {
    const r = budgetByPhase([
      { phase: 3, qty: "2", est_low: 10, est_high: 20, actual: 15 },
      { phase: 3, qty: "1", est_low: 5, est_high: 5, actual: null },
      { phase: 4, qty: "1", est_low: 40, est_high: 80, actual: null },
    ]);
    expect(r).toHaveLength(6);
    expect(r[2]).toEqual({ low: 25, high: 45, spent: 15 });
    expect(r[3]).toEqual({ low: 40, high: 80, spent: 0 });
    expect(r[0]).toEqual({ low: 0, high: 0, spent: 0 });
  });
});

describe("usd", () => {
  it("rounds to whole dollars with separators", () => {
    expect(usd(1153)).toBe("$1,153");
    expect(usd(482.6)).toBe("$483");
  });
});
