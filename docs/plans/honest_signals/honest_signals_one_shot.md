Cycle: honest_signals; Mode: one-shot; Record/index: [this record](./honest_signals_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 16
Debug mode: disabled
Status: plan written 2026-12-26; awaiting Ilya's approval before any building

## Original request

2026-12-26: "i'm seeing trains go past red signals all the time, how to fix?" Then, after Claude suggested correcting the lamps without changing how trains drive: "trains should wait for red signals".

## Authorization

The second message sets the direction and is wider than what Claude had offered, so building waits for Ilya's approval of this plan. After it: build on `feat/honest-signals`, push and open a PR; merging stays with Ilya.

## The problem

- Trains never look at the signals. They only keep 4 apart.
- The lamps are wrong too. A signal finds the arriving train itself and turns red just before its nose gets there. In an hour at 45 km/h, all 1,198 signals passed were red.
- Found while testing: at top speed the layout can jam for good, already on `main`. The pickup, on a lap, and the Service train reached the same join together, and each waited for the other. The other trains then queued behind them.

## Outcome

- No train, nor the pickup on a lap, passes a red signal. It stops just before it, and the panel says "waiting at a red signal".
- A signal is red only for something really ahead of it. It turns red once a train's nose has passed, so the rest of that train rolls by a red, as on a real railway.
- Each lamp shows only to the trains it is for. A small hood hides it from behind.
- Two vehicles that reach a join together no longer block each other: the one already on the through line goes first.
- Station stops, jobs, parking and the pickup's trips go on as before.

## Tried before planning

A throwaway copy with the lamps corrected and the trains and pickup obeying them, for one simulated hour at each speed:

| | 45 today | 45 obeying | 70 today | 70 obeying | 100 today | 100 obeying |
| --- | --- | --- | --- | --- | --- | --- |
| Red signals passed | 1,198 | 0 | 1,299 | 0 | 408 | 0 |
| Station stops | 301 | 300 | 388 | 382 | 155 (jammed) | 435 |
| Waits at red | – | 23 | – | 26 | – | 48 |
| Longest standstill, seconds | 53 | 52 | 36 | 35 | jammed | 26 |
| "Park all" finished, seconds | 111 | 90 | 68 | 78 | never | 77 |

- An earlier version jammed within a minute, because the pickup held itself at red. That is the kind of mistake to watch for.
- The top-speed jam didn't occur when obeying. That is one hour, not proof, so the join rule is still needed. The join rule and the hoods have not been tried yet.

## Approach, reuse and risks

- `trainAhead`: leave out a vehicle that hasn't reached the signal yet.
- `blockAhead` already walks each train's coming route. It also notes the first red signal on the way, and `drive` brakes for it as it does for a train. The pickup's lap (`stepRail`) does the same.
- The existing distance between trains stays as a second safeguard.
- **High risk: a jam.** Check: ten simulated hours at each of three speeds, from different starting points, plus Stops off, AI off and hand-set switches. Any standstill over two minutes counts as a failure. Mitigation: the join rule; and if a jam is still found, stop and report it rather than ship.
- Risk: a signal turns red too late to stop for. In the trial trains stopped anyway, a few of them abruptly. Mitigation: a train that can no longer stop smoothly passes that one signal, as real ones do. Check: count them. If there are more than a few an hour, find out why.
- Risk: hooded lamps are harder to see from above. Check: screenshots of the Overview, a station and a Follow view.
- Risk: a layout kept from before opens with a train just past a red. Check: reopen several.

Concepts touched: signals and right of way (created).

## Verification plan

The checks above, and the table again on the finished version. An event log will differ from `main` this time, because the trains drive differently; stops, distance, jobs and trips are compared instead. A kept layout goes on exactly like an unbroken run. A real phone is Ilya's check.

Not included: new signals, different places for them, and how fast trains go.

Base: `feat/phone-panels` (PR #12), on `main` at `d1599f3`. Planning commit: pending.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
