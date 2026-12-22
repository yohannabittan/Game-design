# The check suite

Each game with scripted checks keeps them here. A landing re-runs the game's landing set and the build's own check files; the whole suite runs before a release (`docs/process.md`, "Guard rails", rule 2; "The landing set" below).

```
npm run check arena                  # every file in tools/checks/arena/, four at a time (about 70 s)
npm run check arena yard strike      # only those files
node tools/checks/run.mjs arena replays --accept   # store new replay hashes (see below)
npm run check ronin -- --set landing # Ronin's landing set (below); add names before the -- to run them too
npm run check ronin -- --set landing --list   # name the files it would run, and run nothing
```

One line per check, `ok`, `FAIL` (with what was expected and what happened) or `KNOWN`, then a count, the ten slowest files with their seconds, and a last line saying which set ran and how many files were left out. It exits 1 on any `FAIL`.

## The landing set

Ronin's whole suite grew to about 130 check files and 40 minutes, and every landing waited for it. So a game may keep a **landing set**: `tools/checks/<slug>/LANDING.txt`, a plain list, one check file's name a line, `#` for a comment (`tools/checks/ronin/LANDING.txt` is the only one so far).

- **At a landing,** `tools/land.mjs` runs the landing set, plus every check file among the landed paths (a build's own new and changed checks always run), plus any named with `--also a,b,c`. A game with no `LANDING.txt` runs its whole suite, as before.
- **The whole suite** runs with `node tools/land.mjs ... --full`: before a friends' release, and whenever a landing warns. Each `--full` landing's date and build is written in `docs/usage/full-suite.md`, and a landing-set run prints a `WARN` when that line is more than 7 days or 8 landings old, or when a check helper (a `_kit`, `exact.mjs`) changed.
- **What goes in the list** is the orchestrator's call: a builder or verifier whose check must run at every landing proposes it in their report. Keep the set near ten minutes: the slowest-files table at the end of a run says what to move out. `tools/docs-check.mjs` fails when the list names a file that is not there.

## Exact, not timed

Every check runs on `tools/replay.mjs`'s fake clock (`exact.mjs`): time, frames and `Math.random` are made exact before the game loads, and a check steps frames itself and sends pointer events between them. Nothing waits on real time, so a check gives the same answer every run. Don't use `setTimeout`, `g.wait` or real-time thumb paths here; use `g.frames(n)`, `g.until(() => cond)`, `g.tap`, `g.stroke` (see the top of `exact.mjs`). A thumb that lifts ends the blow, so end a stroke with a few frames of rest, as a thumb does.

## Adding checks

A builder adds its step's key checks in the same build, to the feature's file or a new one (`tools/checks/<slug>/<feature>.mjs`; a name starting with `_` is skipped). A file exports `default async function (t)`:

- `t.boot({ w, h, save, raw })` opens the game (`raw: { __v, data }` writes a save as stored, so `migrate` runs); each one is closed and its console checked for errors at the end;
- `t.ok(what, cond, detail)`, `t.eq(what, got, want)`, `t.is(what, got, pred, want)`;
- `t.known(what, cond, detail)` for a bug reported and not yet fixed: shown as `KNOWN`, not a failure, until it passes.

Keep a handful per feature, the ones that would catch a real regression. Cover the edges as well as the middle: each phone size (667x375, 844x390, 874x402), against a wall, and sloppy input (short, slow, hurried, repeated strokes) beside the clean one. A check that can't be made exact isn't added.

## The replays

`replays` plays the three recorded runs in `tools/checks/replays/` twice each: the two dumps must match, and their hash must match the one stored in `<name>.hash`. A build that isn't meant to change play never touches the hashes. A build that is meant to (a new number, a new rule) runs `--accept` once its other checks pass, and says so in its report and the changelog line. The hashes are of this machine's dumps; text measured by another machine's fonts may differ.

## The harness's clock is not an exact frame

The fake clock steps `1000/60` ms from 1000 (`tools/replay.mjs`), and the engine's `dt` is the difference of two readings, so `dt` differs in its last bits with the page's age. A timer that falls on a whole number of frames can then fire a frame sooner or later depending on how many frames came before the night began: the same night after 600 frames on the title differs from a fresh page's at frame 41 (found 2026-12-21; for three weeks it was read as state leaking between nights). Ronin cured it in the game (v0.43): `step` rounds the frame's time to 1/3600 s, so a night there is the same frame for frame whatever came before, and `ronin/order.mjs` holds it. In a game without that rounding, compare two runs frame for frame only when the same number of frames came before each, or on an exact clock.

## Two things the rig does that a phone does not

- **A turned view arrives late.** `page.setViewportSize` reaches the engine a frame or more after the call, later on a loaded machine. After turning the view, step single frames until `E.w` changes before judging anything (found by the v0.43 verifier, whose first upright check failed for this alone).
- **The rig has no notch.** Its safe-area insets are all 0, so a thing placed against the safe area (a button above the home bar, a card above that button) sits lower and further out than on a phone. Before a layout is called clear, set the insets by hand (`E._safe = { top: 0, left: 62, right: 62, bottom: 20 }` for 874x402; 47, 47 and 21 for 844x390) and look again, and once at a browser tab's shorter page (about 874x340). Found by the v0.44 verifier: a card that cleared every line on the rig cut one in half on every notched iPhone.
- **A hidden page needs both halves faked.** Dispatching `visibilitychange` alone raises an error from `index.html`'s own handler (it asks the service worker for an update the rig does not have). Fake `document.visibilityState` as well as dispatching the event, and dispatch it only when hiding: on showing, the same handler calls a service worker the rig does not have.
