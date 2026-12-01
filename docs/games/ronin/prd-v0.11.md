# PRD v0.11: Ronin, the kinds of kill, bullet time's three marks, thrown kunai; and a pause, and seals you can read

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.11 (two parts built side by side by two builders; either can land alone) |
| Date | 2026-12-01 |
| Status | locked |

**Why.** The designer played the balance (`playtests/2026-12-01-v10-balance.md`) and said, over the afternoon: "it seems a bit too easy to get the clean cut... the 50% cut is actually quite an easy cut"; "I don't like the name 'the neck'"; "maybe there should be something for cutting someone three times in a row that then slices him"; "during bullet time there should be highlighting on the hand, the body and the head"; "I think kunai ninjas should throw kunai rather than jump at you"; "I think there should be a way to pause and go to the menu"; "I don't really understand the seals' icons, and when you try to click it, it restarts the game." Their export agreed about the cut: every night of killing ran far past the deepest fire number, because nearly every kill counted double.

Everything in v0.2 to v0.10.3 holds unless this changes it. The game's words follow `story.md`: allegory, not rules.

# Part A: the fight

## A1. Three kinds of kill

Agreed by the designer ("yes for beheaded and the ladder"):

| Act | Word | Moves the number |
| --- | --- | --- |
| Any cut that kills | **CUT** | -1 |
| Taking his head | **BEHEADED** | -2 |
| Three cuts on the same man | **BUTCHERED** | -3 |

- **CUT** is every killing cut that is not one of the other two. The old CLEAN and the old lesser cut are both CUT; the word CLEAN is retired.
- **BEHEADED** is what THE NECK was (a killing stroke through his neck or head). His head leaves him.
- **BUTCHERED:** after the stroke that kills him, two more strokes through his body before it has fallen away. It is a thing nobody does by accident. Each further cut jolts and holds the body a moment (so a fast thumb can land three) and takes another piece off him; on the third his call-out becomes BUTCHERED, replacing CUT or BEHEADED, and the number moves by the difference so that he counts -3 in all. How long the body can still be cut is in `TUNING`; choose it so three deliberate strokes on one man are possible for a quick player and impossible by accident, and say what you chose.
- **The deeper fire needs excess:** CUT alone takes the number no lower than the night's first number (the sword); only BEHEADED and BUTCHERED carry it on down to blood and fire. (This replaces v0.10's rule about lesser cuts.)
- Ticks as v0.10 has them: one, two, and now three for BUTCHERED, in red.
- The fire side's juice follows: a butchered man is the bloodiest thing in the game.

## A2. Bullet time marks the hand, the body and the head

"During bullet time there should be highlighting on the hand, the body and the head."

- Each man held in bullet time shows three marks, each in the colour of what it costs: **a pale ring on his weapon hand** (as today), **a red mark on his body**, **a deeper red mark on his head.**
- What a stroke of that bullet time touches is his mark, as today: the hand, and he goes home (a touched hand is never downgraded, as v0.4 rules); the head, and he is BEHEADED; the body, and he is CUT; three strokes across him, and he is BUTCHERED. The chosen mark brightens and the others fade.
- Each resolves by A1's table when bullet time ends.

## A2b. Bullet time ends on its seconds, not on the line (added during the build)

The designer, on bullet time's length: "it feels a bit weird and perhaps bugged; is it related to length of stroke in a way?" It was: bullet time ended on whichever came first of five seconds, about one screen-width of line in all (v0.2's "limited reach"), a clang, everyone disarmed, or a tap. Their decision: "I think we need to keep the seconds and not the line."

- **The line's length ends nothing.** The reach limit and its ending are removed.
- **The seconds are the one limit, and they are shown:** the ring round the fingertip and the thin bar under the count now show the time left.
- A clang, everyone disarmed, and a tap once something is marked still end it.
- Acceptance: three screen-widths of line in one bullet time end nothing; it still resolves at five seconds; the ring and bar read the time left.

## A3. Ninjas throw; nobody leaps

"I think kunai ninjas should throw kunai rather than jump at you."

- **The ninja no longer leaps at the ronin.** Every ninja is the thrower the game already has: he comes in to his distance, winds up where the player can see it, and throws; a kunai not cut from the air costs a heart. The leaping attack and its parry are removed, with their tuning.
- Nights 1, 2 and 4 keep their waves, with a thrower wherever a leaping ninja was. Night 2's wind bends more kunai for it; that is right.
- So that a roof of throwers is not a firing squad, arrivals stay staggered as the waves have them and no kunai is thrown from where the player cannot see the wind-up. Measure night 1 and night 2 by the auto-player before and after and report; do not tune to compensate (the designer will play it).
- The first lesson's steps that showed a leaping or lunging ninja (its bullet-time step) use ninjas caught winding up to throw.

## A. Acceptance

1. A killing stroke through the body calls CUT (-1, one red tick); through the head or neck, BEHEADED (-2, two); two further strokes through a just-killed man, BUTCHERED (three ticks, -3 in all, the first call-out replaced). One further stroke changes nothing. At 844x390 and 667x375.
2. A night of CUTs alone ends no deeper than the sword; with beheadings and butchery it reaches blood and fire.
3. In bullet time each held man shows the three marks on his hand, body and head, on the right places in every pose of every kind of fighter; each stroke's result matches the mark it touched; the hand is never downgraded.
4. No ninja leaves the ground to attack on any night; every kunai that costs a heart was thrown after a visible wind-up; a kunai cut from the air is still a PARRY, once a thrower.
5. The lesson plays from start to finish and never holds a player.
6. Stills and a GIF from the real game in `frames-v11/`: `kills.gif` (a CUT, a BEHEADED, a BUTCHERED, each with its call-out), `marks.png` (bullet time with the three marks on three different kinds of fighter), `night1.gif` (twenty seconds of night 1 with throwers).
7. `npm run check ronin` and `npm run smoke` pass.

# Part B: a pause, and seals you can read

## B1. A pause

"I think there should be a way to pause and go to the menu."

- **A small pause button in the top right of a night,** inside the safe area, where the score used to be, with a 44 px target. A touch that begins on it is never a stroke and never the bullet-time tap.
- Pressed, everything stops exactly where it is (the fighters, the incense, kunai in the air, bullet time if one is running, the sound), under a dark veil with three brushed choices, each a 44 px target: **resume**, **again** (this night from its start), **journey**.
- Resume carries on exactly, with no jump in time. Leaving by "again" or "journey" writes no result, earns no seal and changes nothing saved.
- **Leaving the app pauses the night** (the page hidden, or the phone locked), and coming back shows the pause, not a fight already lost.
- The first lesson keeps its skip button and has no pause.

## B2. Seals you can read

"I don't really understand the seals' icons, and when you try to click it, it restarts the game."

- **Every seal is shown with its name.** At dawn the night's seal has its name under it. On the journey each night's three places show their seals as today.
- **Touching a seal opens the seven seals:** one card, the ladder from top to bottom (void, light, wind, earth, sword, blood, fire), each icon large with its name beside it; the ones held on that night are in full ink and the rest faint. No rules, numbers or instructions on it. A touch closes it. It opens from the seal at dawn and from a night's seals on the journey, and a touch on a seal never starts or restarts a night.
- **Dawn no longer restarts on a stray touch.** "Tap to go again" on the whole screen is replaced by two buttons, **again** and **journey**, 44 px targets, clear of the seal. A touch anywhere else does nothing.
- If an icon does not say its name at a glance beside the others (the designer could not read them), redraw it: wind, light, void, earth, sword, blood and fire should each be recognisable as itself at the size the journey shows them.

## B. Acceptance

1. In a night at 844x390 and 667x375 the pause button is inside the safe area and does not cover the incense, the hearts or the shuriken; a touch on it pauses; strokes and the bullet-time tap are unaffected elsewhere.
2. Paused for ten seconds and resumed, the night's clock, every fighter and every kunai are where they were; the same holds when paused during bullet time and during the dawn's reveal.
3. "Again" restarts the night clean; "journey" returns to the journey; neither writes a result line, a seal or a best.
4. Hiding the page during a night pauses it; nothing advances while it is hidden.
5. At dawn, a touch that is not on a button or the seal does nothing; "again" and "journey" work; the seal has its name under it; a touch on it opens the seven seals and a touch closes them.
6. On the journey, a touch on a night's seals opens the seven seals for that night and does not start the night; a touch on the rooftop still starts it.
7. Stills from the real game in `frames-v11/`: `pause.png`, `seals-card.png`, `dawn-buttons.png`.
8. `npm run check ronin` and `npm run smoke` pass.

# Scope fence

Not in v0.11: powers at the levels, the story's lines, the opening night with the brush, the road, bosses, new paintings, any change to the levels' numbers (to be looked at again from the designer's next export, once the kinds of kill have changed what a night adds up to).
