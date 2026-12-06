# Ronin v0.17: night 4 on the road down

Status: locked 2026-12-06. Night 4 (道 the way) moves from the rooftop to its painted place, the road down from the mountains toward the village, as v0.14 moved nights 2 and 3. Its men, rules, numbers, the crest and what it earns do not change.

## Why

The designer: "Can we reuse the wilderness paintings for some of the early levels, which would explain why they are where they are on the map?", and to doing all of it, "I think you can do all 3, no?" Night 4 is the fourth stop on the road ("the road down"), and it is the last night still fought on a rooftop that is nowhere on the map.

## What changes

1. **The place:** `docs/art/final/ronin/road-back.png`, `road-mid.png`, `road-ground.png` (Art Pack 42; three registered layers; every measurement in `docs/art/HANDOFF-ronin-pack42.md`, measured from the layers), drawn through the places table exactly as the forest and the pass are (`PLC`, `T.place`, `placePut`): one more row. The far village's lights may flicker a little (a few small draws); nothing else moves.
2. **The men arrive from the place,** each of the rooftop's arrivals mapped onto it as in v0.14: along the road from both sides; up over the retaining wall or slope from below; down from the place's two perches (the handoff names them); the roof's "beam" arrivals as drops from those perches. A waiting man crouches in plain sight.
3. **Nobody is hidden:** a man in front of either edge's dark mass carries a rim in the moon's pale colour (warmer near any lit thing the place has). No arrival point shortens a kunai's flight or a wind-up's warning: every arrival winds up at its rooftop distance, both sides.
4. **The crest (v0.15) still works here:** a weapon that comes to rest stands or lies on the road as it did on the roof, bearing the crest; the moment plays as before.
5. **Fallback:** if the place's images fail to load, night 4 is the rooftop as today. With this build the rooftop is nowhere else in the game; keep it for the fallback (and for the first lesson, if the lesson still uses it).
6. Three WebPs under 220 KB together, listed in `sw.js`. Frame cost stated against the rooftop's.

## Scope fence

No change to nights 1 to 3, the fight's rules, the balance, the seals, the story's lines and panels, the road or the save.

## Acceptance

1. `docs/games/ronin/frames-v17/road-down.gif` (twenty seconds of night 4, under 3 MB) and `road-down.jpg` (each arrival both sides; a man rimmed in front of each dark mass at 667x375; a sword standing with the crest).
2. Night 4 played by the checks' automatic player with real strokes reaches dawn; kills, disarms, parries, BEHEADED, BUTCHERED, a kunai cut from the air (its thrower goes home) all happen.
3. Every arrival from both sides winds up within a few units of its rooftop distance (the rooftop's numbers measured with the place blocked and written as literals).
4. With the place's images blocked night 4 is the rooftop and plays; no errors but the blocked requests.
5. Nights 1 to 3 unchanged (a still of each). The crest's moment plays at the place.
6. `npm run check ronin` and `npm run smoke` pass; older checks that pinned the rooftop on night 4 changed to the new truth and named (grep every check file for the rooftop's numbers).
