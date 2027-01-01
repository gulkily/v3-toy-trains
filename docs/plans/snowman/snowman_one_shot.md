Cycle: snowman; Mode: one-shot; Record/index: [this record](./snowman_one_shot.md) · [plans index](../README.md) · follows [winter](../winter/winter_step4_implementation_summary.md)

Debug mode: disabled

**Cycle estimate: 0.03**

**Cycle retrospective: 0.03**

Status: built and checked 2027-01-01; awaiting merge

## Original request

Ilya, 2027-01-01: "Make the snowman just there, no need for building."

## Authorization

The request above. Build it, push and open a pull request. Merging stays with Ilya.

## Outcome

In winter a snowman stands in front of the Ranger's Cabin from the start: three balls of snow, coal eyes and buttons, a carrot nose, stick arms, a hat and a red scarf. Nobody builds it and it does not change. It is gone in summer.

## Approach, reuse and risks

- A small group in `js/winter.js` with the rest of what is there only in winter.
- It stands beside the porch, so one view has it and the smoke from the chimney. The coordinator suggested the cabin; Ilya left the place open.
- Risk: it is in the way of the pickup, a path or an animal. Check: pictures.

Concepts touched: Seasons (changed). Storage changes: none.

## Verification plan

- Pictures close, from above with the pickup at the cabin, and at night.
- Winter and summer fingerprints; summer views.

## Outcome and verification

Planning commit: `7bc0c61`.

Delivered as planned.

- Passed: pictures close, from above, with the cabin and its smoke, and at night. The fox's walk passes three quarters of a unit away, so it sits down beside the snowman for a while. The pickup stops on the other side of the cabin.
- Passed: 6 winter minutes and 10 summer minutes give the same fingerprints as before. All 20 summer views are identical.
- Not checked: a real screen.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
