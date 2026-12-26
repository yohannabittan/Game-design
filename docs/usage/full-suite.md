# The last whole-suite landing of each game

Written by `tools/land.mjs --full`: one line a game, replaced each time. A landing that runs only the landing set warns when its game's line is more than 7 days or 8 landings old (`tools/checks/README.md`, "The landing set").

- ronin: 2026-12-26, `ronin-v75` (run by hand after the suite was pruned from 152 files to 135: 6,797 ok, 0 failed, 4 known bugs, in 1,700 s at three jobs; before the prune the same build ran 7,598 ok and 4 failed in 2,394 s, the four being stale checks)
