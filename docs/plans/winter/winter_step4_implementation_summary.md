> **Feature plan:** [Step 1](./winter_step1_solution_assessment.md) · [Step 2](./winter_step2_feature_description.md) · [Step 3](./winter_step3_development_plan.md) · [Step 4](./winter_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/winter; [ledger](../effort_ledger/winter.md)
Extended estimates: enabled

Status: Step 4 complete, 2026-12-31, on `claude/project-thread-ardfra`; waiting for Ilya's review and merge

**Cycle estimate: 1.15** (Step 3 value, reaffirmed at entry)

**Cycle retrospective: 1.10**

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
  - Stages 1 and 2 share one commit (`b400928`). That broke Railspike's rule of one commit per stage: Stage 2 was written before Stage 1 was committed. The history is left as it is, because stage commits may not be rewritten.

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
  - Stages 3 and 4 share one commit (`fa08fe2`), which broke the same rule in the same way. From Stage 5 on, each stage has its own.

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

## Stage 7 - The opening in winter, and the success criteria

**Original estimate: 0.16**

**Retrospective stage work: 0.10**

- Changes:
  - `js/opening.js`: after a fresh snowfall the opening flies down to the works train, out alone with its plough, and not to Red. Trains that wait in the depot no longer hold the opening up.
- Verification, against Step 2's success criteria:
  - Passed: with Winter off, 64 minutes give the same fingerprint as `main`. All 20 views are the same, pixel for pixel, also after snow was put down and taken away again.
  - Passed: two winter runs of 64 minutes are identical, and so is the one after Start over.
  - Passed: no passenger train met a piece of snow in any run. The pickup's first lap on the rails starts after the line is clear.
  - Passed: main track clear in 7:01 at 45 km/h, and between 5:57 and 7:06 at the other speeds. Roads and yards clear by minute 7.
  - Passed: nine winter hours, at 43, 45, 47, 68, 70, 72, 94, 97 and 100 km/h. No jam, no red light passed, no other fault.
  - Passed: every turning point of the first day is there. Everyone is called home at 57:00, is in at 59:26, and sets out at 60:29. The last firework is planned for 51 seconds after 59:26 at the latest.
  - Passed: a winter frame with all the snow lying takes 247 ms and a summer one 255 ms.
- Notes:
  - The runs at each speed differ by a few km/h, because another seed changes nothing for the trains.
  - Moving the speed slider ends the first day, as it does in summer, so those nine hours have no evening. The runs at the page's own speed do.
  - Until the others leave, Watch shows the works train and the pickup in most scenes.

## Stage 8 - Documents and pull request

**Original estimate: 0.08**

**Retrospective stage work: 0.09**

- Changes:
  - `docs/concepts/README.md`: a new entry, Seasons. The first day, Repeatable runs, Works train jobs, Roads and level crossings, Watch and The depot say what differs in winter.
  - `README.md`, `TOWN.md` (The First Snow), `js/README.md`, the town life checklist, the plans index and the ledger.
  - Videos of the opening and of the evening, for the pull request's reader. They are in the project's files, not in the repository.
- Verification: see the closing checks.

## Closing checks

- Passed: `./v3 toys check` says ok.
- Passed: links in the changed documents, and `git diff --check`.
- Found while recording the videos, and fixed: from far off the roads showed through their snow, so the overview opened with them already clear. The planks at crossings and the turnout parts also stayed white after the plough had passed.
- Passed, after that fix: all 20 summer views are the same as `main`, pixel for pixel, and 10 minutes of summer give its fingerprint. Ten minutes of winter give the same fingerprint as Stage 7's long run, so the long runs still stand.
- Success criteria of Step 2: all seven met in simulated runs (Stage 7).

## After review: trains in the snow

Ilya looked at the pull request and asked for a better answer than depot tracks that start clear, and then for this: "let's make the trains be able to run over snowed-in tracks, just slowly, and only partially clearing the snow from them, please". Not part of the estimates.

- Changes:
  - The depot's roads start under snow too, except under the shed's roof.
  - A passenger train goes at 35% of its speed through fresh snow, and at 60% where a train has been before. It pushes the snow down to the top of the rails. The works train clears the rest.
  - Red and Green each wait for their own loop, no longer for the whole line. This was a choice: with the old wait, only their depot roads were ever crossed in snow.
  - Red leaves out a branch that the works train is about to plough. Without this it crept round the lake line while the works train and Green waited nearly two minutes.
- Verification:
  - Passed: 64 winter minutes at 43, 45, 70 and 97 km/h. No jam, no red light passed, no other fault. Start over repeats the hour exactly.
  - Passed: at 45 km/h Red sets out at 2:05 and Green at 3:26, the line is clear at 7:45 and the last snow is gone in about 10 minutes. Everyone is called home at 57:00 and is in at 58:48.
  - Passed: Park all in the snow, the 15-minute limit, and a layout kept half cleared.
  - Passed: 64 minutes of summer still give `main`'s fingerprint. So do 10 minutes after the change for Red.
- Notes:
  - Stage 7's figures on waiting, and "no passenger train met a piece of snow", describe the earlier rule.

## After review: the Apartments' windows

Ilya: "the apartment building looks strange with every single window lit, can we please add some variation, and make them occasionally change". Not part of the estimates.

- Changes: each window comes on at its own moment as it gets dark. About half are lit at a time, in different shades, a few with the blue of a television. Every few seconds one of the 55 goes on or off.
- Verification:
  - Passed: pictures of the front and the back at several moments of the evening.
  - Passed: 64 winter minutes gave the same fingerprint with and without this change. Ten minutes of summer and all 20 summer views are the same as `main`.
- Notes: the other buildings still light all their windows.

## After merge: where the plough cuts

Ilya: "the way the service trains clears the snow looks very off. it clears ahead of it rather than next to its plow, it clears in steps rather than smoothly, and it clears in a straight line rather than the shape of the plow. can we please make this our first fix?" Not part of the estimates.

- Cause: snow went away in pieces a quarter of a unit long, as soon as the train's nose came within half a unit of one.
- Changes: the snow is cut along the plough's blades, in their V shape, and moves with them from frame to frame. A heap of snow is pushed along in front. The pickup's snow is cut at its bumper, and under Red and Green the snow sinks at the nose. The rules for who clears what, and when, are as before.
- Verification:
  - Passed: close-up pictures and a clip at 15 frames a second, on a straight, on a curve, at a switch, at a level crossing and onto a bridge.
  - Passed: 64 winter minutes at 45 km/h, and again after Start over, give the same fingerprint as before. So do 64 minutes of summer. All 20 summer views are the same as `main`, pixel for pixel.
  - Passed: winter hours at 70 and 97 km/h, with no jam or signal fault; Park all in the snow; a layout kept half cleared.

## After merge: a plough for the truck

Ilya: "also, please give the truck a snow plow". Not part of the estimates.

- Changes: the pickup carries a slanted orange blade in winter. It clears at the blade, with snow heaped along it. The blade lifts where there is no snow. At the Ranger's Cabin the pickup parks a little further from the woodpile, to leave room for it.
- Verification:
  - Passed: pictures of driving, parking and backing out. At every stop the blade is clear of the buildings; on the way it brushes a bush and a post for a moment.
  - Passed: the runs under "where the plough cuts" were made with this in place.

## After merge: snow under Red and Green

Ilya: "the red train looks like there's snow clearing ahead of it, and it kind of looks like it's melting, but i think it's not hot enough to melt it that far ahead." Not part of the estimates.

- Cause: the snow sloped down over up to half a unit in front of the nose.
- Changes: it stays at full height up to the front of the engine and is cut there. Behind, it lies at the top of the rails as before.
- Verification:
  - Passed: close-up pictures of both trains, leaving the depot and on the line.
  - Passed: 64 winter minutes and ten summer minutes give the same fingerprints as before, and all 20 summer views are identical.

## Study closeout

- Cycle retrospective scope: **1.10**, against 1.15 at Step 3. The long runs found nothing to fix, and the pickup's round was quicker than expected. One rater, Claude, who had seen the earlier scores.
- Maintainer judgment of a comfortable fit: pending.
- Not checked: a real screen or phone, `python3 tools/hour.py` and `python3 tools/stills.py` themselves (their Python Playwright is not in this environment), and a graphics card's own drawing time.
- Commit cadence: Stages 1 and 2, and Stages 3 and 4, share commits. That broke the rule of one commit per stage.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
