# Ronin v0.28.1: a dawn is not lost to a thumb still tapping

Status: locked 2026-12-09. From the independent verifier of v54 (`prd-v0.28.md`). Both faults are older than v54, but v54 teaches the player to tap through the panels, so a thumb is now usually still moving when they end.

What is true today (`RULES.md` section 12, items 5 to 9): a tap after the dawn's lock (`dawn.lock`, 1 s from the dawn's start) jumps the dawn to its end. During night 1's first-dawn scene and night 4's panels touches do nothing, but the dawn's clock keeps running, so the moment either ends the lock is long past: a touch begun in the last second of the scene, or the next tap of a tapping thumb, skips the brushed character, the seal and its name. "Again" then wakes while A MEMORY RETURNS is still showing. On night 4's first won dawn, when the seal also opens tellings, "again" wakes while A MEMORY RETURNS shows and ANOTHER TELLING OPENS notices are still queued; a tap on it loses them for good. And while a thumb keeps tapping after a dawn's end, each tap skips again and pushes "again" back, so it never wakes.

## What changes

1. **The lock begins again where the scene ends.** After night 1's first-dawn scene and after night 4's first-dawn panels, the dawn cannot be skipped until the dawn's lock has passed again, counted from that end; and only by a touch that began after it. A touch that went down during the scene or the panels never skips anything, whenever it lifts.
2. **"Again" waits for every notice.** On any dawn, "again" does not wake while A MEMORY RETURNS or an ANOTHER TELLING OPENS notice is showing or still due, however the panels were turned (tapped fast or left alone) and whether or not the dawn was skipped to its end. No notice is ever lost to a tap on "again".
3. **A dawn already at its end is not skipped again.** Once a skip has landed, further taps do nothing to the dawn's clock: "again" wakes when it was due, even under a thumb that keeps tapping.

No change to the save, a fight, the panels' pace, or the scroll's replay.

## Acceptance (real taps, literals)

- The verifier's checks pass as written: `verify-v54-touch`, `verify-v54-frantic`, `verify-v54-edges` (their failing lines are the targets: "a tap begun in the untouchable sheathe…", "frantic taps after the scene: 'again' does not wake while A MEMORY RETURNS…", "night 4 (fast)" and "night 4 (alone)"); `verify-v54-replay` still passes.
- One new line in `verify-v54-frantic`: with taps kept up every few frames after a dawn's end, "again" wakes no later than it would with no taps.
- `pace`, `dawn-scene`, `verify-v43-dawn`, `story`, `memories`, `tellings`, `marks`, `secrets`, `poem`, `endcard`, `verify-b-end`, `journey` pass, moved to the new truth only where they pinned the old skip, and named; `RULES.md` section 12 updated (`node tools/codemap.mjs ronin --check` passes); `npm run smoke` exits 0.
