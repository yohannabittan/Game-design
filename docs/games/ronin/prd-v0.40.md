# Ronin v0.40: the level looks cost nothing to play in

Status: locked 2026-12-16. A fix for a fault a check found, so the orchestrator's call (`CLAUDE.md`, "Who decides"); said to the designer afterwards. Nothing the player does or reads changes.

What is true today: since v0.34 each level has its look (`RULES.md`, the level looks; `wild`, `edgeOf`, `looksNow`, `lookBehind`, `lookFront`, `TUNING.wild`). The verifier of v0.38 measured a slow scene and took it for corrosion; it was SWORD's look. Measured on `ronin-v67`'s code at 874x402, night 4, six armoured men standing, the CPU slowed 4x, the median frame over 3 to 7 s, three repeats each:

| The number | Level | ms a frame |
| --- | --- | --- |
| 0 | EARTH | 13.4 to 14.4 |
| +25 | WIND | 14.7 to 15.5 |
| -25 | SWORD | 21.6 to 23.5 |

So the first level on the blood side, where most blood nights spend most of their time, costs about 9 ms a frame at 4x: half again the whole scene. BLOOD, FIRE, LIGHT and VOID were measured at v0.34 one at a time and on other scenes; they have not been measured this way.

## What the player gets

1. **A blood night runs as smoothly as a mercy night.** SWORD's look (the red rim on him, the dripping blade, the mist) is drawn for no more than about 1.5 ms a frame at 4x over the same scene at EARTH.
2. **Every level is measured the same way, and any other level that costs more than about 2 ms over EARTH is brought down too:** WIND, LIGHT, VOID, SWORD, BLOOD, FIRE, each standing, and each in a cut (the blade's look is busiest in a stroke) and in bullet time.
3. **The looks are the same to the eye.** A still of each level before and after, side by side, shows no difference a person would point at. If a look cannot be made cheap without a visible change, it is left, and the report says which, what it costs and what the cheaper version would look like (a still), for the designer to pick.

## How (the builder's to find; what is known)

- Find the cost by measuring, not by reading: turn parts of the look off one at a time (`TUNING.wild.on`, then each part) until the cost is found. The usual causes in this code have been: a filter or shadow blur set each frame, a tinted copy of a painting made each frame instead of once a pose (`fireBake` and `corrCanvas` show the pattern: made once, kept, drawn), a full-screen gradient or composite pass, and work done once a man when once a frame would do (`lookBehind` runs behind him and every man).
- The measure becomes a kept tool: `tools/checks/ronin/_perf-levels.mjs` (the underscore keeps it out of the suite; `npm run -s check ronin _perf-levels`), which prints a table: each level, standing, in a cut and in bullet time, ms a frame at 4x against EARTH, with the scenes alternated and repeated so this machine's noise (about ±3 ms on a single run) shows. It measures wall-clock time from node around batches of frames, because the check harness fakes the game's clock. A working example of the method is in the v0.38 fix round's notes (`RULES.md`, section 19, v0.38.1).

## Out of bounds

No change to what a level is, when it comes, what a stroke does, the second button, the save or the export. No new look. No art.

## Acceptance

1. `_perf-levels` on this build: SWORD standing within 1.5 ms of EARTH; every level in every one of the three moments within 2 ms of EARTH's same moment, or named in the report with its cost and why it was left. The same table from the build before, for comparison, in the report.
2. Stills of each level before and after at 874x402 in `docs/games/ronin/frames-v40/`, in pairs; the builder has looked at each pair and says what, if anything, differs.
3. `looks`, `wildlooks`, `powers`, `power2`, `levels`, `mercy`, `butcher` and `verify-v67-corrode` pass; smoke passes. A look's check that pinned a pixel count or colour is moved only if the still pair shows the look unchanged, and the report names each one moved.
4. Nights play the same: `gate` and `palace` pass with their pins untouched.
5. `RULES.md` (the level looks, section 19) and `CODEMAP.md` updated where a named thing moved.

## Open, taken the simplest way

- If the cost is in the mist, which is the same on every frame for a given strength, it is drawn once to a canvas the size of the stage and kept until the strength changes.
