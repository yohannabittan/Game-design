# Ronin v0.37: from the designer's notes: bullet time when you choose it, kunai that do not block, throwers that give time

Status: locked 2026-12-16. The designer's notes after playing `ronin-v62` (`playtests/2026-12-16-export.md`): "Bullet time ; stop auto triggering so I can bullet time the most people, bullet timing just 1 is a bad feeling"; "The wind level actually the curving kunai is a bit unnecessary imo, at this early stage it adds unnecessary difficulty although it is cool"; "Kunai : should kunai blades be able to block disarms at all? Or should that blocking power be a feature of the more advanced weapons and armour"; "Kunai throwers ; some spend very little time before throwing which makes it quite hard to disarm them"; "if you reach fire can you only burn with black Amaterasu flames I think this makes sense"; "the particle fire for fire mode is epic I love it".

What is true today (`RULES.md` 3, 4, 5, 7): with the shuriken full, **any tap anywhere** starts bullet time (a touch lifted within 14 px and 0.4 s), and in bullet time any tap sheathes at once; in a busy fight a thumb that barely moves is a tap. A thrower's kunai in his fist is steel: a stroke that meets it outside his swing bounces and exposes the ronin. On night 2 gusts bend kunai in the air. At FIRE a felled man bleeds as at any level.

## What the player gets

1. **Bullet time starts when you choose it: the shuriken is the button.** With the shuriken full, bullet time starts only by a tap **on the shuriken** (top left): a target of at least 64 x 64 screen px round it, inside the safe area, that no man or heart sits under. A tap anywhere else does nothing at all (no bullet time, no whiff, no sound). In bullet time, sheathing early is a tap on the shuriken too; a tap elsewhere does nothing; a short line still marks what it crossed, as today. Everything else about bullet time is today's (who is in it, what ends it, the replay, the breath after). Space on a keyboard is unchanged. Full, the shuriken shows that it is a button: it pulses and its line reads TAP.
2. **The first lesson's bullet-time step teaches the shuriken:** its ring and ghost tap are on the shuriken.
3. **A kunai in the fist is the hand.** A stroke that meets a thrower's kunai while it is in his fist, at any moment, disarms him as a stroke on his hand does (DISARMED, sent home; at FIRE it fells him, as a hand does there). It never bounces a stroke and never exposes the ronin. A kunai in the air is as today (cut in two; its thrower goes home). Blocking is for swords, clubs, poles and plates.
4. **Throwers give time.** From the moment a thrower can first be struck to the moment his first kunai leaves his hand there is at least `thrower.minSeen` (first value 1.0 s), on every night and by every way he arrives; his glint shows for all of his wind-up. The report says what the shortest was before.
5. **Night 2's wind no longer bends kunai.** The gusts stay as the night's look and sound (streaks, leaves, his sash); a kunai flies straight. The bending stays in the code, off for night 2 (`wind.bend`), for a later night.
6. **At FIRE the fallen burn.** A man felled once FIRE is reached is consumed by FIRE's own black flame with its lit fringe: his body and its pieces burn away as they fall, over about 0.8 s, with a few black wisps rising; no blood from him, none left on the ground. How he was cut (CUT, BEHEADED, BUTCHERED), the points and the number are as today; only what is seen changes. Within the cost below.

## Beside other builds

Two builders are working at the same time in other worktrees from the same starting build: the duel's rework (`prd-v0.35.md`) and the sixth night (`prd-v0.36.md`). They land first; this lands last, three ways. To keep the merge clean: do not touch the duel's code (its own slow-time tap is brought to the shuriken in a later step), the save, the road, or the nights' data other than night 2's wind; keep each change in the functions that own it (`tryTrigger`, `strokeTest` and the thrower's steel, the thrower's wind-up, `windPath`, the fall's drawing).

## Out of bounds

The powers (the designer's stasis for WIND and corrosion for BLOOD are being talked through first). The duel. Night 6. The save. `engine.js`. No new art files.

## Acceptance (real taps and strokes through the input path, literals)

1. Shuriken full, men on screen: a tap in the field, a tap on a man, a tap on the hearts and ten quick short touches across the field each start nothing and cost nothing; a tap on the shuriken starts bullet time. Not full: a tap on it does nothing. At 667x375, 844x390 and 874x402 the target is at least 64 x 64 screen px and nothing judged is under it.
2. In bullet time: a tap in the field does not sheathe; a tap on the shuriken sheathes once something is marked; with nothing marked it does what today's tap does there.
3. The first lesson's bullet-time step is passed by tapping the shuriken and cannot be passed by a tap elsewhere.
4. A stroke on a thrower's kunai in his fist while he walks, stands, winds up and swings: each disarms him; none bounces; the ronin is never exposed by a thrower. At FIRE each fells him.
5. Over each whole seeded night with nobody touched: the shortest time from a thrower first being strikable to his first release is at least 1.0 s (the figure for each night, before and after).
6. Night 2: every kunai's path is a straight line (measured) through gusts; the gusts are still drawn.
7. At FIRE a felled man leaves no blood and is gone by 1 s after he falls; below FIRE the fall is unchanged pixel for pixel on the same strokes. Frame time at FIRE with four men burning at once at 4x throttle within 1.5 ms of `ronin-v62`'s at FIRE with four men falling.
8. Nights 1, 3, 4 and 5 with the same recorded strokes that touch no thrower and use no tap: the same number, fallen, sent home and hearts as on `ronin-v62` (said as a table; night 2 differs by its kunai).
9. `RULES.md` (3, 4, 5, 7, the nights, the lesson, FIRE) and `CODEMAP.md` updated; a check `notes37.mjs`; older checks that start bullet time by a tap in the field, strike a kunai in the fist, or pin night 2's kunai, corrected and run; `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.

## v0.37.1: at review (2026-12-16)

The builder measured before changing anything, and two things came out:

1. **A second was already given.** On `ronin-v62` the shortest time from a thrower's kunai being drawn (so he can be disarmed) to his first throw was already 1.03 to 1.05 s on nights 1 to 4 (2.53 on night 5); the quick ones are the climbers, whose kunai appears only as they stand. So `thrower.minSeen` 1.0 changes nothing the designer would feel ("some spend very little time before throwing which makes it quite hard to disarm them"). **`thrower.minSeen` is 1.6 s**, counted from when he can be disarmed. Acceptance 5 becomes: at least 1.6 s on every night.
2. **The lesson must not teach what the nights now contradict.** The first lesson's steps 2 and 4 are built on a thrower's kunai stopping the stroke ("HIS BLADE STOPS YOURS."), and the build left them with a kunai that still blocks there, while on every night a kunai in the fist is now his hand. The lesson's blade steps are taught with a man whose weapon does block on the nights (a sword), or reworked so that everything the lesson shows is true in the nights; its words stay as few. The first lesson still passes from a fresh save by a first-time player's strokes, in order.

Also noted, left as built: a man up high whose figure lies under the shuriken's button cannot be struck until he is clear of it (a thrower crouched on the pass's left ledge); the `_film-*` and `_verify-*` scripts outside the suite still tap the field.

## v0.37.2: after the verifier (2026-12-16)

An independent verifier drove the build with real taps and strokes (`verify-v65-*.mjs`). What the step asked for holds: the button's reach matches its 72 x 72 square to a pixel at every size and nothing else starts or sheathes bullet time; 279 strokes on kunai in fists over ten nights and settings all disarmed (felled at FIRE) and none bounced; the shortest thrower's wait is 1.617 s over every whole night (1.03 to 1.05 before); night 2's 62 kunai fly dead straight. It found these, fixed in a round before landing:

1. **Severe: cut men no longer fall apart, at every level, on every night.** In `drawHalf` the new FIRE code was put on the same line as the piece's transform, after a `//` comment, so the translate and rotate are commented out: a cut man stands whole where he was cut and fades. Put the transform back on its own line. **A permanent check that does not need another build:** after a cut, the drawn pieces are apart and moving (below FIRE and at FIRE), on a painted night and on night 1's ink.
2. **The lesson's swordsman holds his blade through the ronin's head.** He stands so close that his katana passes through the ronin's face while the line reads HIS BLADE STOPS YOURS, and the player must stroke over the ronin to strike it. He stands and holds his sword so the whole blade is in clear air between the two men, with room for a thumb's stroke across it that touches neither figure.
3. **The lesson's blade step can loop for ever on strokes at his hand.** A strike on his sword hand disarms him (as on the nights) and the step starts again, without end. The step is passed by seeing the blade stop a stroke and then dealing with him by any true means (a cut round the blade, or his hand); strokes that do neither count toward the step's "moves on after a few tries", so no stroke can hold a player there.
4. **At FIRE a butchery can land on a man who is no longer drawn.** A burning man's pieces can be cut only while they are still mostly drawn (`wild.fire.fall.cut`, first value the first 0.4 s).
5. **The lesson's bullet-time step waits for ever if the player never finds the shuriken.** After a few seconds, or a few taps elsewhere, the hint grows (the ring on the shuriken larger and brighter, the line names it: THE SHURIKEN, TOP LEFT); it still passes only by the shuriken, and the lesson's skip is as today.

Not a fault: with nobody touched, night 4 now ends a few seconds sooner, because a climber's kunai lands 0.5 s later, outside the breath after the first hit; that follows from the 1.6 s rule.

## Open, taken the simplest way

- Whether the shuriken's corner is a comfortable reach in a fight is for the designer's play; the alternative (a tap anywhere, but only with at least two men in it) is one number away and is not built.
- A thrower parried in his swing no longer exists as a case: any stroke on his kunai disarms him.
