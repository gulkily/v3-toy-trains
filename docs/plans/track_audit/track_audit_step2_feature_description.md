> **Feature plan:** [Step 1](./track_audit_step1_solution_assessment.md) · [Step 2](./track_audit_step2_feature_description.md) · [Step 3](./track_audit_step3_development_plan.md) · [Step 4](./track_audit_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 2 written 2026-12-31; approved 2026-12-31 ("approved step 2"); revised 2026-12-31 (one file joins the scope, below); awaiting renewed approval

Step 1 approval: commit `94da7cf`, Option A. This cycle is item 1 of the [track audit checklist](../track_audit_checklist.md).

## Changed after the approval (2026-12-31)

A trial before Step 3 showed that the first hour changed. The trains did the same, but the flowers and Watch's scenes did not. The cause: the flowers keep off anything that stands on the ground, and each new tie bar and machine took a few flower spots beside the track.

- `js/flowers.js` joins the delivery scope, for one change: the flowers lay their spots as if the ten new turnouts' parts were not there. Roads marked `later` already work this way.
- A flower may therefore grow against a new machine. Step 4 looks at each one.
- With this change, a ten-minute trial run matched the run before it exactly.

Everything else in this step is as approved.

## Problem

Ten of the nineteen turnouts are two tracks laid over each other. The nine on the East Board have a frog, check rails, a tie bar and long sleepers, so the boards do not match.

## User stories

- As a visitor, I want every junction to look like a turnout so that the railway reads as one railway.
- As Ilya, I want no track to move so that the signals work in the other chat is not disturbed.
- As Ilya, I want the trains to run exactly as before so that the first hour stays the same.

## Core requirements

1. **Parts at all nineteen turnouts.** Each of the ten bare turnouts gets the same parts as the East Board's: a tie bar and its machine at the points, a frog where the inner rails cross, and a check rail inside each outer rail.
2. **Long sleepers on every board.** Where two tracks are too close for their own sleepers, one sleeper carries both. No sleeper lies at an angle across another.
3. **The ten turnouts are:** both ends of the Back switch, both ends of the Front switch, both ends of the Bridge switch, the wye at the east bridge, both ends of the Lake switch, and the wye at the lake bridge.
4. **No track moves.** No piece list, switch, signal, train rule or route changes.
5. **Nothing else moves.** Every tree, flower, signal post, switch stand, mast and platform stays where it is. A new part that would touch one of them is moved along or across its own turnout, or left out.

## Delivery scope

Application change:

- `js/layout.js`: the turnout list.
- `js/track.js`: the long-sleeper rule, and a group for the new parts.
- `js/flowers.js`: one change, so the flower spots stay as they are.
- `README.md` and `TOWN.md`: one sentence each.
- `docs/concepts/README.md`: the Turnouts entry.
- This cycle's plans, the index and the checklist.

Not included: the Bridge switch as a wye, gentler turnouts, straights before the depot ladders, easing into curves, moving points that show which way a switch is set, anything in `js/signals.js` or `js/running.js`, and updating the live page.

## Completion boundary

- **Normal entry:** open the page and look at the Middle Board and the Lake line from above. Every junction has its parts.
- **Coming back to a kept layout:** it opens as before. The track plan has not changed, so no train is sent home.
- **Recovery:** none needed; the change only draws.
- **Release:** a PR for Ilya to merge. Ilya then runs `git pull` on the server.

## Risks

- **A part lands on something.** The machine stands 0.66 from the track, on the side where the switch stand is. At the lake wye the points are 0.1 from the bridge and inside the road's level crossing. Check first: close pictures of all ten turnouts in Step 4's first stage. Mitigation: requirement 5.
- **The Bridge switch looks odd with parts.** Its points are on a curve, so its main route bends and its branch is straight. Check first: the Step 1 mockup already shows it drawn. Mitigation: accept it until item 2 of the checklist replaces it.
- **The signals work touches the same files.** It changes `js/signals.js`, `js/running.js` and `js/coming_back.js`; this cycle changes none of them. Check first: compare the two branches' file lists before the PR. Mitigation: merge in either order.
- **The long-sleeper rule changes sleepers away from turnouts.** Check first: compare top-down pictures of each board before and after. Mitigation: keep the rule to track that lies within a turnout's length of a listed turnout.

## Shared component inventory

- Turnout list (`LAYOUT.turnouts` in `js/layout.js`): extend from nine to nineteen. Each new entry repeats points that the piece lists fix.
- Turnout parts (the "turnout parts" block in `js/track.js`): reuse unchanged. It already draws a wye from `main` and `branch`.
- Long sleepers (the sleepers loop in `js/track.js`): extend. The rule is limited to the East Board today.
- Track pieces (`layPieces`): reuse, to place the parts.
- Switch stands (`switches`, `hitTargets`): unchanged.
- `tools/hour.py` and `tools/stills.py`: reuse for the checks.
- Nothing new is added.

## Concepts touched

- Turnouts: changed, to cover all three boards.
- Track laid in pieces: unchanged.
- Repeatable runs: unchanged; the fingerprints must match.

## Simple user flow

1. Open the page and go to the view from above.
2. Look at the Back switch: a frog, check rails, a tie bar and its machine, and long sleepers.
3. Look at the Lake wye and the Bridge switch: the same parts.
4. Watch a train take a branch. It runs as before.

## Success criteria

- Nineteen turnouts have parts. Close top-down pictures of the ten new ones are in the Step 4 summary.
- `tools/hour.py` gives the same fingerprints before and after, for one simulated hour.
- No page error, and no closing warning in the console.
- No new part touches a tree, signal post, switch stand, mast, platform, bridge or crossing panel.
- Draw calls rise by no more than 5%.
- `git diff` shows no change in `js/signals.js`, `js/running.js` or `js/coming_back.js`.

*— Claude · 2026-12-31 UTC · Model: claude-fable-5-2*

*— Revised by Claude · 2026-12-31 UTC · Model: claude-fable-5-2*
