# Ronin: the orchestrator's plan for the night of 2026-11-30

The designer, going to bed: "You pick. Builds go live. I know we said 2 builds, but here are two other things you should plan and build also: the tutorial, and some more levels." So for tonight, by their word: the orchestrator picks the fighter designs; builds go live once their checks pass, without the designer's look first; and the two-unplayed-builds limit is lifted. This file is the plan and its state, so it survives a context reset. Update the state lines as things land.

## Standing rules tonight

- One Ronin `game.js`, so builds that touch the same parts run one after the other; a build in a separate part may run alongside and is merged at landing (the later lander merges; a builder resolves conflicts).
- At most three heavy agents at once. A fresh builder per round. Builders work in `tools/worktree.sh new <name>` worktrees and don't commit.
- A verifier for anything that changes controls, the first run or the save. Land with `node tools/land.mjs ronin <worktree> ... --live-from <dispatch time>`.
- Each build stays reversible on its own (`land.mjs --revert`).
- Art sessions are opened on the Game Design environment, one per step, with a check-in scheduled; archive each when its handoff lands. Budget US$120; ledger about $76 at the start of the night.
- For the designer in the morning: one short message per thing that went live, with its GIF, and what is unverified.

## A restart at 00:15 UTC

The machine restarted and killed the two agents then running (the v0.8 builder, 45 minutes in, and the v0.6 verifier, 13 minutes in). Their files survived in the worktrees. Both were re-dispatched at 00:20: a fresh Opus builder finishing v0.8 from the partial work in `wt-ronin12`, and a fresh Sonnet verifier on v0.6 in `wt-ronin11`. Work-in-progress is copied to the scratchpad `wip/` (a patch and a tarball per worktree), and agents now write progress notes there. If it happens again: check `git worktree list`, re-dispatch from the worktree's state.

## The order

1. **v0.5, the fall and the reveal** (`prd-v0.5.md`): builder dispatched 22:38 UTC in `wt-ronin10`; fall paintings from Art Pack 36 step 7. No verifier (no change to controls, first run or save); land when checks pass.
   - State: LIVE as `ronin-v10` (commit 31e45dd, 23:03 UTC, 25 min to live). Frames in the scratchpad `v05/`.
2. **The five painted fighters** (Art Pack 37): step 1 designs dispatched 22:37. The orchestrator picks one design per fighter (the outline that reads best at game size and is least like the others), writes the picks into the brief, opens step 2 (four more poses each and the weapons), then writes `prd-v0.8.md` and dispatches the build. Runs alongside 3, in its own worktree; verifier (hit tests change for five fighters).
   - State: built by 00:53 UTC in `wt-ronin12` (806 checks on its own base; frame time 3.6% faster). One item failed: the night was about 29% easier, all from the heavy losing his plates. Decided: give the heavy visible armour (Art Pack 37 step 3, painted and landed in `docs/art/final/ronin/heavy-*.png`; the art session is closed) and restore his plates. An Opus join builder (00:56 to 01:38) merged it with v0.6, lit the painted men in the dark and gave the heavy his plates (969 checks). The Opus verifier (01:40 to 01:50) said don't ship: a climbing heavy could not be hurt, the heavy's coat let strokes through, and disarmed armoured men could still be killed (`prd-v0.8.md` section 2b); the swordsman, spearman and brute were clean. An Opus fix builder was dispatched 01:52 in `wt-ronin12`, which also merges with v0.7. Then a short second verification of the two armoured men, and land.
   - A stray file `/x` (a PNG from a mistyped path) was left by a builder whose delete was blocked; not removed by the orchestrator; tell the designer.
3. **v0.6, the journey** (`prd-v0.6.md`): four nights (moon, wind, shadow, the way), the journey screen, per-night seals. Dispatch when v0.5 has landed (both touch the ending). Opus. Verifier (the save changes; the menu flow changes).
   - State: LIVE as `ronin-v11` (commit 4a76281, 00:51 UTC, 106 min to live). Verified, no fix round. Two checks that compared against "the base" were fixed or removed at landing (the base becomes this build once it lands).
4. **v0.7, the first lesson** (`prd-v0.7.md`): the tutorial before night 1. Dispatch when v0.6 has landed. Opus. Verifier (the first run changes).
   - State: LIVE as `ronin-v12` (commit 280dbd7, 01:51 UTC, 56 min to live). The Opus verifier found one way to get stuck for good in lesson 4 and three places where the lesson said the wrong thing (`prd-v0.7.md` section 2b); fixed in one round; 1014 checks.

## Decisions already made for these (so nobody re-asks)

- Sword saint: 70% disarmed and the samurai's score (`prd-v0.5.md` 2b).
- Characters are authored in the game and checked against an open stroke-order dataset used only as a reference; an unchecked character does not ship (a brushed circle stands in).
- The dev channel has every night open.
- Difficulty is left alone tonight.

## For the morning

- What went live, in order, with GIFs.
- What is unverified: sound; 月, 風, 影, 道 by a reader; frame time on the phone (the export now carries it).
- The designer's next export tells: frame time, whether nights are too hard, whether 7500 and 70% are right.
