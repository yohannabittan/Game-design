# Notice

The effects in `strips/` and embedded in `look.html` were baked from **pixelfx** (https://github.com/patch-gg/pixelfx), MIT licence, by Patch and Hugo Duprez (whose pixel-art effects work the library adapts; the sword slash is adapted from Sprite Fusion's open-source slash, MIT, Copyright (c) 2026 Hugo Duprez). Baked with pixelfx's own `tools/render.mjs --sheet --no-actor --opts`, recolored per palette. Keep this notice and the MIT licence with them if any ship.

| strip (per palette: night, lantern, hc) | pixelfx effect | used for |
| --- | --- | --- |
| `sword-slash` | `melee/sword-slash` | the crescent smear on every cut |
| `parry` | `impacts/parry` | the clang on the sword |
| `hit-spark` | `impacts/hit-spark` | sparks on a cut body |
| `heavy-landing` | `impacts/heavy-landing` | dust as the bodies fall |
| `poof` | `spawn/poof` | the cut bodies vanishing |
| `impact-frame` | `impacts/impact-frame` | the sheath click flash |

Throwaway sketch: nothing here is wired into `games/`. Characters, world and HUD are drawn in code in `look.html`.
