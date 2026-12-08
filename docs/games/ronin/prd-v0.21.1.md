# Ronin v0.21.1: a tied scroll says where it waits

Status: locked 2026-12-08. From the designer's road (a screenshot, `ronin-v43`): the first stop shows seals held and its scroll still tied, and nothing says why. "Can you explain to me why in the first level I have a fire and earth seal but I don't have the memory?" Earlier (2026-12-07): "we need to be more explicit about the memories, earning them".

Why it happens: a memory is not earned by a seal. TWENTY YEARS AGO returns when night 1's dawn scene is watched to its end for the first time; the three road memories when he first arrives at their stop; the crest at its moment on night 4; his students at night 4's first dawn told in panels. A save whose night 1 was cleared before the scene existed, or whose scene was cut short by leaving, holds the seals and not the memory. Today a tap on a tied scroll only shakes it.

1. **A tap on a tied scroll shakes it, as now, and one brushed line is written by it, saying where it waits.** In the notice's hand and tone (small pale capitals on the dark ground the notice uses), near the scroll, in over about 0.3 s, held about 2.4 s, out over about 0.4 s; clear of the stop's moon, its name, the seals and marks, the back and lesson buttons, at 844x390 and 667x375 with the road dragged to either end. One line at a time: a tap on another tied scroll replaces it; a tap anywhere else, a drag, or leaving the road clears it. It never blocks a tap: the touch that would start a night or open the card still does.
2. **The lines** (drafts, the designer's to change; a table in `game.js` beside `MEMS`):

| Memory | Line |
| --- | --- |
| Twenty years ago | IT RETURNS AT THE FIRST DAWN, WATCHED TO ITS END. |
| The forest | IT WAITS ON THE WALK TO THE FOREST. |
| The pass | IT WAITS ON THE WALK TO THE PASS. |
| The road down | IT WAITS ON THE WALK DOWN. |
| The crest | IT WAITS ON A FALLEN SWORD, ON THE FOURTH NIGHT. |
| His students | IT RETURNS AT THE FOURTH DAWN. |

3. An earned scroll is unchanged: a tap plays it.

## Scope fence

How a memory is earned does not change. Nothing in a fight or a dawn. No save change. No new images.

## Acceptance

- A save with seals on night 1 and `dawnSeen` false (the designer's case): the first stop's scroll is tied; a tap shakes it and writes "IT RETURNS AT THE FIRST DAWN, WATCHED TO ITS END."; the line is gone after its time; the save is unchanged by any of it.
- Each of the six, tied, writes its own line; an earned one writes none and plays.
- The line's box overlaps no moon, name, seal, mark place or button at both sizes, at each stop (the last stop holds three scrolls).
- A tap on a moon while a line shows still does what it did; a drag clears the line.
- A still of each line at 667x375 on one sheet, `docs/games/ronin/frames-v21/tied-lines.jpg`.
- A check file `tools/checks/ronin/tied.mjs` (literals; saves written before boot; real taps and a real drag); `memories`, `road`, `tellings`, `marks` pass; `npm run smoke` exits 0 (the landing runs the whole suite).
