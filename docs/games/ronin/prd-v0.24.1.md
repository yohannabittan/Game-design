# Ronin v0.24.1: butchery only when it is meant, and when it is meant slowly

Status: locked 2026-12-08. A verifier's findings on `ronin-v46` (v0.24, butchery by one hand); its two check files come with this step and are its acceptance (`verify-v46-mean.mjs`, `verify-v46-unmeant.mjs`, helper `_verify-v46-kit.mjs`).

**What is wrong today** (`RULES.md` section 4.4 as built):

1. **Butchery nobody meant.** One W or zig-zag touch through men standing 50 to 70 units apart, each leg felling a different man, butchers one to three of them: a later leg counts as a further cut on a falling man if it crosses, or passes within reach of, any of his flying pieces, and the pieces fly into the next leg's way. A second touch drawn as a V through the men beside a just-fallen body does the same. An earth or void night loses 3 for a stroke that meant nothing of the kind. v0.24's own words: "a thing nobody does by accident".
2. **Butchery meant, and refused.** A wide or slow scribble (legs about 180 units at 300 px/s or less; anything at 180 px/s) never butchers: the 0.6 s between cuts has run out by the time the finger comes back. A careful mouse scribble is exactly that.

**The rule, rewritten** (replacing v0.24's reach to his flying pieces):

1. **A later leg of the same touch is a further cut on a falling man only if it comes back to where he was cut:** the leg's path passes within `kill.near` (about 26 stage units) of the point where the stroke that felled him met his body. Where his pieces have flown to no longer matters for a leg of the same touch. (`kill.reach` and `kill.follow` go.)
2. **A leg that has struck a living man is not also a cut on a fallen one.** From the moment a leg kills, disarms, is parried by or bounces off a living man, that leg cuts no falling body. (So a W through a crowd fells each man once, and a scribble over one man, with nobody else under it, butchers him.)
3. **A scribble is given time.** Between cuts by legs of the same touch, a falling man can be cut for `kill.windowSame` (about 1.2 s); his pieces stay until that has passed. A new touch keeps `kill.window` (0.6 s) and must cross a piece of him, as today; a later leg of that second touch follows rules 1 and 2.
4. Everything else of v0.24 stands: what a turn is, the third cut is BUTCHERED (-3 in all), the empty third tick after the second cut, three separate touches, night 1 and bullet time untouched.

## Scope fence

Only the further cuts on a falling body. Nothing about living men, steel, kunai, the parry, the chain, bullet time, the save.

## Acceptance (the verifier's files, real touches, literals)

- `verify-v46-unmeant.mjs`: every case passes (W of three and four legs through men 50, 60, 70 and 90 apart at 60 and 120 Hz; a V or W second touch beside a falling body; the mercy line through three hands with a body between). At 90 apart no man shows the empty third tick either.
- `verify-v46-mean.mjs`: every case passes at 844x390 and 667x375, the slow style (180 px/s) and the wide legs included, and the one normal-speed miss (a swordsman, a 120 Hz thumb, scribbling along his body) is understood and passes or is explained in the report. If a case in that file asks for something this PRD's rules forbid, say which and why, and change that literal with a comment; do not bend the rule to a case.
- New cases in `butcher.mjs`: a scribble over one man while a second living man stands 40 units behind him (what happens, stated, and it never butchers the wrong man); a 1.5-loop spiral over one man (a loop is not a scribble: no butchery, or the report says why it should be); the window's edges for a same-touch leg (just inside 1.2 s, just outside).
- The pause in the middle of a slow butchery; losing the last heart mid-butchery; the night ending mid-butchery (the dawn comes and the number is right).
- `butcher`, `kills`, `verify-kills`, `balance`, `verify-balance`, `powers`, `journey`, `lesson`, `cuts` pass; replay hashes unchanged, or the report says why one moved; `RULES.md` sections 3, 4.4 and 18 changed to the new truth (`node tools/codemap.mjs ronin --check` passes); `npm run smoke` exits 0 (the landing runs the whole suite).
- A GIF, `docs/games/ronin/frames-v24/butcher-slow.gif`: a slow wide scribble that butchers, then a W through three men that fells each once.

## As built (2026-12-08, accepted by the orchestrator)

- `kill.near` 26; `kill.windowSame` 1.5 s, not 1.2: at 1.2 the slow wide scribbles on a swordsman or a brute still missed (the finger needs about 1.25 to 1.4 s to go out and come back).
- One number beyond this PRD: `kill.turnStraight` 0.8. A leg whose ends are closer together than 0.8 of its path's length is a curve, and its end is no turn; without it a spiral of one and a half loops butchered. v0.24 said "a curve never butchers", so this is within its intent.
- Left for the designer's eye: a slow butchery's second and third cuts land where he stood after his pieces have fallen out of sight. Holding his pieces while the touch that cut him is still down would fix the look; it is a feel change and was not made.
