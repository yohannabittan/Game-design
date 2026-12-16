# Ronin v0.36: the sixth night: the palace hall, under the lord's fan

Status: locked 2026-12-16; amended the same day when Art Pack 55 landed (the beam is above the view, so its men come down ropes; the signal is helped by a lantern's flare). The designer, after playing night 5: "the gate level is good I think you should try to make the palace"; boarding a flight, "just start building don't wait for more confirmation"; and, of what the palace is (`concept-v2.md`): "like a shogun's palace, where there's an emperor sitting in the back and people drop from the roof and run around from the staircase."

This step is **the night only**: a sixth night, its place, its rule, its men, its memory. Who waits at the end of the road, and the students at the other stops, are later steps. The night plan (`NIGHT-PLAN-2026-12-08.md`) put a theatre and a staircase before the hall; they are not built here and can still be placed before it later.

What is true today (`RULES.md`): five nights. The road shows two more stops beyond the gate as small unlit moons that cannot be entered. On every night the player learns where men come from by watching the edges.

## What the player gets

1. **A sixth night, at the road's last stop, the palace.** The palace's moon (the last on the road) becomes a stop like the five before it: its moon and character **殿**, its word PALACE, its three seal places, its memory scroll. It opens when night 5 holds a seal (`nightOpen`). The stop between the gate and the palace stays a small unlit moon; he walks past it.
2. **The place** (Art Pack 55, `docs/art/HANDOFF-ronin-pack55.md`, measured): the great hall of the palace at night, its far side open to the sky, in three layers as the gate is. A railed gallery runs across the back above his head; a staircase comes down from each end of it to the floor; one great beam crosses overhead; a lantern at each edge; polished boards under him. If the paintings fail to load, the rooftop, as on the other nights.
3. **The lord.** On the gallery's dais, in front of the moon, a lord sits and watches the whole night (the painted figures `lord-seated`, `lord-point`, `lord-raise`, small and far). He cannot be struck: strokes and kunai pass him. At a won dawn his seat is empty.
4. **The night's rule: the lord's fan.** Nobody comes from beyond the screen's edges and nobody climbs.
   - **Before each wave the lord signals where it comes from** (`palace.lead`, first value 1.0 s before its first man is seen): his fan held out to the left, men come **down the left stair**; to the right, **down the right stair**; raised over his head, they come **down ropes from the beam**. A small sound with it (a fan's snap). Then he sits again. **The signal must read at game size**, where his fan is three pixels (the handoff says so): with a point, the lantern at that edge of the hall flares for the length of the signal (a warm glow drawn in code over the painted lantern); with the raised fan, the ropes begin to drop. A pale glint on the fan itself as it moves.
   - **The stairs:** a man is first seen at the top of his stair, runs down it in view, and walks in from its foot. He can be struck from the moment his whole figure is on screen and below the gallery's floor. Men of one wave follow each other down, 0.4 to 0.8 s apart.
   - **The beam (ropes):** the painted beam is above the top of the view (`HANDOFF-ronin-pack55.md`: its upper surface at stage y 2.3), so a man on it cannot be seen. So: when the fan is raised, **a rope drops from the beam at each of the wave's dropping marks** (left x 330, right x 544; drawn in code, a thin pale line unrolling down into view over about 0.5 s, swaying a little), and each man **slides down a rope into view** and lets go above the floor, landing as a drop lands on the other nights. He can be struck from the moment his whole figure is on screen. The rope is gone when its last man has left it. Only throwers and swordsmen come by the ropes; the halberdier, the brute, the armoured man and the heavy only by the stairs.
   - **From the ninth wave a wave may come two ways:** he points one way, then the other, and the second part follows `palace.second` (first value 1.6 s) after the first.
   - A man never lands or reaches the floor inside the ronin's reach (`arriveClear`, as on the other painted nights).
5. **The men:** all six kinds. The first eight waves are written by hand to teach the fan: two swordsmen down the left stair; a halberdier and a swordsman down the right; two throwers down the ropes; an armoured man down the left; a heavy down the right; a brute down the left behind a swordsman; three swordsmen down the ropes; a halberdier and an armoured man down the right with a thrower. After them the pool is night 5's with one more thrower, five men a wave, six from the tenth. The seed is fixed (606).
6. **He stands at the centre** (the fixed middle), facing whichever way the next man comes, as on nights 1 to 4.
7. **The levels** (first numbers, to be tuned by play): `lv: { fire: [25, 55, 100], void: [25, 55, 90] }`. The powers at the levels are the same as on every night, and the level looks (v0.34).
8. **The story beats,** as on the other nights:
   - the stop's painting on first arriving there: `past-hall` (the hall as he left it twenty years ago, himself small at the far doors, walking out) with its line, then A MEMORY RETURNS;
   - the night's line the first time it opens;
   - a memory on the road at this stop, THE HALL, one panel (`past-hall`), with a blood telling and a mercy telling opened as the other stops' are.
   - **Words (placeholders, the designer's to change, in `STORY`):** the night's line, "THE HALL YOU WALKED OUT OF."; the painting's line, "NO ONE WAS LEFT TO WATCH YOU GO."; blood's words on it, "YOU LEFT IT EMPTY."; mercy's, "YOU LEFT THEM THEIR LIVES."
9. **Dawn** as on night 5: the seal for its side, its marks, the count, AGAIN and ROAD; the place's top piece (`palace-top`, as v0.33's tops) above it as the view rises; the lord's seat empty.

## The save

No change of shape and no change of version in this step. The palace night must keep its own identity in the save if a night is later placed before it on the road: if anything in the save holds a night by its position and not by a name of its own, say so in the report (do not change it here).

## Assets

`palace-back`, `palace-mid`, `palace-ground`, `palace-top` (or the two top files if the artist made two), `lord-seated`, `lord-point`, `lord-raise` and `past-hall` (Art Pack 55's finals in `docs/art/final/ronin/`), converted to `.webp` into `games/ronin/assets/` the way the gate's were, and listed wherever the game lists what it loads and caches.

## Beside another build

A second builder is reworking the duel (`prd-v0.35.md`) in another worktree at the same time, from the same starting build; it may bump the save's version for a lesson's flag. The two are merged three ways at landing. To keep that merge clean: do not touch the save's version or `migrate`, the duel's code or the fourth stop; keep changes to the road to what the sixth night's stop needs; put the night's own code in its own functions and its numbers in its own `TUNING` block (`T.place.palace`, `T.palace`).

## Out of bounds

- Nights 1 to 5 play exactly as on `ronin-v62` (the same seeded night, the same strokes, the same result).
- No student, no duel change, no new kind of man, no new power, no smith change. The lord does nothing but signal and watch.
- `engine.js` untouched.

## Open questions, with the simplest answer taken

- **Whether the fan is needed when the men can be seen coming:** it is the hall's character and gives a second of warning; if it reads as noise in play it can be dropped by one number (`palace.lead` 0).
- **A wave whose way has no room** (a dropping mark or a stair's foot inside his reach): moved outward as `arriveClear` does.
- **The dev build:** the sixth night is open, as every night is.

## Acceptance (real taps and strokes through the input path, literals)

1. A `ronin-v62` save with a seal on night 5 shows the palace stop open with 殿 and PALACE; with no seal on night 5 it stays a small unlit moon and a tap does nothing; in both, nights 1 to 5 and their stops are as before, and the stop between stays unlit and cannot be entered.
2. The night is fought on the hall's place at 874x402, 844x390 and 667x375; with the layers blocked, on the rooftop, and it still runs to dawn.
3. Over the whole seeded night, played with nobody touched and hearts kept: every man arrives by a stair or a rope (from beyond the edges 0, climbing 0); only throwers and swordsmen by the ropes; a rope is on screen before its first man is.
4. Before every wave the lord's signal is on screen for at least `palace.lead` before that wave's first man can be seen, and it names the way the wave then comes (left, right, ropes: counted over the whole night, wrong 0), with its lantern flare or its ropes. A two-way wave shows both signals in order.
5. A man on a stair cannot be struck before he is wholly on screen below the gallery's floor and can be from then on; a man on a rope cannot be struck before he is wholly on screen and can be from then on, at 844x390 and 667x375.
6. The lord is never struck, marked or counted: strokes through him change nothing; his seat is empty at a won dawn and he is there through a lost night.
7. The first eight waves are the hand-written ones, in order, by kind and way.
8. The levels: a number of -25, -55 and -100 at dawn gives SWORD, BLOOD and FIRE; +25, +55 and +90 give WIND, LIGHT and VOID; the seal is saved in the palace night's place for its side.
9. First arrival shows `past-hall` and its line, then A MEMORY RETURNS; the scroll at the stop replays it; the night's line shows once; a BLOOD seal on this night opens blood's words, a LIGHT seal mercy's.
10. A man standing in front of each stair, the gallery, the posts and the under-floor is seen (rimmed where the place is dark); the lord's signal reads at game size: stills at the three sizes, said plainly.
11. Nights 1 to 5, each played once by the same recorded strokes on this build and on `ronin-v62` from a fresh page each, end with the same number, kills, sent home and hearts.
12. Frame time on night 6 at 4x throttle within 2 ms of night 5's on the same machine, said as numbers.
13. `RULES.md` (the men's arrivals, the waves, the nights, the road, the memories, the dawn) and `CODEMAP.md` updated; a permanent check `palace.mjs` (pins as literals; it must not read git or a base build); older checks that pin "five nights" or the road's stops corrected and run; stills and a GIF of twenty seconds in `docs/games/ronin/frames-v36/` (the road with six stops; the lord pointing and men on a stair; men on the ropes; a crowded moment; a dawn with the empty seat); `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.
