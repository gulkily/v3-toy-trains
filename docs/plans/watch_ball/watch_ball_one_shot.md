Cycle: watch_ball; Mode: one-shot; Record/index: [this record](./watch_ball_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 22
Debug mode: disabled
Status: plan written 2026-12-28; awaiting Ilya's approval before any building

## Original request

2026-12-27, about Watch: "is there a way to sort out what the key thing on the map is right now, sort of a "where the ball is" and follow the ball?" Then: "with a little bit of variance for high/low engagement/impact variance".

## Authorization

The request asks whether this can be done; this plan is the answer. Building waits for Ilya's approval. After that: build on `feat/watch-ball`, push and open a PR; merging stays with Ilya.

## Outcome

Watch films the town the way a match is filmed. At any moment one thing is the ball: the most interesting thing happening. Watch stays with it for a few scenes, then goes where the ball goes next.

Today Watch takes turns: whichever vehicle hasn't been shown for longest is next, whatever it is doing.

## What the ball is

Each vehicle and place gets a score for what it is doing now, or will be doing in the next 15 seconds:

| Impact | What is happening |
| --- | --- |
| High | Two trains passing or meeting; a train held at a red signal while another comes through; the pickup setting its wheels on the rails, or waiting at a crossing as a train passes; trains leaving the depot |
| Middle | A train over a bridge; arriving at or leaving a station; the pickup parking; the fox out |
| Low | A train running alone; the lake, a quiet station, the whole town from above |

- **It stays with the ball.** Two to four scenes on the same story, such as the approach, the meeting, and one train leaving. It doesn't cut away in the middle.
- **It passes the ball.** When two vehicles meet, Watch can leave with the other one.
- **It gets there first.** The page already works out where each vehicle will be in 15 seconds, so the scene can open just before the thing happens.

## High and low

- After a high moment comes a quieter one, so it breathes: roughly one high every minute or two, with calm in between.
- High scenes are closer and shorter, about 6 to 9 seconds. Low ones are wider and longer, about 11 to 15.
- A little chance is mixed in, so it doesn't settle into a pattern.
- If nothing much is happening, it says so with a wide, slow scene and doesn't make something up.
- Nobody is forgotten: anything not shown for five minutes gets a turn.

## Approach, reuse and risks

- One new function scores what is happening; `nextUp` asks it instead of taking turns. The scenes, transitions and controls stay as they are.
- It reuses the look ahead (`trainAheadPath`, `truck.ahead`), the signals, the stops and `stepFox.left`. `chooseScene` also takes how close and how long the scene should be.
- A small ring on the signal box map marks the ball, for when the controls are showing.
- It only reads the layout. The trains must drive exactly as before.
- Risk: it sticks to one busy place, such as the bridge. Check: how often each thing and each place is shown in an hour.
- Risk: it promises something that doesn't happen, because a signal changed. Check: how many high scenes really contain their event. Aim for four out of five.
- Risk: scoring slows the page. Check: time per choice.

Storage changes: none.

## Verification plan

An hour at computer and phone size: the shares above, the rhythm of high and low, scene lengths, and nothing under the tables. An hour of driving identical to `main`. Then a one-minute video of the new Watch, so Ilya can judge the feel before merging.

Not included: sound, captions, moving the camera within a scene, changes to Follow.

Size: medium.

*— Claude · 2026-12-28 UTC · Model: claude-opus-5-6*
