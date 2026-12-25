# Pack 62: Ronin oni masks and the shogun's demon form (2026-12-25)

Candidates only; nothing is wired and nothing final was touched.

**Sheet:** `docs/art/candidates/ronin/masks/sheet-62.jpg` (https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/masks/sheet-62.jpg). **Also look at** `masks/game-size-1.4x.png`: the masks drawn 1.4 times larger on the men at game size (A left, B right).

## Made
- `masks/mask-<kind>-{A,B}.png` for swordsman, halberdier, ninja, brute, armoured, heavy: 512 x 512 RGBA, mask alone, facing right, eye holes transparent, near-black with pale carved lines and a red edge.
- `masks/lord-oni-{A,B}.png`: 1024 x 1024 RGBA, repainted from `lord-seated`, scaled in code so the seat is the same width, centre and bottom row, so it can stand in its place. A: flame crown, bull horns, wild mane. B: fan of blades, tall S horns, long mane.
- Nothing was refused. 14 pictures, no retries.

## What reads at game size (fighter about 110 px)
At the size the sheet seats them, **mostly only the lit eye reads**. The masks sit inside black heads, hats and hoods, so their horns do not break the outline.

| Kind | As on the sheet | At 1.4 times |
| --- | --- | --- |
| swordsman | A reads (horns above the head); B faintly | A and B read; A better |
| halberdier | neither; only the eye | **still neither**: the hat takes the horns. A's swept horns barely show |
| ninja | neither | A reads (two horns back); B's long nose barely |
| brute | B faintly (side horns); A's stubs vanish | B reads; A does not |
| armoured | neither; B's crescent merges with the crest | B reads faintly; A's beak changes the profile |
| heavy | neither; lost in the hood and mane | A faintly (curved horns); B's points faintly |
| shogun | **both read strongly**; A the clearest | |

**My picks:** swordsman A, halberdier B (beard and teeth, up close), ninja A, brute B, armoured B, heavy A, shogun A.
**Proposed for the build:** draw the masks about 1.4 times the sheet's size. If that is not enough, the halberdier and heavy need a repaint with horns made to clear the hat and hood (two or four pictures, about US$0.25).

## Seating used on the sheet
All numbers are on the 1024 x 1024 walk painting (ninja: `ninja-run-1`). "Side" is the size the whole 512 mask file is drawn at; "corner" its top left; "eye" the point that was lit; "mask eye" the same point inside the 512 file.

| mask | side | corner x, y | eye x, y | mask eye x, y |
| --- | --- | --- | --- | --- |
| swordsman-A | 201 | 435, 49 | 538, 162 | 262, 288 |
| swordsman-B | 196 | 430, 64 | 538, 162 | 282, 256 |
| halberdier-A | 159 | 371, 209 | 482, 270 | 358, 198 |
| halberdier-B | 147 | 391, 224 | 472, 272 | 282, 166 |
| ninja-A | 143 | 584, 226 | 682, 305 | 352, 282 |
| ninja-B | 143 | 605, 243 | 678, 302 | 262, 212 |
| brute-A | 203 | 449, 67 | 566, 158 | 294, 230 |
| brute-B | 204 | 448, 71 | 560, 158 | 282, 218 |
| armoured-A | 201 | 482, 100 | 590, 200 | 275, 256 |
| armoured-B | 212 | 463, 100 | 590, 200 | 307, 243 |
| heavy-A | 238 | 416, 19 | 580, 118 | 352, 212 |
| heavy-B | 227 | 406, 11 | 574, 122 | 378, 250 |

## For wiring
- **Worn, not stuck on:** where a mask lies over the man's own body, its red edge was painted near-black (body = painting alpha above 200, shrunk 4 px). Do the same when preparing each look, or the edge draws a line across the head.
- The orange eye on the sheet is a stand-in for the game's light.
- Only the walk paintings were seated. Guard, tell, strike and reel heads turn and tilt, so each pose needs its own position (and perhaps angle).
- Brute B and halberdier B are turned more toward the viewer than the others.
- The shogun's other two poses (`lord-raise`, `lord-point`) are still to be made from the picked design.

## Cost
14 pictures, about US$1.16 (12 masks at US$0.06, medium; 2 shoguns at US$0.22, high). Ledger total is in `docs/assets-ledger.md` and was under the US$126 stop line.

## The brief
- `gpt-image-1.5` no longer exists on the account. I used `gpt-image-2`, which has no transparency, so every picture was painted on flat green and keyed in code (the recent Ronin packs' method). `docs/art/LEARNINGS.md` still recommends 1.5.
- `docs/games/ronin/style.md`, which the pack cites, does not exist. I described the manner from the fighters' finals.
- `candidates.json` entry `pack62` uses paths under `masks/`; I did not check that the in-game ART tab follows subfolders.
