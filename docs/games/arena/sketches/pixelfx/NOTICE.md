# Notice

The sprite strips in `strips/` were baked from effects in **pixelfx** (https://github.com/patch-gg/pixelfx), MIT licence, by Patch and Hugo Duprez (whose pixel-art effects work the library adapts). They are recolored toward Arena's warm palette with pixelfx's own `tools/render.mjs --sheet --opts`. Keep this notice and the MIT licence with them if any ship.

| strip | pixelfx effect | recolor |
| --- | --- | --- |
| `spark-steel` | `impacts/hit-spark` | none (its own orange) |
| `spark-blood` | `impacts/hit-spark` | `PAL.blood` |
| `clang-parry` | `impacts/parry` | none (its own gold) |
| `smear-slash` | `melee/sword-slash` | blue to warm steel and cream |
| `thud-dust` | `impacts/blunt-hit` | sand tones |
| `land-dust` | `impacts/heavy-landing` | `PAL.dust` |

Each `.json` is the Aseprite-style atlas (frame size, columns, fps, pivot). `*-contact.png` shows every frame. Throwaway sketch: nothing here is wired into `games/`.
