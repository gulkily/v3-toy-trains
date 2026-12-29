Cycle: pickup_stop; Mode: one-shot; Record/index: [this record](./pickup_stop_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: plan written on `feat/pickup_stop`; next permitted action: build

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

Starting revision: `6328b0f` on `main`. Planning commit: pending.

*— Claude · 2026-12-29 UTC · Model: claude-fable-5-2*
