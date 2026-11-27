# Humanoid Build Tracker

An app for finishing the metal-pipe-frame humanoid so it can pose and move slowly. It brings your parts lists together into a single checklist, adds a step-by-step build plan with progress tracking, and exports everything as a document.

## The build plan (content shipped in the app)

Phase 1: Measure and decide (week 1)
- Weigh each limb section and measure lever lengths from every hinge.
- Work out the torque each joint needs, with a 1.5–2× margin. The app includes a torque calculator for this.
- Settle the joint count: 12 joints to start (hips, knees, ankles, shoulders, elbows), with up to 18 later.

Phase 2: Order parts (about $500–1,200)
- Motors: 10–14 STS3215 (~30 kg·cm) and 4–6 STS3250 (~50 kg·cm) for hips and knees. About $300–600.
- Electronics: ESP32, servo bus adapter, BNO085 balance sensor, voltage converters, wiring, XT60 plugs and a fuse. About $60–120.
- Power: 3S–4S battery (5000–10000 mAh) with protection, plus a balance charger. About $60–120.
- Mechanical: brackets and horns, bolts, cable ties, optional feet. About $60–150.

Phase 3: Mechanical fit
- Design or 3D-print brackets that couple each servo to its existing hinge.
- Reinforce the lower-body mounts, since the frame is heavy.

Phase 4: Wiring and power
- Lay out a 12V servo bus and a 5V logic supply, each fused and fitted with a main switch.
- Use heavy-gauge wire for the servo runs, and give every servo an ID label.

Phase 5: Test one limb at a time
- Bench-test each servo, then build one arm, then one leg.
- Set safe angle limits for every joint.

Phase 6: Full body and motion
- Write ESP32 control code using the Feetech servo library.
- Add saved poses and slow, smooth moves between them.
- Optional later step: control from a Pi or PC.

## App screens

- Overview: overall progress, budget spent against estimated, and the next steps to do.
- Parts: your CSV items without the duplicates, each with quantity, price range, actual price paid, and a status of needed, ordered or received. Subtotals per category.
- Build plan: the six phases above as checklists, with a notes field on each step.
- Joints: one row per joint with its servo model, ID, needed torque, chosen torque and angle limits.
- Torque calculator: enter a limb's mass and length to get the torque it needs and a suggested servo.
- Export: download the full plan with its current status as a PDF.

## Technical details

- Enable Lovable Cloud with tables for parts, plan steps and joints, seeded from the uploaded CSVs and the phases above.
- Add email sign-in so only you can edit your build. Grant row access to the owner only.
- Torque calculation: torque (kg·cm) = mass (kg) × distance to centre of mass (cm) × margin. Covered by unit tests.
- Generate the PDF in the browser from the stored data.
- Visual direction: dark industrial workshop look, with a monospace accent font and amber highlights.

## Optional ideas
- Photo uploads for each build step.
- A pose editor that exports ESP32 code.
