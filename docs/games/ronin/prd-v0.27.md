# Ronin v0.27: the levels are the powers

Status: locked 2026-12-08. The designer, after thinking aloud about powers (`concept-v2.md`, 2026-12-08 13:20) and the measured balance (`balance-2026-12-08.md`), answered the orchestrator's six questions:

> "i agree with once a night automatically"
> "I agree with blood restores all your hearts, maybe light can put a circle on the hand to disarm? because sending the whole roof home disarmed is good but its not a game long bonus its only as good as a shuriken well executed basically and this way it also doesnt interact with the score directly like with the healing"
> "at fire you can no longer disarm and at void you can no longer cut"
> "fire void blood and light should be reachable on the first night i think"
> "i think we keep bullet time as it is right now"

What is true today (`RULES.md` sections 8 and 9): a power is *held* once some night holds a seal that deep, and is *on* while the night's level stands there: blood gives a heart back for a butchered man now and then (fire: a beheaded one too); light sends a wave along the ground at every fifth disarm (void: both ways). The second level of a side is locked until one night holds that side's seal, the third until three do. One set of thresholds serves both sides.

## What changes

1. **Nothing is locked.** Every level of both sides can be reached on any night from the first time it is played (`deepOf`, `capLv`, `balance.open` go). Night 1 stays the brush night: its number cannot fall, so it has no red side (asked of the designer separately).
2. **A power belongs to a level, on the night, and needs no seal.** The four of today (the hearts given back one by one, the wave and its ring) go. In their place:
   - **BLOOD, a moment, once a night:** the first time the night's level reaches BLOOD, all his hearts are restored at once (the red sparks fly to the hearts as today's do, all of them together). If none is missing, the moment still shows and nothing more happens. Leaving the level and reaching it again gives nothing.
   - **LIGHT, from that moment to the night's end:** the first time the night's level reaches LIGHT, a pale circle appears on the weapon hand (or pole) of every armed man who can be sent home, and stays for the rest of the night whatever the number does after. The circle is the hand: a stroke that crosses the circle sends him home, and the circle is about half again as wide as the hand's target is today (a number in `TUNING`). It moves nothing in the number by itself.
   - **FIRE, a change that cannot be lost:** from the first time the night's level reaches FIRE, for the rest of the night, he can no longer send a man home: a stroke that meets a hand or a pole fells the man (a CUT, -1, counted as fallen, his blood as a cut's). A parry still parries and knocks the man back but moves the number by nothing. Nothing he can do raises the number, so the level cannot be left.
   - **VOID, a change that cannot be lost:** from the first time the night's level reaches VOID, for the rest of the night, he can no longer cut: a stroke that meets a man's body or head (a graze too; on night 1, a mark) sends him home (DISARMED, +2, counted as sent home, no blood, he walks off as a disarmed man does). Nothing he can do lowers the number.
   - In bullet time (otherwise as it is): at FIRE a hand's mark is read as a cut; at VOID a body's mark is read as sent home.
3. **The wild looks follow the level, not a seal:** each is worn whenever the night's number has reached its level, on any save.
4. **The dawn's first-time lines stay** (THE BLADE DRINKS. and the rest), each shown at the first dawn that ever earns that seal, as today.
5. **Each side has its own thresholds,** from the measurement, to be tuned by play (data in `NIGHTS`):

| Night | Red: SWORD / BLOOD / FIRE | White: WIND / LIGHT / VOID |
| --- | --- | --- |
| 1 | none (the brush) | 15 / 40 / 80 |
| 2 | 15 / 35 / 65 | 20 / 45 / 85 |
| 3 | 15 / 35 / 70 | 20 / 50 / 90 |
| 4 | 20 / 45 / 80 | 30 / 65 / 105 |

## Scope fence

No change to what an act is worth outside FIRE and VOID, to bullet time's rules, to butchery, to the secrets, to the smith, to the save's shape (seals already earned stay; a seal no longer unlocks anything in a fight). Steel, plates and kunai are judged as today at every level.

## Acceptance (real strokes through the input path, literals)

- A fresh save, night 2: by real strokes the number is taken to each of the six levels in turn (each side on its own night's play); each level's name is brushed at its own threshold; no level is refused.
- BLOOD: with one heart left, crossing into BLOOD restores all three at once; crossing out and in again restores nothing; the next night it comes again. With full hearts, nothing is added.
- LIGHT: before the level, no circles; on crossing, a circle on every armed man's hand and on those who arrive after; a stroke through the circle's outer part (outside today's hand target, inside the circle) sends him home; with the number brought back under LIGHT, the circles stay; the next night starts without them. A thrower who has thrown, a man going home and a man in the air carry none.
- FIRE: after the crossing, a stroke to a hand fells the man (-1, fallen) and a stroke to a pole too; a parry moves nothing; for a played half-minute after the crossing the number never rises; the level's name does not change again; UNTOUCHED can still be earned, BLOODLESS cannot.
- VOID: after the crossing, a stroke through a body, a head, and a graze each send the man home (+2), nothing bleeds, no body falls, a scribble butchers nobody; the number never falls; on night 1 a mark sends him home; BLOODLESS is earned if nobody fell before the crossing.
- Bullet time at FIRE and at VOID reads its marks as above; otherwise `bullet`, `verify-duel`, `verify-a-bullet` are unchanged.
- The wild looks on a fresh save at each level; none below it.
- Old saves: every seal, best, memory, secret and flag is kept; nothing in a fight reads them.
- `powers`, `wildlooks`, `balance`, `verify-balance`, `ways`, `night`, `journey`, `butcher`, `onethrow`, `secrets`, `marks`, `verify-v43-rules`, `verify-v47-nights`, `kills`, `lesson` pass, changed to the new truth where they pinned the lock, the old powers, the seal-held looks or the old thresholds, and named; the replay hash moves only where a threshold or a power moved it, and the report says so; `RULES.md` sections 8, 9, 15 and 18 rewritten (`node tools/codemap.mjs ronin --check` passes); `npm run smoke` exits 0 (the landing runs the whole suite).
- A GIF of each of the four, `docs/games/ronin/frames-v27/`: the hearts coming back; the circles arriving; a hand struck at FIRE; a body struck at VOID.
