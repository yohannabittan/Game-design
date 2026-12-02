# Handoff: Ronin Pack 40, the road (step 1, the designs)

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-40.png (allow a minute after the push). A and C at game size (874 x 402) with the furniture (four moons 月 嵐 影 道, three 28 px seals under each, `ronin-ready` at 60 px at the second stop); B's first screen as the game would show it, B after walking 500 px, the whole scroll with the three screens framed, and the three raw pieces.

Files in `docs/art/candidates/ronin/`: `road-A.png`, `road-C.png` (1536 x 1024), `road-B1/B2/B3.png` (1536 x 1024 pieces), `road-B-strip.png` (the three joined, 3840 x 1024). In `candidates.json` as `pack40`. Six generations at medium, gpt-image-2, about US$0.36 (ledger total US$93.60). Sky is painted in (deep red, no moon, no stars, no writing); the moons are the game's.

## Stage points (ground point where the little ronin's feet stand, at 874 x 402)

Crops: A takes raw rows 240 to 947, C rows 170 to 877, B (strip) rows 292 to 999; each 1536 x 707 scaled by 0.569 (B is 2183 stage px wide: the strip's raw x times 0.569). Points good to about 15 px; the moon is drawn 135 px above, the seals 8 px below (clamped to the stage).

| Stop | A (x, y) | C (x, y) | B, scroll x (stage), y |
| --- | --- | --- | --- |
| 1 月 hermitage | 91, 291 | 188, 365 | 171, 338 |
| 2 嵐 pass | 256, 283 | 285, 179 | 569, 312 |
| 3 影 village | 444, 304 | 569, 314 | 967, 349 |
| 4 道 city gate | 592, 304 | 711, 202 | 1279, 349 |
| not yet: city heart | | | 1708, 349 |
| not yet: palace | about 815, 227 (far horizon) | about 711, 105 (same road, top right) | about 2044, 220 |

**Roads:** A: one thin pale ribbon, wavy, left to right at y 285 to 310, off the right edge (more road beyond the palace hill). B: from the hermitage (left, at y 338) flat to the foot of the pass, a short climb beside the right peak (stop 2 stands on the climb), then a flat rim-thin line at about y 349 through village and gate, then the ribbon climbs from the city to the palace gate at the far right (2044, 220). C: S-curves from the bottom-left foreground to the palace, one clearly traceable ribbon (about 14 px near, 3 px far).

## What went wrong, and what I would tell the next session

- **B's road is thin where it is flat.** In B1, B2 and B3 the flat road turns into a one-pixel pale rim on the ground line: readable as a line, not as a path a finger traces, until it climbs. Ask for "a pale ribbon 14 px thick with a darker edge" again, or a stronger sentence, in the finals.
- **B's join worked:** pieces made with `images/edits`, the previous piece's right quarter pasted into the left of the canvas, the prompt saying the left quarter is the existing edge; a linear cross-fade over 384 px. The model redrew the quarter close enough (same sky, same ground height) that no seam shows at sheet size; the road steps down about 30 raw px across the first join (872 to 905). Look at it at 1:1 before the finals. Content did not repeat. The village and gate are a different style (more architectural, flatter) than B1's cliff.
- **The stop at the pass (B, A) stands on a slope or a notch,** and the ronin is black against black peaks there (A and B). The brief's "150 px of room" is met at the hermitage, village and gate, not at the pass. The fix is in the game (a haze or glow behind him) or in a final that puts the pass road on a flat saddle.
- **C is the most painted and the busiest:** the stops shrink as asked, the palace is small and veiled, but the near stop sits at the bottom (y 365, seals clipped by the stage edge) and the pass moon sits at the top edge; the village and gate are mid-picture with scenery behind the moons, so the moons read less cleanly than in A and B. C crops the palace's top by about 15 px; at row 150 it fits but the hermitage then sits lower.
- **A is the simplest and the smallest:** the palace is a faint 60 px shape on the horizon and the four stops are not equally spaced (91, 256, 444, 592 of 874, then a long road to the palace).
- **The palette:** the model painted the road and rims a little pinker and the lamps oranger than the cast; recolouring the rim to `#f6cfba` in code was not done at this step.
- **Method.** `images/generations` / `images/edits`, gpt-image-2, medium, 1536 x 1024; the pack 38 style paragraph with the sky painted (no green ground this time: the whole picture is the background); scenery in a central 700 px band, then cropped. Joined and composed with Pillow; nothing was drawn in code but the furniture.

## Which I lean to

**B, the long scroll.** The places are large, the ground is flat where he stands, the sky above each stop is open for the moon, and the palace is only reached by travelling, which is the promise. It also keeps the game's own look (a ground line and a sky). C is the one I would hang on a wall and A the cheapest to wire; if the designer likes C's beauty more, it would need the stops re-placed higher and the seals moved beside, not under.

**The brief:** the ledger's previous total line and the brief agree at US$120; nothing else out of date found.

---

# Step 2: C's look on B's scroll

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-40b.png (allow a minute after the push): the whole scroll with the three screens framed and the stops marked; the first screen, the third and the last as the game would show them (moons 月 嵐 影 道, three 28 px seals, `ronin-ready` at 60 px); and C beside the first screen.

**Files** (`docs/art/candidates/ronin/`): `road-scroll.png` (3664 x 774, the joined scroll cut to the band; at game scale 1903 x 402, so about 2.2 screens rather than 2.5), raw pieces `road-40b-1/2/3.png` (1536 x 1024). No `road-near.png`: left out. Four generations at medium, about US$0.24 (ledger total US$94.72).

**Did C's look survive? Yes, mostly.** The raised viewpoint, the pale road winding toward and away through the land, layered ridges with mist in the valleys, and places at different heights (the hermitage large and low under its falls, the pass up among peaks with its bridge, the village down in a misty valley, the gate on a rise, the city climbing to the palace on its height at the far right) all carried over, and it is the same crimson, near-black and rose-rim look. What it lost: C's single near-large hermitage and big near road bend, because a sideways scroll keeps the near layer low; and the far stops are darker and flatter than C's (the city is dense black with small lights).

**Method.** Piece 1 by `images/generations` from step 1's style paragraph plus the C subject re-aimed at the first third; piece 2 by `images/edits` with piece 1's right 384 px on the left of the canvas; piece 3 by `images/edits` with piece 2's right 560 px (so the gate comes with it), the first try gave a road that broke between the gate and the city, the second says "ONE UNBROKEN ribbon". Joined in code with a smoothstep cross-fade (strip offsets 0, 1152, 2128; strip 3664 x 1024), then cut to rows 250 to 1024. No seam shows at 1:1. Nothing drawn in code but the furniture.

## Ground points in scroll coordinates (stage px, scroll 1903 x 402; good to about 15 px)

| Stop | x, y | Notes |
| --- | --- | --- |
| 1 月 hermitage | 170, 325 | open flat ground in front of the steps; moon over dark cliff |
| 2 嵐 pass | 560, 295 | on the road below the bridge, beside a little roadside lantern; moon sits in the notch between peaks |
| 3 影 village | 935, 347 | road in front of the village lanterns, in a misty valley; seals sit on dark ground |
| 4 道 city gate | 1185, 232 | road just below the gate arch; moon in open sky |
| not yet: city heart | about 1380, 215 | the road runs behind rooftops here |
| not yet: palace gate | about 1750, 78 | far right, last |

**Road:** from the hermitage a broad bend, back up a long S to the pass; down the far side (it dips behind a dark rise near x 640 to 700, then reappears), through the village valley, up the switchbacks to the gate, behind the city's rooftops in a long line, then up the hill in an S to the palace gate. It is one line but not a thin flat one: fine to trace except at the dip and behind the roofs.

## What went wrong

- **The scroll is 2.2 screens, not 2.5.** The model fills the canvas to the bottom, so I had to crop 774 raw rows to keep the palace's roof and the ground; a taller crop means smaller scale. A fourth piece (or less overlap) would add width; I left it for your call.
- **Stops sit low** (y 232 to 347 of 402): seals at stop 1 and 3 are near the stage's bottom. The pass and gate stops have good open sky; the hermitage moon lies over dark cliff rock (reads fine, cream on black).
- **The road hides** briefly behind a rise after the pass and behind the city roofs; the ronin's walk between stops 3 and 4 crosses open ground, 4 to the palace is hidden in part.
- The road has a short branch at the village (a second lane), harmless.
- The palette is again pinker/oranger than the cast; not recoloured.

**The brief:** nothing out of date found; the ledger total line is updated.
