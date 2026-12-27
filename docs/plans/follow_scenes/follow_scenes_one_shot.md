Cycle: follow_scenes; Mode: one-shot; Record/index: [this record](./follow_scenes_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 17
Debug mode: disabled
Status: plan written 2026-12-26; choice 1 settled 2026-12-27; awaiting Ilya's choice of transition and approval before any building

## Original request

2026-12-26: "the follow modes are very disorienting because of the continuous camera movement. i propose a new follow mode based around scenes, where the scene is static for about 5-15 seconds, and then switches without motion." Then: "a nice effect would be some kind of scene transitions".

## Authorization

The request sets the direction. Two choices below were Ilya's; the first is settled and the transition is still open, so building waits for that and his approval of this plan. After it: build on `feat/follow-scenes`, push and open a PR; merging stays with Ilya.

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
2. **Which transition?** All are in the preview.
   - Dissolve, 0.7 seconds. *Recommended:* the calmest, and it suits long watching.
   - Through dark, iris (closes on the train and opens on it again), wipe, or a plain cut.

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

Not included: the Cab views, which move with the train by nature; the flights between the other views; a watch mode or sound for the hour-long video. Scenes would be the base for that watch mode.

Base: `main` at `8e7d69b`. Planning commit: this one.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*
