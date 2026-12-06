# Ronin v0.15.1: small things that were left

Status: locked 2026-12-06. Look fixes found by verifiers and the orchestrator in v0.13 and v0.14; no rule changes.

1. **The pass: a climbing man is seen from the start of his climb.** On night 3 at the pass a man climbing up over the edge is drawn nowhere for the first half of his climb (a verifier counted about 28 of 57 frames with nothing on screen), where on the rooftop and in the forest his blade tip shows from the first frame. He must show from the first frame at the pass too (blade tip, hands, then head, as he comes up), rimmed like any man in front of the dark there. He stays untouchable until he is up, as today.
2. **The road: the places not yet reached can be seen.** The marks for the city gate, the city's heart and the palace are too faint to notice. Each becomes a small unlit moon (a dim ring the size of a stop's moon, no character, no seals), plainly "more road, not yet", at 667x375 too.
3. **The road: unearned seals read on dark ground.** The faint seals of a night with nothing earned vanish on the village's dark ground. They keep their faintness against the earned ones but sit on a disc dark enough, with an edge pale enough, to be seen at every stop.
4. **The road: he walks as the figure he is.** While walking he is drawn in code and changes slightly into the painted figure on arrival. Use the painted standing figure throughout if it can be made to walk acceptably (a small bob and lean, the sash trailing), or make the change invisible. If neither looks better than today, leave it and say so.

## Scope fence

Only these four. Nothing in the fight's judging, the dawn, the scene or the save.

## Acceptance

- `docs/games/ronin/frames-v15/small.jpg`: the pass climber at four moments of his climb (both sides); the road at each end at 844x390 and 667x375 showing the three unlit moons and the unearned seals.
- A check: at the pass a climber has drawn pixels (or a drawn rim) from his first frame, both sides; the three marks are on screen when the road is slid to its right end.
- The `places`, `road`, `journey`, `seals-art` check files pass; `npm run smoke` exits 0 (the landing runs the whole suite).
