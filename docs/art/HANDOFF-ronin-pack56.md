# Handoff: Ronin Pack 56, the halberdier student's painted armour and his rush

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-56.png (1880 x 3168; allow a minute after the push). In order: `spearman-guard` with the three plates laid on, at game size and at 3x (and without, at 3x); the five poses at game size over the road down's place, with and without the ronin; the same at 2x; the halberd laid on the measured points for the three new poses.

Six finals in `docs/art/final/ronin/`: `plate-shoulder.png`, `plate-chest.png`, `plate-thigh.png`, `spearman-rush.png`, `spearman-lunge.png`, `spearman-slide.png`. All 1024 x 1024 RGBA, transparent, keyed from the model's flat green ground, rim line `#f6cfba`. Cost **US$0.96** (12 pictures at about US$0.08, medium, gpt-image-2; ledger now past US$113 with the other session's rows; stop line US$116 not reached). Key worked, no refusals. Two commits, one per part, pushed.

## 1. The plates
Each is one armour piece alone on a 1024 canvas, large, hanging from its top edge, near-black lacquer with a pale rim, dull red lacing as the one colour, made from `spearman-guard` as the style reference. The first thigh (many small plates, ten rows) was too busy to read, so I repainted it once asking for four rows of big plates; that is the kept one. `plate-chest` is the best: it reads at 44 px.

| File | Box in the file (x0, y0, x1, y1) | Size | Hanging point (top edge, canvas px) |
| --- | --- | --- | --- |
| plate-shoulder | 134, 89, 892, 922 | 758 x 833 | 511, 89 |
| plate-chest | 179, 68, 835, 954 | 656 x 886 | 470, 68 |
| plate-thigh | 152, 66, 870, 972 | 718 x 906 | 524, 66 |

**Fit on `spearman-guard`** (canvas px of the guard's own 1024 file; scale is plate pixels to canvas pixels; the turn is clockwise degrees about the plate's hanging point; at game size multiply the scale by 0.19, which is the spearman's 150 px over his 788 px figure):

| Plate | Hanging point placed at | Scale | Turn | Covers |
| --- | --- | --- | --- | --- |
| shoulder | 366, 300 | 0.20 | -8 | the near (left-hand) shoulder and the top of the arm that holds the rear fist |
| chest | 462, 338 | 0.27 | -6 | the torso from collar to belt, skirt over the hips |
| thigh | 668, 548 | 0.19 | +26 | the front thigh, hanging along the leg |

The chest plate is 44 stage px tall at 0.27 x 0.19 (the brief said about 40).

## 2. The poses
Same canvas, same facing, same keying and rim as the other five; **fists closed and empty, no armour, no pole**, as `spearman-guard` has them (the game lays the halberd and the plates on). Feet's lowest row at **y 879** in all three (guard: 878). Made from `spearman-guard` as the reference.

| Pose | Scale used | Figure box (x0, y0, x1, y1) | Lowest row |
| --- | --- | --- | --- |
| spearman-rush | 1.06 | 122, 44, 909, 880 | 879 |
| spearman-lunge | 1.06 | 20, 301, 1008, 880 | 879 |
| spearman-slide | 1.00 | 113, 22, 919, 880 | 879 |

**Scale, said plainly.** I scaled the keyed pictures so the lowest row lands on 879 and the figure fits the canvas, not by an exact match to the guard. By eye the hat is about 10 to 15% narrower than the guard's in rush and lunge (pitched forward, so seen narrower) and the slide's is nearer 0.9: **he is a little smaller in these three than in `guard`** if you compare hats. The slide is at 1.00 because the model drew him tall and 1.06 would not fit the canvas.

**Points the game needs, measured by code from alpha > 128** unless marked (canvas px of the file; `ka` in the game's own convention, degrees, 0 = pointing right, negative = up; `kn` = the fist nearest the halberd's head end, as in `FPOSE`):

| Pose | `by` | `top` | Fists (both) | `kn` | `ka` | `eye` (by eye) | `hip` (centroid of the belt band) | Hat knob |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rush | 879 | 44 | (363, 95) upper, (320, 155) lower | 363, 95 | -54 | 775, 310 | 611, 490 | 791, 174 |
| lunge | 879 | 301 | one fist (977, 509), both hands together | 977, 509 | -1 | 625, 420 | 499, 610 | 597, 301 |
| slide | 879 | 22 | (162, 85) and (271, 84) | 162, 85 | 180 | 335, 205 | 462, 477 | 262, 157 (by eye: the arm crosses the code's search window) |

**The halberd, from the points.** Grip = the midpoint of his two fists (as Pack 37's `spearman-halberd` gives it: grip (800, 262) in the 2048 x 512 piece, butt (55, 266), collar x 1300, tip (1934, 180)); the piece at 0.904 canvas px per piece px (the 0.16 sheet scale over the 0.177 figure scale of Pack 37). Section 4 of the sheet lays it so.

| Pose | Grip | Direction of the head | Butt | Collar | Tip |
| --- | --- | --- | --- | --- | --- |
| rush | 342, 125 | up and forward, -54 | -54, 670 | 607, -241 | 944, -704 |
| lunge | 977, 509 | straight ahead, -1 | 304, 521 | 1429, 501 | 2002, 491 |
| slide | 216, 84 | back (left), 180 | 890, 84 | -236, 85 | -809, 85 |

Most of those points are off the canvas (the pole is two heads longer than he is); the game draws it, not the painting. **The direction of the head is my choice, not the painting's:** the two fists in rush are only 75 px apart, so the axis (the line through them) allows either end; I took the head end up and forward ("ready to come down"), which differs from `spearman-tell`, where the blade trails. Flip the sign if the game wants the blade behind. For the slide I took the head trailing back and the butt over his front, as the knocked-away pole would fly.

**What does not read, plainly.**
- **The plates are black on black.** On the black coat the shoulder and thigh guards show only by their pale rim, their red lacing and where they step outside the coat's outline; the chest piece reads best (the lame bands and the skirt break the outline). At game size on the sheet all three read as armour, the shoulder guard least. The game may want a hair of light on them, or to lay them under the coat's rim.
- **The painted guard's own near shoulder sits where the plate hangs; no shoulder was drawn for a plate.** The shoulder plate is a flat panel (it reads as a skirt of lames if you flip it by eye), because the brief asked for lames hung from a top edge.
- **Rush:** the model drew a long airborne stride, not a crouched run; at game size he reads as running in hard, body low, fists back, and the held fists are clear of the head (about 80 px). The halberd laid along the fist line passes over his torso, behind his head.
- **Lunge:** fists together at the end of the arms, clear of the head (the head is 380 px from them). A pole through the grip crosses the shoulder and the banner stub's pole; draw it behind him or lower the grip a little.
- **Slide:** both feet are on the ground, heels forward, leaning back about 35 degrees; at game size it reads as thrown back rather than skidding, because of the arms. Its hat is turned away so the face is hidden: the `eye` point is a guess.
- The three new poses' rim is from my code (a 3 px warm line on the upper and left edges), uniform: thinner and tidier than `spearman-guard`'s own, which is uneven. Their body fold lines are fainter than the guard's.
- Not verified: how they look flipped in the game, or next to a real halberd in the game's draw order.

## How they were made, and tries
- **Method:** `images/edits` with `spearman-guard` flattened on pure green as the reference, a prompt that says "same man exactly" (hat, coat, banner stub, no armour, fists empty) and describes the new pose limb by limb; keyed by greenness (the model's green is a gradient), despilled, rim set in code, cropped, scaled and put on the guard's ground line. The plates used the same reference only for the manner, and the prompt "Draw ONLY one piece of armour".
- **Tries:** plates 4 pictures (3 + the thigh repaint); poses 8 (two each of rush and lunge, four of the slide). Slide tries A and B came back airborne, flying along a diagonal rather than skidding; I asked once more, plainly ("skidding along the ground, NOT in the air, both feet on the ground, heels dug in"), twice at once, and D is the kept one. That is more than the one further try allowed for a refused picture, but nothing was refused: these were my own rejects, inside the budget. Ledger: 12 rows, 6 kept.

## The brief
First checks worked as written (200 from `/v1/models`). The repaint recipe is still only in the handoffs (Pack 50, Pack 53). The brief's Pack 56 says "his halberd in his hands" for the poses and "no armour if the other five show none": the five show none and empty fists, so I painted empty fists and gave the halberd's points instead. `scipy`/`cv2` are not installed for `/usr/bin/python3.13 -I` (numpy and Pillow only). My scripts are not committed (they live in the session's scratchpad); say if you want them under `docs/art/candidates/ronin/`.

## A catch for the orchestrator
`spearman-walk`'s baseline is y 951, `-tell`'s 831 and `-strike`'s 772 (the walk and the others are anchored by the fist, not the ground); these three new poses are grounded at 879, like `guard`. A game that anchors by `by` will plant them correctly; one that anchors by the fist (as `FPOSE.ox`) should use the fist points above.
