Cycle: lamps_one_by_one; Mode: one-shot; Record/index: [this record](./lamps_one_by_one_one_shot.md) · [plans index](../README.md) · follows [winter](../winter/winter_step4_implementation_summary.md)

Debug mode: disabled

**Cycle estimate: 0.05**

**Cycle retrospective: 0.05**

Status: built and checked 2027-01-01; awaiting merge

## Original request

Ilya, 2027-01-01: "please add lamps coming on one by one".

## Authorization

The request above. Build it, push and open a pull request. Merging stays with Ilya.

## Outcome

As New Year's Eve gets dark, the lamps come on one after the other: first those at the depot, then from station to station, the furthest last. In the morning they go off in the opposite order. They all came up together before.

## Approach, reuse and risks

- Every lamp already has a glow and a patch of light on the snow (`halo`, `pool` in `js/winter.js`). Each now gets its own brightness, from how dark it is and its place in the order. Nothing has to be kept with the layout.
- The bulb itself is dim in the dusk until its lamp is on.
- Windows, the strings of lights and the Apartments stay as they are.
- Risk: it changes how the trains drive. Nothing reads it. Check: fingerprints.

Concepts touched: Seasons (changed). Storage changes: none.

## Verification plan

- Pictures at several moments of the dusk, from far off and at one station; full night the same as before.
- Winter and summer fingerprints; summer views.

## Outcome and verification

Planning commit: `1a5fc78`.

Delivered as planned.

- Passed: pictures at six moments of the dusk. The depot's lamps are on first and the furthest stations' last. With full night the picture is the same, pixel for pixel, as before.
- Passed: 64 winter minutes, with the evening in them, and 10 summer minutes give the same fingerprints as before. All 20 summer views are identical.
- Not checked: a real screen.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
