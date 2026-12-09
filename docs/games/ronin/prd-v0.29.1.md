# Ronin v0.29.1: the smith, tidied

Status: locked 2026-12-09. From the independent verifier of v56 (`prd-v0.29.md`) and the orchestrator's look at the built screen (`frames-v29/`). Small faults and layout: the orchestrator's call under `CLAUDE.md`, "Who decides"; said to the designer before and after.

What is true today (v56): the smith's rack of rows sits over the painted smith, his anvil and the fire; a locked sword is a faint dark shape and the seals it asks for are small pictures lying on the busy painting; the rows are 42.9 px tall at 844x390 and 40.7 at 667x375; BACK from the smith returns to the road at his own stop, losing where the road had been dragged to; a `wear.sword` that is the name of something every object has (`constructor`) is taken as a sword (nothing shows as worn), and a save edited to wear a sword not yet earned wears it; the flame blade's cut line reads as a striped rod; on a quiet machine at 4x throttle a fight wearing burning iron or the black stone costs 2 to 3 ms a frame more than his katana (24.7 to 25.4 ms against 26.7 to 28.1), the flame blade and the blade of light 1 to 2.

## What changes

1. **The forge is seen.** The painted smith at his anvil and the fire stay visible on every ladder at 874x402, 844x390 and 667x375. Where the rack, him and the ladders' marks go is the builder's to compose (the marks may run down a side instead of across the top; the painting may be drawn shifted or the rack narrowed), so long as: he stands large with the worn sword in his hands; one ladder shows at a time, plainest at the bottom; nothing lies where a right thumb rests.
2. **Every row and mark is at least 44 px** at 844x390 and 667x375 (seven rows fit).
3. **A locked sword can be read.** Its shape is plain (a clear dark silhouette with a thin pale rim), and what it asks for sits on a small dark plate beside it: the seals large enough to tell lit from dim at a glance at 667x375 (no smaller than 20 px), earth's rings likewise.
4. **BACK returns to the road as it was left:** the same scroll position, the same stop chosen.
5. **What he wears is always a sword he holds.** `wear.sword` is read as his katana unless it names a real sword (an own-name test) whose rung the save has opened. The save itself is not rewritten for it.
6. **The flame blade's line is a torn burning edge** (after `mark48-red.png`, its middle sample): ragged, uneven, hot at the core, not evenly banded.
7. **The wild lines cost no more than his katana's, near enough.** Burning iron's fire and embers, the black stone's blot and the others are made cheaper (fewer strands and sparks, a cached shape, no per-frame gradients, whatever serves) until `_verify-v56-perf` passes as written on a quiet machine: mean and 95th-percentile frame within 1 ms of his katana's at 4x throttle. They should still read as fire, ink and light.

Not changed: the ladders' data, the save's shape, anything in a fight's judging, the title (it shows the worn sword; the designer's to say).

## Acceptance

- The verifier's files pass as written: `verify-v56-screen`, `verify-v56-save`, `verify-v56-rungs`, and by name `_verify-v56-judge`, `_verify-v56-perf` (twice, nothing else running), `_verify-v56-art` (its one line about the browser's own "failed to load" messages may be corrected in the check, saying so).
- One new line in `verify-v56-save`: a v12 save wearing a sword whose rung is closed shows and fights with his katana, and the save's `wear.sword` is untouched.
- `smith`, `road`, `journey`, `title`, `tied`, `lesson`, `katana`, `trail` pass, moved only where they pinned the old layout, and named; `RULES.md`'s smith section updated; `node tools/codemap.mjs ronin --check` passes; `npm run smoke` exits 0.
- Stills in `docs/games/ronin/frames-v29/` replaced: each ladder at 874x402 and 667x375 with the smith and his fire in view and locked rows readable; the flame blade's line; burning iron's line.
