# Track audit checklist

Coordination record for track that looks like a real railway's, after the audit of 2026-12-31. It is not a Railspike artifact and approves no implementation. Each item is its own Railspike cycle. Requested by Ilya on 2026-12-31 ("please save options b and c for later once we're done with lights"; then "lights/signals"). Approver: Ilya; no delegation.

Options A, B and C are those of [track_audit Step 1](./track_audit/track_audit_step1_solution_assessment.md). Option A is item 1. Options B and C are items 2 and 3.

## Resume here

Next: item 1 `track_audit` (staged), Step 2 approved 2026-12-31; Step 3 next. Items 2 and 3 wait for the signals work ([signal blocks checklist](./signal_blocks_checklist.md)) to be merged. Last session: 2026-12-31.

## Items

- [ ] **1. `track_audit`** (staged) — Option A. Turnout parts at the ten bare turnouts on the Middle Board and the Lake line. No track moves. [Plans](./track_audit/track_audit_step1_solution_assessment.md)
  - Status: Steps 1 and 2 approved 2026-12-31 · not built
- [ ] **2. `bridge_wye`** (staged) — Option B's second half. The Bridge switch's two ends move onto the outer loop's east straight and meet as a wye before the bridge. [Mockup](./track_audit/track_audit_option_b.png)
  - Waits for: the signals work merged, because the signal posts by the Bridge switch move.
  - [ ] The bridge route's out leg and back leg share a short straight before the bridge.
  - [ ] The first hour changes once: run `tools/hour.py` before and after.
  - [ ] Trees between the outer loop and the bridge move.
- [ ] **3. `gentle_turnouts`** (staged, more than one cycle) — Option C. A standard turnout with a wider curve and a straight frog, at about half today's angle.
  - Waits for: item 2, and Ilya's decision that the sectional toy-track look may go. Step 1 did not recommend it.
  - [ ] Every junction gets about twice as long: plan the depot table and both bridge ends again.
- MVP line: item 1. Items 2 and 3 are candidates, not commitments.

## Decisions so far

- Option A first, on its own; B and C after the signals work (Ilya, 2026-12-31).

## Later, not planned

- A car of straight before each depot ladder, and between road 2's opposite curves (audit items 3 and 4). The depot's back edge has no spare length.
- Easing into curves (audit item 7).

*— Claude · 2026-12-31 UTC · Model: claude-fable-5-2*
