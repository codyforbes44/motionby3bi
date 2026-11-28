# Phase shopping list

A new "Shopping" page that groups your parts by the build phase where you first need them, with an estimated price range and amount spent for each phase, plus a grand total.

## How parts map to phases (starting assignment, editable)

- Phase 1 Measure and decide: no purchases (a kitchen or luggage scale and tape measure if you lack them).
- Phase 3 Mechanical fit: brackets/horns/aluminum stock, hardware, optional feet, plus all servos (STS3215 and STS3250), since they are fitted here.
- Phase 4 Wiring and power: ESP32, bus adapter, buck converters, wiring/XT60/fuse, battery, balance charger.
- Phase 5 Test one limb at a time: IMU (BNO085), needed once balance and limb testing start.
- Phases 2 and 6: no new parts (Phase 2 is the ordering step itself; Phase 6 is software).

## What you will see

- One section per phase: each item with quantity, price each, estimated line total (low–high), status and amount paid.
- A phase subtotal (estimated low–high and spent) on each section header, and a phase with nothing to buy shows "Nothing to buy".
- A summary strip at the top: total per phase side by side and the overall estimate.
- On the Parts page, a new "Phase" dropdown on each item so you can move a part to a different phase.
- The PDF export gains a "Shopping list by phase" section with the same subtotals.

## Technical details

- Migration: add `phase integer not null default 2` to `parts`; update existing rows by item name to the mapping above. Seed data in src/lib/seed.ts gets a `phase` per part.
- Add pure `budgetByPhase(parts)` in src/lib/calc.ts reusing `budget()`, with tests in src/test/calc.test.ts (subtotals per phase, empty phases return zero).
- New route src/routes/shopping.tsx and a nav link in AppShell.
