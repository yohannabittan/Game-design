# PRD v0.10: Ronin, the balance (fire, earth and void)

| | |
| --- | --- |
| Slug | `ronin` |
| Version | 0.10 |
| Date | 2026-12-01 (rewritten the same day from the designer's answers; this text replaces the first draft and its section 8) |
| Status | locked |

**Why.** The designer, after their first play of the journey: "what's missing right now is narrative: why should I care, who am I, why should I play, why should I get points." Out of that talk came the story (`story.md`) and this, the first piece of it that can be felt in every night already in the game. In their words:

- "There are two paths... the path of blood and vengeance, and the path of mercy. Rather than being like one then the other, maybe they are opposed."
- "You can start going red and then reverse and go white in a single night, because it's like bloody acts are a +1 and holy acts are a -1. 0 is the black ronin."
- "A neck cut or a slashed in half is more bloodthirsty than needed. And a parry is also merciful, but less so than a disarm." "The number can grow depending on the night." "His look shows the number he is on now."
- "I like fire, earth and void." (The three ways: fire is red, earth is the middle, void is white and the highest.)
- "Depending on how negative or positive you end, there are levels to the character also. Like: white + glowing + halo; white + glowing; white; black; red; red + blood; red + blood + fire."
- "When you unlock more seals you can get more looks."
- "I like the glowing red eyes and a red trail to the sword. I like flavouring the juice."

Everything in v0.2 to v0.9 holds unless this changes it. **How a stroke is judged and scored does not change.**

## 1. The balance

- One number a night, starting at 0, never shown as a number or a gauge.
- **What moves it** (a table in `TUNING`): a man disarmed, +2; a parry, +1, **once for each man** (the designer: "parry can be a positive, but it ends that person": parrying the same man again adds nothing); a man killed by a lesser cut (the game's graze), -1; killed by a neck cut or cut clean in half (the game's neck and clean), -2.
- **The deeper fire needs excess** (the designer: "neck cuts, head cuts, half cuts are needed for the deepest fire"): lesser cuts alone take the number no lower than the night's first number (the sword seal); only neck cuts and men cut clean in half carry it on down to blood and fire. **Up is toward void, down is toward fire** (the designer's last word on the signs, with the names of the seals; their first sketch of the rule had them the other way). Bullet time counts each man by the same table when it resolves. Nothing else moves it.
- The first lesson keeps no balance and he looks as he does today.

## 2. Seven levels, for the dawn's brushed character

The designer: "depending on how negative or positive you end, there are levels to the character also", meaning the brushed character at dawn ("I meant the brushed character"), and: "we should make the red character more fiery and bloody both."

| Level | Seal | The way | The brushed character at dawn |
| --- | --- | --- | --- |
| +3 | **void** | void | white + glowing + halo |
| +2 | **light** | void | white + glowing |
| +1 | **wind** | void | white |
| 0 | **earth** (the ronin, the base) | earth | black, as today |
| -1 | **sword** | fire | red |
| -2 | **blood** | fire | red + blood |
| -3 | **fire** | fire | red + blood + fire |

The seals' names are the designer's: "Ronin, base, earth. +1 wind, +2 light, +3 void. -1 sword, -2 blood, -3 fire."

- **Each night has three numbers** (in `NIGHTS`), one for each level: first guesses 10, 25, 45 on night 1; 12, 30, 55 on night 2; 15, 35, 65 on night 3; 20, 45, 80 on night 4. The level is where the number stands at dawn against them, on either side of 0.

## 3. Him: his look follows the number, both ways, as it moves

As the designer described him: "the demon's robe gets bloodied and the sword saint goes more white. I like the glowing red eyes and a red trail to the sword." He has three steps each way, at the same three numbers as the levels above.

It is a picture of where the number stands now, not a record ("his look shows the number he is on now"): everything recedes as the number comes back toward 0, and a night can turn from one side to the other. Changes ease in over about half a second, and are already under way before the first number, so a glance tells which way the night is going.

- **Fire side:** his robe gets bloodied, dark red spatter inside his own outline, a little at the first step and heavy at the third; his eyes glow red, faint at first and burning by the third; a red trail to the sword and the blade's edge wet; his sash reddens; the moon warms to a blood moon at the third step. No horns, spikes or flame shapes.
- **Void side:** he goes more white, his robe paling from black through ash to white inside his own outline, with a soft pale rim at the third step; his sash white and still; the sword's trail a single pale brushed line; a thin pale ring round the moon, a second at the third step; a few pale motes.
- His hat and blade stay readable against the moon at every step. The robe's change never draws outside his painted outline, in any pose, facing either way, and is prepared ahead of time, not worked out per frame.

## 4. Unlocking the deeper levels

- **Level 1 either way is open from the start.**
- **Level 2 needs one seal of that way already held** (from any night); **level 3 needs three.** (In `TUNING`.) Until then the number may run past, but his look and the dawn's character stop at the deepest level held.
- This is the reason to walk a night again: the look you can reach grows with the seals you hold.

## 5. The juice takes the flavour

What already flies, flashes and sounds in a fight takes on the side he is on, in proportion to the level: the blade's trail and the spray from a cut (redder and heavier in fire, with sparks at +3; paler and lighter in void, where a disarm's flash is the bright thing), the ink of the call-outs, the tint of the chain numeral, and one small sound accent each way (synthesised, quiet). Nothing new appears on the screen; what is there changes character.

## 5b. What the screen says: no points, and each act shows its weight

The designer: "now I'm thinking that the multiplier chain and points need to be rethought. Maybe we just drop them for now, or we use them to show alignment. We should have something that shows what is a +1 or +2, you know."

- **The score, "best" and the chain numeral leave the screen,** in the fight, at dawn and on the journey. (Hide them; leave the scoring code running underneath so nothing about play or its stored hashes changes and it can come back.)
- **Each call-out carries its weight.** The brushed word for an act is in the ink of the side it moves toward (pale for void's side, red for fire's), with **one small brushed tick beside it for 1, two for 2**: DISARMED, two pale; PARRY, one pale; THE NECK and CLEAN, two red; a lesser cut that kills gets a small word of its own (CUT), one red. An act that moves nothing (a second parry on the same man; a lesser cut once the number is at the sword's floor) shows its word in grey with no tick.
- **Crossing a level names it.** Where the chain numeral was, top centre, the seal's name is brushed in its colour as the number crosses into that level, holds a beat and fades: WIND, LIGHT, VOID; SWORD, BLOOD, FIRE; EARTH on coming back to the middle. When the number crosses from one side of 0 to the other, the word that was last shown breaks with the shatter the chain had (the designer, 2026-11-30: "the multiplier shatter is sick").
- Nothing else is added: no gauge, no number for the balance.

## 6. Dawn

- **The seal:** where the number stands at dawn decides the night's level, and so its seal (section 2). One night, one seal. If he falls, none, as today.
- **The ending is the one that exists,** dressed by the ladder: the ghost, the character brushed in black as far as the score reaches, then the way's change:
  - earth: it stays black;
  - fire's side: the character turns red (sword); blood runs across it (blood, the change the samurai's way has today); flames lick its strokes and embers rise (fire);
  - void's side: the character turns white (wind); it glows (light, the change the sword saint's way has today); a halo rings it (void).
- He stands in the ending as the number left him.
- **The words name the way and the seal:** "the way of fire", "the way of earth", "the way of void", and under it the seal's own name. The counts read **"fell"** and **"went home"** in place of casualties and disarmed, here and under the score.
- **Points decide nothing** (the designer: "I think we can forget about points; if you make it to the end the character is fully painted, and how it's painted depends on the alignment"). A cleared night's character is brushed whole, every stroke; its level (section 2) is how it is painted. A lost night's character is brushed only as far as the night got (the share of the night he survived), as v0.5 has it, and takes no level. The score leaves the screen (section 5b).
- **The export's result line carries the balance** (`bal=`) and the level (`lv=`), so the numbers above can be tuned from real nights.

## 7. Seven seals, one a run, up to three a night; the save

The designer: "I also think it's better to have these 7 levels of seals. But maybe the 7 each have their own names." And: "One per run, up to 3 per level."

- **Seven seals,** one for each level of section 2, named by the designer: **wind, light, void** (+1, +2, +3); **earth** (0); **sword, blood, fire** (-1, -2, -3).
- **One a run:** a cleared night gives the one seal of the level it ends on, and no other.
- **Up to three a night:** each night has three places, one for each way: the fire side's, earth's, and the void side's. A deeper seal of the same way takes the place of a shallower one; a shallower one never replaces a deeper.
- The journey screen shows the three places a night as it shows three seals today, each seal in its colour and recognisably its own (sword, blood and fire are three different seals, as are wind, light and void).
- Bump the save version and `migrate`: a ronin's seal becomes earth; a sword saint's becomes wind; a samurai's without a sword saint's becomes sword. Unlocking the next night is unchanged (any clear).
- For section 4's unlocking, "a seal of that way held" means a night whose place for that way is filled.

## 7b. Night 2 is no longer "wind"

The designer: "if we have the way of the wind then we should not have a stage called wind." Wind is now a seal. Night 2 becomes **嵐, "storm"** (its rule, the gusts that bend a thrown kunai, is unchanged). 嵐 is 山 over 風, twelve strokes; author it as the others were and check it stroke by stroke against the same open stroke-order dataset used only as a reference (it is in it). As v0.6 ruled, a character that could not be checked does not ship: if so, keep 風 and say so. Marked, like the others, to be checked by a reader of Japanese before a release.

## 8. Scope fence

Not in v0.10: shuffled waves on a replay (the designer has not felt staleness; if added later, the rate of arrivals must not change); abilities at the levels (`story.md`, "Tiers and powers": the next step, to be tried in the hand first), the last stages (painting with the shogun; fighting himself), the opening night with the brush, the story's lines, the road in place of the rooftops, any new painting, any change to bullet time's look, to scoring, or to how strokes are judged.

## 9. Acceptance

1. With every level open, a scripted night of clean kills takes him through the three steps of the fire side, and one of disarms through the three of the void side, at 844x390 and 667x375; each step is plainly different from the last in a still, and each has what section 3 names.
2. A night that reaches blood (-2) and then turns ends on the void side looking white, with no red or blood left on him, and earns that level's seal and no other.
3. The level follows the number against the night's three numbers exactly, on each of the four nights (one below a number is the level beneath); a lost night gives no seal.
4. On a fresh save a night cannot show or earn beyond level 1; with one seal of a way held, level 2 of that way opens; with three, level 3.
5. The robe's change never draws outside his painted outline, in any pose, facing either way.
6. The dawn's brushed character shows the seven levels of section 2 (seven stills, one per level): red; red + blood; red + blood + fire; black; white; white + glowing; white + glowing + halo.
7. The counts read "fell" and "went home"; the ending names the way and the seal; the journey shows each night's three places for seals, each seal recognisably its own; the export line carries `bal=` and `lv=`.
8. A v5 save loads with its seals mapped as section 7 says, and nights stay unlocked.
9. Play is unchanged: the stored night hashes in the checks do not change, and the score for the same strokes is the same.
9b. Parrying one man three times moves the number once. A night of grazes alone ends no deeper than the sword seal; the same night with neck cuts or clean halvings reaches blood and fire.
9c. A cleared night's character is brushed whole whatever the score; a lost night's as far as the night got.
9e. No score, best or chain numeral is drawn anywhere. Each act's call-out is in its side's ink with the right number of ticks; an act that moves nothing is grey with none; crossing each level brushes its name top centre; crossing through 0 shatters it.
9d. Night 2 ends on 嵐 (or, unchecked, 風) and is called "storm" on the journey and at dawn.
10. Frame time with eight fighters on the roof is no worse than before (say how the robe's change is prepared, and what runs per frame).
11. The first lesson shows no change in him and keeps no balance.
12. From the real game: `frames-v10/steps.png` (him, seven panels: three steps each way and 0), `frames-v10/dawn.png` (the dawn's character at the seven levels) and `frames-v10/turn.gif` (a night that goes red and then turns white, to dawn and its seal).
13. `npm run check ronin` and `npm run smoke` pass.
