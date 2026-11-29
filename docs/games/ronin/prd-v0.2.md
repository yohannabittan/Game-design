# PRD v0.2: Ronin, the rooftop duel (the milestone)

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.2 (replaces v0.1's climb) |
| Pattern | P4 (timing a cut) + a banked peak |
| Date | 2026-11-29 |
| Status | locked |

The design is `concept-v2.md`, built from eight sketch rounds with the designer. **The feel reference is the round 8 sketch, `sketches/silhouette.html`, with its default switches.** Where this PRD and the sketch disagree, this PRD wins; where this PRD says nothing, do what the sketch does. The sketch is throwaway code: rebuild it properly, don't paste it.

The designer on round 8: "OK, we're getting somewhere special." **It passes if** the designer replays it to get bullet time right again, and it makes them smile.

## 1. Pitch

A lone ronin stands planted on a moonlit rooftop and they come at him from every side. You only cut. Cut the body and he dies; meet his blade as it swings and you parry; hit his steel any other time and it bites back. Bank your focus, and spend it on bullet time when the moment is right.

## 1b. Context, story, characters, emotion

One man against many, a samurai-film rooftop at night. The feeling is stillness and precision, not frenzy: reading a tell, waiting, one clean stroke. The high is a bullet time that threads three or four fighters caught mid-attack, then the full-speed replay, the sheathe and the click, then they all fall.

## 2. The first ten seconds

Play. A red sky, a huge moon, a pagoda behind. The ronin stands in the middle of the roof. One ninja walks in from the right, raises his kunai (it glints), and you slash through his body: a split, a spray of red, a hit-stop. The next two come from both sides. Nothing appears out of nowhere.

## 3. Core loop and session shape

Read the tells, cut, parry, fill the shuriken, spend bullet time. One run lasts **60 seconds** or until three hearts are lost. Then the score, your best, and a one-tap retry. Waves grow from 2 fighters to 6.

## 4. Controls

**Landscape** (ADR-0013: lock landscape in the manifest, HUD inside all four safe-area insets). The whole screen is the scene, with no black bands on any phone shape. Either thumb, one at a time.

- **Draw a stroke anywhere:** it cuts through the air where the finger draws. Everything the stroke crosses is judged where it crosses (body, blade, plate, pole, thrown kunai). Strokes must feel instant: the cut shows on the frame the finger moves.
- **Tap** (a touch that barely moves, under 14 px and 0.4 s) when the shuriken is full and a fighter is on the roof: bullet time. A tap at any other time does nothing.
- The ronin never moves around the roof. He swings along each stroke, steps into it and recovers (round 7's feel).
- Occlusion: fighters close in to the ronin, in the middle; the thumb draws across them, and the cut trail shows where it went.

## 5. Skill model

- **Floor:** cut bodies as they walk in. The first waves teach one thing at a time.
- **Ceiling:** parry on the glint, find the sash on the armoured samurai, cut the halberd's pole, cut kunai out of the air, and save bullet time for the moment three or four are lined up mid-attack.

## 6. Randomness policy

Waves are built in setup from a seed (`makeRng`, ADR-0008): which fighters, from where, and when. Nothing random in resolution. Sparks and blood are cosmetic.

## 7. Goal, fail, score

- **Body cut:** kills. Score as the sketch (10 plus a chain bonus). A thrown kunai cut out of the air scores.
- **Parry:** a stroke that meets his blade **during his swing** (once the blade glints, the last part of his wind-up, until it lands) knocks him back and leaves him open.
- **Steel at any other time, or any armour plate:** the stroke stops with a dull clank, the ronin's blade is flung wide, and he is **exposed** for a while: strokes are ignored (drawn grey), a red ring shrinks, and the fighter you hit steps in. Exposed time by what you hit: kunai 0.3 s, katana 0.5 s, halberd blade, nodachi or club 0.7 s, armour 0.6 s (the heavy's 0.8 s). A tap still spends banked bullet time while exposed (the way out).
- **Not steel (cuttable, never punished):** a fighter who is staggered, knocked back or recovering, and the halberd's **wooden pole** (cutting it leaves him a stump).
- **Armour:** the armoured samurai and the masked heavy. A plate bites back; the plate you hit falls and the rest cracks, so the next hit cuts. The red sash at the waist cuts at once.
- **A blow that lands** costs a heart and breaks the chain. Three hearts.
- **Bullet time** scores per fighter cut, more for many, and a bonus for cutting everyone on the roof (as the sketch).
- **End:** the clock or the hearts. Show score, best, and the best bullet time (most cut). Best and best bullet time are saved through `E.save`.

## 8. Progression in v0.2

None beyond the best score. One rooftop, one run.

## 9. Content plan

**The cast**, each with its own silhouette you can read in black (hat, mask, horns, bulk, weapon):

| Fighter | Weapon | Attack |
| --- | --- | --- |
| Ninja | kunai | hop attack |
| Kunai thrower | kunai | throws one at you (cut it) |
| Swordsman | katana | slash (parry on the glint) |
| Spearman | halberd: long pole, big curved blade | sweeping arc from the second rank |
| Brute | iron club | overhead slam |
| Armoured samurai | katana; helmet, shoulder plates, chest plate, red sash | slash |
| Masked heavy | nodachi; metal mask, pauldrons, chest plate | cleave |

**Arrivals,** each seen before it can hurt you: walking along the roof from either side, climbing over the front edge, standing on the higher roofs behind, then crouching, then dropping, and running the beam across the back before leaping over.

**Waves:** a seeded list in `game.js`, the first ones teaching one thing at a time (a body cut; a parry; a thrower; a spearman; armour), then growing to 6. The sketch's order is the starting point.

## 10. Juice list

As the sketch: the split body, the red spray, hit-stop, a bright clang and sparks on a parry, a dull clank and a red-flickering blade when exposed, a little shake on a blow taken, the shuriken's points lighting one by one, the slow sheathe and the click, and the fall.

## 11. Art direction

**Style 3, graphic silhouette** (`docs/art/candidates/ronin/ronin-style-graphic.png`): near-black figures, a deep red sky, a huge pale moon, a pagoda and lanterns behind, only blades and eyes lit, a thin moonlit rim on every figure. The ronin holds a katana (a long, slightly curved single-edged blade, a round guard, a long two-handed grip). Colour only in small accents (eyes, the sash, a blade's glint), and every tell is carried by a light. No ink or paper, no pixel art. Drawn in code on the canvas; no image assets in this step.

**Bullet time stays night:** deep crimson with a blood moon (the sketch's look A), never brighter.

## 12. Audio

Synthesised, as the sketch: the cut (pitch rising with the chain), the clang, the dull clank, the kunai tink, a muffled world in bullet time, the sheath click.

## 13. Modes

One. No settings switches in the game (the sketch's switch row is for sketching only).

## 14. Scope fence

Not in v0.2: the movement mode between rooftops, more rooftops, unlocks, story, art images, the share card, the daily. The v0.1 climb is replaced, not kept.

## 15. Acceptance criteria

1. Landscape at 844x390 and 667x375: the scene fills the screen, the HUD clears the safe areas, no console errors, `npm run smoke` passes.
2. A stroke shows on the frame the finger moves; frame time stays within budget during the busiest wave (`tools/perf.mjs`).
3. A body cut kills each kind of fighter that has no armour.
4. A stroke on his blade during the swing parries: he is knocked back, the ronin is not exposed.
5. A stroke on his raised steel before the glint exposes the ronin for that weapon's time; strokes in that time do nothing; a tap with a full shuriken still starts bullet time.
6. A plate exposes the ronin and drops; the next cut on that fighter kills. A sash cut kills at once.
7. Cutting the halberd's pole is never punished and leaves a stump.
8. A thrown kunai can be cut out of the air; one that isn't costs a heart.
9. Six clean kills fill the shuriken; it waits until a tap; bullet time slows only the fighters on screen and brings no new ones; blades and plates stop the bullet-time stroke; it has a limited reach.
10. When bullet time ends, the strokes replay at full speed, the sheathe and click, then the fall, and the score counts.
11. Nothing hurts the ronin without a visible arrival and a tell first.
12. Three hearts lost, or 60 seconds, ends the run; one tap retries; the best survives a reload.

## 16. Tuning table

Every number in `TUNING`: run length, hearts, wave gaps and sizes, each attack's wind-up, swing and range, the parry window (the sketch's `PARRY_LEAD` 0.6), the exposed times above, cut radii, bullet-time speed (a fifth), length (5 s) and reach, focus per kill, scores.

## 17. Open questions, given defaults (the designer may change any)

- **Bullet-time look:** A, the blood moon (the sketch's default). B, near-black, is the alternative.
- **The halberd's pole:** cuttable, not punished (the sketch's default).
- **Exposed time:** as listed in section 7 (the sketch's numbers).
- **Save shape:** best score and best bullet time. v0.1's save (best chain, best time) is dropped: bump `saveVersion` and write `migrate` to start fresh.
