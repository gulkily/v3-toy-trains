Cycle: phone_panels; Mode: one-shot; Record/index: [this record](./phone_panels_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: built and checked 2026-12-26 on `feat/phone-panels`; next: Ilya reviews and merges the PR

## Original request

2026-12-26: "on phone the panels cover up a lot and there's no way to close them. please one-shot plan for a solution"

## Authorization

The request asks for the plan. Building waits for Ilya's approval. After it: build on `feat/phone-panels`, push and open a PR; merging stays with Ilya. Approved 2026-12-26: "approved".

## The problem

Measured on `main` at `d1599f3`:

| Screen | Signal box | Bottom bar | Height covered |
| --- | --- | --- | --- |
| Small iPhone, 375 × 667 | 150 | 220 | 55% |
| Larger iPhone, 390 × 844 | 150 | 170 | 38% |
| Small iPhone on its side, 667 × 375 | 104 | 126 | 61% |

The signal box folds, but keeps its row of controls. The bottom bar can't be folded or closed. On phones the signal box also starts at the left edge of the screen instead of 16 in from it.

## Outcome

On a phone:

- **Two slim strips.** The top one has the signal box's name, Run, Park and ✕. The bottom one has pause, the view arrows and ⋯. Together they take about 115 of 667.
- **⋯** opens the rest of the bottom bar: speed, wobble, Reset view, Start over.
- **✕** hides both strips. A small ☰ stays in the same corner and brings them back. The train set, taps and gestures work as usual while they are hidden.
- Tapping "Signal box" opens it in full, as today.
- The choice to hide is kept, like the other settings.

A phone here means up to 600 wide, or up to 500 high. Larger screens don't change.

## Approach, reuse and risks

- Mostly the existing narrow-screen styles, plus two buttons. The controls stay the same elements, so nothing is built twice.
- "Park all" reads "Park" on the strip, and pause and play become symbols, with their full names kept for screen readers.
- The hidden choice goes into the kept layout (`snapshot`, `restore`). An older kept layout opens with the strips showing.
- Risk: the trains start parked, so hiding Run would leave a newcomer with a still town. Run and Park therefore stay on the strip.
- Risk: the view is centred by the bottom bar's position (`frame`), which is wrong once the bar is hidden or folded. Mitigation: work it out again whenever a strip changes. Check: screenshots in each state.
- Risk: v3's back button sits over the top left corner. Mitigation: keep that space free, as today. Check: inside v3's own toy page.
- Risk: the top strip is tight at 360 wide. Check: 320, 360 and 375.

Concepts touched: none.

## Verification plan

Each state at 320 × 568, 360 × 640, 375 × 667, 390 × 844 and 667 × 375, and turning the phone while a strip is open or hidden. Every control still works, by tap and by keyboard. Buttons are at least 44 high, or 38 for Run and Park as today. Hiding is kept after reopening. At 1200 × 750 the page looks exactly as on `main`. An hour's events are identical to `main`. The real phone is Ilya's check.

Not included: the text size, the v3 page around the toy, and what the controls do.

Base: `main` at `d1599f3`. Planning commit: `9a13931`.

## Built and checked

- The two strips cover 114 of the height on every phone size, against 370 before on the small iPhone. With ⋯ open the total is 218, or 268 at 320 wide.
- The strips sit 8 from the edges, not 16, to line up with v3's back button.
- At 320 wide the lamps on Run and Park are left out to make room; the chosen one turns amber instead.
- The view is now centred between the strips, and again whenever they change.
- Checked at all five sizes, and after turning the phone: nothing runs off the screen, overlaps or is cut off. The exception is the opened signal box, which scrolls on small screens and lies under ✕.
- Every control in the bar works by tap, and ⋯ by keyboard too. Hiding is kept after reopening. A layout kept before this change opens with the strips showing.
- At 1200 × 750 the picture is the same as on `main`, apart from a few pixels where the ducks swim.
- An hour's 1,133 events are identical to `main`; no page errors.
- Run inside v3's own toy page at 375 × 667 with touch: the back button stays clear, and ✕, ☰ and the signal box work after a reload.
- Not checked: a real phone.
- New request while building: "i'm seeing trains go past red signals all the time, how to fix?" Logged as item 16 of the [checklist](../town_life_checklist.md), not changed here.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
