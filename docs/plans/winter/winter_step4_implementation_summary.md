> **Feature plan:** [Step 1](./winter_step1_solution_assessment.md) · [Step 2](./winter_step2_feature_description.md) · [Step 3](./winter_step3_development_plan.md) · [Step 4](./winter_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/winter; [ledger](../effort_ledger/winter.md)
Extended estimates: enabled

Status: Step 4 in progress, 2026-12-31, on `claude/project-thread-ardfra`

**Cycle estimate: 1.15** (Step 3 value, reaffirmed at entry)

Planning commits checked: `431bb20`, `67bec6d` and `2167b15` record the approvals of Steps 1, 2 and 3.

Runs use the page script inside `tools/hour.py`, driven from Node's Playwright, because Python's Playwright is not in this environment. The rules and counts are the tool's own. All runs are headless and without a graphics card. They are at 45 km/h unless a stage says otherwise. `main` is `e6d4fb5`.

## Stage 1 - The season

**Original estimate: 0.10**

**Retrospective stage work: 0.10**

- Changes:
  - `js/winter.js` (new): the season setting. The calendar answers until the visitor uses the switch. It is looked up when the page opens, at Start over and at the switch.
  - `index.html`: a Winter checkbox beside Wobble.
  - `js/coming_back.js`: the choice is kept with the layout. Start over leaves it alone.
  - `tools/hour.py`, `tools/stills.py`: `--winter`. Without it they run summer, whatever the date.
- Verification:
  - Passed: four minutes of summer give the same fingerprint as `main`.
  - Passed: a layout kept by `main` after 9 minutes opens in winter and runs on, with no error.
  - Passed: the switch works with the space bar, on a computer and at 390 by 844 and 375 by 667. The choice survives Start over and a reload.
  - Not run: the two Python tools themselves. They compile, and their page script is what every run here uses.
- Notes:
  - On a phone, Start over moves to a row of its own under "more".

## Stage 2 - The winter look

**Original estimate: 0.22**

**Retrospective stage work: 0.22**

- Changes:
  - `js/winter.js`: snow on whatever faces up on the tables, softer daylight, frozen lake and pond, a patch of open water for the ducks, a decorated tree by the East End Store and a string of lights under each station roof. Flowers and flying seed are hidden, and go on growing unseen.
  - `js/views.js`: Watch and the planting leave out what is there only in winter.
- Verification:
  - Passed: 8 summer views after switching Winter on and off are identical to `main`, pixel for pixel.
  - Passed: all 20 winter views looked at. Names, plaques and lights are readable, and the floor of the room stays dark.
  - Passed: a winter frame takes 227 ms and a summer one 243 ms.
- Notes:
  - Stages 1 and 2 share one commit, because they were written into the same new file.

## Stage 3 - The evening gets dark

**Original estimate: 0.12**

**Retrospective stage work: 0.12**

- Changes:
  - `js/winter.js`: from the call home the light fades over a minute, and comes back over 25 seconds when the evening ends. Windows, station lamps, the tree and the strings of lights glow. Station halls get lit windows, and the depot gets lamps under its roof. No light is added to the scene.
- Verification:
  - Passed: all 20 views looked at in the dark, and six again at two sizes after making the dusk a little lighter.
  - Passed: `Run`, Start over and turning Winter off each end the dark. A layout kept in the evening comes back in daylight with the trains let out.
- Notes:
  - The depot was too dark for a train coming home, so it got the lamps. They were not in the plan.

## Stage 4 - Fireworks

**Original estimate: 0.10**

**Retrospective stage work: 0.10**

- Changes:
  - `js/winter.js`: bursts over the town for most of the minute it stands still. They follow the layout's clock and a sequence of their own. The closest two come more than half a second apart.
- Verification:
  - Passed: in the picture at 1100 by 680 and at 390 by 700, at six moments each.
  - Passed: none with reduced motion.
  - Passed: 62 minutes of winter, of summer and of `main` give the same fingerprint, so the look and the evening change nothing for the trains.
- Notes:
  - The first version was too small and faint to see from the last scene. The bursts are now about half as large again and brighter.
  - Stages 3 and 4 share one commit, because they are in the same new part of the same file.

## Stage 5 - The works train ploughs, the others wait

**Original estimate: 0.20**

**Retrospective stage work: 0.18**

- Changes:
  - `js/winter.js`: snow on the track, in 1,332 short pieces. A piece goes when the nose of a train passes over it. Its neighbours then slope down to the ground.
  - Red and Green stand in the depot, "waiting for the snowplough", until the main track is clear or 15 minutes have passed. The works train leaves first. Buried track counts as fully worn, so it picks its jobs as before.
  - `js/coming_back.js`: the snow that is left, and how long the trains have waited, are kept with the layout.
  - `js/pickup.js`: no lap of a loop while the others wait. `js/controls.js`: the signal box says "ploughs" and why the others wait.
- Verification:
  - Passed: the main track is clear after 7:01 at 45 km/h, and no passenger train met snow in 12 minutes.
  - Passed: with the Lake switch held by hand, Red and Green leave after 15 minutes.
  - Passed: `Park all` and Run during the clearing, Start over, and Winter off and on again.
  - Passed: a layout kept after 4 minutes goes on with the same snow. A layout kept by `main` opens with the track clear.
  - Passed: 9 minutes of summer give the same fingerprint as `main`.
  - Not run here: the full winter hours. They come with Stage 7.

## Stage 6 - The pickup clears every road

**Original estimate: 0.17**

**Retrospective stage work: 0.17**

- Changes:
  - `js/pickup.js`: a winter round of seven trips, once, after a fresh snowfall. It also calls at the Apartments and at the Ranger's Cabin, backs round on the open ground at each and leaves forward. Then the usual trips go on. The round is kept with the layout.
  - `js/winter.js`: snow on every road, car park and turning place. The pickup takes what it drives over. While it is parked, the driver clears the rest of that yard.
- Verification:
  - Passed: every road and yard is clear within 7 minutes at 45 km/h, against the 25 allowed.
  - Passed: pictures of both turns, frame by frame. It keeps clear of the walls, the porch and the trees, and never backs over a crossing.
  - Passed: a layout kept on four different trips of the round comes back in the same place, with the same snow.
  - Passed: 9 minutes of summer give the same fingerprint as `main`.
- Notes:
  - The round is much quicker than the 15 minutes expected, because it leaves out the laps on the rails.
  - Clearing the yards by hand was not in the plan. Without it, corners the pickup never drives over would stay white.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
