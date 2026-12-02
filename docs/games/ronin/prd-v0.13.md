# Ronin v0.13: the road

Status: locked 2026-12-02. Replaces the four rooftops of the journey screen (v0.6, v0.9 B). No change to any night's fight, to what a night earns, or to the save's meaning.

## Why

The designer, after playing the hermitage night: "it's missing the updated map showing how you get from the countryside to the city, towards the palace". On the art (`docs/art/candidates/ronin/sheet-40.png`, `sheet-40b.png`): "I think C looks better, but the mechanism of B makes more sense", then "OK, sounds great". And: "Can we reuse the wilderness paintings for some of the early levels, which would explain why they are where they are on the map?"; to the three ways offered (the painting brushed in at each stop; the stops placed on the scroll; the fight places themselves repainted), "I think you can do all 3, no?" This PRD is the first two. The third is Art Pack 41 and the builds that follow it.

Twenty years ago he walked out of the world: the wilderness, the pass, the forest, the waterfall. Now he walks back the same way.

## 1. The journey screen is the road

- The screen shows one long painted landscape, `docs/art/final/ronin/road-scroll.png` (3664 x 774; at the game's scale 1903 x 402, about 2.2 screens wide), that slides sideways. The sky, as on every screen, is the painting's own here (the scroll is opaque): no game moon behind it.
- **The stops, left to right, in scroll coordinates (at 1903 x 402; `docs/art/HANDOFF-ronin-pack40.md`, step 2, has the painting's ground points, good to about 15 px):**

  | | Night | Place | Ground point |
  | --- | --- | --- | --- |
  | 1 | 月 moon | the hermitage by the waterfall | 170, 325 |
  | 2 | 嵐 storm | the forest | on the road in the wooded stretch between the hermitage and the peaks; the builder finds the point (about x 370) and states it |
  | 3 | 影 shadow | the mountain pass | 560, 295 |
  | 4 | 道 the way | the road down to the village | 935, 347 |
  | not yet | | the city gate, the city's heart, the palace | 1185, 232; about 1380, 215; about 1750, 78: drawn as faint, unlit marks on the road with no moon and no seals, so the player sees the road goes on |

  All of these are `TUNING` data (a list of stops), so a later night is a line added.
- At each of the four stops: the small moon with the night's character and name above it, and the night's three seals by it, as today (same sizes, same rules for what is open, held, faint; a touch on the seals opens the card of the seven; the "lesson" and back buttons stay where they are, fixed to the screen and not to the scroll). Where a moon or seals would sit on dark painting and vanish, give them the thin dark-and-pale edge they need; they must read at every stop at 667 x 375.
- **The little ronin stands on the road at the night he is at** (his painted standing pose, small, as now).

## 2. Moving along it

- **Tapping a stop that is open:** he walks the road to it, following the painted road's line between the two stops (a path of points per leg, in `TUNING`, traced on the painting: he should stay on the pale ribbon, pass behind nothing, and where the painted road dips behind a rise he may fade and reappear), and the scroll slides so that he stays in view. Then the night begins, as the leap to a rooftop did (v0.9 B). A second tap skips the walk. Walking replaces leaping: the rooftop leap's arcs go.
- **Dragging sideways slides the scroll** by the finger, with a little glide, and stops at its ends. A drag is not a tap: a touch that moves more than a few pixels starts nothing. A tap on a stop that is off screen cannot happen (it is off screen); a stop partly on screen works.
- On entering the screen the scroll rests so that his stop is in view, about a third of the way across.
- Coming back from a night, he is at that night's stop.

## 3. The painting of the place, the first time

- The first time he arrives at stops 2, 3 and 4 (the walk ends), before the night begins, **the ink painting of that place from his walk out is brushed in for a breath** with the panel presenter of v0.12 B, and one small line beneath it:

  | Stop | Painting | Line (the designer's to change) |
  | --- | --- | --- |
  | 2 the forest | `past-road-2` | YOU CAME THIS WAY ONCE. |
  | 3 the pass | `past-road-1` | THE WIND REMEMBERS YOU. |
  | 4 the road down | `past-wilderness` | THE ROAD BACK IS THE SAME ROAD. |

  About three seconds; a tap ends it early. Seen once each (saved: a new field, `roadSeen`, a list of stops; bump the save version and migrate; old saves have seen none). Stop 1 has none: the first dawn tells it.
- With the painting's image missing, nothing is shown and the night begins.

## 4. Fallback and cost

- If `road-scroll` fails to load, the journey is the four rooftops as today (keep that drawing for this and nothing else).
- The scroll is prepared ahead of time at the size drawn (device pixels), as one or a few canvases; a frame draws the visible part only (one or two image draws), then the stops' furniture. No per-frame scaling of the large image. As WebP it should come in under 450 KB (it is dark and soft); listed in `sw.js`.

## Scope fence

Nights 2 to 4 are still fought on the rooftop (their painted places are Art Pack 41, later builds). No new nights. No change to seals, unlocking, the lesson button's behaviour, or any fight.

## Acceptance

1. `docs/games/ronin/frames-v13/road.gif`: entering the journey at night 1, tapping night 2, the walk along the road with the scroll sliding, the painting brushed in, the night beginning (cut there); then a drag from end to end. Under 4 MB. And `road.jpg`: the screen at each of the four stops with seals held on some nights, at 844 x 390 and 667 x 375.
2. Every open night starts from its stop with one tap (and the walk); a locked night's stop does what a locked rooftop did; a second tap skips the walk.
3. A drag slides and never starts a night; a tap never slides. Buttons (back, lesson) work during and after a slide.
4. Moons, characters, names and seals read at every stop at 667 x 375; the card of the seven opens from each stop's seals.
5. The first arrival at stops 2, 3, 4 shows its painting once; never again after, across a reload. A version-7 save loads with everything kept and has seen none.
6. He stands at the right stop after each night, after "journey" from pause, from dawn, and after a loss.
7. With the scroll's image blocked: the four rooftops, working as before. No errors but the blocked request.
8. What a journey frame draws, stated. `npm run check ronin` and `npm run smoke` pass; checks that pinned the rooftops' positions are changed to the new truth and named (the two KNOWN rooftop-overlap checks may now simply go, if the thing they describe no longer exists: say so).
