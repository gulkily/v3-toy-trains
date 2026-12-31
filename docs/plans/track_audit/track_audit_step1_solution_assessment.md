> **Feature plan:** [Step 1](./track_audit_step1_solution_assessment.md) · [Step 2](./track_audit_step2_feature_description.md) · [Step 3](./track_audit_step3_development_plan.md) · [Step 4](./track_audit_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 1 written 2026-12-31; approved 2026-12-31 ("ok, approved step 1 with option a, please save options b and c for later once we're done with lights"; then "lights/signals"), Option A

## Original Query

My dad (lgulko) suggested that I look for plans/pictures of existing railroad hubs for how to make our railroad tracks look more proper... can you help me please?

(After the answer, which listed what real yards do and offered an audit.) Yes, please do the audit. Keep in mind that we're overhauling the signaling system in another chat, but that should not touch the track.

## Understood Intent

Measure all the track on the three tables against what real yards and junctions do. Say what is off, and offer ways to fix it. The signaling work on `claude/project-thread-s31ko2` (true_blocks) goes on at the same time and must not be disturbed.

## Problem

Ten of the nineteen turnouts are two tracks laid over each other with no turnout parts, and two of them start in the middle of a curve.

## What real track does

- Every turnout in a yard has the same angle.
- A turnout stands on straight track, with at least one car of straight before its points.
- The rails cross at a frog. Check rails face it, a tie bar joins the points, and long sleepers carry both tracks.
- Yard tracks leave one diagonal ladder and lie side by side at one spacing.
- A straight of one car or more lies between two curves that bend opposite ways.

## What the page does today

Checked at `2af562a`. The track was laid again from its piece lists and measured, and the junctions were photographed from above. Lengths are in board units; a car is about 1.3.

![The three tables today, from above](./track_audit_today.png)

Already right:

- All track is laid from pieces. Every branch leaves on radius 3.5, so there is one standard turnout.
- The depot yard is a true ladder. Its three roads are 1.0 apart and turn the corners round one centre.
- The Back, Front and Lake switches stand on straights.
- The nine east-table turnouts have a frog, check rails, a tie bar and long sleepers.

Off:

| # | Where | What is off |
| --- | --- | --- |
| 1 | The ten turnouts on the Middle Board and the Lake line | No frog, check rails, tie bar or long sleepers. Rails and sleepers of one track lie over the other. |
| 2 | Bridge switch, both ends | The points are in the middle of the outer loop's east curve. The branch is a straight that leaves the curve. |
| 3 | Depot ladders, both ends | The first points are 0.2 after a curve. A real ladder has a car of straight there. |
| 4 | Depot road 2 | Its two opposite curves have 0.12 of straight between them. Road 1 has 0.66 before its corner. |
| 5 | The wye at the lake bridge | Its points are 0.1 from the bridge. At the east bridge they are 0.6 away. |
| 6 | Every turnout | The frog angle is 29 degrees, and 41 at the three wyes. A real yard uses 5 to 10, and model track 10 to 14. This is toy-train sharp, like tinplate track. |
| 7 | Every curve | A curve starts at full radius with no easing. The inner loop's radius of 2.5 is about two cars. |

## Concepts touched

- Turnouts: `LAYOUT.turnouts` grows from nine to nineteen in A and B. Not in the inventory yet; proposed.
- Track laid in pieces: the Bridge switch's pieces change in B. Proposed, as in depot_table.
- Repeatable runs: the first hour stays the same in A. It changes once in B and C.
- Works train jobs: the outer loop job's route changes in B and C.

## Option A: Dress the ten bare turnouts

**Effort: small, about two stages.**

Draw the east table's turnout parts at the other ten turnouts, and let the long-sleeper rule work on every table. No track moves. This fixes item 1.

![Option A](./track_audit_option_a.png)

- Pro: all nineteen turnouts look alike.
- Pro: no train, signal or tree changes, so the signaling work is not disturbed.
- Con: the Bridge switch still starts on a curve.

## Option B: A, and the Bridge switch as a wye on straights

**Effort: medium, about four stages.**

Do Option A. Then move the Bridge switch's two ends onto the outer loop's east straight, 1.0 after each corner. Both branches turn through 90 degrees on radius 3.5 and meet 3.0 before the bridge. This fixes items 1 and 2.

![Option B](./track_audit_option_b.png)

- Pro: the junction becomes a wye, a shape real railways use, and every turnout stands on straight track.
- Con: the bridge route gets 1.8 shorter each way, so the first hour changes once.
- Con: signal posts place themselves from the track, so the posts by the Bridge switch move. This must wait for the signaling work.
- Con: the trees between the outer loop and the bridge move.

## Option C: Gentler turnouts everywhere

**Effort: large, more than one cycle.**

Change the standard turnout to a wider curve with a straight frog, about half today's angle. This fixes item 6.

- Pro: the nearest to real track.
- Con: every junction gets about twice as long. The depot table and both bridge ends must be planned again.
- Con: it gives up the sectional toy-track look that the layout was built on.

## Left as they are in every option

- Items 3 and 4: the depot's back edge has no spare length. A car of straight before the ladder would push road 3 off the table.
- Item 5: the wye's place follows from radius 3.5 and the table edge.
- Item 7: sectional track has no easing. Adding it would change every curve.

## Recommendation

Option A now, as its own cycle. It works as one slice and can merge at any time, because it moves no track.

Then the wye from Option B as a second cycle, after the signaling work is merged. Not Option C.

Main risk in B: the code builds the bridge route as an out leg, the bridge and a back leg that meet at one point by the bridge. The wye's two legs meet 3.0 earlier, so a short straight is shared. Step 3 should give that its own stage and a run of `tools/hour.py` before and after.

The two pictures are from scratch copies of the page. They are not in the repo.

## New questions, with the answer I'd assume

1. "Do the turnouts stay toy-train sharp?" Assumed: yes.
2. "Does the wye wait until the signaling work is merged?" Assumed: yes.
3. "May the trees by the Bridge switch move?" Assumed: yes.

*— Claude · 2026-12-31 UTC · Model: claude-fable-5-2*
