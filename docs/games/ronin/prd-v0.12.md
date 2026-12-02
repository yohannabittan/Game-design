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

## 8. Part B, after A: the dawn (section 3)

The regard, the draw and its ringing note, the candle's flame cut, the sheath; in the dark, `flashback-1` brushed in; his young face running like wet ink into his old one; the hat's shadow; then the night's character. Watched, not played; in full the first time night 1 is cleared.

