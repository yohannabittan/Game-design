# Ronin v0.30: a student's duel: the halberdier at the road down

Status: locked 2026-12-13. The designer's words, in order (`concept-v2.md`, 2026-12-09): on the first sketch, "the fight is too repetitive ... if it's a separate boss fight that you can try again and again we should make it harder and longer with different moves"; on the second, "I don't fully understand how to fight him", "I was able to parry a bunch but I don't know what makes red vs white"; then the rule, "you can parry and strike the weapon or hands for mercy and strike armor and then body for the end", "Parry didn't have to be mercy ... it can be a part of getting him open", "armor doesn't have to break in one hit"; on the third sketch, "At a high level yes this is a good fight worth practicing"; and on the road, "every stop has a stage clear and every stop has a boss fight". On 2026-12-13: "Can you start building the next piece for ronin?"

This step is **one student, whole, inside the game**: the halberdier, at the fourth stop (the road down). It carries the duel's machinery; the other stops' students, each student's own weapon (Art Pack 51) and the panels a duel gives ("the boss fight gives you the extra panels that are different") are later steps, and the duel is made so they can be added as data.

The thing to build from is the sketch the designer played and judged: `docs/games/ronin/sketches/duel3.html` (its rules, its numbers, its teaching, its log). Where this PRD and the sketch differ, the PRD wins; where the PRD is silent, the sketch is the answer. The sketch's geometry is rough (ellipses and boxes): the game's own judging of a stroke against a man's painted figure, pole and hand is used wherever it already exists.

What is true today (`RULES.md`): a stop on the road is a night and nothing else; a halberdier comes on night 4 among others, is parried in his swing, and one stroke on his hand or pole sends him home; there is no fight against one man.

## What the player gets

1. **A second thing at the fourth stop.** Beside the road-down's moon, once that stop is open (`nightOpen`), stands a small figure of the halberdier with his pole (the existing painting, small, in the road's manner; at least 44 px to touch, clear of the moon, its seals and scrolls). A tap on him walks the ronin there as a tap on the stop does and begins the duel. A stop's night is unchanged. (Open with the stop, not after the night is won: the designer has not yet won night 4, and the duel must be reachable.)
2. **The duel is its own fight**, on the road down's ground (night 4's place, no wind, no dark, no crest moment), against one man. No incense, no number, no waves, no powers, no seals, no chain or score. Three hearts; nothing restores one. He wears the sword he wears (a look only, as everywhere).
3. **How he is fought** (the designer's rule; the sketch's numbers to start):
   - **A parry opens him.** A stroke across his pole in the last part of his wind-up, until the blow lands, knocks the blow aside and leaves him open for a short time (0.6 s after a blow inside a string, 0.8 s after a string's last blow; half as long again after a parry made very late, "perfect"). Too early, the sword bounces and the ronin is exposed for a moment (0.4 s). A parry adds to neither side.
   - **Mercy (white): his weapon or his hands, while he is open.** A stroke on his front hand counts 2, on his pole 1. When white is full (12) he drops the pole, kneels and leaves: **spared**.
   - **The end (red): armour first, then the body, while he is open.** He wears three plates: shoulder (2 strokes), chest (3), thigh (2). A stroke on a plate cracks it (the crack grows, the sound grows heavier) and the last sends it flying. A stroke on his body where a plate still sits clangs and does nothing. A stroke on his body where the plate is gone counts 2. When red is full (12) he staggers; one stroke through his body ends it: **he falls**.
   - **A whole string parried cleanly** (no hit taken, no bounce) makes the last opening wide (1.5 s) and strokes in it count double.
   - **A stroke at his body or plates while he is not open** bounces (exposed 0.4 s).
   - **His blows** (each with its own wind-up, pose and sound; every one can be parried; none faster than a 0.55 s wind-up): overhead, low sweep, thrust; then, from the second stage, a feint (a false wind-up: a stroke at it fools the ronin, exposed 0.8 s; the true blow follows), a thrown knife (cut from the air: that opens him briefly, 0.55 s), crossing over to the ronin's other side; from the third, two knives and a leap strike. Strings of two to three blows in the first stage, three to four in the second, four to five in the third.
   - **Three stages**, at one third and two thirds of the fuller bar: he is a little faster each time (wind-ups at 1, 0.92, 0.82 of their length), with a short beat between that says so without words (a pose, a sound, the stage's brush strokes by the moon as sketched).
   - **The shuriken** fills from parries (0.15, a perfect one 0.3) and knives cut (0.15). Full, a tap (the game's own tap rule) slows time for 3.2 s and opens him once (1.1 s); strokes in it count as in any opening. It is the game's bullet time in look and sound; here it marks nobody.
   - **Hit, he loses a heart** as in a night (the same hurt, flash and hit-stop). At no hearts he falls and the duel is lost.
4. **The first blows teach** (the sketch's teaching stretch, in the fight, no card): one slow blow at a time, each lesson repeated until done once, no heart lost in them: when to stroke the pole (a ring closing on it, WAIT then NOW, TOO EARLY or TOO LATE said plainly); held open long, the pole and hand marked white and the plates red, a few big words each; a plate cracked and struck off; then the body under it; then the fight. Each later move is shown once alone and slower with its name large before it joins the strings. A full shuriken's first time holds him still until the tap. Lessons passed are saved and never shown again; the LESSON button on the road is unchanged.
5. **Both bars are always on screen in the duel**, each in its colour with nothing but its fill and its end marked by a small sign (a dropped pole; a fallen man), at the foot, clear of both thumbs' rest. What a stroke gives travels from the stroke to its bar in that bar's colour, as sketched.
6. **The end.**
   - **Spared:** he drops the pole, kneels, bows and walks off; the ronin sheathes. A short plain card: the time, hearts left, AGAIN and ROAD.
   - **He falls:** the cut, the fall, the ronin's sheathe; the same card.
   - **Lost:** the ronin falls as in a night; AGAIN and ROAD. AGAIN begins the duel at once (no walk, no lessons already passed), within one second of the tap.
   - Words in the game's capitals and manner; no new typeface, no DOM.
7. **What the road remembers.** The student's small figure on the road shows how he has been answered: nothing yet, a white mark (spared at least once), a red mark (fallen at least once), or both. Nothing else is given in this step.
8. **The export** (the title's copy of the ledger, as today) gains the duel's last three tries in the sketch's form: one header line per try (how it ended, stage, time, hearts, viewport), one line per blow and per opening (what was struck: pole, hand, which plate and how many it has left, body, a clang on armour, nothing), and totals.

## The save

Version 13. New: `duels`, per stop id, `{ spared, fell, tries, best }` (booleans, a count, the fastest won time in seconds); `duelSeen`, the names of the duel's lessons and move introductions already passed. `migrate` from 12 adds `duels: {}` and `duelSeen: []`. Every older check that pins version 12 is moved to 13 and named in the report (grep the check files for `__v`, "version 12" and `saveVersion` before starting).

## Assets

None new. The halberdier's paintings (`spearman-*.webp`), the road down's place, the ronin's poses and the worn sword are used as they are. The three plates are drawn in code on his figure, pose by pose, as dark lacquered armour with a pale rim and lacing (a shoulder guard, a breastplate, a thigh guard: shaped, not slabs), cracks drawn on them. Painted armour may follow the designer's look at this build.

## Out of bounds

- The nights, the number, the powers, the seals, the smith, the memories: unchanged. No panel is given by the duel yet.
- No other student, no special weapon, no new place.
- No secret (UNTOUCHED, BLOODLESS) in the duel.
- `engine.js` untouched. One file: `games/ronin/src/game.js`, plus checks and docs.

## Open questions, with the simplest answer taken

- **Where a string comes from:** drawn at the duel's start from a seeded generator (`makeRng`), one seed per try from the try's count, so two tries differ and one try is repeatable. Nothing random in judging.
- **Pause:** the night's pause button and card, unchanged; from pause, ROAD leaves the duel unsaved.
- **The dials of the sketch** (his speed, the parry window, short or full): not in the game. The game's numbers are the sketch's "game", "fair" and "full", all in `TUNING.duel`.
- **Dev build:** the student is always open, as every night is.
- **Sound:** the game's own clang, hurt, cut and sheathe; new tones only where the sketch has one the game lacks (a plate's crack, a plate off, the feint's fool, the stage change), synthesised as the others are.

## Acceptance (real taps and strokes through the input path, literals)

1. On a save with night 4 open and nothing else, the road shows the student at the fourth stop; a tap on him reaches the duel; the night at that stop still begins from its moon.
2. A first try runs the lessons in order and each repeats until done; a stroke before the ring says TOO EARLY and costs no heart; after them the save's `duelSeen` holds them and a second try shows none.
3. Parry, then hand: white rises by 2; pole: by 1. Neither bar moves on a parry alone.
4. Parry, then a plate: it cracks and holds for its count (shoulder 2, chest 3, thigh 2), then flies; a body stroke under a standing plate changes nothing; a body stroke where the plate is gone raises red by 2.
5. A stroke at his body while he is not open bounces and exposes the ronin; a stroke at a feint fools him; a knife cut from the air opens him.
6. A whole string parried cleanly: the last opening is wide and strokes in it count double.
7. White full: he is spared, `duels['4'].spared` is true, the road shows the white mark. Red full, then one stroke through him: he falls, `fell` is true, the red mark. Both on one save: both marks.
8. Three hits: lost; AGAIN starts a new try within a second with three hearts and empty bars; `tries` counts every try.
9. The shuriken fills from parries and knives; a tap when full slows time and opens him once.
10. Stages change at one third and two thirds; the second stage's first new move is shown once alone.
11. A v12 save loads as v13 with nothing lost; a night played before and after the duel is judged exactly as before (the same seeded night, the same strokes, the same result as on `ronin-v57`).
12. Nothing important under a thumb at 874x402, 844x390 and 667x375; every target at least 44 px; the bars and hearts inside the safe area.
13. Frame time in the duel at 4x throttle no worse than a night 4 fight's mean on the same machine (`tools/perf.mjs`), said as a number.
14. `RULES.md` gains a section for the duel and its save fields; `CODEMAP.md` its row; a permanent check `duel.mjs` and a film `_film-duel.mjs` (stills: the road with the student; the ring lesson; held open with both sets of marks; a plate flying; the stagger; each end card; a GIF of a half-minute of fight); `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.
