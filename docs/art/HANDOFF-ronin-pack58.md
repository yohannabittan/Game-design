# Handoff: Ronin Pack 58, one pose of him taking something to his mouth

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-58.png (1788 x 1508; `ronin-ready` and `ronin-eat` at game size over the forest's place, and at 3x).

**File:** `docs/art/final/ronin/ronin-eat.png`, **1024 x 1024 RGBA**, same canvas, facing, rim and manner as `ronin-ready`. One try, kept; no refusal. Cost **US$0.08** (medium, gpt-image-2, `images/edits` with `ronin-ready` on flat green as the reference; ledger now US$114.90, stop line US$116.50 not reached). Keyed from green, despilled, registered in code to `ronin-ready` (scale 1.01, offset -9, -9; 1,131 px mismatch below row 640; feet's lowest row 981, the same as `ronin-ready`).

## Base point and scale
As `ronin-ready` gives them: `fx: 509, by: 981`, scale `T.paint.ronin` (0.161). His feet, hem and robe below the belt match `ronin-ready` closely (the legs and feet were kept in the prompt), so `RP.ready`'s `fx`/`by` hold. Opaque bounds x 299 to 725, y 37 to 981 (ready: x 296 to 725, y 49 to 981).

## What the painting shows
He stands as in ready; head tipped back under the hat, face lifted, lips just open; his **left hand (the near one) is raised to his mouth, fist closed, empty**; the other arm hangs with a plain closed fist. **No sword, no scabbard, no blood, no writing.**

## Measured (code for bounds, the points read off a 2x crop, so within about 5 px)
| What | Value (painting px) |
| --- | --- |
| Hand at his mouth (the fist; its box) | x 510 to 580, y 75 to 125, centre about **(545, 100)** |
| Where the glow goes (the lips, where the fist meets the face) | about **(518, 102)** |
| Hanging fist (his right, where the game lays the sword on his fist) | about **(397, 525)**; the sleeve's tatters end near y 505 |
| Hat (RP `hat` box format `[cx, cy, w, h, deg]`, eyeballed from the cone's apex (515, 37), left rim corner (350, 212)) | `[[432, 125, 240, 80, -47]]` |
| Eye point (his face is in shadow under the brim; the line of the brow) | about **(492, 92)** |
| Opaque bounds | x 299 to 725, y 37 to 981 |

## What does not read, plainly
- **The hat tips a long way back** (the cone points up-right at about 47 degrees), more than "tipped back"; it reads as a man drinking from the sky and hides nothing, but it is the biggest change from `ready`'s hat. If the game's hat boxes are used for a hit or a lean, use the box above, not `ready`'s.
- **His face is a silhouette**: lips and chin are only a few pixels of rim. At game size (0.161) the fist at the mouth reads, the lips do not.
- **The painting's hand is empty** as asked; nothing dark and small is drawn in it.
- **The far arm's sleeve (raised) is wide with tatters** and the near arm's sleeve hangs in `ready`'s shape; the belt and sash are a little higher than in `ready`.
- Hat, head and raised arm were repainted, not kept from `ready`; only the lower body matches.

## Process notes
- Used `pip install --user scipy` for `/usr/bin/python3.13`, run **without** `-I` (the `-I` flag ignores user site packages, so scipy is not found; the brief says to use `-I`). The brief's Pillow note could add that.
- The sheet's game-size tiles place him with his feet at the forest's ground (y 326, x 437 of 874 x 402), as `stage.ground` and `stage.ronin` give; the 3x row crops the same place.
