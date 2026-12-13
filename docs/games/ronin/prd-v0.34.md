# Ronin v0.34: the deep looks

Status: locked 2026-12-13. The designer, of today's looks: "the current one looks like I'm covered in candles"; "I am also not a fan of the bloody spatter effect on the character"; of the sketches: "making the outline burn is interesting and looks better"; "Particle black is my favorite so far"; "Mirror can sound good let's try"; "the black flames are good but ... too chaotic for void ... a more geometric beautiful light"; "I feel like the cut should extend from the blade, more like S1 than like the others"; and of the last round: "I think b3 is my favorite".

What is true today (`RULES.md`, "How it shows" and "Wild looks"): his look changes by level two ways. His robe whitens toward void and is bloodied toward fire, with the sash and the moon; and the wild looks add, at blood a red dripping blade, red mist and red eye streaks; at fire a burning blade, embers and a glowing ground; at light a gold halo, motes and a light edge; at void a turning ring, a light outline and a long white trail.

**The reference is the sketch page** `docs/games/ronin/sketches/looks2.html` (stills and GIFs beside it: `looks2-set.gif`, `looks2-set-sheet.png`, `looks2-void4.gif`, `looks2-void4-sheet.png`). Its options are named below by their keys. The sketch is how each look should read; how it is drawn in the game, and at what cost, is the builder's.

## What the player gets

His painted figure stays as it is painted, black, at every level: nothing is spattered on him and his robe no longer whitens. A level is told by his edge, his blade and what the air does around him. Each side has the same two devices, a level apart.

1. **BLOOD** (sketch `sb`): a thin red rim on his outline (dark line, red, pale core, so it reads on the red sky too), his blade and sword hand red and dripping, a slow red mist at his feet. Nothing on his body. In place of today's blood look and of the bloodied robe.
2. **FIRE** (sketch `sf`): his outline burns black. Black flame with a lit fringe, made of particles shed from his edge, his blade and his sleeve that fuse into connected flame, stretch into wisps as they rise and stream back from the blade in a cut; his silhouette stays readable inside it; the blade keeps a dull red glow. In place of the burning blade, the embers and the glowing ground. Never on night 1, as today.
3. **LIGHT** (sketches `sl` and `vl`): a thin pale edge of light on his outline, the blade bright along its edge, a few slow motes rising from hat and shoulders; and each cut of his leaves a thin line of light where his blade's tip went, gone in about half a second. In place of the gold halo.
4. **VOID** (sketches `voidRest` and `b3`): at rest, a fine exact white line on his outline, the blade's white edge, and one thin vertical line of light behind him. **When he cuts, the whole blade is light:** his blade turns white from the guard, and a thin beam carries it on, past the tip, to the edge of the screen, about 3 units wide at the guard and widening about 5 degrees; a few fading copies follow it through the sweep; then it holds about 0.5 s and fades over about 1.2 s. At most three beams show at once; a fourth takes the oldest out by a quick fade, never a pop. In place of the turning ring and the long white trail. The beam is his blade's, taken from the pose he cuts in (its guard and its angle, mirrored as he is), not from the finger's line; the finger's line stays the worn sword's own.
5. **The first levels, WIND and SWORD:** the level's edge is already faintly there (the pale edge toward light, the red rim toward blood), as today's looks are already part way toward the first level. The sash and the moon change as today.
6. **Everything eases** as today's looks do (`balance.ease`), follows the number and not the powers, and is looks only: no judging changes. `wild.on` 0 still turns the level looks off.

All of it is drawn behind the men where the sketch draws it behind him (the beam, the vertical line, the mist) so a man is never hidden by a look; his own edge and blade are drawn with him.

## Cost

The looks may not make a fight slower than it is. The sketch's flame cost about 10 ms a frame at 4x throttle as sketched; that is not acceptable in the game. The expected way (the builder may do better): flame baked or cached per pose as a short loop, with a small number of live particles for the blade's stream in a cut; edges and rims baked per pose; the beam as a few gradient fills (measured in the sketch at well under 0.5 ms).

## Out of bounds

Judging, the number, the powers, the men, the nights, the duel's rules, the smith, the save, the dawn's scene, the story. `engine.js`. No new art files (everything is drawn or baked from the paintings the game already loads). The call-outs, the level's brushed name and the ticks stay.

## Acceptance

1. Stills at 844x390 of each of the four looks at rest and in a cut, on night 2 (pale moon) and night 4, in `docs/games/ronin/frames-v34/`, beside the sketch's still of the same look; and a GIF of each look through three cuts (`tools/film.mjs`). Each is said plainly: like the sketch or not, and where not.
2. His figure's own pixels (inside his outline, away from the edge) are the same at every level as at EARTH, except the blade and sword hand at BLOOD and the blade at VOID in a cut.
3. At VOID three cuts in quick succession show three beams, each reaching the screen's edge, each from his blade's guard along his blade; a fourth cut takes the oldest out without a pop (measured: no beam's strength drops by more than a third in one frame).
4. At FIRE his silhouette reads: a still at game size with the flame on is recognisably him (said plainly, with a 3x crop).
5. No man is hidden: with a man standing in a beam, in the mist and beside the flame, his pixels are what they are with the looks off, except where his own figure overlaps the ronin's.
6. Frame time in a fight at 4x throttle (`tools/perf.mjs`, the same strokes, night 4), at each of BLOOD, FIRE, LIGHT and VOID: the median within 1 ms of `ronin-v61` at the same level, and the 95th centile within 2 ms. Said as a table. If FIRE cannot meet it, say what it costs and what was given up to get there, rather than shipping a slower fight.
7. Night 1 never shows FIRE; `wild.on` 0 shows none of the four; a look eases in and out as the number crosses a level and back (BLOOD left behind eases out).
8. A stroke's result is unchanged: the same scripted strokes on nights 2 and 4 give the same score, kills, sent home and balance as on `ronin-v61`.
9. `RULES.md` ("How it shows", "Wild looks", and anywhere else the old looks are named) and `CODEMAP.md` updated; a check `looks.mjs`; older checks that name the old looks corrected and run; `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.

## Open, taken the simplest way

- BLOOD's and LIGHT's looks are the sketch's candidates; the designer has seen them in the set and has not yet said yes in words. They are built as sketched and changed from play if not liked.
- The duel uses the same looks if it shows his level looks today; if it does not, it stays as it is.
