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

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
