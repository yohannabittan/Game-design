# ADR-0026: The engine resumes audio whenever the context is not running

- **Date:** 2026-12-21
- **Status:** accepted
- **Scope:** skeleton (copied into each game's `engine.js` as that game is next built; Ronin first, per ADR-0006)

## Context

The engine's `snd` resumed its audio context only when its state was `suspended`. iPhone Safari also reports `interrupted` after a lock or a phone call, and the sound stayed off until the page was reloaded. A fresh read of Ronin (`docs/games/ronin/REVIEW-2026-12-21.md`, fault 4) found it; it has not been seen on a phone, only read.

## Decision

`init` resumes the context whenever its state is not `running`.

## Consequences

- Sound comes back after a lock or a call on iPhone (not verified on a device).
- One line in `skeleton/src/engine.js`; Ronin's `engine.js` gets the same line (ADR-0006: a game's engine is only ever a copy of the skeleton's change). Other games take it the next time they are built.

## Alternatives considered

- Resume on `interrupted` as well as `suspended`: names the one state seen on iOS, but a later state would be missed again.
