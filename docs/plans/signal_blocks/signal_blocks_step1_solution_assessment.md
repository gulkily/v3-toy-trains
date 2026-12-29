> **Feature plan:** [Step 1](./signal_blocks_step1_solution_assessment.md) · [Step 2](./signal_blocks_step2_feature_description.md) · [Step 3](./signal_blocks_step3_development_plan.md) · [Step 4](./signal_blocks_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 1 written 2026-12-29; awaiting approval

## Original Query

2026-12-29: "please look for the 6 latest screenshots in onedrive\pictures and identify the bug with the signaling system and write step 1 for fixing it" (`Screenshot 2026-12-29 165645.png`, `165701.png`, `165710.png`, `165716.png`, `165723.png`, `165736.png`).

All six frames watch the Hill House curve signal on the inner loop (`inner`, `s = 48.0`):

1. `165645`: The Service train rolls past the signal toward the Hill House crossing and Hillside Halt; the signal is **red**, and the pickup approaches behind it.
2. `165701`: The Service train clears the crossing toward Hillside Halt; the pickup stops before the **red** signal.
3. `165710`: The Service train is at Hillside Halt — still inside this signal's block, with no signal between it and the Hill House curve — yet the signal turns **yellow**. Green enters from the right.
4. `165716`: The pickup proceeds past the **yellow** signal into the same block as the Service train; once the pickup passes the post, the signal turns **red**.
5. `165723`: The Service train is still leaving Hillside Halt; the pickup reaches the wooden crossing to lift off the rails, holding the signal **red** as Green slows for it.
6. `165736`: The pickup drives off the crossing onto the dirt road. The signal jumps straight from **red to green** even though the Service train has either not yet reached the next signal (`s = 12.0`, 21.35 ahead) or has only just entered the next block (leaving that next signal red). Green rolls across the signal with its locomotive nose already past the post while the lamp still shows **green**.

## Problem

Signals do not protect real signal-to-signal blocks, three inner-loop signals were silently dropped by overhead wire masts, and trains trigger and stop at signals by lead-car centre rather than nose.

1. **Fixed-distance aspects instead of signal-to-signal blocks.** `updateSignals()` checks `trainAhead(g.seg, g.s, BLOCK * 2)` against fixed distances (`BLOCK = SAFE_GAP + 3 = 7` for red, `BLOCK * 2 = 14` for yellow), ignoring where the next signal actually stands. Every regular block on the layout is at least `9` units long — and up to `21.35` on the inner loop — so a signal drops to **yellow** (and on long spans, **green**) while the leading vehicle is still inside its own block, and shows **green** while the very next signal is **red**.
2. **Missing signals on the inner loop.** Regular signals are placed every `9` units on the train's right (`0.62` from track centre), which on the clockwise inner loop is the same inside edge as the overhead wire masts (`0.78` from centre, `keepOut` radius `0.5`, checked at `r + 0.15 = 0.65`). Three of six regular candidates (`s = 3`, `21`, `39`) landed within `0.65` of a mast and were dropped without nudging, leaving only **4 signals** on the `57.35`-unit inner loop and a **`21.35`-unit** unprotected stretch from Hill House (`s = 48.0`) past Hillside Halt all the way to `s = 12.0`.
3. **Nose vs. centre offset and polling lag.** `tr.T.s` is the centre of the lead car (`CAR_LEN = 1.15`, half-length `0.575`), not its nose. Stopping at `RED_STOP = 0.4` leaves a stopped locomotive's front bumper `0.175` units past the red post. Likewise, `coming(o)` in `trainAhead()` ignores an arriving vehicle until `at.s > s0`, so a moving locomotive's nose travels `0.575` units past a green or yellow post — plus up to `0.15 s` until the next `updateSignals()` tick — before the lamp turns red.

## What the page does today

Checked at `7c896b7` (`origin/main`), by running the deterministic simulation for 30 simulated minutes at 45 km/h. Lengths are in board units; a car is `1.15` long (`1.33` with gap).

- **33 signals placed** across four running lines:
  - `outer` (length `87.99`): 11 signals; gaps between consecutive signals `3.85` to `9.20`.
  - `inner` (length `57.35`): **4 signals** (`s = 12.00`, `27.15`, `30.00`, `48.00`); gaps `2.85`, `15.15`, `18.00`, **`21.35`** (`s = 3`, `21`, `39` all dropped by mast `keepOut`).
  - `east` (length `94.64`): 8 signals; gaps `3.95` to `17.81` (long spans cross the bridge and depot neck).
  - `lake` (length `97.69`): 10 signals; gaps `4.69` to `18.00` (the `18.00` span crosses the lake bridge).
- **In 30 minutes at 45 km/h (744 signal passings, 0 passed at red):**
  - **19 times** a vehicle passed a **yellow** signal into a block already occupied by another vehicle before the next signal.
  - **4 times** a vehicle passed a **green** signal into an occupied block (including `inner` `s = 48.0` and `s = 30.0`).
  - **17 times** a vehicle passed a **green** signal while the very next signal ahead was **red**.
  - Across 59,400 one-second signal samples: **1,735** showed yellow with the signal's own block occupied, **446** showed green with its own block occupied, and **1,887** showed green while the next signal was red.
  - **11 stops** left a train's front bumper protruding past a red signal post; moving trains' noses passed up to `0.575` units (plus polling lag) beyond a non-red signal before it turned red.

## Concepts touched

- **Signals and right of way** ([concepts](../../concepts/README.md)): changed in every option, from fixed-distance `BLOCK` windows to signal-to-signal blocks and nose-accurate stopping/triggering.
- **Repeatable runs** (`tools/hour.py`): signal timing and stopping distances change, so the first hour's fingerprints change once; two runs must still match each other.
- **Meadows** (`verges`): untouched in Option A; in Options B and C, verges leave a `0.14` clearance around any restored inner-loop signal posts. Trees are placed before signals, so no tree moves in any option.
- **Kept layouts** (`lamps`): `load()` already checks `o.lamps[1].length === signals.length` and recomputes via `updateSignals()` when signal counts differ.

## The same in every option

- Keep `SAFE_GAP` spacing and the `comingAt` / `hold` join rule as a second safeguard.
- Keep the existing hooded single-lamp posts, three aspects (green / yellow / red) and `drawDiagram` dots.
- Keep all 140 trees in their current positions.
- Handle the Depot switch (`east` `s = 26.05`) cleanly when a train is parked on one depot road while another parks on a different road, so `Park all` cannot jam.
- Verify with multi-hour simulations at 45, 70 and 100 km/h (plus `Stops` off, `AI` off, `Park all`, `tools/hour.py` repeatability and saved-layout reload) to ensure no jam is introduced.

The options differ in whether the missing inner-loop signals are restored and whether trains also slow down for yellow signals.

## Option A: True signal-to-signal blocks and nose trigger only

**Effort: small, about two stages.**

Replace fixed `BLOCK` / `BLOCK * 2` in `updateSignals()` with a two-pass block calculation: for each signal `g`, walk along the currently set switches to the next signal `g1`; `g` is **red** if any vehicle occupies `[g, g1]`, **yellow** if `[g, g1]` is clear and `g1` is **red**, and **green** otherwise. Measure stopping (`RED_STOP`) and passage (`coming(o)`) from each vehicle's nose (`at.s + halfLen`), and update lamps immediately when a nose crosses a signal (or on a tighter cadence) so a train stops before the post and turns it red as its nose passes. Signal placement stays untouched.

- Pro: smallest change; `signals.length` stays 33, so kept layouts keep their saved lamps and no verge flower moves.
- Pro: eliminates 100% of premature yellow/green aspects, green-before-red mismatches, and nose-past-signal artefacts.
- Con: leaves the inner loop with only 4 signals and its `21.35`-unit gap past Hillside Halt. Because a real block holds traffic until the leader clears `s = 12.0` (instead of `7` units), trains and the pickup wait longer at the Hill House curve — especially when a passenger train holds up to 15 s at Hillside Halt for a connection.

## Option B: True blocks, nose trigger, and restore missing inner-loop signals

**Effort: small to medium, about three stages.**

Everything in Option A, plus fix `place()` so a signal candidate blocked by a nearby overhead wire mast (`keepOut`) nudges a short distance along the track (or stands on the outside of the loop) rather than being silently dropped. That restores the 3 missing inner-loop signals (near `s = 3` past Hillside Halt, `s = 21` approaching Pondside, and `s = 39` on the front straight), bringing the inner loop from 4 signals (max gap `21.35`) to 7 signals (max gap `~11`). Bridge spans on `east` and `lake` stay single-train blocks naturally, matching Charter Article 3.

- Pro: fixes every symptom shown in the six screenshots — true 3-aspect blocks, balanced inner-loop spacing matching the outer loop, and nose-accurate stopping and red-triggering.
- Pro: keeps Hillside Halt dwells and pickup laps flowing without stalling traffic behind a 21-unit block.
- Pro: no trees move, and no new driving states are added.
- Con: slightly larger than Option A; changes `signals.length` (33 to ~36), so older saved visits recompute their lamps on load (already handled) and a handful of verge flowers near the 3 new posts shift clear by `0.14`.

## Option C: Option B plus caution braking on yellow

**Effort: medium, about three to four stages.**

Everything in Option B, plus trains and the pickup also react to **yellow** signals — easing down to a caution speed (for example half cruise, or braking smoothly toward the next red signal) rather than running at full speed past yellow and braking only when the red signal comes into view.

- Pro: most prototypical railway driving — yellow signals govern train speed as well as informing the viewer, smoothing stops at 70 and 100 km/h.
- Con: changes driving dynamics significantly, increases knock-on delays (including Hillside Halt connections), and needs wider tuning and multi-speed testing.

## Recommendation

Option B. It directly resolves all three causes visible in the six screenshots (signal-to-signal 3-aspect blocks, the three missing inner-loop signals around Hillside Halt, and nose-accurate stopping and red-triggering), stays small and low-risk, and keeps Option C easy to add later if yellow-aspect speed control is wanted.

Main risk: longer red holds — especially at the Depot switch (`east` `s = 26.05` looking into `depot1` while `Park all` is bringing other trains into `depot2`/`depot3`), over the bridge spans, and at loop joins — can introduce a jam that fixed `BLOCK = 7` masked. Step 2 should define the exact depot-lead and join-block rules, and Step 3 should verify multi-hour runs at 45, 70 and 100 km/h plus `Park all`, `Stops` off and `AI` off before finishing.

## Questions, with the answer I'd assume

1. "When an inner-loop signal candidate lands near an overhead wire mast, should it nudge a short distance along the inside of the loop or stand on the outside of the track?" Assumed: nudge slightly along the track (staying on the train's right where clear, falling back to the left only if still blocked) so signals stay on a consistent side.
2. "Should bridge spans on the east and lake lines stay single-train blocks (no posts on the bridges themselves)?" Assumed: yes — that matches Charter Article 3 and keeps the bridges visually uncluttered.
3. "Should trains slow down for yellow signals in this cycle, or keep yellow advisory while obeying red?" Assumed: keep yellow advisory for now (Option B); caution braking stays available as a small follow-up if wanted.

*— Antigravity · 2026-12-29 UTC*
