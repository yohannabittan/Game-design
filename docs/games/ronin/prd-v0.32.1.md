# Ronin v0.32.1: mercy within reach, after its verifier (landed with v0.32 as one build)

Status: locked 2026-12-13. The mercy build (`prd-v0.32.md`) was moved on top of the live gate build (`ronin-v59`) and checked by an independent verifier, who found one real fault against the designer's words, two places where the hands are still not easy enough, and smaller things. Fixes for faults a check found and first numbers: the orchestrator's call; the designer is told afterwards. The verifier's files (`tools/checks/ronin/*v60*`) are the targets.

## What changes

1. **A man who counts in bullet time can be disarmed.** Today a climber whose head clears the edge joins bullet time and the count grows, but he has no hand until his climb ends, which at bullet time's speed is after it is over (measured: 2.8 of its 5 seconds): he can only be cut. The designer: "anyone entering the screen should immediately be disarmable". From the moment a man is in bullet time, a touch on his painted weapon hand marks him disarmed, in every state in which he can be marked at all (climbing, crouched before a drop, dropping, stepping out of night 5's doorway, crouched at its eave). If in some state no hand is drawn on him, he is not in bullet time until one is.
2. **On the heavy and the armoured samurai, the sword's round guard is part of the hand.** Today a stroke for the fist from the blade's side meets the guard first and bounces (a quarter to a third of clean strokes on the heavy, a fifth on the armoured man). On these two kinds a stroke that meets the guard's disc is a disarm, in a fight and in bullet time (where the guard no longer ends it and is not lit). The blade itself is steel as before.
3. **On the heavy and the armoured samurai, a stroke heading for the hand waits for it.** Today a clean stroke for the heavy's fist in guard still kills about one time in eight, when it crosses a little of his body on the way. Section 4.3's rule for a graze (a touch that is still heading for his hand, the hand's disc ahead along the stroke within `hand.look`, waits: the hand if the stroke reaches it; the kill if it turns away, meets anything else, lifts or pauses `hand.wait`) is applied, on these two kinds only, to a stroke that enters the body as well. A stroke that begins inside his body is not waiting for anything: it kills, as now.
4. **Two fists on the sword.** In the repainted guard and walk the heavy's rear fist (and, less, the armoured samurai's) hangs empty beside a hilt that ends at the front fist. The sword is laid so that both fists are on it: the hilt reaches the rear fist (the painted grip carried back in code if it is too short), with no change to where the hand is judged.
5. **Nobody strikes without a wind-up inside his first 0.4 s.** `stepIn` (a man who strikes at once when the ronin is exposed) and the rush path honour `arrive.rest` as the ordinary wind-up does.
6. **The practice sword in the duel shows what it cannot do.** With it worn, the red bar is drawn dimmed with a stroke through it and the lessons do not ask for the plates or the body (they are passed over and count as seen only when learned with a sword that cuts). Today a player wearing it who goes for red gets clacks for ever and no sign why.

## Out of bounds

Everything else in `prd-v0.32.md` stands. The swordsman, the thrower, the halberdier and the brute are judged exactly as in the build under check. No number of a night changes. No save change.

## Left as it is, and said

- On night 4 the extra thrower begins with wave 10: night 4's hand-written opening is nine waves.
- Night 5 keeps its own arrivals; nothing there comes down inside a blade's or a pole's reach.
- A man is touchable from the moment his head shows over an edge (an older rule).

## Acceptance

- `verify-v60-bt.mjs` passes as written (it fails today on 1); the same for a dropper and, on night 5, a man at the doorway and at the eave.
- The verifier's table of strokes meant for the hand (`_verify-v60-hands.mjs`), on this build: for the heavy in guard, clean strokes eight units off the fist's centre from sixteen directions disarm at least 80% and kill none; walking and wind-up no worse than before this step; the armoured samurai at least 90% in guard, walk and wind-up; the swordsman's rows identical to the build under check. The table is printed in the report.
- A stroke that begins on the heavy's body and ends on his fist still kills.
- A stroke into the heavy's blade (not its guard) bounces in a fight and ends bullet time.
- Stills of the heavy and the armoured samurai in guard, walk and wind-up with the sword in both fists.
- A man placed in range of an exposed ronin 0.2 s after becoming touchable does not strike before 0.4 s.
- With `w0` worn the duel's red bar is dimmed and struck through at the three sizes, and a first try's lessons go parry, white, fight.
- `mercy.mjs`, `verify-v60-grace.mjs`, `verify-v60-blunt.mjs` (its bullet-time line re-aimed so that it crosses bodies only), `gate.mjs`, `duel.mjs`, `hand.mjs`, `steel.mjs`, `bullet.mjs`, `armour.mjs`, `onethrow.mjs` pass, moved only where they pin what this step changes, each named.
- `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes; `RULES.md` says the game as it now is.
