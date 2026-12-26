# Ronin v0.45: the story told by road: his own voice, a few panels at every dawn, the confession, three endings

Status: **locked 2026-12-26.** Built from `ronin-v73`. The story is the designer's, worked out in conversation on 2026-12-22 and 2026-12-25 and kept in their own words in `story.md` ("The story, seen two ways" down to "Not more of the past"). **Every word the game speaks is in `script.md`**: the section "Draft 2: what he feels at each dawn" (the sixth pass, approved stop by stop: "Yes much better, write the other stops like that", then the notes in "The voice") and, for the lines under the opening's and the stops' older pictures, sections 1 to 3. The pictures are Art Packs 61, 63, 64, 65 and 66, put into `games/ronin/assets/` by the orchestrator before the build starts; a few are placeholders that the orchestrator swaps by file name at landing. The designer, 2026-12-25, going to sleep: "Perfect build the other things you need to build tonight."

No stroke, no number, no power and no night's waves change. This is the story's telling only, and the save.

## What the player gets

1. **He speaks as "I".** Every caption of the story is his own voice: the opening's thirteen pictures, each stop's arrival picture, the line before each night. (The lesson's and the duel's instructions are orders to the player and stay as they are; the death poems are already his.)
2. **One line before each night, the same on every road** (the three-way lines of `script.md` section 1 are not used): 1 AFTER ALL THESE YEARS, THEY HAVE FOUND ME. 2 THE BOY WOULD BE A MAN BY NOW. 3 SOMETHING IN THAT CUT FEELS FAMILIAR. 4 THE ROAD GOES DOWN INTO THE WORLD. 5 THE GATE I MARCHED OUT OF, TO WAR. 6 (the palace) THE HALL I WAS SENT FROM. 7 (the theatre) THE STAGE IS EMPTY. THE PLAY GOES ON.
3. **At every night's won dawn, what he feels, on the road he just walked.** After the dawn has shown its character and its seal, and before its buttons wake, a short run of panels in the game's panel manner (the painting, his words brushed under it, a tap turns it, as night 4's dawn panels work today):
   - **the balanced road (the night won at EARTH): one panel;**
   - **the mercy road (won at WIND or deeper): three panels;**
   - **the vengeance road (won at SWORD or deeper): three panels;**
   each panel its own picture and its own sentences, exactly as `script.md`'s table gives them (a table cell's three parts, split at " / ", are the three panels; an earth cell is one panel holding all its sentences). Stops: the forest, the pass, the road down, the city gate, the theatre. A reading plays at a dawn the first time that night is won on that road, and never again by itself; it is kept in that stop's memory, where the readings earned can be read again.
   - **The first night is the brush** and has one voice: its lines ("They came up to my waterfall...") open the long scene the first won dawn already plays, before the past returns; and as that scene shows him unwrap the sword, the three lines of `script.md`'s note ("Twenty years the sword has slept in its cloth..."). The thirteen pictures' captions are `script.md` section 2, plain; their mercy and vengeance captions are the tellings of that memory, as today.
   - **The gate's mercy panels** are for a player who has heard the confession (item 5); one who has not gets the earth panel there, and the mercy panels the first time the gate is won on mercy after hearing it.
4. **The crest leaves the story.** Night 4's moment at a fallen sword (the slowing, the dark closing in, YOU KNOW THIS CREST.), THE CREST memory, and the crest drawn on swords are removed. Swords that fall on that road may still lie there as before, bare.
5. **The first student's duel tells the truth, or nothing.** The four pictures of HIS STUDENTS no longer play at night 4's dawn. They play the first time his duel is won by sparing him (the white victory), as his confession: his four lines in quotation marks, then the ronin's three (`script.md`, "The first student spared"). The first time the duel is won by cutting him down, one panel (`duel-fallen`) with the three lines of "The first student cut down". Both are kept in one memory at the road down, as its mercy and vengeance readings; a player who has neither has no such memory yet.
6. **Three endings at the palace's won dawn,** each the first time it is earned, each kept as a memory at the palace:
   - **won on mercy: THE BRUSH**: `end-mercy-1` to `end-mercy-5` with the mercy lines of "The endings' words" (the fourth picture has no words);
   - **won on vengeance: THE MIRROR**, in this build as panels only (the played ending, the shogun beheaded and the fight against himself, is a later build): `end-venge-1`, `end-venge-3`, `end-venge-4`, `end-venge-5`, with the vengeance lines, the last picture carrying the three-line poem set as the death poems are;
   - **won at EARTH: THE QUESTION**: `end-earth-1`, `past-hall`, `past-road-3`, `past-road-4`, with the earth lines (the second picture has no words).
   **After any ending, small, under its last panel:** how many of the three are still unfound: "2 ENDINGS LEFT TO DISCOVER.", "1 ENDING LEFT TO DISCOVER.", "ALL THREE ENDINGS FOUND."
7. **The memories on the road and the count on the title follow:** the hermitage (TWENTY YEARS AGO), the forest, the pass, the road down, the first student (when earned), the gate, the theatre, the palace's arrival picture, and the three endings. Each stop's memory opens on its arrival picture and line (`script.md` section 3, plain; its mercy and vengeance captions as tellings, as today) and then holds the dawn readings earned there, each readable again. The title's "N OF M" counts memories as today, with the new total.

## How it is built

- **All words in data,** beside `STORY` and `PAST`: copied from `script.md` letter for letter (the script's "(D)" marks are not text). The game's captions are brushed capitals: these lines are set in capitals too, unless a still shows they cannot be read that way at 667x375, in which case say so and choose.
- **Long lines must be readable:** a panel's words run to about 150 characters. Wrap them under the painting in up to three or four lines at a size that reads on the smallest phone, the painting made a little smaller if it must be; nothing may run off the stage or under the notch. Stills decide.
- **Which road:** the level the night was won on (`lv` of the result: 0 earth, above 0 mercy, below 0 vengeance). Night 1 can only be earth or mercy and has one voice.
- **Memories and tellings:** reuse `MEMS`, `TELL`, `tellOpen` and the scroll's reader; a dawn reading is a telling with its own panels. Which readings a save holds is saved.
- **The save** goes to version 15 with a `migrate`: an older save keeps every memory it had except THE CREST (dropped quietly); `dawn4Seen` no longer grants anything by itself; a save whose first student was already spared or cut down (the duel's saved record) holds that reading of his memory without replaying it; a night that already holds a seal does not replay its dawn reading by itself for seals earned before this build, but its readings are open in its memory by the seals it holds (any mercy-side seal opens the mercy reading, any red-side seal the vengeance reading, EARTH or any won night the earth reading); an ending is granted only by winning the palace from now on.
- **Assets:** the new pictures are in `games/ronin/assets/` as `.webp` at 1152 x 768, named `forest-earth-1`, `forest-mercy-1..3`, `forest-venge-1..3`, the same for `pass-`, `down-`, `gate-`, `theatre-`, and `duel-fallen`, `end-mercy-1..5`, `end-venge-1`, `end-venge-3`, `end-venge-4`, `end-venge-5`, `end-earth-1`. Load them as the other story paintings are loaded (late, never blocking a night), and add them to `sw.js`'s list. A picture that fails to load shows its words alone, as the crest's did.
- **The friends' card** at a won dawn waits until the panels have been turned.

## Not in this build

The vengeance ending as it plays (the shogun beheaded, the boss battle against an oni of his own shape, the screen breaking); the men seen as monsters (`prd-v0.46.md`); three-way lines before the night; the student's weapon opened by mercy; the theatre as a play of the tellings.

## Acceptance (real taps through the input path, literals; at 874x402 with a notch (62/62/20), 844x390 and 667x375)

1. No caption of the story says "YOU" or "YOUR": the opening's thirteen, the six arrival pictures, the seven night lines.
2. Night 2 won at EARTH, at WIND and at SWORD (three saves): each dawn plays that road's panels, one, three and three, with the script's exact words and that road's own pictures; won again on the same road, none play; won on another road, that road's play.
3. The same at the pass, the road down, the gate and the theatre. At the gate on mercy without the confession: the earth panel.
4. Night 1's first won dawn: the first-night lines before the past, the thirteen pictures with their "I" captions, the three lines as he unwraps the sword; nothing else of that scene changes.
5. Night 4: no crest moment on any sword; no dawn panels of the students; the night ends as any other.
6. The duel won by sparing: the four pictures with the student's quoted lines, then the ronin's three; won by cutting him down: `duel-fallen` and its three lines; each once; both readings then in the memory at the road down.
7. The palace won on mercy, on vengeance and at EARTH: each ending's pictures and words, then the count; with one found "2 ENDINGS LEFT TO DISCOVER.", with all three "ALL THREE ENDINGS FOUND."
8. Every panel's words are whole, inside the stage and clear of the notch at the three sizes; a still of the longest panel (the pass's second mercy panel) at each size.
9. The road: each stop's scroll opens its memory with the arrival picture and then the readings earned, and only those; the title's count is right for a fresh save, a save with everything earned, and a version-14 save migrated.
10. A version-14 save (every night sealed on both sides, the crest seen, night 4's dawn seen, the duel won by sparing) loads into version 15 with no memory lost but THE CREST, the confession held, no dawn replaying by itself, no ending held; a fresh save boots to the lesson as before; the release channel's save the same.
11. The friends' card and the dawn's AGAIN and JOURNEY behave as v0.44 left them once the panels are turned; a second finger and the upright card as v0.43 left them, during panels too.
12. `RULES.md` (sections 2, 10 to 14, 17) and `CODEMAP.md` updated; stills of one dawn on each road at each size, the confession, each ending's last panel with its count, and the road-down memory open on its readings, in `docs/games/ronin/frames-v45/`.
