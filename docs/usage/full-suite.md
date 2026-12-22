# The last whole-suite landing of each game

Written by `tools/land.mjs --full`: one line a game, replaced each time. A landing that runs only the landing set warns when its game's line is more than 7 days or 8 landings old (`tools/checks/README.md`, "The landing set").

- ronin: 2026-12-22, `ronin-v72` (the whole suite ran on this build's game code: 6,870 ok, 6 failed, all in `seals.mjs`, whose stray touch in the top-left corner now lands on the dawn's feedback card; the touch was moved and the build landed on the landing set, 2,927 ok)
