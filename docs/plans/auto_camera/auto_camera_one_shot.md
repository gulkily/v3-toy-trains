Cycle: auto_camera; Mode: one-shot; Record/index: [this record](./auto_camera_one_shot.md) · [plans index](../README.md) · follows [shower_button](../shower_button/shower_button_one_shot.md) and [control_bar_fit](../control_bar_fit/control_bar_fit_one_shot.md)

Debug mode: disabled

Effort study: `railspike-effort`, reference R1. The ledger file is added with the completion commit.

**Cycle estimate: 0.03**

**Cycle retrospective: 0.03**

Status: built and checked 2027-01-01; awaiting merge

## Original request

Ilya, 2027-01-01: "what do we rename the watch checkbox to to make it obvious what it does"

The answer offered Auto camera. Ilya, the same day: "approved one-shot rename to auto camera"

## Authorization

The approval above. Build it, push and open a pull request. Merging stays with Ilya.

## Outcome

The box that was labelled Watch is labelled **Auto camera**. It does what it did.

## Approach, reuse and risks

- `index.html`: the label's words. The README uses the new name.
- In the code and the concept inventory the name stays Watch (`#watch`, `WATCH`, `watching`, `state.spot`), so kept layouts and the tests are untouched. The inventory says what the box is called on the page.
- Risk: the longer label puts the control bar on two rows. Check: the bar's height at every 20 pixels from 1280 to 1660 wide, in both seasons; styles only if it wraps.

Concepts touched: Watch (its label on the page). Storage changes: none.

## Verification plan

- The bar's height from 1280 to 1660 pixels wide and at 1920, winter and summer. Phone sizes with More open.
- The box still turns the view on and off.
- 10 summer minutes and the first 12 winter minutes give the same fingerprints as before.

## Study history

- Intake and execution entry, 2027-01-01: **0.03**, scope v1. Prior exposure: the label and the bar's fit were tried in the working tree before this record was written. Nothing was committed before this plan. Single exposed Claude rater.
- Starting revision: `a98ebc5`. Branch: `feat/auto_camera`.
- Planning commit: `ba1fe3b`.
- Closeout, 2027-01-01: retrospective scope **0.03**. Comfortable fit: yes. Maintainer judgment pending.

## Outcome and verification

Delivered as planned.

![The control bar at 1280 pixels wide in winter](./auto_camera_bar.jpg)

- The longer label did put the bar on two rows in winter at 1280 and 1300 pixels wide, and just above 1560. Fixed with styles: in winter windows up to 1340 pixels wide the buttons have a little less room inside and between them, and the tighter spacing of control_bar_fit now applies up to 1600 pixels, not 1560.
- Passed: the bar is one row at every 20 pixels from 1280 to 1660 wide, at 1561 and at 1920, in both seasons. The tightest is 1280 in winter, with 24 pixels to spare. Every button is still 44 pixels high.
- Passed: at 390 and 320 pixels wide with More open, the label fits on one line and the page is no wider than the screen.
- Passed: the box turns the view off and on.
- Passed: 10 summer minutes and the first 12 winter minutes give the same fingerprints as before.
- Not checked: a real screen or phone, and fonts other than this headless browser's.
- Left as it is: "Watch" in the code, in `js/README.md` and in the concept inventory, which now says what the box is called on the page.

Final review: the diff is the label and two style rules in `index.html`, the README, one line in the concept inventory and this cycle's records.

Commit, merge and publication: built on `feat/auto_camera`; pull request open; not merged.

*— Claude · 2027-01-01 UTC · Model: claude-fable-5-2*
