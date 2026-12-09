# CLAUDE.md

This repository is a library of small, touch-first, offline-capable skill games and the process for building them one layer at a time. Read this before touching anything.

## Who this is for (the designer, 2026-11-14)

"I'm not just here to build and distribute games but also to enjoy them. If this isn't fun for me, and the game we make is not distracting by how fun it is, it won't work. I'm not just here to playtest, even though I have been learning and enjoying the build process with you."

- **The designer is the first player, not a tester.** The game works when they pick it up because they want to, and lose track of time in it. That outranks every other measure here.
- **Building it together is part of the fun.** Show things worth looking at (sketches, GIFs, a build to try), keep messages short, and don't hand over chores.
- **Never make their play a duty.** Don't block work on "a playtest from you". If they haven't felt like playing a build, that is the finding.
- **Fun decides the order.** When choosing what to build next, ask what would make their next session more fun, before what is tidy.

## Who decides, and when the designer is asked (the designer, 2026-12-09)

"I think we need to define when I step in and an aspect of that is cost." From a talk the designer shared on settling design disagreements (working a thing through together gives the best answer and costs the most, so keep it for what is foundational: "recognize when the juice is worth the squeeze").

- **Foundational decisions are worked through together,** by things to play, expecting more than one try: how a stroke or a fight is judged, the number and the powers, how a boss is fought, what the story tells. The orchestrator asks before building these.
- **Taste is the designer's call,** made from pictures and play: art, words, what is fun.
- **How it is built, first numbers, fixes for faults a check found, layout details and the order of small work are the orchestrator's call,** said afterwards. Don't hand the designer a list of small picks.
- **The orchestrator goes ahead without asking** (the designer: "You can do without asking me") when the work follows from something the designer has said, can be undone, and stays under all three of: **US$10 of art** in one go; **5% of the week's usage** of the plan; **3 hours of building**. Over any of them, or for a new direction, something that cannot be undone (saved progress dropped, work deleted, a release to friends) or anything foundational: say the cost and ask first.
- The art cap (`docs/assets-ledger.md`) is a separate line: passing it is always asked.
- **One line at the end of a working day:** what went live, usage, art spent.
- A rule added to patch a side effect of another rule is a warning sign: say so when proposing one.

## What is where

| Path | Purpose |
| --- | --- |
| `docs/process.md` | The pipeline: idea, concept, PRD, scaffold, layered build, deploy, playtest, decide |
| `docs/design-principles.md` | The rules every game is held to. A build that breaks one is wrong. |
| `docs/minimum-lovable-product.md` | What a v0.1 must and must not contain |
| `docs/pattern-library.md` | Reusable mechanic kernels with skill ladders and MLP scopes |
| `docs/game-ideas.md` | Backlog with pattern mapping and status |
| `docs/adr/` | Architecture decisions. Read the index. Do not deviate from an accepted ADR without writing a new one. |
| `docs/games/<slug>/` | Per-game concept, PRDs, changelog, playtests |
| `templates/` | Concept card, PRD, playtest report, ADR |
| `prompts/` | One prompt per build layer |
| `skeleton/` | The template every game is copied from. `skeleton/README.md` is the engine contract. |
| `games/<slug>/` | One folder per game, self-contained and deployable |
| `tools/` | `new-game.sh`, `make-icons.py`, `smoke.mjs`, `usage.py` (token ledger), `codemap.mjs` (code index and lookup), `docs-check.mjs` (checks the docs still describe the repo), `sketch.mjs` (records a sketch page or game frames as a GIF), `film.mjs` (sets up an Arena moment and films it: a still, or a GIF and contact sheet; the moment helper is `checks/scene.mjs`), `worktree.sh`, `land.mjs` (lands a build in one command, stopping at the first failure), `drive.mjs`, `perf.mjs`, `playtest.mjs` (reads a pasted Arena export into a table of the latest runs, the trials after them and a summary, `--md` for a playtest note), `verify.mjs` (the verifier's kit: base build against candidate) |
| `docs/usage/` | Token ledger: API-equivalent cost by game, role, model and day (`tools/usage.py`) |

## Hard rules for builder sessions

1. **Plain Canvas and vanilla JavaScript.** No frameworks, bundlers, transpilers, or runtime dependencies (ADR-0002).
2. **One file per layer.** A build layer rewrites `games/<slug>/src/game.js` and nothing else, unless the brief explicitly allows assets (ADR-0007). Arena is the exception: its builders edit the modules their brief names (ADR-0024).
3. **Never edit a game's `engine.js`.** Engine changes go in `skeleton/src/engine.js` with an ADR, then get copied into the game being worked on (ADR-0006).
4. **No DOM from games.** Everything is drawn on the canvas. The toast is the one exception, via `E.toast`.
5. **Every tunable number lives in `TUNING`.** Level and wave data are plain arrays in `game.js`.
6. **Randomness only in setup, never in resolution, always seeded** through `makeRng` (ADR-0008). `Math.random` is for cosmetics only.
7. **Touch first, portrait, one thumb.** 44 px targets, HUD in the safe area, thumb never hides the judged object (ADR-0004).
8. **Saves go through `E.save`.** Changing the save shape means bumping `saveVersion` and writing `migrate` (ADR-0005).
9. **Stay inside the PRD.** If it is not in the PRD it is not built. Open questions get the simplest option, noted in the changelog.
10. **Smoke test before done.** `npm run smoke` must pass. It boots every game at phone size and fails on any console error, missing asset, or service worker failure.
11. **Deploy hygiene.** Any deploy-worthy change bumps `CACHE_VERSION` in that game's `sw.js` and adds a line to `docs/games/<slug>/CHANGELOG.md`. The builder bumps the version when its brief says so; with two builds in flight the orchestrator bumps it at landing. The orchestrator writes the changelog.

## Orchestration (ADR-0010)

The session the designer talks to is the orchestrator. It writes and reviews documents and dispatches builds; it does not write `game.js` itself unless a builder has failed twice.

- **Roles and their cards:** `docs/team.md` says, for each role, what it reads first, what it may change, which tools it uses and what its report holds. Every agent's brief starts "You are a <role>. Read `CLAUDE.md`, then 'What every teammate should know' and your card in `docs/team.md`", and then gives the task as a goal (what the player gets, why, what done looks like, what's in bounds), not a procedure.
- **Builder:** an `Agent` on `opus` for feel-critical or high-risk work, `sonnet` for small fixes. The brief is the Builder card plus the PRD step (the layer files in `prompts/` are for a new game's first layers). Builders read the repo themselves.
- **Sketcher:** an `Agent` on `sonnet` making a throwaway still, GIF or touchable page before a look-or-feel step is built.
- **Verifier:** a fresh `Agent` that didn't build the thing, for any build that changes controls, the first run or the save. It writes its own checks from the PRD's acceptance list and tries to break the build (`docs/team.md`, Verifier card).
- **Reviewer:** an `Agent` on `sonnet` with fresh context running `prompts/08-review.md`. Reports, never edits. The orchestrator reviews each build itself from its frames, GIFs and checks; a reviewer is called at milestones (a release, a large restructuring, or when checks and frames disagree).
- **Artist:** a separate cloud session on `sonnet`, one per art pack, that works from `docs/art/BRIEF.md` (ADR-0015). The orchestrator writes the pack into the brief, opens the session on the working branch, and closes it when the pack's handoff (`docs/art/HANDOFF-<topic>.md`) lands. The image key is a network secret on the environment; no session holds or prints it. The artist proposes options on a contact sheet and the designer picks. Art never runs ahead of a PRD; wiring is a build the orchestrator dispatches.
- **Escalation:** builder retry with findings, then next model up, then fix the PRD or prompt.
- **Parallelism:** across games, and within a content layer as data shards merged by the orchestrator (ADR-0012). Never two builders on one game's mechanic. Arena (ADR-0024): two builders may run at once on different features, each new feature in its own module. `tools/worktree.sh land` merges three ways, and the orchestrator bumps `CACHE_VERSION` at landing.
- **Log it:** each changelog line names the model that built the layer and whether it passed review first time.
- **Keep it lean (2026-10-03):** at most three heavy agents at once (builders, reviewers, content shards); a fresh builder per round with a short brief, never a builder resumed across rounds; builders work in their own worktree (`tools/worktree.sh`) and the orchestrator merges a passed build; browser checks use `tools/drive.mjs`, frame time uses `tools/perf.mjs`, and each game's `docs/games/<slug>/CODEMAP.md` says which part of `game.js` to read. For finding code: `node tools/codemap.mjs <slug>` writes a generated `INDEX.md` (rerun at every landing), and `--where <word>` shows where a word is declared and used; Arena also has `RECIPES.md` (the places to touch for each common kind of change), which grows from each builder's "what I had to hunt for".
- **Cost before rigour (2026-10-07):** before dispatching, question every heavy check, test or simulation: what real failure has it caught, what is the cheapest check that catches it, and does it run per attempt or once per batch? Feel and difficulty are judged by the designer's playtest, not by simulation. Raise the cost with the designer, with a cheaper alternative, when a per-item time-box passes about 20 minutes. See `docs/process.md`, "Cost before rigour".
- **Sketch before build (2026-11-14):** when a step's open question is how something looks or feels, a throwaway Sonnet sketch (a still, a GIF, or a tiny interactive page) goes to the designer before the build. Built work is shown the same way: a still for a look, a GIF for motion, the designer's playtest for feel and fun. See `docs/process.md`, "Sketch before build".
- **Keep the method alive (2026-11-14):** facts about the repo are generated or machine-checked, not kept by hand (`tools/docs-check.mjs` and `tools/codemap.mjs --check` run inside the smoke test). A short retro every ten builds or two weeks goes in `docs/retros/`: at most three changes, at least one removal. See `docs/process.md`, "Keep the method alive".
- **Guard rails (2026-11-14):** an independent verifier on builds that change play; a permanent check suite per game; at most two unplaytested feature builds; `RULES.md` says what the game is today; a friends' release from the last playtested build at least every two weeks; no new process rules until the 2026-11-28 retro; say the cost or risk before saying yes. See `docs/process.md`, "Guard rails from the 2026-11-14 review".
- **Count it:** after a build or review lands, run `python3 tools/usage.py` and commit `docs/usage/` with it, so the ledger outlives the container.

## Starting a new game

```
tools/new-game.sh <slug> "<Title>" [hex-color]
```

Then fill `docs/games/<slug>/prd-v0.1.md` from the concept card, lock it, and run `prompts/01-mechanic.md`.

## Running things

```
npm install          # once, for the smoke test's Playwright (this cloud environment has it globally already)
npm run smoke        # boots skeleton and every game headlessly; exits non-zero on any error
npm run serve        # static server on :8080 for playing on a phone over wifi
```

## Style

- Scenes are plain objects: `{ enter, exit, update, render, onTap, ... }`. See `skeleton/src/game.js`.
- Short comments only where the physics or a rule is non-obvious.
- No comment that restates the code. No dead code. No console output in shipped games.
- Commit messages say what changed for the player or the process, one line, then details if needed.

## When in doubt

The PRD beats your taste. The design principles beat the PRD. An ADR beats both on how, never on what.
