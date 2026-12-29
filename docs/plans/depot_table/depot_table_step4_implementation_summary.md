> **Feature plan:** [Step 1](./depot_table_step1_solution_assessment.md) · [Step 2](./depot_table_step2_feature_description.md) · [Step 3](./depot_table_step3_development_plan.md) · [Step 4](./depot_table_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 4 in progress on `feat/depot_table`

Step 3 approval: commit `b255080`.

The repo has no tests. The checks below were run with scripts kept outside the repo, against a copy of the page, in headless Chrome. The baseline is `main` at `b255080`: one simulated hour (1880 events, no errors), every placed object in the scene, draw calls (3088) and frame time.

## Stage 1 - Track from pieces

- Changes:
  - The balloon is a list of pieces: radius 3.5 at the neck and near corners, 4.5 at the far corners, East End on a straight of 9.
  - The turn-back is one straight of 7 across the balloon's neck.
  - The depot is a lead, three roads and the way out, all pieces. The yard's corners are 3.5, 4.5 and 5.5 round one centre. Each road has 13.2 of straight.
  - Track that the three roads share is drawn once. The freehand `balloon`, `lead` and `base` points are gone.
  - East End's platform is on the new straight.
  - The whole yard sits 0.5 further in than the Step 3 sketch, so the shed and the charger stay on the table.
- Verification:
  - No closing warning and no page error.
  - 30 simulated minutes: no errors and no pickup-arm slips. All three trains left the depot. Red stopped at East End 7 times. The works train rested in the depot and left again.
  - Top-down screenshot checked.
- Notes:
  - Each road is still one route from the Depot switch, so the switch, the free-road choice and Park all are unchanged.

## Stage 2 - Every train under the shed

- Changes:
  - The shed is 9.5 long (it was 6.4).
  - Each road's stopping place is near the end the trains leave by, so the longest train is centred under the roof.
  - The charger stands 0.95 from Green's road (it was 1.15), so it stays on the table.
  - The ground kept clear for the shed follows its new shape.
- Verification:
  - At the start, measured car by car: Red's cars span 7.8 and stand from 3.9 inside one end to 0.85 inside the other. Green and Service are shorter and stop at the same place. No part of any train is outside the roof.
  - Top-down screenshot of the shed: no train shows, the roof and charger are on the table.
- Notes:
  - The opening measures "out of the depot building" against the shed's size, so it follows the longer shed with no change.
