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
