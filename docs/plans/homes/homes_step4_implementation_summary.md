> **Feature plan:** [Step 1](./homes_step1_solution_assessment.md) · [Step 2](./homes_step2_feature_description.md) · [Step 3](./homes_step3_development_plan.md) · [Step 4](./homes_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 4 in progress on `feat/homes`, branched from `main` at `966d92d` (Step 3 approval)

Storage changes: none.

## How the checks work

The scripts stay outside the repo. They open a copy of the page in a test browser and step its clock by hand.

- **Baseline:** `main` at `966d92d`. 1,829 objects, 140 trees, 27 signals, 331 verge stretches, and 1,133 events in a simulated hour (each train's line, job, stop and rest, and the pickup's status). Two baseline runs gave the same event log.
- **Object list:** every object's position is compared, apart from the two ducks, which swim by the wall clock.

## Stage 1 - The roads and the level crossing

- Changes: a paved road from the spur, across the line from the bridge, to a forecourt; a dirt drive into the Lake Board woods with room for a truck. Both are marked `later` in `ROADS`, so trees, signals and verges are placed as if they weren't there. Flowers at the new crossing are then removed.
- Verification:
  - Trees and signals identical; nothing existing moved. Only the two verge stretches at the crossing changed. Passed.
  - Event log identical, pickup trips included. Passed.
  - A layout kept on `main` opens with trains, track and views as they were, and the pickup at the Hill House. Passed.
  - Close screenshots of the crossing and the drive; no page errors. Passed.
- Notes: the crossing's panels and signs come from the existing level crossing code.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
