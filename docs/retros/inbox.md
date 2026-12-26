# Retro inbox

Things agents reported wrong, missing or out of date, and other notes for the next retro (2026-12-30). Add a line when it comes up; clear the list at the retro.

(Cleared at the 2026-12-16 retro; see `docs/retros/2026-12-16.md`. The items it carried are listed there under "Carried, not solved".)

- 2026-12-21, v0.43 verifier: `tools/checks/ronin/_verify-v67-kit.mjs` writes its pictures to a worktree that no longer exists (`wt-ronin78`). Fix its `OUT` or drop the file when the suite is pruned.
- 2026-12-21, v0.43: the builder's first acceptance check for the second finger tested one lift order only, and the verifier found the other order broken. A tap rule with two fingers has two orders; briefs that touch it should say "in both orders".
- 2026-12-21, v0.43: a full-suite run prints nothing until the end, so a builder waited 30 minutes blind. `tools/checks/run.mjs` could print each file's line as it finishes.
- 2026-12-26, v0.45 verifier: a mercy night won with nobody killed gets the BLOODLESS mark and then a panel saying some fell ("NOT ALL. THE ONES WHO DID NOT WERE MY FAILURE"); the pass's first mercy panel, the road down's second and the earth panels clash the same way. The words are the designer's: ask whether a bloodless night wants its own panel.
- 2026-12-26, v0.45 verifier: a save sealed before v0.45 is not pointed at its new readings (no glow on the scrolls); only the palace endings play by themselves. Cheap fix: the migration lights those scrolls.
- 2026-12-26, v0.45: `games/ronin/assets/past-crest.webp` is no longer used; delete it with its `sw.js` line. `_film-story`'s crest and night-4 parts no longer run. `CODEMAP.md`'s list of check files that pin the save version lacks `duel`, `friends44`, `theatre`, `verify-v72-save`.
- 2026-12-26, v0.45 verifier: the three lines at the sword cross the bright moon and read weakly; the pause button shows for a moment between the last panel and the dawn's buttons.
- 2026-12-26, release gate helper: `docs/release-friendlies.md`, "The gate for the next cut", should say to copy `release/` aside first, because `tools/release.sh` overwrites the old copies. Arena's `RULES.md` said save version 20 and 19 where the code says 21 (numbers corrected; its list of save keys was not re-read). Arena faults seen in the release copy: the run-end card "Next, at rank 2" cuts the sica's description; "+1 knife" covers the hearts on the draft screen; the Ludus "From Sparta" picture is tiny and off centre; on story card 1 the fighter's arms float apart from the torso (also in v1.6).
- 2026-12-26: two older check files (`verify-v54-frantic`, `verify-v54-touch`) went stale at v74 and nobody saw until v75 ran the whole suite, because v74 landed on the landing set. A build that changes a scene should run every check file that names that scene (`geo.scene`), or the whole suite.
