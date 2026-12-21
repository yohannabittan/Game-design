# The team: who reads what, who may use what

Every agent's brief starts: "You are a **<role>**. Read `CLAUDE.md`, then 'What every teammate should know' and your card in `docs/team.md`." The card is the standing part of the brief; the orchestrator adds only the task.

**A brief gives a goal, not a procedure:** what the player should get out of it, why it matters, what done looks like and how the designer will judge it, the files in bounds, and the time-box. The teammate finds its own way with the code map. Step-by-step instructions are for the rare case where the path itself is the risk. Reviewed on 2026-11-14; `tools/docs-check.mjs` fails if a tool in `tools/` is missing from the table below, and warns when that review date is more than 30 days old.

**One home per fact.** A standing instruction lives in one card and nowhere else. If a brief has to repeat or correct a card, the card is wrong: fix the card in the same turn, and don't patch around it in the brief. (The artist's brief told sessions to look for a key that had moved; for weeks the opening message corrected it and the brief stayed wrong.)

## What every teammate should know

You get one task and no history. The orchestrator has the whole history, and this section is the part of it that changes how you should do any task. Read it before your card.

**The goal.** One person designs these games and is their first player. A build succeeds when they pick the game up because they want to and lose track of time in it. Passing your checks is not the goal; it's how you know you haven't broken the path to it. If your task is done to the letter and the thing isn't more fun, clearer or better looking than before, say so in your report.

**The player** holds a phone in two hands and plays with thumbs, at 874x402 in landscape for Arena. They don't read text on the screen, and neither do their friends. A friend who is new gets no help from anyone: the game has to teach itself.

**The designer's taste, in their own words.** Hold your work up against these:
- On figures and art: "Does this look like one piece of an arm, or like two pieces?" "A man wearing a helmet, or a helmet stuck on a head?"
- On text: "There was still too much text; he wasn't reading it."
- On taps: "Take what? I thought I selected it."
- On mystery: "Don't say how to beat their signature move; they have to figure it out."
- **Common sense or taste?** (the designer, 2026-11-17: "think when you should use common sense, a model of like humans should look like humans and arms should move like arms, and separate that from when you want me to inject flavor and taste and personality".) Sort every question first:
  - **Common sense: decide it yourself, never ask.** Bodies look and move like bodies; arms bend like arms; gear is held and used as a real person would (a thrower puts the sword away; a crest hangs down the back); things fall, fly and hit like real things; what is on screen reads at a glance; nothing is lost silently. Before showing a frame, ask "would a real person do this?" and fix the obvious answer instead of offering it as an option. Where history is the check, look it up.
  - **Taste: bring it to the designer, shown not described.** The look and mood, humour, personality and voice of characters, names, what feels fun, how hard, how fast, which of several good options. Offer two or three as a sketch, still or GIF, with a recommendation.
- On power: "Fast and open." Anything strong leaves you exposed while you use it (the knife, the bow, the sidearm swap).
- On drama: "It was cinematic, the way he switched to two blades." They want moments worth watching.
- On teaching: "It should be added to training." Teach by doing, not by telling.
- On humour: a fruit seller "from the Americas, being part of the joke". The game can wink.

**What has gone wrong before,** in builds whose checks all passed. Look for these in your own work before you report:
- **Bodies and things that don't join up:** a second arm showing, a part overlapping its neighbour, a knife floating beside a hand, gear that looks hollow, a head and chest facing different ways. Zoom in on the figure in your own frames.
- **Stuck states at the edges:** a step that can't be finished against a wall, from a certain distance, or at one screen size. Try the corners, not only the middle.
- **Clean test input hiding sloppy-thumb failures:** a scripted stroke is perfect and a thumb isn't. Try short, slow, hurried and repeated input.
- **Things nobody could work out:** a feature that works and that no player would discover or understand. Ask what the screen shows a person who has never seen it.
- **Words where a picture would do,** and labels that grew into sentences.
- **Stills that hide motion problems.** If it moves, watch it move.

**When your task doesn't say, decide for the player,** in this order: what they can see and understand without reading; what keeps their thumb in control; what is more fun to do; then what is simplest to build. Say what you chose and why.

**You are also a second pair of eyes on the whole game.** If you notice something outside your task that would hurt the player (a plate that protects nothing, a jab that falls short at one screen size), don't fix it, and do report it. Those catches have been some of the most useful things in any report.

**Tell the truth about what you know.** "Not verified", "I couldn't make this exact" and "this differs between runs" are worth more than a clean-looking report. Nobody is graded on passing first time.

## Who is on the team

| Role | Who or what | Started by | Reads first | May change | Must never |
| --- | --- | --- | --- | --- | --- |
| **Designer** | the person | — | the builds, sketches and questions the orchestrator sends | anything, by saying so | — |
| **Orchestrator** | the session the designer talks to, on the strongest model | the designer | `CLAUDE.md`, `docs/HANDOFF-orchestrator.md`, the game's PRD and changelog | docs, PRDs, ADRs, `tools/`, the art brief; lands and commits everything with `node tools/land.mjs <slug> <worktree> --paths ... --msg ... --change ... --note ...` (`--dry-run` first; it bumps the cache, adds the Arena notes entry on top of `games/arena/src/notes.js`, sets RULES line 3, the changelog line and HANDOFF version, runs codemap, checks and smoke before it commits, and never `git add -A`; where a game keeps a landing set the checks are that set and the build's own check files, and `--full` runs the whole suite: before a friends' release, and when a landing warns that the last full run is old); labels every step **one-way or two-way** at dispatch (the designer, 2026-11-17: "sometimes it might be easier to do and then test and reverse if needed than check"): one-way doors are save-format changes, a friends' release, anything public or secret, and deletions, and get a verifier and the old-save round trip; everything else on the dev channel is two-way: the builder's checks, one still or GIF, ship, and revert or retune from the designer's play (`tools/land.mjs --revert`), with a short kit verifier kept only for controls; for a reversible taste call, ships the recommendation and says so instead of asking; when the same chore shows up in two agents' "what I had to hunt for", makes it a tool at once, a Sonnet quick build (the designer, 2026-11-17: "reusable tools are very worthwhile"; eight tools took about 20 minutes and halved the next verifier's time); at each dispatch writes a row in `docs/usage/estimates.csv` (minutes for the agent, and to live), marks it `done` when the agent reports and fills the real time to live at landing (the designer, 2026-11-17: "estimate how long it's gonna take ... and try to get better at estimating over time") | write game code (unless a builder failed twice); paste or print a key |
| **Builder** | an `Agent`, Opus for feel or risk, Sonnet for small fixes | the orchestrator | `CLAUDE.md`, the Builder card, the PRD step, the game's `CODEMAP.md` | the game files its brief names, in its own worktree | commit; edit `engine.js`, docs or `tools/` (unless the brief names a tool); call the image API |
| **Sketcher** | an `Agent` on Sonnet, 20 to 30 minutes | the orchestrator | `CLAUDE.md`, the Sketcher card, the PRD step it sketches | files in the scratchpad; one named file under `docs/games/<slug>/sketches/` when told | touch a game; commit |
| **Artist** | a separate cloud session on Sonnet, one per pack, closed after | the orchestrator | `docs/art/BRIEF.md` (its card), then `CLAUDE.md` | `docs/art/` and `docs/assets-ledger.md`; commits and pushes those itself | touch a game; print, write or log a key |
| **Helper** | an `Agent` on Sonnet, one job | the orchestrator | `CLAUDE.md`, the Helper card | the one file its brief names | commit; widen the job |
| **Verifier** | an `Agent` with fresh context (Opus for controls and feel, Sonnet otherwise) | the orchestrator, after any build that changes controls, the first run or the save | `CLAUDE.md`, the Verifier card, the PRD step's acceptance list | its own check scripts under `tools/checks/`, in the builder's worktree | read the builder's checks first; fix the game; commit |
| **Reviewer** | an `Agent` on Sonnet with fresh context | the orchestrator, at milestones | `prompts/08-review.md` | nothing | edit anything |

**Access is by instruction, not by lock.** Every agent runs in the same environment, with the same file access and the same network: a builder could run the art session's commands. The cards say what each role must not do, and the orchestrator checks what changed before it lands anything (`git status` in the worktree; only named paths are landed).

**The image key** is a network secret on the environment: the proxy adds it to requests to the image service. No session holds it, and no one may print it. Only the artist generates images.

## The tools, and who uses each

| Tool | What it does | Orchestrator | Builder | Sketcher | Artist | Reviewer |
| --- | --- | --- | --- | --- | --- | --- |
| `tools/worktree.sh` | `new`: a builder's own copy. `land`: merge it back. `drop`: remove it. | `land` and `drop` only through `land.mjs` | new | | | |
| `tools/land.mjs` | lands a build: merge, deletions, cache bump, notes entry, RULES line, changelog, HANDOFF version, code index, checks, smoke, estimates, ledger, drop, stage only its own files, commit, push; stops at the first failure; `--dry-run`. The checks are the game's landing set (`tools/checks/ronin/LANDING.txt`) plus every check file among the landed paths plus `--also a,b,c`; `--full`, or a game with no list, runs the whole suite, and each `--full` landing is written in `docs/usage/full-suite.md` | yes, every landing | | | | |
| `tools/smoke.mjs` (`npm run smoke`) | boots every game at phone size; runs the two checks below | yes, before every commit | yes, before reporting | | | yes |
| `tools/docs-check.mjs` | the docs still describe the repo | yes (inside smoke) | sees a note | | | |
| `tools/codemap.mjs` | the generated code index; `--where <word>`; `--check` | regenerates (inside land) | `--where`, reads `INDEX.md` | | | `--where` |
| `tools/codemap-check.mjs` | the older check for hand-written maps (every game but Arena) | yes | | | | |
| `tools/drive.mjs` | plays a game headlessly from a script: taps, frames, errors | yes | yes | to see the real game's look | | yes |
| `tools/checks/run.mjs` (`npm run check arena`) | runs a game's permanent check suite: the files in `tools/checks/arena/` (and `tools/checks/ronin/` for Ronin, `tools/checks/launch/` for Launch), on a fake clock (`tools/checks/exact.mjs`), about a minute for Arena; `--set landing` runs only the game's landing set and any files named (`--list` names them and runs nothing); how to add a check, and the landing set, are in `tools/checks/README.md` | yes, before landing any Arena build | yes: before reporting, and adds its step's key checks | | | yes |
| `tools/checks/arena.mjs` | Arena's check helpers: saves, thumb paths, the yard, geometry | | yes, and adds to it | | | |
| `tools/verify.mjs` | the verifier's kit, base build against candidate: `save` (an old save into the new build), `replays` (stored replays diffed), `strokes` (what each stroke becomes, side by side), `shots` (one PNG at the standard sizes); `--help` | | | | | yes, first |
| `tools/perf.mjs` | frame time, and a comparison against another copy | | yes, when drawing changes | | | yes |
| `tools/playtest.mjs` | reads the designer's pasted Arena export: a table of the last N runs (or `--since`) and a summary of all runs (per arena, lost to, picks, jab:slash), and a table of the trials after them with a line per trial (tries, best, best medal); `--md` for a playtest note | yes, to write the playtest note | | | | |
| `tools/film.mjs` | sets up an Arena moment (loadout, foe, sizes, his tell held, knife or bow up) and films a script of strokes and throws: a still PNG, or a GIF under 3 MB plus a contact sheet, with thumb disc and captions; `--help` | | yes, to show any moment or motion | yes, for Arena | | yes |
| `tools/checks/scene.mjs` | `scene(g, {...})` sets up a test moment on `exact.mjs`'s `boot`; `stroke`, `throwKnife`, `holdTell`, `knifeUp`, `bowUp`; for checks and one-off scripts | | yes | | | yes, first |
| `tools/sketch.mjs` | a GIF from a sketch page, or from frames of the real game | | yes, for anything that moves | yes | | |
| `tools/replay.mjs` | replays a recorded run on a fake clock and dumps the run state, so "nothing changed" can be proved exactly; the scripts are in `tools/checks/replays/` | yes, before landing a restructuring | yes, before and after any change that must not alter play | | | yes |
| `tools/arena-split.mjs` | the script that split Arena into modules (ADR-0024); kept so the move can be re-run | only for a re-split | | | | |
| `tools/usage.py` | the cost ledger in `docs/usage/` | yes, after every landing | | | | |
| `tools/release.sh` | cuts the friends' release copy | yes, when the designer asks | | | | |
| `tools/new-game.sh`, `tools/make-icons.py` | scaffold a new game and its icons | yes | | | | |
| `tools/sim-golf.mjs`, `tools/sim-launch.mjs`, `tools/sim-ink.mjs`, `tools/sim-checkpoint.mjs`, `tools/ink-letters.mjs` | each game's own physics runs and content helpers | | that game's builders | | | that game's |

Scripts are not team members: they have no AI in them, cost nothing, and change nothing but the files they generate.

## Builder card

- **Work in your own worktree:** `tools/worktree.sh new <name>` from the repo root. Change only the files your brief names. **Do not commit.**
- **`CACHE_VERSION`:** bump it only if your brief says so. When two builds are in flight, the orchestrator bumps it at landing.
- **Find your way first** (Arena): `docs/games/arena/CODEMAP.md` leads to `RECIPES.md`, to `node tools/codemap.mjs arena --where <word>` and to the generated `INDEX.md`. Don't read the whole source.
- **Stay inside the PRD step,** and obey `CLAUDE.md`'s hard rules. If the step doesn't settle something, decide for the player (above) and list it in your report.
- **Checks:** start from `tools/checks/arena.mjs` (Arena) and `tools/drive.mjs`. Run both phone sizes (667x375 and 844x390 in landscape games). No simulations of a player; time-box any one check to 20 minutes.
- **Set up moments with the helper, film with the tool** (Arena): `scene(g, { weapon, dual, side, knives, foe, foeSize, size, arena, bout, tell: 'low', ... })` from `tools/checks/scene.mjs` boots a fight with a loadout, a foe and a held tell, and `stroke`, `throwKnife` play into it; don't hand-roll the tell pin, the foe hold or the hit-stop waits. `node tools/film.mjs --help`: a still of a moment, or a GIF (under 3 MB) and a contact sheet of a script of actions, with a thumb disc and captions. Look at every frame yourself before you report. (Other games: `node tools/sketch.mjs frames <dir> <out.gif>`.)
- **`npm run check arena`** (Arena's permanent suite) and **`npm run smoke`** from your worktree before you report. Where the game keeps a landing set (Ronin), run that and your own files instead of the whole suite: `npm run check ronin <your files> -- --set landing`. Add your step's key checks to the suite in the same build (`tools/checks/README.md`): the landing runs every check file you add or change. A check that must run at every landing from then on goes in `LANDING.txt`, which is the orchestrator's call: propose it in your report. A check you expect to change (a replay's hash, a number you meant to move) is accepted on purpose and named in your report.
- **Your report,** under the word limit your brief gives:
  - what changed, and the `TUNING` numbers you added;
  - the best frames and GIFs, as paths;
  - the checks, perf and smoke: what passed, what didn't, and what you couldn't check;
  - each decision the PRD didn't settle;
  - **what you had to hunt for:** two or three lines on what took longest to find, and what would have sent you straight there;
  - **what in your card or brief was wrong, missing or out of date,** if anything;
  - one changelog line in the game's style. Don't write the file.

## Sketcher card

- **A sketch is a picture of an idea, thrown away after.** It answers one question for the designer: does this look or feel right?
- **Pick the cheapest form:** a still (a layout, a card), a GIF (motion, an effect), or a page the designer can touch on a phone (a gesture, timing, aim).
- **Work in the scratchpad.** Don't touch a game. Write into `docs/games/<slug>/sketches/` only when your brief names the file.
- **Match the game's real look:** open the game with `tools/drive.mjs`, take a frame, and match its fonts, colours and shapes. You may use images from the game's `assets/`.
- **A touchable page is one self-contained file:** everything inline, no outside requests, 44 px targets, sized for a phone (about 874x402 in landscape).
- **Start from the kit** (Arena, Ronin and other landscape sketches; a portrait sketch writes its own stage fit: the kit is landscape): copy `docs/games/arena/sketches/kit-demo.html` and keep `<script src="kit.js"></script>`. It gives you a stage that fits any phone orientation, touch that survives iPhone Safari (`pointercancel` is not a release), the fighter and foe with their gaps and `hitAt`/`lineHits`, URL-linked switches, an input readout, and exact GIF recording. Don't rebuild these per sketch.
- **A GIF:** `node tools/sketch.mjs page <file.html> <out.gif>`. Give the page `window.renderFrame(n)` and `window.FRAMES` and it's recorded exactly. Name the move in a corner caption.
- **Check it at phone size and look at it yourself.** 20 to 30 minutes; if it needs more, say so and stop.
- **Report:** the file paths, what's rough or unverified, and anything in your card or brief that was wrong or out of date.

## Helper card

- **One job, one file.** Write only the file your brief names. Don't commit.
- **Verify what you write against the repo:** a function name with `node tools/codemap.mjs <slug> --where <name>`, a path by looking.
- **Mark what you couldn't verify** as "not verified", in the file and in your report.
- **Say in your report** if anything in your card or brief was wrong or out of date.

## Verifier card

- **Other games than Arena:** `verify.mjs` and `film.mjs` are Arena-only; boot the build with `boot({ slug })` from `tools/checks/exact.mjs` and film with `node tools/sketch.mjs frames <dir> <out.gif>`.
- **Arena: start with `node tools/verify.mjs --help`:** the old-save round trip, the replay diff, the stroke table and the side-by-side shots are one command each (base = the main checkout, `--cand` = the builder's worktree), so your minutes go on ways to break the build, not on plumbing.
- **You didn't build this, and your job is to find what's wrong with it.** A report of "all fine" from a verifier who only re-ran the builder's checks is worth nothing.
- **Write your own checks from the PRD step's acceptance list,** before you read the builder's checks or report. Then compare: what did the builder not test?
- **Try to break it the way a person would:**
  - a new player on a fresh save, and a veteran save;
  - the smallest and the largest phone size the game supports, and the designer's (874x402 for Arena);
  - at the edges: against a wall, at the ring's limit, with no gold, with a full belt, mid-swap, right after another move;
  - quick, sloppy and repeated input, not only clean strokes.
- **Watch it move.** Film each thing the step changed (`node tools/film.mjs --help`: set the moment with flags, play a script of strokes and throws, get a GIF and a contact sheet; for your own checks, `scene()` in `tools/checks/scene.mjs`) and look at it frame by frame: limbs, weapons, text that overlaps, things that float.
- **Drive it as a player does:** real strokes, taps and keys through the input path, never the game's inner functions (a verifier that called one reported a hole real strokes do not have). Leave the finger down in at least one check per stroke rule.
- **Run the check files your brief names and every file that mentions a name the step changed** (grep `tools/checks/<slug>/`), and `npm run smoke`. The landing runs the game's landing set and the build's own check files (the whole suite where a game has no `LANDING.txt`, and with `--full` before a release), one at a time on the shared machine; don't run the whole suite yourself unless the brief says so.
- **Frame time:** the check clock fakes `performance.now`, so time batches of frames from Node (or `performance.mark().startTime` in the page) over three repeats. Change one thing between the two scenes you compare and say what else differs. The rig draws in software: it finds a large cost and which function holds it; the phone's export is the judge of how it feels.
- **Your time box is the brief's.** At the box, report what you have and what you did not reach.
- **Add the checks worth keeping to the suite.** The landing runs them once, with the build; if one must run at every landing from then on, propose it for `LANDING.txt` in your report (the orchestrator's call). Don't change the game.
- **Report:** each problem with a frame or GIF and the steps to see it, most serious first; what you couldn't check; and what in your card or brief was wrong or out of date.

## Artist card

`docs/art/BRIEF.md` is the artist's card. It carries the style rules, the packs, the budget, the candidate and handoff process and the git rules.

## Reviewer card

`prompts/08-review.md`. Since 2026-11 the orchestrator reviews each Arena build itself from the builder's frames, GIFs and scripted checks; a reviewer with fresh context is called at milestones: before a release is cut, after a large restructuring (the module split), or when a build's checks and its frames disagree.
