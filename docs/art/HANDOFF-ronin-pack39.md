# Handoff: Ronin Pack 39, the seven seals (step 1, the designs)

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-39.png (allow a minute after the push). For each direction: the seven at 250 px in ladder order (sword, blood, fire | earth | wind, light, void), then the seven at 64 px and 28 px on the game's dark red ground, then two dawn mocks (fire and void, on `frames-v10/dawn.png`) with each direction's seal at 64 px where the code icon was.

Files: `seal-<name>-A.png`, `-B`, `-C` in `docs/art/candidates/ronin/` (21 files, 1024 x 1024 RGBA, the seal centred, filling about 80%, no ground). `candidates.json` has them as pack 39. 21 images, medium, gpt-image-2, about US$0.95 (ledger total US$86.53 with the moons; budget US$120).

## How growth was made (the part the designer asked for)

Level 1 of each way (sword, wind) and earth were painted fresh. **Level 2 and 3 were painted from the level before as the reference** (`images/edits`): blood from sword, fire from blood, light from wind, void from light, each prompt saying "the same seal, everything kept, only added to, larger and fiercer". That is why each ladder is one seal becoming more: same blade, same curl, same frame.

| Way | 1 | 2 | 3 |
| --- | --- | --- | --- |
| blood | a bare blade | the blade running with blood, drips falling | the bloodied blade in a wreath of flame, the largest seal |
| mercy | one curl of wind | rays of light break through the curl | the curl resolved into a great open ring with a halo of rays |
| earth | a low mountain, alone | | |

Size grows too: level 1 sits small in its frame, level 3 fills the canvas, so the outline gets bigger and more ragged as the way deepens.

## Which fail at 28 px, and why

- **sword and blood are the same seal at 28 px in all three directions.** The drips and the red running down the blade are 2 to 4 px on a 1024 painting; at 28 they vanish. They separate at 64. If the pick keeps this ladder, the level-1 blade should be thicker, and the blood on level 2 should be a heavy dark mass, not drips.
- **earth fails in B and C** (black on the dark red ground, and in B and C the rim is lost in the texture). In A its thin pale rim keeps a ring you can see; it is still the weakest of A's seven. Earth wants a pale disc or a stronger rim behind it, or the game can give it a lighter plate.
- **fire and void read best everywhere:** fire's ragged flame outline and void's burst of rays are the two silhouettes nobody could confuse. Wind and light are told apart by outline (smooth spiral against spoked wheel) at 28 in A and B; in C the light's rays are broken and it reads close to wind.
- **B (stamps) loses the most at 28:** the frame is a box in every seal, so only the filling tells them apart, and the rough ink speckle becomes noise.
- **A (crests) is the one that is a family at the smallest size**: every outline is a ring, and they differ by what is added to the ring. **C (brushed) is the most beautiful large and the weakest small** (thin strokes, no frame, no common silhouette).

My leaning, for the designer's pick: **A**, then thicken level 1 and 2 of the blood way and give earth a rim or plate; C's fire (a tall flame) and void (a spiked sun) are lovely and could be borrowed.

## How they were made, and what to tell the next session

- Method as Pack 36/38: `images/generations` and `images/edits`, gpt-image-2, medium, 1024 x 1024, a flat pure green ground, keyed in code (`d = g - max(r, b)`, alpha `1 - (d - 12) / 188`, colour unmixed, green capped, alpha under 0.08 set to 0). Frames of A and B are hollow (the inside of the ring is transparent): the game's ground shows through.
- **No written characters** were asked for and none came out. Colours came out close to the brief (red near `#c8242b`, ivory near `#fdf0e1`); the earth's rim is the model's, not exactly `#f6cfba`.
- **Edits from the previous level keep the family together** far better than three independent prompts would. Use it again for step 2.
- The model drew the stamps' speckle itself; it does read as uneven ink at 250 px.
- Nothing is copied from a real crest: motifs are a blade, a spiral, a mountain, flames, rays.
- **Step 2** (at high quality) should paint each picked seal from its own medium candidate as the reference, so it is the same seal.
- **The brief:** the model name (gpt-image-2) is still out of date in the brief and the ledger's header.
