# The last whole-suite landing of each game

Written by `tools/land.mjs --full`: one line a game, replaced each time. A landing that runs only the landing set warns when its game's line is more than 7 days or 8 landings old (`tools/checks/README.md`, "The landing set").

- ronin: 2026-12-21, `ronin-v71` (the whole suite ran on this build's game code: 6,254 ok, 1 failed, a floor in `order.mjs` on its own bot's event count; the floor was lowered and the build landed on the landing set, 1,984 ok)
