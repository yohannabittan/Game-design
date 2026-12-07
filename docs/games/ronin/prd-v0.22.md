# Ronin v0.22: the title is his home

Status: locked 2026-12-07 for the designer's second push. The designer, 2026-12-01: "I like the cave having the scrolls with all the characters, and maybe that should also be displayed somehow in a more fun way in the main menu." story.md: "His cave holds the scrolls: every night's character hangs in his home, each painted as its best seal left it."

## What it is

The title screen stops being a rooftop that is nowhere in the story and becomes **his hermitage**, with what the player has earned hanging in it.

1. **The place:** the hermitage as night 1 draws it (its three layers, his paintings, the falls and lamp moving), the game's sky and moon behind, him standing at ease where he stands on night 1 (the sword at his side once the first dawn has been seen, the brush before that). RONIN above as today, "tap to begin" as today, the memories' count where it is, the corner buttons where they are.
2. **One hanging scroll for each night,** in a row on a cord across the open sky to the left of his home (four today; the row must take a fifth and sixth later without redesign): tall pale paper in the colour of his paintings (`paint-scroll-*`), weighted at the foot, stirring very slightly out of step.
   - **A night cleared** bears its character (月 嵐 影 道) **brushed as its best dawn left it**: the same dressing by level the dawn uses (white with glow and halo for void ... black for earth ... red with blood and fire for fire), from the deepest seal held on that night on either side (if seals are held on both sides, the deeper level; if equal, the more recent is not known, so mercy's), small, drawn once and kept.
   - Its best seal is stamped small at the scroll's foot.
   - **A night not yet cleared** hangs blank.
3. **A tap anywhere begins,** as today (it goes where today's tap goes). The scrolls are not touch targets.
4. **Fallback:** if the hermitage's images fail to load, the title is the rooftop as today.
5. **Cost:** the scrolls are prepared once at their drawn size; a title frame adds the place's usual few moving draws and one small draw a scroll. State it.

## Scope fence

No change to the journey, the dawn, the fights or the save. No new art (the scrolls' paper is drawn in code in the painted scrolls' colour; the characters are the game's own stroke paths).

## Acceptance

1. `docs/games/ronin/frames-v22/title.jpg`: the title on a fresh save (four blank scrolls, the brush); on a save with night 1 at earth, night 2 at blood, night 3 at void and night 4 not cleared; on a save with everything at fire; at 844x390 and 667x375. `title.gif`: five seconds, under 2 MB.
2. A tap begins as before, from anywhere including on a scroll; the corner buttons work; the memories' count shows as before.
3. With the hermitage's images blocked: the rooftop title, no errors but the blocked requests.
4. Old saves show the right scrolls.
5. Your own check file and the `hermitage`, `memories`, `dawn-scene` (its "no number on the title" check) files pass; `npm run smoke` exits 0 (the landing runs the whole suite).
