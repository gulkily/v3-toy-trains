> **Feature plan:** [Step 1](./wider_range_step1_solution_assessment.md) · [Step 2](./wider_range_step2_feature_description.md) · [Step 3](./wider_range_step3_development_plan.md) · [Step 4](./wider_range_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/wider_range; [ledger](../effort_ledger/wider_range.md)
Extended estimates: enabled

Status: Step 4 complete on `claude/project-thread-lxhc8i`, not merged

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

## Stage 2 - Is he sure?

**Original estimate: 0.14**

**Retrospective stage work: 0.12**

- Changes:
  - `js/animals.js`: `CROSSINGS`, the four places to cross with a waiting spot on each side, and `clearToCross`. It takes every train to run at top speed from now on and looks along every way the switches could send it. What it can't work out is a no. Nothing uses it yet.
  - `tools/fox.py`, new: plays the layout and reports everything that came within 3 units of a crossing after a yes. With `--tricks` it moves the speed slider, the switches, Stops, the dispatcher and Park all just after a yes, and puts them back 6 to 20 seconds later.
- Verification, by that tool's page script from Node:
  - Passed: 20 to 25 minutes each with tricks at 45, 80 (winter) and 100 km/h, and 12 minutes each at 45, 80 and 100 km/h (winter) without. Nothing came too near.
  - Passed: 10 summer minutes are the same as on `main`.
  - Clear at 45 km/h: the lake line 76% of the time, the outer line 38%, the inner line 24%, the bridge 64%. The longest wait without tricks was 126 s.
  - Not checked: `python3 tools/fox.py` itself, as for the other tools.
- Notes:
  - The first run found 2 to 17 faults on the inner line. They were trains on the outer line, 3 units from the spot where he would wait, which is not near the rails he crosses. What counts now is the stretch within 1.5 units of a rail.
  - In a first version the tricks were never undone. The trains soon stood still for good, and the runs proved little.
  - The pickup counts as faster near the rails (40 km/h) than on a road (30 km/h), which are the most it ever does.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*

## Stage 3 - Outings that cross nothing

**Original estimate: 0.13**

**Retrospective stage work: 0.13**

- Changes:
  - `js/animals.js`: the fox walks by steps, through `OUTINGS`: the clearing, the Grove Pods and behind the lake, in turn, with 35 seconds in the den between them. His poses are as they were. At the end of a stop he now turns the way he will go before he sets off.
  - `js/coming_back.js`: where he is, is kept with the layout.
  - In the clearing he stays at least 1.6 units from the lake line; before, he came as near as 1.05.
- Verification:
  - Passed: along the three paths he is never nearer than 1.59 units to a rail or 3.9 to a road, and never touches a tree, post or building. The nearest is a tree trunk at 0.12, measured from his middle; he is 0.07 to each side. He makes no jump in place or direction. The outings take 1:24, 2:03 and 3:39.
  - Passed: kept and opened again at 10 moments, he is in the same place 6 seconds later.
  - Passed: a layout without him, and seven broken entries, open with him in his den; so does Start over. Pause stops him.
  - Passed: trains, pickup, switches and snow are the same as on `main` in 10 minutes of summer and winter. With Auto camera off, flowers and seeded choices are too (8 minutes).
  - Passed: a highlights tour from 0:30 and 5:00, stopped or played to its end, leaves everything the same 60 seconds later.
  - Passed: pictures of ten moments.
- Notes:
  - Auto camera and the flowers draw on the same seeded choices. So once Auto camera shows another scene, because the fox is out at another time, different flowers grow too. Step 2 expected the flowers to stay the same; that holds only with Auto camera off. Trains are never affected.
  - Found on the way, and the same on `main`: at the moment a tour ends, the vehicle buttons and the Auto camera box can be a scene behind for a moment. Not changed here.
  - The Fox view still looks at the clearing only (Stage 4).

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*

## Stage 4 - The Fox view finds him

**Original estimate: 0.10**

**Retrospective stage work: 0.10**

- Changes:
  - `js/views.js`: `frameFox` looks 14 seconds ahead along his path and takes, of 72 places round it, the one from which he is seen longest. `watchFox` changes the scene with a dissolve when he comes to the edge of the picture or goes behind something. A view moved by hand stays for 5 seconds at least.
  - `js/controls.js`: The Fox in the list of views uses them. `js/opening.js`: Auto camera leaves him when he leaves the picture.
  - Auto camera no longer prefers the fox over the other places, because he is out more often now.
- Verification:
  - Passed: looked at every 2 seconds, he is in view 41 of 41 times in the clearing and 61 of 61 at the Grove Pods. Behind the lake it is 106 of 109 in winter, and 107 of 109 in an upright phone window.
  - Passed: Auto camera in 25 minutes has 5 Fox scenes in each season; `main` has 4 in summer. He was in view in all 43 looks. Before the change above it was 7 or 8 scenes, and 10 misses in summer.
  - Passed: a view moved by hand, Reset view, Auto camera switched on from The Fox, and a layout kept in The Fox.
  - Passed: 8 summer minutes with Auto camera off are the same as on `main`. Pictures of 21 moments.
  - Finding a place takes 2 to 5 ms here.
- Notes:
  - The plan had a few fixed camera places along each outing. Looking for them while it runs takes less to maintain: a new outing or a moved tree needs no new places.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*

## Stage 5 - Over the lake line

**Original estimate: 0.10**

**Retrospective stage work: 0.10**

- Changes:
  - `js/animals.js`: a fourth outing, the lake shore. At the line he sits down for at least 2.5 seconds and asks `clearToCross` four times a second. When it says yes he stands up, looks both ways, asks once more, and trots over without stopping. If the answer has changed he sits down again.
  - After 90 seconds of waiting he turns back, and tries the same outing again next time. On the way home he keeps waiting.
  - A kept layout also says how long he has waited and whether he gave up. `stepFox.left` and `ahead` count on a short wait.
  - `tools/fox.py` now watches the fox himself: outings, crossings, waits, and how near anything on wheels comes while he is within 1.5 units of a rail.
- Verification:
  - Passed: three hours each at 45, 80 and 100 km/h: an hour in summer, one in winter, and one in which the speed, the switches, Stops and Park all are changed just after he was told yes. He crossed 90 times. Nothing on wheels came closer than 5.8 units while he was on the line; 3 is the limit.
  - Passed: all four outings come round every 11 to 12 minutes. He never gave up. The longest wait was 52 seconds.
  - Passed: with the line never clear, he turns back after 90 seconds, goes home and starts the same outing again; on the way home he waited 200 seconds until it was clear.
  - Passed: The Fox view sees him 55 of 55 times, in a wide and in an upright window. Auto camera 12 of 12.
  - Passed: in 10 minutes in each season everything on wheels is where it is on `main`; with Auto camera off the flowers are too. Reload, broken layouts, Pause and Start over.
  - A clip of him letting the works train go by, then crossing: looked at frame by frame in a contact sheet.
- Notes:
  - The three hours at each speed are three separate hours with their own random numbers, not one long run.
  - `tools/fox.py` was not run as it is, because Python Playwright is missing here. Its page script was run from Node.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*

## Stage 6 - Over the bridge, to the Stones, the hill and the pond

**Original estimate: 0.13**

**Retrospective stage work: 0.16**

- Changes:
  - `js/animals.js`: the last two outings. He sits by the Stones, looks over the town from the top of the hill (he leans with the slope), and drinks at the pond. The order is the one of Step 2: clearing, Pods, lake shore, Stones, behind the lake, hill and pond.
  - A crossing may now bend, so he waits beside the road and not on it. Over the wooden bridge he waits about 1.5 units from the middle of the road at one end and 1.3 at the other. The inner line and the end of the dirt road behind it are one crossing.
  - `clearToCross` takes the way he goes and works out the pickup place by place: could it be at this spot before he has passed it? With one answer for the whole of the longer bridge crossing it was clear only 30% of the time, and he gave up there in the first hour.
  - He turns as he sets off when one leg goes straight into the next, and keeps an even pace on bends.
  - `js/views.js`: to see whether something hides him, the picture is checked at his feet and his ears. It was checked at the height of a train, and a signal could cover him. Auto camera prefers him a little again, half as much as on `main`: 8 Fox scenes in 40 minutes in each season, against 7 on `main`.
- Verification:
  - Passed: nine hours as in Stage 5. He crossed 270 times: 93 over the wooden bridge, 89 over the outer line, 36 over the inner line and 52 over the lake line. Nothing on wheels came closer than 3.19 units while he was within 1.5 units of a rail or on a road; 3 is the limit.
  - Passed: all six outings are done within the first 18 minutes at every speed.
  - Passed: half of his waits are shorter than 9 seconds. The longest was 179 seconds, on the way home over the bridge. He turned back 6 times in the nine hours.
  - Passed: with a crossing never clear he turns back at each of the three, crosses back what he has crossed already, and goes home; homeward he waits.
  - Passed: The Fox view sees him at least 97 of 100 times on the two new outings; Auto camera every time. Everything on wheels is where it is on `main` in 10 minutes of each season, and the flowers too with Auto camera off.
  - Pictures of both outings in the Fox view, and of the hill, the pond and the bridge from close by.
- Notes:
  - Found by the tool: the first path back from the pond came within 1.3 units of the inner line, where the pickup passed. It was moved.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*

## Stage 7 - The ducks in winter

**Original estimate: 0.06**

**Retrospective stage work: 0.05**

- Changes:
  - `js/animals.js`: each duck has a winter lap of two minutes: a call at the duck house, a swim in the open patch, then out on the ice, where it stands on two orange feet and waddles. One goes east, the other round their house. One is out while the other swims.
  - `js/winter.js`: the open patch takes its place and size from `PATCH` in `js/animals.js`, so the two can't disagree.
- Verification:
  - Passed: each is in the water about half the time; they never come closer than 1.2 units to each other, or 0.3 to anything in the lake.
  - Passed: Winter switched on and off while one is far out, running and paused: both are at once where they belong, with feet only on the ice.
  - Passed: everything on wheels is where it is on `main` in 10 minutes of each season, and the flowers too with Auto camera off.
  - Pictures of 12 moments and from close by, and 10 seconds of film; the plan had a minute.
- Notes:
  - On the first try both were in the patch at once and nearly touched. Longer walks solved it.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*

## Stage 8 - Checked as a whole, and written down

**Original estimate: 0.07**

**Retrospective stage work: 0.07**

- Changes: `docs/concepts/README.md` (Animal homes, Watch, Repeatable runs), `TOWN.md` (a chapter, The Crossing), `README.md`, `js/README.md`, the town life checklist, the plans index and the ledger.
- Verification, against the success criteria of Step 2:
  - Passed: 3 hours without a break at each of 45, 80 and 100 km/h in each season, 18 hours in all, with 553 crossings. While he was within 1.5 units of a rail or on a road, nothing on wheels came closer than 3.18 units; 3 is the limit.
  - Passed: at 45 km/h he has made all six outings by 16:18 in summer and 17:42 in winter, and comes home from each.
  - Passed: each duck has been in every quarter of the lake within 3 and a half minutes, and passes through nothing.
  - Passed: in the first hour trains, the pickup and snow are the same as on `main` in both seasons. Partly met: the flowers are the same for the whole hour only with Auto camera off. With it on, its scenes differ, and it shares its random numbers with the flowers.
  - Passed: Pause stops all three. A reload brings them back in 18 of 18 moments, 8 of them on the outing to the Stones, one in the middle of the wooden bridge. Broken layouts and Start over put him in his den.
  - Passed: The Fox view moved by hand, Reset view and Auto camera. The highlights tour started while he is out gives the visitor's town back as it was.
  - The whole diff was reviewed.
- Not met: **nobody can choose The Fox.** Step 2 has a visitor choose it in a list of views, but that list was taken off the page before this cycle; the README says so. The view follows him and is tested, but only Auto camera shows him. A button for him is a decision for Ilya.

## Study closeout

- Cycle retrospective scope: **0.80**, the same as at Step 3. Stage 6 took more than expected, because of the wooden bridge; Stage 7 a little less. One rater, Claude, who had seen the earlier scores.
- Maintainer judgment of a comfortable fit: pending.
- Not checked: a real screen or phone, and `tools/fox.py`, `tools/hour.py` and `tools/tour.py` as they are (their Python Playwright is not in this environment).
- Commit cadence: one commit per stage, each written up before the next began.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*
