# Retro inbox

Things agents reported wrong, missing or out of date, and other notes for the next retro (2026-12-30). Add a line when it comes up; clear the list at the retro.

(Cleared at the 2026-12-16 retro; see `docs/retros/2026-12-16.md`. The items it carried are listed there under "Carried, not solved".)

- 2026-12-21, v0.43 verifier: `tools/checks/ronin/_verify-v67-kit.mjs` writes its pictures to a worktree that no longer exists (`wt-ronin78`). Fix its `OUT` or drop the file when the suite is pruned.
- 2026-12-21, v0.43: the builder's first acceptance check for the second finger tested one lift order only, and the verifier found the other order broken. A tap rule with two fingers has two orders; briefs that touch it should say "in both orders".
- 2026-12-21, v0.43: a full-suite run prints nothing until the end, so a builder waited 30 minutes blind. `tools/checks/run.mjs` could print each file's line as it finishes.
