> **Feature plan:** [Step 1](./depot_table_step1_solution_assessment.md) · [Step 2](./depot_table_step2_feature_description.md) · [Step 3](./depot_table_step3_development_plan.md) · [Step 4](./depot_table_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 1 written 2026-12-29; revised 2026-12-29 after Ilya's feedback (Option B, changed); approved 2026-12-29 by Ilya ("approved step 1"), Option B as revised

## Original Query

(With three pictures of the junctions on the depot table.) Something looks off about these junctions on the depot table. Do you think we should just "audit" the track shapes like we did for the other tables and replan the whole table? Can we see how existing junctions look and function in real life and in model trains? I heard there are not really 3-way junctions? We could make the depot exit and enter on the same track, if that helps, possibly move it to a corner. Also considered: turntable?

(After the answer.) Yes please. Since Step 1 has multiple options, can you please mock up each option you come up with?

## Revised direction (2026-12-29)

Ilya's reply: "I propose that we try option B first, please. Can we move the station inwards a little to give the depot more space?" His answers to the questions are in the last section. This is feedback, not an approval.

What changed in this revision:

- Option B is drawn again. The first sketch is kept as [depot_table_option_b_first.png](./depot_table_option_b_first.png).
- The turn-back stays in Option B, so the works train can do all three depot roads in one visit.
- East End moves inwards. The recommendation is now Option B.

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

- The balloon is laid again from pieces, with radius 2.5 at the neck and 3.5 at the far end. East End's platform stands on a straight. In A, C and D it is 2.5 to the right of where it is now; in B it is 0.5 to the right.
- One standard turnout is used everywhere: the main route stays straight, and the branch leaves on radius 3.5 through 30 degrees. Each turnout stands on straight track and is drawn with points, a frog and long shared sleepers.
- The turn-back goes in A, C and D. In B it stays, as a straight track across the balloon's neck.
- The Store, the Church, the Depot Hall, the homes and the roads stay where they are.
- A first visit still opens with the trains leaving the depot forward, one by one.

## Option A: Same plan, laid in pieces

**Effort: small to medium, about three stages.**

The three roads still run round the outside of the balloon and through the shed. Their branch points move apart along the back straight.

![Option A](./depot_table_option_a.png)

- Pro: the trains behave as they do now.
- Con: the back straight is 6 long and a proper ladder needs about 7.5, so the last road still splits on a curve.
- Con: four tracks side by side round the end. The table stays the busiest.

## Option B: Through yard, revised

**Effort: medium, about four stages.**

The depot lead leaves the balloon straight ahead by the Store's road, runs along the back edge, down the right edge and along the front edge, and joins the balloon again. A ladder on the back edge opens three roads, which run through a rectangular shed in the middle of the right edge. A ladder on the front edge closes them. The balloon is narrower, so East End's track is 3.7 from the nearest depot road. The turn-back is a straight track between the two legs of the balloon, so a train that leaves the depot can go in again without crossing the bridge.

![Option B, revised](./depot_table_option_b.png)

- Pro: nine turnouts, all the standard one and all on straight track. No three-way junction.
- Pro: no backing. Trains run through forward, as they do now.
- Pro: every road holds every train (17, 15 and 13).
- Pro: the works train does all three roads and the balloon in one visit.
- Con: the most track of any option. Three tracks run round both right corners, and trees near the new lead move.
- Con: the triangle by the bridge stays. Its three corners are now proper turnouts, 1.5 or more apart.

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

Option B as revised, at Ilya's direction. It needs no new train behaviour, every road holds every train, and the works train keeps its one visit. It works as one cycle: the balloon and the standard turnout, the lead and the two ladders, the shed and East End, then the works train's visit and the opening.

Option C stays possible later. It would remove the lead round the edges, but trains must first learn to reverse.

Main risk: the code treats the three depot roads as one branch point. They now branch at two turnouts at each end, so the switch, the signals and the works train's route all change. Step 3 should give that its own stage and a run of `tools/hour.py` before and after.

## Questions and answers

1. "Do trains back into the depot and drive out forward?" Ilya asked whether Option B needs any backing. It does not.
2. "Does the turn-back in the balloon's neck go?" Ilya: "No, we want the work train to do all of the depot area at once." It stays.
3. "Does the depot go in the back right corner?" Ilya: "Keep the depot centered for option B, I guess?" The shed is in the middle of the right edge.
4. "May East End's platform move 2.5 to the right?" Ilya: "Yes, you can move East End around to fit tracks better."
5. "Should the works train clean all three depot roads in one visit?" Ilya: "Yes, all three in one visit, please."

## New questions, with the answer I'd assume

1. "Is the triangle by the bridge all right if its three corners are proper turnouts?" Assumed: yes. It is the price of the one visit.
2. "May the trees near the new lead move?" Assumed: yes.

*— Claude · 2026-12-29 UTC · Model: claude-fable-5-2*

*— Revised by Claude · 2026-12-29 UTC · Model: claude-fable-5-2*
