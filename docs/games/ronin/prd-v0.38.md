# Ronin v0.38: a second button: stasis for mercy, corrosion for blood

Status: locked 2026-12-16; to be built once v0.37 has landed (it remakes the shuriken's corner). Worked through with the designer:

- "Wind power : stasis, or pacification, the current wave stops, giving you the chance to bullet time disarm two waves this is more like the fruit ninja ice + combo that you need for the best score"; "Blood power : corrosion, throw acid around melting armor ? Gives you a chance to chop armored enemies without being blocked".
- Offered as rings on the shuriken that change the next bullet time, the designer: "I'm thinking that next to the shuriken we have a merciful or blood lusty icon that can do these things, they don't have to be at the same time as bullet time they are separate but stacking them can be a powerful synergy".
- Offered as one icon that follows the side, appearing at the first level, filling only from its own side's acts, each power worth using alone: "Agreed except corrosion melts armors not blades so they still fight".

What is true today (`RULES.md`, the powers): WIND and SWORD, the first level on each side, give nothing. LIGHT gives the circles, BLOOD gives the lost hearts back once, VOID and FIRE change what a stroke does. The only button is the shuriken (bullet time).

## What the player gets

1. **A second button beside the shuriken.** It is not there at EARTH. The first time on a night the number reaches WIND or SWORD it appears, as that side's icon: **the merciful icon** (pale) for WIND, **the bloodlusty icon** (red) for SWORD. **Once a path is taken it is kept to dawn** (the designer, 2026-12-16: "once you take a path you can't lose and reset it even if you drop below because otherwise the limit between two levels is too infuriating"): the icon stays and keeps its filling whatever the number does after, below the level or across zero; nothing ever empties it but using it. If the other side's first level is also reached that night, that side's power is his too, with its own filling, kept the same way; from then the button shows the side the number is on now, and each filling waits untouched while the other shows. Its target is the shuriken's size (at least 64 x 64 screen px), beside it, inside the safe area, with nothing judged under it. On night 1 there is only the merciful one.
2. **It fills only from its own side's acts** (first numbers, in `TUNING.power2`): the merciful one by a man sent home by a disarm (1/6 each, in bullet time too); the bloodlusty one by a beheading (1/5) or a butchery (1/3), in bullet time too. Nothing else fills it and nothing drains it; each side's acts fill that side's filling whichever icon is showing, once that side's path is taken. The shuriken fills as today.
3. **Full, a tap on it uses it.** A tap on it when it is not full, and a tap anywhere else, does nothing.
4. **Mercy: stasis** (`power2.stasis.secs`, first value 4 s). Every man on screen at that moment stops where he is, in whatever he was doing; a kunai in the air hangs. They can be struck as always (a hand sends a man home, a body is cut). **The next wave is called at once** and comes in while they stand still; the men who arrive are not stopped. When it ends each stopped man goes on from where he was, and no blow lands for the breath after (`bt.grace`'s rule). Its look: stillness, pale: a pale ring goes out from him, the stopped men carry a pale rim, the leaves and dust hang.
5. **Blood: corrosion** (`power2.corrode.secs`, first value 5 s). **Armour melts; blades do not** (the designer). Every plate and helm on every man on screen, and on every man who arrives while it lasts, runs off him and is gone for good: he can be cut, beheaded and butchered like an unarmoured man, and a stroke on where a plate was does not bounce. His sword, club or pole is untouched: it still blocks, he still fights. Its look: dark red, wet: a red ring goes out from him, the plates sag and drip away.
6. **Stacking with bullet time is the point.** Bullet time started during stasis has both waves in it (the stopped men and the newcomers). Bullet time started during corrosion finds the armoured men bare. While bullet time is open the stasis's clock waits.
7. **Shown, not told:** the first time on a save the icon fills, it pulses and its line reads TAP; after that it only pulses. The moment a power is used has its own short sound and a small hit-stop.
8. **BLOOD's hearts come from a heart.** The designer, 2026-12-16: "If we're going to do blood thirsty heart recovery I think we should consider having the character eat an enemy heart ... when you hit blood you just get an animation where he grabs a butchered guys heart and eats it and it refills the hearts obviously not that you need to do it by hand leaving yourself open". So the power is today's (the first time BLOOD is reached on a night, every lost heart comes back, once) and only its moment changes: from the man whose fall brought him to BLOOD a small red heart (drawn in code: a dark red glow with a bright core, beating twice) lifts and flies to his hand; he takes it to his mouth (the painted pose `ronin-eat`, Art Pack 58; if it is missing, his standing pose with the glow going to his head) and the hearts fill as it goes out, with a red edge to the screen and a low beat. It takes about `power.eat` (first value 0.9 s), the world slowed to a crawl for it and **nothing can hurt him while it plays**; it is never a thing the player does by hand. With no heart lost, it plays the same and the three hearts swell. In place of today's sparks.
8b. **Everything else stays:** LIGHT's circles, FIRE and VOID. At FIRE the bloodlusty icon is there; at VOID the merciful one.
8c. **In the duel the shuriken is the button too** (moved here from `prd-v0.39.md`): slowed time from the full shuriken starts only by a tap on the shuriken's button, as in the nights since v0.37; a tap elsewhere does nothing; its line reads TAP. There is still no second button in the duel.
9. **A key for desktops:** E does what a tap on the icon does (Space stays the shuriken).
10. **The export** gains, per night, how many times each power was used and how many men were in each.

## Out of bounds

The duel but for its shuriken button (8c). The save. The nights' men and waves. The levels' numbers. `engine.js`. No new art files but `ronin-eat` (Art Pack 58's one pose, converted as his other poses are); the two icons are drawn in code, in the shuriken's manner.

## Acceptance (real taps and strokes through the input path, literals)

1. At EARTH there is no second button. Reaching WIND shows the merciful icon; reaching SWORD the bloodlusty one. With WIND reached and the icon half full, the number taken back to EARTH and to -10: the merciful icon is still there, still half full. Then SWORD reached: the bloodlusty icon shows, empty; back across zero the merciful one shows, still half full. It stays to dawn. Night 1 never shows the bloodlusty one.
2. Six disarms fill the merciful one and nothing else moves it (cuts, parries, kunai cut in the air: 0); five beheadings, or three butcheries, fill the bloodlusty one and nothing else moves it (plain cuts, disarms: 0).
3. Not full, a tap on it does nothing. Full, a tap in the field does nothing; a tap on it uses it and empties it.
4. Stasis: every man on screen stays within 1 unit of where he was for 4 s; a blow in mid-swing does not land; a kunai in the air does not move; the next wave's first man is on screen within 1.5 s; arrivals move; stopped men can be disarmed and cut; when it ends nobody's blow lands within 0.5 s.
5. Bullet time started in stasis counts the stopped men and every newcomer who is touchable in it; the stasis's remaining time is the same when bullet time ends as when it began.
6. Corrosion: an armoured man and a heavy on screen lose every plate and helm and can be cut through the body and beheaded by one stroke each, with no bounce; a man arriving during it comes bare; a man arriving after it has his armour; a stroke on a corroded man's sword still bounces as today.
7. Both buttons and the hearts are whole and apart at 667x375, 844x390 and 874x402, each target at least 64 x 64 screen px, nothing judged under either.
8. With the second button never tapped, nights 1 to 6 play exactly as on the build before this one (the same recorded strokes, the same result).
9. Frame time with twelve men stopped, and with six men's armour melting, at 4x throttle within 1.5 ms of the same moment without the power.
10a. In the duel a tap in the field with the shuriken full starts nothing; a tap on the shuriken's button slows time and breaks his guard as today's tap does.
10. Reaching BLOOD with one heart left: the heart rises from the man who fell, he eats, three hearts show by the end of it; a blow timed to land during it does not; the fight goes on at once after; with the painted pose blocked it still plays. A still and a GIF of it.
11. `RULES.md` and `CODEMAP.md` updated; a check `power2.mjs`; stills and a GIF of each power alone and stacked with bullet time in `docs/games/ronin/frames-v38/`; `npm run smoke` exits 0; `node tools/codemap.mjs ronin --check` passes.

## Open, taken the simplest way

- **BLOOD's hearts stay** beside corrosion, now by the eaten heart; whether that is too much for the red side is for play.
- **How long, how fast it fills:** first numbers above; the designer's to tune by play.
- **Whether two buttons in one corner are comfortable in a fight** is for play; the second could move to the other top corner by one number.
