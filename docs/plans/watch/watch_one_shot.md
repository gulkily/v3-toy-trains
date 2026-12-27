Cycle: watch; Mode: one-shot; Record/index: [this record](./watch_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 21
Debug mode: disabled
Status: plan approved, built and checked 2026-12-27; next: Ilya reviews and merges

## Original request

2026-12-27: "how do we record the video?" A one-minute trial was made outside the page, stepping it frame by frame. The hour-long video needs a view that wanders by itself, with no controls in the picture. Asked whether to plan that as a Watch view, ahead of `ranger_truck`: "Yes, please rate heading the controls on the computer in watch mode." (Dictated; read as "please add hiding the controls".)

## Authorization

Approved by Ilya, 2026-12-27: "Yes, please go ahead." Build on `feat/watch`, push and open a PR; merging stays with Ilya.

## Outcome

**Watch** is a new view, right after Overview. Choose it and leave it alone: the picture goes from one still scene to another across the whole town, and the controls disappear.

- **What it shows:** mostly the three trains and the pickup, in turn, with a place in between now and then: the Overview, a station, the Church, the Lake, the Fox when it is out. Never under the tables. The same thing never comes twice in a row.
- **Pace and changes:** as in Follow. Scenes of about 10 seconds, mostly dissolves, with the wipe, the iris and through dark taking turns.
- **Controls:** the signal box, the bottom bar and the mouse pointer go away after 3 seconds without the mouse moving. Moving the mouse, a tap or a key brings them back, and 3 seconds later they go again. They stay while the pointer is on them. This works on computers and phones.
- **Leaving:** choose another view, or tap a train to follow it. The controls then stay, as now.
- **Dragging or zooming** adjusts the scene, and the next one starts fresh, as in Follow.

## Approach, reuse and risks

- Watch is a list of what to show next on top of the Follow scenes. It reuses `chooseScene`, `watchScene`, `change`, the `spotView` places and the station views. No second camera and no second set of transitions.
- The vehicle that is most worth seeing goes first: one that is moving, and hasn't been shown for a while. A train resting in the depot is mostly skipped.
- A place is shown for 8 to 10 seconds without moving the camera. The fox is only picked while it is out of its den.
- With the controls hidden, a scene uses the whole window. When they come back they lie over the picture, and the scene doesn't jump.
- The phone's hide button and its kept setting (`bare`) stay as they are. Watch hides the controls by itself and doesn't change that setting.
- Watch asks the browser to keep the screen on, where the browser allows it. Where it doesn't, nothing is shown about it.
- Risk: someone can't find the controls again. Any movement, tap or key brings them back, and keyboard focus on a control keeps them visible.
- Risk: something builds up over an hour and slows the page. Check: count objects and time frames at the start and the end of an hour.
- Risk: on ZenMemes the site's own back button is outside the toy, so it stays in the picture. For recording, open `index.html` directly.

Concepts touched: Follow scenes (extended).

Storage changes: none. The kept layout already holds the view's name, so a reload opens in Watch again.

## Verification plan

- An hour of Watch at computer and upright phone size: how long scenes last, how often each thing is shown, nothing twice in a row, never under the tables, the fox only when it is out, vehicles in the picture and not hidden.
- An hour of driving is identical to `main`.
- Controls: hidden after 3 seconds, back on mouse, tap and key; kept while in use; back for good after leaving Watch. The phone's hide button still works.
- Reload, Start over, Pause, reduced motion (plain cuts).
- Objects and frame time after an hour compared with the start.
- Pictures of several scenes, with and without the controls.

Not included: sound or music, a record button, opening the page in Watch on a first visit, choosing which things Watch shows.

Size: small to medium.

Base: `main` at `4c3c850`. Planning commit: this one.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*

## Built and checked

Built in `e812d1f`.

- An hour at computer size: 357 scenes, about 65 for each vehicle and 91 of places. Middle length 9.6 seconds, longest 15; one was shorter than 5. Nothing came twice in a row, nothing was under the tables, and the fox was always out when shown. Vehicles were hidden 1% of the time. Phone size gave the same picture.
- An hour of driving is identical to `main`.
- Nothing builds up: after an hour the object count and the frame time are the same as at the start.
- Controls: gone after 3 seconds, back on mouse, tap and key; they stay with the pointer on them and while paused; back for good after leaving Watch. The scene doesn't jump when they return.
- Reload and Start over work; Start over goes to the Overview.
- Also run as an iPhone in Safari's engine (WebKit): taps, hiding, and every transition. No page errors.

Added to the plan: while paused, the controls stay.

Limits: keeping the screen on depends on the browser, and wasn't tested on a real device. Not tried on a real phone. `./v3 toys check` was not run.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*
