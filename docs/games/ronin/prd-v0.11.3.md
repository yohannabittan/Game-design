# PRD v0.11.3: Ronin, a thrower whose kunai is cut from the air goes home

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.11.3 |
| Date | 2026-12-02 |
| Status | locked |

**Why.** v0.11 made every ninja a thrower. The designer played it the next morning: "The difficulty with the throwers: I just played, and I think that once you parry the kunai they should go away, because the way they pull their hand back before they throw, it's hard to disarm them." A verifier had measured the same night as much harder for a slow thumb (a player stroking once a second lost night 1 at about 27 s, where they used to reach dawn). A thrower has one thing in his hand; when the player cuts it out of the air he has nothing left.

## 1. The step

- **A thrower whose kunai is cut out of the air goes home.** He sees it cut, turns and runs off the way he came, exactly as a disarmed man does: untouchable, no blood, and he does not come back that night. He is counted among those who "went home".
- **It is still a PARRY:** the pale word with one tick, +1 on the night's number (once a man, which is now always).
- **Mercy's deeper levels need the hand, as fire's need excess:** parries alone take the number no higher than the night's first number (the wind seal); only DISARMED carries it on up to light and void. A parry that moves nothing for that reason shows grey with no tick, as a CUT at the sword's floor does. (Without this a night of cutting kunai from the air, the easiest act in the game, would reach void.)
- A kunai that is not cut still costs a heart, and he throws again after his rest, as today.
- **In the first lesson** the thrower of the parry step stays for as long as the step needs him (the lesson holds its men); when the step is passed he runs off like the others.
- Nothing else about how strokes are judged changes.

## 2. Acceptance

1. On nights 1, 2 and 4, at 844x390 and 667x375: a thrower whose kunai is cut from the air runs off and cannot be cut, disarmed or parried again; PARRY, pale, one tick; the "went home" count goes up by one.
2. A night of parries alone ends no higher than the wind seal, with the later parries grey and tickless; the same night with disarms reaches light and void.
3. A thrower whose kunai lands or misses throws again; a thrower who is cut or disarmed before he throws behaves as today.
4. The first lesson plays from start to finish and never holds a player; its parry step still needs its two cuts.
5. The auto-player's nights 1 and 2 are measured before and after and reported (expected: easier; do not tune to compensate).
6. `npm run check ronin` and `npm run smoke` pass.
