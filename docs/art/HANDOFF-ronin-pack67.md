# Pack 67: the shogun's demon form in his other two poses, and two masks again (2026-12-26)

Candidates only; nothing is wired and nothing final was touched.

**Sheet:** `docs/art/candidates/ronin/masks/sheet-67.jpg` (https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/masks/sheet-67.jpg).

## The shogun
- `masks/lord-oni-raise.png`, `masks/lord-oni-point.png`: 1024 x 1024 RGBA, each standing in its plain pose's place (same seat width, centre and bottom row).
- **The head is `lord-oni-A`'s own pixels**, so the demon does not change between poses. Painted poses came out with the head about a quarter smaller. So `point` is the game's `lord-point.png` with A's head put on in code (fan and arm as the plain pose).
- **`raise` differs from the plain pose in one way:** the arm is held up and out wide, not straight up, because A's left horn would have crossed the fan. The fan is clear of everything. It sits further left than in `lord-raise.png`, so check anything that is placed at the fan.

## The four masks
`masks/mask-halberdier-{C,D}.png`, `masks/mask-heavy-{C,D}.png`: 512 x 512 RGBA. C and D of the halberdier are **tilted forward in code** (35 and 30 degrees) so the beard or tusks reach past the chest into the open under the brim; hanging straight down they were lost on his black body.

| mask | at game size |
| --- | --- |
| heavy-C | **reads**: two horns clear the mane, tusks forward |
| heavy-D | **reads, the clearest**: a V of horns opening forward |
| halberdier-C | reads modestly: a pointed beard juts out under the brim; better than A or B |
| halberdier-D | reads modestly: two forward tusks, clear at twice game size, faint at 1x |

**Suggested pairs:** heavy C + D; halberdier C + D. The halberdier is still the weakest kind: his hat leaves little room.

## Seating
The same table as Pack 62, on the 1024 walk painting. **"Side" is the 1x size, to be drawn about 1.4 times that, scaled about the eye.**

| mask | side | corner x, y | eye x, y | mask eye x, y |
| --- | --- | --- | --- | --- |
| halberdier-C | 210 | 418, 192 | 482, 270 | 157, 191 |
| halberdier-D | 208 | 420, 196 | 482, 270 | 152, 181 |
| heavy-C | 220 | 486, -8 | 578, 120 | 213, 299 |
| heavy-D | 230 | 493, 8 | 578, 120 | 190, 249 |

## For wiring
- **The heavy's new horns go above the top of his painting** at 1.4 times: up to 47 px (C) and 23 px (D) above y = 0 on `heavy-walk`. The prepared picture needs headroom (60 px or more; more in poses where the head is higher), or the horns are cut off flat.
- As in Pack 62: where a mask lies over the man's body, paint its red edge near-black.
- Only the walk paintings were seated. On the halberdier the tilt is baked into the file, so a pose's head tilt is added to it.

## Cost
7 pictures, about US$0.90: 3 shogun poses at US$0.22 (the raise was painted again with the arm wide; the first raise and the point pictures were not used) and 4 masks at US$0.06. Nothing was refused. Ledger total: **US$131.36**.

## The brief
- No stop line for the whole ledger is stated for this pack; only the pack's own US$1.30 was checked.
- The old `Total:` line was US$0.04 above the sum of the rows; it is now the sum of the rows with a dollar figure.
