> **Feature plan:** [Step 1](./wider_range_step1_solution_assessment.md) · [Step 2](./wider_range_step2_feature_description.md) · [Step 3](./wider_range_step3_development_plan.md) · [Step 4](./wider_range_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/wider_range; [ledger](../effort_ledger/wider_range.md)
Extended estimates: enabled

Status: Step 4 in progress on `claude/project-thread-lxhc8i`

**Cycle estimate: 0.80** (Step 3 value, reaffirmed at entry)

Planning commits checked: `e637e9b`, `e282b5e` and `504d270` record the approvals of Steps 1, 2 and 3.

Runs use the page script inside `tools/hour.py`, driven from Node's Playwright, because Python's Playwright is not in this environment. All runs are headless.

## Stage 1 - The ducks use the whole lake

**Original estimate: 0.10**

**Retrospective stage work: 0.08**

- Changes:
  - `js/animals.js`, new: the fox, moved from `js/nature.js` unchanged, and the ducks. Each duck swims its own lap of the lake in 5 minutes and stays 14 seconds at the duck house.
  - `js/coming_back.js`: the ducks' old swim by the wall clock is gone. They go by the layout's clock now, so they stop with Pause.
  - In winter they keep to the open patch for now (Stage 7).
- Verification:
  - Passed: 2,188 objects stand where they stood, and the fox is in the same place and pose at 20 moments.
  - Passed: over 10 minutes each duck visits all four quarters of the lake. They stay at least 0.27 from everything in it, measured from a duck's middle (a duck is 0.13 to each side), and at least 1.0 from each other.
  - Passed: with Pause they stop.
  - Passed: 10 summer and 10 winter minutes are the same as on `main`: trains, pickup, switches, snow, flowers, seeded choices and Watch.
  - Passed: pictures of The Lake at 20, 80 and 150 seconds.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*
