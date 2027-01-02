> **Feature plan:** [Step 1](./wider_range_step1_solution_assessment.md) · [Step 2](./wider_range_step2_feature_description.md) · [Step 3](./wider_range_step3_development_plan.md) · [Step 4](./wider_range_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/wider_range; [ledger](../effort_ledger/wider_range.md)
Extended estimates: enabled

Status: Step 2 written 2027-01-02; approved 2027-01-02 by Ilya ("approved step 2")

**Cycle estimate: 0.80**

Step 1 approval: commit `e637e9b`, Option C, over the rails too.

## Added requirement

Ilya, 2027-01-02: "The fox should not approach tracks unless he is sure that there is not rain or truck coming." Read as "train or truck".

## Problem

The fox stays within about 4 units of his den and the ducks within a patch 1 unit wide, so most visitors never notice them.

## What we learned since Step 1

Half an hour was played at 45 km/h and again at 80, timing the gaps between trains at six places where the fox could cross.

| Where | Usual gap at 45 km/h | Usual gap at 80 km/h |
| --- | --- | --- |
| The line round the lake | about 125 s | about 120 s |
| The outer line | 35 to 42 s | 24 to 31 s |
| The inner line | 36 s | 27 s |

Crossing takes the fox about 6 seconds at his walking pace, and 3 at a trot. So there is usually time everywhere, but some gaps last only 2 to 5 seconds and he has to tell them apart.

Today he sits 1.65 units from the lake line, and walks as near as 1.05. That is closer than the new rule allows.

## User stories

- As a visitor looking at the lake board or the middle board, I want the fox to turn up there sometimes, so that the town feels alive.
- As a visitor watching him at the track, I want to see him wait, look and then go, so that I never fear for him.
- As a visitor at the lake, I want the ducks to use all of it.

## The fox's outings

One at a time, in this order, with a rest in the den between them:

| Outing | Crosses | What he does there |
| --- | --- | --- |
| 1. The clearing | nothing | As today, a little further from the line |
| 2. The Grove Pods | nothing | Sniffs round the modules |
| 3. The lake shore | the lake line | Drinks, and watches the ducks |
| 4. The Stones | the wooden bridge, the outer line | Sits beside them |
| 5. Behind the lake | nothing | Trots along the far edge, and pounces |
| 6. The hill and the pond | the wooden bridge, both lines | Looks over the town from the hill |

## Core requirements

1. **He keeps away from the track.** He stays at least 1.5 units from every rail, about twice his own length with the tail, unless he is crossing. That is where he waits and watches.
2. **He crosses only when he is sure.** Nothing may be able to reach the crossing before he is well clear on the other side, even at top speed and whichever way the switches are set. A train standing close by counts as coming, because it may set off. He goes straight over at a trot and never stops on the rails.
3. **The same for the truck.** He keeps off the wooden bridge and the roads until the pickup can't reach him. The pickup on the rails counts as a train.
4. **If it takes too long, he gives up.** After about a minute and a half of waiting he goes somewhere on his own side. On the way home he keeps waiting.
5. **The ducks roam the whole lake**, round the jetty, the rowboat and their house. In winter they swim in the open patch and waddle out over the ice. Like the fox, they stop with Pause.

Trains and the pickup never notice him: they run exactly as they do now.

## Delivery scope

- **Work type:** application change.
- **Files:** a new `js/animals.js` for the fox and the ducks, named in `index.html`; `js/nature.js`, `js/town.js`, `js/winter.js`, `js/coming_back.js`, `js/views.js` and `js/controls.js` as needed; `tools/`; `TOWN.md`, `README.md`, `js/README.md`, `docs/concepts/README.md`; this cycle's plans, ledger and indexes.
- **Not included:** other animals, the depot board, trains or the truck braking for him, sound, a Follow view of the fox, and updating the live site.

## Completion boundary

- **Normal entry:** opening the page. The Fox in the list of views, and Auto camera, show him wherever he is.
- **Outcome:** he goes on all six outings and comes home from each.
- **Recovery:** a reload puts him back where he was. A layout kept before this change, or one that can't say where he was, opens with him in his den. Start over does too.
- **Release:** a pull request for Ilya to merge, then the usual update on the server.

## Known user and environment

Ilya, on a computer and an iPhone SE. Ilya chooses The Fox and watches him wait and cross. If something looks wrong, Start over puts him back in his den. The pull request will include a clip of a crossing.

## Risks

- **He is on the rails when a train comes.** Worst outcome. Validate first: a tool measures his distance to every train and the truck, over hours at several speeds and with switches and speed changed while he crosses. Its own stage.
- **He is so careful that he never gets across.** Validate early by counting crossings and waits at 45 and 100 km/h. Mitigation: a quicker trot, or better places to cross.
- **The Fox view shows a tree.** It looks at one fixed place today. Mitigation: a few good angles along each outing, as the station views have.
- **The ducks look odd on ice.** Validate with pictures before the rest of the winter work.

## Shared component inventory

Reused or extended: the fox's model, gait and poses (`stepFox`); `trackDist` and `obstacles` for where he can walk; the trains' own positions and the pickup's look ahead (`truck.ahead`); `snapshot` and `restore`; `VIEWS` and the scene choice; the ducks' models; `tools/hour.py`.

New: his judgment of when a crossing is safe. The signals can't give it, because they say whether a train may go, not when one could arrive. `js/animals.js` is new because the other animals of the checklist will need the same.

## Simple user flow

1. A visitor chooses The Fox while he is on his way to the Stones.
2. He stops short of the outer line, sits, and watches a train go by.
3. He looks both ways, trots across and goes on.

## Concepts touched

Animal homes: changed. Watch: changed, the Fox scene finds him. Repeatable runs: the ducks join the layout's clock. Seasons: the ducks in winter. In `TOWN.md`, "it has never crossed" gets a new chapter.

## Success criteria

- In 3 hours of play at each of 45, 80 and 100 km/h, in both seasons, he is never within 1.5 units of a rail while a train or the truck comes within 3 units of him.
- He makes all six outings in the first hour at 45 km/h, and comes home from each.
- Each duck visits every quarter of the lake within 10 minutes in summer, and passes through nothing.
- Trains, the pickup, snow and flowers in the first hour are as before, in both seasons. Auto camera's scenes may differ, because the fox is out at other times.
- Pause stops all three animals, and a reload brings them back in place.

## Study checkpoint

- Step 2 handoff, 2027-01-02 UTC. Scope v2, reference R1. Projected total **0.80**, up from 0.75: he also has to keep his distance from the track when he isn't crossing (Ilya's added requirement). One rater, Claude, who had seen the earlier score.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*
