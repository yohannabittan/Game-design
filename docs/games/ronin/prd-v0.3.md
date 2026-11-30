# PRD v0.3: Ronin, the painted ronin and the painted ninja

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.3 (a look step on top of v0.2's duel; play rules unchanged except the two hit tests below) |
| Date | 2026-11-30 |
| Status | locked |

**Why.** The designer played v0.2 (`playtests/2026-11-30-v02-first.md`): the foundation is there, but "there are elements of the drawing to be improved still in the main character" and "the sword needs art". He is built from triangles and boxes. Agreed through sketches the same day (`concept-v2.md`, from "The ronin, less rough" to the end): **painted whole poses that snap**, the katana and arms in code, a little living cloth. On the painted ronin in motion and the painted ninja: "This looks way better, go."

**The references.** How it should look and move: `sketches/ronin-painted/` (`ronin-painted.gif`, `ronin-painted-poses.png`, and its code `painted.js`, `seq.js`, with the measured foot anchors in `POSE`). The art and its anchor points: `docs/art/final/ronin/` and `docs/art/HANDOFF-ronin-pack36.md` (points are by eye: measure again from the alpha). The sketch is throwaway code: rebuild it properly.

## 1. The ronin

- **His body is one of eight paintings** (`ronin-ready`, `-windup`, `-cut-down`, `-cut-up`, `-cut-across`, `-follow`, `-exposed`, `-sheathe`), about 150 stage units tall, mirrored to face his cut. The game **snaps** between them with a one or two frame smear (a ghost of the last pose and a swept blade); no tweening.
- **A stroke is still instant** (v0.2 rule): on the frame the finger moves, he is already in a cut pose, chosen by the stroke's direction (down, up, flat), then `follow`, then back to `ready`. `windup` is never played before a cut; it may be used in the bullet-time replay's first beat or left unused.
- `exposed` while exposed, `sheathe` for the slow sheathe; `ready` breathes (a small bob) while he stands.
- **Arms, hands and katana are drawn in code** on top: black forearms from the painted sleeve openings to a two-handed grip, the v0.2.1 katana (edge on the outside of its curve, leading the cut), the thin bright trail. The blade follows the finger exactly as today and is still drawn over the fighters. In `follow` and `exposed` (sleeves flung apart) he holds it one-handed and the free hand is not drawn. In `sheathe` the painted hand at the scabbard is his left hand.
- **Cloth, few and long:** two long sash tails pinned behind the back hip so they clear his hakama, black with a thin pale rim. A slow drift while he stands, a whip against each cut, nearly frozen in bullet time, settling in the sheathe. One long ribbon from the back of the hat if it reads at game size; otherwise none. Fixed-step, seeded wind, cosmetic only (it never affects play).
- His feet never slide and he never pops in size between poses (anchor each pose by its planted foot and its own baseline).

## 2. The ninja (the kits that are ninjas today: the hop attacker and the kunai thrower)

- **His body is one of five paintings** (`ninja-run-1`, `-run-2`, `-tell`, `-strike`, `-reel`), about 110 stage units tall, mirrored to face the ronin. Run-1 and run-2 alternate while he advances (and on the beam); `tell` for his wind-up, and for the crouch before a drop; `strike` for the hop attack, the drop and the leap; `reel` when he is parried, knocked back or staggered. For moments with no painting (climbing over the edge, standing on the higher roof, the thrower's release) use the nearest pose and say which in the report.
- **The kunai is its own piece** (`ninja-kunai`), placed in his fist at each pose's grip point and angle; its glint (the parry signal) and the thrown kunai stay as v0.2 draws them.
- **Head-wrap ties** stream from the knot as two short cloth chains. His eyes are two small lit slits, in code.
- **Cut him and the painting splits** in two along the stroke line; the halves fall as the code halves do today, with the same spray.
- **What you see is what you cut.** For the painted ninja the hit tests read the art: a stroke that crosses his painted body (with v0.2's cut radius as tolerance) is a body cut; a stroke that crosses the kunai piece is steel (parry or punish by v0.2's timing rules). Build a small alpha mask per pose at load, test strokes against it in the pose's own space, and keep it deterministic. Every v0.2 rule about when steel bites, when a fighter is cuttable, and one stroke killing a fighter you can see still holds.
- The other five fighters keep their code drawings and their v0.2 hit tests until they are painted.

## 3. Loading and assets

- The paintings ship as WebP in `games/ronin/assets/` (the ronin's about 768 px, the ninja's about 512 px; keep each under about 80 KB), listed in `sw.js` so the game works offline (the smoke test checks the list).
- **Never show a code-drawn ronin or ninja and then swap to the painting.** The menu waits for the paintings (a moment at most); the night starts with them. If an image fails to load, that figure falls back to v0.2's drawing and hit test for the whole session.
- Draw from pre-scaled copies so frame time in the busiest wave is no worse than v0.2.1 (`tools/perf.mjs`, and a scratch timing of a full wave).

## 4. Scope fence

No new rules, enemies, waves, tutorial, ending or progression (they are next). No change to scores or tuning except numbers this step adds, all in `TUNING`. No engine change.

## 5. Acceptance

1. At 844x390 and 667x375: the ronin and the ninjas are the paintings from the first frame of a night; no console errors; `npm run smoke` and `npm run check ronin` pass (checks that looked at the ninja's old body segment are updated to the painted hit test, named in the report).
2. A stroke shows the ronin in a cut pose on the frame the finger moves; the blade still follows the finger.
3. His arms meet his sleeves and the katana sits in his hands in every pose; the blade never passes through his own body in a held pose.
4. No foot slide and no size pop between his poses, or the ninja's.
5. A stroke through any visible part of a painted ninja kills him, first time, in every pose and arrival; a stroke that misses his painting by more than the cut radius does not.
6. A stroke on the kunai follows v0.2's steel rules (parry on the glint, punish otherwise); a thrown kunai is still cut from the air.
7. The cut ninja splits along the stroke.
8. The sash tails move with each cut, never pass through the ground, never jitter at rest, and nothing about them changes play (the same input gives the same night with cloth on or off).
9. With an image blocked, the game still plays with the code-drawn figure.
10. Frame time in the busiest wave is no worse than v0.2.1.
