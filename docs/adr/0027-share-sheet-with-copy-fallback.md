# ADR-0027: E.share: the phone's share sheet, with the copy panel behind it

Status: accepted
Date: 2026-12-22

## Context
Ronin's friends' release (prd-v0.44) lets a friend send three plain answers back. There is no server, no form and no address in the game (ADR-0005: local only). The phone already has a share sheet that sends a message in whatever app the friend uses. Games may not touch the DOM (ADR-0002, CLAUDE.md rule 4), so this is the engine's job.

## Decision
The engine gains `E.share(text)`, returning a promise of `'shared'`, `'closed'` or `'copied'`.
- It is called inside a tap's own event, and calls `navigator.share({ text })` when the browser has it.
- A refusal that is not the friend closing the sheet (`AbortError`), a throw, or no `navigator.share` opens the copy panel (the Export scene, with `text` and its own way back), headed "Copy and send". `'copied'` once its Copy has been touched, else `'closed'`.
- The panel opens over the current scene without leaving or re-entering it, so a dawn, or a card half filled, is as it was. It is opened after the tap's event has finished, so the tap that asked for it cannot also press a button on it.

## Consequences
Nothing leaves the phone unless the player sends it. A game that wants a panel over its scene gets it without losing state. The skeleton has the change; other games take it when they are next worked on (ADR-0006).
