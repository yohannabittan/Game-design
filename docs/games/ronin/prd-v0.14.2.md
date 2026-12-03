# Ronin v0.14.2: his paintings at the hermitage

Status: locked 2026-12-03. A look change only, on night 1's place.

## Why

The designer, on the first GIF of the hermitage: "I think it would be nice if there were paintings in the background too, to show that he's been painting, not just the one on the ground, to anchor his holding a paintbrush." On the three arrangements of `docs/art/candidates/ronin/sheet-38g.png`: "B is good."

## What changes

Arrangement B, wherever the hermitage is shown (the fight, the lesson there, the dawn and its scene, the title if it shows the place):

1. **Five hanging scrolls on his home**, from the porch's eave beam: the falls, the mountain, the circle beside the door, the pine and heron, and one with its face to the wall (`docs/art/final/ronin/paint-scroll-falls.png`, `-mountain`, `-circle`, `-pine-heron`, `-back`). Sizes and places are in `docs/art/HANDOFF-ronin-pack38.md`, "Step 5" (they were placed by eye on a mock: confirm them against `hermitage-home.png`, so that each hangs from the beam and none covers the lamp, the door's opening or the table inside).
2. **The drying line** (`paint-line.png`): a cord of six pegged sheets from a thin post at about stage x 420 to the home's eave at about x 600, the sheets hanging above head height. The post is a plain dark stake with the place's pale rim, drawn in code.
3. **A little life, if it is cheap:** the line's sheets lift and settle slightly on the air from the falls, out of step; one scroll's lower corner stirs. Calm: it must not draw the eye from a fight. If it cannot be done with one or two small draws a frame, leave them still.
4. **They never hide a fighter.** The paper is behind every fighter (drawn with the place, before the men). A man in front of the pale sheets is black on pale and needs no rim there; the rim rule for men in front of the dark cliff and home is unchanged. The post is thinner than a man's leg; a man standing at it is not hidden. If filming shows the post hiding a hand or a held kunai at any arrival's wind-up point, move the post (toward the home, shortening the line) and say so.
5. **The paper is never bright:** as painted (warm, dim). In bullet time and at dawn it takes the scene's tint like the rest of the place.

Six small WebPs (under 90 KB together), listed in `sw.js`. If they fail to load, the hermitage is as today.

## Scope fence

No change to the fight, the arrivals, the rims, the dawn scene's order, or any other night. Nothing on the ground, no rack (arrangement C's pieces are not used).

## Acceptance

- `docs/games/ronin/frames-v14/paintings.jpg`: the hermitage with the paintings at 844x390 and 667x375: empty; with a thrower wound up on the right in front of the line and the home; with a man at the post; kneeling at the start; in bullet time; at dawn. And `paintings.gif` (ten seconds of the fight, under 2 MB) if anything moves.
- With the six images blocked, night 1 looks and plays as before; no errors but the blocked requests.
- What a night-1 frame draws now, against before.
- The `hermitage`, `dawn-scene`, `lesson` and `places` check files pass and `npm run smoke` exits 0 (the landing runs the whole suite).
