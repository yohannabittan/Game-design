# Ronin v0.12.1: the painted seals

Status: locked 2026-12-02. A look change only; no rule, save or control changes.

## Why

The designer on the code-drawn seal icons: "I don't really understand the seals' icons", then "I think we should have cooler art for the seals", and "the seals should show if you got level 1, 2 or 3". Art Pack 39 answered with seven brushed seals that grow along each way; the designer picked them one by one (2026-12-02: the brushed manner; void the radiant ring; fire the wheel of twelve horns).

## What changes

1. **Everywhere a seal is drawn, the painted seal is drawn in its place:** stamped at dawn, on the journey's rooftops, on the card of the seven, and anywhere else `seal()` / `sealIcon()` draw today. Sources: `docs/art/final/ronin/seal-void.png`, `seal-light.png`, `seal-wind.png`, `seal-earth.png`, `seal-sword.png`, `seal-blood.png`, `seal-fire.png` (1024 px RGBA, already cut out, already in their colours: pale for the way of mercy, black with a pale edge for earth, red for the way of blood).
2. **They are painted, so they are not recoloured.** A seal not yet earned (the faint "ghost" on the journey and the card) is the same painting at low strength, not an outline.
3. **Sizes.** Each is prepared ahead of time at the sizes it is drawn at (times the device's pixel ratio), never scaled down from 1024 px every frame. At the journey's small size the seven must be told apart; if one is not, draw it a little larger there rather than change it, and say so.
4. **The stamp at dawn keeps its press** (it comes down, the ink settles): the same motion on the painted seal.
5. **Fallback:** if the images fail to load, the code-drawn icons are drawn as today. `sealIcon` stays for that and nothing else.
6. **Weight:** the seven as WebP at no more than 256 px, under 120 KB together, listed in `sw.js`.

## Scope fence

No change to which seal a night earns, to the save, to names or words, or to the dawn's brushed character. No new seals.

## Acceptance

- A still of dawn with each of the seven seals; a still of the journey with seals held on every night (all three places filled on one night, some empty on another); a still of the card of the seven with some held and some not. At 844x390 and 667x375.
- With the seal images blocked, the code-drawn icons appear and nothing errors but the blocked requests.
- `npm run check ronin` and `npm run smoke` pass; any check that pinned the old icons' pixels is changed to the new truth and named in the report.
- No per-frame scaling from the large images (state how they are prepared and what a dawn frame draws).
