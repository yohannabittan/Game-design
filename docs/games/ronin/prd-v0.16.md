# Ronin v0.16: memories, earned and kept

Status: locked 2026-12-06. Built after v0.15 and v0.15.1 have landed (it stands on both).

## Why

The designer, during the push of 2026-12-06: "I also think we need to be more explicit about the memories: earning them, being able to rewatch them from the level selector without doing the whole level again."

Today the past is shown once and is gone: the first dawn's thirteen panels, the painting brushed in when he first reaches a stop on the road, and (v0.15) the crest and the students' panels on night 4. Nothing says a memory was earned, nothing shows which are still to come, and seeing one again means a new save.

## 1. What a memory is

A memory is a named run of ink panels with their captions. The ones that exist (a table in the code; a later night adds a row):

| Memory | Its panels | Earned by | Kept at |
| --- | --- | --- | --- |
| Twenty years ago | the first dawn's thirteen panels, then his face young to old | clearing night 1 (it is the first dawn's telling) | stop 1, the hermitage |
| The forest | `past-road-2` and its line | first reaching stop 2 | stop 2 |
| The pass | `past-road-1` and its line | first reaching stop 3 | stop 3 |
| The road down | `past-wilderness` and its line | first reaching stop 4 | stop 4 |
| The crest | `past-crest` and its line | the crest's moment on night 4 | stop 4 |
| His students | `past-students`, `past-disarm`, `past-punished`, `past-vow` | clearing night 4 | stop 4 |

The sword, the candle and the sheath of the first dawn are the present, not a memory, and are not replayed. "Earned" is read from what the save already holds (`dawnSeen`, `roadSeen`, and v0.15's flags); a save from before has earned what it has seen.

## 2. Earning one is said

- When a memory's first showing ends, a small brushed notice comes with a scroll beside it: **A MEMORY RETURNS** and the memory's name beneath, about two seconds, where it hides nothing that matters (at dawn, with the count lines; on the road, above him; after the crest's moment, at the top while the fight's grace lasts). One soft sound (the seal's stamp, quieter, or a single brushed note).
- The next time the road is shown, that memory's scroll at its stop glows once.

## 3. They are kept on the road, and can be watched again

- At each stop on the journey's road, beside the night's seals, **one small scroll for each memory kept there** (`docs/art/final/ronin/memory-scroll.png` open and lit for an earned one; `memory-scroll-tied.png`, rolled and tied, dim, for one not yet earned; Art Pack 42b). So a player sees at a glance that a stop still holds something to earn.
- **A tap on an earned scroll plays that memory then and there,** over the road, with the panel presenter and captions: no night is started. A tap moves on to the next panel (or ends the last); the back button leaves at once; left alone it plays at its own pace. Then the road as it was.
- A tap on a tied scroll does nothing but a small shake of the scroll (it is not yet earned; nothing explains how).
- The scrolls are touch targets of their own (44 px), clear of the stop's moon (which starts the night) and the seals (which open the card of the seven); at 667x375 a stop with three scrolls (stop 4) must still be hittable without starting the night by mistake.

**Until the scroll is painted** (2026-12-06: the image key was rejected and the art sessions stopped; Art Pack 42b is waiting on a new key): the two scrolls are drawn in code as a stopgap, a small rolled scroll with a cord and the same scroll partly open with pale paper, and the painted ones take their place by file name when they land (use them if their images load, the code-drawn ones if not).

## 4. The title

Under RONIN on the title, small: the scroll and a count, earned of all (for example the open scroll and "3 of 6"), in the game's lettering. No number is shown before the first memory is earned.

## Scope fence

No new panels, no new memories, no change to how the first showing plays or to any fight. No cave screen yet (the scrolls hanging in his home come later). The save gains at most a "glow owed" note per memory.

## Acceptance

1. `docs/games/ronin/frames-v16/memories.jpg`: the notice at the first dawn, on the road and after the crest; the road with scrolls at each stop (earned, tied, glowing) at 844x390 and 667x375; a memory playing over the road; the title's count. `rewatch.gif`: a tap on stop 1's scroll, three taps through panels, back; under 3 MB.
2. Fresh save: no scrolls earned, all tied; clear night 1: the notice, then stop 1's scroll is open and glows once on the road. Reach stop 2: its painting, the notice, its scroll open.
3. A tap on an earned scroll plays the memory; taps advance; back leaves; nothing starts a night; he does not move. A tap on a tied scroll starts nothing. A tap on the moon still starts the night and a tap on the seals still opens the card, at every stop at 667x375.
4. A save from before (version 8 or 9) with the first dawn and two road paintings seen shows those three earned without replaying anything.
5. With a memory's images blocked: its scroll plays what it has (or, with none, does nothing) and nothing errors but the blocked requests.
6. `npm run check ronin` and `npm run smoke` pass.
