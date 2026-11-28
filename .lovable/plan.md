# Mobile-first refresh of the whole app

Rework every screen so it feels built for a phone first (in the workshop, one hand, gloves on), then scales up cleanly to tablet and desktop. No features are removed; your data stays as is.

## What is wrong today (from the review)

- Parts, Joints and Shopping are wide tables (640–760px minimum) that force sideways scrolling on phones.
- The header crams six links plus email and Sign out, wrapping into two or three rows on a phone.
- Edits save silently when you leave a field: no "Saved" confirmation and no error if a save fails.
- Pages show empty while data loads, with no loading or error state.
- Number fields open the full keyboard on phones; tap targets (32px fields, small checkboxes) are below the 44px comfort size.
- Removing a part happens instantly with no undo.

## Navigation

- Phone: a fixed bottom tab bar with Overview, Parts, Plan, Shopping, and a "More" sheet for Joints, Torque calc, Export PDF and Sign out. Respects the phone's home-bar safe area.
- Tablet and desktop: the current top bar, kept on one line, with the account in a small menu.

## Screen by screen

- Overview: stat cards stacked on phone, three across from tablet; "Next up" steps can be ticked right there; Export moves into the menu on phone.
- Parts: each part becomes a card on phone (name, qty, price, phase and status as large tappable pickers, paid amount with a number keypad); a table again from tablet up. Sticky filter chips by category and status at the top. Remove asks for confirmation with an Undo toast.
- Build plan: phases collapse into expandable sections with a progress count; the current phase opens by default. Larger checkboxes; notes open in a roomy text box instead of a thin field.
- Shopping: per-phase summary as a swipeable row on phone; items as compact cards with line totals; a "Mark ordered" quick action per item.
- Joints: one card per joint on phone grouped Left/Right, with torque "OK / Too weak" badge at the top of each card; table from tablet up.
- Torque calc: result pinned above the inputs on phone so it updates in view as you type; "Apply to joint" button that copies the result into a chosen joint.
- Sign-in screen: full-height, single column, larger buttons.

## Across the app

- Small "Saving… / Saved" indicator and a toast when a save fails, with changes shown instantly and rolled back on failure.
- Skeleton placeholders while loading; a retry message if loading fails.
- Number keypad on numeric fields, 44px minimum tap targets, visible focus rings, labels on every field for screen readers.
- Prices formatted consistently ($1,153) everywhere.
- Installable to the phone home screen (app name, icon, standalone display).

## Technical details

- New `useIsMobile`-free approach: CSS breakpoints (`md:`) switch card vs table layouts; no JS width checks to avoid hydration flicker.
- Shared components: `BottomNav`, `MoreSheet` (shadcn Sheet), `PartCard`, `JointCard`, `SaveStatus`, `PageSkeleton`, `ConfirmRemove`.
- `useUpdate/useInsert/useRemove` in src/lib/data.ts get optimistic updates with rollback and toast errors (sonner); global mutation counter drives the save indicator.
- Inputs: `inputMode="decimal"`/`"numeric"`, `h-11` on mobile, `md:h-9`.
- Shared `usd()` formatter moved into src/lib/calc.ts with a test.
- Safe-area padding via `env(safe-area-inset-bottom)`; main content gets bottom padding for the tab bar.
- Web app manifest in public/ plus head links in __root.
- Verify with Playwright at 390×844, 820×1180 and 1280×800.

## Optional ideas

- Offline queueing of edits for a garage with poor signal.
- Dark/light toggle (currently dark-only by design).
