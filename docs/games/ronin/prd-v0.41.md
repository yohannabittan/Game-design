# Ronin v0.41: the dawn's character at BLOOD and FIRE; the second button in bullet time; a man on the palace stair can be struck

Status: locked 2026-12-18. The designer, after winning the palace at FIRE on `ronin-v68`:

- "I like the black fire effect now but I still really don't like the blood and fire effect on the calligraphy character at the end of a level we should try to improve that." Four ways were filmed (the sketch's code is the patch `dawnchar/sketch.patch` in the orchestrator's scratchpad; its GIFs `fire-2.gif` and `blood-1.gif` beside it). The pick: "for the calligraphy characters I actually like the charred effect it's very cool and I think the blood drip ... way better than the first one so I think this is the strongest choice." So **FIRE: the ink chars (the sketch's way 2). BLOOD: the ink turns wet and drips (the sketch's way 1).**
- "I tried to trigger blood and bullet time and didn't manage." Earlier, of the two buttons: "they don't have to be at the same time as bullet time they are separate but stacking them can be a powerful synergy."

- **Added the same morning, while the build was in hand.** Of the palace: "when he walks down the stairs if I can't hit him there needs to be some kind of visible reason why." Three ways were filmed (a shadow, a rail, struck on the stair). The pick: "For the stairs we just need to make it that you can hit the enemies any time." So item 7.

What is true today (`RULES.md`): at a won dawn the brush lays the night's character, then it changes to the level: red for SWORD, a splat and red for BLOOD, the same with flame tongues for FIRE (`LV_TOP`, `levelExtra`, `inkDraw`). The second button refuses a tap while bullet time is open (section 9, "Use"). At the palace's dawn the place's top piece covers the top of 殿.

## What the player gets

1. **FIRE's character chars.** After the brush has laid it, an ember edge creeps along each stroke in the order it was brushed: a bright thin edge, a hot band behind it, a few sparks rising from it. Behind the edge the stroke is left black and cracked like charred wood: sparse, jagged, partial cracks (never stripes across the whole stroke), which cool from pale to a slow orange glow that breathes. The character's shape and brush texture stay readable at a glance. Quiet: no flame tongues, no splat, no red fill. The cracks and sparks must be seen on a phone at 874x402: a crack at least 1.5 stage px wide where it glows, a spark at least 2.
2. **BLOOD's character turns wet.** After the brush has laid it, dark red runs down through the ink from the top with a ragged edge over about 2 s, the strokes keeping their brush texture; a pale wet sheen follows the red and one glint crosses it. Then three or four slow heavy runs gather at the lowest ends of different strokes, hang, and fall as the blade's drops fall in the fight (the same numbers: `wild.blood.fall`, `drips`), splashing on the ground below, each leaving a thin darker streak. Then it is still. No splat. A run never forms where he stands in front of the character.
3. **SWORD's character** stays as it is (red). The void side, EARTH and the secrets' marks stay as they are.
4. **Wherever else a character is shown dressed as a seal** (the title's scrolls, the road's stops, a memory's telling seals if they use it): BLOOD and FIRE show the settled look of the new ways, still (wet dark red with its streaks; black with glowing cracks), at their small size. The old splat and tongues are gone from the game; code that only they used is removed.
5. **The whole character is seen at every dawn.** At the palace the top piece hides the top of 殿 today. At every night's dawn, at 874x402, 844x390 and 667x375, nothing of the place is drawn over the character, and the new effects (sparks, drops) are not cut off by it either. The simplest way that keeps the dawn's framing (as the gate's dawn already rises less) is the builder's choice; say which.
6. **The second button works in bullet time.** With bullet time open and the second button full, a tap on it (the tap rule) or E uses the power, as outside it: the ring, the sound, the filling emptied. Bullet time goes on; its clock and its marks are untouched by the tap.
   - **Corrosion in bullet time:** every armoured man in it is bare from that moment: a mark laid after it on him is read as on a man with no armour; marks already laid keep what they were.
   - **Stasis in bullet time:** as outside it (the men stop, the next wave is called at once); its clock already waits while bullet time is open.
   - **Corrosion's clock now waits while bullet time is open,** as stasis's does, so the two powers keep one rule.
   - A stroke that begins on the button and moves is a stroke, as today. A tap on the button while a line is held does nothing, as today. Not in the duel or a lesson, as today.
   - The other order (the power first, then the shuriken's button) works as today.

7. **A man on a palace stair can be struck at any time.** From the first frame any of him is drawn on a stair he can be struck: his body, his hand, his pole, his plates, where his painting shows them, for whatever of him is on screen. **His steel is not judged on the stair** (amended 2026-12-18 after the verifier: a stroke that met his blade there bounced and left the ronin exposed to a man who could not reach him, and the next stroke was ignored; a man on a stair is arriving, as a climbing man is, and a climbing man's steel is not judged): a stroke passes his blade and strikes what else of him it meets. His steel counts from the stair's foot, as on `ronin-v68`. (Today he is untouchable until the last quarter of a second of the flight; the probe: 15 frames of 83.)
   - This holds under the shuriken's button, the second button and the pause button too: a touch that begins on a button is the button's, as today; a stroke begun elsewhere that crosses him there strikes him. The rule for men up high under the buttons on the other nights is not changed.
   - Struck on the stair, he falls to the floor, as the rules already say; sent home, he goes back up the stair, or as the game does today for a man sent home on a stair. Bullet time, stasis and corrosion count him from the same first frame.
   - **Nothing about when he becomes dangerous changes:** the rest a halberdier or a thrower waits at the stair's foot (`arrive.rest`), a thrower's wait before his first kunai, and every man's first blow are counted from where they are counted today, so the night with nobody touched plays frame for frame as on `ronin-v68`.
   - The men who come down the ropes are as they are (struck once wholly on screen).

## Out of bounds

- No change to how a stroke on a man is judged anywhere but on the palace's stairs (item 7), to the levels' numbers, to the look of corroded armour, to the save, or to the fight's looks.
- Nights 1 to 5 with the same strokes and no tap on the second button in bullet time give the same result as on `ronin-v68`; night 6 differs only by item 7.
- `engine.js` untouched. No new art.

## Open questions, with the simplest answer taken

- **The cost of the dawn's effects:** anything expensive is made once when the dawn's change begins (as the sketch did), not per frame; a hitch of a frame at that moment is fine, a slow dawn is not.
- **Seeds:** where the cracks and the runs fall is decided in setup from the night's seed (ADR-0008); sparks and splashes are cosmetic.
- **Flashes off** (the title's setting): the glint and the ember edge are not flashes; nothing here pulses the whole screen.

## Acceptance (real taps and strokes through the input path, literals)

1. A won dawn at FIRE and at BLOOD on nights 2, 3 and 6 at 874x402: a GIF of each from the brush to the settled look in `docs/games/ronin/frames-v41/`, and a still of the settled look of every night's character (2 to 6) at FIRE and at BLOOD; the builder has looked at each and says what is rough. Night 1 has no red side.
2. No splat and no flame tongue is drawn at any dawn; SWORD's, EARTH's and the void side's characters are pixel-for-pixel as on `ronin-v68` at the settled frame.
3. At the dawn of every night at the three sizes, no pixel of the place's layers is drawn over the character's ink; a still of night 6's at each size.
4. The title's scrolls and the road's stops show a BLOOD and a FIRE character in the new settled looks; a still of each.
5. In bullet time with the bloodlusty button full: a tap on it uses corrosion (the export's `corrode` counts 1, the filling is 0), bullet time is still open, a mark laid afterwards across an armoured man's chest plate cuts him when bullet time ends; a mark laid on a plate before the tap is read as it was. The same with E.
6. In bullet time with the merciful button full: a tap on it uses stasis; the men on screen are stopped when bullet time ends for what is left of its 4 s; the next wave has been called.
7. Corrosion used outside bullet time, then bullet time opened by the shuriken's button 1 s later and held 3 s: corrosion still has about 4 s to run when bullet time ends (a man arriving then loses his armour).
8. A tap on the second button in bullet time when it is not full does nothing and does not end bullet time or lay a mark; a tap on the shuriken's button in bullet time still sheathes.
9. Nights 1 to 5, the same seeded night with the same strokes and no second-button tap in bullet time: the same result as `ronin-v68` (`gate` passes with its pins untouched); night 6 as items 12 and 13 say.
11. On night 6 at 874x402, 844x390 and 667x375, on each stair, at five points of the flight (the first frame he is drawn, a quarter, half, three quarters, the last frame): a real stroke across his body cuts him and he falls to the floor; across his fist sends him home; across a halberdier's pole cuts it; a stroke begun outside the buttons that crosses him where he is under the shuriken's button, the second button or the pause button strikes him. A GIF of a halberdier cut at the top of each stair.
12. Night 6 with nobody touched and hearts kept: every man's first blow and every thrown kunai fall on the same frame as on `ronin-v68` (literals taken from this build before item 7 is made). Men on the ropes: struck from the same frame as before.
13. `palace` and `gate`: a pin moved by item 7 (a bot that now strikes a man on the stair) is retaken and said; any other moved pin is a fault.
10. `RULES.md` (sections 9 and 12, the title's line, night 6's stairs, and the limits list), `CODEMAP.md` updated; the check files that mention a changed name are found by grep and pass.
