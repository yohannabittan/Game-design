# PRD v0.5: Ronin, the fall and the reveal

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.5 (a step on the ending built in v0.4 B; no change to how a stroke is judged) |
| Date | 2026-11-30 |
| Status | locked |

**Why.** The designer, after their first nights with the new ending: "We need an animation for the ronin dying. And I think we need to show the full character and only paint however far we get, because otherwise a failure is just one stroke and looks like nothing. And maybe after the black character is painted it then gets splattered in blood and goes red if it's the samurai's way, or it goes white and glowing if it's the sword saint's way. And probably the way should show up after the character is painted."

Everything in v0.4 holds unless this changes it. The ending's code is the block headed for B4 in `games/ronin/src/game.js`; the look references are `docs/games/ronin/sketches/ronin-ending/` and the frames in `docs/games/ronin/frames-v04/`.

## 1. The ronin's fall (a night lost)

When the last heart goes, the night does not cut to the ending. In order, about three seconds in all:

1. **The blow.** A long hit-stop (about 0.25 s) and, if flashes are on, one impact frame. The fight's sounds drop away.
2. **He reels** (`ronin-exposed`). His katana is struck from his grip, spins up and stands in the roof beside him, as his enemies' weapons do when he disarms them.
3. **He drops to one knee** (`ronin-kneel`), holding himself up.
4. **The fighters stop.** Whoever is on the roof lowers his weapon and backs away into the dark; nobody strikes a kneeling man, and no new fighter comes.
5. **He falls** (`ronin-fallen`: slumped on his knees, his hat on the roof before him). The incense stick snaps and goes dark. The lanterns go out one after the other. The sash tails settle.
6. The view rises onto the moon for the ending (section 2), with "the night took you".

- The paintings are `docs/art/final/ronin/ronin-kneel.png` and `ronin-fallen.png` (Art Pack 36, step 7; they have hands and no sword). Poses snap with the usual short smear; his feet and knee do not slide between them.
- Quiet, not gory: no blood on him.
- A stroke or a touch does nothing during the fall; a real tap may skip to the ending only after the first 1.5 s.
- If an image fails to load, the fall plays with `ronin-exposed` held, then fades.

## 2. The reveal (every ending)

The ending is now a sequence with one idea per beat:

1. **The whole character is shown first, as a ghost:** faint, like a pencilled guide on the moon, all four strokes, so the player sees what a complete night would have written.
2. **The brush paints in black as far as the score reaches** (strokes at `ending.strokes`; the last earned stroke may run dry part-way), over the ghost. This is the same for every night, lost or cleared: a lost night with a good score still shows most of the character, unfinished.
3. **Then the way changes it** (cleared nights only):
   - **The samurai's way:** blood splatters across the black character (a few big flung drops and one streak, in time with a low drum), and the ink turns deep red from where the drops land outward. By rule the character is complete.
   - **The sword saint's way:** the sky darkens, the moon dims, and light spreads through the character from the first stroke to the last, **completing any stroke the score left as a ghost**, until the whole of it glows white with the soft halo and slow rays. Calm; nothing strobes.
   - **The ronin's way:** it stays black and unfinished. A breath of stillness instead of a change.
   - **A night lost:** the black strokes dull to grey and the unfinished ghost fades out.
4. **Only then the words:** the way's name appears after the character has finished changing ("the way of the samurai"), then the score, casualties and disarmed, then the seals stamp one by one, then "tap to go again" and the menu button.

- A real tap skips to the finished ending (all beats resolved) after the first second, as today; it never skips straight to a new night in one tap.
- Timing lives in `TUNING.ending` and `TUNING.dawn`; the whole reveal from the first ghost to the last seal takes about five to six seconds for the samurai and the saint, shorter for the others.

## 3. Scope fence

No change to play, scoring, thresholds, the save, the incense or the dawn's first beats. No new character.

## 4. Acceptance

1. Losing the last heart plays the fall in order (blow, reel, sword in the roof, knee, fighters back away, fall, stick snaps, lanterns out), then the ending; nothing hurts or kills during it; taps and strokes do nothing for 1.5 s.
2. No foot or knee slide and no size pop between the three fall poses, at 844x390 and 667x375.
3. Every ending shows the ghost of the whole character before any ink.
4. Black ink first, on every night; the number of strokes matches the score.
5. The samurai's splatter and red, and the saint's light completing the character, come after the black ink and before any words.
6. The way's name appears only after the character has finished changing; then score, then seals.
7. A lost night with a score above the first threshold shows more than one stroke.
8. One tap never both skips the ending and starts a new night.
9. `npm run check ronin` and `npm run smoke` pass; the existing ending checks are updated only where this PRD changes the order, and named.
