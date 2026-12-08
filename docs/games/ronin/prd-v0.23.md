# Ronin v0.23: his death poem

Status: locked 2026-12-08. The designer: "instead of the night took you i think we should contemplate having some haikus about death"; "i like this idea to have one haiku per level, can be more appropriate than choosing from a random set"; on the sketch (`poem-sheet.jpg`, arrangement A): "italic haiku i think your logic is good" (the logic: give the poem the whole left side by dropping the count line on a fallen night, so it can be about half again as large).

1. **When he falls, the dawn shows the night's poem where "the night took you" was.** Three lines, his own last words (first person: the one place the words are his). In the small italic hand of "the way of earth", in the paper's colour, left of the moon, set as a poem: one line under another, centred on one another.
2. **The count line ("fell · went home") is not shown on a fallen night.** The poem has that side to itself, and is as large as the room left of the moon allows for its longest line: about half again the size of today's line where it fits (about 24 px on the 844x390 stage for the poems below), never smaller than the way's line is today.
3. **The lines arrive one by one,** each fading in over about 0.6 s, about 1.1 s apart, the first where the line arrives today. JOURNEY and AGAIN wait for the last line. A tap that would skip the dawn completes the poem at once (a whole final frame).
4. **One poem for each night** (drafts, the designer's to change; a table in `game.js`, by night id). All original.

| Night | Poem |
| --- | --- |
| 1 月, the hermitage (the brush) | Twenty years of ink / and the last stroke is my own. / The moon keeps the page. |
| 2 嵐, the forest | Rain in the bamboo. / It was falling before me. / It is falling still. |
| 3 影, the pass | Snow on the high pass. / My footprints fill behind me. / No one walks this way. |
| 4 道, the way | The road went on down. / I went as far as tonight. / Lanterns, one by one. |

5. A night with no poem in the table (a later night) keeps "the night took you" and its count line. The lesson is unchanged. A won night is unchanged.

## Scope fence

Nothing in the fall itself, the fight, the road or the save. No new images.

## Acceptance

- Each of nights 1 to 4, lost: its three lines, in order, left of the moon, clear of the moon, the fallen man, the place's dark foreground where the words would be lost, and both buttons, at 844x390 and 667x375; no count line; "the night took you" not shown.
- The buttons are not live until the third line is in; a skip tap lands on the whole poem.
- A won night's dawn is pixel-identical to today's on the same save and strokes (its words, count line, seal, marks).
- A sheet of the four poems at both sizes, `docs/games/ronin/frames-v23/poems.jpg`, and a GIF of one, `poems.gif`.
- A check file `tools/checks/ronin/poem.mjs` (literals; a night really lost; a real tap for the skip); older checks that pinned the old line changed to the new truth and named; `endcard`, `marks`, `powers`, `verify-b-end` pass; `npm run smoke` exits 0 (the landing runs the whole suite).
