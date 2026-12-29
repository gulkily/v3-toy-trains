Cycle: toy_picture; Mode: one-shot; Record/index: [this record](./toy_picture_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: built and verified on `feat/toy-picture`; PR open; merging stays with Ilya

## Original request

Ilya, 2026-12-28, for gulkily/v3 and zenmemes.com: "it would be nice if the send feedback button on the train set would have a one-click [ ] attach screenshot button, and if the screenshot from the time of the click is primed for being attached (thumbnail should expand under the checkbox when selected)."

## Authorization

The site's side is the v3 cycle `v3/toy_picture` ([its plan](https://github.com/gulkily/v3/blob/main/docs/plans/toy_picture/toy_picture_one_shot.md)), which names this as its paired one-shot. Asked "Do you approve this plan, including the paired one-shot in v3-toy-trains?", Ilya answered "Approve." (2026-12-29 UTC). Build on `feat/toy-picture`, push and open a PR; merging stays with Ilya.

## Outcome

On a v3 site, the train set gives a picture of the town when the site asks. The site asks when someone presses the button for writing about the toy, and offers the picture under an Attach screenshot checkbox.

Outside v3 nothing changes.

## Approach

One place in `index.html`, beside `keep()`, which already talks to the site (`toy-state`):

- When the page runs inside v3 (`window.toyState` is there), it says once that it can give pictures: `toy-can`.
- It listens for `toy-picture` from the page around it and notes the `id`.
- The draw loop, right after it has drawn a frame, reads the canvas as a JPEG and answers with the bytes and that `id`. A WebGL canvas is empty at any other time.

The picture is the 3D scene. The controls are not in it: they are drawn outside the canvas.

Reuse: the existing draw loop and its canvas; the message road `keep()` uses. No new files.

## Risks

- **A black picture.** Read only in the same step as the draw. Checked with v3's browser check and by eye.
- **A large picture.** The canvas is at most twice the window's size in pixels; as JPEG it stays far under the site's 4 MB limit. Measured in the check.
- **A slow frame.** One JPEG encode when the write button is pressed, not otherwise.

## Verification plan

v3's `tests/browser/toys.mjs` with `TOY_PACKS` set to this folder, on v3's `feat/toy-picture`; a run of the real page asking for a picture, with its size and a look at it. Pending after merge: an iPhone, and zenmemes.com after `git pull` of the toy there.

## Execution history

Planning commit: `f579063`. Built as planned: 13 lines in `index.html`, beside `keep()`, and one call after the frame is drawn.

## Verification

- v3's `tests/browser/toys.mjs` on v3's `feat/toy-picture`, with `TOY_PACKS` set to this folder, Chrome 159 with software rendering: the site's page asks, the picture arrives (375 by 640, 137 distinct colours, about 33 KB as JPEG) and shows as the thumbnail under Attach screenshot. Looked at: the three tables, as on screen.
- Reading the canvas took about 2.5 seconds there, with the scene drawing at 3 frames a second. The site's wait was raised from 2 to 5 seconds for that. On a device with a graphics chip it should be far quicker; not measured.
- Not checked: an iPhone, Firefox, WebKit, zenmemes.com.

## Outcome

Delivered as planned. To see it on a site: merge v3's PR and deploy, merge this PR, then update the toy there (Update on the Toys page, or `git pull` in `state/toys/v3-toy-trains`).

*— Claude · 2026-12-29 UTC · Model: claude-fable-5-2*
