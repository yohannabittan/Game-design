# Ronin v0.12.2: a bigger candle that smokes; no polygon mountain at the hermitage

Status: locked 2026-12-02. A look change only.

## Why

The designer, on the first dawn (v28): "I love the cinematic start. The only thing is I want the candle a lot bigger, and when you cut the wick it should smoke. Apart from that I love it, it's perfect." Then: "There's one tiny thing that's now slightly out of place, and it's the polygon mountain in the background."

## What changes

1. **The candle is a lot bigger.** Today it is a thin white candle on a tall iron stand with a flame a few pixels high. It becomes a thick candle of real presence: the candle itself about as tall as his knee and as thick as his forearm, on a low stand or straight on a flat stone, with a flame about three times today's size and a soft warm glow on the ground and on him. It is the brightest small thing in the scene during the regard. The flame still stands where the draw's blade passes (the blade must visibly go through the flame, as now), and the top of the flame still parts from the wick and drifts up when it is cut.
2. **The cut wick smokes.** From the moment the flame is cut, a ribbon of pale smoke rises from the wick: thin at the wick, widening and curling as it climbs, drifting a little with the falls' air, pale enough to read against the dark and the red sky. It keeps rising through the sheathe and thins away over about four seconds as the dawn goes on. The wick's tip glows a dull orange for the first second and goes dark. In the short form on later clears, the same.
3. **The polygon mountain is gone at the hermitage.** Behind the hermitage the game still draws the rooftop nights' flat dark-red mountain shape in code. At the hermitage (the fight, the lesson there, the dawn, the scene, the title when it shows the hermitage) it is not drawn: the painted place stands against the sky and the moon alone. The rooftop nights keep theirs.

Sizes and durations in `TUNING`. No new images: the candle, glow and smoke are drawn in code, as the candle is today.

## Scope fence

Nothing else in the scene's order, timing, panels, sounds or save. No change to any fight.

## Acceptance

- `docs/games/ronin/frames-v12/candle.gif`: from the regard to the end of the smoke, at a frame rate that shows the smoke moving (under 2 MB), and `candle.jpg`: the regard with the big candle, the instant of the cut, and one, two and four seconds after, at 844x390 and 667x375.
- A still of the hermitage fight with no polygon mountain, and of a rooftop night with its mountain unchanged.
- The blade passes through the flame in the full scene and in the short form.
- `npm run check ronin` and `npm run smoke` pass; a check that pinned the candle's place or the mountain is changed to the new truth and named.
