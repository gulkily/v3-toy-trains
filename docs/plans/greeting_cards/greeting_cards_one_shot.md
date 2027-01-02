Cycle: greeting_cards; Mode: one-shot; Record/index: [this record](./greeting_cards_one_shot.md) · [plans index](../README.md) · follows [highlights_tour](../highlights_tour/highlights_tour_step4_implementation_summary.md) and [winter](../winter/winter_step4_implementation_summary.md)

Debug mode: disabled

Status: built and checked 2027-01-02; awaiting Ilya's review and merge

## Original request

Ilya, 2027-01-02: build "Fresh Tracks", the first animated greeting card for the train set.

- A selectable list of greeting cards. Clicking one plays it. Fresh Tracks is the only entry for now, with room for more.
- Like a Jacquie Lawson e-card: a splash page, a click to begin, a 30 to 45 second animation, then a greeting splash.
- The plot: dawn on January 1, and the snow is untouched. The first train draws two clean lines across it. Greeting: "A whole new year, and nobody's stepped in it yet."
- The card uses the train set's own 3D town. The other card plots are ideas only and are not built.

## Authorization

The request above: build it on a new branch, play it through in a browser, open a pull request. Merging stays with Ilya.

## Outcome

A Cards button opens a list of cards. Fresh Tracks opens on its front: the town before dawn with the title over it. A click begins it, the sun comes up, and Red runs through snow nobody has touched and leaves two lines. The greeting appears over the last picture, with a way to play it again and a way back. The visitor's own town then goes on exactly where it was. It works in summer too, because the card brings its own winter.

## Approach, reuse and risks

- Reuse the highlights tour's machinery (`js/tour.js`): `setAside` and `bringBack`, `setStage`, `putTrain`, `spotView`, the dissolves and the scene clock. The tour plays a list of scenes, so a card is another list. Two additions: a scene that waits for a click, and a list other than `SCENES`.
- New `js/cards.js`: the cards as data, the list, the front and the greeting, and the light of dawn. The winter evening's `setDusk` is reused for the lamps. Dawn is new because nothing in the town lights it from low down or gives it a sky.
- Red, not the works train, draws the lines. A passenger train presses the snow down to the rails, so the two rails are the two lines. The plough would clear a wide trench.
- Risk: the visitor's town is changed by the card. Season, light, sky and floor are new things to put back. Check: `tools/tour.py`, extended to play a card, from winter and from summer.
- Risk: pressing a control, a reload or a scene that fails in the middle. The tour's own way out covers these. The controls are out of reach during a card.
- Risk: the control bar takes a second row. Check its rows at the widths `control_bar_fit` measured.

Concepts touched: The highlights tour (changed), Greeting cards (new). Storage changes: none.

## Verification plan

- Play it through by clicking, in real frames, in a browser. Measure the time from the click to the greeting: 30 to 45 seconds.
- Pictures through the card at 1280x800, 375x667 and 667x375, and with reduced motion.
- `tools/tour.py` for the tour (every control) and for the card: closed, played to its end and reloaded, in winter and in summer.
- `tools/hour.py`: winter and summer fingerprints the same as `main` when no card is played.
- The bar's rows in winter and summer at 1240, 1280, 1400 and 1920 pixels.
- Keyboard: open, play, close with Escape.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*

## Outcome and verification

Planning commit: `eb4dda6`. Implementation commit: pending, the one that first holds this section.

Delivered as planned: the Cards button, the list with one card, and Fresh Tracks.

![The front, the first train, the two lines and the greeting](./fresh_tracks.jpg)

| Scene | Seconds |
| --- | --- |
| First light: the lamps go out and the sun comes up over untouched snow | 10 |
| The first train: Red comes through it | 8 |
| Two lines: behind Red, along the rails | 8 |
| All across the snow: the picture draws back | 7 |
| Into the morning: Red leaves, the two lines stay, and the greeting comes | 5 |

- Passed: played by clicking in Chrome on a graphics card, 1280x800, in real time: 38.5 s from the click to the greeting, at about 31 frames a second on this computer. The town waited and went on.
- Passed: `tools/tour.py --card fresh-tracks`, left at 14, 20, 25, 29 and 36 s and at 5 s, in winter and in summer: closed, played to its end and reloaded. The town, the light and the season come back the same.
- Passed: pictures through the card at 1100x690, 375x667 and 667x375. With reduced motion the camera stands still within every scene.
- Passed: keyboard only: open, play, play again, Escape; the focus goes back to Cards. A scene made to fail gives the town back.
- Passed: 4 minutes of winter and of summer are the same as `main`. The highlights tour gives the town back after Stop, its end, a reload and every control but Snow.
- Passed: the bar has as many rows as on `main` at 1024, 1240, 1280, 1366, 1400, 1440, 1600 and 1920 pixels. For that, the buttons stand a little closer in windows under 1440 pixels in winter and under 1280 in summer.
- Passed: `./v3 toys check` of the current v3.
- Already so on `main`: `tools/tour.py` reports Snow as different, because that button is off during the tour. From minute 10, the Auto camera box and a vehicle button are out of date until the tour ends.
- Not checked: a real phone, Safari and Firefox, and the card inside a v3 site.

Found on the way:

- `putTrain` left a ridge of snow across the track where it had put the train. It now begins at the train's nose. This also changes the tour's Deep snow scene, by that ridge.
- The card has no sound.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*

## Follow-up: the light at the Lake switch

Ilya, 2027-01-02: "i also noticed a glitch in the signals: as the red train is passing the turnoff onto the bridge, the light for the bridge is mostly red, but flashes green a couple of times."

- Cause: the light just past the Lake switch, on the line to the bridge. `taken` in `js/signals.js` measured to the middle of each car, so beside a passing train the light was red for a car and green for the gap after it. It happens in the town too, not only in the card.
- Change: a train counts from its first car to its last, with the couplings.
- Passed: in the card the light turns red once and green once for each time Red passes. In 15 minutes of play it turned back within a second 2 times in summer, from 15, and once in winter, from 19. No signal rule was broken in either.
- Summer: trains run exactly as before for those 15 minutes. Winter: the hour is no longer the same number for number from minute 6, where the works train used to creep forward on a false green and now waits at red a few seconds sooner. After 15 minutes each train has gone as far as before.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*
