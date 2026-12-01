# PRD v0.10: Ronin, the balance (blood and mercy)

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.10 |
| Date | 2026-12-01 |
| Status | locked |

**Why.** The designer, after their first play of the journey: "what's missing right now is narrative: why should I care, who am I, why should I play, why should I get points." Out of that talk came the story (`story.md`) and this, the first piece of it that can be felt in every night already in the game: "there are two paths... the path of blood and vengeance, and the path of mercy. Rather than being like one then the other, maybe they are opposed." And: "you can start going red and then reverse and go white in a single night, because it's like bloody acts are a +1 and holy acts are a -1. 0 is the black ronin, and a certain +10 or -10 is the red or white seal." On the look: "the demon's robe gets bloodied and the sword saint goes more white. I like the glowing red eyes and a red trail to the sword. I like flavouring the juice."

Everything in v0.2 to v0.9 holds unless this changes it. **How a stroke is judged and scored does not change.**

**The look reference** is `sketches/ronin-paths/paths.png`, as amended by the designer's words above: keep the eyes, the sword's trail, the moon and the sash; **no horns, spikes or flame pillars**; the robe is what changes most.

## 1. The balance

- One number a night, starting at 0. **A man who falls is +1. A man who goes home (disarmed) is -1.** Bullet time counts each man the same way when it resolves. A parry, a cut kunai, a block count for nothing.
- It is not shown as a number or a gauge. **His look is the meter.**
- The first lesson keeps no balance and he looks as he does today.

## 2. His look follows it, both ways, as it moves

Three steps each way, at about 3, 6 and 10 (in `TUNING`), blended so a change eases in over about half a second; it is a picture of where the number stands now, not a record, so everything recedes as the number comes back toward 0 and a night can turn from one to the other.

**Blood (the number above 0):**
- **His robe gets bloodied.** Dark red spatter on his black robe, inside his own outline only, a little at the first step and heavy at the third.
- **His eyes glow red,** faint at the first step, burning at the third.
- **A red trail to the sword,** and the blade's edge wet red.
- His sash tails redden. The moon behind him warms and, at the third step, is a blood moon.

**Mercy (the number below 0):**
- **He goes more white.** His robe lightens step by step from black through ash to white, inside his own outline, with a soft pale rim at the third step. His hat and blade stay readable against the moon.
- His sash turns white and hangs still. The sword's trail is a single pale brushed line.
- A thin pale ring round the moon, a second at the third step; a few pale motes drifting near him.

## 3. The juice takes the flavour

What already flies, flashes and sounds in a fight takes on the side he is on, in proportion to the step: the blade's trail and the spray from a cut (redder and heavier in blood; paler and lighter in mercy, where a disarm's flash is the bright thing), the ink of the call-outs, the tint of the chain numeral, and one small sound accent each way (synthesised, quiet). Nothing new appears on the screen; what is there changes character.

## 4. The seal at dawn

- Where the number stands at dawn decides the night's seal: **+10 or more, the red seal; -10 or less, the white seal; between, the black ronin's.** One night, one seal. (Open question given its simplest answer: judged at dawn, not at the first touch of ten. The designer may change it.)
- The ending is the one that exists: the ghost, the character brushed in black as far as the score reaches, then the way's change. Red uses the samurai's change (blood across the character), white the sword saint's (white and glowing), black stays black. He stands in the ending as the number left him.
- The words under it name the way: "the way of the ronin", "the way of blood", "the way of mercy" (working names; the designer may change them). The counts read **"fell"** and **"went home"** in place of casualties and disarmed, here and under the score.
- **The score no longer decides a seal.** It still fills the character's strokes against the night's threshold, and the best is still saved.
- If he falls, no seal, as today.

## 5. The save

Each night keeps three seals, earned on any play and kept for good: black, red, white. Bump the save version and `migrate`: a ronin's seal becomes black; a sword saint's becomes white; a samurai's without a sword saint's becomes red. The journey screen shows the three as it shows three today, in their colours. Unlocking the next night is unchanged (any clear).

## 6. Scope fence

Not in v0.10: looks unlocked in tiers across the road, the last stages (painting with the shogun; fighting himself), the opening night with the brush, the story's lines, the road in place of the rooftops, any new painting, any change to bullet time's look, to scoring, or to how strokes are judged.

## 7. Acceptance

1. A scripted night of kills climbs through the three steps of blood, and one of disarms through the three of mercy, at 844x390 and 667x375; each step is visibly different from the last in a still.
2. A night that reaches +10 and then turns ends below -10 looking white, with no blood left on his robe, and earns the white seal and only that.
3. The seal follows the number at dawn exactly (9 is black, 10 is red; -9 black, -10 white); a lost night gives none.
4. The robe's blood and whitening never draw outside his painted outline, in any pose, facing either way.
5. The counts read "fell" and "went home"; the ending names the way; the journey shows three seals a night in black, red and white.
6. A v5 save loads with its seals mapped as section 5 says, and nights stay unlocked.
7. Play is unchanged: the stored night hashes in the checks do not change, and the score for the same strokes is the same.
8. Frame time with eight fighters on the roof is no worse than before (the robe's change is prepared ahead, not painted pixel by pixel each frame; say how).
9. The first lesson shows no change in him and keeps no balance.
10. From the real game: `frames-v10/steps.png` (seven panels, the three steps each way and 0) and `frames-v10/turn.gif` (a night that goes red and then turns white, to dawn and its seal).
11. `npm run check ronin` and `npm run smoke` pass.

## 8. Amended by the designer during the build (2026-12-01)

Their answers to the open questions: "a neck cut or a slashed in half is more bloodthirsty than needed, and a parry is also merciful but less so than a disarm"; "the number can grow depending on the night"; "his look shows the number he is on now"; names, borrowing from Musashi: "the way of darkness, the way of void, the way of light".

- **What moves the number** (in `TUNING`): a man killed by a neck cut or cut clean through, +2; killed by a lesser cut, +1; a man disarmed, -2; a parry, -1. This replaces section 1's +1 and -1.
- **The seal's number is per night** (in `NIGHTS`): 10, 12, 15 and 20 for nights 1 to 4. This replaces the fixed 10 in section 4 and acceptance 3.
- **The look's three steps** are about 0.3, 0.6 and 1.0 of the night's number, so the full look arrives with the seal. The number is not clamped at the seal.
- **The ways at dawn** are "the way of darkness" (red), "the way of void" (the middle), "the way of light" (white).

Left for the next step (`story.md`, "Tiers and powers"): further looks at two and three times the number, unlocked by seals held; and an unholy or holy ability at each tier.

