# PRD v0.9: Ronin, the end of a stroke, and the leap between rooftops

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.9 (two small steps, built side by side; either can land alone) |
| Date | 2026-12-01 |
| Status | locked |

Both come from the designer's first play of the journey (`playtests/2026-12-01-v08-journey.md`, `concept-v2.md`, "Three details from that play"). Everything in v0.2 to v0.8 holds unless this changes it. Neither step changes how a stroke is judged.

## Step A: the blade stops where you stop

**Why.** "When I let go of the stroke, the samurai does a kind of downward swing which feels unnatural, since the end of the stroke is where I want it to end." Today, on release, he snaps to the `ronin-follow` painting for 0.2 s with its blade fixed about 20 degrees downward, wherever the stroke ended. The designer tried three endings in the hand (`sketches/ronin-release.html`) and picked B: "b is good".

**The feel reference is version B of that sketch.** Where this PRD and the sketch disagree, this PRD wins. The sketch is throwaway code: rebuild it in the game, don't paste it.

- **When the finger lifts, the blade is where the finger left it,** at the angle and reach it had on the last frame of the stroke, and it holds there for a beat (`hold`, about a quarter of a second). His body stays in the cut's own pose. The `ronin-follow` painting is not shown after a cut.
- **A flick finishes along its own line.** If the finger was still moving fast when it lifted, the blade carries on a short way in the direction the finger was travelling, eased out, never turned downward, and holds at the end of that.
- **Then he returns to guard unhurried** (`back`, about a third of a second), blade and body together, no snap.
- **He is never busy.** A new stroke at any moment of the hold or the return is followed from the frame the finger moves, exactly as today.
- The same after a parry. Bullet time, the replay, the sheathe, being exposed and being struck are unchanged.
- Numbers in `TUNING`. If the follow painting is then used nowhere, stop loading it.

**Acceptance A**
1. After a slow stroke that stops, the blade's angle and tip a tenth of a second after release are where they were at release (within 2 degrees and 3 stage units), at 844x390 and 667x375, for strokes ending high, level and low on both sides.
2. After a flick, the blade ends further along the stroke's own direction, and never rotates against it.
3. The follow painting is never drawn after a cut or a parry.
4. A stroke begun during the hold or the return cuts on the frame it crosses a fighter.
5. Play is unchanged: the stored night hashes in the checks do not change.
6. A GIF from the real game, `frames-v09/release.gif`: one stroke that stops and one flick, each with a ring where the finger lifted.

## Step B: he leaps from roof to roof

**Why.** "Selecting a rooftop, maybe it should make him jump from roof to roof." The journey screen's little ronin stands on the night last played; today a tap on another rooftop starts that night at once.

- **A tap on an open rooftop sends him there:** he runs the roof he is on and leaps to the next, one leap per rooftop between, each a clear arc with a crouch before and a landing after, his sash streaming behind, then the night begins as it does today (or the first lesson, where that applies).
- **Quick:** about a third of a second a leap, the whole trip never more than about 1.2 s.
- **A second tap anywhere skips it** and the night begins at once.
- A tap on the rooftop he already stands on begins the night at once, as today. A locked rooftop does nothing, as today.
- No new images: his figure is drawn from the ronin's existing paintings or in code, whichever reads best that small; say which.
- A soft footfall on each landing (synthesised), quiet.

**Acceptance B**
1. From each rooftop to each other open rooftop, both directions, at 844x390 and 667x375: he arrives on the tapped rooftop and that night begins; the journey's saved place is as today.
2. The whole trip takes no more than 1.3 s; a second tap during it begins the night within two frames.
3. Taps during the trip never start a different night, and nothing is tappable twice.
4. A fresh save tapping night 1 still gets the first lesson; the lesson button and the release channel's locked rooftops behave as today.
5. A GIF from the real game, `frames-v09/leap.gif`: a trip across three rooftops.

## Scope fence

No playable jumping game (a later idea), no new places, no new paintings, nothing in how strokes are judged.

## Acceptance for both

`npm run check ronin` and `npm run smoke` pass.
