# Ronin v0.47: the fourth dawn in the first village; earth told in three panels

Status: **locked 2026-12-26.** Built from `ronin-v75`. A change to the story's telling only: pictures and words at the won dawns and in the stops' memories. No stroke, number, power, wave or save shape changes.

The designer, 2026-12-26, after reading every memory in the game: "I like everything, it's all way stronger now." Then two changes:

- **Earth:** "given we still have 3 lines even in the earth reading maybe we need more panels for earth or people won't read."
- **The fourth stop (道):** "the way is too much like the lanterns still coming down the mountain and it should be him going through the first village before the gate leads to the inner city." Its words were rewritten with the designer over six passes ("apart from that this story is good"); they are in `script.md`, row 4 of "Draft 2", one sentence a panel.

## What the player gets

1. **The balanced road is told in three panels at every stop, as the other two roads are.** A night won at EARTH plays three panels at dawn, each with its own picture and one part of that stop's earth words (the three parts of the script's Earth cell, split at " / "). Today all three parts sit on one picture. Panel order and pictures:

   | Stop | Panel 1 | Panel 2 | Panel 3 |
   | --- | --- | --- | --- |
   | Forest | `forest-earth-2` | `forest-earth-1` | `forest-earth-3` |
   | Pass | `pass-earth-2` | `pass-earth-3` | `pass-earth-1` |
   | Road down | `village-earth-1` | `village-earth-2` | `village-earth-3` |
   | City gate | `gate-earth-2` | `gate-earth-3` | `gate-earth-1` |
   | Theatre | `theatre-earth-2` | `theatre-earth-3` | `theatre-earth-1` |

   At the gate on mercy before the confession, the earth reading that stands in is these three panels.

2. **The fourth dawn happens in the first village below his mountain.** All nine of its panels are new pictures, and its words are the script's new row 4 exactly, one sentence a panel:
   - earth: `village-earth-1`, `-2`, `-3`;
   - mercy: `village-mercy-1`, `-2`, `-3`;
   - vengeance: `village-venge-1`, `village-venge-2`, `village-venge-3b` (he walks toward the city, the village burning behind him).

   The seven `down-*` pictures are no longer used anywhere and leave the game.

3. **The memories on the road follow.** A stop's scroll shows the earth reading as three panels, and the road down's readings in the village. A save that already holds a reading keeps it: it is not earned again and no dawn replays by itself.

Nothing else changes: the arrival pictures and their lines, the line before each night, night 1's dawn, the student's duel and confession, the three endings and their count, the save (version 15).

## Assets

The orchestrator supplies the new pictures in the builder's worktree as `.webp` at 1152 x 768, made as v0.45's were: the eight of Pack 68, the eight village panels of Pack 69 and `village-venge-3b` of Pack 70. The builder adds them to `sw.js`'s asset list (no `CACHE_VERSION` bump), removes the seven `down-*.webp` files and their `sw.js` lines, and removes the unused `past-crest.webp` with its line if nothing draws it.

## Not in this build

One sentence a panel at the other stops (not decided); the vengeance ending as it plays; three-way lines before the night; the student's weapon; the theatre as a play of the tellings; any change to the palace's memories.

## Acceptance (real taps through the input path, literals; at 874x402 with a notch (62/62/20), 844x390 and 667x375)

1. Nights 2, 3, 4, 5 and 7 won at EARTH: each dawn plays three panels, in the table's order, each with its own picture and its part of the script's Earth cell, word for word; won again at EARTH, none play.
2. Night 4 won at EARTH, at WIND and at SWORD: the nine village pictures with the script's nine sentences, exactly; no `down-*` picture is requested by the game at any point.
3. The gate won on mercy without the confession: the three earth panels; with it, the mercy panels.
4. Every panel's words are whole, inside the stage and clear of the notch at the three sizes: a still of the fourth dawn's longest panel (vengeance 1) at each size, and of one earth dawn's three panels.
5. The road: each stop's scroll opens the earth reading as three panels once earned; the road down's scroll shows the village panels for each reading earned; the title's memory count is unchanged for a fresh save and for a save with everything earned.
6. A version-15 save from `ronin-v75` with the forest's and the road down's earth readings already held loads with both still held, plays neither again at dawn by itself, and shows each as three panels in its scroll.
7. The dawn's buttons, the friends' card, a second finger and the upright card behave during and after the panels as v0.45 left them.
8. `RULES.md` and `CODEMAP.md` updated; stills in `docs/games/ronin/frames-v47/`: the fourth dawn on each road (three strips of three), one earth dawn at another stop, and the road down's scroll open on its readings.
9. `npm run smoke` passes; the story's check files (`story45`, `story45-stops`, `story45-touch`, `story45-ends`, `story45-save`) are updated where they pinned one earth panel or the `down-*` names, and pass.
