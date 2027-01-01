> **Feature plan:** [Step 1](./highlights_tour_step1_solution_assessment.md) · [Step 2](./highlights_tour_step2_feature_description.md) · [Step 3](./highlights_tour_step3_development_plan.md) · [Step 4](./highlights_tour_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/highlights_tour; [ledger](../effort_ledger/highlights_tour.md)
Extended estimates: enabled

Status: Step 4 complete, 2027-01-01, on `claude/project-thread-ardfra`; waiting for Ilya's review and merge

**Cycle estimate: 0.55** (Step 3 value, reaffirmed at entry)

**Cycle retrospective: 0.60**

Planning commits checked: `6b63d0c`, `5570358` and `3fbe21a` record the approvals of Steps 1, 2 and 3.

Runs use the page script inside `tools/hour.py`, driven from Node's Playwright, because Python's Playwright is not in this environment. All runs are headless. "The same" below means that the whole layout, the seeded choices, the evening, Watch's state and the camera are equal, number for number.

## Stage 1 - The visitor's hour set aside, and the first scene

**Original estimate: 0.18**

**Retrospective stage work: 0.20**

- Changes:
  - `js/tour.js`, new: the list of scenes, starting and ending the tour, and the first scene. It loads before `camera.js`, because the camera's first picture already asks whether a tour is on.
  - `js/coming_back.js`: `setAside` and `bringBack`. The once-a-second keeper waits while the tour is on.
  - `index.html`: the Highlights button, under "more" on a phone. It shows only in winter and reads Stop during the tour.
  - `js/camera.js`, `js/controls.js`: during the tour the picture fills the window and the controls hide, as in Watch. The view stepper says Highlights.
- Verification:
  - Passed: the tour taken at 0:30, at 10:00 and at 57:40 (evening) in Watch, and at 10:00 with Red followed. Each time the next 11 minutes are the same as in a town where nobody pressed the button.
  - Passed: 12 winter minutes, 10 summer minutes and 20 summer pictures are unchanged when the button is not pressed.
  - Passed: pictures of the scene every 4 seconds, and of the buttons at 320, 375 and 1280 px.
  - Not checked yet: leaving in other ways than Stop (Stage 2).
- Notes:
  - What a visit keeps was not enough to come back exactly. Besides the evening and Watch, the order in which flowers are tended, seeds in the air, the last verge sown and the shape of the cut snow also had to be set aside.
  - Starting the tour while paused plays it, and the town is paused again afterwards.

## Stage 2 - Every way out is safe

**Original estimate: 0.10**

**Retrospective stage work: 0.10**

- Changes:
  - `js/tour.js`: one listener for every control. Pressing one ends the tour first, then the control acts on the visitor's own town. Highlights, Pause and the buttons that show or hide panels are left out. A view moved by hand stays until the next scene. A scene that fails to start gives the visitor's hour back.
  - `js/camera.js`: taps on the picture do nothing during the tour, so a switch or a train shown by the tour can't be changed.
  - `js/winter.js`: `snowAside` and `snowBack` keep the cut snow as it lies, also where a plough is in the middle of it.
  - `tools/tour.py`, new: leaves the tour in every way there is and compares with a page that never saw it. It finds the controls on the page by itself.
- Verification:
  - Passed: 22 cases at two moments each: Stop, playing to the end, a reload, and all 19 controls. The state is the same at once and after 60 s (first moment) or 20 s (second moment).
  - Passed: stop, end, reload, Park all, Run and the map, from 10:00.
  - Passed in real frames: the dissolve starts and clears, 322 taps over the picture change nothing, and a drag keeps the tour going. A scene made to fail ends the tour. Eight tours in a row leave no extra geometry behind.
  - Passed: winter, summer and picture fingerprints unchanged.
  - Not checked: `python3 tools/tour.py` itself. Its page script was run from Node, as for `tools/hour.py`.
- Notes:
  - The first run of the check found the snow: pieces half cut at the start of the tour came back settled, and were then cut a little differently. That is why the snow has its own pair of functions now.
  - Setting aside takes 5 ms and bringing back 26 ms here.

## Stage 3 - The pickup, deep snow and the cabin

**Original estimate: 0.10**

**Retrospective stage work: 0.10**

- Changes, all in `js/tour.js`:
  - The pickup, 20 s: it is already on its way from the Hill House, clears the road over the crossings, and after 11 s is seen from a second place.
  - Deep snow, 20 s: Red is out on the outer loop with its own track behind it, and the picture goes along with the engine.
  - The cabin, 15 s: smoke from the chimney and the snowman, with the picture coming slowly nearer.
- Verification:
  - Passed: pictures every 3 s at 1000x625 and every 3 to 6 s at 375x667. Each subject is in the picture from the first second.
  - Passed: left during each of the three scenes, by Stop, another view, Park all, the speed and a reload, and played to the end. The visitor's state is the same at once and 60 s later.
- Notes:
  - Red could not be taken from the depot: it needs 6 to 9 s to set out. It is placed on the loop instead.
  - A camera that stood still lost Red's engine after 13 s, so this scene moves with it.

## Stage 4 - Nightfall and the fireworks

**Original estimate: 0.10**

**Retrospective stage work: 0.10**

- Changes, all in `js/tour.js`:
  - Nightfall, 20 s: the depot end of the town with the snow cleared and every train in. Night falls in 15 s instead of 60, and the lamps come on one by one from the depot outwards.
  - The fireworks, 30 s: a low view over the dark town, from the first rocket of the evening's own show. Then the picture dissolves back to the visitor's town.
  - The whole tour is 2 min 20 s.
- Verification:
  - Passed: pictures every 3 to 4 s at 1000x625 and every 6 to 8 s at 375x667.
  - Passed: all 22 cases of `tools/tour.py`'s script, left 118 s into the tour, in the middle of the fireworks: daylight, snow and trains are back as they were.
  - Passed: the tour started at 57:50, in the visitor's own evening and left during the fireworks, and started at 58:50 and played to its end. The evening goes on as if untouched for two minutes, with its own fireworks.
  - Passed: the tour taken with every train parked, left by Stop, a switch and Run.
  - Passed: winter, summer and picture fingerprints unchanged.
- Notes:
  - The check found a mistake: in the evening scenes the switch buttons were greyed out, as after Park all, so pressing one did nothing. They now stay as in the visitor's town.
  - `stepDusk` needed no change: the tour steps it more often.

## Stage 5 - Phone and reduced motion

**Original estimate: 0.05**

**Retrospective stage work: 0.05**

- Changes:
  - `js/tour.js`: for a visitor who asked for less motion, every change is a plain cut, the picture never drifts, Red's scene keeps still and cuts ahead to the engine now and then, and the tour ends with the lamps. It is 1 min 50 s then.
  - On an upright phone, nightfall and the fireworks have views of their own (part of Stage 4).
- Verification:
  - Passed: the whole tour at 375x667 with reduced motion: between cuts the camera moved 0.00 in every scene, and there were no fireworks.
  - Passed: the whole tour at 375x667 and 667x375, 140 s each. Pictures at both sizes.
  - Passed in real frames with touch at 375x667: open "more", tap Highlights, the controls go away, a tap brings them back, tap Stop, and the picture is the visitor's again.
  - Passed: Stop, another view, Winter and the end at 375x667 leave the visitor's state the same.
  - Not checked: a real phone.

## Stage 6 - Documents, clip and long checks

**Original estimate: 0.06**

**Retrospective stage work: 0.07**

- Changes:
  - `docs/concepts/README.md`: a new entry, The highlights tour, and a mention under Seasons. `README.md`, `js/README.md`, the plans index and the ledger.
  - `js/winter.js`: `snowAside` also keeps which pieces were run over, including those that are gone by now.
  - A clip of the whole tour, 2 min 16 s at 12 frames a second, in the project's files: `highlights-tour/highlights-tour.mp4`. Not in the repository.
- Verification: see the closing checks.
- Notes:
  - Watch, The opening, The first day and Repeatable runs needed no change: the tour uses them and doesn't change what they say.

## Closing checks

- Passed: 64 winter minutes, 10 summer minutes and 20 summer pictures give the same fingerprints as before this cycle. Twelve winter minutes and the summer checks were run again after the last edit, which touches only bringing the snow back.
- Passed, after the last edit: all 22 cases of the tour check, left 60 s into the tour.
- Passed: the tour shows the same second by second in a fresh town and in one that was played at 80 km/h without stops, with a switch held by hand, and kept and reopened. Taken twice in a row it is the same again.
- Passed: setting up a scene takes 25 to 93 ms here, the pickup's the longest.
- Passed: `./v3 toys check` says ok, 1,317 KB. `git diff --check`, and a read of the whole diff.
- Success criteria of Step 2: met in simulated runs, and the button, the dissolve and touch in real frames.
- Not checked: a real screen, phone or graphics card, and `python3 tools/tour.py` itself (its Python Playwright is not in this environment; the same page script was run from Node).

## Study closeout

- Cycle retrospective scope: **0.60**, against 0.55 at Step 3. Bringing the visitor's hour back exactly needed more parts than the trials showed: seeds, the order of the flowers, the last verge sown and the cut snow. One rater, Claude, who had seen the earlier scores.
- Maintainer judgment of a comfortable fit: pending.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
