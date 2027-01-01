> **Feature plan:** [Step 1](./highlights_tour_step1_solution_assessment.md) · [Step 2](./highlights_tour_step2_feature_description.md) · [Step 3](./highlights_tour_step3_development_plan.md) · [Step 4](./highlights_tour_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/highlights_tour; [ledger](../effort_ledger/highlights_tour.md)
Extended estimates: enabled

Status: Step 4 in progress, 2027-01-01, on `claude/project-thread-ardfra`

**Cycle estimate: 0.55** (Step 3 value, reaffirmed at entry)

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

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
