> **Feature plan:** [Step 1](./wildlife_meadows_step1_solution_assessment.md) · [Step 2](./wildlife_meadows_step2_feature_description.md) · [Step 3](./wildlife_meadows_step3_development_plan.md) · [Step 4](./wildlife_meadows_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 4 in progress on `feat/wildlife_meadows`, branched from `docs/town_life_epic` at `f7838c5` (Step 3 approval) because PR #2 was still open.

Storage changes: none.

## How the checks work

The scripts stay outside the repo. They open a copy of the page in a test browser and step its clock by hand.

- **Event log:** 90 simulated minutes of every train's line, job, stop and rest, plus the pickup's status. The baseline at `f7838c5` has 1,698 events. (Step 3 counted 1,268 without the pickup.)
- **Object list:** the exact position of every object, and of every flower inside the grouped ones. The baseline has 1,599 objects.
- **Frame time:** the test browser draws without a graphics card, so only the comparison counts. The baseline is about 310–330 ms a frame, 1,316 draw calls and 300,079 triangles.

## Stage 1 - Share the planting code

- Changes: the flower colours, clearance rule, plant shapes and grouped drawing moved out of the meadow block in `index.html`. The meadows now call the shared versions. Meadow patches are listed, so the verges can leave them alone.
- Verification:
  - Object list identical to the baseline: 1,599 objects, none moved, none new. Passed.
  - Event log identical: 1,698 events. Passed.
  - Frame time 312 ms, draw calls unchanged, no page errors. Passed.
- Notes: the crossing code keeps its own, slightly wider car-park check, as before.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
