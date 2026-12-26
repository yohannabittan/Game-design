# Friendlies launch: release v1.6 (plan, 2026-10-24)

The designer's decisions, 2026-10-24:
- **Who:** a launch to friendlies first, a closed beta of friends on the release link. The public launch comes after it.
- **Price:** free for now.
- **Which games:** all six.

The friendlies play the **release channel** (ADR-0016) at `https://yohannabittan.github.io/Game-design/release/`. The last cut was v1.5, on 2026-10-12. Every game has moved on since, so the friendlies get a fresh cut, v1.6, once the blockers below are cleared.

## Blockers for v1.6

| # | Game | Blocker | Needs |
| --- | --- | --- | --- |
| 1 | Arena | **Done 2026-10-24 (arena-v42):** the A picks ship in `games/arena/assets/`. Was: **No painted art in release.** The release channel never loads art candidates (ADR-0020); all 132 Arena assets are still candidates (31 MB), with none in `docs/art/final/arena/` or `games/arena/assets/`. A release Arena today shows the drawn fallback figures. | The designer's picks from the ART tab (or "ship what the dev build shows now"). Then a finals build copies the picks, compressed, into `games/arena/assets/` and loads them in both channels. |
| 2 | Arena | **Dropped:** rotating the phone fixes it, and the designer is fine with that. Was: the black band at the bottom of the screen. | The designer: the home-screen app or Safari? Does rotating the phone fix it? Then an engine re-measure fix (skeleton plus an ADR, copied into the games). |
| 3 | Gravity Golf | The "Read it" holes against Expert mode. | The designer: option 1 (remove "Read it" and keep the 0.2 s line everywhere; Expert is the only blind mode) or option 2 (keep it and make Expert stricter). |
| 4 | All | **Becomes the feedback build (see below).** The launcher is a plain list. | One build: on `release/index.html`, a line on adding a game to the home screen and a line on sending feedback (tap EXPORT on a game's menu and send it to the designer, with a few words). |
| 5 | All | The release gate. | `tools/release.sh v1.6`. Smoke the release builds at phone sizes. A quick look at each game's first run in release (no TUNE, no ART tab, no dev text). |

## Feedback from friendlies

**Proposed 2026-10-24, waiting on the designer:** feedback is gathered inside the games (one engine change, with an ADR, copied into all six):
- opt-in anonymous play stats on first launch;
- a Feedback button on each menu (fun 1 to 5, what confused you, would you play again, free text);
- one prompt after a friend's first full run or third visit.

Both would post to a Google Form the designer owns, landing in a Sheet. The designer chooses between stats plus button, or button only, and where the data goes. Until then, the fallback below stands.


- Each friend plays, then sends the EXPORT text and a few lines (`templates/playtest-external.md`: what they played, what was fun, where they got stuck, what confused them, would they play again).
- The designer forwards it into this session. It is filed under `docs/playtests-external/YYYY-MM-DD-<name>-<slug>.md`.
- External reports never change a default by themselves. They feed a PRD (ADR-0016).

## Before the public launch, not for friendlies

- **A clean public home:** release builds only, on their own site or repo (ideally a custom domain). The working repo goes private. Today the working repo is public and also holds the dev builds, the art candidates, the playtest notes and the cost ledger.
- **Rights:**
  - the image service's terms for commercial use of generated art, and a record of what made each asset (`docs/assets-ledger.md` is the start);
  - a trademark check on the six game names.
- **A short privacy statement:** today nothing leaves the phone. Any stats ping changes that and needs consent.
- **Learning from strangers:** an opt-in anonymous stats ping, a feedback button, or both. This is a decision for after the friendlies.
- **Identity:**
  - a name for the collection;
  - a landing page;
  - icons, screenshots and a short clip for each game.
- **Platform:** web first, then app stores for the games that hold players.

## v1.6 shipped (2026-11-14)

Cut from the last build the designer had played (Arena `arena-v66`) and gated by a helper agent before it went live:
- **Boot:** all six games start with no errors, and nothing dev-only shows.
- **The save chain:** saves written by the v1.5 copies load in v1.6. Arena's save went from version 4 to 18 with a run in progress resumed; Launch, Recoil and Gravity Golf kept their bests and unlocks. Ink's and Checkpoint's old saves were written directly, not by playing, so their check is weaker.
- **Arena's first run:** the story, the arena choice, the roll, the purse and the training yard all work.

Known flaws shipped: Arena's Arms slot reads "no use" (fixed in v67 as the reinforced shield), and the origin trait's text on the rolled-fighter card is clipped.

The blockers 3 and 4 above (Gravity Golf's "Read it" holes, the feedback build) were not settled; v1.6 shipped without them.

**The gate for the next cut** (at least every two weeks, from the last build the designer played): `tools/release.sh <version>` in a worktree at that build; `npm run smoke`; for each game, open the old release copy with `tools/drive.mjs` (`open(slug, { release: true })`), play to a save, then load that save in the new copy; a fresh first run of each game; and one session from someone new, filed under `docs/playtests-external/`.

## v1.7 shipped (2026-12-26)

The designer's word, 2026-12-26: "Add the oni masks and do the friends release". Seven games: Ronin is in the release for the first time (`ronin-v75`), Arena goes from `arena-v66` to `arena-v99`, and Gravity Golf, Ink, Recoil, Launch and Checkpoint are rebuilt from current sources.

**Cut from builds the designer had not played:** Ronin's story told by road (v74) and the oni masks (v75) landed the same night. This breaks the rule above ("from the last build the designer played"); the designer asked for it, and was told.

What the gate showed:
- **Ronin:** the whole suite on v75 (7,598 checks; its four failures were two older check files still expecting night 1's first dawn as it was before v74, corrected); an independent verifier on v74 (real taps, five older save shapes, every panel at three screen sizes) found no fault in the code. The release copy opens fresh at 874x402 with EXPORT and ABOUT on the title, no TUNE or ART, and only the first night open on the road.
- **The other six:** a v1.6 save made by playing loads in each v1.7 copy with nothing lost (Arena's save goes from version 18 to 21 and resumes its run); fresh first runs are clean; `npm run smoke` passes.

Known flaws shipped:
- Ronin: a bloodless mercy night is still told at dawn that some men fell; the three sword lines read weakly over the bright moon; the pause button shows for a moment between the last panel and the buttons.
- Arena: the run-end card cuts the next sword's description; the roll card clips the Freedom reason (known from v1.6); the first story card's arms float; "+1 knife" covers the hearts on the draft screen; the Ludus "From Sparta" picture is tiny. No popup explains fame turning into rank for a returning player.

Not verified: updating in place on a real phone (the headless rig hung on a second reload for both the old and the new copy, so likely the rig); richer Arena saves (cleared arenas, champions, rivals); real devices and sound; a Japanese reader for Ronin's night names; one session from someone new.

For the next gate: copy `release/` aside before running `tools/release.sh`, so the old copies are still there to make saves with.
