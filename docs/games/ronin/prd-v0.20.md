# Ronin v0.20: the wild looks

Status: locked 2026-12-07 for the designer's second push. The designer, 2026-12-01: "the demonic and saint ones unlock powers and crazy aesthetic stuff"; "when you unlock more seals you can get more looks"; "the demon's robe gets bloodied and the sword saint goes more white; I like the glowing red eyes and a red trail to the sword; I like flavouring the juice"; "maybe we should make the red character more fiery and bloody both".

## What it is

Today his look follows the night's number for everyone: the robe bloodies, the eyes redden, the trail goes red; or he whitens with a dark contour. That stays exactly as it is. On top of it, **holding a deep seal from any night unlocks a wilder look, worn whenever the night's number stands at that level or deeper** (the same rule as the powers, v0.18). A player holding no such seal sees nothing new.

| Seal held | Worn when the number is at | The look, added to today's |
| --- | --- | --- |
| Blood | blood or deeper | his blade runs red: a wet red line along the edge that drips now and then; a dark red breath of mist at his feet; his eyes leave a short red after-image when he turns |
| Fire | fire | the blade burns: low flame licks along it and trails off the tip in a stroke; embers rise from his shoulders and hat; where he stands the ground glows faintly; his trail is fire-edged |
| Light | light or higher | a soft pale halo behind his hat; pale motes rise slowly round him; his blade's edge is a thin line of light |
| Void | void | the radiant ring of the void seal stands behind him, large and faint, turning slowly; his outline is drawn in thin light; his trail is long, white and quiet |

- The looks ease in and out as the number crosses the level (about half a second), like today's looks.
- At dawn he stands in the wild look of the level the night ended at, if held.
- They are his alone: nothing about the enemies changes, nothing is hidden by them, and no hit box moves. The halo and the ring sit behind him and behind the men; flames and motes are small and never cover a weapon hand or a kunai in flight.
- On night 1 (the brush) the light and void looks may be worn (pale light suits the brush night); the blood and fire looks never are (its number only rises).
- All drawn in code from small prepared pieces (a flame strip, a mote, the seal's ring from the loaded seal image); nothing full-screen. Night 3's dark must keep its cost (`darkcost.mjs`): his look is not part of the dark layer's repaint. Say what a frame adds for each look.

## Scope fence

No new seals, no change to which look the number gives without seals, no change to the fight, the powers or the save.

## Acceptance

1. `docs/games/ronin/frames-v20/looks.gif`: each of the four looks for three seconds of a fight (under 4 MB); `looks.jpg`: each look standing, striking, and at dawn, at 844x390, and all four standing at 667x375, beside the same moments with no seal held.
2. With no seal held, frames of a fight at blood, fire, light and void levels are pixel-identical to the same frames on the build before (measure in your own run: the same seed and strokes with the seals removed and with the look switched off must match).
3. With each seal held and the number set at and around its level: the look is on at the level, off one above (below) it, and eases.
4. Frame cost stated for each look; `darkcost` still passes.
5. Your own check file and the `look`, `balance`, `powers`, `darkcost`, `places` files pass; `npm run smoke` exits 0 (the landing runs the whole suite).
