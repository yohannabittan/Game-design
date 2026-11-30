# PRD v0.6: Ronin, the journey (more nights)

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.6 |
| Date | 2026-11-30 |
| Status | locked (planned and built overnight at the designer's request: "plan and build also: the tutorial, and some more levels") |

**Why.** The game is one night long. The designer wants levels, and agreed how they work (`concept-v2.md`, "More levels: the journey" and the lines after it): "new levels have new units and/or new mechanics, and some may be just one type of unit, but it's also cumulative of course"; each night ends on its own brushed character, and **the character names the night's idea**. This step builds the journey's frame and its first nights. Everything in v0.2 to v0.5 holds unless this changes it.

## 1. Nights are data

A night is one entry in a `NIGHTS` list in `game.js`: its id, its word and character, its place, who arrives and in what seeded waves, its one rule (a `twist`), its length, its score thresholds (the strokes and the samurai's and sword saint's scores) and its tuning overrides. The play scene takes a night and runs it; nothing about how a stroke is judged differs between nights.

## 2. The four nights

| | Character | Word | Who arrives | The night's idea |
| --- | --- | --- | --- | --- |
| 1 | 月 | moon | Ninjas only (the hop attacker) | The basics: body, blade, hand, bullet time. Waves grow from one ninja to four at once. |
| 2 | 風 | wind | Ninjas and kunai throwers | **Things fly.** The wind gusts across the roof, left or right, for a few seconds at a time; a thrown kunai curves with it. The gust is seen before it matters (streaks in the air, the lanterns and banners leaning, the ronin's sash streaming that way). Cutting a kunai from the air is the night's skill. |
| 3 | 影 | shadow | Ninjas, throwers and swordsmen | **The lanterns go out,** one by one through the night. Away from the moonlit middle of the roof a fighter is then only his eyes, the thin moonlit rim on his upper edge and the glint of his blade, until he steps into the light. The parry on the glint is the night's skill. |
| 4 | 道 | the way | All seven kinds | The long night: the mixed night that has been the whole game until now, unchanged in its waves, so nothing the designer has enjoyed is lost. |

- **Cumulative:** each night adds one kind of fighter or one rule to those before it.
- **The place changes with the night** (code-drawn variants of the rooftop, no new images): night 1 the roof as it is; night 2 a higher, barer roof with tall banners that show the wind; night 3 a courtyard roof ringed with lanterns (more of them, so their going out is felt); night 4 the roof as it is with the pagoda close.
- **Fairness in the dark (night 3):** every attack still has its full tell, and every tell is still a light (the glint). Nothing strikes from where the player cannot see a light. Bullet time lights the whole roof as it does today.
- **Fairness in the wind (night 2):** a kunai's curved path is decided when it is thrown (seeded, never random in flight), the gust that bends it is already blowing and visible when it is thrown, and the curve is gentle enough to read (it shifts where the kunai arrives by no more than about the ronin's width).
- Scores: each night has its own thresholds, first guesses scaled from night 4's (7500 for the samurai there): about 3000, 4500 and 6000 for nights 1 to 3.

## 3. The journey screen

- The menu's tap goes to **the journey**: the town's skyline at night as one wide silhouette climbing to the castle, four rooftops along it, each with its character small above it, its word, and its three seals (earned ones stamped, the others faint outlines), and the best score. The ronin's small figure stands on the night last played.
- Tap a rooftop to play that night. A rooftop not yet reached is dark, with its character hidden.
- **Unlocking:** clearing a night (the ronin's way) opens the next. **In the dev channel every night is open** (`E.channel`), so the designer can play any of them at once.
- 44 px targets, inside the safe areas, at 844x390 and 667x375; the EXPORT and TUNE tabs stay reachable from the title screen as today.
- The end of a night returns here on "menu"; "tap to go again" replays the same night.

## 4. Each night's ending

- The ending brushes that night's character (v0.5's reveal: ghost, black, the way's change, then the words). Strokes earned are the night's score against its thresholds, spread over however many strokes its character has.
- **The characters must be correct.** 月 is in the game. 風 (9 strokes), 影 (15) and 道 (12) are authored as stroke paths in the game's own data, in the standard order, and **checked stroke by stroke (count, order, direction) against an open stroke-order dataset used only as a reference** (installed outside the repo, never committed or shipped; say which). The report says, per character, checked or not. **A character that could not be checked does not ship:** that night's ending brushes a single circle instead (one stroke, more or less closed by the score) until it is. All of them stay marked "to be checked by a reader of Japanese before a release".
- Seals and the best score are saved per night (a new save version with `migrate`): the seals and best earned so far were earned on the mixed night and move to night 4.

## 5. The export

A night's result line also carries which night it was (`night=2`).

## 6. Scope fence

Not in v0.6: the tutorial (v0.7), new fighters or paintings, the last rush, the jumping run between rooftops, bosses, armour in different places, painted backdrops, more than four nights.

## 7. Acceptance

1. Each of the four nights can be started from the journey and plays to its ending at 844x390 and 667x375 with no console errors; `npm run check ronin` and `npm run smoke` pass.
2. Night 1 has only hop ninjas; night 2 adds throwers and no others; night 3 adds swordsmen and no others; night 4's waves are exactly today's (the same seeded night gives the same result as v0.5 for the same strokes).
3. Wind: a gust is visible for at least 0.6 s before any kunai it bends is thrown; the kunai's path is fixed at the throw and the same on every replay of the night; a kunai cut from the air still scores as a deflect.
4. Shadow: lanterns go out on schedule; with a lantern out, a fighter beyond the moonlit middle shows eyes, rim and blade only; every blow that lands was preceded by a glint the check can see in the drawn frame; bullet time lights the roof.
5. Unlocking works in the release channel (a cleared night opens the next; an uncleared one does not) and every night is open in the dev channel.
6. Seals and best scores are kept per night across a reload; a v0.5 save loads with its seals and best on night 4.
7. Each ending brushes its own night's character or, where unchecked, the circle; the number of strokes follows the score.
8. The export line names the night.
9. Frame time on night 3 (the darkness) is no worse than night 4's.
