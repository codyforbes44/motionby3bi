import { describe, expect, it } from "vitest";
import { budget, parseQty, requiredTorque, suggestServo } from "@/lib/calc";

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
