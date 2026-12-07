# Ronin v0.19: two marks beside the seal

Status: locked 2026-12-07 for the designer's second push ("what more can you work on... unlockables?"). The designer's idea of 2026-12-02: "an untouchable seal if you've never been hit; and maybe a special seal for 0 kills".

## What it is

Beside whatever seal a night earns, two more things a night can earn. They are not rungs of the ladder: a night can be fire and untouched, or earth and bloodless.

- **Untouched:** the night is cleared with no heart lost at any point. (A heart given back by the blood power does not undo a heart lost.) Counts on every night.
- **Bloodless:** the night is cleared with nobody fallen: no CUT, BEHEADED or BUTCHERED all night, and at least one man sent home. Not on night 1, where the brush lets nobody fall.

## Where they show

- **At dawn:** after the seal is stamped, each mark earned this run is stamped smaller beside it (about 36 where the seal is 64), with its name beneath in the small lettering: UNTOUCHED, BLOODLESS. The first time ever a mark is earned (per save, per mark) one brushed line follows, the designer's to change: untouched, **NOT ONE OF THEM REACHED YOU.**; bloodless, **NOT ONE OF THEM FELL.**
- **On the road:** at each stop, after the night's three seals, two small places for the marks (about 20): the mark in full when held on that night, a faint outline when not (night 1 has only the one place). They are not touch targets of their own; a tap there opens the card of the seven as the seals do.
- **On the card of the seven:** two more rows beneath the seven, set a little apart: the mark, its name, in full if held on that night, faint if not.
- **On the title,** beside the memories' count, nothing yet.

## The marks themselves

Painted marks are briefed (Art Pack 42) but not painted. Until then, draw them in code as small brushed stamps in pale ink, neither a ring nor a wheel so they are never taken for a seal: untouched, one unbroken level brush stroke with a dry tail; bloodless, a sheathed sword bound with a knotted cord. Load `mark-untouched.webp` and `mark-bloodless.webp` from the assets when they exist and are shipped (the `SCROLL_SOON` pattern: never request a file that is not shipped).

## The save

Each night keeps which marks it has earned (once earned, kept). A new save version with `migrate`; older saves hold none. Two flags for the first-time lines.

## Scope fence

No change to the fight, the balance, the seals, the powers. The marks unlock nothing yet (what they open is the designer's to decide: story.md, "Marks beside the seal").

## Acceptance

1. `docs/games/ronin/frames-v19/marks.jpg`: a dawn with each mark and with both; the road with marks held, faint and (night 1) one place; the card with the two rows. At 844x390 and 667x375.
2. Real play: a night cleared with three hearts never lost earns untouched; losing a heart and gaining it back by the blood power does not; a night cleared by disarms and parries only earns bloodless; one CUT and it does not; night 1 never earns bloodless; a lost night earns neither.
3. Kept across reloads and replays (a worse later run takes nothing away); the first-time line once per mark.
4. Older saves load with everything kept and no marks. Seal taps, scroll taps and moon taps on the road still do their own jobs at 667x375.
5. Your own check file and the `road`, `memories`, `seals-art`, `powers`, `story` files pass; `npm run smoke` exits 0 (the landing runs the whole suite).
