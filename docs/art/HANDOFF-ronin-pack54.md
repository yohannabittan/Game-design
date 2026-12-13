# Handoff: Ronin Pack 54, the places painted upward for the dawn

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-54.png (allow a minute after the push). Per place: the dawn's framing at game size (874 x 402) over the game's sky and moon (my copy of `drawWorld`'s gradient, moon 300 px at (437, 172)), the place slid down 92 stage px with the new top above it and `ronin-ready` at the foot; beside it the same with today's streaks (the top row of each layer repeated upward); under them the seam at 4x, three crops where the biggest shapes cross it (new piece above the middle line, existing layer below it).

Six files in `docs/art/final/ronin/`, all **1536 x 300 RGBA**, drawn at the scale of the layers (0.569 to the stage, so 300 rows are 170.7 stage px; the dawn needs 162 rows, so 138 rows are spare for taller screens). Each sits exactly on top of its canvas: **its last row is the row above the canvas's row 0**, same x, no offset. The existing layers are untouched (the commit adds six files and changes none of them).

| File | Continues (draw at the depth of) |
| --- | --- |
| `hermitage-top.png` | `hermitage-back.png` (the cliff, the falls; `hermitage-home` and `-ground` do not touch the top) |
| `forest-top-back.png` | `forest-back.png` (the pale far trunks) |
| `forest-top-mid.png` | `forest-mid.png` (the edge trunks, boughs, bamboo) |
| `pass-top.png` | `pass-mid.png` (the two flanks; `pass-back` is empty at the top) |
| `road-top.png` | `road-mid.png` (the pine and the rock shoulder; `road-back` is empty at the top) |
| `gate-top.png` | `gate-mid.png` (the left wall and the gatehouse's upper roof; `gate-back` is empty at the top) |

Total cost about US$0.81 for nine image tries (ledger US$111.48 of 120; stop line US$113 not reached); `forest-top-back` was made in code and cost nothing.

## How they were made
- Each place's top rows (the layer composited on green) went to `images/edits` (gpt-image-2, medium, 1536 x 1024) as the lower part of a taller canvas with flat green above, with the instruction to paint only what is above and to carry every cut shape upward at the same x, width, fill and rim. The pieces use the 300 rows next to the join; the model's top rows were dropped.
- **How much of the layer to show mattered more than anything else.** With the layer's top 524 to 694 rows shown (pass, road, hermitage) the model reproduced them to 96 to 99.6% (IoU of the dark mask); the forest and the gate were repainted loosely at that size (92%, 78%) and the gate's join was far out. Showing only their top 300 rows (the canvas's seam at row 724) gave 98% and 88%, and the model still carried the shapes up. Showing only 140 rows (gate, try 3) reproduced the strip exactly but painted nothing above it.
- In code: green keyed and despilled; the brown lines recoloured to the rim `#f6cfba` (the pass instead recoloured to its snow blue, which the model had painted pink); the model's picture registered to the layer by measured scale, shift and a local flow (blocks of 48 px along the 56 rows under the join, up to 30 px sideways and 40 px up or down) which is applied to the new rows and fades out over 110 rows; the last four rows cross-fade into the layer's row 0, so the piece's bottom row **is** the layer's row 0 and the join row has no step. The hermitage used a different fit (each silhouette edge tracked upward and held to the layer's edge direction for 12 rows, then eased out over 70), because the flow let the cliff's straight left edge bend 11 px within 8 rows.
- `forest-top-back` is code: the layer's own top 300 rows mirrored about the join (so the join is exact in shape and tone) and faded to nothing over 100 rows, continuing the layer's own fade (mean alpha 11 at its row 0, 22 at row 100). Pale trunks have no top to end at; they thin out into the sky.

## Measured by code (alpha > 128 edges of every opaque run, in canvas px; "natural" is the same measure between the layer's own row 0 and its rows 4, 8, 16, so a join is as good as the layer itself when it is at or under that)
| | Join row: colour (max channel over columns opaque on both sides) | Edge displacement vs layer row 0, piece rows 4, 8, 16 up | Natural, layer rows 4, 8, 16 | Columns whose opacity flips 5 rows up | Natural, layer row 5 |
| --- | --- | --- | --- | --- | --- |
| hermitage | 0 | 0, 1, 1 | 1, 1, 1 | 0 | 1 |
| forest mid | 0 | 15, **43**, 16 | 16, 16, 35 | 111 | 110 |
| forest back | 0 (alpha step 1) | not measurable (faint, no edges); alpha step at the join 1, natural row 0 to 1: 3 | | | |
| pass | 0 | 5, 5, 5 | 2, 7, 12 | 7 | 4 |
| road | 1 | **36**, 9, 109 | 20, 20, 106 | 22 | 62 |
| gate | 1 | 7, 9, 13 | 7, 14, 23 | 4 | 6 |

By construction the bottom row equals the layer's row 0, so the join row itself shows zero; the figures above are what is left once the cross-fade has ended. **Before the fit** (the model's own continuation compared with the layer's row 0 at the join): worst edge 0 px hermitage, 18 forest, 5 pass, 35 road, 6 gate; mean colour difference 7 to 22 of 255 in every place (worst single pixel about 160 to 245, always a thin pale rim line a pixel off). Over the whole six-row zone the worst remaining mismatches are: forest mid, one 43 px displacement of a thin bamboo or leaf edge 8 rows up; road, 36 px at 4 rows up (see below).

## Where things end and where they run off the top (piece row 0 is 170 stage px above the canvas)
- **hermitage:** nothing runs off. The cliff rises about 275 canvas rows past the join and ends in two rounded summits (highest at piece rows 25 and 48, x about 1408 to 1536 and 1280 to 1407), the falls coming over the lip between them. The model also painted a small pine on the summit, cut by the top of the piece; I erased it in code (the rock under it is whole).
- **forest mid:** the big cedar trunks and the bamboo **run off the top** (16 runs touch row 0: the left trunk x 0 to 107 and the bamboo and boughs to x about 530, the right ones from x about 1150 to 1536). Leaf plumes and cedar boughs end inside the piece. The middle (x 530 to 1100) is empty. If a screen shows more than 170 stage px above the canvas the trunks would streak, as today; they are thin and dark, so I judged it fine.
- **forest back:** the pale trunks fade out by piece row 0 (nothing at row 0).
- **pass:** two flanks, rock rising to **jagged peaks that touch the top at x 35 to 46 and x 1500 to 1511** (two narrow spires, 12 px wide).
- **road:** the pine's crown and the rock shoulder at the left edge rise to the top at x 49 to 133 (the trunk and the topmost pad touch row 0); the pine's crown with a flat top and a bough ends at piece row 168. The right side is empty, as in the layer.
- **gate:** the left wall carries straight up and **runs off the top** (x 0 to 164; I did not get a coping, so it has no top within 300 rows); the gatehouse's second and third roofs rise at the right and **run off the top** from x 1096.

## What did not come out, and what I would tell the next session
- **Road: the layer's own top rows.** `road-mid`'s rows 0 to 3 hold thin slivers of foliage and rim (the crop cut the pine's pads: alpha 75, 108, 218 across the first three rows at x 215, and the same at x 235 to 245). Above them the model painted sky where those slivers imply foliage, so at 4x a faint horizontal smear of pale blocks sits across the join under the pine's second pad, about 3 canvas rows high. At game size it is a 2 px grey line. I did not repaint it (the layer is not to change). If it shows in the game, trim `road-mid`'s top 4 rows or ask for the pad to be painted over the slivers.
- **Forest mid:** the join is as good as the layer's own row-to-row change in tone and in opacity (111 flipped columns against 110 natural: it is all thin bamboo), but one thin bamboo or leaf edge sits 43 px off 8 rows up; at 4x it reads as the stalk and a leaf plume continuing.
- **Hermitage:** the pine on the summit was dropped (it was clipped by the piece's top).
- **Gate:** the wall has no coping and runs off the top. A small grey nub (about 6 x 4 px) sits at the left tip of the lower eave at the join, a ghost of the lower eave where the model's roof did not quite meet the layer's. The mid tier added above the join (a small eave, a timber gallery, a second roof) is the model's own and reads as a pagoda gatehouse; it was never painted before.
- Green/lime and pink fringe pixels remain here and there inside the road pine's foliage holes (a pixel or two, at 1x invisible).
- **Brief:** nothing wrong. Not verified in the game: the pieces are composed only on the sheet (the sky is my copy of `drawWorld`'s gradient, the layers at 0.569). A builder should draw each piece at (0, canvas top - 300 canvas rows) in the same transform as its layer and at the layer's depth (forest: back then mid).
- Tries: hermitage 1 try; forest 3 (try 1 moved the whole picture, try 2 with a mask ignored the mask, try 3 with only 300 rows shown kept); pass 1; road 2 (try 2 repainted the lower part, 72%); gate 3 (try 1 repainted the gatehouse, try 3 painted nothing above a 140-row strip). The ledger has all nine.
