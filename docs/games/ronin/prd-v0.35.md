# Ronin v0.35: the duel is a fight

Status: locked 2026-12-16. The designer, after playing the duel on `ronin-v62`: "the boss battle is not fun yet, it feels way too static ... try to make the fight with the boss more fun less static and look better, maybe have him switch sides? Maybe make the plates out of art? Maybe reconsider how we could make it more fun and feel more like a fight maybe he rushes in continuously and we need to hit back his blade when it comes in to push him back and only after doing it a few times so we get him open and then we can choose to disarm or slash"; and: "just start building don't wait for more confirmation".

What is true today (`RULES.md` 13b): the halberdier stands `duel.dist` (210) from the ronin and stays there. He strikes in strings; any parry opens him for one stroke; that stroke moves a bar (white for hand or pole, red for plates then body). Nothing moves across the ground except a cross-over late on.

## What the player gets

A fight that moves. He comes at you, you knock his blade away, he comes again; when you have beaten his blade back enough times his guard breaks, and then, with him wide open, you choose: his hands, or his armour and his body.

1. **He rushes.** He begins far off, near the edge of the view (`duel.far`). Every blow is a rush: he comes in at a run, winding up as he comes, and the blow lands as he arrives in reach. The blows are today's (the overhead, the low sweep, the thrust, and from the later stages the feint, the knife, two knives, the leap), each now carried by its own way of coming in: the overhead at a run with the halberd raised, the sweep sliding in low, the thrust a long fast lunge from far with its aim line, the leap from far. He is never standing still for more than a breath except while reeling or open.
2. **A parry throws him back.** A stroke on his weapon in the blow's window (today's rule and windows, PERFECT as today) knocks his blade away and throws him back a long way (`duel.throw`, first value about 130 units: a slide, dust at his feet). It no longer opens him. He finds his feet and comes again, the next blow of his string, with no rest longer than `duel.again` (first value 0.35 s).
3. **His guard.** He has a guard of a few marks (first values: 3 in the first stage, 4 in the second, 5 in the third), shown small over his head and never hidden by a thumb. Each parry takes one; a PERFECT takes two; a knife cut from the air takes one. A blow that lands on the ronin gives him one back (never above full).
4. **The break.** The parry that takes his last mark breaks him: his weapon is flung wide, he reels back and is **open** for `duel.open.break` (first value 2.2 s; a break made by a PERFECT half again as long), with the wide opening's gold ring, a long hit-stop and a shake. **Every stroke in the break counts** (today one stroke ended an opening), up to `duel.open.strokes` (first value 3): his fist white +2, his pole or blade white +1, a plate cracks or flies off, his body where its plate is gone red +2, as today's table says. A stroke that meets his body under a plate still on goes on to the plate as today.
5. **He changes sides.** When the break ends he gets his guard back in full and crosses to the other side of the ronin (the leap over, or a run past behind him), and comes from there. The ronin turns to face him. So the fight swings from one side of the ground to the other, round after round. In the third stage he may also cross in the middle of a string, between two blows, so the next blow comes from behind: its tell must still be no shorter than `minWind`.
6. **The bars, the stages and the ends are today's:** white full, he is spared; red full, he staggers and one cut fells him; a stage at a third and two thirds of the fuller bar (the step back, the bell, the brush stroke), each stage quicker and with more in it. The numbers (`need`, what a stroke gives, the plates' strokes) are set so that **a careful player's win takes 45 to 75 seconds and five to seven breaks**, by mercy and by blood alike; the builder sets them and says them.
7. **The shuriken**, full: a tap slows time as today and breaks his guard at once (the break of 4).
8. **Misses cost as today:** a stroke on his weapon too early exposes the ronin; a feint fools; a stroke on his body or plates while he is not open stops and exposes; a blow that lands takes a heart. Three hearts.
9. **It looks like a fight.** Dust and a short streak when he rushes and when he is thrown back; a spark and a small shake at each parry, larger at the break; his guard marks going out one by one; the ground they fight over is the whole width of the view, not one spot. The plates stay drawn in code in this step (painted plates are Art Pack 56 and a step of their own), but they must sit right on him in every pose he now takes, including the run and the slide.
10. **The lessons** teach the new rule the first time: his rush slowed, WAIT then NOW on his incoming weapon; AGAIN until his guard is gone (two marks in the lesson); then the break held open as today's lesson holds it, with today's lines for hand or pole, a plate, the body; then FIGHT. A save that has already passed the lessons under the old rule gets one short line at the start of its first try under the new one (KNOCK HIS BLADE BACK UNTIL HE BREAKS) and no lessons.
11. **The practice sword** (`SWORDS.w0.blunt`) keeps its meaning: only white counts, the red bar struck through.
12. **The export** keeps its lines and adds, per break: how many parries it took, how long the round was, which side he was on, and what each stroke in the break struck.

## Out of bounds

The nights, the number, the powers, the seals, the smith, the road, the story, the level looks. `engine.js`. No new art files. The duel's place (the road down's ground). The end cards and the road's marks. The save's `duels` fields; if the lessons need a new saved flag, bump `saveVersion` and write `migrate` (ADR-0005), and say so.

## Acceptance

1. Through real strokes: a parry throws him back at least `duel.throw` and gives no opening while a guard mark is left; the parry that takes the last mark opens him; three strokes in that break each count; a fourth does nothing.
2. He is never at rest, standing, for more than 0.6 s outside a break, a stage's step back, the lessons and the end (measured over a whole fight: his position sampled each frame).
3. After each break he comes from the other side, and the ronin faces him before his next tell begins.
4. No blow's tell is shorter than `minWind` (0.55 s) at any stage, counted from the moment its tell can be seen on screen (he may be far away when it starts: the tell must be on screen).
5. A scripted careful player (parries in the window with human delay, strokes the hand in breaks) wins by mercy in 45 to 75 s with five to seven breaks; the same aiming at plates then body wins by blood in the same range. A player who never parries loses in under 20 s. Said as a table over five seeds.
6. The bars, stages, ends, cards, saved fields and road marks behave as on `ronin-v62` (the existing `duel.mjs` lines for these still pass, corrected only where they pin the old opening rule).
7. The practice sword: white only, as today.
8. The lessons pass in order on a fresh save; a save with `duelSeen` already full gets the one line once and no lessons.
9. The guard marks, his tell and his weapon are never under the pause button, the shuriken or the hearts at 667x375, 844x390 and 874x402; the ronin and the man both stay inside the view at all three, on both sides.
10. Stills and a GIF of a whole round (rush, parry, thrown back, rush, break, three strokes, the cross) in `docs/games/ronin/frames-v35/`.
11. Frame time in the duel at 4x throttle within 1.5 ms of `ronin-v62`'s duel.
12. `RULES.md` 13b rewritten to say what the duel is now; `CODEMAP.md` updated; `duel.mjs` and the `verify-v58-*` files corrected where they pin the old rule, and run; `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.

## Amended 2026-12-16, from the designer's notes after the build began

The designer: "Boss fight to make it less static can we have more of it in bullet time? ... maybe it's like he rushes in and you have to bat his blade three times and then you can strike him and rather than having him wind up we have him attack fast but in bullet time so we have time to bat his blade as it swings, also if we go this way we need haptic feedback when you hit the blade". And their export of a try on `ronin-v62` (`playtests/2026-12-16-export.md`): in the lessons they struck his hand twelve times and each time got "not what was asked: nothing", then lost 3 hearts in 8 s with both bars empty.

A. **He attacks fast, and time slows as his blade swings.** In place of a long wind-up: he rushes in at full speed with a short tell, and as his weapon begins its swing inside reach the world slows (bullet time's look and sound, `duel.swing.slow`, first value 0.25 of full speed) for the length of the swing, so the player has `duel.swing.real` (first value 0.75 s of real time, never under `minWind` 0.55 s) to bat the blade. Batted: time snaps back with the clang and he is thrown back. Not batted: time snaps back and the blow lands. The slowing is the tell: his weapon is lit as in bullet time and nothing else needs reading. A stroke before the slowing begins does nothing to his weapon (no TOO EARLY exposure any more: there is no long wind-up to be early in); a feint is a swing that stops short inside the slowing (a stroke at it is FOOLED as today). PERFECT is a bat in the last `perfect` of the slowed swing. Knives in the air are slowed the same way when they near him.
B. **The lessons never refuse a stroke the fight would count.** The line says what each thing does as it is struck (hand: MERCY; a plate: ARMOUR FIRST; the body where a plate is gone: THE END); every stroke in a lesson's break does what it does in the fight. A lesson is passed by seeing each once, or moved on after `lesson.tries`; nothing is "not what was asked".
C. **A buzz on the blade:** `E.haptic` at each bat (short), at the break (longer) and at a blow taken. (It does nothing on an iPhone in a browser today; that is an engine question for a later step.)
D. Acceptance 4 becomes: every swing gives at least `minWind` of real time between the slowing beginning (on screen) and the blow landing. Acceptance 2 stands.
E. **Three bats, as the designer said** ("you have to bat his blade three times and then you can strike him"): his guard is 3, 4 and 5 marks by stage (the builder had raised it to 4, 5, 6 to reach 45 s; the orchestrator set it back at review). With that a careful win takes 42 to 52 s, so acceptance 5's range is 38 to 75 s.
F. **His weapon clear of the corner.** On the left side his raised halberd's far end lay under the shuriken in some swings and feints (found at review, at 844x390 and 874x402): fixed in a round after the build, and the screen check samples every blow of every stage on both sides.

## v0.35.1: after the verifier (2026-12-16)

An independent verifier drove the build with real strokes (`verify-v64-*.mjs`): the rule holds (every blow gives at least 0.55 s of slowed time on screen at every stage, side and size; careful wins 43 to 52 s; never batting loses in 5.5 s; the lessons refuse nothing; no stuck state, no free win). It found these, fixed in a round before landing:

1. **A bat has no hit-stop, shake or flash:** a comment swallowed the rest of its line. Put back: each bat has its spark, a small shake and a short hit-stop; the break its larger ones.
2. **A knife in the air when he breaks can take a heart during the break** (the second of two knives, or any knife flying when the shuriken breaks him). When he breaks, every knife in the air falls harmless.
3. **The export's per-break field is cut at 80 characters** by the engine's ledger. The per-break detail is already whole in the `duel_line`s; the cut field is dropped and a count kept.
4. **The tip of his blade is 1 to 5 px off the right edge** as the overhead's slowed swing begins on the right. Brought inside the view.
5. **A break made by the shuriken or a knife cut buzzes as a break** (45 ms).
6. **The feint has no bite, and a hit is punished twice** (the verifier's scripted players: batting the instant time slows wins fastest; a clumsy player loses in 8 to 14 s because each blow taken also gives him a guard mark back). So: **being fooled by a feint gives him one guard mark back** (never above full); **a blow taken no longer does.**
7. **He is faced after a cross even with a thumb held down.**

## Open, taken the simplest way

- A hit taken gives him one guard mark back; whether that is too harsh is for play.
- Whether a boss's weapon opens by beating him, the duel's reward panels, and the other stops' students are later steps.
