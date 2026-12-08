# Handoff: Ronin Pack 42, the crest, the road down, two marks

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-42.png (allow a minute after the push). Crest beside `past-insignia`; the road at game size (874 x 402) over the game's sky and moon with `ronin-ready`, `ninja-run-1`, `ninja-tell` (arriving, and standing in front of the masses and crouching on the dropping points), then at 2x; the six marks large and each at 20 px beside `seal-sword` at 28 px (and at 36 px).

Cost about US$0.84 (ledger US$98.11 of 120; the pack's stop line US$104 was never near). Part 1 and 2 are final files; part 3 stops at the sheet.

## 1. `docs/art/final/ronin/past-crest.png` (1536 x 1024, opaque)
`images/edits`, high, `flashback-1.png` as the style reference; first try kept. A katana standing point-down in the ground, grip and wrapped hilt at the top (cropped by the frame), a large oval guard with **the crest on it: a ring with one level stroke across it**, as on `past-insignia`; grass, a little mist at the foot; no figure, no writing. The guard is an oval seen slightly from the side, so the ring is a little squat; it reads at a glance. Paper gained to `#f0e7d3`, 0.6 px blur, 96-colour palette (0.97 MB), as Pack 38's panels. The blade looks short and thick, more scabbard than blade (it stands in its scabbard); I did not repaint.

## 2. The road: `road-back.png`, `road-mid.png`, `road-ground.png` (1536 x 707 RGBA, identical canvas)
Same method, canvas, crop and cut as Pack 41 (back, mid, ground, then fighters; scale 0.569 to the stage, no offset; mid = rows above 524, ground = row 524 down). Near scenery painted whole on green (high), keyed, lines recoloured to the rim `#f6cfba`; the far valley a separate medium painting on green, raised 280 px, turned translucent in code (55%, the lit windows 95%). `road-scroll.png` untouched.

**Measured by code from the layers' alpha (alpha > 128), stage px (x 0 to 874, y 0 to 402):**
- **Ground line: stage y 299.9** (ground layer's first row 527 on 95% of columns; the top edge varies 298.2 to 300.4, rows 524 to 528). Level across the whole width, in from both edges.
- **Climbing edge:** below the line the dry-stone retaining wall is solid in 100% of columns down to the bottom: 102 stage px of wall, fitted blocks with grass in the joints, climbable along the whole width.
- **Clear span** (no opaque pixel in the band): between knee and head (stage y 150 to 270) **x 146 to 740**; above head height (y 0 to 150) **x 285 to 735**. Dark mass at the left: rock shoulder to x 99 to 145 at body height, widening up to the pine foliage to x 284 at y 90 to 120. Right: the guard-post's posts x 785 to 813 and 819 to 873 and its eave from x 741 (y 150 to 270 band: 741 to 769 is the eave's lower edge); the right mass starts at x 736 above y 90. So the middle ~68% is open at body height, 57% above head height.
- **Things on the road in the clear span (heights under 30 stage px):** low wayside stones at x about 259 to 289, 400 to 470, 586 to 624; the right-edge row of three stones and the posts x 738 to 873, up to about 40 px tall.
- **Dropping points:** **left:** the pine's long lower bough, a thick limb coming out of the rock, tip at about **stage (284, 108)**, its upper surface y 67 to 108 from x 189 to 284 (a pad of foliage on the limb, not a flat plank: a man crouches on the foliage at about y 100 to 108); **right:** the guard-post roof's lower eave, upper surface about **y 98 to 83 across x 736 to 781**, the upturned corner at about **(737, 83)**; the roof slopes up to the right, so a man crouches at its lower left end (x about 745 to 775, y about 95).
- **Back:** visible from stage y 177 (city keep) down; far hills about y 196, the walled city and its keep 176 to 230, the village roofs about y 240 to 300, lit windows (about eight, amber) between y 255 and 295; the base is hidden behind the ground. Rows above stage y 177 are empty (no sky painted). Coverage 88% at y 200 to 230, 100% below.

## Where a fighter would be hard to see
- **In front of the left rock shoulder** (x left of about 145 at body height, to 100 at the foot): black on black; the sheet's ninja at x 40 vanishes completely.
- **In front of the guard-post's posts and the three stones** (x about 740 to 873): near-black on near-black; the standing ninja there reads only by his raised arm against the stones' rim lines. A man on the roof's lower eave is black against the red sky, but against the roof's tiles behind him he is lost.
- **On the pine bough** a man is seen against the sky above the foliage but vanishes against the foliage and trunk below him.
- **The face under the ground line** is near-black, so a man climbing shows only once his head is above the line.
- **The far valley** lightens the sky behind the fighters from stage y 177 down: it helps, but its pale mist covers the lower part of the moon (the moon is faint there). If that bothers, draw the moon after `road-back`.
- Everywhere else, in the clear middle, fighters read well.

## 3. Two marks (candidates, the designer picks)
`docs/art/candidates/ronin/mark-untouched-{A,B,C}.png`, `mark-bloodless-{A,B,C}.png`, 512 x 512 RGBA, pale ivory ink `#efe6d2` cut from green, one brushed motif each, no ring or wheel, no writing; in `candidates.json` as `pack42`. **A of each is the painted version of the stopgap in `frames-v19/marks.jpg`:** untouched A one level stroke running dry at its tail; bloodless A a sheathed sword, tip up and to the right, bound with a red cord (`#c8242b`, the one red) whose knot hangs. B: untouched, a crane's feather; bloodless, a closed fan. C: untouched, a still drop (teardrop, no ripple); bloodless, a white plum blossom on a twig.
At 20 px beside the 28 px seal: **A untouched** is a thin dash (reads, but as a line; at 36 px it is a clear brush stroke); the **feather** and **drop** read clearly; **bloodless A**'s red cord shows as a small red nick on a diagonal pale line; the **fan** reads as a pale wedge (less clearly a fan); the **blossom** at 20 px is a speckled pale dot. Best at 20 px: drop and feather, and for bloodless the sword (it is the one the designer has played with). Note A untouched's drop-in is wide (about 8:2); the files are cropped square to the motif, so the stroke is small in its square: scale it by width, not height.

## What went wrong and what I would tell the next session
- The model gave **small edge masses (about 14 to 17%)** on the first medium try here because the brief asked for the outer 8% in one sentence per side; the medium was already close and the high repeat matched it. The left bough came as a bonsai-like pine with a foliage pad, not a plank (the medium test had a flat plank limb; I chose the high for line quality: swap by asking for "a bare thick horizontal limb, no needles on top" if the designer wants a flat step).
- The orange-brown line colour came out again; the same code recolour fixed it.
- Brief: the three layers register to each other by the ground line only (the back is a separate painting), as in Pack 41. Nothing was refused.
- Not verified: the game itself; the layers are composed only on the sheet with my copy of `drawWorld`'s sky and the moon at 300 px.
