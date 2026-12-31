> **Feature plan:** [Step 1](./track_audit_step1_solution_assessment.md) · [Step 2](./track_audit_step2_feature_description.md) · [Step 3](./track_audit_step3_development_plan.md) · [Step 4](./track_audit_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 3 written 2026-12-31; awaiting approval

Step 2 approval: commit `be7ba25`. Step 2 was revised after that: `js/flowers.js` joined the scope. That revision awaits renewed approval with this step.

## Completion Contract

- **Normal entry:** open the page and look at the Middle Board and the Lake line from above.
- **Outcome:** all nineteen turnouts have a frog, check rails, a tie bar and its machine, and long sleepers. The trains, the flowers and Watch do exactly what they did before.
- **Recovery:** none needed. A kept layout opens as before, because the track plan is the same.
- **Outside checks:** none. Updating the live page is not part of this cycle.
- **Release:** a PR from `feat/track_audit` for Ilya to merge. Ilya then runs `git pull` on the server.

## Key Risks

- **The first hour changes.** Found in a trial before this step: the new tie bars and machines took flower spots, so the flowers and Watch's scenes changed. Resolved in the trial: with the new parts kept out of the flowers' ground check, ten minutes matched exactly. Stage 1 repeats this for a whole hour before anything else is built.
- **A part lands on something.** At the lake wye the points are 0.1 from the bridge and inside a level crossing. Early check: Stage 3 measures every new part against what stands near it. Mitigation: move the part along or across its own turnout, or leave it out.
- **Long sleepers change track away from turnouts.** Early check: Stage 2 compares pictures of each board. Mitigation: keep the rule to track near a listed turnout.
- **The signals work lands first or second.** It changes other files. Early check: Stage 4 compares the file lists. Mitigation: merge `main` into the branch before the PR.

## Concepts touched

- Turnouts: the entry changes in Stage 4, to cover all three boards and the `later` mark.
- Meadows: one sentence in Stage 4, on spots beside the new parts.
- Repeatable runs: unchanged. `tools/hour.py` is the check in every stage.

## Stage 1

- Goal: parts at the ten bare turnouts, with the first hour unchanged.
- Dependencies: none.
- Expected changes:
  - `js/layout.js`: ten entries join `LAYOUT.turnouts`, each marked `later`. The wyes give both routes. The Bridge switch's entries give a curved main route and a straight branch.
  - `js/track.js`: the turnout parts block puts the parts of a `later` turnout in one group.
  - `js/flowers.js`: the ground check skips that group.
- Verification approach:
  - Before any change: `tools/hour.py` for 60 minutes on `main`, kept as the baseline.
  - After: the same run with `--compare`. It must say the runs are identical.
  - No page error and no closing warning.
  - Close top-down pictures of all ten turnouts.
- Risks or open questions:
  - Impact: a toe that does not match its piece list puts the frog in the wrong place.
  - Early warning / validation: the pictures.
  - Mitigation: take each toe from the piece lists, as the Step 1 mockup did.
- Canonical components/API contracts touched: `LAYOUT.turnouts` (extended, with a new `later` mark that follows `ROADS`' `later`); the turnout parts block (reused); the flowers' ground check (one more thing skipped).

## Stage 2

- Goal: long sleepers at every turnout, on every board.
- Dependencies: Stage 1.
- Expected changes:
  - `js/track.js`: the rule that leaves out a sleeper lying at an angle on another track's bed, and lengthens its neighbour, applies on all three boards. It is no longer tied to the East Board's edge.
- Verification approach:
  - Top-down pictures of each board before and after. Sleepers may differ only at turnouts.
  - `tools/hour.py --compare` against the baseline: identical.
  - Draw calls and frame time before and after.
- Risks or open questions:
  - Impact: where two tracks run close without a turnout, a sleeper could vanish.
  - Early warning / validation: the picture comparison, and a count of sleepers per board.
  - Mitigation: apply the rule only within 3 of a listed turnout's toe.
- Canonical components/API contracts touched: the sleepers loop (extended).

## Stage 3

- Goal: no new part touches anything.
- Dependencies: Stages 1 and 2.
- Expected changes:
  - `js/layout.js`: where a part is in the way, its turnout's entry says so: the machine on the other side, or no machine.
  - `js/track.js`: the turnout parts block reads those two choices.
- Verification approach:
  - A script outside the repo lists every object within 0.3 of each new part: trees, signal posts, switch stands, masts, platforms, bridge parts, crossing panels and flowers' spots.
  - Close pictures of the lake wye, the east wye, Hillside Halt's end of the Back switch, and both ends of the Bridge switch.
  - `tools/hour.py --compare`: identical.
- Risks or open questions:
  - Impact: at the lake wye no place may be free for the machine.
  - Early warning / validation: the list and the picture.
  - Mitigation: leave that machine out, and keep the tie bar only if it clears the crossing panels.
- Canonical components/API contracts touched: `LAYOUT.turnouts` (two optional choices per entry); the turnout parts block (extended).

## Stage 4

- Goal: the documents match the page, and the PR is ready.
- Dependencies: Stages 1 to 3.
- Expected changes:
  - `docs/concepts/README.md`: the Turnouts entry covers all three boards, the `later` mark and the two choices. Meadows gains one sentence.
  - `README.md`: "on the depot table every junction" becomes every junction.
  - `TOWN.md`: one sentence after the Relaying of the East Board.
  - `docs/plans/track_audit_checklist.md`: item 1's status and "Resume here".
- Verification approach:
  - `tools/stills.py` before and after: only pictures that show a turnout may differ.
  - `tools/hour.py` for 60 minutes, `--compare`: identical.
  - `git diff main --stat`: no change in `js/signals.js`, `js/running.js` or `js/coming_back.js`.
  - Read the whole diff for repeated code, scope and wording.
  - Links in the changed documents open.
- Risks or open questions:
  - Impact: the signals work may have merged meanwhile and touched the same lines.
  - Early warning / validation: `git merge main` on the branch.
  - Mitigation: fix the conflict on the branch, then run the hour again.
- Canonical components/API contracts touched: none.

*— Claude · 2026-12-31 UTC · Model: claude-fable-5-2*
