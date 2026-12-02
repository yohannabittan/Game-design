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

# Step 1b: the second round, radial geometry in a ring, painted

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-39b.png (allow a minute after the push). Each variant: the seven at 240 px in ladder order, then at 64 px and 28 px on the dark red ground; at the bottom, dawn mocks with fire and with void at 64 px for R1, R2, R3.

Files `seal-<name>-R1.png`, `-R2`, `-R3` (21, 1024 x 1024 RGBA, keyed from green as in step 1), in `candidates.json` as `pack39b`. Medium, gpt-image-2, about US$0.96; the ledger total, recomputed from its rows, is US$89.47 of 120. Nothing was drawn in code; the sheet, the keying and the scaling are code.

## The three variants (they differ in feeling)

- **R1, austere and spare.** Flat matte lacquer, a heavy plain ring, few large shapes. Three commas (sword) become hooked, toothed blades (blood) and then a six-horned star with the blades inside (fire). Wind's three curls become a yin-yang with the curl still in its curve (light), then a square and circle through each other with a seven-circle rosette (void). The family at 28 px: the clearest ring silhouettes. Void's square is the busiest thing in it and gets crowded by the curls it kept.
- **R2, rich and ornamental (bronze-mirror).** The same ladders inside a mirror-back border of bosses and rays, red like carved lacquer, ivory like cast metal. The most "want to own" up close, and the least readable small: at 28 px every seal is a textured disc, and sword, blood and fire differ only by the centre. Its ground inside the ring is filled (the model painted a disc, not a hollow ring), and earth's disc is dark red and bronze, so it sits as a plate on the night ground.
- **R3, wild and brushed.** One open ring stroke, ragged edges, flung ink. The wheels turn most visibly here, and fire's six blades read as a star with the most life. Its void is the weakest of the three void seals (the square and rosette are small in a big ring), and the ring is open in places, so the family silhouette is the loosest.

## Growth, and what fails at 28 px

- Level 2 and 3 were painted from the level before as the reference, so each keeps the one before and turns the same way. It works best in R1 and R3 (the same wheel gets fiercer). In R2 the three levels of mercy share the border and differ only inside it; the growth is there at 240 px and gone at 28.
- **Fails at 28 px:** blood in every variant looks like sword (teeth are 2 px); in R1 and R3 fire is told apart by its star outline, in R2 not at all. Light is told from wind by its S-shaped dark half in R1 and R3, not in R2. Void is told from wind by being busier, which only just works. Earth is solid in R1 (heavy rim, black mountain) and R3, and a plate in R2.
- **Light inside the dawn mock:** all three void seals are legible at 64 px beside the moon. R1's is the cleanest.
- Colours are close to the brief (red near `#c8242b`, ivory near `#fdf0e1`); R2's reds and earth's bronze are the model's lacquer and metal, a little off the brief's flat colours.
- **No written characters** appeared. Nothing is drawn after any series: the motifs are the three-comma crest, the yin-yang, a circle-and-square with interlocked circles, a six-horned star, a Fuji mountain.

## How they were made

`images/generations` for wind, sword and earth, then `images/edits` with the previous level as the reference for light, void, blood and fire, medium, 1024 x 1024, a flat pure green ground keyed in code (as step 1). The variant's prose came first in each prompt ("austere and spare", "like the back of an old bronze mirror", "a few wild strokes of a loaded brush"), then the motif, then the colour, then the ground; full prompts are in the ledger. One call (blood R2) returned an empty response and was repeated once; that call was not charged to the ledger.

My leaning: **R1 for the family at small size** (ring silhouettes, flat colour), with R3's fire and R2's border as things to borrow if the designer wants more ornament on level 3 only. Step 2 should paint the picked ladder at high quality from its own medium seal as the reference, and thicken the teeth on blood so it parts from sword at 28 px.

# Step 1c: the third round, three corrections in two manners

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-39c.png (allow a minute after the push). Two rows, R1 (austere) and R3 (wild, brushed): the seven large in ladder order, then at 64 px and 28 px on the dark red ground, then the alternates, then six dawn mocks (fire, light and void at 64 px, R1 on top, R3 below).

Files `seal-<name>-R1b.png` and `-R3b.png`, all seven in each (1024 x 1024 RGBA), in `candidates.json` as `pack39c`. **Repainted: light, void, fire.** **Kept as they were** (copied from 1b under the new names so each row is complete): sword, blood, earth, wind. Alternates: `seal-fire-R1b-alt.png`, `-R3b-alt.png` and `seal-void-R1b-alt.png`, `-R3b-alt.png`. 12 paintings, medium, gpt-image-2, US$0.60; the ledger total, recomputed from its rows, is US$92.05 of 120. Nothing drawn in code; the sheet, keying and scaling are code. No written characters.

## The three corrections

- **light is a true yin-yang.** Painted from the new row's wind as the reference, in the same hand: two turning halves, one pale ink and one the open ground, each with a dot of the other. At 28 px it is the one seal on the sheet nobody could take for anything else, in both manners. Wind's three curls and light's two halves turn the same way inside the same ring; the step from three to two is plain.
- **void is the emptiest seal and the most beautiful for it.** One open ring and nothing inside (painted from light as the reference with "the yin-yang is gone"). R1's ring is a heavy even stroke; R3's is an open brushed enso with flung ink at the gap. It is the largest quiet shape on the sheet and the clearest at 28 px. The alternate keeps a hairline square laid through the circle: it is lovely at 240 px and gone below 64, so **the ring alone is the seal**, as the brief allowed. The ladder now reads three curls, two halves, one ring.
- **fire is a six-pointed star.** The row's fire is a six-pointed star with long curved horns reaching past it to the ring, the three small hooked blades at its heart. The star is what the eye counts, at 64 px and at 28 px, in both manners; it no longer reads as a wheel and shares nothing with any three-bladed design. Two caveats for the designer's eye. (1) The star is drawn the kagome way, two interlaced triangles, so it also reads as a hexagram; if that is unwelcome, take the **plain-star alternate** (six sharp straight horns, no triangle lines), which is the most legible fire of all at 28 px but loses the hooked blades at the heart and some of the growth from blood. (2) My two other tries (six curved horns radiating with nothing joining them) turned into a pinwheel, a wheel again, and were dropped (ledger: discarded; shown on the sheet only as "not kept").

## What is left small

- At 28 px the row's blood still looks like sword (the teeth are 2 px), as in 1b; the next session should make the blood's hooked blades heavier if it matters.
- Earth in R3 has a ragged rim that gets thin at 28; R1's is cleaner.
- R1's light and void are both big pale shapes; beside each other on the journey screen they differ clearly (a split disc, an empty ring).

## How they were made

`images/edits` with the previous level of the same row as the reference (composited on flat pure green): light from wind, void from light, fire from blood; the manner's prose first ("austere and spare" or "a few wild strokes of a loaded brush"), then the reference line ("keep its ring and its exact manner of painting, so this is the same hand"), then the motif, then the colour and the green ground (full prompts in the ledger). Keyed in code as in step 1. My leaning: **R1 for the family at small size, R3 for the one you would want to hold**; either now has the three corrections.

# Step 1d: the last corrections (blood, fire, void), brushed only

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-39d.png (allow a minute after the push). Top: the seven in R3 in ladder order, then at 64 px and 28 px on the night ground; the other takes (void b and c, blood alt, two fire alts); five dawn mocks (fire, fire alt, and the three voids) with the seal at 64 px where the code icon was.

Files `seal-<name>-R3c.png` for all seven (1024 x 1024 RGBA), `seal-void-R3c-a`, `-b`, `-c`, and alternates `seal-blood-R3c-alt.png`, `seal-fire-R3c-alt.png`, `-alt2.png`, in `candidates.json` as `pack39d`. **Repainted: blood, fire, void (three).** **Kept** (copied from R3b under the new name): sword, earth, wind, light. 9 paintings, medium, gpt-image-2, US$0.45; ledger total US$92.50 of 120. Nothing drawn in code; the sheet, keying and scaling are code. No written characters.

## The three corrections

- **blood is plainly more than sword: five claws.** Painted from sword R3 as the reference. Sword is three calm round commas with a disc; blood is five long hooked blades with saw teeth on their inner edges, and their tips break out through the ring so the outline is torn in five places. At 28 px sword is a round ring with three fat commas and blood is a spiky pinwheel: different silhouettes, which they were not before. The alternate has six thicker claws and an even rougher outline; I preferred five because fire then has clearly more.
- **fire is a wheel of ten horns, not a star.** Painted from the new blood. Ten tapering sickle horns sweep clockwise round a small centre, overlapping like a turning flower, and the ring itself is torn into flame tongues turning the same way. No triangles, no straight lines, so nothing of a six-pointed star; ten arms against blood's five keeps it far from any three-bladed series design. The ladder now counts three, five, ten. Alternates: twelve slender horns (finer, with a small flame in the centre; busier at 28) and eight broad fan blades (bolder, the closest of the three to blood).
- **void keeps its emptiness and gets a climax, three takes.** All painted from the R3 ring (b from light).
  - **(a) radiant** (the seal on the row): the empty ring with fine brushed rays breaking outward all round it, nothing inside. It is the only void with an outline of its own at 28 px, but its rays are hairlines, so at 28 they soften into a rough edge.
  - **(b) the last trace:** the empty ring with a ghost of the yin-yang as pale smoke, nearly gone. Lovely at 240 px and invisible at 64; at small size it is the plain ring again. The first try had no visible ghost (discarded, ledger); the retry has.
  - **(c) gold:** the ring in gold leaf over a soft white glow that fills the inside and bleeds past the ring, trailing light at the brush end. The strongest at 28 px and the one that most belongs to void's dawn (white, glowing, halo); the cost is that its inside is lit rather than empty, and it is gold in a family of ivory, so it would have to be the one seal in gold. If the glow should keep the ground showing through, say so and I will repaint with the glow outside the ring only.

## Small and left over

- Earth in R3 still has a thin ragged rim at 28 px (as in 1c).
- The dawn mocks cover the old code icon with ground from just above it, so a few pixels of the dawn art are patched; the sheet is a mock, not the game.
- My leaning: blood five, fire ten; for void, **(c) if the designer will accept one gold seal**, otherwise (a).

## How they were made

`images/edits`, medium, 1024 x 1024, with the previous level (or, for blood, sword R3; for void, R3's ring or light) composited on flat green as the reference: R3's manner prose first, then "keep its ring and its exact manner of painting, so this is the same hand", then the motif with the counts (five claws; ten horns; and for void the halo, the ghost or the gold), then the colour and the green ground (full prompts in the ledger). Keyed in code as in step 1. The model followed the counts exactly when they were written as words and said "not a star, no triangles"; the earlier "six horns" wording is what had produced the hexagram.
