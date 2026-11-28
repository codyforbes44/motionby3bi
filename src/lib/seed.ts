// Starting data from the uploaded parts lists and the approved build plan.
export const SEED_PARTS = [
  { phase: 3, category: "Actuators", item: "Feetech/Waveshare STS3215 12V serial bus servo (~30 kg·cm)", qty: "10–14", est_low: 15, est_high: 22, notes: "Arms, elbows, ankles, lighter joints. Feedback + daisy-chain." },
  { phase: 3, category: "Actuators", item: "Higher-torque serial servo (STS3250 or equivalent ~50 kg·cm)", qty: "4–6", est_low: 40, est_high: 70, notes: "Hips & knees only." },
  { phase: 4, category: "Electronics", item: "ESP32 (optional Pi later)", qty: "1–2", est_low: 8, est_high: 15, notes: "Real-time control." },
  { phase: 4, category: "Electronics", item: "Serial bus servo driver/adapter (TTL)", qty: "1–2", est_low: 5, est_high: 15, notes: "For STS-style servos." },
  { phase: 5, category: "Electronics", item: "IMU (BNO085 or MPU6050)", qty: "1", est_low: 10, est_high: 25, notes: "Balance sensing." },
  { phase: 4, category: "Electronics", item: "Buck converters / power distribution", qty: "2–3", est_low: 5, est_high: 10, notes: "Stable 12V / 5V." },
  { phase: 4, category: "Electronics", item: "Wiring, connectors, XT60, fuse", qty: "—", est_low: 20, est_high: 40, notes: "Heavy gauge for servos." },
  { phase: 4, category: "Power", item: "3S–4S LiPo or Li-ion pack (5000–10000 mAh)", qty: "1", est_low: 40, est_high: 80, notes: "Match servo voltage; include BMS/protection." },
  { phase: 4, category: "Power", item: "Balance charger", qty: "1", est_low: 20, est_high: 40, notes: "" },
  { phase: 3, category: "Mechanical", item: "Custom brackets / horns / aluminum stock", qty: "—", est_low: 30, est_high: 80, notes: "Adapt servos to existing hinges (3D print or fab)." },
  { phase: 3, category: "Mechanical", item: "Hardware (bolts, bearings, cable ties)", qty: "—", est_low: 20, est_high: 40, notes: "" },
  { phase: 3, category: "Mechanical", item: "Optional: simple feet/shoes or end effectors", qty: "—", est_low: 10, est_high: 30, notes: "" },
];

export const PHASES = [
  "Measure and decide",
  "Order parts",
  "Mechanical fit",
  "Wiring and power",
  "Test one limb at a time",
  "Full body and motion",
];

export const SEED_STEPS: { phase: number; title: string }[] = [
  [1, "Weigh each limb section"], [1, "Measure lever length from every hinge to the limb's centre of mass"],
  [1, "Calculate required torque per joint with a 1.5–2× margin"], [1, "Confirm joint count: 12 to start, up to 18 later"],
  [2, "Order servos (STS3215 + STS3250)"], [2, "Order electronics: ESP32, bus adapter, IMU, converters, wiring"],
  [2, "Order battery with protection and balance charger"], [2, "Order bracket stock and hardware"],
  [3, "Design or 3D-print brackets coupling each servo to its hinge"], [3, "Reinforce lower-body mounts"], [3, "Fit all servos and check range of motion by hand"],
  [4, "Lay out fused 12V servo bus and 5V logic supply with a main switch"], [4, "Run heavy-gauge wire to servos"], [4, "Assign and label every servo ID"],
  [5, "Bench-test each servo"], [5, "Build and test one arm"], [5, "Build and test one leg"], [5, "Set safe angle limits per joint"],
  [6, "Write ESP32 control code with the Feetech servo library"], [6, "Save poses and add slow, smooth moves between them"], [6, "Optional: control from a Pi or PC"],
].map(([phase, title]) => ({ phase: phase as number, title: title as string }));

export const SEED_JOINTS = [
  ["Left hip pitch", "STS3250", 50], ["Right hip pitch", "STS3250", 50],
  ["Left hip roll", "STS3250", 50], ["Right hip roll", "STS3250", 50],
  ["Left knee", "STS3250", 50], ["Right knee", "STS3250", 50],
  ["Left ankle", "STS3215", 30], ["Right ankle", "STS3215", 30],
  ["Left shoulder", "STS3215", 30], ["Right shoulder", "STS3215", 30],
  ["Left elbow", "STS3215", 30], ["Right elbow", "STS3215", 30],
].map(([name, servo_model, chosen_torque], i) => ({ name: name as string, servo_model: servo_model as string, chosen_torque: chosen_torque as number, servo_id: i + 1 }));
