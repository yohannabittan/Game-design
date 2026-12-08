# Ronin v0.17.1: a pause is a pause; climbers keep apart

Status: locked 2026-12-08. A verifier's findings on `ronin-v51` (v0.17): nothing blocked but one thing about the pause tap. Its check files come with this step: `verify-v51-pause.mjs` (9 failing) is the acceptance; `verify-v51-ends.mjs` passes and stays passing; `verify-v51-edge.mjs` has 4 failures that are older than v51 (item 3).

1. **A touch that begins on the pause button is never the bullet-time tap.** Today a thumb that lands on the button's edge and lifts a few pixels outside it is read as an ordinary tap: with the shuriken full it starts bullet time, and in bullet time with a man marked it sheathes. The player asked for a pause and spent the shuriken. Now: a touch that begins on the button and ends as a tap (short and still, by the game's tap rule) **pauses**, wherever within the tap's own tolerance it lifts; a touch that begins on it and travels further is a stroke, as v0.17 has it; neither ever starts bullet time or sheathes.
2. **Men who climb keep apart.** Since v0.17 five kinds climb where they used to drop, and the climb spot (`RX` plus or minus a step by their place in the wave) can put two men up over the edge within 30 units and half a second of each other, one on top of the other. A man about to climb within 60 units of where another began his climb less than 1.2 s ago takes the next free spot outward (or waits until that time has passed, whichever keeps him nearer his own spot); seeded as today, nothing random in play.
3. **Known, not fixed here:** in his wind-up the halberdier's curved blade behind him runs off the side of the screen at both sizes (on the rooftop too; older than v0.17). `verify-v51-edge.mjs`'s four halberdier lines become known bugs (`t.known`) and `RULES.md` section 19 says so.

## Scope fence

The pause tap and where climbers come up. Nothing else in a fight; no save change.

## Acceptance

- `verify-v51-pause.mjs`: 0 failed at 844x390, 667x375 and 1272x837.
- A new fast check (in `roaddown.mjs`, under 40 s): over whole nights 2, 3 and 4 played hands-off and unhurtable, no two men begin a climb within 60 units and 1.2 s of each other; every man who was to climb still arrives (the count by way and side is the verifier's table: night 2 climbs 8 left and 6 right; night 3, 17 and 6; night 4, 11 and 15).
- The verifier's two long files (`_verify-v51-seen.mjs`, `_verify-v51-seen-small.mjs`, 13 to 16 minutes each) stay out of the suite under their `_` names; run neither.
- `pause`, `verify-pause`, `kills`, `bullet`, `roaddown`, `places`, `journey`, `butcher`, `verify-v47-nights`, `verify-v51-ends`, `verify-v51-edge` pass; if the replay hash in `journey.mjs` or `butcher.mjs`'s literals move with the climbers, say exactly why; `RULES.md` sections 3, 5.2, 16 and 19 changed (`node tools/codemap.mjs ronin --check` passes); `npm run smoke` exits 0 (the landing runs the whole suite).
