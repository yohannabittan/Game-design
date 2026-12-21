# Ronin v0.43: the faults a fresh read found; the turn-your-phone card as a hanging scroll

Status: locked 2026-12-21. Built after the theatre (v0.42) and the cross-night fix have landed, from whatever build is live then. Every item is a fault from `REVIEW-2026-12-21.md` (a reviewer who read the whole of `game.js` before a release to friends); none changes a rule the designer chose. The orchestrator's call, said to the designer afterwards.

## What the player gets

1. **A stroke begun as bullet time opens is judged as it was drawn.** Today, for the 0.35 s in which bullet time opens, the points of a stroke are not kept, and when the opening ends the next move is judged as one straight line from where the thumb came down: a path drawn carefully round a blade clangs on it and ends bullet time. The opening's points are kept and judged in order the moment drawing begins. (Confirmed by running: the reviewer's script is in the orchestrator's scratchpad as `review/btramp2.mjs`.)
2. **A slow first visit still gets the painted game.** Today an art set that has not loaded within `paint.wait` (4 s) is marked bad for the whole session and its late arrival ignored: a friend on a slow link plays the fallback figures and the rooftop on every night. Only a load error is final; a set that arrives late is taken up at the next scene's start (never in the middle of a night, so a night is fought on one set of rules from start to end).
3. **Turning the phone upright pauses the night.** Today the fight only stops stepping and goes on the instant the phone is turned back. It pauses as the pause button does, and waits for the player.
4. **Sound comes back after a lock or a call on iPhone.** The engine resumes audio only from `suspended`; iOS also reports `interrupted`. In `skeleton/src/engine.js` (with a short ADR, ADR-0006's rule), then copied into Ronin's `engine.js`: resume whenever the state is not `running`.
5. **The lesson cannot be left deaf to touches.** If a held thumb gets no lift while the page hides in a lesson, every later touch is ignored and only SKIP works. The held touch is closed whenever the page hides, in a lesson too.
6. **A second finger does nothing** (`RULES.md` section 3 already says so). Today a second finger coming down rewrites the first finger's pending tap on the pause button and on the dawn's buttons and seals, so the tap is lost. A pending tap's touch is set only when none is pending.
7. **A refused tap is refused.** A tap on a button while he is exposed plays the refusal sound and still does the thing. It does the thing and plays no refusal (the button's own rule decides; exposure refuses strokes, not buttons).

8. **The turn-your-phone card is a hanging scroll.** The designer, 2026-12-21: "i think we need a much more stylized turn your phone warning that matches the vibe of the game"; shown three ways (the game on its side, a hanging scroll, the sword levelling), the pick: "i like the scroll style". Held upright, the screen is dark with the night's red low in it, and a tall paper scroll hangs in the middle as the title's scrolls do (the same paper, rollers and cord). On it, laid stroke by stroke as the dawn's character is: a phone upright, a curved arrow, a phone on its side; then TURN THE PHONE small in the game's lettering and a red seal at the foot. It loops quietly (the strokes laid, held, laid again). No system font, no flat icon, no lowercase. The sketch's page is the reference (`turn/B.html` and `lib.js` in the orchestrator's scratchpad; its `B.gif` is what the designer saw); what was rough in it and is put right here: the brushed phones read as boxes (give them a phone's proportions, round corners and a small notch or button mark, in three or four confident strokes each) and the arrow's head. It is the card on every scene that shows one, at 402x874, 390x844 and 375x667.

9. **A night no longer shifts by a frame with the page's age.** The fault recorded on 2026-12-13 as "a night's result depends on what was played before it" was run down on 2026-12-21: no state crosses between nights (shown on an exact clock, `order.mjs`: all six nights in both orders, after a pause's exit, AGAIN, the duel, a lesson, the smith, the road, a lost night and a wait). The cause is the last bits of the frame's time: a timer that falls on a whole number of frames (the first wave, `run.firstWave` 0.7 s) fires a frame sooner or later. The cure is three lines at the top of `step`: the frame's time is rounded to 1/3600 s (the patch is `order/snap.patch` in the orchestrator's scratchpad). `order.mjs`'s known line becomes a plain check. This moves the bots' pinned nights (`gate`, `palace`, the theatre's, and whatever else the whole suite shows): each is retaken once, and the report lists every file retaken. On a phone a frame's time already varies, so nothing a player feels changes.

## Also, where the rules and the code disagree

- `RULES.md` section 8 gains night 6's row and night 7's (the thresholds as the code has them).
- The numbers the review lists as changing play outside `TUNING` move into it, values unchanged: the whiff's length and the duel's miss, the replay's four, the trail cap, `climbAt`'s four, `underShu`'s two, `eaveDown`'s one.
- `panelVeil` (dead) is removed. `CODEMAP.md`'s stale line counts are corrected.
- Not here: the seeded draws made during the fight (ADR-0008's letter; shown on 2026-12-21 to have no effect across nights), and the duel's string generator also throwing a plate: a step of their own, since fixing the second moves the duel's pins.

## Out of bounds

- No rule of the fight, no look, no night, no save change. Nights 1 to 7 with the same strokes play as on the build this starts from, except a stroke begun in bullet time's opening (item 1) and the frame on which a whole-frame timer fires (item 9: pins retaken once).
- The four tangles the review names are not untangled here.

## Acceptance (real taps and strokes through the input path, literals)

1. Bullet time opened by the shuriken's button; a stroke begun 0.1 s into the opening and drawn as a curve round a swordsman's blade to his body marks him cut and does not end bullet time; the same curve begun after the opening does the same; a straight stroke through his blade begun in the opening still clangs and ends it.
2. With one art set's files delayed 6 s on a first visit (the check holds the requests): the first night is fought on the fallback and plays to its end on it; the next scene after the set arrives is painted; with the files failing outright, the fallback stays. A night never changes its figures or its judging mid-way.
3. The view made upright mid-night: the night is paused (the pause's own state), and after the view is turned back nothing moves until the player resumes. In a lesson and the duel: as the pause button behaves there today.
4. `engine.js` equals `skeleton/src/engine.js` for the audio resume; the ADR is in `docs/adr/` and its index.
5. In a lesson, a touch held while the page is hidden and shown again with no lift: the next touch is taken.
6. A touch down on the pause button, a second touch down elsewhere, the first lifted on the button: the night pauses. The same on the dawn's AGAIN and JOURNEY.
7. While exposed, a tap on the shuriken's button when full opens bullet time (or is refused, whichever the rule for that button says today) and the refusal sound is heard only when the tap is refused.
8. Each number moved into `TUNING` has the value it had; `gate`, `palace` and the newest night's pins move only by item 9 (shown by taking the pins once with item 9 alone, before the rest).
11. `order.mjs` passes with no known line; the same night begun on a fresh page and after 600 frames on the title is the same frame for frame on the suite's own clock.
10. Held upright at 402x874, 390x844 and 375x667 on the title, in a night and at a dawn: the scroll card is shown whole inside the safe area, its strokes laid in order; a still of each size and one GIF in `docs/games/ronin/frames-v43/`; no pixel of the old red disc or its text is drawn anywhere.
9. `RULES.md`, `CODEMAP.md` updated; the check files that mention a changed name are found by grep and pass.
