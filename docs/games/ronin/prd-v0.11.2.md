# PRD v0.11.2: Ronin, the painted moon

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.11.2 (a look step) |
| Date | 2026-12-01 |
| Status | locked |

**Why.** On seeing the first painted place (`docs/art/candidates/ronin/sheet-38b.png`) the designer said: "The beauty of this background makes me think that we need a painted moon." The game's moon is a flat disc with three faint circles drawn in code. Three were painted (`docs/art/candidates/ronin/sheet-38c.png`: each behind the hermitage, tinted, and with a character brushed over it) and the designer picked: "I like moon B actually." The final is `docs/art/final/ronin/moon.png`: pale, nearly colourless, cut out, its middle quiet.

## 1. The step

- **Every moon the game draws is the painted moon:** in all four nights, in bullet time, in the dawn's reveal behind the brushed character, in the first lesson, and wherever the title or the journey show a moon of the same kind.
- **It still does everything the code moon does.** It warms through orange to a blood moon as the balance falls toward fire, keeps its pale rings as the balance rises toward void, turns to the blood moon of bullet time, greys behind the white characters of void's dawns, and takes each night's own size and place. The colour is laid over the painting; the painting's surface shows through at every colour.
- **The night's character still reads on it** at every one of the seven levels of dawn.
- **Prepared ahead, not per frame:** the tinted moons are made when they are needed (per size and colour step) and a frame only draws one image, as the hero's robe variants are (v0.10). Night 3 has just been made lighter (v0.11.1); the moon must not give that back.
- If the image fails to load, the code moon is drawn as today.
- WebP in `games/ronin/assets/`, listed in `sw.js`.

## 2. Acceptance

1. At 844x390 and 667x375 the painted moon is the moon on each of the four nights, in bullet time, at dawn and in the lesson; no code-drawn craters show anywhere beside it.
2. A still of the moon at each of the seven looks of the balance, and one in bullet time: the surface shows through each colour, and the colours match what the code moon had (side by side with today's).
3. A still of dawn at each of the seven levels: the character reads as clearly as today.
4. With the image blocked, the code moon is drawn and the night plays.
5. What a frame does for the moon is one image drawn (say how the tints are prepared and how many are kept).
6. Play is unchanged: the stored replay hash does not change.
7. `npm run check ronin` and `npm run smoke` pass. Stills in `frames-v11/`: `moon-looks.jpg` (item 2), `moon-dawn.jpg` (item 3).
