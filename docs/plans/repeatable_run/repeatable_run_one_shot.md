Cycle: repeatable_run; Mode: one-shot with approval; Record/index: [this record](./repeatable_run_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 28
Debug mode: disabled
Status: built 2026-12-28 on `feat/repeatable_run`, PR #33; next permitted action: Ilya reviews and merges

## Original request

2026-12-28: "Is the startup sequence deterministic?" Then: "basically I want to make sure that we have a repeatable sequence and then I would like to run an hour-long simulation of the first hour of the sequence, and assess what's happening in the frame and see if it makes some kind of plot". Then: "Please proceed with repeatability and remind me to keep going after it's done."

## Authorization

The last message above, 2026-12-28: write this plan and wait. Once Ilya approves it: build, push and open a PR. Merging stays with Ilya. The plot is a later cycle and is not authorized here.

2026-12-28, after the fingerprint was added and the question "Do you approve the repeatable_run plan, at 60 steps a second?": "I approve." Plan commits: `6f04e67`, `d32d72a`.

## Outcome

A first visit, and Start over, play the same hour every time: the same trains in the same places at the same moment, the same Watch scenes in the same order, the same flowers. This holds on any device, as long as the window has the same shape and nobody touches the picture or the controls.

- **One seed.** Every random choice (Watch's scenes, the seeds and flowers, the cars' lean) comes from one seeded generator in place of `Math.random()`. The seed is a fixed number in the code. The opening sets it again, so Start over repeats a first visit.
- **A fixed step.** The layout moves in steps of exactly 1/60 second, however fast the screen draws. Today each step is as long as the last frame took, so two devices drift apart within minutes.
- **A check that can be run again.** A script plays the first hour without drawing and writes the list of scenes and of what each vehicle did. Two runs must give the same list. The plot cycle will use the same script.
- **A fingerprint every minute.** The script also writes one short code for each minute of the hour, made from every vehicle's position, the current scene, the number of plants and the generator's state. When two runs differ, the codes show the first minute where they part. Nothing is saved or restored. (Added 2026-12-28 at Ilya's request: "Yes, please add the per minute fingerprint.")

## What was measured before this plan (main at `89890a3`)

Done in a copy outside the repo, with a seeded generator and a fixed step put in from outside:

- Same seed, 60 steps a second, twice: identical. 208 scenes and 1,833 vehicle status changes in the hour.
- Another seed: the vehicles do exactly the same; the scenes differ from the third one on.
- 50 steps a second: the scenes differ from the third one on, the vehicles from about the fourth minute.

So nothing else stands in the way: no clock time or other outside input reaches the trains or Watch.

## Approach, reuse and risks

- The generator is a few lines (mulberry32) next to `clock`. All 31 uses of `Math.random()` change to it. No new file.
- `loop` is split in two: `step(dt)`, which holds everything that moves the layout and chooses scenes, and the drawing. Each frame runs 0 to 3 steps, then draws once. No logic inside the step changes.
- The count of steps is the frame time rounded to whole steps, so a 60 Hz screen gets exactly one step every frame even when frame times wobble. As today, a device slower than 20 frames a second runs the layout slower instead of jumping.
- One step costs about 0.6 ms on this machine without drawing.
- **Risk: smoothness.** A 60 Hz screen (the iPhone SE) looks as it does now. A 120 Hz screen draws each position twice, so it shows 60 movements a second where today it shows 120. The alternative is 120 steps a second: smooth on both, but twice the work per frame at 60 Hz. This plan takes 60. Say so if you want 120.
- **Risk: the picture differs by window shape.** Watch picks scenes by what fits in the picture, so a phone and a computer see different scenes. Each is repeatable by itself. Not changed here.
- **Risk: trains drive slightly differently from `main`.** Step lengths change, so positions will not match `main` to the hundredth of a second. Check: the same number of station stops, trips and meets in the hour, within a few.
- A kept layout (a return visit) still opens where it was left; what follows from there is not promised to repeat, because Watch's own state is not kept. Not changed here.
- The ducks, the charger's blinking lamp and the eyes under the tables run on real time. They stay as they are; nothing depends on them.
- For the script: one read-only hook, `window.trainProbe`, returns the clock, the current scene, each vehicle's status and position, the number of plants and the generator's state. The script makes the fingerprint from these. The script may set `window.trainSeed` before the page loads to try another seed. Neither has any effect in normal use.
- The script goes in `tools/hour.py`. It needs Python, Playwright and Chrome, and is not part of the toy.

Concepts touched: a new entry, "Repeatable runs", in `docs/concepts/README.md`.

Storage changes: none.

## Verification plan

- The script, twice, at computer and at phone size: identical lists and identical fingerprints for all 60 minutes.
- Another seed: the fingerprints differ, so they do catch a difference.
- The script with uneven frame times (as a real screen gives): identical to the even run.
- Start over after ten minutes, then ten minutes more: identical to the first ten minutes of a first visit.
- The hour's counts of stops, trips, meets and scenes against the numbers above.
- A kept layout opens where it was left. Pause and Play. Reduced motion.
- `./v3 toys check`.

Not included: checkpoints that save and restore the whole layout (discussed 2026-12-28; replaying from the start takes about two minutes, so they are left for a later cycle if a return visit should carry on the same sequence), the plot, a video, a seed control on the page, 120 steps a second, keeping Watch's state between visits, a real phone test.

## Built and checked

Implementation commit: `dcd7bda`.

- **One seed:** `chance()` replaces all 31 uses of `Math.random()`. The seed is `SEED` in `index.html`.
- **A fixed step:** 60 steps a second (`stepAll`), 0 to 3 steps for each drawing.
- **The same beginning:** a first visit and Start over now both go through `begin`: set the seed, bring back the starting layout, play the opening.
- **The script:** `tools/hour.py`, with `--minutes`, `--size`, `--seed`, `--uneven`, `--start-over`, `--compare` and `--draw`.

| Check | Result |
| --- | --- |
| The hour twice, 1280 by 800 | identical: 214 scenes, 1,832 events, all 60 fingerprints |
| The hour twice, 390 by 844 | identical: 209 scenes, 1,832 events, all 60 fingerprints |
| The hour with uneven frame times (0 to 3 steps a frame) | same 214 scenes and all 60 fingerprints as the even run |
| Another seed, 10 minutes | fingerprints differ from minute 1, scenes from the fourth |
| Start over after 10 minutes, then 10 more | identical to the first 10: 31 scenes, 305 events, 10 fingerprints |
| With drawing on, 3 seconds | same fingerprint as without |
| A kept layout | after 2 minutes and a reload: same clock, same plants, Red in the same place, no opening, runs on |
| Reduced motion | opens paused; after Play: Overview, then a cut to Red at 22 s |
| `./v3 toys check` | ok |

Against `main` with a seed and a fixed step put in from outside: 298 station stops in the hour both times, 78 pickup trips both times, every count of a vehicle's status within 1; 214 scenes against 208, 30 meets shown against 29.

Found on the way:

- The page already had a function called `rnd`, a fixed sequence that places the scenery. The new generator first took that name and was silently replaced by it. It is `chance` now, and the concept entry says which is which.
- Start over did not repeat a first visit: seeds were still in the air, the flowers came back in another order, and bringing them back takes choices before the opening. Hence `begin`, and `bringFlowers` now clears the seeds in the air.
- The script needed one more thing from the page than planned: `window.trainNoDraw`, which turns drawing off. It has no effect unless a test sets it.
- With uneven frames the script can miss a status that lasts under one frame (1,795 events seen against 1,832). The layout itself is the same, as the fingerprints show; `--compare` leaves events out when one run is even and the other uneven.

Limits:

- Not seen on a real screen or a real phone. This machine has no graphics card and draws about 4 frames a second, so smoothness could not be judged here, and the drawing check is only 3 seconds long.
- A 120 Hz screen shows 60 movements a second; dragging the view there also follows at 60.
- The first hour is not the hour `main` played: the seed is new. The opening is the same (Overview 22 s, then Red); the scenes after it differ.
- The trains and the pickup do the same on every window shape; the scenes do not.

Concepts touched: "Repeatable runs" added to `docs/concepts/README.md`.

## Brought up to date with `main`, 2026-12-29

Ilya: "Please repair the remaining PR." PR #34 (the main table's track in pieces) and PR #32 (toy_picture) had merged, and this branch conflicted with both. `main` is merged in here. The picture for a v3 site is now read in `loop`, right after the one drawing, not in `stepAll`. A compiled Python file committed by accident (`tools/__pycache__`) is removed.

The numbers above are for the old track. On the new track, played with the frame script from `tools/hour.py`:

- The hour at 1280 by 800, even and uneven frame times: the same 195 scenes and all 60 fingerprints.
- The hour twice at 390 by 844: identical, 208 scenes and 1,823 events.
- Start over after 10 minutes: the same 10 fingerprints. Another seed: different from minute 1.
- Station stops in the hour, counted the same way for both: 298 before, 294 now. No page errors.
- A page around the train set asks for a picture and gets one, with the town in it. `./v3 toys check`: ok.

Still not seen on a real screen or phone.

## After this is done

Remind Ilya to keep going: the next thing is the plot. The first hour has none today (see the measurements in the chat of 2026-12-28: after the opening, every ten minutes looks like the last). That is a staged cycle, starting with a Step 1.

*— Claude · 2026-12-29 UTC · Model: claude-fable-5-2*
