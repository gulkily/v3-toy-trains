# Signal blocks checklist

Coordination record for honest signals in Ringhallow: lamps that match where the trains and the pickup are, then blocks that run from signal to signal, then trains that slow on yellow. It is not a Railspike artifact and approves no implementation. Each item is its own Railspike cycle. Requested by Ilya on 2026-12-29 ("please also write a checklist for option b+c future implementation"). Approver: Ilya; no delegation.

Options A, B and C are those of [signal_blocks Step 1](./signal_blocks/signal_blocks_step1_solution_assessment.md). Option A is item 1. Options B and C are items 2 to 5. This file was written on `fix/signal-blocks` in its own commit, beside item 1, at Ilya's request.

## Resume here

Next: Ilya reviews and merges [true_blocks](./true_blocks/true_blocks_step4_implementation_summary.md), which is items 2, 3 and 4 in one cycle. Then item 5 `yellow_braking`, if Ilya wants it: no step written yet. Item 1 was merged in PR #37. Last session: 2026-12-31.

## Proposed order (2026-12-29, awaiting Ilya)

| Order | Item | Size | Why here |
| --- | --- | --- | --- |
| 1 | 1 `signal_blocks` | small | Built; the reported fault |
| 2 | 2 `block_checks` | small | Measure before changing: Step 1's block numbers were not re-checked |
| 3 | 3 `inner_signals` | small | Even blocks on the inner loop first, so item 4 is judged on a fair layout |
| 4 | 4 `true_blocks` | medium | Option B's main change |
| 5 | 5 `yellow_braking` | medium | Option C; only worth it once yellow means "the next signal is red" |

## Reuse inventory

Read at `e243dfe` (`fix/signal-blocks`). Each item re-checks its own part before planning. All page code is in `index.html`.

- `aheadOf`: walks the track ahead of a spot, following the switches as set. Item 4 walks to the next signal with it.
- `trainAhead`, `updateSignals`, `BLOCK`, `showAspect`: today's lamp check, by fixed distance (7 for red, 14 for yellow).
- `noseHalf`, `nosePast`, `RED_STOP`: the nose rule and the event checks from item 1. Items 4 and 5 keep them.
- `blockAhead` (`tr.red`), `drive`, `tooLate`, `stepRail`: where a train and the pickup obey a lamp. Item 5 adds yellow here.
- The signals block (`place`, `signals`, `keepOut`): where posts are set, and why three inner-loop posts were dropped.
- Kept layout (`snapshot`, `restore`): the lamps are kept only when their number matches, so a changed number is handled already.
- `tools/hour.py`: fault list, `--speed`, `--park`, `--no-stops`, `--no-auto`, `--layout`, `--keep`, lamp check count, red signals passed.
- `tools/selfhold.py`: the test that no vehicle holds itself at a signal behind its nose.
- `docs/concepts/README.md`: "Signals and right of way".

## Items

- [x] **1. `signal_blocks`** (staged) — Option A. The pickup holds its signal across a crossing; every signal rule measures from the nose; lamps change in the step a nose passes; the beacon is dark on the road. [Plans](./signal_blocks/signal_blocks_step1_solution_assessment.md)
  - Status: built 2026-12-29 on `fix/signal-blocks` · PR #37 merged 2026-12-30
Items 2, 3 and 4 were built together as cycle `true_blocks` on 2026-12-31, in one pull request. How each point came out is in its [Step 4 summary](./true_blocks/true_blocks_step4_implementation_summary.md).

- [x] **2. `block_checks`** (one-shot) — `tools/hour.py` counts what Option B is meant to fix, on today's page, with no change to the rules.
  - [x] Count each passing of a signal by its colour and by what was really ahead: yellow into an occupied block, green into an occupied block, green with the next signal red.
  - [x] Give the longest block on each line (Step 1 reports 21.35 on the inner loop past Hillside Halt). With 36 signals: outer 9.2, inner 12.8, east 17.8, lake 18.
  - [x] Run 30 minutes and three hours. Compare with Step 1's numbers (744 passings: 19, 4 and 17), which were not re-checked. Done with 64 minutes only: 58 untrue yellow or green, 39 green with the next signal red.
  - [x] Decide with Ilya whether the numbers justify items 3 to 5. Not needed: Ilya chose on 2026-12-31 to go straight to option B.
- [x] **3. `inner_signals`** (one-shot) — put back the three inner-loop signals that the overhead wire masts knocked out (near `inner` 3, 21 and 39).
  - [x] Find why each was dropped (`place`: off the table, within 2.2 of another post, or in a `keepOut`), and move each along the track until it fits.
  - [x] Keep every existing post, tree and mast where it is. Clear verge flowers only within 0.14 of a new post.
  - [x] The number of signals goes from 33 to 36: check that a layout kept before the change opens (its lamps are worked out again).
  - [x] Check Hillside Halt: a train that dwells there must not stand with a new post under it.
  - [x] Run `tools/hour.py` and `tools/selfhold.py`; record the new first hour.
- [x] **4. `true_blocks`** (staged) — a signal is red while its own block, up to the next signal, is occupied; yellow while the next signal is red; green when two blocks are clear.
  - [x] Step 1: compare one pass with two passes over the signals, and how a block ends at a switch, a join and the end of a line.
  - [x] Replace the fixed `BLOCK` and `BLOCK * 2` distances; keep `SAFE_GAP`, the join rules and the nose rule.
  - [x] Depot: decide what guards the depot roads. `Park all` must still bring every train to its own road, and release must send them out.
  - [x] Bridges and the Depot switch (`east` 26.05): red holds get longer there. Check that the one-train rule past the bridge still works and nothing waits for good.
  - [x] The pickup: a lap and a crossing must hold a whole block, not a distance.
  - [x] Event checks: a lamp two signals back may now change when a nose passes. Keep the lamp check count within twice today's.
  - [x] Checks from item 2 read zero. Three hours at 45, 70 and 100 km/h, and with `Park all`, `Stops` off and `AI` off: no fault, no jam.
  - [x] Compare each train's laps per hour with item 3's run. Longer blocks must not cut them by more than Ilya accepts. Compared by distance: 99.3% of before in the first hour; Step 2 asked for 97%.
- [ ] **5. `yellow_braking`** (staged) — Option C. A train, and the pickup on a lap, slows on yellow so that it can stop at the next signal.
  - [ ] Step 1: the speed on yellow (a fixed pace, or whatever stops at the next post), and whether the Service train's working pace counts.
  - [ ] Add yellow to `blockAhead`, `drive` and `stepRail`; a status line such as "slowing for a yellow signal" in the signal box list.
  - [ ] Hillside Halt and the Central connection: check that trains still meet as they do now.
  - [ ] Watch scenes: slower trains change what is in frame. Look at a contact sheet of the first hour.
  - [ ] Three hours at each speed and each mode: no fault, no jam; record the new first hour.
- MVP line: item 1. Items 2 to 5 are candidates, not commitments.

## Decisions so far

- Option A first, on its own (Ilya, 2026-12-29, "approved step 1").
- The number of signals and the block lengths do not change in item 1 (Step 2, approved 2026-12-29).

## Open questions

1. Answered: Ilya chose option B on 2026-12-31.
2. Answered in `true_blocks` Step 2: at least 97% of the distance.
3. "Should the pickup slow on yellow too, or only the trains?" (item 5)
4. Answered in `true_blocks` Step 2: yes, they are back.

## Later, not planned

- Moving points that show which way a switch is set.
- A signal box view that shows each block as taken or free.

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
