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
