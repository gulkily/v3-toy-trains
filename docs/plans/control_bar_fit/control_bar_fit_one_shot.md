Cycle: control_bar_fit; Mode: one-shot; Record/index: [this record](./control_bar_fit_one_shot.md) · [plans index](../README.md) · follows [highlights_tour](../highlights_tour/highlights_tour_step4_implementation_summary.md) and PR 50

Debug mode: disabled

**Cycle estimate: 0.04**

**Cycle retrospective: 0.04**

Status: built and checked 2027-01-01; awaiting merge

## Original request

Ilya, 2027-01-01, to three fixes offered after PR 50 (the control bar takes two rows at 1280 pixels wide, "Service" and "Pickup" overlap on very narrow phones, and the README describes the old view arrows): "please do these fixes"

## Authorization

The request above. Build it, push and open a pull request. Merging stays with Ilya.

## Outcome

The control bar is one row in a window 1280 pixels wide, in winter too, also while the tour's button says Stop. On a phone 320 pixels wide the four vehicle names can be read. The README says what the vehicle buttons and Watch do.

## Approach, reuse and risks

- Styles only, in `index.html`: less room between and inside the controls in windows up to 1400 pixels wide; on phones each vehicle button is as wide as its name needs, in smaller letters below 350 pixels.
- Risk: buttons get hard to tap. Check: every one stays 44 pixels high.

Concepts touched: none. Storage changes: none.

## Verification plan

- Measure the bar's rows and whether any name is wider than its button, at 320, 350, 375, 600, 1024, 1280, 1400 and 1920 pixels, in winter and summer.
- Pictures at 320, 375 and 1280.

## Outcome and verification

Planning commit: `59373b5`.

Delivered as planned. The bar may also reach a little further to the right in windows up to 1400 pixels, so that other systems' letters fit too.

- Passed: one row at 1240, 1280, 1400, 1440 and 1920 pixels, with Highlights, with Stop and in summer without the button. At 1024 pixels it is two rows.
- Passed: at 320, 350, 375, 600 and 667 pixels no name is wider than its button. Every button is at least 44 pixels high at every size.
- Passed: pictures at 320, 375 and 1280. Stop, Watch and a vehicle button still leave the highlights tour cleanly.
- Not checked: a real screen or phone, whose letters may be a little wider.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
