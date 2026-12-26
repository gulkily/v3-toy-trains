Cycle: readme_install; Mode: one-shot; Record/index: [this record](./readme_install_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: done 2026-12-26 on `docs/readme-install`; next: Ilya reviews and merges the PR

## Original request

2026-12-26: "yes, please update the readme as one-shot." It answers Claude's note that the README still describes the old manual setup and doesn't mention updating. A new version had been merged but wasn't live until Ilya ran `git pull` in the pack's folder on the server.

## Authorization

The request above. Build, push and open a PR; merging stays with Ilya. Documentation only: `README.md`, this record and the index.

## Outcome

Someone with a v3 server can install the train set, update it after a merge, and remove it, from the README alone.

## Approach, reuse and risks

- Replace the manual steps with v3's one command, `./v3 toys add`, and link to v3's own toy pack page for the rest.
- Say plainly that deploying v3 doesn't update the toy.
- Risk: a wrong command. Check: run every command against v3's current `main`.

Concepts touched: none.

## Verification plan

Install, update from an older version, check and remove, in a local v3 checkout. Check the links.

Base: `main` at `df77330`. Planning commit: `0fec4c8`.

## Done and checked

- Ran each command in a local checkout of v3 `main` at `f99a502`, fetching this repository from GitHub: a first install, an update from `aa1a956` to `df77330`, a repeat ("Already up to date"), `check`, and `remove`. All worked as the README says.
- The linked v3 page exists in that checkout.
- Not run on the ZenMemes server.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
