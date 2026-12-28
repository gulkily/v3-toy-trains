Cycle: opening; Mode: one-shot; Record/index: [this record](./opening_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 24
Debug mode: disabled
Status: built and checked 2026-12-28; awaiting merge

## Original request

2026-12-28: "here is what the starting sequence should be when you open it and you're not returning to saved. the first scene is the overview. it stays in overview for a good 20-25 seconds, and until all the trains are out of the depot. then, it slowly (2-5 seconds) pans to the first view (the red train), and from then on, the sequence we already have for watch mode are. the watch mode still needs a bit of work. unless it is a purposefully peaceful scene, like the lake and the fox, it should always be framed with some action, and if we are following a vehicle for several scenes, we should make sure that the transitions do not pause the motion."

## Authorization

The request above: build, push and open a PR. Merging stays with Ilya.

## Outcome

- **The opening.** A first visit, and Start over, begin in Watch: the Overview for about 22 seconds, longer if a train is still in the depot building; then one slow 4-second flight down to Red on the move; then Watch as usual. Returning to a kept layout is unchanged. Choosing another view ends the opening.
- **Action.** Every Watch scene has something moving in the picture from the start, and ends soon after the last thing in it stops. The Lake and the Fox are the peaceful ones and are left alone.
- **Motion through the change.** Today the outgoing picture is a frozen copy that fades away, so the train seems to stop. Both pictures keep running instead. Between two scenes on the same vehicle only a dissolve or a wipe is used; the iris and the dip to black, which hide the vehicle for a moment, are kept for changing the subject.

Before this change, over an hour at 1280 by 800: something was moving 76% of the time outside peaceful scenes, and 101 of 318 scenes had a lull of over 3 seconds. The aims are over 95% and close to none.

## Approach, reuse and risks

- The look ahead Watch already has (`trainAheadPath`, `truck.ahead`) says who will be moving in which picture. A place or a vehicle with nothing moving soon isn't chosen.
- The flight uses the camera's existing `blend`; the scene it lands on is chosen for where Red will be when it arrives.
- During a change the scene is drawn twice, once for each camera, for under a second. Risk: slow phones. Check: cost of a double frame; the second drawing reuses the shadows.
- Risk: places are shown less often. Check: how often each comes up in an hour.
- The trains must drive exactly as before.

Storage changes: none.

## Verification plan

The opening's timings and pictures at computer and phone size; Start over; a kept layout; leaving during the opening; reduced motion. An hour of Watch at both sizes with the measures above. The vehicle's movement in the outgoing picture during a change. An hour of driving identical to `main`.

Not included: new places, changes to Follow's choice of scenes, a video.

## Built and checked

- **The opening:** the last train clears the depot building at about 19 seconds; the flight starts at 22 and lands on Red at 26, moving and in plain sight, at both sizes. Red keeps the picture for its first scenes, then Watch goes on.
- An hour of Watch:

| | Computer, before | Computer, now | Phone, before | Phone, now |
| --- | --- | --- | --- | --- |
| Something moving, outside peaceful scenes | 77% | 96% | 73% | 97% |
| Scenes with a lull of over 3 seconds | 101 of 326 | 5 of 316 | 118 of 321 | 5 of 299 |
| Longest lull | 15 s | 5 s | 14 s | 5 s |

- High moments still come about as often: 36 an hour on a computer (34 landed), 39 on a phone (33 landed). No scene is under 5 seconds.
- The outgoing picture keeps moving during a change.
- Start over plays the opening. A kept layout opens where it was left. Choosing another view ends the opening. With reduced motion the page opens paused; after Play it cuts to Red instead of flying.
- An hour of driving, with the opening and Watch running, is identical to `main`. `./v3 toys check` passes.

Limits: stations and the Church come up less often than before, on a phone the Church only about twice an hour, because they wait for a train. During a change a frame costs about half as much again on this machine, which has no graphics card. Not tried on a real phone.

*— Claude · 2026-12-28 UTC · Model: claude-opus-5-6*
