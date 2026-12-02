# PRD v0.12: Ronin, the first night at the hermitage (a draft)

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.12 |
| Date | 2026-12-01 |
| Status | **locked 2026-12-02.** The designer approved the scene ("That sounds great") and its art, and asked on 2026-12-02 whether it was in. Built in two parts: A, the place and the brush (sections 1, 2 and 5); B, the dawn (section 3), after A has landed. |

**Why.** The designer: "what's missing right now is narrative: why should I care, who am I, why should I play." The story (`story.md`) answers it, and its first scene is theirs: "the first level should actually be a far away hidden house in the mountains. Maybe he lives by himself in a grotto next to a waterfall"; "he's painting in his cave, he's a bit older. Then ninjas appear and you defeat them with your brush. At the end of the night you get the katana from its hiding place, and you flash back to long ago when you spared the enemy." And: "we keep the flashback short at first, and then over time discover additional pieces." Today the game opens on a rooftop with a sword and no reason. The sketch they liked: `sketches/ronin-road/hermitage.png` ("I like these sketches a lot, they're very cool").

## 1. The place

Night 1 is no longer a rooftop. It is **his hermitage: a hidden home on a rock shelf beside a tall waterfall, in the mountains, at night.** The waterfall and its mist catch the moon and are a second pale light in the picture; one warm lamp marks his home. The fight is the same fight on the same ground line: they come along the path from either side, climb up out of the gorge over the front edge, and drop from the rocks above (the three arrivals the roof already has). The moon and the sky stay drawn in code behind the painting (the moon is the balance's light on the later nights).

## 2. The brush

- He begins the night kneeling at his painting. When the first man comes he stands with **the brush in his hands where the katana would be**: one new piece in the same painted hands.
- **The brush is bloodless.** A stroke on a weapon hand disarms as ever. A stroke that meets steel is stopped as ever. A kunai cut from the air is a parry as ever. A stroke across a man's body leaves a slash of black ink across him and puts him down: he does not get up, and no blood is drawn. Ink flies where blood would.
- The first lesson's steps happen here, in this place, with the brush (they are already bloodless in spirit; "cut him" becomes marking him).

## 3. The dawn, the katana, the first piece of the past

- **He takes it from where he put it** (the designer: "if the sword is put away in this hole, it would be good to retrieve it from the hole, to connect with the story"). At dawn he kneels at the cleft in the rock beside his door, the same cleft as in `past-road-4.png`; for a breath the panel of the young man laying it there is brushed in; then his old hands draw it out, still wrapped in its cloth (`katana-wrapped.png`), and he unwinds the cloth.
- At dawn he goes to where the katana has been hidden all these years and takes it up. The designer: "Maybe he should be wary of the sword when he picks it up, slowly looking at it with respect, and then he pulls it out of the scabbard quickly and it rings beautifully, and then he cuts the flame of a candle and puts it back in his sheath, showing his still well-honed mastery."
  - **Wary, slow:** he holds it sheathed across both hands and looks at it, a long beat, nothing else moving but the candle's flame.
  - **Then fast:** the draw, in a blink, and the steel rings (one clear synthesised note that hangs in the air).
  - **The flame is cut:** one stroke through the candle's flame; the top of the flame parts from the wick and drifts up, and the candle goes out. **He does it; the player watches** (the designer, asked whether the stroke should be the player's own: "Watch him, it's cinematic"). No input is asked for during the scene; a touch skips nothing the first time and skips it on later plays.
  - **Back in the sheath,** slow again, and the click. In the dark that the candle leaves, the past is brushed.
  - The player should feel that this is when killing becomes possible: the first red in the game comes on the next night.
- Then a few seconds of the past, as an ink painting brushed before the player's eyes: a dying man's request, a boy spared. Only that. His students' part in that night is kept for a later night (`story.md`).
- **The way back to the present is his face.** The designer: "Also, we can have his face in the flashback melt away into his current face, showing he's aged." The flashback's last image is his young face, brushed in ink; the ink runs, as wet ink does, and what it leaves is the same face grown old. It is the only time the game shows his face: everywhere else he is a silhouette under a hat. Then the hat's shadow falls across it and he is the silhouette again.
- Then the night's character, as every dawn.

## 4. The art (all painted; Art Pack 38)

In `docs/art/final/ronin/`, with points and boxes in `docs/art/HANDOFF-ronin-pack38.md`: the place in three registered layers (`hermitage-back`, `hermitage-home`, `hermitage-ground`); `brush` and `brush-tassel`; `katana-sheathed`; `ronin-regard`; `flashback-1`; `face-young` and `face-old`; and the moon already in the game. (The brush's head came out thicker than the designer's pick; it is used as it is and may be repainted slimmer later, the same piece.)

## 5. Settled for the build (2026-12-02; the orchestrator's defaults, which the designer saw twice and did not change, with one made safer)

1. **The first night keeps its number, and can only rise.** A man put down in ink moves it by nothing; a hand and a parry move it as on any night. So the first night ends on earth or on void's side, never on fire's: the first red comes with the sword. (This replaces the draft's separate "ink" seal: nothing new to collect, and no seal already earned is taken away. Fire-side seals earned on night 1 before this build stay in the save and on the journey as they are.)
2. **It is night 1 itself, every time it is played,** always fought with the brush. The lesson's guided steps play the first time only, as today.
3. **The dawn's scene plays in full the first time night 1 is cleared;** afterwards the katana in a breath and no flashback, and a touch skips.

## 5b. Part A in detail: the place, the brush, the kneeling start

- **The place** is drawn from its three layers on night 1 (the fight, the first lesson, and night 1's dawn), with the game's sky and painted moon behind. The ground line is where the roof's floor was. The three arrivals use what is painted: the level path from the left and the open shelf from the right; up over the shelf's front edge out of the gorge; down from the ledge above his home (and from the rocks at the far left). Nobody arrives through his home or the falls. If the painting leaves an arrival with nowhere to come from, say so rather than have a man appear from nothing.
- **The falls move:** a slow shimmer down the pale water and a drift of mist at its foot, in code, cheap (prepared strips, not per-pixel work).
- **His lamp is warm and flickers a little.** His home is behind the fight; no fighter is ever hidden by it.
- **The brush** is in his hands in every pose where the katana was, placed at the same grip; its tassel swings as his sash does. Its stroke leaves a trail of black ink, and ink flies where blood would.
- **The brush's rules** (section 2): a hand disarms; steel stops it; a kunai cut from the air is a parry; a stroke across a body puts the man down with a slash of black ink across him, whole, no split, no blood. The call-out for a man put down in ink is **MARKED**, in black ink with no tick. BEHEADED and BUTCHERED cannot happen on this night. Bullet time marks hand and body (no head mark); a body marked is put down in ink.
- **The counts** on this night read "marked" and "went home".
- **His look** follows the number on void's side as on any night; the fire side never shows.
- **He begins kneeling at his painting** (the kneeling pose, a sheet of paper and an ink stone before him, the brush in his hand), and stands as the first man comes into view. No input is lost while he rises.
- **The dawn of night 1, until part B lands,** is the dawn as it is today, at the hermitage.

## 5c. Men in front of the dark (added 2026-12-02, after the first build's frames)

The first build made a thrower on the right wind up at the end of the open shelf, about 95 from him, because further out he stood black against the black cliff and his home. At the kunai's speed that leaves about a third of a second to cut it, on the night a new player meets first. That is undone:

- A man in front of the cliff or his home is lit by the lamp: a warm rim along his outline (the lamp's colour, strongest near the lamp and the lit window, never weaker than plainly readable at phone size), on every pose, his kunai included. The means are the builder's; the shadow night already rims men in the dark.
- With that, men on the right wind up at the same distance as men on the left. No arrival point makes a kunai's flight shorter than it is on the other nights.
- A kunai in flight in front of the dark is as readable as one against the sky.
- Acceptance: a still of a thrower wound up on the right at the usual distance, readable at 667x375; a check that a right-side thrower's wind-up distance on night 1 equals the left side's; the frame's draw count stated.

## 6. Scope fence

Not in v0.12: the other places (the pass, the village, the city), the journey screen as a road, the story's line before each night, later pieces of the flashback, bosses, powers.

## 7. Acceptance, part A

1. Night 1, its dawn and the first lesson are at the hermitage at 844x390 and 667x375; nights 2 to 4 are unchanged; no console errors.
2. Every fighter on night 1 arrives from a place the painting shows, and is seen against the sky or the falls for the whole of his wind-up (stills of each arrival).
3. With the brush: a hand disarms; steel stops the stroke; a kunai cut from the air parries; a body stroke puts the man down in ink, whole and bloodless, with MARKED in black and no tick; the number never goes below 0 on night 1.
4. No BEHEADED or BUTCHERED on night 1; bullet time shows no head mark there and resolves in ink.
5. He kneels at the start and is standing, able to cut, by the time the first man can be reached.
6. The brush sits in his fist in every pose, facing both ways; the tassel swings; the trail is black.
7. Frame time: what a night-1 frame does for the place is a few image draws from prepared layers (say how many, and how the falls move).
8. A save from before loads unchanged, with any fire-side seal on night 1 still there.
9. With the place's images blocked, night 1 is drawn as the rooftop it was and plays.
10. `npm run check ronin` and `npm run smoke` pass. From the real game in `frames-v12/`: `hermitage.gif` (the kneeling start and twenty seconds of the fight), `brush.png` (him in each pose with the brush), `arrivals.png`.

## 8. Part B, after A: the dawn (section 3). Locked 2026-12-02

The designer, after playing the lesson and night 1 at the hermitage (2026-12-02): "it's very nice and fun and well explained... it's missing the narrative with the panels". This is the first of it.

**The scene, in order** (revised 2026-12-02 on the designer's word: "I think it's missing a little bit of context", then their own list: "twenty years ago; our main character is shown as an exalted samurai, master of his clan; then a war rages; then they take the fight to the enemy's palace; and there's the promise from the enemy to take his own life in exchange for his son's safety; then the samurai takes off the insignia, leaves and goes into the wilderness; and puts the sword away"). It plays when night 1 is cleared, after the fight's last man and before the night's character is brushed. The past first, then the bridge, then the present:

1. The light changes toward dawn; he walks to the cleft in the rock beside his door and kneels. The scene darkens around him.
2. The scene darkens to the paper of his paintings.
3. **The past, thirteen panels brushed in one after another** (revised again 2026-12-02: the designer asked for "the old ones in their correct order", for the waterfall, and said "we could choose to have one small caption per panel"). A list in the code, each entry an image, a hold in seconds and an optional caption; a panel whose image is missing is left out and the rest still play. Full panels hold about 2.6 s; the three travelling panels (8 to 10) about 1.6 s each, as one walk.

   | | Image | What it is | Draft caption (the designer's to change) |
   | --- | --- | --- | --- |
   | 1 | `past-master` | the exalted master of his clan | TWENTY YEARS AGO. THE FIRST SWORD OF A GREAT HOUSE. |
   | 2 | `past-war` | a war rages | THEN WAR. |
   | 3 | `past-assault` | the fight taken to the enemy's palace | YOU CARRIED IT TO THEIR GATES. |
   | 4 | `flashback-1` | the enemy lord's promise | A FATHER OFFERED HIS LIFE FOR HIS SON'S. |
   | 5 | `past-notices` | he notices the boy | THE BOY WAS WATCHING. |
   | 6 | `past-death` | the shogun prepares | (none) |
   | 6b | `past-fallen` | the shogun lies in his blood as the samurai leaves (new, Art Pack 38 step 7; the designer: "he's not obviously the shogun and doesn't obviously give up his life. There should be one panel where he's lying in his blood... when the samurai leaves") | HE KEPT HIS WORD. |
   | 7 | `past-insignia` | he tears off the insignia | YOU KEPT YOURS. IT COST YOU YOUR NAME. |
   | 8 | `past-wilderness` | into the wilderness | YOU WALKED UNTIL THE ROADS ENDED. |
   | 9 | `past-road-1` | the pass | (none) |
   | 10 | `past-road-2` | the forest | (none) |
   | 11 | `past-road-3` | he finds the waterfall | WHERE THE WATER FALLS, YOU STOPPED. |
   | 12 | `past-road-4` | he puts the sword away | AND LAID THE SWORD TO REST. |

   **Captions:** one small line beneath the panel in the game's lettering, pale, brushed in just after the panel and gone with it; never over the painting. One switch in `TUNING` turns all captions off (then only "TWENTY YEARS AGO" is brushed, alone, before the first panel). The words live in one table so they can be changed without touching the scene. Nothing with his students in it (`past-students`, `past-disarm`, `past-punished`, `past-vow`) is in this scene.
4. **The bridge is his face:** `face-young.png` appears in ink, the ink runs downward like wet ink and what remains is `face-old.png`; then the hat's shadow falls across it and it is gone. We are back at the cleft, in the present.
5. His hands draw out the wrapped sword (`katana-wrapped.png`), from the same cleft the last panel showed; the cloth is unwound (the wrapped sword gives way to `katana-sheathed.png`; cloth falling is enough).
6. **The regard:** he holds it sheathed across both open hands (`ronin-regard.png`) and looks at it. A long beat, about two seconds, nothing moving but a candle's flame and the falls.
7. **The draw:** in a blink, to a cut pose, with one clear ringing note that hangs (synthesised, in the game's sound module; no sample).
8. **The flame is cut:** the top of the candle's flame parts from the wick and drifts up; the candle goes out.
9. **The sheath:** slow, and a click.
10. Then the night's character and seal, as every dawn.

**Rules.**
- Watched, not played: no input is asked for. The first time night 1 is cleared a touch skips nothing; on later clears the scene is shortened to steps 7 to 9 (the draw, the flame, the sheath; about three seconds) and a touch skips even that. Whether it has been seen in full is saved (a new field; bump the save version and migrate; an old save has not seen it).
- No words on screen during the scene but the panels' captions.
- The whole scene, first time, is about 48 seconds (it was 18 to 25 before the designer's fuller telling). Every duration in `TUNING`.
- The pause button is hidden during the scene; if the page is hidden mid-scene it resumes where it was.
- With the images of the present part missing (the wrapped and sheathed sword, the regard), the scene is skipped whole and the dawn is as today; a missing panel or face is only left out.
- **A panel is "brushed in"** by one small presenter (an image revealed by a soft brush-stroke wipe over a second or so, held, faded) that the next build reuses for the other nights' panels: write it to take an image and durations, nothing specific to this scene.
- The images are prepared at their drawn size ahead of time; the scene adds no full-screen draws beyond the panel itself. WebP, the scene's art under 1.2 MB together (fourteen ink images; grey ink on paper compresses well; 874 px wide is enough), listed in `sw.js`.
- **The dawn's seal is drawn larger** now that it is a painting: about 64 stage units (it is 36), its name beneath it as now, on every night.

- **The title shows no number.** Under RONIN on the title there is a shuriken and a number (the most men marked in one bullet time, `bestBT`): a leftover from when the game kept score. The designer: "I am also curious why it says 5 shurikens under Ronin on the main menu." It is no longer drawn (the saved value is kept).

**Scope fence.** No change to the fight, the balance or the seals a night earns. Nights 2 to 4 get no scene yet (their panels are the next build). The candle exists only in this scene.

**Acceptance, part B.**
1. `docs/games/ronin/frames-v12/dawn-scene.gif` (the whole scene, first time, under 4 MB; shrink the frame size before dropping frames) and `dawn-scene.jpg` (a contact sheet, one still per step and per panel, at 844x390).
2. First clear of night 1 on a fresh save: the scene plays in full, touches do nothing, then the character and seal. Second clear: the short form, and a touch skips it.
3. A save from before (version 6) loads, keeps everything, and has not seen the scene.
4. With the scene's images blocked: no scene, dawn as before, no errors but the blocked requests.
5. Hidden page mid-scene, then shown: the scene continues; nothing stuck.
6. "Again" and "journey" at the dawn after the scene work; night 2 started straight after is the sword night as ever.
7. The ringing note plays once (state how it is made); no sound overlaps the dawn's own.
8. The title shows RONIN and "tap to begin" and no number, on a save that holds a best bullet time.
9. `npm run check ronin` and `npm run smoke` pass.
