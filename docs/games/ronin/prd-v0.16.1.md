# Ronin v0.16.1: a memory is never stranded

Status: locked 2026-12-07. Two small fixes found by the verifier of v0.16.

1. **A skipped walk no longer strands a memory.** The road's paintings ("The forest", "The pass", "The road down") are shown when he first *arrives* at a stop by walking. A player who taps again to skip that first walk starts the night with the painting unseen; from then on he stands at that stop, a tap on its moon goes straight into the night, and the memory can only be earned by walking there again from another stop, which nothing hints at. Now: **whenever a night is entered from the road and that stop's painting has not been seen, the painting is shown first** (then the notice, then the night), whether he walked there, skipped the walk, or was already standing there. A tap still ends the painting early, and it is then earned, as today.
2. **The crest's memory is owed its notice and glow from the moment it begins.** `crestSeen` is saved when the crest's moment begins, but the notice and the owed glow are written only when it ends, so an app killed in those seconds leaves the crest's scroll open with no notice and no glow. Write what is owed when the moment begins; if the moment did not finish, the notice is shown the next time the road is shown (above stop 4), with the glow.

## Scope fence

Nothing else on the road, in the memories, or in any fight. No save change.

## Acceptance

- Fresh road state with stop 2 open and unseen: tap stop 2, tap again to skip the walk: the forest's painting shows before the night; it is earned. With him already standing at an unseen stop (a save with `last` 3 and `roadSeen` empty): a tap on its moon shows the painting, then the night. With it seen: straight into the night.
- A save with `crestSeen` true and its notice still owed: the road shows the notice once above stop 4 and the scroll glows; not again after a reload.
- The `road`, `memories`, `story`, `journey` check files pass (changed to the new truth where they pinned the old rule, and named); `npm run smoke` exits 0 (the landing runs the whole suite).
