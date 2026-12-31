Cycle: system_font; Mode: one-shot; Record/index: [this record](./system_font_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: plan written 2026-12-30 on `fix/system_font`; next permitted action: build

## Original request

2026-12-30, Ilya in chat, after the [split_files Step 3](../split_files/split_files_step3_development_plan.md) found that signs are lettered in Archivo or in the system font by chance: "can we do a one-shot removing our google fonts dependency before proceeding, please?"

Asked what should replace Archivo, Ilya chose "System font" over keeping the Archivo file in the repository.

## Authorization

The request and the choice above. Build, push and open a PR. Merging stays with Ilya.

## Outcome

- **The page asks no other site for anything.** The two Google Fonts lines leave `index.html`.
- **All text is in the device's own font:** the controls, the signal box, and the lettering on signs and plaques.
- **Signs are lettered the same on every load.** The chance found in split_files is gone.

Not included: a font file in the repository, any change of text size, weight, color or wording, and the split into files.

## Approach and risks

`index.html` names Archivo in 2 link lines, 1 comment, 6 style rules and 9 lines that letter signs, plaques and the signal box map. Each font list is `Archivo, system-ui, sans-serif`. Take `Archivo` out of each list, so a device that happens to have Archivo installed gets the system font too.

- **Text is wider or narrower than in Archivo.** A label could wrap, or a sign's name could run past its board. Offline visitors and v3's saved copies already get the system font, so this is the look many already have. Check the panels at computer and phone size.
- **The repeatable hour.** No font is read by the layout, so the fingerprints must not change.

## Reuse decisions

The font lists stay as they are, less one name. No new rule, helper or file.

## Completion conditions

Open the page online: no request leaves for another site. The controls and signs show in the system font. Reload five times: the signs look the same each time.

Concepts touched: none. The README's line on the font is corrected.

## Verification and recovery plan

- A count of requests to other sites while the page loads, before and after.
- A drawn still after 4 seconds, twice, online: the same file both times, and the same file as `main` gives with the web font blocked (`570a9efe2a17` in the split_files trials).
- `tools/hour.py` for 5 minutes at both sizes, before and after: the same fingerprints.
- Pictures of the panels at 1280 by 800 and 390 by 844, before and after, looked at for wrapped or cut text. This machine's system font is not Windows' or the iPhone's, so Ilya's own look still counts.
- Recovery: revert the one commit.

Starting revision: `039b7bd` on `main`.
