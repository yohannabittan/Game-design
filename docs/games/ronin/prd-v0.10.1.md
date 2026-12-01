# PRD v0.10.1: Ronin, fixes from the first play of the balance

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.10.1 |
| Date | 2026-12-01 |
| Status | locked |

**Why.** The designer played `ronin-v17` (seven nights, `playtests/2026-12-01-v10-balance.md`) and sent screenshots and notes: "most everything is good and fun so far", apart from the six things below. Everything in v0.2 to v0.10 holds unless this changes it.

## 1. The blade's trail must never stay on the screen

"Sometimes the cloud of the blade's trail stays on and obstructs my vision." Their screenshots show dozens of translucent red sheets and outlines piled over the whole fight, on the fire side, with the ronin and a ninja barely visible under them.

- Find why the trail's pieces outlive the stroke (it appeared with v0.9 A's held release and v0.10's red trail; the cause is yours to find) and fix the cause.
- The rule: every piece of a trail is gone within a fraction of a second of being drawn, however fast and however many strokes follow one another, at every level of his look, in real time and in bullet time. A trail never covers a fighter's tell.

## 2. The dawn's ghost is the night's own character

"It seems that the character draws over the placeholder of the moon character even if it's a different character." Before a night's character is brushed, the faint ghost under it must be that same character, on every night; nothing of 月 may show under 嵐, 影 or 道. Find what they saw and fix it.

## 3. The dawn names one way, by the seal

"Why does it say the way of fire, blood? I thought it should just say the way of blood." "The way of fire is for the actual fire." At dawn there is one line: **the way of void, the way of light, the way of wind, the way of earth, the way of sword, the way of blood, the way of fire.** No second name under it.

## 4. Parrying a kunai is too hard

"Parrying, at least parrying the kunai, is too hard, especially in the tutorial when you're playing for the first time."

- **In a night:** make the parry of a ninja's kunai about twice as forgiving, in time (how long before the blow a stroke on the blade counts) and in space (how near the small blade the stroke must pass), without making it automatic: a stroke nowhere near his blade, or one made before he has begun his swing, still does not parry. Say the numbers before and after. The other fighters' parries are not changed.
- **In the first lesson:** the parry at full speed is a first-timer's wall. Run that step slower than a real night (about two-thirds speed), and never let it hold a player: after three misses the lesson says so kindly in a few words and moves on.
- The night's stored replay hashes will change where a kunai is parried; replace them and say why.

### 4b. Amended by the designer during the build: the parry is taught on a thrown kunai

"I think for parrying the kunai it should be that they throw it instead of launching themselves towards you; to parry it, that would be easier."

- **The lesson's parry step** uses the thrower: he stands a few steps off and throws; the first kunai is held in the air with the words; the player cuts it out of the air; he throws again at about two-thirds of a night's speed. Three misses still move the lesson on. The leaping ninja is no longer what this step teaches.
- **In a night, a kunai cut out of the air is a parry:** PARRY, pale, one tick, +1, once for each man who throws; his later kunai cut from the air are grey with no tick.
- The leaping ninja's own parry stays, about twice as forgiving, as above.

## 5. The first lesson teaches the three leanings

"The tutorial should mention bloody activities and the paths, versus holy activities, and the non-path." In the lesson's few words (never more than about eight on screen), with the same ticks a night shows:

- after the first kill: a kill leans toward fire;
- after the first disarm: a man sent home leans toward void;
- after the parry: a parry leans that way too, a little;
- before the night begins: between them is earth; where the night ends is its seal.

The exact words are the builder's to draft in that spirit; the lesson still keeps no balance of its own, and he may be shown leaning a little during these lines so the player sees what the words mean.

## 6. Not in this step

The fire side's numbers (proposed from the same play; waiting on the designer). The name of night 4 ("why is there a place just called the way?": it is the old mixed night; it will be named for its place when the road replaces the rooftops, or sooner if the designer asks).

## 7. Acceptance

1. After any run of strokes (thirty fast strokes in two seconds; strokes during bullet time; at each of the seven looks), no trail piece is on screen half a second after the last stroke ends, and at no moment do more than a stroke's own trail pieces exist. A check counts them.
2. On each of the four nights, the ghost under the dawn's character is that night's character (a still of each).
3. Dawn shows exactly one "the way of ..." line, the seal's, for each of the seven.
4. A scripted kunai parry that missed by timing or by distance before now lands within the new allowance; one outside it still misses; no other fighter's parry changes.
5. The lesson's full-speed parry runs slower than a night, and three misses move the lesson on; a fresh player who never parries still reaches night 1.
6. The lesson shows the three leanings with their ticks, in lines of no more than about eight words, readable at 667x375.
7. `npm run check ronin` and `npm run smoke` pass. A GIF from the real game, `frames-v10/trail.gif`: thirty fast strokes on the fire side, and the screen clear after.

## 8. v0.10.2, from the verifier after landing (2026-12-01)

In the lesson's parry step, while the first kunai is held in the air, the lesson waits for the player to cut it and nothing else moves it on: a player who does nothing waits for ever, and one who keeps cutting the thrower is reset each time with "THE KUNAI, NOT THE MAN." Every other step of the lesson also waits for its act, by design, but this is the one whose target is small and new.

- After about five seconds of waiting, or one wrong stroke, **a pale ring pulses on the held kunai** (the ring lesson 3 puts on the hand), so the eye is led to it.
- After three wrong strokes, or about fifteen seconds, **the lesson lets the kunai go** and carries on into the step's second half, which already never holds a player (three misses move it on).
- Acceptance: a player who never strokes at all, and one who only ever cuts the thrower, both reach night 1 without using skip; the verifier's check (`tools/checks/ronin/verify-lesson2.mjs`) passes with nothing marked known.

## 9. v0.10.3: the lesson's words about the paths (the designer, 2026-12-01)

"I don't like: 'A KILL LEANS TOWARD FIRE. SENT HOME LEANS TOWARD VOID. A PARRY LEANS THAT WAY, A LITTLE. BETWEEN THEM IS EARTH. WHERE THE NIGHT ENDS IS ITS SEAL.' I think we can be more allegorical, like: 'Mercy or revenge, that is your choice. You bear the weight of its consequences.'"

- The five lines of section 5 are removed. The lesson explains nothing about the number.
- **Shown, not said:** the first kill, the first disarm and the parry keep their call-outs with their ink and ticks, and he still leans a little each time, as built.
- **Two lines, the designer's words, in place of the two closing lines,** before the night begins, one after the other: **"MERCY OR REVENGE, THAT IS YOUR CHOICE."** then **"YOU BEAR THE WEIGHT OF ITS CONSEQUENCES."**
- Acceptance: none of the five old lines appears anywhere; the two new lines appear once each, in that order, before "now the night", readable at 667x375; the lesson's other words and steps are unchanged; checks and smoke pass.

