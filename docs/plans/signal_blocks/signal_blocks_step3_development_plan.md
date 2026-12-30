> **Feature plan:** [Step 1](./signal_blocks_step1_solution_assessment.md) · [Step 2](./signal_blocks_step2_feature_description.md) · [Step 3](./signal_blocks_step3_development_plan.md) · [Step 4](./signal_blocks_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 3 written 2026-12-29; approved 2026-12-29 by Ilya ("approved step 3")

Step 2 approval: commit `00d77f3`. No scope was added after it.

Storage changes: none. The kept layout keeps its format, its 33 lamps and its `TRACK` and `ROAD_KEY` checks.

Branch: `fix/signal-blocks`, which already holds this cycle's plans. Step 4 builds there and opens the PR from it.

## Completion Contract

- **Normal entry:** open the page and watch the pickup finish a lap of the inner loop.
- **Outcome:** the signal behind the pickup stays red until the pickup is off the planks. Trains stop with their nose about 0.3 before a red post. A lamp turns red as a nose passes it. The beacon is dark on the road.
- **Recovery:** a layout kept before the change opens and runs. A train kept with its nose past a red post moves on. A pickup kept as "on the rails" while on a road corrects itself on the first step.
- **Verification outside the page:** `tools/hour.py`, extended in Stage 1, run headless. Ilya's own look on his Windows computer, which the headless runs do not replace.
- **Release:** a PR for Ilya to merge. Ilya then runs `git pull` on the server.

## Key Risks

- **High risk: a train holds itself.** Impact: a train that stands with its nose past a post waits for good. Early validation: Stage 3 begins with a test that fails on purpose when only one of the three places moves to the nose. Mitigation: one shared nose function, used by all three.
- **Waiting trains stand 0.475 further back.** Checked for this plan, on `7c896b7`: no join or switch point newly falls under a waiting train at any of the 33 signals. Five tails come within 0.3 of a point: the Service train at `outer` 11.8, 21, 30 and 48, and Red at `outer` 66. In 22 other train-and-place pairs a waiting train already stands over a point today, and the existing `SAFE_GAP` and join rules handle that. Early validation: Stage 3 watches those five places in its run. Mitigation: none needed unless a train sticks there; then that stop point moves, not the post.
- **The first hour changes.** Impact: old fingerprints no longer match. Early validation: two runs match each other after every stage. Mitigation: Stage 5 records the new hour.
- **Lamp checks cost time on phones.** Early validation: Stage 1 counts today's checks. Mitigation: Stage 4 keeps the count within twice today's.

## Concepts touched

- Signals and right of way: changed in Stages 3 and 4; the entry in `docs/concepts/README.md` is corrected in Stage 5.
- Roads and level crossings: changed in Stage 2; entry corrected in Stage 5.
- Repeatable runs: `tools/hour.py` gains a fault list in Stage 1; entry updated in Stage 5.

## Stage 1

- Goal: a check that reads the layout and reports each fault, run on today's page so the reported failures are on record.
- Dependencies: none.
- Expected changes: `trainProbe` in `index.html` also reports each lamp's colour and post, each vehicle's nose, the pickup's `onTrack` and `onRail`, and a count of lamp checks. `tools/hour.py` gains a `faults` list beside `slips`, with four kinds: a protecting lamp not red while the pickup's body is within a train's width of a rail; a train standing with its nose past a red post; a vehicle standing over 60 seconds at a signal its nose has passed; the pickup "on the rails" while on a road or parked. It also gains options for the speed and for `Park all`, `Stops` off and `AI` off, set through the page's own controls.
- Verification approach: run 30 minutes on the unchanged rules. Expect faults of the first, second and fourth kinds, at the times Step 1 records (63.85 s, 701.7 s, and from the first lap on). Two runs match.
- Risks or open questions:
  - Impact: the wider probe changes the fingerprints. Validation: `mark()` in `hour.py` reads named fields only. Mitigation: add fields, change none.
- Canonical components/API contracts touched: `trainProbe`; `tools/hour.py` (`INIT`, `hourRun`, `run`). No second tool is added.

## Stage 2

- Goal: the pickup holds its signal for as long as it is on a crossing, and its rail flag is true only during a rail move.
- Dependencies: Stage 1.
- Expected changes: in `step`, `T.onRail` is cleared at the top, as `T.onTrack` is. `T.onTrack` is true from the first step of a path that starts on the rails, and stays true until the pickup's rear bumper is 0.5 past the end of the crossing zone. While the pickup is on a crossing, `trainAhead` counts it at the crossing's own track point, not at its body, so the lamp holds while the body moves away. `blockAhead` and `railBlock` keep using the body for `SAFE_GAP`.
- Verification approach: 30 minutes with Stage 1's check. No fault of the first or fourth kind. The second kind remains. No train stuck. Two runs match.
- Risks or open questions:
  - Impact: a train waits longer behind each crossing, by about a second. Validation: compare each train's laps in 30 minutes with Stage 1's run. Mitigation: shorten the 0.5 margin if laps drop.
  - Impact: a kept layout holds `onRail` as true. Validation: load one. Mitigation: the top-of-step clear corrects it.
- Canonical components/API contracts touched: `step`, `stepRail`, the `path` zones, `railTruck`, `railUsers`, `trainAhead`, `stepTruck`, `T.save` and `T.load` (read only).

## Stage 3

- Goal: every signal rule measures from the nose, and a vehicle never obeys a signal its nose has passed.
- Dependencies: Stage 2.
- Expected changes: one new function gives a vehicle's nose on its track (a train's lead-car centre plus half a car; the pickup's centre plus half its length). `coming` in `trainAhead`, the red-signal search in `blockAhead` (`tr.red`), and the signal loop in `stepRail` all use it. `RED_STOP` becomes the gap between nose and post, 0.3. `drive` and `tooLate` read `tr.red` as before.
- Verification approach: first write the self-hold test and see it fail with `coming` alone changed. The test stands a train with its nose past a post, at a station, at a join hold and at an arm stop, and requires it to leave. Then 30 minutes with Stage 1's check: no fault of any kind, no train stuck, and the five tails named in Key Risks cause no wait over 60 seconds. Two runs match.
- Risks or open questions:
  - Impact: a train holds itself. Validation: the test above, written first. Mitigation: the single shared function.
  - Impact: a signal that turns red late is passed more often, because the nose is nearer. Validation: count passed reds against Stage 2's run. Mitigation: `tooLate` already allows this case; report the count.
- Canonical components/API contracts touched: `trainAhead` (`coming`), `blockAhead`, `drive`, `tooLate`, `stepRail`, `RED_STOP`.

## Stage 4

- Goal: a lamp changes at once when a nose passes its post and when the pickup joins or leaves the rails.
- Dependencies: Stage 3.
- Expected changes: `drive` and `stepRail` note when a nose passes a post on its track. `stepTruck` notes when `railTruck.on` changes. Either one makes the next lamp check run in the same step, by setting `sigT` to zero. The timed check stays at 0.15 s. No check runs on every step.
- Verification approach: 30 minutes with Stage 1's check. A lamp is red in the same step in which a nose passes it. The lamp check count is no more than twice Stage 1's. Two runs match. A kept layout restores `sigT` and its lamps as before.
- Risks or open questions:
  - Impact: many trains passing posts raise the count. Validation: the count. Mitigation: one check a step at most, whatever the number of events.
- Canonical components/API contracts touched: `updateSignals`, `sigT`, `drive`, `stepRail`, `stepTruck`, `snapshot` and `restore` (read only).

## Stage 5

- Goal: the whole of Step 2's success criteria, the documents, and the PR.
- Dependencies: Stage 4.
- Expected changes: `docs/concepts/README.md` (the three entries above). The Step 4 summary and the index. No change to `index.html` unless a run fails.
- Verification approach: three simulated hours at each of 45, 70 and 100 km/h, then one hour each with `Park all`, `Stops` off and `AI` off: no faults, no train stuck, no page errors. The first hour twice: same fingerprints, recorded as the new hour. A layout kept by the page at `7c896b7` after 12 minutes opens in the new page and runs 10 minutes with no fault. Replay of the reported failure: the frames at the first lift-off (63 to 66 s) as screenshots, lamp red throughout. Then Ilya's own look on his computer, listed in the PR as pending until he reports.
- Risks or open questions:
  - Impact: a long run finds a jam that 30 minutes did not. Validation: these runs. Mitigation: fix in this stage if under 50 lines; otherwise stop and report.
- Canonical components/API contracts touched: `tools/hour.py`; `docs/concepts/README.md`.

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
