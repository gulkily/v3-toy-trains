> **Feature plan:** [Step 1](./depot_table_step1_solution_assessment.md) · [Step 2](./depot_table_step2_feature_description.md) · [Step 3](./depot_table_step3_development_plan.md) · [Step 4](./depot_table_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 1 written 2026-12-29; awaiting approval

## Original Query

(With three pictures of the junctions on the depot table.) Something looks off about these junctions on the depot table. Do you think we should just "audit" the track shapes like we did for the other tables and replan the whole table? Can we see how existing junctions look and function in real life and in model trains? I heard there are not really 3-way junctions? We could make the depot exit and enter on the same track, if that helps, possibly move it to a corner. Also considered: turntable?

(After the answer.) Yes please. Since Step 1 has multiple options, can you please mock up each option you come up with?

## Problem

The depot table's track is still freehand curves, so its junctions do not look or work like turnouts.

## What the page does today

Checked at `6328b0f`, by measuring a running copy of the page. Lengths are in board units; a car is about 1.3.

![The depot table today, from above](./depot_table_today.png)

- The Middle Board and the Lake Board are laid from pieces: straights and curves of radius 2.5, 3.5 and 4. The balloon, the three depot roads and the turn-back on this table are not.
- The balloon is 46 long, and 4.6 of that is straight. Its tightest bend has a radius of about 1.4. East End's platform is on a curve.
- The three depot roads leave the balloon at one point and rejoin it at one point. These are two three-way junctions.
- Neighbouring depot roads lie on each other's ballast for 8 to 9 at each end. A turnout on the other boards is clear in about 2.5.
- The turn-back in the balloon's neck is 4.8 long, and 4.6 of it lies on the balloon's ballast. It makes the triangle of rails by the bridge.
- Trains only run forward. Red is 8.0 long, Service 6.7 and Green 5.3.

## Concepts touched

- Track laid in pieces: extended to this table in every option. Not in the inventory yet; proposed.
- Turnouts: one standard turnout, new in every option; proposed.
- Works train jobs: the depot table job changes in every option.
- Repeatable runs: the first hour changes, so its fingerprints change once.
- Trains that reverse: new in C and D; proposed.

## The same in every option

- The balloon is laid again from pieces, with radius 2.5 at the neck and 3.5 at the far end. East End's platform stands on a straight, 2.5 to the right of where it is now.
- One standard turnout is used everywhere: the main route stays straight, and the branch leaves on radius 3.5 through 30 degrees. Each turnout stands on straight track and is drawn with points, a frog and long shared sleepers.
- The turn-back goes. The works train does the depot roads on separate visits.
- The Store, the Church, the Depot Hall, the homes and the roads stay where they are.
- A first visit still opens with the trains leaving the depot forward, one by one.

## Option A: Same plan, laid in pieces

**Effort: small to medium, about three stages.**

The three roads still run round the outside of the balloon and through the shed. Their branch points move apart along the back straight.

![Option A](./depot_table_option_a.png)

- Pro: the trains behave as they do now.
- Con: the back straight is 6 long and a proper ladder needs about 7.5, so the last road still splits on a curve.
- Con: four tracks side by side round the end. The table stays the busiest.

## Option B: Through yard along the right edge

**Effort: medium, about four stages.**

A lead climbs from the back straight to the back edge and turns down the right edge. A ladder at each end opens three straight roads under a rectangular shed.

![Option B](./depot_table_option_b.png)

- Pro: seven turnouts, all proper and all on straight track.
- Pro: the trains behave as they do now.
- Con: two ladders use 10.7 of the edge. The roads hold 17, 9.6 and 6.1, so the third is too short for Red and for Service.
- Con: the most track of any option. Little open ground is left on the right.

## Option C: Corner depot, one track in and out

**Effort: medium to large, about five stages.**

One turnout on the far straight leads back to three straight roads in the back right corner, with buffer stops. A train runs past the turnout, stops, and backs into its road. It leaves forward.

![Option C](./depot_table_option_c.png)

- Pro: four turnouts on the whole table, and no track outside the balloon except the depot.
- Pro: every road holds every train (11.8, 10.0 and 8.3).
- Pro: this is how most real depots work, and the backing move is something to watch.
- Con: trains must learn to reverse. That touches signals, the one-train rule past the bridge, Park all and the works train's rest.

## Option D: Turntable and roundhouse

**Effort: large, more than one cycle.**

The lead ends on a turntable with a stall for each engine. The cars wait on sidings.

![Option D](./depot_table_option_d.png)

- Pro: the best thing to look at.
- Con: a turntable turns one engine, not a train. Trains must uncouple and couple, which they cannot do.
- Con: the cars need 16 of siding and the corner has room for about 8.

## Recommendation

Option C. It removes the most junctions, gives every train a full-length road, and matches what you proposed. It works as one cycle: the balloon and the standard turnout, the corner roads and shed, the backing move, then Park all, the opening and the works train. If the backing move proves too big, Option B's yard can stand in, because it needs no new train behaviour.

A small turntable for the Service engine can follow as its own cycle. Option C leaves the room for it.

Main risk: the backing move is new for every rule that looks ahead of a train. Step 3 should give it its own stage and a run of `tools/hour.py` before and after.

## Questions, with the answer I'd assume

1. "Do trains back into the depot and drive out forward?" Assumed: yes. Driving in and backing out is the other way.
2. "Does the turn-back in the balloon's neck go?" Assumed: yes.
3. "Does the depot go in the back right corner?" Assumed: yes. The front right corner is the other free one.
4. "May East End's platform move 2.5 to the right?" Assumed: yes.
5. "Should the works train clean all three depot roads in one visit?" Assumed: no, one road each visit.

*— Claude · 2026-12-29 UTC · Model: claude-fable-5-2*
