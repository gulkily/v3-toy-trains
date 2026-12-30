> **Feature plan:** [Step 1](./signal_blocks_step1_solution_assessment.md) · [Step 2](./signal_blocks_step2_feature_description.md) · [Step 3](./signal_blocks_step3_development_plan.md) · [Step 4](./signal_blocks_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 1 written 2026-12-29; revised 2026-12-29 after Ilya clarified the bug; revised again 2026-12-29 after Claude's review, which Ilya agreed with ("i agree with your revisions"); approved 2026-12-29 by Ilya ("approved step 1"), Option A with the review revisions

Epic: item 1 of the [signal blocks checklist](../signal_blocks_checklist.md), which lists Options B and C as later items.

## Original Query

2026-12-29: "please look for the 6 latest screenshots in onedrive\pictures and identify the bug with the signaling system and write step 1 for fixing it" (`Screenshot 2026-12-29 165645.png`, `165701.png`, `165710.png`, `165716.png`, `165723.png`, `165736.png`).

(Clarification, 2026-12-29:) "basically the bug is that the light turns green while the truck is still on the tracks as it's jumping off, and also the truck's jumping off the tracks switches the signal to green even though the green train just entered that segment"

## Revised direction (2026-12-29)

The first draft (`7e14cad`) focused mainly on fixed-distance `BLOCK = 7` vs. signal-to-signal blocks and dropped inner-loop signals. Re-tracing the exact pickup lift-off sequence in the running code confirmed the exact two defects Ilya described, both reproducing cleanly on `origin/main` (`7c896b7`). This revision centres the assessment and recommendation on those two defects (Option A), while keeping true signal-to-signal blocks and restored inner-loop signals available as Option B.

## Review revision (2026-12-29)

Claude checked this plan against `origin/main` (`7c896b7`) with a separate 12-minute headless run that logged the pickup's state and every lamp change. Both defects reproduced with the same times as below. Ilya agreed with the review's three additions, now written into this plan:

1. **A vehicle never obeys a signal its own nose has passed.** Moving "has passed the signal" to the nose in `coming(o)` alone would let a standing train turn its own signal red and then wait at it forever. The train's own search for red signals (`blockAhead()`), the pickup's (`stepRail()`) and `coming(o)` must use the same nose point. Step 3 tests this by name.
2. **`T.onRail` is never cleared.** It is not a one-frame slip: after the first lap it stays `true` for the rest of the run.
3. **Lamps refresh on events, not on every step.**

The review did not re-check the secondary block-length numbers (the 744 passings). It also separates the level crossing from its protecting signal, which the text below called by the same name.

## Problem

When the hi-rail pickup finishes a rail lap and jumps off the tracks at a level crossing (in the screenshots, the inner-loop crossing protected by signal `inner` `s = 48.0`; the same happens at the outer-loop crossing protected by signal `outer` `s = 75.0`), two bugs combine to switch the protecting signal to **green** at the wrong time:

1. **The signal turns green while the pickup is still on the tracks jumping off.**
   - Right after `stepRail()` finishes lifting the guide wheels (`m.ph === 'up'`, `f >= 1`), the pickup switches to its exit road path (`path(b)`) starting dead-centre on the rails (`T.d = 0`, `T.vel = 0`, `z.d0 = 0`).
   - `step()` sets `T.onTrack = m.zones.some(z => T.d > z.d0 + .01 && T.d < z.d1 + .3)`. Because `T.d` accelerates from `0` at `TACC = 0.8`, `T.d <= 0.01` for **9 frames (`0.15 s`)**, during which **`T.onTrack` drops to `false`** and the pickup disappears from `railUsers()` while sitting right on top of the rails. Because `updateSignals()` runs every `0.15 s` (`sigT`), it fires inside that blackout and flips the protecting signal from **red to green** while the truck is still on the tracks (letting a waiting train start rolling into the segment).
   - Even after `T.d > 0.01` restores `T.onTrack = true`, `trainAhead()` only checks whether the pickup's **centre** is within `1.05` of track centre (`Math.hypot < 1.05`). Because the pickup is `0.84` long, `trainAhead()` stops seeing it around `T.d ≈ 1.25` — **before** `T.onTrack` even turns `false` at `T.d ≈ 1.30` and while the truck's rear bumper is still right at the edge of the crossing planks (`Screenshot 2026-12-29 165736.png`).
2. **When the pickup clears (or drops out), the signal switches to green even though the following train has already entered that segment.**
   - `tr.T.s` is the **centre** of the lead car (`CAR_LEN = 1.15`, half-length `0.575`), not its nose.
   - A train waiting at a red signal stops at `tr.red - RED_STOP` (`RED_STOP = 0.4`), leaving its locomotive nose already `0.175` units **past** the signal post — and once the signal flashes green (during the lift-off blackout or as the pickup exits), the train rolls further into the segment.
   - `coming(o)` in `trainAhead()` excludes any vehicle with `at.s - s0 <= 0` (lead-car centre at or behind the signal). So even after Green's locomotive nose has clearly entered the segment past the post, `coming(Green)` still hides Green from `trainAhead()`. With the pickup gone and Green excluded, the signal flips straight to **green** (and stays green for up to another `0.15 s` polling tick after Green's centre crosses `s0`).
3. **(Found in review.) The pickup stays "on the rails" for good after its first lap.**
   - `T.onRail` is set `true` in `stepRail()` and never set back: the one `T.onRail = false` (end of `ph === 'up'`) is overwritten by `T.onRail = true` on the next line.
   - `T.onRail` drives the beacon (`stepTruck()`), the dashboard rail lamp, the Pickup row's colour and the front-wheel steering (`steer = T.onRail ? 0 : …`). So after the first lap the beacon keeps flashing on the road and the front wheels no longer steer. `T.save()` stores the flag, so kept layouts carry it too.

*(Secondary finding noted in the same screenshots: `updateSignals()` uses fixed `BLOCK = 7` / `BLOCK * 2 = 14` distances rather than signal-to-signal blocks, and overhead wire masts knocked out 3 of 6 regular inner-loop signals, leaving a `21.35`-unit span past Hillside Halt. Option B addresses that too if wanted.)*

## What the page does today

Checked at `7c896b7` (`origin/main`), by stepping the deterministic simulation (`dt = 1/60 s`) at 45 km/h. Lengths are in board units; a train car is `1.15` long (`0.575` half-length), the pickup is `0.84` long (`0.42` half-length).

- **Pickup lift-off blackout (`t = 63.750` to `64.000 s`, first inner-loop lift-off at `inner` `s = 48.0`):**
  - At `63.733 s`, `m.ph === 'up'` ends (`onTrack = true`, signal **red**, pickup at `(-10.94, 0.33)`).
  - From `63.750 s` (`T.d = 0.0002`) to `63.883 s` (`T.d = 0.0100`), `T.onTrack` drops to **`false`** while the pickup sits dead-centre on the crossing.
  - At `63.850 s`, `updateSignals()` fires during the blackout and switches `inner` `s = 48.0` from **red to green**; it stays **green** for `0.167 s` until `64.017 s`, when it flips back to **red**.
  - At `65.517 s` (`T.d = 1.275`, `pos = (-12.04, -0.31)`), `trainAhead()` clears `inner` `s = 48.0` to **green** even while `T.onTrack` is still `true` (centre distance `1.21 > 1.05`, rear bumper still at the crossing edge).
  - **5 of 5 lift-offs** in 30 simulated minutes (3 on `inner` `s = 48.0`, 2 on `outer` `s = 75.0`) reproduced the same `T.onTrack = false` blackout and false clear while the pickup was on the tracks.
  - *(Review run.)* The early clear is not only a lift-off fault: when the pickup simply drives across the same crossing (`359.517 s`, `T.d = 7.13`), signal `inner` `s = 48.0` goes **green** one frame before `T.onTrack` turns `false` (`T.d = 7.15`).
  - *(Review run.)* `T.onRail`: `false` until the first lap begins (`23.467 s`), then `true` at all 59 pickup state changes logged after `70 s` in the 12 minutes, including every time it stood parked.
- **Train nose vs. centre and polling lag (30 simulated minutes at 45 km/h):**
  - **11 stops** left a train's front bumper protruding `0.175` units past a red signal post (`RED_STOP = 0.4 < 0.575`).
  - *(Review run.)* At `698.65 s` Green stood at signal `inner` `s = 48.0` with its lead-car centre at `47.6`; by `701.7 s` it had crept to `47.793` with the lamp still red, its nose `0.37` past the post.
  - Moving trains' noses travel up to **`0.575` units** past a green/yellow signal before `coming(o)` stops ignoring them, plus up to **`0.15 s`** until the next `updateSignals()` tick.
- *(Secondary — fixed `BLOCK` vs. signal spacing in 30 minutes, 744 passings: 19 passed yellow into an occupied block, 4 passed green into an occupied block, 17 passed green before a red next signal; `inner` has only 4 signals with a `21.35`-unit gap past Hillside Halt.)*

## Concepts touched

- **Signals and right of way** ([concepts](../../concepts/README.md)): changed in every option, to fix pickup crossing occupancy and nose-accurate stopping/triggering (and block logic in Options B and C).
- **Roads and level crossings**: `T.onTrack` boundary on crossing exits (`step()` / `path()`) fixed in every option.
- **Repeatable runs** (`tools/hour.py`): fixing the false green and nose stop changes train timing slightly, so the first hour's fingerprints change once; two runs must still match each other.
- **Meadows** (`verges`): untouched in Option A; tiny local clearance (`0.14`) around restored inner-loop posts in Options B and C. No tree moves in any option.

## The same in every option

- Eliminate the `T.onTrack = false` blackout when a path starts on a crossing (`z.d0 < 0.02`, after `ph === 'up'`) so the pickup never vanishes from `railUsers()` while sitting on the rails.
- Keep the pickup counted by `trainAhead()` until it is genuinely clear of the crossing (aligned with `T.onTrack`, accounting for the pickup's own length rather than clearing early while the rear bumper is still on the planks).
- Measure red-signal stopping (`RED_STOP`), signal passage (`coming(o)`) and each vehicle's own search for red signals (`blockAhead()` for trains, the signal loop in `stepRail()` for the pickup) from the same point, the vehicle's **nose** (`at.s + halfLen`). Rule: a vehicle never obeys a signal its own nose has passed, so a standing train cannot hold itself at its own signal.
- Refresh lamps on events: at once when a vehicle's nose passes a signal post and when `railTruck.on` changes, with the `0.15 s` tick (`sigT`) kept for everything else. Not on every step, which would run the full lamp check 60 times a second instead of about 7 and costs most on phones. Together these mean a train stops clearly before a red post and a signal never switches to green while a train has already entered that segment.
- Clear `T.onRail` on every road and park step (as `T.onTrack` already is at the top of `step()`), so it is `true` only during a rail move and a kept layout that saved it `true` corrects itself on its first step.
- Keep `SAFE_GAP` spacing, `comingAt` / `hold` join rules, existing hooded lamps and all 140 trees unchanged.
- Verify with multi-hour simulations at 45, 70 and 100 km/h (plus `Park all`, `Stops` off, `AI` off, `tools/hour.py` repeatability and saved-layout reload) so no jam is introduced. The checks read the layout, not the code's own flags: no protecting lamp leaves red while any part of the pickup is within a train's width of a rail; no train stands with its nose past a red post; no vehicle stands still for more than a set time at a signal its nose has passed; `T.onRail` is `false` whenever the pickup is on a road or parked.

The options differ in whether we stop at this surgical fix or also overhaul fixed-distance blocks and the missing inner-loop signals in the same cycle.

## Option A: Targeted fix for pickup lift-off and train-entry signaling

**Effort: small, about two stages.**

Fix only the two bugs above:

1. **Continuous pickup crossing occupancy:** On any path starting on the rails (`z.d0 < 0.02`), hold `T.onTrack = true` from `T.d = 0` with no `z.d0 + 0.01` gap; align `trainAhead()`'s pickup clearance with `T.onTrack` (with enough exit margin that the rear bumper is clear of the crossing planks before the protecting signal can clear). Also fix `T.onRail`, which today is never cleared (Problem 3).
2. **Nose-accurate stopping, entry detection and immediate lamp refresh:** Use each vehicle's nose (`at.s + halfLen`) in `RED_STOP`, in `coming(o)` and in the vehicle's own search for red signals, so trains stop with their front bumper clearly behind a red signal and trigger red the instant their nose enters the segment past the post. Update signals at once when a nose crosses a signal or `railTruck.on` changes (on those events only, not every step), removing the `0.15 s` stale-green window.

- Pro: smallest, surgical fix matching the exact bug reported; lowest risk of unintended traffic delays or jams.
- Pro: `signals.length` stays 33, so kept layouts keep their saved lamps and no verge flowers move.
- Con: leaves fixed `BLOCK = 7` / `BLOCK * 2 = 14` and the 3 missing inner-loop signals as they are today (signals can still show yellow or green while a leading train is further down the same block before the next signal).

## Option B: Option A plus true signal-to-signal blocks and restored inner-loop signals

**Effort: small to medium, about three to four stages.**

Everything in Option A, plus replace fixed `BLOCK` / `BLOCK * 2` with two-pass signal-to-signal 3-aspect blocks (`red` = own block occupied up to the next signal, `yellow` = next signal is red, `green` = two blocks clear), and nudge the 3 dropped inner-loop signal candidates (`s = 3`, `21`, `39`) clear of the overhead wire masts so the inner loop has balanced blocks instead of a `21.35`-unit gap past Hillside Halt.

- Pro: fixes both the pickup lift-off / train-entry bug and the premature yellow / green-before-red aspect mismatches visible in frames `165710` and `165736`.
- Pro: keeps Hillside Halt dwells flowing without stalling traffic behind a 21-unit block.
- Con: larger scope; changes `signals.length` (33 to ~36) and lengthens red holds across bridges and the Depot switch (`east` `s = 26.05`), requiring explicit depot-road handling for `Park all` and heavier multi-hour jam verification.

## Option C: Option B plus caution braking on yellow

**Effort: medium, about four stages.**

Everything in Option B, plus trains and the pickup also slow down on yellow signals.

- Pro: most prototypical railway driving.
- Con: biggest change to train timing and Hillside Halt connections; well beyond the bug reported.

## Recommendation

Option A. It directly and cleanly fixes both halves of the bug you spotted — the signal never turns green while the pickup is jumping off or still clearing the crossing, and the signal never switches to green while a train has already entered that segment — with minimal risk and no layout or saved-lamp churn. Option B can follow as its own small cycle later if you also want signal aspects tied to full signal-to-signal block lengths.

Main risk: moving the red stopping point back by `~0.5` units (so the locomotive's nose stops before the post instead of protruding past it) slightly shifts where trains stand before switches and joins. Step 3 should check multi-hour runs at 45, 70 and 100 km/h plus `Park all`, `Stops` off, `AI` off and `tools/hour.py` repeatability to confirm no train stalls or clips a join.

Second risk (from the review): a train that comes to a stand for another reason (a station, a join, raising or lowering the pickup arm) with its nose past a post but its centre before it. If `coming(o)` moves to the nose and the train's own red-signal search does not, that train turns its own signal red and never leaves. The shared nose point and the named test above cover this.

## Questions, with the answer I'd assume

1. "Do you want the surgical fix (Option A) now, or should we also include true signal-to-signal blocks and the missing inner-loop signals in the same cycle (Option B)?" Assumed: Option A now, keeping the fix focused on the pickup jump-off and train-entry bug.
2. "How far clear of the crossing should the pickup's rear bumper be before the protecting signal can clear?" Assumed: fully off the wooden crossing planks (about `0.5` units past the rail clearance zone, so the whole truck is clearly on the dirt road).
3. "Should trains stop with a small visible gap between their front bumper and the red signal post (about `0.3` units)?" Assumed: yes — stops the nose clearly before the post, and guarantees a stopped train can never trigger or bypass its own signal.

*— Antigravity · 2026-12-29 UTC*

*— Revised by Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
