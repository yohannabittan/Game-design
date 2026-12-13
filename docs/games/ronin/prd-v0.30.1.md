# Ronin v0.30.1: the duel after its verifier (landed with v0.30 as one build)

Status: locked 2026-12-13. The independent verifier of the duel (`prd-v0.30.md`, built in an hour, unlanded) found six things. These are fixes for faults a check found and first numbers, so they are the orchestrator's call; the designer is told afterwards. The verifier's files (`tools/checks/ronin/_verify-v58-*.mjs`) are the targets: where one of their lines records a fault as "known", it is rewritten to assert the fixed behaviour, and the report says which.

## What changes

1. **The lessons teach; they do not win.** Today a player who parries each slow lesson blow and strikes his hand every time fills white inside the lessons, never faces a real blow, and can do it again on every try.
   - A stroke in a lesson's opening still sends its spark to its bar (that is the lesson), but **when the lessons end the bars are emptied** with the beat that begins the fight, and the stages start from the first.
   - **A lesson's opening closes once that lesson's stroke is made** (and after a stroke that is not the one asked for, it says again what is asked and gives nothing).
   - **A lesson not done after three of its blows moves on** and counts as seen, so nobody stays in the lessons.
   - A try that begins with no lesson left to show begins with empty bars at stage one, as now.
2. **The duel is longer.** `need` goes from 12 to 18 (white: nine hand strokes at plain openings; red: one plate off and nine body strokes). Stages still turn at one third and two thirds. The verifier's careful player was sparing him in 13 to 19 s and facing two to eight real blows; the designer asked for "harder and longer". After this change the same player's times are said in the report (the aim is about 35 to 50 s for a player who parries everything, with every move of the third stage met at least once in a won fight).
3. **A knife cut opens him; it does not also strike him.** The stroke that cuts a knife from the air reaches nothing else. The opening it makes (0.55 s) is for the next stroke.
4. **No tell under 0.55 s,** the thrown knife's included, at every stage.
5. **The export keeps the nights.** The engine's ledger holds 200 lines and a won try was writing about 39. From now: every try writes **two** lines (its header and its totals); only the **latest** try keeps its blow-by-blow lines, **at most 24**; when a new try begins the try before it is cut down to its two lines. No line that is not the duel's is ever removed, moved or rewritten.
6. **Small things.**
   - The end card's hearts and time sit clear of the ronin (above him or beside him), at the three sizes.
   - A stroke that passes over his body on its way to a plate does not ring ARMOUR FIRST: the clang and the words come only if the stroke ends without having met a plate.
   - The pause card cannot open over a finished duel's card (a hidden page or a locked phone included).

## Out of bounds

Everything else in `prd-v0.30.md` stands. No other number changes. Nights untouched.

## Known and left

The verifier found that on `ronin-v57` itself a night's outcome can depend on what was played before it in the same page (night 3 first changes night 4's result with the same strokes), against ADR-0008. It is older than the duel and not the duel's: it gets a line in `RULES.md` section 19 here and its own step later.

## Acceptance

- `_verify-v58-plain.mjs`: the "stubborn" player (parries every lesson blow, strikes only the hand) no longer wins inside the lessons: the lessons end, the bars are empty, real blows come, and `duelSeen` holds every lesson afterwards. The plain players still win both ways; their times and blows faced are printed.
- `_verify-v58-save.mjs`: with 190 night lines in the ledger, three won tries leave every one of the 190 in order; the ledger never holds more than 30 duel lines.
- `_verify-v58-thumb.mjs`, `_verify-v58-screen.mjs`, `duel.mjs` pass, moved only where they pin a number this step changes, each named.
- A knife cut close to his fist adds nothing to white; the next stroke on his hand inside 0.55 s adds 2.
- The shortest tell seen over three whole fights is at least 0.55 s.
- `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes; `RULES.md` 13b says the duel as it now is.
