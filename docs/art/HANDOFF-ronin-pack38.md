# Handoff: Ronin Pack 38, the hermitage and the brush (step 1, the designs)

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-38.png (allow a minute after the push). Top: each place at game size (874 x 402) over the game's red sky and moon, `ronin-ready` at 150 px on the ground line holding brush A, B, C in turn, `ninja-run-1`, `ninja-tell` and `ninja-run-2` at 110 px arriving (the two on the right mirrored). Then each brush in his hands at 3x, each place large (cut out, on grey), each brush large.

Files in `docs/art/candidates/ronin/`: `hermitage-A.png`, `-B`, `-C` (1536 x 1024, RGBA, scenery alone, no sky, no moon) and `brush-A.png`, `-B`, `-C` (1536 x 512, RGBA, tip right, grip left, like `katana.png`). `candidates.json` has them as pack 38. Six images, medium, about US$0.33 (ledger total now US$83.59; the budget is US$120).

## The places

| | A, a grotto | B, a country house | C, both |
| --- | --- | --- | --- |
| Ground line (raw y, level to about +-5 px across the whole width) | 718 | 706 | 679 |
| Crop for the stage: raw rows | 191 to 898 | 179 to 886 | 152 to 859 |
| Home's opening (raw x, y; good to about 30 px) | cave mouth 980-1180, 420-700; lamp near 1070, 600 | porch 960-1120, 576-700; lamp near 1010, 630 | porch 930-1200, 530-660; lamp near 990, 590 |
| Falls (raw x, y) | 1280-1400, from the top to 700, and again down the rock face to 1000 | 1280-1380, from the top to 700 | 1370-1460, 220 to 700 |
| Home and cliff begin at (share of the stage width) | 50% | 56% | 47% |

**How it was cropped:** the model gives 1536 x 1024 at most, the stage is 2.17 : 1. Take a 1536 x 707 band, `y0 = ground line - 527`, scale by 0.569 to 874 x 402: the ground line lands at stage y 300 (75%), about 100 px of rock face under it, the scenery above it running off the top of the stage (the cliff and the falls leave the picture, which reads as height). Pines on the top rows are cut by the crop. No other edit.

**The ground line is level and full width** in all three (a thin warm rim at the top of the shelf, the rock face under it in strata, the gorge dropping to the bottom). The bare stretch of it, with nothing standing above, is only about 260-420 (A), 270-490 (B) and 230-410 (C) of the 874 wide stage.

## What went wrong, and what I would tell the next session

- **The middle two thirds is not clear.** I asked for tall rocks only at the sides and a clear, flat middle; the model put the home and a big rock mass from about half the width. The sheet shows the cost: **the ninjas on the right vanish against near-black rock** (a black figure in front of black stone has no outline), and the ronin has no sky behind him when he steps right. The place should be painted so that what stands behind the fight is the red sky or a lighter haze, never near-black rock. For step 2: push the home and the falls into the last 25% to 30% of the width, keep the left 60% open, and ask for **layers** (far cliff; shelf and face; near pines and mist) so the game can put its own sky, moon and a haze band behind the fighters.
- **The path climbs instead of coming in level.** All three painted it as a diagonal stair up onto the left rocks. Ask again for "a flat path continuing the ground line to the left edge" and the rocks behind it, not under it.
- **The place is more painted than the cast.** The model gave rock texture, brown-gold rims and orange lamps; the cast is flat near-black with a pink rim (`#f6cfba`). Beside the ronin it works (it is the same dark), but the rim is warmer than the fighters'. Recolour the rim in code to `#f6cfba`, as Pack 37 did, once the pick is made.
- **The waterfall reads.** Pale, the one thing that is not near-black, and in A it falls on over the shelf's edge into the gorge, which is a good second light. The mist is opaque pale over rock, not translucent, so a falls over sky would be solid white: another reason to keep it in front of rock.
- **Method.** `images/generations`, medium, 1536 x 1024, the style paragraph, then the subject, then the layout paragraph; the sky is "one flat pure green (#00ff00), no gradient, no stars, no moon", which the model obeyed in all six. Cut out by **unmixing the green**: green dominance `d = g - max(r, b)`, alpha `= 1 - (d - 12) / 188` clamped, colour `= (pixel - (1 - alpha) * green) / alpha`, and the green channel capped near the red and blue. That keeps anti-aliased edges clean and pale pixels (the falls) opaque. No halo problem. The ground line was found from the rim row across the whole width.
- **gpt-image-1.5 is gone from this account** (`The model 'gpt-image-1.5' does not exist`); `gpt-image-2` is listed and was used. Its medium 1536 x 1024 costs 1372 output tokens, about US$0.055 at the ledger's rate. The brief and the ledger name the old model: the orchestrator may want to update them.

## The brushes

All three are on green and cut out, near-black lacquered handle with a thin pale line on top, a dark ferrule, a full cream tuft with its last third black with ink; length about 1452 px (A, B, C), centred on 1536 x 512 at their painted size (no scaling).

| | Look | Grip (handle, about a fifth in from the pommel; the sheet turns it here) | Ferrule | Tip |
| --- | --- | --- | --- | --- |
| A | slim and long, a slender tuft | about 360, 256 | about 1030, 256 | about 1478, 256 |
| B | a great thick-headed brush, a fat tuft | about 360, 256 | about 910, 256 | about 1470, 256 |
| C | a braided cord and two tassel strands at the pommel | about 360, 256 | about 1040, 256 | about 1473, 256 |

(good to about 20 px; measure again when wiring). Shown at the katana's scale (0.0836, so about 121 px long) in his hands: grip at his sleeve midpoint (500, 428 in `ronin-ready`), turned +8 degrees as the katana is.

**What to look at:** at game size **B reads best**: the fat tuft and its black tip are visible; A looks like a spear with a feather on it; C's tassel is lost at this size. **The pale tuft against the pale moon disappears when he stands in front of it; the black ink tip carries the read.** Worth knowing for the brush's trail and for when the moon is changing colour. The renderings are glossy and photographic, a step more realistic than the katana; rim and flatness can be pulled in code if the designer picks one.

## What I would tell the next session painting a place

1. Ask for the **layers separately** from the start, and for the part behind the fight to be sky, not stone.
2. Say where the home goes in terms of the stage's width ("in the right quarter, the left 60% empty"), not "at the side": the model reads "side" as the outer half.
3. Paint the place **wide in a 1536 x 1024 frame with the scenery in a central band**, and crop; the model can't give a 2.17 : 1 picture.
4. Check every candidate **with the fighters in it** at game size before showing it. A place that looks right alone can hide them.

**The brief:** the budget line in `docs/assets-ledger.md` still says US$100 while the brief says US$120; the model name in both is out of date (see above).
