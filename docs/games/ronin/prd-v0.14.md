# Ronin v0.14: the forest and the pass

Status: locked 2026-12-02. Nights 2 and 3 move from the rooftop to their painted places. Their rules (storm, shadow), their men, their numbers and what they earn do not change.

## Why

The designer, 2026-12-02: "Can we reuse the wilderness paintings for some of the early levels, which would explain why they are where they are on the map?", and to doing it three ways, "I think you can do all 3, no?" On the painted places (`docs/art/candidates/ronin/sheet-41.png`): "Looks good to me." He walks back the way he walked out: night 1 at the waterfall, night 2 in the forest, night 3 on the pass (`story.md`, "The road").

## 1. The places

Each is three registered layers (1536 x 707, scale 0.569 to the stage, no offset; `docs/art/HANDOFF-ronin-pack41.md` has every measurement), drawn as the hermitage is: sky and moon by the game, then back, mid, ground, then the fighters.

- **Night 2, 嵐 storm: the forest** (`forest-back`, `forest-mid`, `forest-ground`). The game's storm stays (whatever night 2 does today to the kunai and the air); in addition the place is alive in it: rain as the game draws it, the pale far trunks and the bamboo swaying a little out of step, loose leaves crossing. The stone lantern at the right is lit by the game, a small warm light.
- **Night 3, 影 shadow: the pass** (`pass-back`, `pass-mid`, `pass-ground`). The night's lanterns hang on the painted posts and cairns (four, at about stage x 250, 330, 480, 560; measure in the layer) in place of the rooftop's; they go out as they do today, and the pools of light and the dark behave as today (v0.11.1's cost work must hold: say what a night-3 frame draws here against the rooftop). Snow drifts across on the wind.
- The far layers lie over the moon as faint stripes (forest) or haze (pass); if the moon reads better above the far layer, draw it there.

## 2. The men arrive from the place

As at the hermitage, each of the roof's arrivals becomes one of the place's (the handoff gives the points):
- along the path from the left and from the right, level;
- up over the edge from below: the forest's bank of roots and ferns, the pass's rock face;
- down from above: the forest's two great boughs (tips about 250, 110 and 640, 90), the pass's two rock ledges (about 134, 122 and 738, 123);
- the roof's "beam" arrivals become drops from the same boughs and ledges.
A man waiting to drop crouches on the bough or ledge in plain sight against the sky.

## 3. Nobody is hidden

- **A man in front of a dark mass is rimmed**, as at the hermitage (v0.12 A, section 5c): in the forest, in front of the trunks at either edge (left of about 29%, right of about 70%), a rim in the moon's pale colour, warmer near the lit stone lantern; on the pass, in front of the flanks, the pine, the waymark and the bridge post, a cold pale rim like the snow's. His weapon and a kunai in his hand are rimmed with him.
- **No arrival point shortens a kunai's flight.** Men wind up at the same distances as on the rooftop, on both sides.
- Nothing in the place stands in front of a fighter except the ferns at ankle height.

## 4. Fallback, cost, weight

- If a place's images fail to load, that night is the rooftop as today.
- Layers prepared ahead of time at the drawn size, as the hermitage's are; moving things (swaying trunks, leaves, snow, rain) are a few small draws from prepared strips, not full-screen redraws. State the draw count of a frame for each night, against the rooftop's.
- Six WebPs under 420 KB together, listed in `sw.js`.

## 5. Three small things on the road (found by the verifier of v0.13)

- **The buttons win.** During his walk and during the brushed-in painting, a tap on the back button goes back (the walk is dropped; he stands where he started) and a tap on the lesson button opens the lesson; neither starts the night. A tap anywhere else still skips to the night, as now.
- **He is never off screen.** If the road has been slid away from him and a stop is tapped, the scroll is brought to him before he sets off (or he waits the moment it takes): no walk begins with him out of view.
- **A painting counts as seen only when the night after it has begun,** so a player who leaves mid-painting sees it again.

## Scope fence

No change to nights 1 and 4, to the fight's rules, the balance, the seals, the dawn or the save; on the journey, only section 5. The lesson stays where it is. No new enemies.

## Acceptance

1. `docs/games/ronin/frames-v14/forest.gif` and `pass.gif` (twenty seconds of each night's fight, under 3 MB each) and `places.jpg`: each night's arrivals (one still per arrival, both sides), a man rimmed in front of each dark mass at 667 x 375, and night 3 with all lanterns lit and all out.
2. Each of nights 2 and 3, fought by the checks' automatic player, reaches dawn; kills, disarms, parries, BEHEADED and BUTCHERED happen as on the rooftop (real strokes).
3. Every arrival from both sides winds up at its rooftop distance (within a few units); a kunai from either side can be cut by a stroke begun after it leaves the hand.
4. Night 3: the lanterns hang on the painted posts, go out as before, and the dark hides and shows men as before.
5. With each place's images blocked, that night is the rooftop and plays; no errors but the blocked requests.
6. Nights 1 and 4 unchanged (a still of each); a version-7 or later save loads unchanged.
7. Section 5: back and lesson during the walk and during the painting do their own job; a walk never begins off screen; leaving mid-painting shows it again.
8. Frame cost stated for both nights. `npm run check ronin` and `npm run smoke` pass; older checks that pinned the rooftop on nights 2 and 3 are changed to the new truth and named.
