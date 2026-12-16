# Handoff: Ronin Pack 57, the men's walk as three paintings each

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-57.png (1560 x 3600; each man: walk, walk2, walk3 at game size and at 2x over the road down's place). **GIF:** `docs/art/candidates/ronin/walk-57.gif` (the five in a row, 1, 2, 3, 2 at 8 frames a second, in place; 1300 x 230).

Ten finals in `docs/art/final/ronin/`: `<man>-walk2.png` and `<man>-walk3.png` for swordsman, spearman, brute, armoured, heavy. All 1024 x 1024 RGBA, same canvas and facing as the first walk. **All five men have three paintings; none was left with one.** Cost **US$1.20** (15 pictures at US$0.08, medium, gpt-image-2; ledger now US$114.82, stop line US$116 not reached). Key worked, no refusals.

## How the fists were kept still
The model repainted each man from his first walk (on green) and kept the upper body very nearly the same, but not to the pixel. So in code: key the new painting, register it (best match above the belt: scale 1.00 and offset 0 for nearly all), then **replace everything above the belt line with the original painting's own pixels** (feathered over about 26 px) and set the feet's lowest row to the original's. Head, arms and fists are therefore the original's, not repainted. The brute's low fist hangs below the belt, so for him a small rectangle round that arm is also kept from the original. Belt rows used: swordsman 430, spearman 560, brute 480 (+ arm rectangle x 715-1024, y 470-612), armoured 450, heavy 600.

## Measured (code, alpha > 128, centroid within 46 px of the game's own `FPOSE` walk fist points)
| Man | Files | Weapon fist moved (walk2, walk3) | Other fist | Head moved | Body rise | Feet's lowest row |
| --- | --- | --- | --- | --- | --- | --- |
| swordsman | walk2, walk3 | 0.0, 0.0 px | (one fist point) | 0, 0 | 0 px | 967 in all three |
| spearman | walk2, walk3 | 0.0, 0.0 | 0.0, 0.0 | 0, 0 | 0 | 951 |
| brute | walk2, walk3 | 0.0, 0.0 | 0.4, 0.1 | 0, 0 | 0 | 925 |
| armoured | walk2, walk3 | 0.0, 0.0 | 0.0, 0.0 | 0, 0 | 0 | 903 |
| heavy | walk2, walk3 | 0.0, 0.0 | 0.0, 0.0 | 0, 0 | 0 | 972 |

All far inside the 3 px limit. **The body's rise is 0 px by design:** the brief says the fists stay exactly put, so the upper body is not lifted; the passing pose reads as higher because its legs are straight under him (the figure's box is the same top and bottom). The game can add a small bob itself if it wants one. The existing `FPOSE` points for `walk` (`kn`, `by`, `top`, `ox`, `eye`) hold unchanged for `walk2` and `walk3`; the figure box in x changes with the legs (walk2 is narrow).

## What does not read, plainly
- **Brute's walk3 is nearly the walk1 stance again** (silhouette differs by only about 4,300 px against 15,000 to 42,000 for the others; the back foot's heel is lifted). He is seen near front-on, so swapping legs barely shows. I used the one further try the brief allows and it did the same. The loop 1, 2, 3, 2 still reads as a heavy plod with a passing step, but his frames 1 and 3 are close.
- **Brute's walk2 has two tiny edge ticks** by the belt and under the arm, where the kept original meets the new trousers.
- **Heavy:** the long coat hides the legs, so the three differ mostly in the ragged hem and the feet; the stride in walk3 is shorter than walk1's.
- **Swordsman and armoured walk3 are a little narrower than walk1**, not as wide.
- **Spearman walk2** has a thin stray rim line between the legs.
- The sheet's game-size tiles use scale 0.19 for every man (the spearman's own 150 px over 788 px); the other men's in-game scales may differ.
- The GIF walks in place; the sliding is the game's.

## Process notes
- Three first responses were lost when I ran calls in parallel into one scratch file (charged, never seen); asked again, all in the ledger. One spearman walk3 came back mirrored (facing left) and was discarded; asking "facing right, never mirrored" fixed it.
- **The brief:** `docs/art/BRIEF.md` says nothing about running calls in parallel; give each call its own output file. Pillow plus scipy was needed for keying (`pip install --user scipy` for `/usr/bin/python3.13`).
