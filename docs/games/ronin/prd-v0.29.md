# Ronin v0.29: the smith, first step: three ladders of swords

Status: locked 2026-12-09. The designer's words, in order (`concept-v2.md`, 2026-12-08, from "the sword smith" on): "i think we need a sword smith"; "swords and masks or hats are the right aesthetics because they don't affect play"; "you need a certain number of seals and or untouched or bloodless to unlock, its cumulative though you dont have to wait and purchase you just have to accumulate to unlock"; "it should also change the line you draw when cutting"; "we also need to show whats needed and there should probably be different ladders yeah like the earth ladder the white ladder and red ladder"; "the secret ladder should be revealed only once you have achieved your first bloodless or untouched"; "I think one ladder at a time"; on the painted wares, "I like this and you can go with this"; and on building it in steps, swords first, "I agree this is good".

This step is the smith with **swords only**. Head pieces need him repainted bare-headed (a later art pack and step); the secret ladder's pieces are not chosen yet. Both are left out here, and the screen is made so they can be added.

What is true today (`RULES.md`): he carries one katana, a separate painted piece laid at his hands in every pose (`katana`, `katana-sheathed`); a cut draws a thin pale arc; nothing in the game can be chosen or worn.

## What the player gets

1. **A way in from the road.** A word button SMITH on the road, beside LESSON, in the same manner. (A painted forge standing on the road itself needs new art; the simplest way in now.) It opens the smith; BACK there returns to the road.
2. **The smith's screen** (after the sketch `sketches/smith-b.png`): the painted forge behind (`docs/art/candidates/ronin/forge.png`); him standing at the left, large, holding the sword he wears; the ladders' marks in a row at the top (earth, white, red: a brushed ring in each ladder's colour); **one ladder shown at a time**, its swords large, plain at the bottom and wilder as they rise, each on its own row. No words but BACK's mark. Nothing where a right thumb rests; every target at least 44 px at 874x402, and usable at 667x375.
3. **A sword is open or not.** An open sword is shown in full; a tap on it makes it the one he wears, at once: it appears in his hands on this screen, a sample of its cut line is drawn across the foot of the screen, and the choice is saved. A sword not yet open is shown dimmed, with **what it asks for** beside it: small pictures of the seals it needs (the game's own seal art), each lit when held and dim when not. A tap on it shakes it, and nothing else. No numbers, no words.
4. **Nothing is spent.** A sword opens for good the moment the save holds what it asks for, counted over all nights; a deeper seal counts as the shallower ones of its side.
5. **The ladders and what each rung asks** (data, the designer's to tune; from `docs/art/candidates/ronin/`, Packs 48 to 50):

   | Rung | Earth (asks for seals of any kind, counted over all nights) | White (mercy) | Red (blood) |
   | --- | --- | --- | --- |
   | 1 | his katana: his from the start | `sword50-w0` the bamboo practice sword: WIND on one night | `sword48-r1` red scabbard: SWORD on one night |
   | 2 | `sword50-e5` the wooden sword: 1 seal | `sword48-w1` white scabbard: WIND on two | `sword48-r2` toothed blade: BLOOD on two |
   | 3 | `sword49-e2` the wanderer's: 2 | `sword49-w2` ice blade: LIGHT on one | `sword48-r3` flame blade: FIRE on one |
   | 4 | `sword50-e6` the pilgrim's staff: 3 | `sword49-w3` ice shard: LIGHT on two | `sword48-r4` burning iron: FIRE on three |
   | 5 | `sword50-e7` the ancient straight sword: 5 | `sword49-w4` crystal branch: VOID on one | |
   | 6 | `sword49-e4` folded steel: 7 | `sword50-w5` moonstone: VOID on two | |
   | 7 | `sword50-e8` black stone: 9 | `sword50-w6` blade of light: VOID on four | |

   Earth's needs are shown as that many small earth-coloured rings, lit one for each seal held. (`sword49-e3`, the great long katana, is left out: it differs from his own only in length.)
6. **He fights with the sword he wears.** From night 2 on, in every pose and in bullet time, the chosen sword is drawn where his katana is today, sheathed and drawn, at its own length (a longer sword is longer; a stroke is judged by the finger's path, never the blade, so play is unchanged). Night 1 is the brush night and is untouched. The story's paintings and the dawn scene keep his own katana. Pale swords get a thin dark edge so they read on the moon; dark ones a thin pale edge so they read on his robe.
7. **The sword changes the line a cut draws** (after the samples `mark48-red.png`, `mark49-white.png`, `mark49-earth.png`, `mark50-*.png`, drawn in code, not as images): one family a ladder, stronger each rung. Earth: ink, from a thin line to a heavy brushed stroke with spatter. Red: a red ribbon, then a torn burning edge, then fire with falling embers. White: a dry pale clack for the practice sword, then a fine frost line, then standing crystals, then a soft glow with drifting motes. The first rung of red and white keeps today's thin pale arc. The line is a look only: it never hides a man's hand, steel or a lit edge in bullet time, and the frame time does not suffer.
8. **The secret ladder is not there:** no mark, no empty row. (Its mark appears with a later step.)

## The save

Version 12: `wear: { sword: 'e1' }` added by `migrate`; every older save keeps all it holds and wears his katana.

## Assets

The builder prepares game assets from the candidates named above (cut each sword's sheathed and drawn halves, trim, add the edge line, convert to webp) into `games/ronin/assets/`, and the forge, and adds them to the service worker's list. The seal art is already in the game. If a sword's image fails to load he carries his katana; if the forge fails the screen is drawn on the road's dark.

## Out of bounds

Head pieces, back pieces, the secret ladder's pieces; a painted forge on the road; new paintings; anything in how a stroke is judged; night 1; the story's paintings; sound.

## Open questions, with the simplest answer taken

- The way in: a word button on the road.
- Earth counts seals of any kind (so it rewards playing at all); white and red count their own.
- Where his sword's hilt sits in each pose: his katana's anchor today, every sword laid by its grip.

## Acceptance (real taps and strokes, literals)

- A fresh save: the road shows SMITH; it opens the smith; earth is shown, his katana worn and the only open sword; every other sword dim with its needs dim; a tap on a dim sword changes nothing in the save; BACK returns to the road.
- Each ladder's mark shows that ladder; no fourth mark is drawn, with or without a secret held.
- A save holding WIND on night 1: the practice sword is open, the white scabbard shows one of two seals lit; a tap on the practice sword wears it: `wear.sword` saved, shown in his hands, its line sampled; after a reload it is still worn.
- For three saves (seals of red to FIRE on three nights; white to VOID on four; nine seals of any kind) every sword of that ladder is open.
- In a fight on night 2 at 844x390 and 667x375, wearing each of five different swords (one of each family and the two longest): its image is drawn in the ready pose and in the cut, a stroke through a man's body and a stroke to a hand judge exactly as with his katana (the same calls and the same number), and the replay hash of `journey.mjs`'s night is unchanged with his katana worn.
- Night 1 with any sword worn: the brush, as today.
- The cut line: for each family a stroke leaves that family's line (read from the game's own record of what it drew, and a still of each in `frames-v29/`); `tools/perf.mjs` on a fight wearing the top red sword is within 1 ms of the same fight wearing his katana.
- An old v11 save loads with everything kept and `wear.sword` his katana.
- `journey`, `road`, `title`, `story`, `memories`, `tellings`, `night`, `ways`, `verify-balance`, `verify-j-save`, `verify-b-save`, `pace`, `verify-v54-replay`, `bullet`, `kills`, `lesson` pass, moved to the new truth only where they pinned the save version or the road's buttons, and named; `RULES.md` gains a section for the smith and section 17 the new save (`node tools/codemap.mjs ronin --check` passes); `npm run smoke` exits 0 (the landing runs the whole suite).
- Stills and GIFs in `docs/games/ronin/frames-v29/`: the smith's screen on each ladder at both phone sizes; a tap wearing a sword; a fight with the flame blade and with the crystal branch.
