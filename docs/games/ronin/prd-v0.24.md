# Ronin v0.24: butchery by one hand

Status: locked 2026-12-08. The designer, after a desktop session on `ronin-v43` (night 4 won at -64 with 64 fallen; fire needs -80): "i think there may be a bug with butchering or you need to explain to me better how to trigger butchering."

What is true today: BUTCHERED needs three *separate touches* on one man: the stroke that kills him, then two more, each begun with the finger lifted and put down again, each through his falling body within 0.45 s of the cut before. A finger that stays down and scribbles back and forth across him is one stroke, and cuts him once. That is the gesture a person makes when they mean to butcher, and with a mouse the three separate strokes are close to impossible. It is not a bug in the judging; it is the wrong gesture to ask for, and nothing teaches it.

1. **A sharp turn within one touch begins a new cut on a falling body.** While the finger is down, when its path turns back on itself by more than about 110 degrees after travelling at least about 24 stage units since the touch began or since its last such turn, the path from that turn on is a new cut *for a body already falling* (`butcherTest`). So one touch that crosses a man, comes back through his falling body and crosses again is three cuts: BUTCHERED. Both numbers in `TUNING.kill`.
2. **Nothing else about a stroke changes.** Living men, hands, steel, plates, kunai, the parry, halos, the chain and bullet time are judged exactly as today: one touch is one stroke for all of them. Three separate touches still butcher, as today.
3. **The time a falling body can still be cut** goes from 0.45 s to about 0.6 s after the cut before (`T.kill.window`); the builder films it with the turn and says what was chosen. Still "a thing nobody does by accident": a straight stroke, a curved stroke, and a stroke with one turn never butcher.
4. **The second cut shows it is counting.** Today the ticks under a call-out are one for CUT, two for BEHEADED, three for BUTCHERED. When a falling man is cut a second time, his call-out's ticks show a third place, empty, for as long as he can still be cut; the third cut fills it as the word becomes BUTCHERED. No words. (If the call-out's drawing makes this awkward, the simplest clear mark that a third cut is wanted, described in the report.)

## Scope fence

No change to what any act is worth, to the levels, to bullet time's three lines, to the lesson, to the save.

## Acceptance (real touches through the input path, literals)

- One touch: across a standing man (he falls: CUT), back through his falling body, across again, inside the window: one BUTCHERED, the number moved by -3 in all, the score as a butchered man's, his first call-out replaced; with the blood power held, a heart as today. At 844x390 and 667x375, on nights 2 and 4.
- One touch straight through: CUT. One touch with one turn back through him: still CUT (-1), with the empty third place shown. A turn shorter than the least travel, or shallower than the angle: no new cut.
- Three separate touches: BUTCHERED, as today. A second touch after the window: nothing.
- A touch that turns across two *living* men kills, disarms and parries exactly what it does today: for three recorded zig-zag touches over a wave, kills, went-home, number, score, chain and hearts equal the literals taken from `ronin-v43`.
- Night 1 (the brush): no butchery, as today. Bullet time: three lines across one man butcher, as today; turns inside a line do nothing new there.
- `kills`, `balance`, `verify-kills`, `verify-balance`, `powers`, `lesson`, `parry-through`, `cuts` pass; the replay hashes are unchanged, or the report says exactly why one moved; `npm run smoke` exits 0 (the landing runs the whole suite).
- A GIF from the real game of the one-touch butchery, `docs/games/ronin/frames-v24/butcher.gif`.
