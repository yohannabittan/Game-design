# pixelfx (found by the designer, 2026-11-29)

https://github.com/patch-gg/pixelfx — MIT (Patch, and Hugo Duprez for the code it adapts; keep their notice). 244 pixel-art effects, each one small JavaScript file drawing into a color buffer and a light buffer: fire, explosions, impacts, melee smears, projectiles, spawn and death, weather, UI, pickups. No images. It renders effects to sprite sheets and GIFs with Node, and comes with a Claude Code skill whose method is ours: draft, render, look, refine.

**What fits us:**
- **Arena:** hit sparks and blood, slash smears for the sword, the bow's arrow hits, dust and death puffs, the fall scenes (the lion's leap, the sand). Its "acting" rules (wind up, freeze on contact, recover, hit-stop) are the juice Arena already chases. Arena's painted backdrops are pixel-art in style, so pixel effects should sit well there.
- **Ronin:** the dojo's slicing smears and splits, if that direction is picked.
- **Launch:** less so; its look is smooth pastel, not pixel.

**How to use it without breaking ADR-0002 (no runtime dependencies):** bake chosen effects to sprite sheets with its own render tool, recolored to our palettes, and ship them as art (webp in `assets/`, listed in `sw.js`), like any art pack. Copying an effect's code into a game instead would need an ADR.

**First try, when a step wants effects:** a Sonnet sketch baking two or three (a sword-hit spark, a slash smear, a dust puff) beside today's Arena hit, as a still and a GIF, about US$1.

## Tried in Arena, 2026-11-29: not for Arena

Sketch: `docs/games/arena/sketches/pixelfx/` (before and after GIFs, the baked strips, `NOTICE.md`). Its effects are thin, dithered detail drawn for about 320x180 screens: at Arena's size they are either faint threads or coarse streaks beside the painted art. Only the bold ones survived (a gold clash star, a slash smear), and the designer passed on both: "I don't think we need this either, but it's good to have these pixel art animations for future pixel art games." **Keep it for a game drawn in pixel art from the start**, at a low resolution where its detail is native; its render tool bakes sprite sheets that ship as art (ADR-0002).

- 2026-11-29: tried for Ronin as a full pixel-art look (`docs/games/ronin/sketches/pixel/`); the designer preferred Ronin's flat night look. Still on file for a game that starts as pixel art.
