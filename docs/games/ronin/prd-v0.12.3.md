# Ronin v0.12.3: the slice through the candle is a blink

Status: locked 2026-12-02. A look change only, in the first dawn's scene.

## Why

The designer, on v29's candle: "The candle: can you make him slice it much faster?"

What the frames show today (`docs/games/ronin/frames-v12/candle.gif`, frame by frame): he snaps from the regard to the cut pose, and the blade then **rests in the flame** for the whole hold; the flame stays whole for about a quarter of a second, and then its top lifts off slowly. It reads as a sword laid against a candle, with the flame leaving of its own accord. It should read as a cut too fast to see.

## What changes

1. **The blade goes through and past.** From the regard, within about a tenth of a second, the sword is drawn and has passed through the flame and beyond it: he ends in the follow-through with **the blade clear of the candle** (past it, not in it). The candle stands on the blade's path, not at its resting place. If the painted cut pose cannot end clear of a candle that the path crosses, move the candle along the path (it may stand a little further from him or nearer), not the pose.
2. **One frame of the stroke itself:** a thin bright arc along the blade's whole path, from scabbard to follow-through, crossing the flame; it is there at the instant of the cut and gone within about a tenth of a second (today's arc lingers 0.22 s).
3. **The flame is cut in that same instant.** On the first frame of the follow-through the top of the flame is already off the wick and has jumped a little up and aside along the stroke; then it drifts up and fades as now. The wick is dark at once, the ember and smoke begin at once. No frame shows the blade and a whole flame together.
4. **Then stillness.** He holds the follow-through for about half a second, nothing moving but the severed flame, the smoke and the falls; then the slow sheathe as now. (The contrast is the point: a blink, then stillness.)
5. The ringing note starts on the frame of the draw, as now. The short form on later clears is the same cut.

Numbers in `TUNING.scene`. Nothing else in the scene changes: the regard's length, the panels, the candle's size, the smoke, the sheathe.

## Acceptance

- `docs/games/ronin/frames-v12/slice.jpg`: six consecutive frames at 60 frames a second across the cut (the last frame of the regard, then the next five), large, at 844x390: the regard; the arc and the follow-through with the flame's top already off; the blade clear of the candle in every frame after the regard.
- `docs/games/ronin/frames-v12/slice.gif`: from one second before the cut to three seconds after, at 30 frames a second or more, under 2 MB.
- A check in `dawn-scene.mjs` (literals): from the last frame of the regard to the follow-through pose is no more than 0.12 s; in the follow-through the blade's line misses the candle and the wick by a clear margin; the flame is cut on the same frame as the pose changes; the same in the short form.
- The `dawn-scene` and `hermitage` check files pass and `npm run smoke` exits 0 (the landing runs the whole suite).
