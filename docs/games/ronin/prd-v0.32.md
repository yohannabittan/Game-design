# Ronin v0.32: mercy within reach

Status: locked 2026-12-13. The designer, after playing on a flight (and `playtests/2026-12-13-export.md`: every win on nights 3 and 4 is on the red side; of ten runs leaning to mercy one was won; VOID never approached):

"we need to talk about achieving mercy which I'm having trouble with in some cases and some other annoying things: The samurai with the long sword and the armored samurai's it's really tough to disarm them even in bullet time you can waste a bullet time if you try to disarm then and then hit their blade or plates / There are characters spawning in the bullet time that I can't hit with bullet time but they can hit me as soon as bullet time ends, anyone entering the screen should immediately be disarmable / Also there should be a short grace period of like 0.5s after bullet or something where no one attacks so I don't get killed right after sheathing / Maybe the plates shouldn't end bullet time only the blade ? / Also we could consider adding more fodder kunai throwers which are easier to disarm to help fill up the shuriken bullet time and then use bullet time strategically to take out harder enemies / I think the long sword holder should probably have his hands further out so he's easier to disarm without accidentally beheading / I think it may be fine in episodes like the shadow episode to have some ennemies unseen in certain places if it's by design / I think sometimes the halberdiee has been spawning in range to hit me maybe that shouldn't happen"

What is true today (`RULES.md` 4, 5, 7): men who are still arriving when bullet time opens are not in it and act the moment it ends; a line that meets a plate, a blade or a club ends bullet time; the heavy holds his fists against his chest and, in his wind-up, over his head, and the armoured samurai winds up with his fist beside his helm, so a stroke for the hand kills or beheads; a climber or dropper can come down inside his own reach.

## What the player gets

1. **Bullet time takes in whoever comes.** A man who becomes touchable while bullet time is open is in it from that moment: he can be marked, and the count "of N" grows. (New waves still wait, as today; this is for the men already on their way in.)
2. **A breath after bullet time.** For `bt.grace` (0.5 s) after everything in it has resolved, nothing hurts him: a blow that would land in that time does not, and its man begins his wind-up again; a kunai that reaches him in that time passes. No sign is shown.
3. **Only a blade ends bullet time.** A plate no longer ends it and no longer stops the line: the line goes on, and the plate is simply not a mark (a chest under a whole plate still takes no cut mark, as today). Plates are no longer lit with what ends it; blades and clubs are, as now. And once a line has marked a man's hand, that man's own steel does not end bullet time for the rest of that line.
4. **Hands that can be found** on the heavy and the armoured samurai.
   - **The paintings** (Art Pack 53, `docs/art/HANDOFF-ronin-pack53.md` when it lands on the branch): the heavy's armed poses and the armoured samurai's wind-up repainted with the sword hands held well clear of head and body; their hand points and the weapon's angle re-measured from the new paintings. If the pack has not landed when the rest is done, this part is left for the next step and said so.
   - **Their hand is a little larger to the stroke:** `hand.r` 20 for these two kinds (16 for the others, as today); LIGHT's circle on them grows by the same four.
   - **In one piece of a stroke, a hand beats the body or head** of the same man that the piece also meets (today, whichever is met first along the piece wins). Section 4.3's waiting graze is unchanged.
5. **More throwers to fill the shuriken.** On nights 3 and 4, every wave after the hand-written opening brings one thrower more than today (`waves.fodder` 1), walking in from the edge so that he can be disarmed in his wind-up or his kunai cut from the air. The waves' seeds are unchanged; the men of each wave are today's plus him.
6. **Nobody arrives inside his own reach.** A man who climbs or drops comes down at least his own range plus `arrive.clear` (30) from the ronin, his spot moved outward along the edge and kept in view (the halberdier: 225 or more). And no man begins a wind-up until `arrive.rest` (0.4 s) after he can first be touched.

Nothing changes by design in the dark of night 3: a man unseen there is the night's rule.

## Out of bounds

- The levels' thresholds, the score, the number's rules, the powers, the duel, the smith, the save.
- Night 5 (`prd-v0.31.md`) is another build landing beside this one: its code and numbers are not touched here; its waves take `waves.fodder` only if the designer asks.
- Outside bullet time a plate still bounces a stroke, as today.

## Open questions, with the simplest answer taken

- **Does the breath after bullet time also stop wind-ups?** No: men move and wind up; only the landing is withheld, once, for that half second.
- **A man who joins bullet time late and is not marked:** acts when it ends, after the breath, as any unmarked man.
- **The lesson:** unchanged; its bullet-time step has one group and nobody arriving.
- **Night 1 (the brush):** all of the above applies; a mark is still MARKED.

## Acceptance (real taps and strokes through the input path, literals)

1. Bullet time opened while a man is mid-climb: when his head clears the edge he is in it; a touch on his hand marks him disarmed; the count shows one more.
2. After bullet time resolves, a man whose blow would land 0.2 s later does not hurt him and winds up again; one whose blow lands 0.7 s later does. A kunai arriving 0.2 s after passes; hearts unchanged.
3. In bullet time a line across an armoured man's chest plate and on to his hand: bullet time stays open, the hand is marked, nothing else. A line into his blade ends it. A line that marks his hand and then crosses his blade does not end it. No plate is lit; blades are.
4. On the heavy and the armoured samurai, in the wind-up and in guard, a stroke aimed at the painted fist from each of the four sides, eight units off its centre, disarms and does not kill or behead; the same strokes on a swordsman behave as on `ronin-v58`.
5. Nights 3 and 4, played untouched: each wave after the opening has exactly one thrower more than on `ronin-v58` and he walks in; the opening is unchanged.
6. Over nights 2, 3 and 4 played untouched: no climber or dropper becomes touchable within his own range plus 30 of the ronin; no wind-up begins sooner than 0.4 s after its man can first be touched.
7. Nights 1 and 2, and the duel, played by the same strokes as on `ronin-v58`: a list of every result that differs and why (the changes above are expected to move nights 2 to 4; anything else is a fault).
8. A plain disarmer (hands and poles only, parries what it can, spends bullet time on hands) through nights 2, 3 and 4, five times each on this build and on `ronin-v58`: wins, hearts left and the number, as a table for the designer. No aim is set; the numbers are the point.
9. Frame time in bullet time with eight men at 4x throttle no worse than `ronin-v58`'s by more than 1 ms mean.
10. `RULES.md` (4, 5, 7 and 19) and `CODEMAP.md` updated; a permanent check `mercy.mjs`; stills in `docs/games/ronin/frames-v32/` (the heavy's new guard and wind-up with the hand's disc drawn for the still only; bullet time with a late arrival counted; a line over a plate to a hand); every older check that pins a wave's men, a plate ending bullet time or the hand's size moved and named; `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.

## Added 2026-12-13, an hour after locking: 7. A sword that cannot cut (an experiment)

The designer: "I have a thought maybe we could have some of the positive swords we unlock be incapable of cutting like the kendo sword and we can see what it is like. As in not cutting or marking like the brush in night 1, an unlockable that only can disarm or do nothing and we can see if that makes mercy too easy or just the right amount of challenging".

Until now a sword was only a look (`prd-v0.29.md`; `_verify-v56-judge` proves a night is judged the same whichever is worn). This is the first that changes play, on purpose, to be felt. One sword: **the bamboo practice sword (`w0`)**, marked in the data (`SWORDS.w0.blunt`) so that others can be given it later.

Worn, on nights 2 and after:
- **A stroke on a man's body or head, or a graze, does nothing to him:** a dry clack where it met him, no kill, no fall, nothing for the number or the score. It is not a whiff (the shuriken loses nothing) and it does not expose him or break the chain.
- **Everything else is as with any sword:** his hand and pole (a disarm), steel in his swing (a parry), a kunai in the air, a plate (a bounce, as today).
- **In bullet time** a line across a body or head leaves no mark; a hand is marked as always; a blade still ends it.
- **The powers are unchanged:** at VOID a struck body is sent home, as with any sword. The number cannot fall, so the red side is never reached with it.
- **BLOODLESS cannot be earned on a night it was worn** (as on night 1 with the brush: the mark is for holding back a blade that could have cut). UNTOUCHED can.
- **In the duel** his plates and his body take nothing from it (a clack): only white can be filled.
- **Night 1** is the brush, as always.
- **At the smith** its row carries a small sign that it does not cut (a knotted cord across the blade, drawn in code, no word); its cut line is the clack it already has.
- No save change.

Acceptance, added:
11. Night 2 with `w0` worn: strokes through the bodies and heads of ten men in a row kill nobody and move neither the number nor the score; a stroke on a hand disarms (+1); in bullet time a line across three bodies marks none of them and a touch on a hand marks one; the same strokes with his katana worn give what `ronin-v58` gives.
12. A night won with `w0` worn and nobody killed shows no BLOODLESS mark; the same night won bloodless with his katana shows it.
13. In the duel with `w0` worn, a stroke on a plate and on his body in an opening change neither bar and crack nothing; his hand adds 2.
14. `_verify-v56-judge` is moved to say what is now true: a night is judged the same with every sword that is not blunt.
