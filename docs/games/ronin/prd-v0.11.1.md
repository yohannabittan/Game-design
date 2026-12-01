# PRD v0.11.1: Ronin, night 3 at sixty frames a second on the phone

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.11.1 |
| Date | 2026-12-01 |
| Status | locked |

**Why.** The designer's phone (874x402) gave the first real frame time for night 3, the shadow night: **19.2 ms a frame on average, 36.3 ms at the 95th percentile, ten slow frames** in one night, against 16.7, 17.3 and one on every other night, including night 1 at the same fire level (`playtests/2026-12-01-v10-phone.md`). So the cost is the darkness, not the balance's look. Night 3 is where a blow has to be read from a glint in the dark; dropped frames there are the game being unfair.

The test rig renders in software and cannot measure this (it said "about 1 ms"; `docs/retros/inbox.md`). So this step is done by reasoning about what the darkness does on every frame and making it do less, and it is proved on the phone by the designer's next export.

## 1. The step

- **Find what night 3 draws that the other nights do not,** per frame and per fighter (the darkness around the moonlit middle, each fighter's dimming, what the dark leaves of him: rim, eyes, steel; the lanterns' light as they go out), and what each costs on a phone's GPU: full-screen fills and gradients, compositing modes, shadow blur, offscreen canvases made or redrawn per frame, the painted fighters redrawn or re-tinted per frame.
- **Make it cheap the way the balance's look was made cheap** (v0.10: the robe's variants are prepared once per painting and screen size, and a frame only blits): whatever can be prepared ahead when the night begins, when a lantern goes out or when a fighter's pose changes, is; a frame composes prepared pieces.
- **The night looks and plays the same.** A fighter in the dark is still his eyes, his moonlit rim and his steel; every blow is still preceded by a glint the player can see; the lanterns go out on their schedule. Nothing about judging changes.

## 2. Acceptance

1. A count, from the code and from an instrumented run, of what a night-3 frame does with eight fighters on screen before and after: canvas state changes, full-screen operations, gradient and shadow-blur uses, offscreen canvases created, images drawn. The after is plainly less; say by how much, and say what could not be removed and why.
2. Night 3's stills before and after, at the same moments (lanterns lit, half out, all out; a swordsman in the dark winding up; bullet time), look the same to the eye.
3. Night 3's checks pass unchanged (the glint before every blow; eyes, rim and blade only in the dark); the stored replay hash does not change.
4. The export's result line gains what is needed to see the darkness's cost on the phone if it is still slow (for example the share of slow frames while a lantern is out), without costing frames itself.
5. `npm run check ronin` and `npm run smoke` pass.
6. **On the phone (the designer's next export of a night 3): mean no more than 17 ms, no more than two slow frames.** Until that export exists this step is unproved, and its changelog line says so.
