Cycle: follow_scenes; Mode: one-shot; Record/index: [this record](./follow_scenes_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 17
Debug mode: disabled
Status: plan written 2026-12-26; approved, built and checked 2026-12-27; next: Ilya reviews and merges

## Original request

2026-12-26: "the follow modes are very disorienting because of the continuous camera movement. i propose a new follow mode based around scenes, where the scene is static for about 5-15 seconds, and then switches without motion." Then: "a nice effect would be some kind of scene transitions".

## Authorization

Ilya, 2026-12-27, after being told the plan needed only a transition and his approval: "follow_scenes first, please", then "dissolve sounds great" and "you can also rotate a few classics". Build on `feat/follow-scenes`, push and open a PR; merging stays with Ilya.

Added the same day: "please for now disable in-cabin follow scenes, the cabin insides are not yet finished for any of the vehicles." So the Cab views leave the view list, and tapping a followed vehicle no longer goes into its cab. The cab code stays, behind one switch, for when the insides are finished. A layout kept in a cab opens in Follow on the same vehicle.

## Outcome

- Follow shows its vehicle in scenes. The camera stands still while the vehicle travels through the picture, for about 5 to 15 seconds. Then the picture changes to the next scene.
- The camera never travels in Follow, including on the way in: choosing Follow, or tapping a train, changes the picture in the same way.
- It works for all three trains and the pickup.

## How a scene is chosen

- The page works out where the vehicle will be over the next 15 seconds, from its route and speed. It places the camera so that the vehicle crosses the picture in about 10.
- The camera always looks from the front half of the layout, within 60 degrees of the Overview. Left and right then keep their meaning from one scene to the next.
- Each scene differs clearly from the last in angle or distance, and avoids views where a building or tree hides the vehicle.
- It changes early if the vehicle leaves the picture. It changes at 15 seconds if the vehicle is standing at a station.

## Tried before planning

A throwaway copy, following each train for 200 to 300 seconds at 45 km/h:

- 66 of 68 scenes lasted between 5 and 15 seconds; the shortest was 4.4.
- The vehicle was hidden in no more than 11% of the points checked in any scene.
- The preview video follows Red for about a minute, with a different transition at each change.
- Not tried yet: the pickup, other speeds, phones held upright, and how long choosing a scene takes on a phone.

## Choices for Ilya

1. **What happens to the moving Follow camera?** Settled: scenes replace it, and the view list stays the same length. Ilya, 2026-12-27: "yes, replace the moving follow camera".
   - Not chosen: keeping both, as "Follow" (scenes) and "Chase" (moving).
2. **Which transition?** Settled: mostly dissolves of 0.7 seconds, with the wipe, the iris and through dark taking turns in between. Choosing Follow or another vehicle always dissolves.

## Approach, reuse and risks

- `placeCamera` gets a branch for scenes in place of the Follow one. `segs`, `links`, `follow` and `posAt` give the coming route; `rider` and `rideOn` stay as they are.
- The transition is a still copy of the last picture on a canvas over the layout, faded out. The layout keeps running underneath.
- Dragging or zooming during a scene adjusts that scene; the next one starts fresh.
- A browser set to reduced motion gets plain cuts.
- Risk: choosing a scene causes a hitch, since it tests many camera places. Mitigation: work it out over several frames before it is needed. Check: the longest frame at a change.
- Risk: the route guess is wrong because a switch changes. Mitigation: the early change. Check: count scenes under 5 seconds in an hour.
- Risk: the pickup's route is described differently from the trains'. Check: follow it through a whole trip, including the car parks and a lap on the rails.
- Risk: a narrow upright picture leaves less room. Check: scene lengths at phone size.
- A layout kept in Follow opens on a new scene. Nothing new is stored.

Concepts touched: views (changed).

## Verification plan

An hour with each vehicle at 45 km/h, and shorter runs at 20 and 100: scene lengths, share of time hidden, and proof that the camera is still within every scene. Then: Stops off, Park all, Pause, tapping between vehicles, dragging in a scene, reduced motion, upright phone size, and an hour's events identical to `main`. A real phone is Ilya's check.

Not included: finishing the cab insides; the flights between the other views; a watch mode or sound for the hour-long video. Scenes would be the base for that watch mode.

Base: `main` at `db04c73` (first planned at `8e7d69b`). Planning commits: `59e4b28`, and this one with the approval.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*

## Built and checked

Built in `92e1a92`.

An hour following each vehicle at 45 km/h, desktop size:

| Vehicle | Scenes | Shortest | Middle | Under 5 s | Hidden |
| --- | --- | --- | --- | --- | --- |
| Red | 369 | 7.2 s | 9.6 s | 0 | 2% of the time |
| Green | 344 | 7.3 s | 9.5 s | 0 | 1% |
| Service | 353 | 3.9 s | 9.9 s | 3 | 2% |
| Pickup | 319 | 5.8 s | 10.5 s | 0 | 1% |

- The camera didn't move within any scene, and no scene lasted over 15 seconds. The same holds at 20 and 100 km/h, with Stops off, after Park all, and at upright phone size.
- Choosing a scene takes about 1 millisecond, 13 at most, so it isn't spread over frames as planned.
- An hour of driving is identical to `main`, with scenes being chosen all the way through.
- Pictures of every transition halfway; each one clears away at the end, also when another interrupts it.
- Tapping a followed vehicle keeps following it; tapping another changes to that one. After a drag the scene holds for 5 seconds. A layout kept in Follow opens in Follow, and one kept in a cab opens in Follow on that vehicle.
- Corrected: the iris stayed black too long in the middle.

Also rerun here: the eight-hour check of the opening from `gentle_start`. That run hadn't moved the cars' positions along, which the trains use to keep apart. Done properly there is still no jam; the longest standstill was 52 seconds (Service).

Limits: at 100 km/h the camera stands far back, so the train looks small. Not tried on a real phone. `./v3 toys check` was not run.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*
