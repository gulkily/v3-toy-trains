Cycle: greeting_cards; Mode: one-shot; Record/index: [this record](./greeting_cards_one_shot.md) · [plans index](../README.md) · follows [highlights_tour](../highlights_tour/highlights_tour_step4_implementation_summary.md) and [winter](../winter/winter_step4_implementation_summary.md)

Debug mode: disabled

Status: plan written 2027-01-02; next: build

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
