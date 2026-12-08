# Ronin v0.25.1: what is lit is exactly what ends it

Status: locked 2026-12-08. A verifier's findings on `ronin-v47` (v0.25): nothing blocked; three small things, and one the builder had already found. The verifier's check files come with this step: `verify-v47-leave.mjs` (4 failing) and `verify-v47-lit.mjs` (2 failing) are its acceptance; `verify-v47-nights.mjs`, `verify-v47-number.mjs` and `verify-v47-space.mjs` pass and stay passing.

1. **The lit line is as wide as the steel it marks.** In bullet time the edge that ends it is wider than the cyan drawn on it: about 6 px either side of a blade's middle, and about 10 px round a katana's or nodachi's hilt, against a line 1.5 px wide and a 2 px dot. A line across a man's chest that stops just short of the cyan near his hands still clangs. Draw what really ends it: a faint band at the cap's true width under the bright centre line, and the hilt's true disc, so that a line clear of every lit pixel never ends bullet time and a line through a lit pixel always does. Still few draws a frame (state the number).
2. **A thrower is no target from the moment his throw is resolved,** the hurt's hit-stop included: today he can still be cut for about six frames after his kunai lands (a reflex swipe after being hit scores a CUT and loses BLOODLESS).
3. **Bullet time with nobody left in it ends at once,** with the shuriken as it was (no fizzle's loss): today, if the only man in it leaves when his kunai lands, it runs its five seconds over an empty roof and fizzles to 0.4. A kunai still in the air keeps it open (it can be cut).
4. **No chest mark over a whole plate.** An armoured man whose chest plate still stops a line shows no red "cut here" mark on the chest in bullet time (his plate is lit instead); the mark returns when the plate is cracked.
5. **Space in bullet time does what a tap does there** (sheathes now, once something is marked); today it does nothing.
6. **Look into, and say:** strokes through lit pixels on a *walking* halberdier's far blade did not end bullet time in the verifier's pixel check (8 strokes), though the same blade clanged in his wind-up. If the game is wrong, fix it under rule 1; if the check lagged a frame, fix the check and say so.

## Scope fence

Bullet time's lit edges, its ending, the chest mark, and the one frame-window on a thrower. Nothing else in the fight; no save change.

## Acceptance

- `verify-v47-leave.mjs` and `verify-v47-lit.mjs`: 0 failed (a case changed only where this PRD's rule forbids what it asks, with a comment). `verify-v47-lit` takes about ten minutes and `verify-v47-number` about four: neither joins the suite. Rename them `_verify-v47-lit.mjs` and `_verify-v47-number.mjs` (the runner skips names beginning with `_`; say in each file's first line how to run it by hand), and put a short version of the lit check (one man of each armed kind, plates whole and cracked, a dozen strokes each, under 40 s) in `onethrow.mjs`.
- New cases in `onethrow.mjs`: bullet time started with one thrower whose kunai is in the air: cut the kunai (as today); do nothing (it ends when he leaves, the shuriken still full); Space after one mark sheathes as a tap does; an armoured man with a whole chest plate shows no chest mark, with it cracked he does.
- `onethrow`, `bullet`, `parry-home`, `verify-duel`, `armour`, `darkcost`, `lesson`, `verify-v47-nights`, `verify-v47-space` pass; `RULES.md` sections 3, 5.3 and 7 changed to the new truth (`node tools/codemap.mjs ronin --check` passes); `npm run smoke` exits 0 (the landing runs the whole suite).
- A still, `docs/games/ronin/frames-v25/blades-wide.jpg`: bullet time on night 4 with a swordsman, a heavy and an armoured man, at 844x390 and 667x375.
