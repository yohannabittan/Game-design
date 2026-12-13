# Ronin v0.31: the fifth night: the city gate, one way in

Status: locked 2026-12-13. The designer's words: 2026-12-08, "we need to program the levels to the palace, and plan some bosses, and test the balance", and of the plan written from that (`NIGHT-PLAN-2026-12-08.md`), "I agree this is good maybe you can do these in parallel to the smith"; 2026-12-13, flying for some hours, "work on the next levels which should be unblocked". The plan's row for this night: "**The city gate.** Watch-fires, the great doors, the wall. **One way in.** Everyone comes through the gate, from one side, in a column: the first night fought facing one way, with the wall at his back."

This step is **the night only**: a fifth stop on the road, its place, its rule, its men, its memory. The student who waits at this stop is a later step (`prd-v0.30.md` builds the first duel, at the fourth stop, at the same time as this: see "Beside another build").

What is true today (`RULES.md`): four nights. The road shows the city gate as a small unlit moon that cannot be entered. On every night men come from both sides, by walking in, climbing the front edge, dropping from a perch and running a beam. The designer's save holds a FIRE seal on night 4 (`playtests/2026-12-13-export.md`), so a fifth night would be open to them at once.

## What the player gets

1. **A fifth stop on the road.** The city gate's moon (already on the road at its place) becomes a stop like the four before it: its moon and character **門**, its word GATE, its three seal places, its memory scroll. It opens as every night does (`nightOpen`: the night before it holds a seal). The road's two last stops stay small and unlit.
2. **The place** (Art Pack 52, `docs/art/HANDOFF-ronin-pack52.md`, measured): the walled forecourt of the city's great gate at night, in three layers as the forest, the pass and the road down are. At the right the gatehouse, its doors open and its doorway lit from within; at the left the outer wall, tall and blank; paving under him; a dry moat's stone bank below the line; the city's roofs and the far keep behind. If the paintings fail to load, the rooftop, as on the other nights.
3. **The night's rule: one way in.** Nobody ever comes from the left.
   - **Walkers step out of the lit doorway** (not from beyond the screen's edge): each is seen whole against the light as he comes out, then walks in.
   - **Throwers** come out along the gatehouse's eave and drop from it, as on the road down's guard post (only a thrower comes from above).
   - **Climbers** come up the moat's bank on the gate's side of him only, keeping apart as on the other painted places.
   - A "beam" arrival becomes a doorway arrival for every kind but the thrower, who takes the eave.
   - **They come in a column:** the men of one wave leave the doorway one behind another, 0.5 to 0.9 s apart, and queue as swordsmen already do, so the halberdier's reach over the man in front and a thrower above a wall of armour are the night's dangers.
   - **He stands with the wall at his back:** a third in from the left (stage x about 300) where the game allows his place to be one number honoured everywhere (judging, reach, the kunai's aim, bullet time, the dawn, the hearts and the shuriken staying where they are); if it does not, he stands at the centre as on every night and the report says what moving him would take.
4. **The men:** all six kinds. The first nine waves are written by hand to teach the column: two swordsmen in file; a halberdier behind a swordsman; a thrower on the eave above an armoured man; a heavy alone; a brute with two throwers; then mixed files of three and four. After them the pool is night 4's with one more armoured man and one more halberdier, five men a wave, six from the tenth. The seed is fixed (505): every play brings the same men in the same order.
5. **The levels** (first numbers, to be tuned by play): `lv: { fire: [25, 55, 95], void: [25, 55, 90] }`. The designer reaches FIRE on every night and has not reached VOID on any, so mercy's side is set no further than night 4's here. The powers at the levels are the same as on every night.
6. **The story beats,** as on the other nights and only when entered the player's way:
   - the stop's painting on first arriving there: `past-gate` (his walk out through this gate twenty years ago) with its line, then A MEMORY RETURNS;
   - the night's line the first time it opens;
   - a memory on the road at this stop, THE GATE, one panel (`past-gate`), with a blood telling and a mercy telling opened as the other stops' are (a BLOOD or LIGHT seal on this night).
   - **Words (placeholders, the designer's to change, in `STORY`):** the night's line, "THE GATE YOU WALKED OUT OF."; the painting's line, "THEY LOWERED THEIR EYES AND LET YOU PASS."; blood's words on it, "NO ONE DARED TO STOP YOU."; mercy's, "THEY COULD NOT RAISE A HAND TO YOU."
7. **Dawn** as on nights 2 and 3: the seal for its side, its marks (UNTOUCHED, BLOODLESS) as everywhere, the count, AGAIN and ROAD. No scene of its own.

## The save

No change of shape and **no change of version in this step**: `nights`, `roadSeen`, `linesSeen` and `memGlow` already hold a night by its id or index. A save from `ronin-v57` loads unchanged and shows the fifth stop open if night 4 holds a seal. If a new field turns out to be needed, stop and say so in the report instead of bumping the version (the duel's build is bumping it to 13).

## Assets

`gate-back`, `gate-mid`, `gate-ground` and `past-gate` (Art Pack 52's finals in `docs/art/final/ronin/`), converted to `.webp` into `games/ronin/assets/` the way the road down's were (`docs/games/ronin/CHANGELOG.md`, v0.17), and listed wherever the game lists what it loads and caches.

## Beside another build

A second builder is making the duel (`prd-v0.30.md`) in another worktree at the same time, from the same starting build: a new scene, a small figure at the fourth stop of the road, and save version 13 with two new fields. The two are merged three ways at landing, the duel first. To keep that merge clean: do not touch the save's version or `migrate`; do not move or restyle the fourth stop; keep changes to the road (`journey`) to what the fifth stop needs; put the night's own code in its own functions and its numbers in its own `TUNING` block.

## Out of bounds

- Nights 1 to 4: every one plays exactly as on `ronin-v57` (the same seeded night, the same strokes, the same result).
- No student, no duel, no new kind of man, no new power, no smith change.
- `engine.js` untouched.

## Open questions, with the simplest answer taken

- **His place on this night:** see 3. The simplest that keeps the rule is taken, and said.
- **A man in the doorway:** he can be struck from the moment his whole figure is in front of the lit opening; before that he is untouchable, as a climber is until his head clears the edge.
- **The lesson and the smith:** unchanged; the smith's earth ladder counts this night's seals as any night's.
- **The dev build:** the fifth night is open, as every night is.

## Acceptance (real taps and strokes through the input path, literals)

1. A `ronin-v57` save with a seal on night 4 shows the fifth stop open with 門 and GATE; with no seal on night 4 it stays a small unlit moon and a tap does nothing; in both, nights 1 to 4 and their stops are as before.
2. The night is fought on the gate's place at 874x402, 844x390 and 667x375; with the three layers blocked, on the rooftop, and it still runs to dawn.
3. Over the whole seeded night, played with nobody touched and hearts kept: **no man ever arrives from the left** (count by side: left 0); walkers first appear in the doorway; throwers only from the eave; climbers only on the gate's side.
4. A walker cannot be struck before he is wholly in front of the doorway's light and can be from then on; a thrower on the eave is whole on screen at 844x390 and 667x375.
5. The men of a wave leave the doorway between 0.5 and 0.9 s apart; the first nine waves are the hand-written ones, in order, by kind.
6. The levels: a number of -25, -55 and -95 at dawn gives SWORD, BLOOD and FIRE; +25, +55 and +90 give WIND, LIGHT and VOID; the seal is saved in night 5's place for its side.
7. First arrival shows `past-gate` and its line, then A MEMORY RETURNS; the scroll at the fifth stop replays it; the night's line shows once; a BLOOD seal on this night opens blood's words, a LIGHT seal mercy's.
8. A man standing in front of the left wall, the gatehouse, the doorway and the moat's bank is seen (rimmed where the place is dark, as on the other places): stills at the three sizes.
9. Nights 1 to 4, each played once by the same recorded strokes on this build and on `ronin-v57`, end with the same number, kills, disarms and hearts.
10. Frame time on night 5 at 4x throttle within 2 ms of night 4's mean on the same machine (`tools/perf.mjs`), said as numbers.
11. `RULES.md` (the men's table, the arrivals, the waves, the nights, the road, the memories) and `CODEMAP.md` updated; a permanent check `gate.mjs` and a film `_film-gate.mjs` (stills: the road with five stops; the first column leaving the doorway; a thrower on the eave above armour; a crowded moment; a dawn; a GIF of twenty seconds); `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.
