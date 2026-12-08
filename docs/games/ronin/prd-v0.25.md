# Ronin v0.25: one throw, a key, and blades you can see

Status: locked 2026-12-08. From the designer's desktop session on `ronin-v43`/`v44`:

> "kunai throwers on the first night keep throwing if they hit, they should only get one even if they hit they should then run away otherwise it snowballs and gets overwhelming"
> "also on computer there should be a way to trigger bullet time like with spacebar or something"
> "Also in bullet time we should be able to see where the blades are to not hit them, and i just got in a situation where i couldnt disarm kunai throwers because they had thrown"

What is true today: a thrower whose kunai is cut from the air goes home (v0.14.1); one whose kunai lands or misses stays, walks in again with a new kunai and throws again, so men pile up. While his hand is empty he cannot be disarmed, only cut. Bullet time starts with a tap when the shuriken is full; there is no key. In bullet time a line that meets steel is stopped by it, and the steel is no easier to see than in the fight.

1. **A thrower throws once.** Whatever becomes of his kunai (it lands, it misses, it is cut from the air), he then leaves the way he came, as a parried thrower leaves today, on every night. A kunai cut from the air is worth what it is today (the parry, the thrower sent home as today); a thrower who leaves after a hit or a miss is worth nothing either way. From the moment his throw is resolved he is leaving and is not a target, in the fight or in bullet time, exactly as a man going home is not: so nobody stands on the night who can be cut but not sent home. The first lesson's thrower is unchanged (he throws again there because the lesson asks the player to try again).
2. **Space starts bullet time on a keyboard,** when a tap would: the shuriken full, somebody to mark, not in the lesson's earlier steps. Pressed when it cannot start, nothing happens. Touch is unchanged; nothing on screen mentions the key.
3. **In bullet time every blade shows.** For as long as bullet time lasts, the steel of every armed man still to be marked (the edges that would stop a line: sword, pole, kunai in the fist) carries a thin bright line along it, steady, in a tone that reads on the moon, on the dark of night 3 and on the red of the deep levels, and is not mistaken for his rim or for a mark. It goes when the man is marked or bullet time ends.
4. **The numbers the nights ask for are left alone** in this step. Fewer men will stand at once; whether the levels (`NIGHTS.lv`) should come down with them is for the designer's next play to say. The builder reports, for nights 1 and 2 with nobody touched, the most men on screen before and after.

## Scope fence

No change to what any act is worth, to swordsmen or climbers, to the lesson, to the save. The butchery step (`prd-v0.24.md`) is separate and lands first.

## Acceptance (real touches and key presses through the input path, literals)

- Night 1 and night 2, a thrower left alone: he throws once; after his kunai lands (a heart lost) he leaves and does not throw again; after a miss the same. A thrower whose kunai is cut leaves as today, with today's call-out and number.
- A thrower who has thrown cannot be cut or disarmed by a stroke across him, and is not offered as a mark in bullet time; nothing is awarded for him.
- Night 1 with nobody touched for the whole night: the most men standing at once is no more than a wave's worth (state the number, before and after).
- Space with the shuriken full starts bullet time exactly as a tap does (same state a frame later); with it not full, in the lesson before its bullet-time step, at dawn, and paused: nothing. Holding the key does not retrigger.
- In bullet time each unmarked armed man's steel carries the line, at 844x390 and 667x375, on nights 2, 3 (in the dark) and 4; a line drawn across the bright steel is stopped as today; marked men and men going home carry none. A still of each night's bullet time, `docs/games/ronin/frames-v25/blades.jpg`.
- The frame's cost in bullet time is stated (draws added); `darkcost` passes.
- `parry`, `parry-home`, `parry-held`, `parry-through`, `bullet`, `kills`, `balance`, `lesson`, `lesson-2b`, `night`, `verify-balance`, `verify-duel`, `powers`, `marks` pass (changed to the new truth where they pinned a second throw, and named); the replay hashes move only where a thrower once threw twice, and the report says so; `npm run smoke` exits 0 (the landing runs the whole suite).
