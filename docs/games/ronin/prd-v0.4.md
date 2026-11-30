# PRD v0.4: Ronin, the way of the hand

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.4, in two builds: **A, the hand** (rules) and **B, the three ways** (the night's end and its ending) |
| Date | 2026-11-30 |
| Status | locked |

**Why.** The designer survived a night on the painted build ("I locked in and made it") and, the same day, found what the game is about (`concept-v2.md`, from "Scoring with meaning" to the end): "it's all about the masterful, peaceful avoidance of violence and death"; "a master disarms, but it's risky to disarm, because if you hit the blade itself it blocks." They played the disarm sketch (`sketches/disarm.html`, `playtests/2026-11-30-disarm-sketch.md`) and enjoyed it. This step puts that into the real game and gives a night an end worth earning.

**References.** Feel: `sketches/disarm.html` (round 2: large hand, no ring, the hand wins in bullet time). Ending: `sketches/ronin-ending/` (`ending-moon.gif`, `brush.js`, `moonend.js`). Cut style: `sketches/ronin-cuts/` (style C). Art: `docs/art/final/ronin/` and `docs/art/HANDOFF-ronin-pack36.md`. Sketches are throwaway code: rebuild properly.

Everything in v0.2 and v0.3 holds unless this PRD changes it.

---

## Build A: the hand

### A1. One stroke, three outcomes

Where a stroke first touches an armed fighter decides:

- **His body: he dies** (as today).
- **His weapon hand: he is disarmed.** The weapon is struck from his grip, spins away and sticks in the roof (or drops); he reels, clutches his wrist, turns and runs off the way he came, unharmed. Bloodless: no spray, no split. He does not come back that night.
- **His blade or plates: it blocks** (v0.2's steel rules, unchanged: a parry on the glint, a punish otherwise).

- **The hand target** is a disc of `hand.r` (16 stage units, the sketch's "large") at the weapon's grip point, wherever the weapon is held in that pose. No ring or hint is drawn on it.
- Order along the stroke decides, piece by piece as strokes are judged today. A stroke that starts inside two zones at once takes the hand over the body, and the blade over the hand.
- It applies to **every armed fighter**: ninjas and throwers (kunai), swordsmen and the armoured samurai (katana), the heavy (nodachi), the brute (club), the spearman (the halberd: either hand on the pole; cutting the pole itself is also a disarm now, and he runs). For the five code-drawn fighters the grip point comes from their pose; for painted ninjas from the painting's grip point.
- A fighter who is disarmed has no hand target and cannot hurt the ronin. **While he runs away he is untouchable: strokes pass through him, he cannot be cut, and he has no blade to block with** (the designer, 2026-11-30: "someone disarmed runs away invincible but can no longer block your blade"). A bloodless night can't be spoiled by a stroke at a man already running.
- A thrown kunai cut from the air is neither a kill nor a disarm.
- While the ronin is exposed, strokes are ignored as today.

### A1b. After a blow lands, he jumps back (the designer, 2026-11-30)

"When someone hits you, maybe they jump some distance back and then come back and attack." A fighter whose blow lands on the ronin springs back `hit.back` (about 90 stage units, a visible hop) before he comes in again with a fresh tell, so a hit is one clear event with a breath after it, never a flurry at arm's length. He can be cut, disarmed or blocked as usual while he does.

### A1c. Grown men, not children (the designer, 2026-11-30)

"Now there are small enemies; variation is good, but it kind of makes them look like children's proportions." A whole figure is never shrunk to make variety. Every fighter is drawn at an adult's scale against the ronin (a standing ninja comes to about the ronin's shoulder or higher; a crouching run is low because he crouches, not because he is small). Per-fighter size variation is at most a few percent; variety comes from the type, the pose and the build (the brute and the heavy are bigger).

### A1d. From the verifier (2026-11-30), now part of the step

- **The hand beats the body's forgiveness.** The body's near-miss allowance (the tolerance that lets a sloppy stroke still cut) never takes a stroke that enters the hand disc: a stroke through the drawn fist disarms at any thumb speed and at both phone sizes. Only a stroke that truly crosses the drawn body before it reaches the disc kills.
- **Body zones are the size of the men.** The code-drawn fighters' body and limb zones scale with them, and a fighter's own weapon arm is never a body zone that hides his hand (the brute's swing).
- **Armour still protects.** The armoured samurai and the heavy hold their blade across the fist in guard: from the front, a stroke at chest height meets the blade or a plate. Their hand is open in the wind-up and the swing (the arm is raised, the blade away from it) and from above or behind. Disarming them takes timing; it is never the easy answer to armour.
- **A tap ends bullet time.** When the player has drawn what they want, a tap (the same tap that started it) sheathes at once. It also still ends when everyone is disarmed, on a clang, or when the time runs out.
- **No harder than before, and no slower.** With the same simple body-cutting auto-player over the scripted night, this build survives within 5% of v0.3.1 (bigger men close in further rather than striking from further away). Frame time with eight fighters on the roof is within 5% of v0.3.1.
- **The multiplier is hidden at x1.0**; it appears with the second clean action.

### A2. The ninja runs weapon first

The ninja's run uses the kunai-forward pair (`ninja-run-1`, `ninja-run-2` in `docs/art/final/ronin/`, replacing the arm-pumping pair): the kunai fist is held out in front through both steps, so as he comes at the ronin the stroke meets, in order, the blade, the hand, the body. The kunai sits in that forward fist in both frames and does not move between them.

### A3. Bullet time: the hand wins

- Each fighter on the roof gets **one mark** per bullet time: **disarmed** if any stroke of that bullet time touches his weapon hand, even if a stroke also crosses his body before or after; **cut** if strokes only cross his body. A cut mark is upgraded to disarmed by a later hand touch; a disarmed mark is never downgraded.
- Blades and plates stop the stroke as today. **A clang ends bullet time at once.**
- **Nothing resolves until the clang or the end of the time.** Then, after the full-speed replay and the sheathe, everything resolves together: the disarmed drop their weapons and run, the cut fall.
- **In bullet time the hands are shown** (the designer, 2026-11-30: "maybe bullet time should show the rings for the hands"): as time slows, a thin pale ring appears on every weapon hand on the roof, so the player can plan the line. Outside bullet time there is still no ring.
- Shown as it happens: a thin red line across a cut fighter; the ring on a touched hand snaps bright and full while his red line, if he had one, fades. The count at the top reads "disarmed 2 · cut 1 of 3".
- All of them disarmed and none cut (at least `bt.allMin` 3): a pale flash and the words "no blood".

### A4. What scores

**Comic-book call-outs, not "+14"** (the designer, 2026-11-30: "comic book style call outs for what the cuts are, and a more obvious multiplier chain thing will be more juicy, fun and interesting about the streak than the current +x"). Each cut pops its name by the fighter in bold, slanted lettering that punches in, holds a beat and is gone, bigger and louder for the better cuts, in the game's black, red and pale. **The chain is shown as a big, obvious multiplier** near the top centre ("x1.5"): it bumps with every clean action, grows and heats up as it climbs, and visibly breaks when a blow or a clank resets it. **Picked (the designer, 2026-11-30):** the chain is the big numeral that shatters ("the multiplier shatter is sick"; chain style 1 in `sketches/ronin-callouts/`), and the call-outs are small brushed words ("I like the D brushed word"; `callouts-D.gif`): brushed capitals about a ninja's head high, pale for kills and gold for DISARMED, one short brushed stroke under them along the cut, fading like ink drying. The first round's big comic bursts were "too big and not really on theme".

| Cut | Word | Points (first guesses, in `TUNING.score`) |
| --- | --- | --- |
| A kill that grazes (the stroke leaves the body less than `clean.depth` from where it entered, or only clips a limb) | none (a small plain number) | 10 |
| A clean halving (the stroke passes through the middle of his body, in one side and out the other) | "CLEAN!" | 25 |
| A cut through the neck (the stroke crosses the painted or posed neck band) | "THE NECK!" | 40 |
| A disarm | "DISARMED!" | 60 |
| A parry on the glint | "PARRY!" | 10 |
| A thrown kunai cut from the air | "DEFLECT!" | 8 |

- The chain is a multiplier: +10% per clean action in a row (a kill, a disarm, a parry, a deflect), capped at `chainCap`; a blow taken or a clank resets it.
- Bullet time: each mark scores as above, doubled; each mark after the first adds `bt.step` more than the one before; "no blood" adds `bt.noBlood`.
- The night counts **casualties** (everyone who died) and **disarmed**, shown small under the score.

### A acceptance

1. At 844x390 and 667x375, on every kind of fighter and in every pose where he holds his weapon: a stroke that first touches the hand disc disarms him (weapon flies, he runs off, no blood); a stroke that first touches the blade blocks by v0.2's rules; a stroke that first touches the body kills.
2. The hand disc sits on the drawn fist in every pose, mirrored too (a filmed overlay sheet proves it).
3. A disarmed fighter never hurts the ronin, has no hand target, leaves the roof, and does not return; strokes through him while he runs do nothing (no kill, no clank).
3b. A fighter whose blow lands springs back before attacking again, with a full tell.
3c. No fighter is drawn at a child's proportions: a filmed line-up of every type standing beside the ronin shows it.
4. The ninja's kunai stays at one point relative to his chest through the run.
5. In bullet time the hand wins in both orders; marks flip from red to pale; nothing resolves before a clang or the end; a clang ends it; then all resolve together after the replay.
6. "No blood" shows only when everyone on the roof was disarmed and nobody cut.
7. Each scoring row gives its word and its points; the chain multiplies and resets as written; casualties and disarmed counts are right at the end of a scripted night.
8. Strokes stay instant; frame time in the busiest wave is no worse than v0.3.1.
9. How often does an ordinary stroke at an approaching ninja now block, disarm or kill? Measured and reported against v0.3.1 (the kunai is now in front, so more blocks are expected; if frontal strokes block more than about a third of the time, say so before landing).

---

## Build B: the three ways

**Built in parallel with A (2026-11-30)**, because the designer asked for the ending now. B reads the night's result only through four small functions that it defines near the top of its own code: `nightCleared()`, `nightScore()`, `nightCasualties()`, `nightDisarmed()`. On the current game, casualties are the kills and disarmed is 0 (so the sword saint's way cannot be earned until A lands); when A lands, only those functions change.

### B1. The night ends

The designer, on surviving a night for the first time (2026-11-30): "It was anticlimactic when I made it 60 s and it just said that the night was over." Surviving must feel like the peak of the night.

- **The night is timed by a stick of incense, not a grey bar** ("rather than just the grey bar showing the night going away, it would be cool to have a burning stick of incense or something like that"). A thin incense stick lies where the bar was, top centre, inside the safe area: its length is the time left, a small ember glows at the burning end, and a wisp of smoke drifts from it in the rooftop wind. In the last ten seconds the ember brightens and pulses slowly. It never flashes.
- **The dawn.** When the stick burns out, no new fighters come; the ones on the roof are let finish. When the roof is clear: the last ash falls, a single low temple bell (synthesised), the fight sounds stop, a line of first light opens along the horizon, the ronin sheathes slowly, and the view settles on the moon for the ending (B4). The whole moment takes two to three seconds before the brush starts, and cannot be skipped by a stray touch for the first second.
- Losing the hearts is a night lost: the stick snaps and goes dark, then the ending's grey stroke.

### B2. The three ways (they stack)

- **The way of the ronin:** you cleared the night.
- **The way of the samurai:** you cleared it with at least `ways.samurai` points (a first guess, set after the designer's first nights under the new scoring).
- **The way of the sword saint:** you cleared it with no casualties. *(Changed in `prd-v0.5.md`, 2b: at least 70% disarmed and the samurai's score.)*

Each is a seal. The rooftop's best seals are saved (`E.save`, a new save version with `migrate`), and the menu shows them.

### B3. The moon tells you

The moon is pale while nobody has died that night. Each casualty bleeds a little red into it (reaching a full blood moon at `moon.full` casualties, about 20). Bullet time's blood-moon look stays as it is.

### B4. The ending: the night's character, brushed on the moon

- The view settles on the moon; the night's character is brushed across it, large. This rooftop's character is 月 (moon), four strokes in the order `sketches/ronin-ending/` uses.
- **How complete it is is the score:** strokes are earned in order against `ending.strokes` thresholds; the last earned stroke may run dry part-way.
- **Its colour is the way:** a night lost, one grey stroke and "the night took you"; the ronin, black; the samurai, deep red, the whole character; the sword saint, the sky darkens and the whole character shines white with a soft glow and slow rays.
- Under it, small plain letters: the highest way earned, the score, casualties and disarmed. One seal stamped per way earned. Then "tap to go again" and the menu button, as today.
- The brush is drawn in code (seeded; bristle streaks, a wet start, a dry tapered tail), no images, no paper.
- **The character must be correct.** Its strokes are authored by hand from the standard stroke order and marked in the code and the changelog as "to be checked by a reader of Japanese before a release".

### B5. The cut: a quick impact frame

On a kill, one or two frames where the whole screen snaps to a stark two-tone still (black sky, white figures, a red slash), then back. Never more than three a second: kills closer together share one frame. One impact frame for the whole group when a bullet time resolves. A disarm gets no impact frame: a thin pale line and the flying weapon. A setting on the menu turns impact frames off (saved).

### B acceptance

1. The incense stick shows the time left, burns down with an ember and smoke, and replaces the grey bar; a survived night ends with the dawn moment after the roof clears, then the ending; a lost night snaps the stick and ends in the grey stroke.
2. Each way is earned exactly by its rule; they stack; the best seals survive a reload and show on the menu; an old save loads.
3. The moon is pale with no casualties and reddens with each one.
4. The ending shows the right number of strokes for the score and the right colour for the way, at both phone sizes, with nothing overlapping the letters or the seals.
5. Impact frames: one or two frames, never more than three a second, none on a disarm, off when the setting is off.
6. Nothing in B changes how a stroke is judged.

---

## Scope fence

Not in v0.4: a tutorial, more rooftops or characters, the last rush, the roof-to-roof run, painting the other five fighters, fear spreading, the leader's duel, sound design beyond a clank, a ring and a brush for the new moments.

## Open questions, given defaults

- **Points and thresholds** are first guesses, to be set from the designer's first nights.
- **A fleeing, disarmed fighter is untouchable** (decided by the designer, 2026-11-30).
- **The spearman's pole** is now a disarm (he runs) instead of leaving him a stump to fight on with.
