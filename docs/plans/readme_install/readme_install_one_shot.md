Cycle: readme_install; Mode: one-shot; Record/index: [this record](./readme_install_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: planned 2026-12-26; next: update the README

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

Base: `main` at `df77330`. Planning commit: pending.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
