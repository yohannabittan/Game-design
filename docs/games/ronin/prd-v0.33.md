# Ronin v0.33: the places have tops

Status: locked 2026-12-13. The designer: "When we switch to watch the scroll it scrolls up but the art dosnt have an up so it still drags up, I think we should make more art so when we go to look at the moon it dosnt do this weird artifact".

What is true today (`RULES.md` 12 and 19): at a won night's dawn the view rises to the moon and each painted place slides down the screen; above the place's top edge its top row of pixels is repeated upward (`hermTop`, `topRow`), which shows as straight vertical streaks over the pine, the rock, the trunks, the cliff and the roofs. The same is done on a screen taller than the stage.

## What the player gets

1. **Each place carries on upward as a painting.** Art Pack 54 (`docs/art/HANDOFF-ronin-pack54.md`, measured) gives a top piece for each of the five places, 300 canvas rows tall, which sits exactly on the place's canvas: `hermitage-top` (over `hermitage-back`), `forest-top-back` and `forest-top-mid` (over `forest-back` and `forest-mid`), `pass-top` (over `pass-mid`), `road-top` (over `road-mid`), `gate-top` (over `gate-mid`). Each is drawn at the depth of the layer it continues, with that layer's own treatment (the forest's sway, a place's dimming and light at dawn, night 3's dark), wherever the place's top edge would otherwise show: at dawn as the view rises, and on a screen taller than the stage.
2. **No row is repeated upward any more** where a top piece exists. If a top piece fails to load, today's repeated row is used for that place, so nothing is ever blank.
3. **Above the top piece** (a screen so tall that 300 rows are not enough): the piece's own top row is repeated, as before; in practice out of reach.

Nothing else changes: the fight's view, the judging, what a man can stand on, the dawn's timing and framing.

## Assets

The six finals in `docs/art/final/ronin/`, converted to `.webp` into `games/ronin/assets/` the way the places' layers were, and listed wherever the game lists what it loads and caches.

## Out of bounds

Judging, the men, the nights' numbers, the duel, the smith, the save. `engine.js`. The dawn's rise itself.

## Acceptance

1. At a won dawn on each of nights 1 to 5, at 874x402, 844x390 and 667x375: no column of pixels above the place's top edge is a straight repeat of the row below it across more than a few rows where the place has a top piece (measured in the page: the drawn top band is compared with the piece), and stills show the pine's crown, the cliff, the trunks, the flanks and the gatehouse's roof carried up.
2. With each top piece blocked from loading, that place's dawn is drawn as on `ronin-v59` (the repeated row) and nothing is blank.
3. In a fight at 874x402 the screen is pixel-for-pixel what it is without this step (the tops are off screen), on nights 2 and 4.
4. On a screen taller than the stage (a 4:3 viewport) the tops show above the place in the fight.
5. Frame time at dawn on night 4 at 4x throttle within 1 ms of `ronin-v59`'s.
6. The seam: at dawn the join between the place and its top is looked at in a 4x crop per place and said plainly, good or not (the artist notes the road's join as the weakest).
7. `RULES.md` (12 and 19) and `CODEMAP.md` updated; a check `tops.mjs`; stills in `docs/games/ronin/frames-v33/` (each place's dawn at 844x390, and one tall screen); `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.
