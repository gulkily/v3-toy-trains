Cycle: repeatable_run; Mode: one-shot with approval; Record/index: [this record](./repeatable_run_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 28
Debug mode: disabled
Status: plan written 2026-12-28, revised the same day (per-minute fingerprint), awaiting Ilya's approval; next permitted action: none until he approves

## Original request

2026-12-28: "Is the startup sequence deterministic?" Then: "basically I want to make sure that we have a repeatable sequence and then I would like to run an hour-long simulation of the first hour of the sequence, and assess what's happening in the frame and see if it makes some kind of plot". Then: "Please proceed with repeatability and remind me to keep going after it's done."

## Authorization

The last message above, 2026-12-28: write this plan and wait. Once Ilya approves it: build, push and open a PR. Merging stays with Ilya. The plot is a later cycle and is not authorized here.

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

## After this is done

Remind Ilya to keep going: the next thing is the plot. The first hour has none today (see the measurements in the chat of 2026-12-28: after the opening, every ten minutes looks like the last). That is a staged cycle, starting with a Step 1.

*— Claude · 2026-12-29 UTC · Model: claude-fable-5-2*
