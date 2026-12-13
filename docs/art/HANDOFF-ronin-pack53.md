# Handoff: Ronin Pack 53, the heavy and the armoured samurai with their sword hands held clear

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-53.png (1600 x 3180; allow a minute after the push). Per pose: before, after with each fist ringed (red = fist, yellow = fist + 20 px), and a crop of the hands at 1.4x with the whole figure as a 64 px thumb. (The sheet's title line says "3x game size" for the crops: that is wrong, they are 1.4x of the 1024 canvas.)

Six finals, repainted under their existing names in `docs/art/final/ronin/`: `heavy-guard`, `heavy-walk`, `heavy-tell`, `armoured-guard`, `armoured-walk`, `armoured-tell`. Same 1024 x 1024 canvas, same feet, same facing, same near-black manner. **Not touched:** `*-strike`, `*-reel`, `heavy-nodachi`, `armoured-katana`. The strike poses still hold the rear fist against the chest (heavy-strike, armoured-strike): not asked for, so not repainted; say if you want them.

Cost about US$1.44 (18 pictures at about US$0.08, medium; ledger US$110.58 of 120, stop line US$111.50 not reached). Key worked, no refusals.

## What changed
Fists that were pressed against the chest, belly or head are now held out in front. Guards and walks: both arms forward at belly-to-chest height, one fist a little ahead of the other, green showing under and between them. Armoured tell: both fists out front, one at shoulder height, one at belly height (the raised fist beside the helmet is gone). Heavy tell: the raised fist beside the hood is now held up and out to the **left, behind him**, level with the hood top, with open ground between the fist and the head. Hood, hair, armour, coat, legs and feet are the old ones.

## Measured by code (canvas px of the 1024 x 1024 file; alpha > 128)
Fist centres and radii are my reading of each fist, checked on the sheet's rings; the numbers around them come from the alpha. `clear` = share of a ring around the fist that is empty, at fist radius + 20 px and + 40 px; `arc` = the longest unbroken empty stretch of the r+20 ring; `head gap` = nearest hood or helmet pixel to the fist's edge (px and share of the figure's height).

| Pose | Fist | Centre x, y | Radius | clear r+20 | arc | clear r+40 | head gap |
| --- | --- | --- | --- | --- | --- | --- | --- |
| heavy-guard | 1 | 843, 332 | 35 | 79% | 282° | 86% | 169.0 (17.5%) |
| heavy-guard | 2 | 692, 373 | 35 | 52% | 168° | 52% | 130.1 (13.5%) |
| heavy-walk | 1 | 903, 312 | 36 | 84% | 301° | 88% | 233.5 (24.9%) |
| heavy-walk | 2 | 768, 378 | 38 | 59% | 194° | 56% | 165.9 (17.7%) |
| heavy-tell | 1 | 260, 157 | 40 | 80% | 287° | 86% | 86.3 (9.4%) |
| armoured-guard | 1 | 892, 387 | 32 | 81% | 287° | 89% | 263.3 (32.5%) |
| armoured-guard | 2 | 798, 445 | 34 | 48% | 172° | 49% | 225.6 (27.9%) |
| armoured-walk | 1 | 855, 370 | 30 | 86% | 308° | 88% | 250.1 (30.3%) |
| armoured-walk | 2 | 750, 381 | 28 | 46% | 134° | 68% | 173.5 (21.0%) |
| armoured-tell | 1 | 815, 293 | 33 | 84% | 303° | 89% | 197.7 (24.1%) |
| armoured-tell | 2 | 810, 398 | 32 | 86% | 309° | 75% | 244.0 (29.7%) |

**How to read it.** A fist alone with its forearm shows about 80% clear and an arc of about 290° (the forearm blocks the rest). The lower numbers are the **rear fists** (heavy-guard 2, heavy-walk 2, armoured-guard 2, armoured-walk 2): their ring also meets the other forearm lying 60 to 90 px above, and their own forearm; the empty arc faces down and forward. Neither forearm joins the chest in front of the fist, but a thumb on a rear fist will touch the other arm's forearm 30 to 60 px above it. Every fist is at least 86 px (9% of the figure's height) from the head. **Heavy tell:** nearest non-arm pixels are the hair spikes and the shoulder pad to its right, about 30 to 40 px from the fist edge (the head itself is 86 px away); a thumb 40 px wide on that fist can touch the hair.

## Registration to the old pose (canvas px)
Each picture was keyed (green out, despilled), then scaled and shifted in code to put the legs and feet on the old pose's. Lower 40% of the figure, old against new:

| Pose | old bbox x0 y0 x1 y1 | new bbox | lowest row old / new | lower-40% IoU |
| --- | --- | --- | --- | --- |
| heavy-guard | [91, 30, 728, 994] | [91, 30, 875, 994] | 994 / 994 | 0.995 |
| heavy-walk | [131, 34, 765, 973] | [131, 34, 942, 972] | 973 / 972 | 0.992 |
| heavy-tell | [163, 26, 882, 969] | [163, 55, 881, 969] | 969 / 969 | 0.992 |
| armoured-guard | [177, 101, 855, 911] | [180, 101, 920, 911] | 911 / 911 | 0.98 |
| armoured-walk | [194, 77, 756, 903] | [194, 77, 890, 903] | 903 / 903 | 0.994 |
| armoured-tell | [208, 77, 844, 899] | [209, 77, 850, 899] | 899 / 899 | 0.995 |

All six keep the old bottom row to within 1 px and the same feet (left and right foot x within 1 px). Scales used: 1.00 for five, 1.00 for heavy-tell (its first tries needed 1.03 to 1.19 and had the fist cut by the top edge: see below). The new bounding boxes are wider than the old on the right, as the fists now reach out: heavy-guard x1 728 to 875, heavy-walk 765 to 942, armoured-guard 855 to 920, armoured-walk 756 to 890, armoured-tell 844 to 850 (+6; the fists are the old fist's height). **A builder placing the sword hand:** use the fist centres above; the hand that holds the sword is the front fist in each pose (the one with the larger x), unless the design says the rear one. The heavy tell's is the single raised fist at (260, 157).

## Tries and what went wrong
- Every pose first came back with the front fist out but the **near (rear) fist still hidden against the body** in the armoured poses, and against the coat in the heavy guard and walk. Those were repainted with "both fists far in front, no fist pressed against belly, hip, coat or chest": one further try each, all clear after it.
- **heavy-tell took six extra tries**, more than the two allowed, which I should say plainly: two had a narrower stance than the old pose (feet would not match), and three more had the raised fist cut by the top edge once matched to the old feet (the model draws the figure a little larger when the arm goes up). The sixth and seventh asked for the fist "level with the top of his hood, 70 px below the top edge" and matched the feet at 0.99 IoU with the fist's top at row 55 (old pose top: 26). Kept: the seventh.
- Every picture in the ledger is counted (18 rows; 6 kept, 12 discarded).

## Not verified, and a catch for the orchestrator
- The fist positions are my reading, not a detector: they are within about 5 px of the rings on the sheet. `pack53-measure.py`, `pack53-fists.json` and `pack53-measures.json` in `docs/art/candidates/ronin/` redo the numbers.
- The 3 armoured finals and heavy-guard keep the old pose's rim line weights; armoured-guard's rim is thicker and paler than armoured-walk and armoured-tell (it always was). Not changed.
- **For the sword:** `heavy-nodachi` (2048 x 512) and `armoured-katana` (1536 x 512) still have the old grip positions in the wiring; with the fists now 130 to 250 px forward of the chest, the sword's hand point has to move with them.

## The brief
Header still says gpt-image-1.5; the model is gpt-image-2. First checks worked as written (200 from /v1/models). The brief has no repaint-from-pose recipe: it lives in the Pack 50 handoff (reference on green, "repaint this exact figure ... exactly one change", key, register in code). Worth a line in the brief.
