# Handoff: Ronin Pack 37, step 1 (guard-pose designs for the other five fighters)

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-37.png (the ten options large on a dark ground with the code weapon as a pale line in the weapon fist, circled green; then the line-up at game size on the red sky and moon, ronin at 150 px, the painted ninja, then the five: option A, option B; then both again at 2x)

Files in `docs/art/candidates/ronin/` (in `candidates.json` as `pack37`): `{swordsman,spearman,brute,armoured,heavy}-guard-{A,B}.png`, 1024 x 1024, transparent, facing right, closed empty fists, no weapon. Step 2 (more poses, weapons) is not started; waiting for the designer's picks.

## What each option is
| | A | B |
| --- | --- | --- |
| swordsman | upright lean lunge, spiky wild topknot, bare chest, sash tail | low crouch, long ponytail, wide short sleeves, shin wraps, sash tail |
| spearman | wide flat saucer hat, quilted coat, thin pole stub behind | wide umbrella hat with knob, puffy jacket, square flag stub behind |
| brute | round-bellied, topknot, rope belt hanging | sunk head, fur collar, no neck, plank belt, ragged trousers |
| armoured | rounded helmet with a fan crest and wide neck guard, layered shoulders, no horns | tall spike crest, round neck guard, tall banner bundle at his back |
| heavy | two big horns, long open coat, huge shoulders | hooded, long wild mane, long ragged coat (mirrored in code: the model drew him facing left) |

Checked at game size beside the ronin and ninja: all read as grown men at their heights; the outlines differ from each other (the first heavy-A/armoured-A pair shared a horned helmet, so armoured A was redone with a fan crest; the first spearman A hat was too close to the ronin's kasa, so it is now a flatter saucer). Spearman A's hat is still the nearest to the ronin's; B's knobbed umbrella is the clearer. Armoured B and heavy B have the least readable fists at game size (they are low at the hip, small); armoured A's fists are the clearest of the low guards.

## Pixel points (estimated by eye on the 1024 image, good to about 20 px; measure again)
Weapon fist = the front or near fist where the code weapon goes (the green circle on the sheet).

| File | Weapon fist | Feet baseline y | Figure box (x0-x1, y0-y1) |
| --- | --- | --- | --- |
| swordsman-guard-A | 596, 337 | 960 | 180-875, 22-960 |
| swordsman-guard-B | 708, 506 | 901 | 131-880, 107-901 |
| spearman-guard-A | 813, 313 | 925 | 129-862, 96-925 |
| spearman-guard-B | 880, 346 | 882 | 127-905, 91-882 |
| brute-guard-A | 346, 105 | 944 | 194-856, 52-944 |
| brute-guard-B | 331, 114 | 944 | 193-855, 83-944 |
| armoured-guard-A | 736, 504 | 912 | 177-856, 100-912 |
| armoured-guard-B | 648, 473 | 963 | 226-747, 40-963 |
| heavy-guard-A | 753, 476 | 987 | 199-742, 32-987 |
| heavy-guard-B | 753, 416 | 995 | 87-729, 36-995 |

Scale used on the sheet: the figure box height (top to soles) set to 0.93 x the pack's height for the swordsman and spearman (they are lunging, so they are shorter than standing), 0.95 for brute and armoured, 1.0 for heavy: swordsman 145 px, spearman 150, brute 175, armoured 155, heavy 170 (ronin 150, ninja at 0.155). The brute's top is his raised fist, about level with his head. The builder should pick scales from the game's own heights.

## How they were made
Same method as Pack 36 step 3: the model paints on a flat green ground (it came back as a gradient, so the key is "greenness", not an exact colour); in code: key out the green, drop specks, keep only pixels near the dark body (a pale glow the model drew round spearman B was cut), fill holes, turn bright interior pixels (eye glints) back to near-black, recolour the model's pale edge pixels to `#f6cfba`, then **strengthen the rim in code** (a 3 px warm line on the upper edges), because the model's own rim was too faint to see at game size. This is more code than the ronin finals; the edge is a little busier on plated figures. Style references: `ronin-ready` and `ninja-tell`. The game's pose crops (`hands.png`) were not used as references: they are close crops without legs, so the poses come from text.

Where it went wrong: the first armoured/spearman/brute-B tries were too like their neighbours; one armoured try drew a hilt stub in the fists (the "no hilt, no handle" line fixed it). Heavy B came out facing left and was mirrored.

## Cost and the brief
14 medium images at about US$0.04 = **US$0.56** (10 kept, 4 discarded), below the brief's US$1.30 to 2 because nothing needed high quality. Ledger total **US$76.54 of the US$120 budget**.

**The brief:** nothing wrong. A tip for the step 2 text: "plain closed fists, no hilt, no handle, nothing sticking out" is needed in the prompt, or a sword-hold pose gets a stub drawn in the fists.

# Step 2, session Y: the armoured samurai and the heavy

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-37y.png (each fighter's five poses large with his weapon pasted in the fist, the weapon fist circled green; then each fighter's five poses at game size on the red sky and moon, the ronin at 150 px on the left)

Written into `docs/art/final/ronin/`: `armoured-{walk,tell,strike,reel}.png`, `heavy-{walk,tell,strike,reel}.png` (1024 x 1024, transparent, facing right) and `armoured-katana.png` (1536 x 512), `heavy-nodachi.png` (2048 x 512). The guards (`armoured-guard.png`, `heavy-guard.png`) are untouched: both already hold their fists low (belt height), so nothing was repainted. Not touched: session X's files.

**Scale:** one scale per man, the guard's: armoured 0.181 (figure box 812 px tall in the guard = 147 px in game, the sheet's 0.95 x 155), heavy 0.177 (959 px = 170 px). Use the same scale for all five poses of a man; the poses' own boxes differ (a lunge is shorter than a stand).

## Pixel points (by eye on the 1024 image, good to about 20 px; measure again)
Weapon fist = the front fist where the weapon goes (heavy: the two fists together). Angle: clockwise from pointing right, as pasted on the sheet (a suggestion, tune in game).

| File | Weapon fist | Weapon angle | Planted foot / feet baseline | Figure box (x0-x1, y0-y1) |
| --- | --- | --- | --- | --- |
| armoured-guard (existing) | 736, 504 | +25 | y 912 | 177-856, 100-912 |
| armoured-walk | 755, 440 | +25 | y 903 (both soles, about level) | 194-756, 77-903 |
| armoured-tell | 696, 195 | -65 (up and forward) | y 899 (both soles) | 208-844, 77-899 |
| armoured-strike | 911, 455 | +35 | y 850 (front foot; rear toe about 850) | 65-949, 114-850 |
| armoured-reel | 819, 164 (hand open, empty: no weapon) | none | y 931 (planted foot; the other is in the air at about 800) | 116-874, 91-931 |
| heavy-guard (existing) | 690, 410 | +30 | y 995 | 87-729, 36-995 |
| heavy-walk | 717, 397 | +30 | y 973 | 117-765, 34-973 |
| heavy-tell | 371, 97 (both fists together, behind the head) | -100 (up, a little back) | y 969 | 149-882, 26-969 |
| heavy-strike | 832, 333 | +45 | y 922 | 48-863, 14-922 |
| heavy-reel | 768, 115 (hand open, empty) | none | y 943 (planted foot; the other in the air) | 38-915, 74-943 |

**Weapons** (grip centre, collar or guard, tip; in each piece's own pixels). The grip centre is the point that goes on the fist.
| Piece | Size | Grip centre | Guard / collar | Tip |
| --- | --- | --- | --- | --- |
| armoured-katana | 1536 x 512 | 190, 253 | tsuba at x 334 | 1501, 204 |
| heavy-nodachi | 2048 x 512 | 190, 257 (grip runs x 8 to about 380) | tsuba at x 410 | 2038, 188 |
On the sheet the katana is drawn at 0.47 of the figure scale (about 690 px of the 1024 figure, 125 px in game) and the nodachi at 0.52 (1.5 x the katana's length); choose in game. The heavy's two-handed grip is long enough for both fists.

## Checks at game size (red sky, beside the ronin)
- Same man, same scale in all five: yes. Fists closed and empty in every pose **except `-reel`, where the weapon hand is flung open and empty, as the brief asks** (the other fist stays closed).
- Each pose differs clearly from the guard and from the others (tell: arm up; strike: arm out and down, body forward; reel: tipped back, a foot in the air).
- **Armour:** the armoured samurai's helmet and crest, shoulder plates, chest plate and skirt plates read in every pose, but **the new poses' rim is thinner than the guard's**: the guard's plate edges glow, the walk and tell read as plated mainly by their fold lines and the upper-edge rim. If the plates must pop more, a stronger rim in code is a quick fix.
- **The heavy's mask and pauldrons do not read** in any pose, the guard included (he is a hooded, maned, long-coated silhouette: B's design). The mane, the hood and the ragged coat are his outline. His eye is not visible at game size.
- Flip test, guard against walk, at game size: both read as two steps. The weapon fist moves up by about 60 px (1024 scale: armoured 504 to 440; heavy 410 to 397, barely) in the armoured's walk, which is more than "hardly": at 147 px that is about 9 px. If it matters, anchor the walk by the fist.

## How they were made, and what went wrong
Same method as Pack 36: `images/edits` with the picked guard as the reference on a pure-green ground, high quality, keyed in code (flood the green from the border, keep the largest parts, pale pixels to `#f6cfba`, **model's interior pale lines kept as a warm line at about 75% so the plates read**, a 3 px rim on the upper edges added in code). The poses came right first time (eight images, none discarded): the limb-by-limb text worked, plus "plain closed fists, no hilt, no handle". The first armoured-walk lost its plate layers and the shoulder flare; adding "each plate edge catching the moonlight with a thin pale rim, shoulder plates flaring out in stacked layers" fixed it for the other three (the walk is the thinnest). 
**Weapons went wrong more:** on 1536 x 1024 the model put the sword off the left edge (grip clipped) when asked for a 1300 px sword: ask for "about 1150 px long, a wide green margin on every side". The armoured katana then twice came with a white halo round the blade that the green key can't remove; the fourth try ("the green reaching right up to the edge of the blade, no halo") was clean. The nodachi's second try was kept and scaled 1.38 into 2048 x 512 (the model cannot make a 2048 wide image). Steel is recoloured to `#fdf0e1` by brightness, hole-closed at the tip.

## Cost and the brief
8 poses at high (about US$0.18 each with the reference) = US$1.44 and 6 weapon pictures at medium (US$0.08, 2 kept, 4 discarded) = US$0.48: **US$1.92 for this session**, below the brief's US$3 to 4. Ledger total recomputed from the rows: **US$78.77 of the US$120 budget** (session X adds its own; recompute when merging).
**The brief:** the `-walk` text says "the other foot forward": a silhouette cannot show which foot, so a mid-stride (rear leg passing, narrower stance) was painted instead, as in Pack 36 step 4. The heavy's guard has no visible mask or pauldrons, so "his armour must stay readable" cannot hold for him; a redesign of the guard (not these poses) would be needed.

# Step 2X: the swordsman, the spearman and the brute (poses and weapons)

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-37x.png (top: each fighter's five poses large with his weapon pasted in the fist; below: the same at game size on the red sky and moon beside the ronin at 150 px, shown at 2x)

Written into `docs/art/final/ronin/`: `{swordsman,spearman,brute}-{walk,tell,strike,reel}.png` (1024 x 1024, transparent, facing right, high quality, made from each `-guard.png`) and `swordsman-katana.png`, `brute-club.png` (1536 x 512), `spearman-halberd.png` (2048 x 512). Method as Pack 36: pure-green ground, keyed in code, rim strengthened to `#f6cfba` on the upper edges.

## Pixel points (by eye on a gridded view, good to about 20 px; measure again)
Fist = where the weapon's grip centre goes. Angle = degrees anticlockwise from pointing right, weapon tip end. Two-handed weapons: the midpoint of the two fists.
| File | Fist | Angle | Feet baseline y | Figure box (x0-x1, y0-y1) |
| --- | --- | --- | --- | --- |
| swordsman-guard (existing) | 600, 300 | +10 | 956 | 182-873, 24-956 |
| swordsman-walk | 600, 300 | +10 | 967 | 150-789, 35-967 |
| swordsman-tell | 546, 70 (raised behind the head) | +125 | 936 | 249-851, 38-936 |
| swordsman-strike | 950, 580 | -35 | 794 (front foot; the rear toe is about 780) | 94-975, 270-794 |
| swordsman-reel | 106, 165 (hand open, empty) | +150 if the weapon is flung | 867 (low foot; the other is in the air) | 68-930, 113-867 |
| spearman-guard (existing) | 585, 378 (fists at 300,400 and 870,370) | +3 | 878 | 130-901, 91-878 |
| spearman-walk | 585, 378 | +3 | 951 | 99-786, 146-951 |
| spearman-tell | 130, 385 (both fists drawn back, left) | +195: blade trails behind, butt forward | 831 | 79-898, 73-831 |
| spearman-strike | 880, 480 | -20 | 772 | 48-911, 255-772 |
| spearman-reel | 716, 150 (hand open, empty) | +55 if flung | 890 | 60-861, 87-890 |
| brute-guard (existing) | 340, 90 | +80 | 942 | 194-854, 52-942 |
| brute-walk | 340, 90 | +80 | 925 | 201-805, 62-925 |
| brute-tell | 412, 60 (both fists over the head) | +100 | 915 | 237-845, 35-915 |
| brute-strike | 910, 590 | -55 | 689 | 68-938, 304-689 |
| brute-reel | 146, 120 (hand open, empty) | +135 if flung | 876 | 100-954, 80-876 |

**Walk frames are shifted in code so the weapon fist sits exactly where the guard's does** (swordsman -45, -10; spearman -75, +83; brute -16, 0): the pair flips with the fist still and the legs and head carrying the step. So walk baselines differ from guard's (listed above): anchor each pair by the fist, as with the ninja run.

**Weapons** (in each piece's own pixels):
| Piece | Size | Grip centre | Guard / collar | Tip |
| --- | --- | --- | --- | --- |
| swordsman-katana | 1536 x 512 | 236, 256 | tsuba x 415 | 1465, 220 (pommel 70, 254) |
| spearman-halberd | 2048 x 512 | 800, 262 (the midpoint of his two fists) | collar x 1300 | 1934, 180 (butt spike 55, 266) |
| brute-club | 1536 x 512 | 230, 262 | thick head from about x 800 to 1455 | 1455, 262 |
Sheet scales (figure 0.145 swordsman, 0.177 spearman, 0.187 brute): katana 0.082 (115 px whole), halberd 0.16 (300 px whole, twice his height), club 0.072 (100 px). The halberd's butt spike and collar are drawn in code (the model ran the pole off the canvas edge twice); the club's gold studs were desaturated to pale steel.

## Checks at game size
- Same man, same scale: yes, within about 5%. Fists closed and empty except `-reel`, where the weapon hand is flung open (as the brief says).
- Each pose differs clearly from the guard. Flip test, guard against walk: reads as two steps for the spearman and the brute; **the swordsman's walk is the weakest** (a narrower mid-stride, the same upper body).
- Outlines kept: swordsman's wild topknot and sash tail, the spearman's saucer hat and banner stub (the stub is a thin pole; `spearman-reel`'s hat came out a smaller cone), the brute's bare shoulders, topknot and rope belt.
- **Brute:** `brute-walk` came back grey from the model, so it is darkened in code and has almost no visible rim (the others do). `brute-strike` is a low, wide lunge that reads as a crouching bulk; its face is hidden. `brute-tell` shows a faint grey face patch between the raised arms.
- Spearman strike: the pasted pole crosses his head and body because the grip is the midpoint of the pole; in the game, draw the pole behind him or move the grip toward the butt.

## What went wrong
Eleven poses at first: the spearman's four lost the banner stub (redone with it named), `brute-walk` and `brute-strike` came back grey or a ragged blob (redone), and the halberd ran off the left edge (redone, spike added in code). The model repeats the reference pose when asked for "the other foot", so the walks are small stride changes. Keying: pale model rim is replaced by a code rim; grey bodies need a gain (0.25 on `brute-walk`).

## Cost
18 poses at high (US$0.18) = US$3.24 and 4 weapon pictures at medium (US$0.08) = US$0.32: **US$3.56 for session X** (7 images discarded). Ledger total **US$82.33 of the US$120 budget** (with session Y's rows).
**The brief:** nothing wrong beyond Y's note on "the other foot forward". The `candidates.json` was not touched (these are finals, not options).

# Step 3: the heavy's armour made visible

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-37z.png (old and new of each pose large; then the five new at game size, 170 px, on the red sky and moon beside the ronin (150 px) and the armoured samurai, the nodachi in his fists, shown at 2x)

Overwritten in `docs/art/final/ronin/`: `heavy-{guard,walk,tell,strike,reel}.png` (1024 x 1024, transparent, facing right). The old paintings are kept as `docs/art/candidates/ronin/heavy-{guard,walk,tell,strike,reel}-plain.png`. Each new pose was painted from its own old painting (high, images/edits), so it is the same figure, pose and scale; the mane, hood and ragged coat are kept. Added: a snarling metal mask with bared teeth (brow and jaw rimmed pale), two layered pauldrons of three or four stacked plates, and a plated collar and chest plate at the open coat front. The mask and pauldrons read as armour at 170 px, the plates because their edges carry the pale rim.

## Plate boxes (pixels on the 1024 image, by eye on a 50 px grid, good to about 15 px; "x0-x1, y0-y1")
Near pauldron = the large one on the shoulder nearest us (it flares over the mane); far pauldron = the smaller one on the far shoulder. Where the arm hides a plate it is listed as hidden.
| File | Mask | Near pauldron | Far pauldron | Chest plate / collar |
| --- | --- | --- | --- | --- |
| heavy-guard | 490-600, 90-200 | 330-500, 135-300 | 600-690, 180-290 | 480-610, 195-310 |
| heavy-walk | 530-605, 90-190 (face half in the hood) | 370-520, 150-285 | 600-680, 170-290 | 500-600, 190-300 |
| heavy-tell | 570-645, 90-200 | 445-550, 115-200 (the raised arm's shoulder) | 650-705, 185-260 | 570-655, 200-390 |
| heavy-strike | 570-635, 145-250 | 370-540, 145-260 | hidden by the arm | 550-600, 360-480 (a plated front panel) |
| heavy-reel | 215-300, 75-200 | 100-300, 195-340 | 360-500, 150-290 | 240-440, 280-420 |

## Did the weapon fist move? No
Method: the fists and the coat hem and feet (everything from 110 px above the soles down) are the **old pixels**, composited over the new painting with a hard seam, and the head, mask, shoulders and chest are the new. A shift test of the final against the old (fist, feet and the far hand in `-reel`) gives 0 px in every pose (guard fist 2 px). So the points in the Step 2 tables stand unchanged: guard 690, 410; walk 717, 397; tell 371, 97 (both fists behind the head); strike 832, 333; reel's open hand 768, 115. The head and the mane's outline are the same too (outline overlap with the old painting 87 to 89 percent, the rest being the new plates and mask widening the front by about 40 px at the snout and the near pauldron).

## What went wrong
The model first gave `-tell` a forearm and fist hanging at the front that the old painting does not have (both fists are behind his head); that arm was cut and the old, arm-less coat front restored. The first keying left grey patches on `-reel`'s arm and translucent ghosts at the seams: now the plate lines are keyed by local contrast, the seam is hard, and a 3 px moonlit rim is redrawn on every pose's outline. The weak spot: where the old and new outlines meet at the fist or the hem the edge can step by a few pixels; invisible at game size.

## Cost and the brief
5 images at high (about US$0.18 each, no retries) = **US$0.90**, below the brief's US$1 to 1.50. Ledger total recomputed: **US$83.23 of the US$120 budget**.
**The brief:** nothing wrong. A tip: the pose's own painting as the reference holds the pose well enough that the only thing to guard is added limbs (the tell's extra fist).
