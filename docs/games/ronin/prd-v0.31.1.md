# Ronin v0.31.1: the city gate after its verifier, on top of the duel (landed with v0.31 as one build)

Status: locked 2026-12-13. The gate's build (`prd-v0.31.md`) was made beside the duel's from the same starting build; the duel is now live (`ronin-v58`) and the gate's worktree has been moved onto it (the two merged without conflict in the game's code). Its independent verifier found two faults and two smaller things. Fixes for faults a check found: the orchestrator's call.

## What changes

1. **He stands at the middle everywhere but in night 5's fight.** Today, after night 5, the title (him, RONIN, "tap to begin") is drawn at x 300, and the smith sets the same, until another night is picked: `menu.enter` and `smith.enter` call `newRun()`, which takes his place from the night last picked. His place is the gate's only while night 5 is being fought and at its dawn; the title, the road, the smith, the lesson, a memory's replay (the first dawn's scene included) and **the duel** always have him at the middle.
2. **The thrower on the eave cannot be touched until he is whole on screen.** Today he can be cut, and marked in bullet time, while walking down the roof with his head (and at first his chest) off the top at 844x390 and 874x402. He becomes touchable when he crouches at the eave's tip, where he is whole on screen at every size; `RULES.md` says so.
3. **Night 5's dawn is framed on him.** At the dawn's zoom his legs are cut off at the bottom left because he stands at 300, and the seal and its name sit on the gatehouse's dark roof. The dawn's view and its words are placed so that he is whole and the seal and its name are on sky, at the three sizes.
4. **A backed-up column costs less.** With nobody touched, night 5 costs about 2.7 times night 4's frame at the same moment (39 men against 28; the doorway's clip and the rims on stacked men). Men wholly hidden behind the door leaf are not drawn or rimmed, and a man's rim is skipped where he is covered by the man in front, or whatever is cheapest that brings an untouched night 5 at 47 s within 1.5 times night 4's frame per man standing. Said as numbers.
5. **The duel and the gate together.** The duel's checks and the gate's pass on this merged build; the duel's man and the student's figure at the fourth stop are where they were; the fifth stop and the student do not overlap on the road at any of the three sizes.

## Out of bounds

Everything else in `prd-v0.31.md` and `prd-v0.30.md` stands. No number of the night changes. No save change.

## Acceptance

- `verify-v59-gate.mjs` passes as written (it fails today on 1 and 2).
- After night 5 left by pause and after night 5 won: the title, the smith, the lesson, the scroll TWENTY YEARS AGO replayed, the duel, and night 2 begun from the road all have him at 437; night 5 begun again has him at 300.
- The eave thrower: over a whole untouched night 5 at 844x390, 874x402 and 667x375, no man is touchable or marked in bullet time while any part of his painted figure is above the screen's top.
- Night 5's dawn at the three sizes: his whole figure on screen; the seal and its name over sky (stills).
- `gate.mjs`, `duel.mjs`, `verify-v58-thumb.mjs`, `road.mjs`, `journey.mjs`, `title.mjs`, `smith.mjs`, `memories.mjs`, `tellings.mjs`, `levels.mjs`, `balance.mjs` pass on the merged build, moved only where the merge itself requires and named.
- `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.
