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

---

# Step 2, the finals

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-38b.png (allow a minute after the push). Top: the place at game size over the sky and moon with the ronin and the brush and four ninjas; the regard with the sheathed katana across his hands; 2x crops of both; then the flashback, the two faces and their half-and-half with an eye line; the three place layers each alone on grey; the brush, the sheathed katana, the tassel.

Files in `docs/art/final/ronin/`. Eight images, high, gpt-image-2, about US$1.86 (ledger total US$85.45; the brief's US$120 stands, the ledger's budget line is now corrected too). Sky, moon and haze are still the game's.

## The place (`hermitage-back.png`, `-home.png`, `-ground.png`)

The model would not give registered layers, so **it was painted whole (one image, high) and cut in code**. All three are **1536 x 707**, RGBA, identical canvas; stack back, home, ground, then the fighters. Scale 0.569 to the 874 x 402 stage, no offset. Cropped as before (raw rows 211 to 918).

| | |
| --- | --- |
| Ground line | **y = 527** on the canvas (stage y 300). It was levelled in code (columns shifted by at most 16 px; the raw was within +-5 px). The pale rim sits on rows 524 to 528. |
| Cut | `back`: everything above row 524 (cliff, cave, falls, far rocks, the small pine, the stone, the tuft, the far-left rock and pine). `ground`: row 524 down (the shelf's rim and the face into the gorge, the falls' second leg and mist). `home`: a polygon cut from the same pixels as `back` (timber front, tiled roof, porch, steps, lantern, lamp and what shows inside), so it **duplicates** pixels of `back`: nothing needs the hole, drawing `home` over `back` shows no seam. The polygon's corner pixels carry a little cliff rock. |
| Clear span | **Nothing stands above the ground line from about 10% to 65% of the width** except a stone, a tuft and a pine 45 px tall (canvas x about 740, 580 and 890). The far-left rock and pine, x 0 to 150, rise about 60 px (canvas) above the line; a man can crouch on the rock. |
| Cliff | Its foot begins at **65%** of the width (canvas x 1000, stage 568) and slopes out to 70% at the top: not quite the 70% asked, the model overshot twice. The cliff top and its pines are cut by the crop (about 90 raw px). **A ledge juts out above the roof** at canvas x 1050 to 1250, y about 110 to 150 (stage 60 to 85): a drop point. |
| Home | Roof ridge about (1240, 235), eaves x 1024 to 1410, porch floor y 480 to 524. **Opening** x 1160 to 1300, y 345 to 470 (the table at about 1200 to 1290, 440; the scroll about 1225 to 1285, 350 to 420). **Lamp:** the lit interior is the lamp; the **lantern** hangs at about (1075, 370). Steps at x 1150 to 1300, y 480 to 524. Good to about 20 px. |
| Falls | Canvas x 1400 to 1480 (stage 800 to 842), from the top of the canvas to the ground line, in front of rock on both sides; mist spreads about x 1330 to 1536 at the shelf; the water carries on over the edge and down the face in `ground` to the bottom (x about 1390 to 1460). |
| Rim | Brown-gold rim pixels were recoloured to `#f6cfba` in code (not the lamp or the falls). A little orange remains round the inside of the opening, which is the lamp. |

**Looking at it with fighters in (the sheet):** a ninja at 54% and one at 65% of the width show clearly against the red sky and the moon; one against the falls shows (pale). **A fighter standing from about 66% on is in front of the cliff and the home and is black on black again** (the middle ninja at x 690 in my first sheet vanished entirely): keep the fight left of about 64% of the stage, or have the game draw a haze band or a faint glow behind the right of the stage. The ninjas that arrive from the right should stop on the open part.

## The brush (`brush.png`, `brush-tassel.png`)

C at high, 1536 x 512, like `katana.png`: grip left, tip right, drawn 1459 px long at its painted size (x 38 to 1498; the katana is 75 to 1461). Same points as step 1: **grip about (360, 256), ferrule about (921 to 1001, 256), tip about (1498, 258).** The model's top line on the handle was pulled to `#f6cfba`. The tuft is cream with its last third black, as the game needs.

**The tassel is a separate piece:** the model painted it hanging down, which would not fit the canvas, so the two cords and tassels were cut off below the knot. `brush.png` keeps the knot and a loop of cord; `brush-tassel.png` is **114 x 317**, the two cords hanging from the top, **pivot at its top at (56, 0)**, which sits at **(88, 288) on `brush.png`** (the knot's lower edge). Swing it from there; overlapping it a few px over the knot hides the join.

## The katana in its scabbard (`katana-sheathed.png`)

1536 x 512, **same position, size and way round as `katana.png`**: the grip, the diamond wrap and the guard are where the katana's are (left edge x 75 in both); the blade is a near-black lacquered scabbard on the same curve with a thin pale rim on its upper edge, a dark metal mouth and end cap (right end x about 1447), and a braided cord tied just past the mouth at about (550, 250) with its ends hanging to y about 363. Painted from `katana.png` as the reference.

## The regard (`ronin-regard.png`)

1024 x 1024, from `ronin-ready.png`: same man, hat, robe, scabbard and sash tails; the model's feet were a little narrow and 31 px high, so it was **scaled 1.034 and shifted so his feet land with `ronin-ready`'s (bottom at y 985, feet x about 313 to 725)**. Both forearms are held out level to the right, near arm over the far one (it is a side view), **hands open, palms up, the hand tips at about (855, 319) and (837, 330)**, the palm centre about **(790, 322)**; the sleeves open at about (640, 300 to 400). His head is bowed under the hat. A katana laid across the hands sits at about y 320 to 330, x 600 to 860; on the sheet it is put at 0.0836, centre about 55% of its length behind the palm. The model drew these hands itself, so unlike the other poses, these are painted, not drawn in code. Hat top y 46, left edge x 313, right of the hand x 859.

## The past

- `flashback-1.png`, **1536 x 1024** (3:2, not the stage's 2.17:1; show it at full width or letterbox it; the figures fill the middle two thirds of the height). Ink and grey wash on pale paper, no colour, no lettering, no gore: the old lord kneeling at the left with his own sword laid in front of him and a hand out; the boy half behind a sliding screen, only a shoulder and a frightened eye; the swordsman standing at the right seen from the side, face turned down and in shadow, his blade lowered with its point near the floor. Right to first try.
- `face-young.png` and `face-old.png`, **1024 x 1024, opaque, the same paper** (`#f0e7d3`, evened in code so the dissolve cannot show a seam). Straight to the viewer, the same size and angle. The old was painted from the young as the reference; it came with the eyes about 22 px higher and 5% narrower, so **it was scaled 1.048 and moved to put both eyes on the young's** (eyes at about (425, 507) and (600, 505) on both). Hairline, jaw and collar then agree to a few px. On the sheet the half-and-half reads as one face, with the old's lines coming up over the young's black hair. The old is lighter in ink (grey hair, thin lines), which helps a dissolve.
- All three are palette PNGs (128 colours) to keep them 0.35 to 0.7 MB each; if banding shows in the washes the originals were 0.9 to 1.6 MB as true colour.

**File sizes:** back 436 KB, home 184 KB, ground 307 KB, brush, katana-sheathed and tassel small: the whole step is about 3.5 MB, so the game's 1.5 MB asset budget will want the builder to downscale (the faces to 512, the place layers to 2x the stage, 1748 wide at most; they are 1536 already).

## What went wrong, and what I would tell the next session

- **The model overshoots "the right quarter"**: asked for 30% it gave the cliff from 55%; asked for 22% with the foot "no further left than 78%", from 65%. Ask for a number about 12 points more extreme than you want.
- **The cliff top is cut by the crop** (the stage's ground line at 75% leaves 300 px, the cliff wants 350). It reads as height. If a drop from the very top matters, ask for the cliff 15% lower.
- **Layers cannot be asked for; cutting a home out of a rock of the same black needs a hand-drawn polygon.** It works because back keeps the whole picture. The polygon was placed from a gridded zoom.
- **gpt-image-2 follows a green ground and a "half-and-half" brief well on the first try**: six of the nine images were kept first time. The place needed three tries for layout, not for style.
- **Two paintings of the same man** came out right from "paint it again as a lined old man, exactly the same composition", but not exactly registered: always measure the eyes and fit, as here.
- **The brief:** the model name (gpt-image-1.5 is gone; gpt-image-2 used) is still out of date in the brief and the ledger's header.

---

# Step 3, a painted moon

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-38c.png (allow a minute after the push). Per option: at game size (874 x 402) behind the hermitage layers (back, home, ground) and `ronin-ready` at 150 px, and the moon alone on grey; then per option six tiles of the moon at 256 px on the game's sky: plain, orange (middle), blood moon, and the dawn's character (cut from `frames-v10/dawn.png`) in black on plain, red on orange, white on the void side's grey.

Files: `moon-A.png`, `-B`, `-C` in `docs/art/candidates/ronin/`, **1024 x 1024 RGBA**, the disc filling the canvas with about a 1% margin (round, so the corners are transparent). `candidates.json` has them as pack 38c. Three images, medium, about US$0.12 (ledger total US$86.53).

| | Look |
| --- | --- |
| A | barely there: a few very faint patches, a breath of tone toward the limb |
| B | clear seas and highlands in soft-edged grey-ivory, a couple of small ray marks (upper left, lower right) |
| C | bolder, almost brushed: the seas laid in as broad dry-brush strokes with bristle streaks round the rim |

**Made:** gpt-image-2, medium, a green ground keyed in code. All three came out **pale warm ivory (about `#fdf0e1`) with a grey-ivory surface** and a thin soft limb glow, and **all three have a quiet, nearly empty middle**, as asked. They are flat and graphic rather than photographic; B comes closest to a real moon and C is the most hand-made.

**Tinting:** the sheet tints by **multiplying** the whole disc (orange `240,165,115`, blood `206,40,44`, void-side grey `165,165,172`). Multiplying keeps the seas as darker patches inside the tint, so the surface survives in every colour. The tiles show the seas stay visible on the blood moon in B and C and nearly vanish in A (which is the point of A).

**The character reads on all three:** black, red and white strokes are legible on every option, and the middle stays clear. The detail near the rim lies behind the character's outer strokes only at the edges, so nothing competes with it. My lean is **B** (a moon with a real surface that still holds a character); C if the designer wants it to look painted by the same hand as the brush.

**Against the place:** in front of the hermitage a moon at 320 px (the sheet's guess at the game's moon) reads as painted, and its pale warmth sits well beside the pale rim of the rocks. The moon is **brighter and more detailed than anything else on the stage** with B and C; the ronin in front of it still has a clear outline.

**What I would tell the next session:** ask for "nearly colourless, the game tints it" and the model obeys; ask for the quiet middle in words and it complies; **the disc is a perfect circle, so the game can mask or scale it freely.** The code-drawn halo rings of the void side and the moon's glow stay in code.

---

# Step 4, the past in panels

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-38d.png (allow a minute after the push). The nine in order with `flashback-1.png` first, as a strip, then each at 600 px wide, labelled.

Eight new files in `docs/art/final/ronin/`, **1536 x 1024**, opaque, ink on the same pale paper as `flashback-1.png`. Nine high images (one discarded), `images/edits` with `flashback-1.png` as the style reference every time (and `face-young.png` as a second reference on notices, insignia and disarm), gpt-image-2, about US$2.20 (ledger total US$88.51; budget US$120). All came out right on the first try except the disarm, which needed one repeat. **Nothing was refused**: with "the moment before", "no blow", "no wounds" and the worst of each moment out of frame, the model accepted all eight, including the death and the punishment.

| Panel | What it shows |
| --- | --- |
| `past-notices` | He, three-quarter profile at the right, eyes turned to the left; the boy peering round the edge of a screen at the far left; between them a soft grey wash that is the lord's bowed back. |
| `past-death` | From behind and above: the old lord kneeling alone in a white under-robe, back straight, one hand reaching to a small low stand; the swordsman a dark shape standing far off at the right, back turned; the boy against the screen, face hidden. Nothing more. |
| `past-insignia` | His hand gripping and tearing the round crest (a ring with one stroke across it) off his robe, threads pulled; the torn cloth is the one **dull red** patch; below, a sheathed sword on the floor. His face is cropped at the lips (asked: face mostly out of frame). |
| `past-wilderness` | A tiny figure in a wide hat on a mountain path under steep peaks and mist; the burnt hall with a thread of smoke small below at the left; most of the paper empty. The only one drawn as a landscape: softer and greyer than the rest. |
| `past-students` | The five stand in a line behind where he stood, looking at the boy: lean swordsman with wild hair, spearman in a flat conical hat with a halberd, the huge bare-armed brute with a club, the armoured samurai in a horned crested helmet, the tall masked man in a long coat with a very long sword. He is a dark back at the near edge. They read by silhouette. |
| `past-disarm` | He crouches low, his blade finishing a wide brushed arc; five weapons (sword, halberd, club, long sword, spear) turn in the air; five fighters reel back with open empty hands; the boy at the screen, untouched. |
| `past-punished` | A grey courtyard: five kneel stripped to the waist, backs to us, heads bowed; an officer behind with a bamboo rod raised, not landed; a lord's silhouette seated in the shadowed dais behind. No marks on any back. |
| `past-vow` | Night, a heavier grey wash and a bare paper moon above: five kneel in a circle, each with a hand on the five weapons laid points together in the middle, faces hard. |

## What went wrong, what does not match

- **`past-disarm` first try had four fighters, not five** (two each side, one weapon lost). Repeated with "exactly five fighters, two on the left, one at the back left, two on the right, exactly five weapons"; the repeat is right. The first was discarded (in the ledger).
- **The five students are only told apart by outline in `past-students`.** In `past-disarm`, `past-punished` and `past-vow` they are five similar young men in plain robes (the brief did not ask for more, and the model would not hold five different silhouettes across a crowd). If the game wants to show the spear, the club or the helmet in those, it must do it in the weapons.
- **`past-death` shows the lord's hand reaching toward a stand with a rolled-up paper on it**, which reads as a scroll rather than a short blade wrapped in paper. I kept it (the restraint is the point, and a blade drawn clearly is exactly what we are leaving out); the orchestrator may prefer a reword.
- **The man:** he is the same man in notices (face), insignia (hand, lower face), students and disarm (from `face-young.png`), and the standing swordsman of `flashback-1.png` in the rest: topknot, lean, plain dark kimono. The notices face is the nearest to `face-young.png`; in disarm he is a little rounder in the face. In panels where he is a back or a shape (death, students, wilderness) only the topknot and the robe carry him.
- **The manner differs slightly:** `past-wilderness` is a landscape wash, `past-vow` and `past-punished` are darker, vignetted grey drawings with more hatching; notices and insignia are a close portrait manner like `face-young.png`. All have the same paper and no colour, but they are not equally "spare".
- **The red in `past-insignia`** is a bright brick red where the brief wanted dull; at the game's size it reads as the one warm spot, as intended.
- **Files:** the full-colour PNGs were 2.0 to 2.5 MB each, so they are saved as 96-colour palette PNGs after a 0.6 px blur (0.76 to 1.06 MB each; `flashback-1` is 0.72 MB). The washes show a little posterising at 1x; downscale to 1024 wide in the game (about half the bytes). The unquantised originals are not kept.
- Paper tone per image was gained to the colour of `flashback-1.png` (`#f0e7d3`) so panels can cross-fade without a seam.

## What I would tell the next session

Give the model the one finished painting as the style reference every time, and say in words what to leave out ("the moment before and no more", "not yet landed", "no wounds") rather than what to show: it then paints restraint on its own. Put numbers of figures and objects in the prompt ("exactly five, two on the left...") when the count matters.

---

# Step 4b, the panels' second round

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-38e.png (allow a minute after the push). Top to bottom: the five's model sheet; old and new of disarm, punished and vow side by side; his road in order (wilderness, then the four); then all thirteen panels at about 600 px wide in the order flashback-1, notices, death, insignia, wilderness, the four road panels, students, disarm, punished, vow (the brief's order with the road dropped in after the wilderness; the game may want the students to the vow earlier).

Nine high images, gpt-image-2, `images/edits`, about US$1.98 (one discarded; ledger total US$91.45 of the US$120). Panels 1 to 5 of step 4 are untouched. Step 4's versions of the three repainted panels are kept as `docs/art/candidates/ronin/past-{disarm,punished,vow}-v1.png`. Same finishing as step 4 (paper tone gained to `flashback-1`, 0.6 px blur, 96 colours).

## The five held

`docs/art/candidates/ronin/past-five-sheet.png` (1536 x 1024): five full figures, front above and back below, made by the model from `past-students.png`, in order **1 lean swordsman (topknot, loose hair, long sword), 2 spearman (flat conical war hat, halberd), 3 brute (bare arms, club), 4 samurai (armour, horned crested helmet), 5 masked man (long coat, very long sword)**. Given with `flashback-1.png` as the references to disarm, punished and vow, each man named by his place. It worked: **in all three the five are five men**, and the brute, the helmet and the war hat read at game size.

Where they still slip:
- **The masked man's mask** shows in disarm and vow but is not clear from behind in punished (hair tied back, no visible mask or ties).
- **The brute's knot:** the sheet gave him a topknot (his own panel-6 hair was wild), and he keeps it everywhere; he and the hero both have topknots, the lean swordsman's tied hair varies a little between panels.
- **In disarm the weapons are held to the brief**: katana, a long curved blade (the halberd, reads as a naginata at this size), the club, a second katana, the very long sword (a long straight spear-like shape): the halberd and the long sword are the two that look alike.
- **Punished is heavier than the rest**: darker, more gravel and hatching than `flashback-1`, closer to the vow than to the spare panels. The first try was closer in manner but the spearman wore his hat and the helmet was off a head that was not shown; the second sets hat, halberd and helmet on the gravel and the two are bareheaded, so I kept it.

## The three repainted

- **`past-disarm`:** the boy and the screen alone at the left, the hero crouched in the centre-left, **all five in front of him on the right**, reeling with empty hands in a descending line, five weapons in the air above them. Nobody is cut. Right to first try.
- **`past-punished`:** the five kneel with **their backs to us, stripped to the waist, dark brushed welts across every back** (the brute's broad, the lean one's narrow); **the officer stands at the right with the bamboo rod raised, behind and beside the row, not in front**; beyond them the lord's dais faces us with a seated silhouette. **The lash marks were not refused**: "dark brushed welts, marks and shadow on the skin only, no open wounds, no blood" was accepted as worded, so nothing was reworded.
- **`past-vow`:** the circle at night with the moon above, five men, five different weapons in the heap (the club's end and the halberd are clear).

## His road, in the manner of `past-wilderness` (which stays)

- **`past-road-1`, the high pass:** a small figure in a wide hat on a bare snow ridge, holding his hat against the wind, driven snow in diagonal dry strokes, cloud below.
- **`past-road-2`, the forest:** rain in tall pines and bamboo, the path a thread, a very small figure in a rain hat.
- **`past-road-3`, the waterfall:** painted with `hermitage-back.png` on a flat ground as a third reference for the shapes only: the tall pale fall, a cave mouth in the rock beside it, the shelf with the figure at its edge, a pine; no house, timber or lamp. The ground-level view differs from the hermitage's (wider gorge, the shelf on the left), so it is the same place by its fall and cave, not by a layout match.
- **`past-road-4`, the sword put away:** closer than the others: he kneels at the cave mouth, hat laid beside him, sliding the cloth-wrapped scabbard into a cleft; a small fire and a thread of smoke behind him; the fall at the right.

All are 1536 x 1024, ink grey on the same paper, no colour; the road panels are softer and greyer than the room panels, like `past-wilderness`.

## What was refused or reworded

**Nothing was refused.** The one rework was the punished repaint (hats, above). No model sheet text was needed for the road panels: the wilderness panel as the second reference held the traveller (wide hat, no crest, sheathed sword) across all four.

## What I would tell the next session

Make the model sheet first and name the men by their place in it ("1 lean swordsman, 2 spearman...") and give the sheet with the style reference: it held five different men in three busy scenes where words alone had not. Put the geometry in words as left, centre and right with who is where ("nobody else on that side", "never in front of them"); the model followed it exactly. For a place shown twice in two manners, paint the later one with the earlier as a shape reference only, and say so.

# Step 4c, the officer and the wrapped sword

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-38f.png (allow a minute after the push). Top: `past-punished` before and after. Middle: `katana-wrapped` beside `katana-sheathed`. Bottom: the wrapped sword laid across the hands of `ronin-regard` at game size (874 x 402, shown 2x) on the red sky.

Two high images, gpt-image-2, `images/edits`, both right first time, about US$0.44 (ledger total US$92.94 of the US$120).

## `past-punished.png` (repainted; 4b's version kept as `candidates/ronin/past-punished-v2.png`)

Given the style reference (`flashback-1`), the current panel as "the composition to keep exactly", and the five's model sheet, with the instruction to change only the man with the rod. He is now **an older, heavier officer of the lord's household**: a stiff wide-shouldered sleeveless vest over a dark robe with **a round crest on its back (a ring crossed by one bar)**, a **low black lacquered cap tied under the chin** (no topknot), sleeves tied back so his forearms are bare, the rod raised in both hands. He stands where he did, at the right, behind and beside the row. **Everything else held**: the five from behind with their marked backs, the war hat, halberd and helmet on the gravel, the lord on the dais, the walls. Same finishing as before (paper tone matched to the previous panel's, 0.6 px blur, 96 colours).

Two small things: he turns a little more to the side than before, so a bit of his face shows under the cap (a heavy, older face, nothing like the hero's); the crest is on his back only in the model's view, the chest crest is not visible from behind, which is correct. Nothing was refused or reworded.

## `katana-wrapped.png`

1536 x 512, RGBA, grip left, tip right, the same way round and the **same length and left end as `katana-sheathed.png`** (x 75 to 1449, centred on its height); keyed from a green ground and registered in code (the model returned it at 1536 x 1024 and the same size to within 0.15%). Pale weathered linen the colour of old bone, wound in a spiral so the curve of the scabbard and the guard still show under it, a few frayed edges and stains, **bound with dark cord in three places (near the grip, at the middle, near the tip), their ends hanging short** (they hang about 40 px below the sword, a little lower than the sheathed katana's cord). The ends of the grip and the scabbard are left dark where the cloth stops. It is a little more textured than the flat game pieces (the cloth shows creases): at game size it reads as flat pale cloth.

On the sheet it is laid across the hands of `ronin-regard` in the same place as the sheathed katana in step 2 (scale 0.0836, about 55% of its length behind the palm). The pale sword is the only light object on the black figure, which is what the dawn scene wants.

## What I would tell the next session

Giving the model the current panel as "the composition to keep exactly" and naming the one thing to change worked: the other seven figures, the hat, the helmet and the dais came back the same. Describe the replacement man by what he wears and how old and heavy he is, not by what he must not look like.


---

# Step 5, his paintings about the place (designs)

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-38g.png (allow a minute after the push). Top: every piece cut out on grey; then arrangements **A, B, C** at the game's size (874 x 402) shown at 2x, over the game's red sky and the painted moon, with `ronin-ready` at 150 px and two ninja (`ninja-tell` mirrored at 540, `ninja-run-1` mirrored at 640) in front of the home.

**Lean: B** (the scrolls plus the drying line). At game size the scrolls on the porch are about 13 px wide: they read as pale slivers that say "paper hangs here", and the lamp-lit interior still carries the home. The line is what says "he paints" from across the stage: six pale sheets against the red sky, and a black ninja in front of pale paper reads better, not worse. C adds the ground things and the rack, which are near-black and small, and the rack at the home's foot turns the fighters' black-on-black problem back on; they are good for a close look (a menu or a still), not for the fight.

Files in `docs/art/candidates/ronin/`, RGBA, cut from flat green, paper warmed and dimmed in code (about `#d0a880` at its palest, never white). Six images, medium, gpt-image-2, about US$0.30 (ledger total US$93.24). Pieces are in `candidates.json` as `pack38g`.

| File | Raw size | Shown at (stage px) | Anchor in A / B / C (stage x, top y; ground y 300) |
| --- | --- | --- | --- |
| `paint-scroll-falls.png` | 243 x 921 | 14 x 52 | 622, 191 (hung from the porch eave beam, left bay), same in all three |
| `paint-scroll-mountain.png` | 238 x 793 | 13 x 42 | 640, 191, same |
| `paint-scroll-circle.png` | 223 x 533 | 13 x 30 | 676, 196 (beside the door), same |
| `paint-scroll-pine-heron.png` | 226 x 777 | 13 x 46 | 744, 191 (right bay), same |
| `paint-scroll-back.png` (face to the wall: blank back, roller) | 218 x 637 | 13 x 38 | 762, 191, same |
| `paint-line.png` (cord, six pegged sheets, one corner curling) | 1516 x 424 | 178 x 50 | B and C: 422, 166 (cord's left end tied to a post at x 420, its right end meets the eave at about 600); not in A |
| `paint-stack.png` (rolled scrolls) | 419 x 342 | 24 x 20 | C only: 508, 280 |
| `paint-inkstone.png` | 302 x 154 | 15 x 8 | C only: 532, 292 |
| `paint-bowl.png` | 304 x 228 | 16 x 12 | C only: 520, 287 |
| `paint-brushpot.png` (two spare brushes) | 219 x 600 | 12 x 32 | C only: 538, 268 |
| `paint-rack.png` (my own idea: a rack of rolled scrolls with two short hangings) | 1143 x 741 | 56 x 36 | C only: 556, 262, standing at the home's left foot |

The scrolls' placements are by eye on the home layer (porch beam at stage y about 190, bays at 619 to 653 and 741 to 775); the build should confirm them against `hermitage-home.png`. The post in B and C is drawn in code in the mock (a 3 px dark stake with the pale rim), and is not a piece: the build can draw its own, or tie the cord to the pine.

**Things to know.**
- The five scrolls came out of one painting and are split by the gaps between them; the paintings on them (falls, mountain in mist, pine and heron, a plain brushed circle) are plain and quiet, with one small red seal square each and no writing.
- The first drying line had a sheet with a breaking wave that looked too much like a famous print. I discarded it and repainted the line with a plum branch, a bird, a standing rock, reeds, a circle and a pine (ledger has both).
- The rack came with a little roof of its own; it is dark and boxy, and its two hangings are the only paper on it. I would drop it, or paint a thinner one, before using it.
- The line crosses the middle of the stage (x 420 to 600), above the fighters' heads, so it is not a block on the ground; its sheets are pale, so ninja in front of it show clearly. If the fight ever needs the span clear, B's line can be shortened or moved to the home's eave only.
- Not verified: how the pieces look when the moon is warm or blood-red (the paper is tinted in code and would pick up the game's night tint); nothing is wired.

**What I would tell the next session:** a paper painting at 13 px wide is a pale rectangle with a dark mark; paint the paper's size and the number of pieces, not their detail. Ask for the objects "in a row with wide green gaps" and a one-line cut by empty columns separates them without any extra tool.

---

# Step 6, three panels that open the past

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-38h.png (allow a minute after the push). The first dawn's seven panels in order, two rows: master, war, assault, `flashback-1`, `past-insignia`, `past-wilderness`, `past-road-4`.

`past-master.png`, `past-war.png`, `past-assault.png` in `docs/art/final/ronin/`, 1536 x 1024, opaque, same finishing as step 4 (paper gained to `#f0e7d3`, 0.6 px blur, 96 colours; 0.9 to 1.0 MB each). Four high images (the assault was repainted once: the first had no followers, only fallen banners), `images/edits` with `flashback-1.png` and `face-young.png` as references, about US$0.88 (ledger total updated). Nothing refused.

- **master:** he kneels at the centre in formal dress with the ring-and-stroke crest on each shoulder, sword on the floor before him, the lord a dim shape behind a bamboo blind on the dais, two long rows of retainers bowed low, backs only, banners with the crest at both sides.
- **war:** two armies on a plain under smoke; near side with ring-crest banners, far side with a plain triangle mark; a town burning on the horizon with the one dull red; he stands small in front of the near ranks, back turned, sword drawn and held low, with a thin crescent moon above.
- **assault:** he climbs the wide steps alone toward the dark doorway, seen from behind and below; his followers a dark crowd of helmets, spears and crest banners in smoke below; the enemy's banners trampled at the foot of the steps.

## What breaks the run (read on the sheet)

- **The crest is only on the master.** There it sits on his shoulders; in war and assault he is a back in a plain dark robe, and in `flashback-1` he wears none visible (it is on the breast in `past-insignia`). Banners carry it throughout, consistently as a ring with one slanting stroke.
- **Manner:** master is the most detailed and darkest (heavy hatching, a lit, reflective floor); war and `past-wilderness` are the softest; assault has the vignetted, torn-edge look of `past-punished`. Same paper, no colour but the war's fire.
- **The hall of the master is not the hall of `flashback-1`**, which is right (his lord's house against the enemy's), but both have a dais and blind: if the game wants them told apart, the master hall is the one with pillars and banners, the enemy's has the door and the sliding screen.
- **Followers in assault include a heavy-helmeted samurai in front** with a short crest: faceless and from behind, but he is the nearest thing in these three to the armoured student. I kept it (the helmet is generic and the students are held back); repaint if it worries the designer.
- **The enemy mark** came out as a triangle with a dot that reads as an eye at small size on the fallen banners in assault.
- **His face** in master is clear and close to `face-young.png`; in war and assault he is a back, carried by the topknot and the robe alone.

**For the next session:** ask for followers as "a crowd... faceless dark shapes" by name; without it the model fills a gate with debris instead of people.

---

# Step 7, the shogun and the boy held, and his end made plain

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-38i.png (allow a minute after the push). The model sheet large; then `past-assault`, `flashback-1`, `past-notices`, `past-death`, `past-fallen`, `past-insignia` in order.

Six high images, gpt-image-2, `images/edits`, about US$1.32 (ledger total US$96.04 of the US$120). Earlier files kept in `docs/art/candidates/ronin/` as `flashback-1-v1.png`, `past-notices-v1.png`, `past-death-v1.png`, `past-assault-v1.png`. Same finishing as step 4 (paper gained to `#f0e7d3`, 0.6 px blur, 96 colours; `past-fallen` needed the octree quantiser, because the median-cut one erased the red).

**Does the shogun hold? Yes, across all four.** He is the sheet's man each time: the tall black lacquered cap, the very wide stiff shoulders, the same mid-grey robe tone, a large solid diamond on the chest or back, a white beard. In `past-death` and `past-fallen` the cap and the folded grey robe with the diamond lie beside him, so the white under-robe is visibly the same man undressed. **Does the boy hold? Yes:** a pale child's kimono and hakama, a small diamond on it, a child's topknot, every time; in `past-notices` he is a head at the screen, so the dress barely shows.

- **The hall holds too:** the dais with a great screen carrying the diamond, a crested helmet on a stand and an armour beside it, the same sliding screen at the left. In `past-notices` it is faint and the helmet stands differently; in `past-death` the dais is lower and the floor reflective.
- **`past-fallen`:** he lies forward in the white under-robe, face turned away, a pool of dull dark red under his shoulder (the only colour; it is a little brighter than "dull" at the sheet's size), no wound or blade, the boy stepping out from the screen, the swordsman walking to the door with the sword sheathed. It reads as a death at a glance. Quiet, not gory.
- **What does not hold:** the swordsman's robe in `past-death` and `past-fallen` is a plain dark robe like the others but a little lighter than in `flashback-1`; the shogun's face is a small grey smudge in `past-death` (kneeling, seen from behind). The cap in `past-death` is a flat black box lying on the cloth, not the tall shape of the sheet.
- **`past-assault`:** the fallen enemy banners now carry a solid diamond (the triangle-and-dot is gone). The rest of the panel changed very little: same steps, followers and smoke, but not pixel for pixel (the model repainted it).
- **What was refused:** the first sheet prompt was stopped at input moderation (not charged). It named "the shogun" and "the boy" in capitals with "no weapons"; reworded as "a court ruler and his young son" it went through, and the panels then went through first time, naming the figures "the ruler" and "the boy" from the sheet. The fallen panel was not refused with "no wound shown, no blade in him, no pain, just a shape lying in red".

**What I would tell the next session:** a model sheet of the figures plus the finished panel as the composition reference holds clothing tone better than any amount of words; say the tone ("one consistent mid-grey") on the sheet as well. For a death, say what is absent (wound, blade, pain) and what is present (one colour of pool), and the model paints the restraint itself.
