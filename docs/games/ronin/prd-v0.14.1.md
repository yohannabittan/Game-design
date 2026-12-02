# Ronin v0.14.1: a parried thrower leaves even while the thumb stays down

Status: locked 2026-12-02. A fix to v0.11.3.

## Why

The designer, playing the storm night: "It looks like in the storm level even if I parry a kunai they don't leave."

Found by a probe with real pointer events: a thrower whose kunai is cut from the air goes home only **when that stroke ends** (v0.11.3 waits for the stroke to finish so that one stroke through the kunai and on through the man still cuts him). A player who cuts the kunai and leaves the thumb resting on the glass, or plays in one long drag, never ends the stroke: the thrower stands, winds up and throws again, for as long as the finger is down (in the probe, three seconds: he threw a second kunai). On any night.

## What changes

- A thrower whose kunai was cut goes home when **the stroke ends, or a short moment after the cut, whichever comes first**, if by then that stroke has not judged him (cut, marked or disarmed him). The moment is long enough for a fast stroke to carry on from the kunai into the man (the one-stroke case of v0.11.3 must still work: `tools/checks/ronin/parry-through.mjs`) and short enough that he never begins another wind-up: about a fifth of a second, one number in `TUNING`.
- In bullet time the rule is as it is today (the sweep is judged when it settles).
- Nothing else: PARRY, the tick, the parry cap, the lesson's thrower, the counts.

## Acceptance

- With the finger held down for three seconds after the cut (real down, move, no up): he is running home within a quarter of a second of the cut, never winds up again, throws nothing more; "went home" +1 once. On nights 1, 2 and 4.
- One stroke through the kunai and on through the man within the moment: he is cut (or MARKED on night 1), not sent home. One slow drag that cuts the kunai, pauses longer than the moment, then crosses him as he runs: nothing (he is untouchable, as any man going home).
- `parry-home`, `parry-through`, `lesson` and `places` check files pass; `npm run smoke` exits 0 (the landing runs the whole suite).
