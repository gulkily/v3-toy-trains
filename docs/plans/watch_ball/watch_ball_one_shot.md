Cycle: watch_ball; Mode: one-shot; Record/index: [this record](./watch_ball_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 22
Debug mode: disabled
Status: approved, built and checked 2026-12-28; next: Ilya reviews and merges

## Original request

2026-12-27, about Watch: "is there a way to sort out what the key thing on the map is right now, sort of a "where the ball is" and follow the ball?" Then: "with a little bit of variance for high/low engagement/impact variance".

## Authorization

Approved by Ilya, 2026-12-28: "approved watch ball one shot, no need for a one-minute video, i'll run it myself". Build on `feat/watch-ball`, push and open a PR; merging stays with Ilya.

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

An hour at computer and phone size: the shares above, the rhythm of high and low, scene lengths, and nothing under the tables. An hour of driving identical to `main`. No video: Ilya runs it himself.

Not included: sound, captions, moving the camera within a scene, changes to Follow.

Size: medium.

*— Claude · 2026-12-28 UTC · Model: claude-opus-5-6*

## Built and checked

Built in `d7a4693`. An hour of Watch, at computer and phone size:

| | Computer | Phone |
| --- | --- | --- |
| High moments filmed | 36, about every 75 s (middle gap) | 37, about every 82 s |
| Highs where it really happened in the picture | 33 | 33 |
| High scenes, middle length | 7.5 s | 7.0 s |
| Calm scenes, middle length | 12.5 s | 12.3 s |
| Time spent on high / middle / calm | 8 / 50 / 42% | 8 / 55 / 37% |
| Longest a vehicle went unseen | 3 min 45 s | 3 min 56 s |

- No scene was shorter than 5 seconds, nothing was under the tables, and vehicles were hidden 1% of the time or less.
- An hour of driving is identical to `main`, with the scoring running all through it. A choice takes about 1 millisecond.
- Park all, Start over and reload work. No page errors.
- Also run merged with PR #22 and PR #23: same results.
- Tuned after the first run: Service had the ball too often, the calm share was over half, and "waiting at the crossing" often missed its train.

Different from the plan: a place can go unseen for up to about 12 minutes, not five, because there are ten of them and calm scenes would crowd out the rest.

Limits: the scores are a judgment of what is interesting; they are easy to change in `stories`. Not tried on a real phone. `./v3 toys check` was not run.

*— Claude · 2026-12-28 UTC · Model: claude-opus-5-6*
