Cycle: shower_button; Mode: one-shot; Record/index: [this record](./shower_button_one_shot.md) · [plans index](../README.md) · follows [snow_shower](../snow_shower/snow_shower_one_shot.md), merged in PR #53

Debug mode: disabled

Effort study: `railspike-effort`, reference R1. The ledger file is added with the completion commit.

**Cycle estimate: 0.05**

Status: plan written 2027-01-01; being built on `feat/shower_button`.

## Original request

Ilya, 2027-01-01, after PR #53: "i can't seem to ever see the showers, can you please rubber ducky it. i'd like to be able to have a button, ideally"

## Authorization

The request above, for a button. Build it, push and open a pull request. Merging stays with Ilya. This changes answer 3 of the snow_shower plan ("There is no button to start a shower").

## Why no shower was seen

- The page Ilya had open was `main` before PR #53 was merged, so it had no showers. The console line from that pull request failed there with "shower is not defined".
- With the showers in, one still takes long to come: none in the first day, so the first is about 75 minutes into a fresh visit, and Start over begins that wait again. A kept layout gets its first one after 15 minutes.
- The layout's clock only runs while the page is in front and not paused.
- With reduced motion on, no flakes are drawn.

No fault was found in the shower code.

## Outcome

A **Snow** button in the control bar, there in winter. Pressing it starts a shower at once.

- It ends the first day, as the other controls that change what the town does.
- The showers after it keep their half hours from this one.
- It is off while a shower is falling and during the Highlights tour.
- On a phone it is among the controls that More opens.
- The control bar stays one row in a window 1280 pixels wide, in winter too.

## Approach, reuse and risks

- `index.html`: one button beside Highlights, with the bar's own button style. Its full name, Snow shower, is its label for screen readers and its tooltip.
- `js/winter.js`: the press sets when the next shower starts to now (`shower.next`) and calls `endDay`. `syncShower` shows and enables it, as `syncTour` does for Highlights.
- Risk: the bar wraps to two rows again (see [control_bar_fit](../control_bar_fit/control_bar_fit_one_shot.md)). The word is short, the speed slider is narrower while the button shows, and the tighter spacing applies up to 1560 pixels, not 1400. Check: the bar's height at every 20 pixels from 1280 to 1660, in both seasons.
- Risk: the first hour changes for a visitor who doesn't press it. Check: fingerprints.

Concepts touched: Seasons (changed: the button). Storage changes: none.

## Verification plan

- Press it in the first day, at computer and phone size: a shower starts, the day ends, the button is off until the shower is over.
- During the Highlights tour it is off; in summer it is not there.
- The bar's height from 1280 to 1660 pixels wide, winter and summer.
- 10 summer minutes and the first 12 winter minutes give the same fingerprints as before.

## Study history

- Intake and execution entry, 2027-01-01: **0.05**, scope v1. Prior exposure: the button was tried in the working tree while the cause was looked for, before this record was written. Nothing was committed before this plan. Single exposed Claude rater.
- Starting revision: `9842836`. Branch: `feat/shower_button`.
- Planning commit: pending.

*— Claude · 2027-01-01 UTC · Model: claude-fable-5-2*
