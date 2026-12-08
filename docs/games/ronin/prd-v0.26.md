# Ronin v0.26: the secrets

Status: locked 2026-12-08. The designer, over one afternoon:

> "maybe untouched and bloodless are secrets and they unlock secret gear and when you have them you get like another kind of decoration on that level different from the seals"
> "untouched is the second hardest and bloodless is the hardest im thinking they could decorate in a way on the level selector"
> on Art Pack 44: "i like the wreath of flowers treatment i think we can do better than the two commas as they are"
> on Art Pack 45: "how about. the moon is illuminated from behind"
> on Art Pack 46: "i like light on land but the wreath is showing up not well its overlapped"

What is true today (`RULES.md` sections 12, 13 and 15; v0.19): a night's UNTOUCHED and BLOODLESS are two small code-drawn stamps: stamped beside the seal at the dawn that earns them, shown after each stop's seals on the road (faint places even when not held), and as two rows on the card of the seven.

## What changes

1. **They are secrets.** Nothing shows for either until it is earned: the road's faint places go, the card's two rows go, and nothing else names them. How each is earned does not change (section 15).
2. **On the road, an earned secret decorates the night's stop itself.**
   - **UNTOUCHED: the stop's moon is lit from behind, and the light falls on the land** (Art Pack 46, variation 4, `docs/art/candidates/ronin/sheet-46.png`: the bottom picture is the target). A wide pale bloom from behind the disc, brightest at its rim and gone within about two moon-widths, laid over the road's painting so the ridges and the path near the stop are picked out, with one thin bright line hugging the rim (variation 2's) so it still reads when the moon is 49 px across. The moon's own face, its character, the night's name, the seals and the scrolls stay as clear as they are today. Light composited by code; no new painting.
   - **BLOODLESS: a wreath of small flowers round the stop's moon** (Art Pack 44, arrangement 4; the painted ring `docs/art/candidates/ronin/mark44-wreath-A.png`, to be shipped as a game asset). **The wreath is always the topmost thing on the moon's rim, in its full white, on top of any light**: on Pack 46's sheet it went dull under the bloom, and that is the fault to avoid.
   - **Both:** the wreathed moon, lit from behind. The grandest stop on the road.
   - Still at rest but for a slow breath in the light (a few per cent over some seconds), so the road is not busy. A tap on a decorated moon does what a tap on the moon does today.
3. **At the dawn that earns one, the dawn's own moon takes it.** The small stamps beside the seal go. When the night earned UNTOUCHED, light grows from behind the dawn's moon as its name is brushed; when it earned BLOODLESS, flowers open one after another round the dawn's moon's rim (one painted flower, `mark43-bloodless-A.png`, set round the rim by code: the 512 px wreath is too small for the dawn's moon). The names UNTOUCHED and BLOODLESS and the first-time lines stay, where and when they are today; the character on the moon stays clear, and nothing covers the seal, the count lines or the buttons. With both, light first, then flowers.
4. **The card of the seven** shows the seven and nothing else, as before v0.19.

## Scope fence

No change to how a secret is earned, to the save (the per-night `marks` and the two first-time flags stay as they are), to the title, or to anything in a fight. The smith and what the secrets unlock come later.

## Acceptance

- A save with no secret: the road, the card and a won dawn are pixel-identical to `ronin-v51` but for the missing faint places and card rows (say exactly what differs).
- A save holding UNTOUCHED on night 2, BLOODLESS on night 3 and both on night 4: each stop decorated as above at 844x390 and 667x375, with the road dragged to both ends; night 1 can hold UNTOUCHED only. The wreath's pixels are its own white wherever it is drawn (measured: no wreath pixel dimmer under the light than without it). The night's name, the three seals, the scrolls and their dots, and the tied scroll's line are not covered and keep their contrast.
- A dawn that earns each, both, and neither, on nights 2 and 4, at both sizes: the order and timing above; the buttons wait for the last of it; a skip lands on the whole final frame; the powers' line, the tellings' notice and the first dawn's scene still fit with it (the v43 verifier's crowded dawns: `verify-v43-dawn`).
- The frame cost of the road with four decorated stops, stated; the road still holds its frame time (`tools/perf.mjs` or the game's own counter).
- Stills `docs/games/ronin/frames-v26/secrets.jpg` (the road with a plain stop, an UNTOUCHED stop, a BLOODLESS stop and one with both, at both sizes) and a GIF `dawn.gif` (a dawn earning both).
- `marks`, `road`, `tied`, `memories`, `tellings`, `seals-art`, `verify-v43-dawn`, `verify-v43-road`, `verify-v43-rules`, `powers`, `poem` pass, changed to the new truth where they pinned the stamps, the faint places or the card's rows, and named; `RULES.md` sections 12, 13, 15 and 18 changed (`node tools/codemap.mjs ronin --check` passes); `npm run smoke` exits 0 (the landing runs the whole suite).
