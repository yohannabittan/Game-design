# PRD v0.7: Ronin, the first lesson (the tutorial)

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.7 (after v0.6, the journey) |
| Date | 2026-11-30 |
| Status | locked (planned and built overnight at the designer's request) |

**Why.** The game now has three outcomes for one stroke, a parry, and a bullet time with its own rule, and nothing teaches them: the designer learned them by helping invent them. After their first play they asked for "a tutorial". A new player must be able to pick it up cold. The designer's rule from another game here: the tutorial "should always be reachable".

## 1. What it is

**The first lesson:** a short guided fight on night 1's rooftop, before night 1 begins. One idea at a time; the fight waits for the player; nothing can be lost. About a minute for someone who gets each thing at once.

- It plays **the first time night 1 is started** on a fresh save, and is **always reachable** afterwards: a "lesson" button on the journey screen (44 px).
- A "skip" button (44 px, top right, in the safe area) ends it at any moment and goes to night 1.
- No hearts are lost and no score is kept in the lesson. The incense does not burn.

## 2. The lessons, in order

Each is one line of small plain words at the top (not a box, not a paragraph), a fighter who waits in a held pose, and a pass condition. Time is nearly still while the lesson waits, so nothing rushes the player; a wrong stroke shows what it did and the fighter resets.

1. **"Draw through him."** One ninja stands close, weapon lowered. Any stroke through his body: he falls. (The cut is yours; the blade follows your finger.)
2. **"His blade stops yours."** A ninja holds his kunai out. The player is asked to cut him: a stroke that meets the kunai clanks and the ronin is exposed for a moment, shown by the red ring, with the words "steel blocks. You are open." Then: "Go round it." A stroke through the body that does not touch the kunai passes the lesson.
3. **"Strike his hand, and he runs."** The same stance, with a pale ring on his weapon hand (the only place a hand ring is shown outside bullet time). A stroke through the ring: the kunai flies and sticks in the roof, he runs. "Disarmed. No blood."
4. **"When it glints, meet it."** A ninja winds up slowly; at the glint the lesson holds him there and says the words; a stroke on the blade parries him and he reels. Then he does it again at full speed, once, and the player must parry in time (he repeats until they do; his blow does no harm in the lesson).
5. **"Six clean cuts fill the star. Tap."** The shuriken is filled for the player; three ninjas come at once and freeze mid-attack on the tap; rings show on their hands. "A hand, and he is spared. Your line ends on steel." The player draws; whatever they mark resolves with the replay and the sheathe. It passes on any result; if nobody was disarmed it says "try for the hands" and offers it once more.
6. **"Now the night."** The incense is lit and night 1 begins.

- Words are the lesson's whole text budget: no more than about eight words on screen at a time, in the game's small brushed lettering, readable at 667x375.
- The lesson uses the real fight code with fighters held by the lesson; it must not fork how strokes are judged.

## 2b. From the verifier (2026-12-01), now part of the step

- **No step can be left with nobody to act on.** If a lesson's fighter is dead, disarmed or gone when the step still needs him, he is brought back. (Lesson 4 could be stuck for good when one stroke parried and killed him as he wound up.)
- **The blade lessons offer only the blade.** In lessons 2 and 4 the held ninja has no hand target: a stroke anywhere on his kunai, fist included, is steel. (The 16-unit hand disc covers most of a kunai, so "strike his blade" mostly disarmed, and the lesson then told a player who had aimed at the blade that they had hit the man.) The hand is offered in lesson 3, where it is taught, in lesson 5 and in every night. This is a per-fighter flag set by the lesson, not a second way of judging strokes.
- **Lesson 5 waits for its men.** A tap does nothing until all three are on the roof and held; a bullet time with nobody in it never happens and never uses up the second try. The held men show no parry glint (it would invite a stroke at their blades instead of the tap).

## 3. The save

`lessonDone` is remembered (a new field; bump the save version and `migrate` so a save that has already cleared any night counts as done). Skipping counts as done.

## 4. Scope fence

No lessons for throwers, wind, darkness or the later fighters (each later night can show one line of its own at its start, a later step). No voice, no pictures of fingers, no pause menu.

## 5. Acceptance

1. A fresh save starting night 1 gets the lesson; a save with `lessonDone`, or one that has cleared a night, does not; the "lesson" button on the journey always starts it; "skip" ends it at once and starts night 1.
2. Each lesson waits for its own pass condition and cannot be passed by the wrong action; a wrong stroke resets that lesson's fighter, never the whole lesson.
3. Nothing in the lesson costs a heart, scores, or writes a result line to the export.
4. Lesson 3's ring sits on the fist; no hand ring appears in a normal night outside bullet time.
5. Lesson 4 passes only on a parry made in time at full speed.
6. Lesson 5 resolves with the replay and sheathe; all three disarmed shows "no blood".
7. Every line of words fits and is readable at 667x375 and 844x390 without covering the fighter or the ronin.
8. After the lesson night 1 begins fresh (full hearts, an unburnt stick, score 0).
9. The same strokes in a normal night give the same result with or without the lesson having been played.
10. `npm run check ronin` and `npm run smoke` pass.
