# Ronin v0.14.3: every CUT counts; no edge of the painting at dawn

Status: locked 2026-12-03. One rule change to the balance, one look fix.

## Why

The designer, with a phone export and a screenshot (`docs/games/ronin/playtests/2026-12-03-v33-phone.md`): "noticed one small bug but overall enjoying it a lot. Found that cut becoming worthless after a while actually makes it extra hard to go deeper, because you can still disarm by mistake, which works you down, so maybe cut should still be +1."

## 1. Every CUT counts

- Since v0.11 A a plain CUT moved the night's number toward fire only as far as the night's first level; past it only BEHEADED and BUTCHERED counted. That is removed: **a CUT is always one step toward fire** (-1), shown red with its tick, at any depth.
- BEHEADED stays -2 and BUTCHERED -3. A disarm stays +2. A parry stays +1 and still stops at the first level on the mercy side (v0.11.3): that side is unchanged.
- Nothing else in the balance changes: the levels' numbers, the looks, the seals, what opens.
- On night 1 (the brush) nothing changes: a body stroke is MARKED and moves nothing.

Why it is safe: fire once came by accident because a clean halving counted double (fixed in v0.11 A by the kill ladder itself). With the levels where they are (night 2: 12, 30, 55), fifty cuts and ten mistaken disarms end at blood; fire still needs beheadings and butchery.

## 2. No edge of the painting at dawn

- At dawn the view rises, and in the forest (night 2) the painted layers end below the top of the screen: the trunks stop along a hard line and black bars stand above them (the designer's screenshot, 874x402). **At no point of any night's dawn, at any supported size, may a painted layer's edge show**: top, bottom or sides.
- Fix it for every painted place (the hermitage, the forest, the pass): either the layers are carried on past their edge in a way that looks painted (the forest's trunks and bamboo run straight up, so their top rows can be drawn on upward; the pass's flanks and the hermitage's cliff likewise), or the dawn's rise is held to what the painting covers. The builder's choice, per place; say which.
- The same holds in bullet time, the dawn scene on night 1, the pause screen, and with the journey's "again".

## Scope fence

No change to the fight's judging, the men, the places' arrivals, the road, or the save.

## Acceptance

- Night 2, real strokes: from a number already below the first level (set it to -15), a CUT moves it to -16 with a red tick; a disarm moves it +2; BEHEADED -2; BUTCHERED -3. On night 4 the same. On night 1 a body stroke is MARKED and the number does not move.
- Checks that pinned the old cap are changed to the new truth and named.
- `docs/games/ronin/frames-v14/dawn-edges.jpg`: the settled dawn of nights 1, 2 and 3 at 874x402, 844x390 and 667x375, and the highest point of each dawn's rise: no layer edge anywhere. A check that samples the top rows of the screen at the settled dawn of nights 2 and 3 at 874x402 (the designer's phone) and finds painting or sky, not the bars.
- The `kills`, `balance`, `ways`, `places`, `hermitage`, `dawn-scene` check files pass and `npm run smoke` exits 0 (the landing runs the whole suite).
