# Ronin v0.42: the seventh night: the theatre, shadows first

Status: **locked 2026-12-21, with the one open rule built both ways.** The stop and the place are settled and Art Pack 59 has landed (`docs/art/HANDOFF-ronin-pack59.md`). What a stroke on a shadow does is the designer's to decide and they have not yet: so both answers are built behind one number (`theatre.cut`), the designer plays both and picks, and the other is then removed in a small step.

The designer, 2026-12-17, after winning the palace at FIRE: "There's one more level that seems planned on the level selector but has not yet happened"; asked whether to build it next with the art cap raised to US$150: "Yes go". And of what it is (`concept-v2.md`): "There could also be like a kabuki theatre, with elements of decor impairing vision or making platforms they can jump on." The night plan (`NIGHT-PLAN-2026-12-08.md`) gave it its rule: "Shadows first. A man is seen as a shadow on a lit screen before he steps through it: you read the kind and the side from the shadow."

This step is **the night only**: its stop, its place, its rule, its men, its memory. No student waits at its end yet.

What is true today (`RULES.md`, `ronin-v68`): six nights. Between the gate and the palace the road shows the city's heart as a small unlit moon that cannot be entered; he walks past it. On the palace night a man on a stair is drawn but cannot be struck, with nothing to say why; the designer: "if I can't hit him there needs to be some kind of visible reason why". This night is built so that the reason is always in the picture.

## What the player gets

1. **A seventh night, at the city's heart.** The unlit moon becomes a stop like the six others: its moon and character **座**, its word THEATRE, its three seal places, its memory scroll. (The character and the word are placeholders for the designer and a Japanese reader, as 門 and 殿 are.) It opens when night 5, the gate, holds a seal, as the palace does: a save that has the palace open keeps it open. On the road he now stops there; the walks to and from it are the legs the road already draws past it.
2. **The place** (Art Pack 59, `docs/art/HANDOFF-ronin-pack59.md`, measured): the stage of a town theatre at night after the audience has fled, in three layers as the palace is. Six tall doorways across the back of the stage, three in each wing; the middle of the back open to the sky and the moon; he stands at the centre in front of the sky. Over each doorway the game draws a paper screen lit from behind (`theatre-screen`). If the paintings fail to load, the rooftop, with men arriving as on night 4 and no shadows.
3. **The night's rule: shadows first.** Nobody comes from beyond the screen's edges, nobody climbs, nobody drops.
   - **Every man is first seen as his shadow on one screen** for `theatre.lead` (first value 1.0 s): his own walking painting as a flat soft dark shape on the paper, large and faint at first (`theatre.far`: 1.3 times his size, a third of its strength), growing smaller, darker and sharper as he nears the paper. So the shadow tells his kind (the halberd's pole, the brute's club, the heavy's bulk, the thrower's crouch) and his side.
   - **Then the screen slides aside** behind its neighbour (`theatre.slide` 0.25 s, a wooden rasp), he steps out of the dark doorway onto the stage (`theatre.step` 0.3 s), and the screen closes behind him. From the moment his whole figure is in front of the doorway he is a man as on any night.
   - **Which screen:** the nearest one on his side that is outside his own reach and the usual clear margin (`arriveClear`): swordsmen and the brute from the near or middle screens, the armoured man and the heavy from the middle, the halberdier and the thrower from the far ones.
   - **The paper is the wing's, not one doorway's** (the handoff: each doorway is about 61 stage px wide, narrower than a halberd or a brute): a shadow is cast across the three screens of its wing, centred on the screen he will step out of and clipped to the wing's paper (the posts between screens stay dark over it), so a pole or a club reads whole. The artist's mock-up at 55% strength and a 3 px blur was too faint and too soft to tell a brute from a swordsman: the shadow ends at about 80% strength and nearly sharp.
   - **A shadow never looks like a man.** No rim line, never fully black, always clipped to its paper. A man in front of a screen is black with his pale rim, as everywhere.
   - **A stroke on a shadow: open, see below.**
   - **From the ninth wave** two men may cast shadows on one screen, one behind the other, and step out in file; and a wave may come from both wings at once.
4. **The men:** all six kinds. The first eight waves are written by hand to teach reading a shadow: one swordsman, near left; one swordsman each side; a halberdier, far right; a thrower far left and a swordsman near right; an armoured man, middle left; a brute near right with a swordsman behind him on the same screen; a heavy, middle right, and a thrower far left; a halberdier far left, an armoured man middle right, a swordsman near left. After them the pool is night 6's, five men a wave, six from the tenth. The seed is fixed (707).
5. **He stands at the centre,** facing whichever way the next man comes.
6. **The levels** (first numbers, to be tuned by play): as night 6's. The powers and the level looks as on every night; the second button as on every night (a shadow is not a man on the stage: stasis does not stop it, corrosion strips him as he steps out if it still lasts).
7. **The story beats,** as on the other nights: the stop's painting on first arriving (`past-theatre`: the theatre full on a festival night twenty years ago, himself small in the street, walking past) with its line, then A MEMORY RETURNS; the night's line the first time it opens; a memory on the road at this stop, THE THEATRE, one panel, with a blood telling and a mercy telling opened as the other stops' are. **Words (placeholders, the designer's to change):** the night's line, "THE STAGE IS EMPTY. THE PLAY GOES ON."; the painting's line, "THAT NIGHT NO ONE TURNED TO LOOK AT YOU."; blood's words on it, "TONIGHT THEY ALL LOOK."; mercy's, "TONIGHT YOU LET THEM LEAVE BEFORE THE END."
8. **Dawn** as on night 6: the seal for its side, its marks, the count, AGAIN and ROAD; the place's top piece above it as the view rises; the screens dark.

## A stroke on a shadow: both ways are built

`theatre.cut` (first value 0, way A; 1 is way B. It was first built on, the orchestrator's lean, and the verifier showed what that does as built: a player who slashes every lit screen fells all 59 men behind the paper and wins a red night with no man on the stage and no heart lost. So it ships off, and way B stays on the switch to be tried and, if wanted, given a cost.) The dev build's TUNE panel on the title carries it as a switch named SHADOWS CAN BE CUT, so it can be flipped on a phone without a new build; the night's line the first time it opens does not mention it. Both ways leave the slash in the paper.


- **A. The paper takes it.** The stroke leaves a slash in the paper (light spills through, it stays for the night) and does nothing to the man. He cannot be touched until he steps out; the paper between is the reason.
- **B. A shadow can be cut down (the orchestrator's lean).** Once the shadow is sharp (the last `theatre.ripe` 0.4 s before the screen slides), a stroke across it fells the man behind the paper: the slash, a spatter on the paper from behind, the shadow drops. It is a kill, and only a kill: his hand cannot be seen through paper, so a man can only be sent home once he has stepped out. The blood path may strike early and blind; the mercy path must wait and face him. A stroke on a shadow that is not yet sharp only cuts paper.

B makes the night's rule something to play with, not only to read, and gives the two paths different nights; it also makes the red side easier here, which the thresholds would then answer. A is the plainer night.

## The save

A seventh night's seals, best and memory need a place in the save. If the save holds nights by position in fixed-length lists, lengthen them, bump `saveVersion` and write `migrate`; a `ronin-v68` save must load with everything it had. The palace keeps index 5 and the theatre takes index 6, whatever their order on the road.

## Assets

`theatre-back`, `theatre-mid`, `theatre-ground`, `theatre-top` (or two top files), `theatre-screen` and `past-theatre` (Art Pack 59's finals in `docs/art/final/ronin/`), converted to `.webp` into `games/ronin/assets/` as the palace's were, and listed wherever the game lists what it loads and caches.

## Out of bounds

- Nights 1 to 6 play exactly as on the build this starts from (the same seeded night, the same strokes, the same result).
- No student, no duel change, no new kind of man, no new power, no smith change.
- `engine.js` untouched.

## Open questions, with the simplest answer taken

- **Whether the palace should wait for the theatre:** no; both open after the gate. It can be changed by one rule later without locking anyone out (open if the theatre holds a seal, or if the palace already does).
- **The title's memory count** grows by one (it counts the list of memories, eight today).
- **The dev build:** the seventh night is open, as every night is.
- **Frame time:** the shadows are drawn from a cached soft copy of each walking painting, made once; no blur filter per frame.

## Acceptance (real taps and strokes through the input path, literals)

1. A `ronin-v68` save with a seal on night 5 shows the theatre's stop open with its character and THEATRE; with none it stays a small unlit moon and a tap does nothing. In both, nights 1 to 6, their stops, seals, memories and the smith are as before.
2. The night is fought on the theatre's place at 874x402, 844x390 and 667x375; with the layers blocked, on the rooftop, and it still runs to dawn.
3. Over the whole seeded night, played with nobody touched and hearts kept: every man is first on screen as a shadow on a screen for at least `theatre.lead` before he can be seen as a man, on the side and the screen he then steps out of (wrong 0); nobody arrives any other way.
4. No man steps out inside his own reach of the ronin; the halberdier and the thrower only from the far screens.
5. A man cannot be struck before his whole figure is in front of his doorway, and can be from then on; in every frame in which he is on screen and cannot be struck, either he is only a shadow on paper or a screen's edge is still across him.
6. With `theatre.cut` 0 a stroke on a shadow, sharp or not, leaves a slash in the paper and nothing else (the man steps out and fights). With `theatre.cut` 1 a stroke across a sharp shadow fells the man behind the paper (counted fallen, the number moves as for a CUT, the spatter on the paper, no man steps out), a stroke across a shadow not yet sharp only cuts paper, and no stroke on a shadow can send a man home. Each at the three sizes; the TUNE panel's switch changes it and is remembered as the panel's other switches are.
7. A shadow is never drawn outside its screen's paper, never with a rim, never at full black.
8. The first eight waves are the eight written above.
9. Stasis, corrosion, bullet time (from the shuriken's button) and the eaten heart work on this night as on night 6; a shadow is not counted among the men in bullet time or stasis.
10. The story beats show once each in order, the memory is on the road at the stop with its three tellings, and the title's count is one more than on the build this starts from.
11. The dawn shows the top piece, the screens dark, at the three sizes.
12. Nights 1 to 6: the same seeded night with the same strokes gives the same result as the build this starts from. `RULES.md`, `CODEMAP.md` and the road's notes updated; the suite's files that pin the number of nights or stops are found by grep and updated.
