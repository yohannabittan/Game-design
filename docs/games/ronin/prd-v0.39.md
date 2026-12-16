# Ronin v0.39: the paintings go in: the men walk, the student wears painted armour and has poses for his rush

Status: locked 2026-12-16; to be built once v0.35 (the duel) and v0.37 (the shuriken's button) have landed. The designer: "Can we improve the walking animation with art?"; of the duel, "more fun less static and look better ... Maybe make the plates out of art?"; and of bullet time, "stop auto triggering".

What is true today: each man who walks in is one painting slid along the ground. The student's three plates are capsules drawn in code over his painting; he rushes, lunges and is thrown back in paintings made for standing, walking and striking. In the duel, slowed time from the full shuriken still starts by a tap anywhere, while in the nights (v0.37) it starts only from the shuriken's button.

## What the player gets

1. **The men walk.** The swordsman, the halberdier, the brute, the armoured samurai and the heavy each walk in three paintings (Art Pack 57: `<man>-walk`, `-walk2`, `-walk3`, `docs/art/HANDOFF-ronin-pack57.md`), played 1, 2, 3, 2 in step with the ground they cover (a stride's length of ground to a cycle, so feet do not slide; first value about 8 paintings a second at a walk), with a small rise of the body on the passing painting (`walk.bob`, first value 2 units). Everything judged stays where it is: the handoff measured the fists, head and weapon points unmoved between the three, and a stroke must find the same hand, steel and body whichever painting shows. Wherever a man uses his walking painting today (walking in, stepping in, running down a stair, in the column at the gate, in bullet time at its slowed pace) he walks. A man standing does not.
2. **The student's armour is painted** (Art Pack 56: `plate-shoulder`, `plate-chest`, `plate-thigh`, `docs/art/HANDOFF-ronin-pack56.md`): each plate is its painting, laid on him and turned to sit right in every pose he takes (the handoff gives the fit for his guard; the others are fitted by eye from stills and said). Cracks are drawn over the painting as today; a plate that flies off is its painting, spinning away. What a plate covers for judging (its capsule) is unchanged, and the painting sits inside it closely enough that a stroke on the painting is a stroke on the plate. **On the black figure the plates must read:** the handoff says they show by their rim and red lacing; if at game size they do not, a thin pale rim is drawn round each (said plainly, with a 3x crop).
3. **His rush has its paintings** (Art Pack 56: `spearman-rush`, `spearman-lunge`, `spearman-slide`): he runs in for an overhead in `spearman-rush`, comes in for the thrust in `spearman-lunge`, and is thrown back in `spearman-slide`; his halberd laid on the measured points. The handoff says he is painted a little smaller in these three: they are drawn at the scale that keeps his hat the size it is in his guard, feet on the ground.
4. **In the duel the shuriken is the button too.** Slowed time from the full shuriken starts only by a tap on the shuriken's button, as in the nights; a tap elsewhere does nothing. Its line reads TAP.
5. **If a painting fails to load,** today's drawing is used for that thing (one walking painting; capsule plates; his old poses), so nothing is ever missing.

## Assets

The ten walk finals, the three plates and the three poses from `docs/art/final/ronin/`, converted to `.webp` into `games/ronin/assets/` the way the men's other poses were, and listed wherever the game lists what it loads and caches.

## Out of bounds

Judging, every number of the nights and the duel, the save, the powers, the second button (`prd-v0.38.md`, built at the same time in another worktree: keep out of the HUD's corner but for item 4, and put this step's code in the functions that draw the men and the duel). `engine.js`.

## Acceptance

1. A walking man shows each of his three paintings in the order 1, 2, 3, 2 over a stretch of ground, on nights 3 and 5, and his feet move no more than 3 units against the ground on a planted foot (measured from the painting's feet and his speed); a standing man shows one.
2. For each of the five men, the same recorded strokes on his hand, his steel and his body give the same result whichever of the three paintings shows (each stroke tried at each painting).
3. Nights 1 to 6 by the same recorded strokes end with the same number, fallen, sent home and hearts as on the build before this one.
4. In the duel, at each of his poses (guard, tell, strike, reel, rush, lunge, slide, the leap), stills at 3x show each painted plate on the part it covers; a stroke on each painted plate in a break cracks that plate; the plates' capsules are unchanged (the existing `duel.mjs` lines pass untouched where they test the plates).
5. He is in `spearman-rush`, `-lunge` and `-slide` at the moments named, his halberd on his fists in each (stills), and his hat is within 10% of its width in his guard.
6. In the duel a tap in the field with the shuriken full starts nothing; a tap on the button slows time.
7. With each new painting blocked from loading, the game runs and draws today's thing.
8. Frame time on night 5 with six men walking, and in the duel, at 4x throttle within 1 ms of the build before.
9. `RULES.md` and `CODEMAP.md` updated; a check `paint39.mjs`; a GIF of the five men walking in a night and of a duel round in `docs/games/ronin/frames-v39/`; `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.

## Open, taken the simplest way

- The brute's first and third paintings are close (the handoff says so): he plods. Left as painted.
- The thrower has no walk paintings; he is as today.
