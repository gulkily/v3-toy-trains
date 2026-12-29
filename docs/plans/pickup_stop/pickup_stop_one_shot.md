Cycle: pickup_stop; Mode: one-shot; Record/index: [this record](./pickup_stop_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: built 2026-12-29 on `feat/pickup_stop`; next permitted action: Ilya reviews and merges

## Original request

2026-12-29, Ilya in the Model Train Set thread on ZenMemes (`reply-20261229071011-6c96fc29`): "i think trains should have to stop to raise/lower the electrical pickup"

## Authorization

2026-12-29, after a triage of that thread listed this as a one-shot: "please complete one-shots that do not require feedback". Build, push and open a PR. Merging stays with Ilya.

## Outcome

Green and the Service train carry a pickup arm (pantograph). Today the arm goes up and down while the train rolls, in the moment it enters or leaves the wired inner loop.

- **The arm moves only while its train stands.**
- **Up:** a train coming in over the Back switch stops just inside the wired loop, raises the arm, and goes on.
- **Down:** a train about to leave over the Front switch stops just before it, still under the wire, lowers the arm, and goes on.
- **Power follows the arm.** Under the wire with the arm down, Green runs on its battery and the Service train on its diesel, and neither takes charge from the wire.
- The status line says "stopped to raise the pantograph" or "stopped to lower the pantograph".

Not included: the Service train giving Green a boost (the other request in the thread); any change to the wire, the switches or the timetable.

## Approach and risks

One planned stop per change, kept on the train as `arm` (where to stand, and which way the arm goes), braked for like a station stop in `drive()`. The arm's own motion in `stepAll()` then waits for the train to stand.

- **A route that changes late.** A train that could not stop before the Front switch stops as soon as it comfortably can and lowers the arm there. The same rule covers any arm found in the wrong position (an older saved visit).
- **Trains behind.** A train standing for its arm is an ordinary standing train to the one behind and to the signals. Check that an hour runs with no train stuck.
- **The repeatable hour changes.** The first hour gets new stops, so its scenes and fingerprints change once. Two runs must still match each other.
- **Saved visits.** `arm` is saved with the train. A visit saved before this change comes back without it and is put right by the rule above.

## Reuse decisions

The stop uses the brake curve and arrival test that station stops use in `drive()`. `route()` already says whether a train will take the Front switch. `setPanto()`, `modeMsg`, `TRAIN_KEYS` and `tools/hour.py` are used as they are.

## Completion conditions

Open the page: Green leaves the depot, comes in over the Back switch, stands, raises the arm, goes. On its way out it stands before the Front switch, lowers the arm, goes. The Service train does the same. No arm moves on a moving train in a simulated hour.

Concepts touched: none recorded in this repo.

## Verification and recovery plan

`tools/hour.py`: one hour, twice, identical; every "stopped to raise/lower" event listed; no train stuck; a probe that no arm changed while its train moved. Screenshots of both stops. README line for Green and Service updated.

Starting revision: `6328b0f` on `main`. Planning commit: `e88343e`.

## Dated execution history

2026-12-29:

- Built as planned in `index.html`: `armPlan()` and `setArm()` before `drive()`, the stop inside `drive()`, the arm's motion in `stepAll()`, `onWire()` for charge and the cab lamps, `arm` in `TRAIN_KEYS`.
- **Added:** a train standing anyway (station, depot) puts its arm where it belongs, so no train stops twice.
- **Added:** the Service train stops a loco's length further in, because its loco is the second car.
- **Correction:** the status said "arriving at Pondside" during the stop to raise, because Pondside is the next station. The arm stop now names itself when it comes first.
- **Added to `tools/hour.py`:** it counts each time an arm moved on a moving train ("slips") and fails if there are any. The probe gives each arm's position for it.
- **Not changed:** `trainAheadPath()`, which Watch and the pickup use to guess where a train will be, does not know about these stops. A train is then a little behind the guess for about three seconds.

## Outcome

Delivered as described under Outcome. In the first hour Green raises its arm once, coming onto the loop at 1:10, and the Service train raises and lowers eight times each. A stop takes about three seconds: braking, 1.25 s for the arm, and away.

## Verification

- `python3 tools/hour.py a1.json`, then `a2.json --compare a1.json`: identical, 60 minutes, 202 scenes, 1,880 events, last fingerprint `4f1e97cc0114`. Before the change: 195 scenes, 1,823 events, `7e91c4cb2692`. No slips, no page errors, no train stuck.
- Station stops in the hour are unchanged: Red 108, Green 180, Service 6.
- Park all at minute 5: Green stops before the Front switch and lowers; all three reach the depot. Run again: Green raises on coming back in. No slips.
- A saved visit with both arms turned the wrong way: both trains stop within two seconds, put the arm right and go on.
- Looked at: Green standing inside the loop with the arm half up, and the Service train standing before the Front switch with the arm half down, drawn from saved state.
- Not checked: a phone; v3 hosting (nothing in the pack's contract changed).

## Final review

Diff read: `index.html`, `tools/hour.py`, `README.md`, this record and the index. No change outside the request. The first hour's fingerprints change once, as the plan said.

Commit status: completion commit `17b84bd`, then one commit that takes a stray Python cache file back out; not merged.

*— Claude · 2026-12-29 UTC · Model: claude-fable-5-2*
