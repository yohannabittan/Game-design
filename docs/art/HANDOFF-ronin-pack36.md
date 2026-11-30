# Handoff: Ronin Pack 36, steps 2 and 1b (the eight finals and the ninja pilot)

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-36b.png (eight poses large; the same eight at 150 px on the red sky and moon; the ninja row)
Step 1's sheet is still at `.../sheet-36.png`.

The designer picked ronin A. Finals are in `docs/art/final/ronin/`, 1024 x 1024, transparent, facing right, high quality, one man in every pose (`ronin-ready` was repainted first and used as the reference for the rest).

## Pixel points (in each 1024 x 1024 image)

**Estimated by eye from a gridded view, good to about 20 px; the builder should measure again.** Sleeve openings are the open cuffs where the game's arms start (near = the sleeve on the viewer's side, far = the other one). Hip is where the scabbard crosses the sash. Baseline is the lowest sole pixel.

| File | Near sleeve | Far sleeve | Hip | Baseline y | Figure bbox (x0-x1, y0-y1) |
| --- | --- | --- | --- | --- | --- |
| ronin-ready | 345, 425 | 655, 430 | 410, 480 | 981 | 296-725, 49-981 |
| ronin-windup | 165, 110 | 250, 60 | 470, 482 | 924 | 121-829, 34-924 |
| ronin-cut-down | 700, 330 | 780, 380 | 532, 490 | 836 | 179-902, 215-836 |
| ronin-cut-up | 740, 200 | 835, 75 | 560, 445 | 973 | 238-857, 38-973 |
| ronin-cut-across | 620, 380 | 900, 250 | 370, 505 | 957 | 137-908, 61-957 |
| ronin-follow | 410, 665 | 952, 676 | 553, 758 | 962 | 133-965, 474-962 |
| ronin-exposed | 225, 328 | 737, 287 | 590, 395 | 884 | 195-769, 60-884 |
| ronin-sheathe | 560, 395 | 585, 385 | 520, 430 | 974 | 328-669, 45-974 |

Notes for wiring:
- **Baselines differ** (837 to 981): the feet are not on one row in every pose, because the poses have different stances (`exposed` has a foot in the air: 884 is its planted foot). Anchor each image by its own baseline, or by the planted foot, not by the canvas.
- **No hands in any pose.** Every sleeve ends in an empty ragged cuff. Where two sleeves overlap (windup, cut-down, cut-up, sheathe) the two points are close; the sheathe pair is one hand's width apart.
- **The scabbard is in every pose; the blade never is.** The scabbard's mouth is at the back (left of the hip), its tip forward.
- The moonlit rim is a thin warm line (`#f6cfba` to amber) on the upper edges, clearly visible at 150 px on the red sky. Colours are a touch warmer than the brief's pale pink after the model's own grading; no pixel is cleaned in code.
- Body fill is near-black with faint dark-grey fold lines, not flat black (they read as cloth at large size, vanish at 150 px).
- `ronin-follow` and `ronin-cut-down` are wide and low: the figure fills the canvas width, not the height.

## Ninja pilot (step 1b), in `docs/art/candidates/ronin/`

- `ninja-body-A.png`, `ninja-body-B.png` (1024 x 1024): head and torso to the hips, no arms or legs, facing right. A is slim and angular with long streaming ties; B is bulkier with a hooded cowl, shorter ties and a longer scabbard, and has the stronger rim. **B came out facing left from the model, so the file is mirrored in code.** **A's ties and face touch the canvas's left and right edges (bbox x 0 to 1023)**: if A is picked it needs a re-ask with more margin.
  - Shoulder (the stump where an arm attaches), estimated: A about (640, 590); B about (600, 560).
  - Hip (the flat cut where a leg attaches): A about (560, 835); B about (480, 850).
- `ninja-kunai.png` (1024 x 512): point right, ring pommel left. **Grip point about (320, 256)**; tip about (931, 256); ring centre about (130, 256).
- `ninja-limbs.png` (1536 x 1024): four pieces on one sheet, joint end at the top. Boxes (x0-x1, y0-y1): upper arm 153-333, 246-678; forearm with wrapped hand 525-656, 285-742; thigh 811-1004, 271-699; shin with split-toe foot 1200-1369, 303-691. Compared with the body they are large (the thigh is about 430 px against a torso 680 px tall), so the game scales them to about 0.45 (arms) and 0.7 to 0.8 (legs).
- Assembled by hand on the sheet: body A, limbs pasted in a crouch with the kunai in the front hand, large and at 110 px tall facing the ronin. It holds together at 110 px; the limbs are flatter and smoother than the body, so at large size the seams show a little. The limb pieces are a plain-silhouette look; drawing them in code would be a fair alternative.

## Cost and the brief

18 high-quality ronin images (8 kept, 10 discarded: the first tries showed fists, a ghost outline or a ground line, and a wind-up that came out as a forward thrust) plus the four ninja images came to about **US$2.85**, a little above the brief's US$2 to 2.60 because six poses needed a second try. The ledger total is now about **$73.5 of the $100 budget**.

**The brief:** nothing wrong found. One suggestion: it asks for "feet on one baseline" for every pose, which a lunge, a knock-back and a cut do not keep; the table above is by pose instead.

# Step 3: the ninja as four whole painted poses

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-36c.png (the four large with the kunai pasted in; the four bare; the four at 110 px on the red sky and moon facing the ronin at 150 px)

Files in `docs/art/candidates/ronin/`: `ninja-run-1.png`, `ninja-run-2.png`, `ninja-tell.png`, `ninja-strike.png`, each 1024 x 1024, transparent, facing right, whole figure with a clear margin (at least about 95 px each side), one man, one scale (the drawn size is the same in all four; use one scale for them, about 0.155 for 110 px). Closed fists, empty; a head-wrap knot with two short stubs; no long ties; scabbard across the back; eye slit dark.

## Pixel points (estimated by eye, good to about 20 px; measure again)

The kunai (`ninja-kunai.png`, grip at its (320, 256)) goes in the **near-side hand** (the fist on the viewer's side). Direction is a suggestion that reads well on the sheet; angles are clockwise from pointing right.

| File | Kunai grip (fist) | Kunai points | Knot (back of head) | Feet baseline |
| --- | --- | --- | --- | --- |
| ninja-run-1 | 340, 350 | back, 165 deg (left, slightly down) | 690, 195 | y 865 (back toe) |
| ninja-run-2 | 351, 314 | back, 165 deg | 651, 143 | y 882 (back toe) |
| ninja-tell | 328, 160 | up and forward, -30 deg (cocked behind the head) | 430, 215 | y 813 (both soles, about level) |
| ninja-strike | 965, 355 | forward, 0 deg (arm straight out) | 658, 275 | **airborne** (lowest pixel y 858, a trailing foot; no ground contact) |

Other fist: run-1 about (850, 410); run-2 about (905, 190 to 245 on the far arm); tell (free hand forward) about (809, 512); strike (free hand pulled back) about (130 to 200, 300 to 330 in a 1024 canvas, near the hip).

Note: in `ninja-strike` the thrust arm's fist is at x about 965, so a kunai pointing forward runs past the canvas edge (about 200 px). Draw the kunai outside the image rect, not clipped.

## What went wrong, and how these were made (the brief should know)

- **`background: transparent` gave hollow bodies.** Asked to paint a near-black figure on transparent, the model returned the outline and rim with the body alpha 0 (the figure looks fine on a dark ground but is a ghost on the red sky). Three tries, same result. What worked: **paint on a flat pure-green ground, no transparency flag**, then cut it out in code: the figure is the dark connected region (luminance under about 36, holes filled), and the rim is the model's own pale edge pixels around it, recoloured to `#f6cfba` by brightness; the model's fold lines are kept. **This is more code than step 2** (which stayed untouched), and the 1 to 2 px edge is slightly softer than the ronin's. Say so if the edge looks different at game size.
- **Pose prompts that said "opposite legs" or "airborne" came back as a copy of the first pose** (run-2 and strike, first tries). They needed the limbs described one by one (near leg, far leg, arm straight out at head height, "no running pose").
- **`ninja-run-2` is a weak second phase**: it is the same run with the foot positions a little different (the near thigh and shin swap places), not a clear opposite step. Played as a 2-frame loop it will read as a small shimmer rather than a stride. A third try was not made, to stay in the cost. If the stride matters, ask for one more run-2 from this one as the reference.
- The tell is a wide crouch with both feet planted, close to the brief; the cocked fist is behind the head and the free fist is out in front.

## Cost

Eight high-quality ninja images at about US$0.13 = **US$1.04** (four kept, four discarded). That is a little over the brief's US$0.80 to 1.20 only in that it sits at the top of it. Ledger total about **US$74.5 of the US$80 budget** (the ledger line, not the figure in the step 2 note, which counted against an older cap).

**The brief:** says "paint on a transparent ground"; for a near-black figure that gives hollow bodies, so the green-ground route above should be written in. Nothing else wrong found.

# Step 4: the new ninja-run-2 and ninja-reel

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-36d.png (run-1, the new run-2 and reel large with the kunai pasted in; the two run steps alternating at 110 px on the red sky, facing the ronin)

Written straight into `docs/art/final/ronin/` (copies in `candidates/ronin/`): `ninja-run-2.png` (**replaces** the weak one) and `ninja-reel.png` (new). 1024 x 1024, transparent, facing right, same method as step 3 (green ground, keyed in code; the stray ground shadow under the reel's foot was cut by hand-set rows), same drawn scale as the other ninja poses (use about 0.155 for 110 px).

**The flip test (run-1 against run-2 at 110 px, on the red sky):** it reads as a stride, not a shimmer. Run-1 is a low, crouched drive; run-2 is a high-knee phase: torso more upright, head about 20 px (at 110 px) higher, far leg forward with the knee at hip height and the shin hanging, near leg long and straight behind with the toe leaving the ground, arms swapped. The head bobs up and down between the two, which is what a run does. The first try was a near copy of run-1 (the model keeps the reference's pose) and was discarded; the second, described limb by limb as a high-knee drive, worked. **Note:** run-2 is more upright than the brief's "same run, opposite leg" because a silhouette cannot show which leg is near; a different phase was the only way to get a clear difference. If the crouch should match run-1 more closely, say so.

## Pixel points (estimated by eye, good to about 20 px; measure again)

| File | Kunai grip (fist) | Kunai points | Knot (back of head) | Feet baseline |
| --- | --- | --- | --- | --- |
| ninja-run-2 | 765, 228 (the near fist, forward and up in front of the chest; this is higher than the brief's "forward and low") | forward and up, -25 deg (clockwise from right) | 528, 125 | y 892 (back toe, just leaving the ground) |
| ninja-reel | 320, 185 (the near fist, flung up behind the head) | up and back, -125 deg | 240, 375 | y 817 (the planted heel, left foot; the other foot is in the air at about y 770) |

Other fist: run-2 far fist about (283, 335) behind the hip (a back-pointing kunai at 165 deg like run-1 also fits this hand); reel free fist about (205, 575), out and down on the left. Figure bounding boxes: run-2 x 256 to 788, y 90 to 892; reel x 180 to 923, y 164 to 817.

Notes for wiring:
- **The reel's top is high:** the raised fist is at y 164 and the kunai pointing up at -125 deg runs about 150 px above the canvas top at the sheet's scale. Draw the kunai outside the image rect, as with the strike.
- The reel's rim is the model's lime-tinted edge recoloured to `#f6cfba`, so it is a little thinner on the lower edges than on the run poses.
- Run-2's scabbard across the back is clear; the reel's is a short stub behind the head, partly hidden by the arm.

## Cost

Three high-quality images at about US$0.13 = **US$0.39** (one discarded). Ledger total about **US$74.91 of the US$80 budget**.

**The brief:** nothing wrong found. A tip worth writing into step 4's text: when the second phase of a cycle must differ in a silhouette, ask for a different *pose* (high knee against crouch), not for "opposite legs", which the model draws as a copy.

# Step 5: the painted shuriken (focus meter), three options

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-36e.png (each option large; then as the meter at 56 px top-left of the red sky: empty, three lit, six lit, each also at 3x; the lit wedges are painted on the sheet in code, a pale-gold wedge and soft glow over each lit point, clockwise from the top)

Files in `docs/art/candidates/ronin/`: `shuriken-A.png` (slim straight blades), `shuriken-B.png` (broad leaf blades), `shuriken-C.png` (curved hooked windmill blades); 1024 x 1024, transparent, centred, clear margin (at least about 65 px). Same method as step 3: flat green ground, cut out in code, green spill removed. No glow, colour or shadow in the paintings.

## Evenness (checked before showing)

Measured with the hole as the centre; tip radius and angle from straight up (clockwise), after centring and one correction. **The raw paintings had the two vertical points about 3 to 5% short, so each file is stretched vertically by 2.4% (A), 4.5% (B), 3% (C) in code; C is also turned 2.2 degrees.** This is the only edit; the edges are still the model's own.

| Option | Centre (x, y) | Outer radius (longest tip) | Tip radius spread | Points at angle (deg) : radius (px) |
| --- | --- | --- | --- | --- |
| A | 511.6, 512.4 | 435 | 2.8% (top tip 423, the rest 432 to 435) | 0:423, 60:433, 118:434, 179:435, 241:432, 299:433 |
| B | 512.5, 512.0 | 445 | 2.3% | 60:440, 119:442, 179:436, 240:445, 299:440, 359:435 |
| C | 511.9, 512.0 | 428 | 2.0% | 58:422, 120:428, 181:420, 243:426, 300:426, 357:419 |

**The first point is straight up in A (0 deg) and B (359 deg); in C the first hook tip is at 357 deg, so the blades sweep a little off the vertical: the tips are within 3 to 4 degrees of the 60-degree grid, the hooks lean clockwise.** Angles are within about 3 degrees of an exact 60-degree grid in A and B, about 4 in C. At 56 px (outer radius about 28 px) the length spread is under 1 px.

To light one point in the game: a wedge of 60 degrees centred on `i * 60` deg from straight up, clockwise, from the centre above; for C the glow should follow the blade's shape (mask the wedge by the painted alpha), because the hook leans past its wedge edge.

## Notes for the builder

- **The empty star is dark on a dark sky.** In the sheet's corner (the top of the game's night gradient, `#06020a`) the near-black steel is carried only by its pale rim; at 56 px A's thin rim reads as a faint star, B's and C's broader rims read better. The game's dark disc behind it (`rgba(8,8,16,.45)`) will not help; a slightly lighter disc or ring would. This is a finding, not a fix.
- The rim is the model's own warm line (cream to peach), not recoloured; C's is the strongest and most orange.
- The paintings have faint dark-grey fold or fuller lines (B has a pale ridge down each blade); they vanish at 56 px.
- Scale: for the star's outer diameter to be 56 px, draw the 1024 image at about 0.063 (radius about 28 px).

## Cost and the brief

Three medium images at about US$0.04 = **US$0.12**, none discarded. Ledger total **US$75.03 of the US$80 budget**. **The brief:** nothing wrong found. A tip for step 5's text: for evenness, a vertical stretch of a few percent in code fixes the model's habit of drawing the top and bottom points short.

# Step 6: a painted katana (three options) and a steadier ninja run

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-36f.png (the three katanas large and at a quarter size; each in the ronin's hands over `ronin-ready`, `ronin-cut-down` and `ronin-cut-across` at game size and at 2x; then the two new run poses large and flipped at 110 px against the ronin, with the old pump pair under them)

## Katana: `katana-A.png`, `-B`, `-C` in `docs/art/candidates/ronin/` (1536 x 512, transparent, tip right, grip left, edge down)

Painted on a flat green ground and cut out in code (despilled; the model's gold fittings recoloured to the pale rim `#f6cfba`). All three came out with the cutting edge on the convex, lower side and a clear angled tip. Points in each 1536 x 512 image (measured from the alpha, good to a few px):

| Option | Look | Grip centre | Guard (tsuba) | Tip | Pommel end |
| --- | --- | --- | --- | --- | --- |
| A | slender, classic, one soft fuller | 298, 255 | 474, 255 | 1413, 232 | 122, 256 |
| B | a touch broader, wavy temper line along the edge | 258, 253 | 442, 254 | 1459, 213 | 75, 255 |
| C | longest, deepest curve, thinnest | 250, 252 | 417, 255 | 1450, 207 | 84, 253 |

- Guard to tip is about 940 px (A), 1017 (B), 1033 (C): scale 0.09 gives an 85 px blade. On the sheet the scale is chosen per option so the guard-to-tip length is 85 px against a 150 px ronin; the whole sword is then about 115 px.
- Turn the sword about the **grip centre**. The grip is a diamond wrap; B and C's wrap is near-black with pale diamonds, A's is chunkier.
- **Finding: the blade is near-white and the moon is cream, so a blade drawn over the moon nearly disappears** (the first sheet had the ronin in front of the moon and the blade lost). The sheet therefore puts the moon behind his body so the blade crosses the red sky. In the game the blade will want to be kept off the moon or given a thin dark outline when it is over it. This is the game's call, not a fix.
- The paintings are less hand-drawn than the ronin: smoother, closer to a clean illustration, with a hint of metallic shading. At 85 px that is invisible. B's temper line is visible at 2x and gone at 1x.
- Grip points used for the ronin's hands on the sheet (my estimates, good to ~20 px): ready midpoint of its sleeves (500, 428), blade +8 deg; cut-down (740, 355), -30 deg; cut-across (760, 315), 0 deg. Angles in degrees, counter-clockwise from pointing right.

## Run: `ninja-run-1.png`, `ninja-run-2.png` (replace the pump pair in `docs/art/final/ronin/`; the old pair is `docs/art/candidates/ronin/ninja-run-1-pump.png` and `-2-pump.png`)

1024 x 1024, transparent, facing right, same man and scale as `ninja-tell` (about 0.155 for 110 px). Method as step 3 (green ground, keyed in code); the model's yellow-lime fold lines on run-2 were turned to faint dark grey so the fold lines match run-1.

In both: the **near arm is straight out in front at chest height, fist closed and empty; the far arm is tucked back at the hip; only the legs differ.** Run-1 is the low drive (near knee forward and bent, far leg straight back, pushing off). Run-2 is the high-knee phase (far knee up at hip height with the shin hanging, near leg long and straight back, toe leaving the ground), torso a little more upright.

**The forward fist is at the same point in both, 922, 375, because run-2 was moved 13 px left and 100 px down in code to put it there** (the model drew it 100 px higher in run-2). Flipped at 110 px on the sheet the fist stays level and the legs and head carry the stride; the head bobs and the feet drop with the leg change (about 20 px at 110 px). Both images moved 40 px left so the fist keeps a margin.

| File | Forward fist (kunai grip) | Kunai points | Knot | Far fist | Feet baseline |
| --- | --- | --- | --- | --- | --- |
| ninja-run-1 | 922, 375 | forward, 0 deg (a hair above horizontal is fine) | about 580, 265 | about 370, 415 | y 767 (back toe) |
| ninja-run-2 | 922, 375 | forward, 0 deg | about 565, 260 | about 377, 458 | y 904 (back toe, leaving the ground) |

Bounding boxes: run-1 x 86 to 922, y 242 to 767; run-2 x 136 to 922, y 218 to 904. The fist is at the right edge of the figure, the kunai runs on past it; draw it outside the image rect. The same tight-fist shape (the model closed it with a small thumb notch) is in both, so the kunai grip point is the same for either frame.

**For the builder:** the baselines differ by 137 px (about 21 px at 110 px) because run-2's legs reach lower with the fist pinned; anchor the pair by the **fist**, not by the feet, and let the body bob, or the aimed hand will move. The kunai and the near-hand line do not move at all this way.

## Cost and the brief

Three medium images (about US$0.08 each at the ledger's rate: a 1536 x 1024 medium costs about twice a 1024 square) and two high (US$0.18 each) = **US$0.59**, none discarded. Ledger total **US$75.62 of the US$80 budget**. **The brief:** the ledger rate for high is US$0.18 for an edit that returns about 4,500 output tokens, not the US$0.13 the earlier handoffs used; budget on that. Nothing else wrong. A tip for step 6's text: pinning a held fist in a pose pair cost nothing in code (a translation), and asking the model for a leg-only change with the reference as its start worked first time.

# Step 7: the ronin's fall

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-36g.png (`ronin-exposed`, `ronin-kneel`, `ronin-fallen`: large, then at 150 px on the red sky, the order they play in)

Written into `docs/art/final/ronin/` (copies in `candidates/ronin/`): `ronin-kneel.png`, `ronin-fallen.png`. 1024 x 1024, transparent, facing right. Same method as steps 3 to 6 (green ground, keyed in code), both references (`ronin-exposed`, `ronin-sheathe`) passed in. **Hands, no sword, empty scabbard at the hip.** Both first tries were kept; none discarded.

Checked at 150 px beside `ronin-exposed`: same man; hands visible and empty; the fallen pose has the hat on the roof in front of him, head bare with a topknot. `ronin-kneel` came out about 0.9 of the size of the others (its hat was small), so it is **scaled 1.12 in code** to match. The model drew a thin ground shadow under both; rows below the kneel's soles were cut (y 772), the fallen one keeps a faint dark fringe under the knees.

## Pixel points (by eye, good to about 20 px; measure again)

| File | Baseline y | Planted knee x | Figure bbox (x0-x1, y0-y1) | Notes |
| --- | --- | --- | --- | --- |
| ronin-kneel | 771 (soles and the shin on the roof) | about 390 | 105-877, 181-771 | near fist on the roof at about (860, 740); the far hand clutching his side is lost in the dark body, so it reads as a bent arm across the ribs |
| ronin-fallen | 808 (both knees and the hat) | about 330 (near knee) | 123-911, 188-808 | hat at x about 660-900, y 620-740, resting on its rim, a separate piece 100 px clear of his knees; topknot at about (520, 190) |

Wiring: anchor each by its baseline; the hat in `ronin-fallen` is part of the picture, so he must not draw his own hat in that pose, and the kneel keeps his.

## Cost and the brief

Two high-quality images at US$0.18 = **US$0.36**. Ledger total **US$75.98 of the US$120 budget**. **The brief:** nothing wrong found. `git pull origin <branch>` fails in a fresh container whose local branch is older than the remote; fetch and branch from `FETCH_HEAD` instead.
