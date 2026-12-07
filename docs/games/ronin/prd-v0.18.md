# Ronin v0.18: the first powers

Status: locked 2026-12-07 on the orchestrator's defaults. The designer was asked on 2026-12-06 how powers should fire and whether to change this shape, and had not answered when the push reached it; they were told it would then be built the automatic way. Every number and word here is theirs to change.

## Why

The designer, 2026-12-01: "do you think we could have unholy abilities or holy abilities at +-10, +-20, +-30? Like a demon can heal by eating a heart or something, and a saint can launch a holy wave that disarms one side or something." And: "the demonic and saint ones unlock powers and crazy aesthetic stuff." Asked on 2026-12-06 whether a power should fire by itself or by a button; no answer yet, so this draft takes the one-thumb choice: **they fire by themselves.**

## 1. Two powers, one for each way, at the second level

A power belongs to a seal. **Holding the seal on any night unlocks its power on every night**; the power then acts whenever the night's number stands at that level or deeper on that side.

- **Blood (the way of blood, level 2): he takes a heart.** While the number stands at blood or deeper: a man BUTCHERED gives him a heart back, if he is short of one. The heart is seen: a dark red spark leaves the body and flies to the hearts at the top left, one fills, a low beat sounds. At most one heart every eight seconds (a number in `TUNING`). Never above the three he starts with.
- **Light (the way of mercy, level 2): the wave.** While the number stands at light or higher: a ring fills as he sends men home (each disarm one step; the ring is drawn round his feet, faint); when it is full (five steps, a number in `TUNING`) a wave of pale light goes out from him and **every armed man on the side with more men drops his weapon and goes home**, each counted among those who went home, none of them moving the night's number (the wave is a gift, not a ladder). Men mid-air, climbing or already running are not touched. The ring empties and begins again.

## 2. The third level makes each stronger

- **Fire (level 3):** a BEHEADED man gives a heart too, and the wait between hearts is halved.
- **Void (level 3):** the wave goes out to both sides.

## 3. Saying it without explaining it

- The first time a power is unlocked (the dawn at which that seal is first earned), one brushed line under the seal, in the game's allegorical manner, the designer's to change: blood, **THE BLADE DRINKS.**; light, **THE LIGHT GOES BEFORE YOU.**; fire, **IT IS NEVER FULL.**; void, **NOTHING STANDS AGAINST NOTHING.**
- On the card of the seven, a seal whose power is held carries a small mark beside its name.
- In a fight nothing is written when a power acts: the heart flying and the wave are the telling.
- Not on night 1: with the brush nobody is butchered, and its number only rises; the wave may act there if light is held (a wave of ink-pale light is at home on the brush night).

## 4. Fairness

- The wave never ends a night's last men unseen: it cannot fire in the last two seconds of a night, and it leaves any man whose weapon hand the player is already striking.
- A power never fires during bullet time (it waits for it to end), during the crest's moment, or in the first lesson.
- With no seal held nothing changes anywhere: a new player's game is exactly as today.

## Scope fence

No new seals, no change to the levels' numbers, the balance's weights, the looks, or any night's men. No button.

## Acceptance

1. `docs/games/ronin/frames-v18/powers.gif`: a heart taken (blood), and a wave (light), each from two seconds before to two after, under 3 MB; `powers.jpg`: the ring at three fills, the wave mid-flight to one side and (void) both, the heart in flight, the lines at dawn, the card's marks.
2. With no seals held: a full night 2 and night 4 by the automatic player show no heart given and no wave (and the suite's older checks pass untouched).
3. Blood held, the number set below blood: a real three-stroke butchery with two hearts gives the third; a second within eight seconds gives none; with three hearts none is given. Fire held and the number below fire: a real beheading gives one.
4. Light held, the number set above light: five real disarms fill the ring and the wave sends home every armed man on the fuller side and none on the other; the number does not move for them; "went home" counts them. Void: both sides.
5. No power fires in bullet time, in the last two seconds, during the crest's moment, or in the lesson.
6. The save: nothing new is needed (powers follow from the seals held); a save from before behaves as its seals say.
7. `npm run check ronin` and `npm run smoke` pass.
