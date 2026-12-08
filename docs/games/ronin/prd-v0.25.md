# Ronin v0.25: one throw, a key, and blades and armour you can see

Status: locked 2026-12-08. From the designer's desktop session on `ronin-v43`/`v44`:

> "kunai throwers on the first night keep throwing if they hit, they should only get one even if they hit they should then run away otherwise it snowballs and gets overwhelming"
> "also on computer there should be a way to trigger bullet time like with spacebar or something"
> "Also in bullet time we should be able to see where the blades are to not hit them, and i just got in a situation where i couldnt disarm kunai throwers because they had thrown"

What is true today: a thrower whose kunai is cut from the air goes home (v0.14.1); one whose kunai lands or misses stays, walks in again with a new kunai and throws again, so men pile up. While his hand is empty he cannot be disarmed, only cut. Bullet time starts with a tap when the shuriken is full; there is no key. In bullet time a line that meets steel is stopped by it, and the steel is no easier to see than in the fight.

1. **A thrower throws once.** Whatever becomes of his kunai (it lands, it misses, it is cut from the air), he then leaves the way he came, as a parried thrower leaves today, on every night. A kunai cut from the air is worth what it is today (the parry, the thrower sent home as today); a thrower who leaves after a hit or a miss is worth nothing either way. He does not count as sent home (the count line, BLOODLESS and the light's ring read only what the player did). From the moment his throw is resolved he is leaving and is not a target, in the fight or in bullet time, exactly as a man going home is not: so nobody stands on the night who can be cut but not sent home. The first lesson's thrower is unchanged (he throws again there because the lesson asks the player to try again).
2. **Space starts bullet time on a keyboard,** when a tap would: the shuriken full, somebody to mark, not in the lesson's earlier steps. Pressed when it cannot start, nothing happens. Touch is unchanged; nothing on screen mentions the key.
3. **In bullet time, everything that would end it shows.** (The designer, later the same day: "we also need the armor to be visible in bullet time".) As `RULES.md` section 7 has it, a line that meets a blade, a club or a plate of a man in bullet time clangs and ends bullet time at once. For as long as bullet time lasts, every such edge carries a thin bright line along it: the steel of each man in it, and each plate of his armour that still stops a line (a cracked plate that stops nothing carries none). Steady, in a tone that reads on the moon, on the dark of night 3 and on the red of the deep levels, and not mistaken for his rim or for a mark. The rule is "what is lit is what ends it": a marked man's steel stays lit for as long as it would still end bullet time; a pole (a hand to mark, not steel) and a kunai in the fist (which stops nothing there) carry none.
4. **The numbers the nights ask for are left alone** in this step. Fewer men will stand at once; whether the levels (`NIGHTS.lv`) should come down with them is for the designer's next play to say. The builder reports, for nights 1 and 2 with nobody touched, the most men on screen before and after.

5. **A cut kunai's thrower never crosses into another night.** `kunaiOwners` is emptied when a night begins (`RULES.md` section 19: today an entry can survive a night that ends inside 0.2 s of the cut and count one "went home" on the next).

## Scope fence

No change to what any act is worth, to swordsmen or climbers, to the lesson, to the save. The butchery step (`prd-v0.24.md`) is separate and lands first.

## Acceptance (real touches and key presses through the input path, literals)

- Night 1 and night 2, a thrower left alone: he throws once; after his kunai lands (a heart lost) he leaves and does not throw again; after a miss the same. A thrower whose kunai is cut leaves as today, with today's call-out and number.
- A thrower who has thrown cannot be cut or disarmed by a stroke across him, and is not offered as a mark in bullet time; nothing is awarded for him.
- Night 1 with nobody touched for the whole night: the most men standing at once is no more than a wave's worth (state the number, before and after).
- Space with the shuriken full starts bullet time exactly as a tap does (same state a frame later); with it not full, in the lesson before its bullet-time step, at dawn, and paused: nothing. Holding the key does not retrigger.
- In bullet time every blade, club and uncracked plate of a man in it carries the line, at 844x390 and 667x375, on nights 2, 3 (in the dark) and 4 (with an armoured man on screen); a line drawn across a lit edge ends bullet time as today, and one drawn across anything unlit never does; men going home carry none. A still of each night's bullet time, `docs/games/ronin/frames-v25/blades.jpg`.
- The frame's cost in bullet time is stated (draws added); `darkcost` passes.
- `RULES.md` sections 3, 5, 7, 15, 18 and 19 are changed to the new truth by the builder, in the same build.
- `parry`, `parry-home`, `parry-held`, `parry-through`, `bullet`, `kills`, `balance`, `lesson`, `lesson-2b`, `night`, `verify-balance`, `verify-duel`, `powers`, `marks` pass (changed to the new truth where they pinned a second throw, and named); the replay hashes move only where a thrower once threw twice, and the report says so; `npm run smoke` exits 0 (the landing runs the whole suite).
