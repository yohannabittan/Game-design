# PRD v0.8: Ronin, the other five fighters, painted

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.8 (a look step, with the hit tests that follow the look; built overnight alongside v0.6) |
| Date | 2026-11-30 |
| Status | locked |

**Why.** The ronin and the ninjas are painted whole poses that snap (v0.3); the swordsman, spearman, brute, armoured samurai and heavy are still blocky figures drawn in code and look plain beside them (`frames-v04/lineup.png`). The designer raised the art budget for this and asked the orchestrator to pick the designs. Art Pack 37 painted them: `docs/art/final/ronin/<fighter>-{guard,walk,tell,strike,reel}.png` and a weapon piece each (`swordsman-katana`, `spearman-halberd`, `brute-club`, `armoured-katana`, `heavy-nodachi`); points, scales and notes in `docs/art/HANDOFF-ronin-pack37.md` (by eye: measure again from the alpha); sheets `docs/art/candidates/ronin/sheet-37x.png` and `sheet-37y.png`.

Everything in v0.2 to v0.5 holds unless this changes it. What v0.3 did for the ninja is the model: read `prd-v0.3.md` and the ninja's painted code.

## 1. The figures

- Each of the five is drawn from his paintings, mirrored to face the ronin, at **one scale per man** (the handoff's: the swordsman about 145 stage units tall in guard, the spearman 150, the brute 175, the armoured samurai about 150, the heavy 170; grown men, as v0.4 A1c). Per-fighter variation stays within v0.4's few percent.
- **Poses snap** with the usual short smear: `guard` and `walk` alternate as he advances (anchored so the weapon fist hardly moves); `tell` for the wind-up; `strike` for the blow; `reel` when he is parried, knocked back, staggered or has just been disarmed. A disarmed man runs off as the painted ninja does (the walk pair, turned away, faster). For any moment with no painting (climbing over the edge, standing on the higher roof, the drop, the spring back after a blow) use the nearest pose and say which in the report.
- **His weapon is its own piece**, placed in his fist at each pose's grip point and angle and turned about its grip; the blade's glint (the parry signal) is drawn in code on the piece's steel as today. When he is disarmed, that piece is what spins away and stands in the roof (the club and the halberd lie flat, as now).
- Feet do not slide and he does not pop in size between poses.
- Eyes: one small lit slit where his face is, in code, per pose, as the ninjas have (it is what shows in the dark of night 3). The heavy's is under his hood.
- A cut man's painting splits along the stroke, as the ninja's does.

## 2. What you see is what you cut

For these five the hit tests now read the art, with v0.4's rules unchanged:

- **Body:** the painting's alpha, with v0.3's tolerance, and v0.4's rule that the hand beats the body's near-miss halo.
- **Hand:** the 16-unit disc at the painted weapon fist (both fists for the two-handed grips: either disarms).
- **Steel:** the weapon piece's own shape. The katana and nodachi: the blade. The halberd: its blade is steel; **its pole is a disarm** (v0.4). The club: all of it is steel.
- **The armoured samurai's plates** are the plates the eye sees: his helmet, his shoulder plates and his chest plate, as zones authored on each pose's painting. v0.2's plate rule holds (a plate blocks and exposes the ronin; the plate struck drops and the rest crack; the next cut kills). Since a painting cannot lose a plate, the cracked state is shown in code: a few pale crack lines across his armour and a plate-shaped piece flying off. **The red sash at his waist**, where a cut kills at once, is drawn in code over the painting so the spot shows.
- **The heavy's plates come back, visibly (2026-12-01).** The first build took them away, as below, and the auto-player's night got about 29% easier, all of it from him. So his five poses are repainted with a metal mask, big shoulder plates and a chest plate the eye can see (Art Pack 37, step 3), and those are his plate zones, with v0.2's plate rule, as for the armoured samurai. The paragraph that follows describes the first build and no longer holds.
- **Open while he climbs (2026-12-01).** A heavy coming over the roof's edge has no plate zones until he stands: a cut on his body there kills, as it does in the live game (whose code-drawn plates never followed him over the edge). With plates on the climb the auto-player's night was 16% harder than main; without, 5.6% harder (49.9 s survived on main, 47.1 s here; one seed, six stroke timings, and the runs spread wider than the gap). He has an orange sash at the hip, drawn in code, where a cut kills at once, as the armoured samurai has his red one.
- *(first build)* **The heavy has no plates any more.** His picked design is a hooded, maned figure in a long coat with no armour to see, and a rule the eye cannot see is not fair. He stays the hard one by his reach (the nodachi is half as long again as a katana), his low guard (the long blade covers his fist and much of his front) and his size. Say in the report how his difficulty changed on the verifier's matrix.
- The low guard of the armoured samurai and the heavy (v0.4 A1d) is in the paintings; the blade must cover the fist from the front in `guard` and `walk`, and the fist must be open to a stroke in `tell` and `strike`.

## 2b. From the verifier (2026-12-01), now part of the step

One rule for the two armoured men, in every pose and every moment, so that nothing a player can see lets a stroke pass through it:

- **A stroke that first touches the painted body kills, unless it lands on a plate that is still on him.** The plates are the mask or helmet, the shoulder plates and the chest plate, and nothing else: his coat, skirts, arms and legs are body. The sash only marks the surest spot. (The first build made the heavy's body his sash alone, and a cut through his coat did nothing.)
- **While he climbs over the edge he has no plates,** so there every cut on his body kills. (The first build dropped the plates there but left the body closed, so a climbing heavy could not be hurt at all.)
- **Once disarmed he is untouchable, as every disarmed man is** (`prd-v0.4.md`, A1c: "strokes pass through him, he cannot be cut, and he has no blade to block with"), sash included, from the moment the weapon leaves his hand until he is gone.
- A plate still exposes the ronin for its v0.2 time (armour 0.6 s, the heavy's 0.8 s).
- Fairness comes before the difficulty target: if this rule moves the auto-player's night outside 10% of main, say so and leave it.

## 2c. v0.8.1: a plate is met only where a plate is painted (2026-12-01)

The second verifier found the armoured samurai's plate zones reaching up to about 10 stage units past the painted plate: a stroke that misses him by 8 to 10 px can cost a plate and expose the ronin. A block the eye cannot explain is the one thing this step exists to remove.

- **A stroke meets a plate only where it crosses that plate's painted pixels,** within `cut.plate` (2 units). Past that it is whatever is really there: his body (a kill), or air (nothing). The same for the heavy's mask, pauldrons and chest plate.
- A stroke clear of everything drawn never kills, blocks or disarms. (The cut's own kindness, a near miss that still cuts a body, stays as v0.3 set it; a near miss never punishes.)
- A man near the top of his climb is cut only where he is drawn above the roof's edge, not through the roof face below it.
- Acceptance: the second verifier's check (`tools/checks/ronin/_todo-plate-overhang.mjs`) passes and joins the suite, with any of its cases that are a stated tolerance (steel, the body's near miss) recorded as such in the check, not loosened silently; a check strikes the heavy's chest plate; `armour.mjs` still finds no stroke through a visible body that does nothing; night 4 by the auto-player is reported against v0.8.

## 3. Loading, fallback, speed

- WebP in `games/ronin/assets/`, listed in `sw.js`; the menu waits for them as it does for the others; a figure whose images fail is drawn in code with its v0.4 hit tests for the session.
- Paintings are drawn from pre-scaled copies. Frame time with eight fighters on the roof should now be **no worse than v0.4, and is expected to be better** (the grown code figures' fill area was the cost).

## 4. Working beside v0.6

Another builder is turning the game into four nights in the same file at the same time and will add one function that says how lit a fighter is (the darkness of night 3). Keep every painted fighter's drawing behind one draw function per fighter so a dimming factor can be applied at the join; don't touch the night, menu, ending or wave code.

## 5. Scope fence

No new fighters, moves, rules or waves. No change to the ninjas or the ronin. No tutorial.

## 6. Acceptance

1. At 844x390 and 667x375 the five are their paintings from the first frame they appear; no console errors; `npm run check ronin` and `npm run smoke` pass.
2. A filmed overlay sheet (`hands.png`, as v0.4's) shows the hand disc on the painted fist in every pose of every fighter, mirrored too; and the steel and plate zones on what they cover.
3. On each of the five: a stroke that first touches the hand disc disarms; one that first touches steel blocks (or parries in the swing); one that first touches a plate (armoured only) blocks and drops it; one through the painted body kills; one that misses the painting by more than the tolerance does nothing. At any thumb speed, at both sizes.
4. The verifier's matrix script gives, per kind, a disarm share within 15 points of v0.4's for the swordsman, spearman and brute; the armoured samurai still blocks most frontal chest strokes in guard; the heavy's numbers are reported.
5. The auto-player's night survives within 10% of v0.4's (the game is no harder or easier for the change of drawing).
6. No foot slide or size pop between a fighter's poses; the weapon stays in the fist.
7. With an image blocked, that fighter is drawn in code and the night plays.
8. Frame time with eight fighters on the roof is no worse than v0.4 (measured from the Node side; say that the rig renders in software).
9. A line-up still of the whole cast beside the ronin at game size.
