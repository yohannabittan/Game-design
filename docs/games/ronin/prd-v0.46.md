# Ronin v0.46: the men seen through vengeance: oni masks, shadows, haze

Status: **locked 2026-12-26.** Sketched twice in the real game (`sketches/demons/`: `levels.jpg`, then `levels-oni.jpg`, `masks-oni.jpg`, and the two throwaway patches) and steered by the designer each time; their words are in `story.md`. The masks are painted (Art Pack 62, `docs/art/HANDOFF-ronin-pack62.md`; Pack 67 adds the shogun's other two poses and two masks again). The designer, of the masks: "I think the masks look great and we can use a mix of masks", and on 2026-12-26: add them, then the friends' release.

## What the player gets

As the night's number goes down the red road, he stops seeing men.

- **EARTH:** the men as today.
- **SWORD:** the first unease: their eyes go out, a trace of a mask shows at the brow, and a larger pale shadow of each man rises behind him.
- **BLOOD:** the mask is on: horns, a heavy brow, red eyes.
- **FIRE:** the mask whole, tusks, eyes like coals, the red moon.
- **Each kind of fighter wears its own painted mask,** made to sit on that kind's head, hat or helmet as worn, not stuck on. **A mix:** each kind has two masks (A and B) and each man wears one of them, settled when he is made and the same every time that night is played. **No flames on the men** at any level.
- **The shogun on his balcony has a demon form of his own** on the palace night, from BLOOD down: seated, raising his fan and pointing, in the place of his three plain paintings.
- **His sight:** the place melts into red haze. No narrowing of the view.
- **The mercy road gets nothing new:** seeing clearly is the circles on their hands that LIGHT already gives.
- The look follows the level as the number moves, as his own look does: it eases over, never snaps.

## The pictures

- Masks: `docs/art/candidates/ronin/masks/mask-<kind>-{A,B}.png` (swordsman, halberdier, ninja, brute, armoured, heavy), and for the halberdier and the heavy Pack 67's `-C`, `-D` if its handoff says they read better at game size than A and B (the orchestrator puts the chosen pairs into `games/ronin/assets/` as small `.webp` files before the build starts, and names them in the brief).
- Seating: the Pack 62 handoff's table places each mask on its kind's walk painting; drawn about 1.4 times that size, which is what made them read at game size (`masks/game-size-1.4x.png`). The other poses turn and tilt the head: `sketches/demons/sketch-oni.patch` holds a table of every painting's head (centre, radius, tilt) read off the paintings, to start from.
- Where a mask lies over the man's own body its red edge is painted near-black, or it draws a line across his head (the handoff's "worn, not stuck on").
- The shogun: `masks/lord-oni-A.png` (seated), and Pack 67's `lord-oni-raise.png`, `lord-oni-point.png`, each made to stand exactly in the plain pose's place.

## What must hold (from the sketches' faults)

- The things a stroke is judged on are as readable at FIRE as at EARTH: each man's weapon, his weapon hand, his wind-up, a thrown kunai. The hand keeps a mark of its own that cannot be mistaken for the swing's or the parry's glint.
- The wind-up has a signal that still works when the eyes are always lit.
- A shadow never passes for a man: paler than any man, no eyes, feet or weapon, never over another man's body, fading as FIRE nears.
- The haze never dims a man, and never turns the shogun to a smudge. The shogun's fan reads as clearly in his demon form as in the plain one: the raise and the point are signals.
- Each look is prepared once per painting and level, as his own rings are, and what is kept prepared is bounded (a phone's canvas memory is not): nothing is read back from a canvas or rebuilt in a frame. The phone's frame time at FIRE on the pass and in the palace is no worse than today.
- A man's hit areas do not change: the mask and the horns are looks only. **The same night played with the same strokes gives the same events, frame for frame, with the look on and off.**
- Bullet time, stasis, the dawn's replay, the lesson and the duel show the men by the same rule or stay as today; none shows a half-drawn mask or a mask without its man.

## The switch

TUNE gets `demon look: on / off` (on by default; off draws the men as in v0.45). It is for the designer to compare, and for the check above.

## Not in this build

Any change to how a stroke is judged, to the number, to the save, or to the mercy road. The vengeance ending as it plays (the shogun beheaded, the fight with himself, the mirror) is a later build.

## Acceptance

1. At EARTH, and at every level of the mercy road, a night's frames are the same as v0.45's.
2. At SWORD, BLOOD and FIRE each of the six kinds wears its own mask in walk, guard, wind-up, strike and reel, seated on the head in every pose (no mask floating beside a turned or tilted head), on both facings.
3. Among several men of one kind both of that kind's masks are seen, and the same man wears the same mask whenever that night is replayed.
4. No flame is drawn on any man at any level.
5. At FIRE: the weapon, the weapon hand's mark, the wind-up's signal and a kunai in the air are each visible on every kind (stills side by side with EARTH), and the hand's mark is a different shape or colour from the swing's and the parry's glint.
6. A shadow is drawn only at the levels the look gives it, behind its man, never over another man, and is gone at FIRE.
7. With the haze at its strongest no man is paler or lower in contrast than at EARTH, and on the palace night the shogun and his fan are clearly seen in all three poses.
8. On the palace night from BLOOD down the shogun is drawn in his demon form in all three poses, seated exactly where the plain one sits; above BLOOD he is the plain man.
9. The same scripted night (strokes through the input path) logs the same events with `demon look` on and off, at EARTH, BLOOD and FIRE.
10. Nothing is prepared inside a frame once a look has been shown; the number of prepared pictures kept has a stated ceiling that a full palace night at FIRE stays under.
11. `tools/perf.mjs` on the pass and the palace at FIRE with stasis holding a crowd: reported beside the same run with the look off (reported, not thresholded on the rig).
12. The switch in TUNE turns the whole look off and on within a night.
13. The lesson, the duel, bullet time, stasis and the dawn's replay each show whole men by the rule above.

Stills in `docs/games/ronin/frames-v46/`: each kind at the four levels in walk, wind-up and strike; a crowd on the pass and in the palace at SWORD, BLOOD and FIRE; the shogun's three poses plain and demon; one GIF of a FIRE fight.
