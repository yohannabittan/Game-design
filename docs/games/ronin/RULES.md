# Ronin: the rules as built

What the game **is today**, build `ronin-v58`, the smith's first step, v0.29, and the first student's duel, v0.30 (save version 13): four nights on the road from his hermitage, the brush night, the seven seals, powers and wild looks, two secret marks, six memories with three tellings each, the tied scroll's line saying where a memory waits, the smith, whose swords are earned by seals and worn in the fight, and one student, the halberdier at the road down, fought alone (section 13b). The code is the authority: where a PRD, the changelog or `story.md` says something else, this file says what the code does, and section 19 lists the difference. A new PRD step is a change request against this file (`docs/process.md`, "Guard rails from the 2026-11-14 review").

Numbers are named by their `TUNING` path (`T.` in the code, all in `games/ronin/src/game.js`) with the value in brackets. Functions and tables are named in backticks, never located by line; find them with `node tools/codemap.mjs ronin --where <name>`. Distances are stage units: the stage is 874 x 402 (`stage`), the ground line is at y 326, he stands at x 437, and a grown swordsman is about 145 units tall. Read from the code on 2026-12-08 by a reader who ran nothing; a rule marked "not verified" was read but not seen working.

## 1. The game in a few lines

- A side-view, landscape, one-thumb sword game. He stands still in the middle of the screen; men come from both sides. The thumb's path *is* the cut: wherever the finger draws, he cuts, at any distance (his blade on screen follows the finger, but the judging uses the finger's path, not the blade's reach).
- A night lasts 60 s of incense (`run.secs` 60, every night's `secs`). It is won when the incense has burnt out **and** the roof is clear (nobody standing, no kunai in the air); it is lost when his 3 hearts are gone. Men still standing when the incense dies keep fighting; nobody new comes.
- Every act on a man moves one hidden number for the night: sending men home pushes it up toward VOID, cutting them down pushes it down toward FIRE. At dawn the level the number stands at gives that night's seal, one of seven.
- Seals open new tellings of the six memories. The levels, their powers and the wild looks are open on any night (v0.27).
- A session: title, the road, a stop (maybe a painting, a memory), a night, its dawn, then AGAIN or JOURNEY back to the road.

## 2. A session, start to end

1. **Title** (`menu`): his hermitage, a scroll per night on a cord (section 16). "tap to begin" shows once the paintings have loaded or given up (`paint.wait` 4 s) and `over.menuGrace` (0.12 s) has passed. A tap anywhere except the two buttons (Sound, Flashes) opens the road.
2. **The road** (`journey`): tap an open stop; he walks there; the first time at the forest, pass or road down, a painting of his walk out is shown, then A MEMORY RETURNS; then the night. Night 1's first time (no `lessonDone`) begins with the lesson instead (section 16).
3. **The night** (`play`): if entered from the road, AGAIN or the lesson's end (`story: true`) and its line has never been shown, the night's line first (section 11). Then waves until the incense is out and the roof clear, or until he falls.
4. **Dawn** (section 12): the character, the seal, lines. Its two buttons, JOURNEY (bottom left) and AGAIN (bottom right), wake when everything has shown. AGAIN replays the same night; JOURNEY goes to the road.
5. **Pause** (top right, `pauseRows`): RESUME, AGAIN, JOURNEY. Leaving by pause writes nothing: no result, seal, best or ledger line.

## 3. Controls

All input is pointer events: a finger on a phone, or the mouse (press, drag, release) on a computer, and one key: **Space** (below). Only one finger at a time: a second finger while the first is down does nothing.

| Input | Exactly | Does |
| --- | --- | --- |
| **Touch** | the finger goes down (`strokeDown`) | starts a stroke: a new stroke number. If he is exposed at that moment (section 4.6), this whole stroke is ignored (a "nope" sound) |
| **Tap** | lifted having moved under `tap.px` (14 screen px) from where it began, within `tap.secs` (0.4 s), having hit nothing | starts bullet time if the shuriken is full (section 7); otherwise nothing. Until a touch has moved 14 px, nothing is cut or drawn; once it has, the path so far is judged at once |
| **Stroke** | from touch to lift. The path is judged in pieces of at most `cut.step` (12) units, in the order the finger crosses things (`strokeMove`, `strokePiece`) | cuts, disarms, parries, bounces (section 4). It ends at the lift (`strokeUp`), or at the first steel or plate it meets (it is then dead until the finger lifts) |
| **Held finger** | down and still | nothing new is cut. A graze waiting on the hand (section 4.3) settles after `hand.wait` (0.1 s) of stillness. A thrower whose kunai this stroke cut is sent home `parryHome` (0.2 s) after the cut even if the finger stays down |
| **Space** (a keyboard, v0.25) | the key goes down (the play scene's key handler) | starts bullet time exactly as a tap does (`tryTrigger`), when a tap would: the shuriken full, somebody to mark, not paused, not at dawn, not while a touch is down, not in the lesson before its bullet-time step. Otherwise nothing. Held down, it does not start it again until it is released. **In bullet time it does what a tap does there (v0.25.1):** it sheathes now (`execute`) once something is marked, and with nothing marked does nothing. Nothing on screen mentions it |
| **Pause tap** (v0.17.1) | down on the II button top right and lifted anywhere within `tap.px` of where it came down, within `tap.secs`, having cut nothing (the tap rule; a second thumb's tap counts too). A thumb that lands on the button's edge and lifts a few px outside it still pauses | pauses (section 16); never a cut, never bullet time, never the sheathe. A touch that begins on the button is never the bullet-time tap, whatever happens: if it moves `tap.px` (14 px) it is a stroke like any other and cuts what it crosses; held past 0.4 s and lifted there it does nothing (`strokeUp(notTap)`) |
| **Cancelled touch** | the phone sends pointercancel (iPhone Safari mid-stroke) | kept for `tap.hold` (0.3 s), then closed with no tap, no miss and no end to bullet time (`closeHeld`); a new touch closes it at once |

"One stroke" means one touch, for everything judged: a man can be killed, disarmed or parried once per stroke; a falling body can be cut once per touch, or once per *leg* of a touch that turns sharply back on itself (`turnStep`, `S.cutId`; section 4.4), and the turn counts for a falling body only (a leg that has met a living man cuts no falling body, `S.legHit`); a kunai in the air is cut as many as the stroke crosses.

A stroke longer than 45 units that hits nothing (a **whiff**) costs `focus.whiff` (0.1) of the shuriken, unless it is already full.

## 4. How a stroke is judged against a man

`strokeTest` runs each piece against every kunai in the air, then every man, then every falling body (`butcherTest`). Against one man (`firstTouch`), whatever the piece meets first along its length wins; at the same point, plate before steel before hand before body.

A man cannot be touched while he is dead, gone, already sent home, leaving after his one throw (5.3), or hidden (`hid`): a climber whose head is still under the roof's edge (`cut.climbShow` 6), or on night 1 a man still behind the cliff on the ledge above the house.

### 4.1 What each part is

| Part | Where (painted men, the normal case) | Meets the stroke when |
| --- | --- | --- |
| Body | inside his painted silhouette | a piece enters it; or passes within `cut.paint` (14) outside it (a **graze**, the "halo"), except while an armoured man still wears plates (then no graze) |
| Hand | a disc of `hand.r` (16) at his weapon fist; for a thrower, the grip of the kunai in his fist; a halberd's whole pole also counts as his hand | the piece enters the disc (or comes within the pole's capsule) |
| Steel | his blade from guard to tip (`cut.steel` 6 outside it); for a thrower, the kunai in his fist (`cut.kunaiHit` 5, widened to `cut.kunaiParry` 10 once he is in his swing) | the piece comes that close. Steel only counts while he is walking in, winding up, or striking before his blow lands (`steelEdges`); never while he climbs, is on the higher roof or leaping down, or after the blow |
| Plate | the armoured samurai's helm, two shoulder pads, chest; the heavy's mask, pads, chest | the piece meets a plate where his painting is (`cut.plate` 2) |
| Head, neck, chest | points on his painting used only to name a kill (4.4) | |

The drawn fallback figures (when paintings fail) use capsules instead: body halo `cut.body` (25, scaled), core `cut.core` (8), limb `cut.limb` (21), and a limb cut always names CUT. Not described further.

### 4.2 What each meeting does

| He is met on | Result | Number | Points (x chain) | Focus |
| --- | --- | --- | --- | --- |
| Body (or a graze that settled) | he dies: **CUT** or **BEHEADED** (4.4); night 1: **MARKED** | CUT -1, BEHEADED -2, MARKED 0 | 25 / 40 / 25 | +1/6 |
| Hand | **DISARMED**: his weapon spins away (a blade sticks in the roof for `disarm.stay` 5 s; a club or halberd lies), he clutches his wrist `disarm.reel` (0.42 s), turns and runs off the way he came; untouchable; never comes back; counted "went home" | +2 | 60 | +1/6 |
| Halberd pole | the pole is cut in two; as DISARMED (`cutPole`) | +2 | 60 | +1/6 |
| Steel **in his swing** (`inSwing`: from `parryLead` (0.6) of his wind-up, a thrower's from `kunaiLead` (0.2), until his blow lands) | **PARRY**: a clang, he is knocked back (`move.knock` 270 units/s, up 200) and comes again after `move.knockRest` (0.7 s). The rest of that stroke ignores his steel and plates, so one stroke can parry him and go on to cut or disarm him | +1, only the first parry of each man, and never past the night's first number (`balMove`) | 10 | 0 |
| Steel **not** in his swing | **bounce**: the stroke stops dead; he is **exposed** (4.6) | 0 | 0, chain broken | 0 |
| A plate | **bounce**: that plate flies off and every other plate on him cracks and stops nothing from now on (`plateBounce`); he is exposed (`exposed.armor` 0.6 s, `exposed.heavy` 0.8 s) | 0 | 0, chain broken | 0 |
| A kunai in the air (within `cut.kunai` 13 of its 18-unit body) | **PARRY**: cut in two (`cutShot`). Its thrower is sent home (counted "went home", no DISARMED, no +2) when the stroke ends or `parryHome` (0.2 s) after the cut, unless that same stroke killed or disarmed him (`settleHalos`, `kunaiOwners`, emptied when a night begins) | +1 as above | 10 | +1/12 |

The ticks under a call-out show how far the act moved the number (one tick a step), white toward void, red toward fire, grey for nothing (`actInk`). Call-outs live `call.life` (0.5 s; DISARMED and BUTCHERED a quarter longer).

### 4.3 Grazes and the hand

A graze that is still heading for his hand (the hand disc lies ahead along the stroke within `hand.look` (72) units) waits: if the stroke reaches the hand, it is a disarm; if it turns away, meets anything else, the finger lifts, or the finger pauses `hand.wait` (0.1 s), the graze kills him (`handAhead`, `haloKill`, `settleHalos`). A graze never beats the hand.

### 4.4 Naming a kill: CUT, BEHEADED, BUTCHERED

- **BEHEADED** (`cutKind`): the straight line of the killing piece, extended both ways, passes within the head's radius of his head point (`kill.head` 9.5, scaled to his size; x0.7 for every man but the thrower), or within `kill.neck` (7) of his neck at least `kill.neckAng` (0.7 rad, about 40°) across his body's axis; **and** it passes more than `kill.chest` (10, scaled, at most x1.35) from his chest point. Otherwise **CUT**. So a stroke through the head that also crosses the chest is a CUT.
- **BUTCHERED** (`butcherTest`): after a killing stroke his body falls in pieces and can still be cut. Each further cut must be a **new cut**: a new touch, or (v0.24) a new leg of the same touch after a sharp turn. A turn is counted when the finger has come back `kill.turnSee` (10) from the farthest point of its leg, heading more than `kill.turn` (110 degrees) away from the leg's direction, after a leg at least `kill.turnGo` (24) long; it is judged on the path's shape, so 60 and 120 Hz input agree. A leg that is a curve (its ends nearer than `kill.turnStraight` (0.8) of its length, as each half of a loop is) ends without a turn (v0.24.1: a loop or spiral is not a scribble).
  - **A new touch** must cross a piece of him within `kill.window` (0.6 s) of the cut before.
  - **A later leg of the touch that cut him** (v0.24.1) must come back to **where he was cut**: its path passes within `kill.near` (26) of the point where the felling stroke met his body (`cp.at`); where his pieces have flown does not matter. It has `kill.windowSame` (1.5 s) from the cut before, and his pieces are kept (past their usual 1.5 s) while it may still cut them (`cutWindow`).
  - **A leg that has struck a living man** (killed, disarmed, parried, grazed or bounced off him) cuts no falling body from that moment (`S.legHit`; a living man met after a turn's farthest point belongs to the new leg). So a W through a crowd fells each man once.
  
  Each further cut holds the pieces still for `kill.hold` (0.14 s, the window's clock waits meanwhile) and throws them apart. The third cut (the kill plus two) is BUTCHERED: his CUT or BEHEADED call-out is replaced, the number moves to -3 in all for him, the points become a butchered man's (60) less what the first call-out paid, x chain. The second cut moves nothing and pays nothing; it shows gore, and his call-out shows two ticks and an empty third place while he can still be cut (`kill.callHold` 0.2 keeps it inked), going back to its own ticks when the window ends. So a finger that stays down and scribbles back and forth across him three times butchers him, at any speed down to a slow mouse; a straight stroke, a curve, a loop, or a stroke with one turn never does. Pause ends a touch as a lift does (`closeHeld`), so a scribble paused after two cuts is not finished by moving on after it. No butchery on night 1 (the brush puts men down whole) and none of a man killed in bullet time (bullet time has its own rule, section 7). The pieces vanish 1.5 s after the kill, unless a scribble may still cut them. A slow scribble's second and third cuts often land where he was after his pieces have fallen out of sight (section 19).
- **MARKED** (night 1 only): any kill. Never BEHEADED or BUTCHERED; no blood, no impact frame; moves the number by 0 (`balance.acts.mark` 0).

### 4.5 The chain and the score

Each act that pays (cut, behead, butcher's top-up, mark, disarm, parry) adds 1 to the chain; points are multiplied by `1 + score.chainStep (0.1) x chain`, the chain counted up to `score.chainCap` (20), so at most x3 (`mult`). The chain breaks when he is hurt or exposed; a whiff does not break it. With the shuriken full, every further kill or disarm adds `score.full` (5). **The score is never shown** anywhere in the game (`drawHUD`: "no score and no best on the screen"). It is kept as the night's best (`nights.<id>.best`) and written in the ledger line. It no longer decides the dawn's character.

### 4.6 Exposed

After a bounce he is exposed for `exposed.<weapon>` seconds: kunai 0.3, katana 0.5, halberd 0.7, nodachi 0.7, club 0.7 (plates: armour 0.6, heavy 0.8). His sword is flung wide; **any stroke begun while exposed is ignored**. The man he bounced off steps in (`stepIn`): if within his reach he strikes at once with no wind-up left; further off he lunges in at `move.rush` (430 units/s) and strikes on arrival if the exposure lasts; a thrower instead winds up in full where he stands if he can be seen. Bullet time clears exposure.

## 5. The men

### 5.1 The six kinds

`fighters`, `attacks`. Range is where he stops and begins his blow, measured from the ronin; a blow lands if he is within range + `move.reach` (14) when it hits. Sizes vary by `fighters.vary` (3%), speeds by up to `fighters.jitter` (+30).

| Kind | Nights | Weapon | Walk (units/s) | Range (about) | Wind-up (tell) | Strike, lands at | Exposes you |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `throw` ninja, the thrower | 1 to 4 | kunai, thrown | 112 | 295 (`attacks.throw` 250 x 1.18) | 0.7 s | 0.2 s, throws at 0.09 s | 0.3 s |
| `slash` swordsman | 3, 4 | katana | 112 | 78 | 0.65 s | 0.22 s, lands at 0.09 s | 0.5 s |
| `spear` halberdier | 4 | halberd (blade, and a pole that counts as his hand) | 100 | 195; reaches over the front rank | 0.85 s | 0.3 s, at 0.12 s | 0.7 s |
| `armor` armoured samurai | 4 | katana; helm, 2 pads, chest plate | 92 | 78 | 0.65 s | 0.22 s, at 0.09 s | 0.5 s (a plate: 0.6 s) |
| `heavy` | 4 | nodachi; mask, 2 pads, chest plate | 78 | 143 | 0.95 s | 0.28 s, at 0.13 s | 0.7 s (a plate: 0.8 s) |
| `brute` | 4 | club | 70 | 93 | 0.85 s | 0.26 s, at 0.13 s | 0.7 s |

Swordsmen in a queue stop behind the man in front (about 26 units x size apart); the halberdier does not. Walkers hop now and then while closing in (throwers never hop).

### 5.2 Arriving (`spawn`, `ARRIVE`)

- **walk**: from 40 units beyond the screen's edge along the roof (or the place's ground: the forest's path, the pass, the road).
- **climb**: up over the front edge, `move.climb` (1.05 s); **climbers keep apart (v0.17.1, `spawnApart`):** a man about to begin a climb within `move.apart` (60) units of where another began his less than `move.apartGap` (1.2 s) ago takes the next free spot outward (steps of 60, kept inside the view), or waits out the time, whichever keeps him nearer his own spot (waiting if the shift is more than `move.apartPace` (60) units per second of wait); nothing random, and the count of men by side on nights 2, 3 and 4 is unchanged (`roaddown.mjs`); seen from the first frame on the forest, the pass and the road (up its dry-stone retaining wall), but untouchable until his head clears the edge (`hid`), and his steel never counts while climbing.
- **drop**: walks along the higher roof (or out along a bough or ledge in the forest and pass, or the pine's bough over the rock and the guard post's eave on the road, `placeArrive`, `place.*.perch`; down from the rock or the ledge above the house at the hermitage, `hermArrive`), crouches 0.6 s, leaps down. On the higher roof and in the leap his steel does not count; whether a stroke can kill him up there is not verified (nothing in `firstTouch` forbids it). **On a painted place (forest, pass, road; v0.17.1) only a thrower comes from above,** and up there he waits in his low lunge (the `run-1` painting, soles on the perch, `perched`), not his wind-up, which stands about 131 units tall with its raised kunai and would put his head off the top of an 844x390 screen; he is whole on screen from his first frame to his landing at 844x390 and 667x375, and a stroke cuts him only where he is drawn (`roaddown.mjs`). The other five are 143 to 293 units tall up there in any pose they have (the wind-ups raise the weapon), so on a painted place their drop or beam becomes a **climb** up over the front edge on the side the drop would have put him. The rooftop (the fallback) keeps every kind standing on its higher roof, as before; there a crouching swordsman, armoured samurai or heavy raises his blade above the top of the screen (not changed). The road's perches (v0.17.1) are where the painting's top edge is, measured from its layers: the bough at (264, 124), the eave at (762, 125), both at their lowest flat stretch (Art Pack 42's handoff gave them about 25 units too high).
- **beam**: runs the beam across the back at 215 units/s, crouches 0.34 s, leaps over to the far side; at the hermitage a beam arrival becomes a drop; in the forest, on the pass and on the road a thrower runs out along the far side's bough, ledge or eave and drops from there (any other kind climbs, as above). Every arrival winds up where the rooftop's does, within 3 units (`places.mjs`, `roaddown.mjs`).

### 5.3 The attack, and after it

Tell (wind-up, the glint) for `wind`, then strike; at the strike's `hit` moment the blow lands if he is in reach and the ronin is not invulnerable. Then he steps back (`toRecover`) for `move.recover` (0.5 s, +up to 0.15) and walks in again for another full tell. If the blow landed he springs back `hit.back` (90 units) first. A man who is not killed or sent home attacks for ever.

**Throwers** (`updFighter`, `throwKunai`, `leave`): he winds up only when at least `cut.view` (24) inside the screen's edge. At the hit moment the kunai leaves his fist at `move.kunai` (330 units/s) toward the ronin's chest; it wounds if it reaches him (`updShots`). He steps back and rests (`move.throwRest`, 1.1 s, +up to 0.5) and does not walk in again while it flies. **Every thrower throws once (v0.25).** While it flies his hand is empty: he cannot be disarmed, only cut. When it is resolved:
- **it lands or misses** (it reaches him, or flies off the far side): he turns and runs off the way he came at `disarm.speed` (330 units/s), without the disarmed man's reel; from that frame (`resolved`, in `updShots`: the hurt's hit-stop included, v0.25.1; before, he could still be cut for about six frames) he is untouchable, in the fight and in bullet time (he leaves it; the bullet-time count "of N" drops by one), worth nothing, moves nothing, and is **not** counted as "went home";
- **it is cut from the air**: he is sent home as in 4.2 (PARRY, +1, counted "went home").

A thrower parried in his wind-up (his kunai in his fist) is knocked back and comes again; he has not thrown, so he is not leaving. The first lesson's thrower is the exception: he throws again there (section 16).

### 5.4 How waves are made (`makeWaves`, `NIGHTS`, `OPENING`, `POOL`)

Waves are built once when the night starts, from the night's fixed seed, so **every play of a night brings the same men in the same order** (seeds: night 1 101, night 2 202, night 3 303, night 4 `run.seed` 11). The first wave comes at `run.firstWave` (0.7 s). Wave i waits `max(waves.gapMin 2.6, waves.gap 4.4 - 0.12 i)` + up to 0.4 s before the next. The first five waves (nine on night 4) are the night's hand-written `opening`; after that each wave is n men picked from the pool, the side chosen at random and flipped with 60% odds per man, 0.15 to 0.55 s apart, arriving walk 40%, climb 22%, drop 20%, beam 18% (`ARRIVE`). Waves stop when the incense is out.

| Night | Pool after the opening | Men per wave (by wave, the last repeats) |
| --- | --- | --- |
| 1 | thrower | 1, 1, 2, 2, 3, 3, 3, 3, 4 |
| 2 | thrower | 1, 1, 2, 2, 3, 3, 3, 4, 4, 5 |
| 3 | thrower x3, swordsman x2 | 1, 1, 2, 2, 3, 3, 4, 4, 4, 5 |
| 4 | `POOL`: thrower x3, swordsman x2, halberdier, armoured; from wave 9 + heavy, brute, halberdier; from wave 11 + armoured, heavy, swordsman | 5 a wave before wave 10, then 6 (`waves.size`, `waves.sizeLate`) |

Since v0.25 every thrower leaves after his one throw, so they no longer pile up. Nights 1 and 2 played with nobody touched (measured on `ronin-v46` and this build, 844x390, hearts kept): the most men standing at once was 51 on night 1 and 62 on night 2 before (every man of the night, still standing at the end); now 6 and 9 (5 and 8 of them on screen), when two waves overlap. The levels (`NIGHTS[].lv`) are unchanged.

## 6. His hearts, being hit, the fall

- 3 hearts (`run.hearts`). A blow or kunai that reaches him takes one (`hurt`), breaks the chain, and makes him invulnerable for `run.inv` (1.0 s). No heart comes back except when the night first reaches BLOOD (section 9), and then all of them.
- He can be hurt in bullet time (the men move at a fifth speed). If his last heart goes in bullet time, what was marked is still replayed and scores, then the night ends (`lastHeartInBT`).
- The last heart loses the night (`finish`). **The fall** (`fallBegin`, `T.dawn.lost`): a hit-stop of 0.25 s, his katana (on night 1, the brush) spins from his grip and stands in the roof 80 units behind him, he reels and kneels at 0.95 s, the men lower their weapons and back away 110 units and fade (1.05 to 2.3 s), he falls at 1.85 s, the incense stick snaps at 2.0 s, the lanterns go out (on the road, the village's lit windows, one after another, 2.3 to 2.83 s), the view rises (2.85 to 3.75 s), and the brush lays only as many strokes of the character as the share of the night he survived (`strokesFor`), in grey. The left side says "the night took you" and the count line. No seal, no marks; the best score is still kept.
- **In flight (`ronin-v45`, described from `prd-v0.23.md`, not in this build):** on a lost night the line "the night took you" and the count line give way to that night's three-line death poem, each line fading in about 0.6 s, about 1.1 s apart; the buttons wait for the last line; a skip tap shows the whole poem.

## 7. Bullet time

- **Focus** (the shuriken, top left): +1/6 for each kill, disarm or cut pole outside bullet time (`gainFocus`, `focus.perKill`); +1/12 for a kunai cut from the air (`focus.kunai` 0.5 of that); -0.1 for a whiff. Full at 1 ("READY: tap" under it). Nothing in the lesson fills it.
- **Start** (`tryTrigger`, `startBT`): a tap (section 3) anywhere but the pause button, when full, with at least one man who can be touched. Every touchable man at that moment is *in it* (`e.peak`); men who arrive later are not.
- **Its time:** the world eases to `bt.speed` (0.2) over `bt.ramp` (0.35 s); then `bt.secs` (5 real seconds) to draw. The night's clock and new arrivals wait. A ring round the fingertip and a bar under the count show the time left.
- **Marking** (`markFighter`): one mark per man in it. A line across his body (or within `bt.paint` (9) of it) marks him cut; a touch on his hand or pole marks him disarmed, before or after a cut (a disarm is never undone). A line shorter than `bt.minStroke` (30) still marks what it crossed but is not kept for the replay; a short tap is read as "sheathe now" (below). How a cut mark is read (`markKind`): three separate lines (three touches) across him: BUTCHERED; else any one line through his head that missed his chest: BEHEADED; else CUT; night 1: MARKED. Kunai in the air can be cut too (`bt.kunai` +4 wider).
- **Steel ends it:** a line that meets a blade, club or plate of a man in it (`weaponCaps`, `bt.steel` 3) clangs and ends bullet time at once (`endStroke`). A thrower's kunai in his fist and a halberd's pole (a hand: a disarm mark) are not among those edges; a cracked plate stops nothing; a man already marked still carries his steel, and it still ends it.
- **What ends it is lit (v0.25,** `steelLit`, `bt.lit`): for as long as bullet time draws, every edge in `weaponCaps` and nothing else is lit at the size it ends bullet time (v0.25.1: `steelLit`, `bt.lit`). Each edge is its whole capsule, the one a line is tested against: a faint cold-cyan band (`bt.lit.col` #46f0ff, `fill` 0.13) with a thin bright rim (`edge` 1.2) on a dark one (`under` 3.2), so a blade is as wide as it clangs (about 6 units a side), a katana's or nodachi's hilt is its true disc (about 10) and a plate is its true rounded edge; a bright centre line (`w` 1.5) runs down each blade and club. The rim is the outline of the whole: no line shows inside a blade where two of its pieces meet, only where a wider piece (the hilt) rises out of it. A line that stops short of every lit pixel never ends bullet time, and a line through one always does. Drawn over the marks, so a chest mark never hides a chest plate; fades in with the slowing (`bt.ramp`). Four draws a frame however many men (one fill, three strokes); v0.25 drew five, v0.24 two per edge. **No chest mark over a whole plate:** a man whose chest plate still stops a line (`plateCaps` has `chest`) shows no red "cut here" ring on his chest in bullet time, his plate is lit instead; the ring returns when the plate is cracked, or once his chest has been marked.
- **Ending it early:** a tap, or Space, once something is marked sheathes now (`execute`); everyone in it marked disarmed ends it after `bt.allBeat` (0.3 s). **Nobody left in it (v0.25.1, `quietEnd`):** when the last man in it has left (a thrower whose kunai landed or missed, section 5.3) and nothing is marked, it ends at once, the shuriken as it was (no fizzle's loss); a kunai still in the air keeps its thrower in it, so it stays open (the kunai can be cut).
- **The replay** (`execute`, `releaseFall`): he runs the player's own lines at full speed (`bt.replay` 0.24 s a line, `bt.replayMany` 0.15 s when more than two), sheathes (the click at 1.18 s), then everything resolves together: the disarmed drop their weapons and go home, the cut fall. The k-th mark (by when the replay reaches it) pays `2 x points + 20 (k-1)` (`bt.step`) x chain and moves the number as its act. Everyone in it disarmed, at least `bt.allMin` (3) of them: +`bt.noBlood` (300) points. The focus empties. The most marks in one bullet time is kept as `bestBT`.
- **At FIRE and VOID** (v0.27, section 9): a hand's mark is read as a cut through his body at FIRE, a body's mark as sent home at VOID, as it is made (`markFighter`) and again as it resolves (`releaseFall`). At LIGHT the hand's mark is taken in the circle.
- **Fizzle** (`fizzle`): time runs out, or steel is met, with nothing marked: the focus drops to `focus.fizzleKeep` (0.4).

## 8. The night's number

`S.bal`, starting at 0 each night, never shown as a number.

| Act | Moves it by (`balance.acts`) |
| --- | --- |
| DISARMED (by stroke, pole, or a bullet-time mark; at VOID also a body, a graze, a mark, section 9) | +2 |
| PARRY (blade in swing, or kunai from the air) | +1, the first of each man only, and only up to the night's first white number (`balMove`); at FIRE 0 |
| CUT (at FIRE also a hand or a pole, section 9) | -1 |
| BEHEADED | -2 |
| BUTCHERED | -3 in all |
| MARKED (night 1) | 0 |
| A thrower sent home after his kunai was cut | 0 |

From the moment FIRE is reached nothing raises the number, and from the moment VOID is reached nothing lowers it (`balMove` holds it there whatever the act; section 9 says how the acts themselves change).

**Levels** (`levelOf`, `sideLv`): the number's distance from 0 against its own side's three thresholds (`NIGHTS[].lv.fire` below 0, `NIGHTS[].lv.void` above; v0.27, before one set served both): +1 WIND, +2 LIGHT, +3 VOID; -1 SWORD, -2 BLOOD, -3 FIRE; 0 EARTH (`LV_NAME`, `SEAL_LV`). From `balance-2026-12-08.md`, the designer's starting numbers, to be tuned by play:

| Night | Red: SWORD / BLOOD / FIRE | White: WIND / LIGHT / VOID |
| --- | --- | --- |
| 1 | none (`fire: null`) | 15 / 40 / 80 |
| 2 | 15 / 35 / 65 | 20 / 45 / 85 |
| 3 | 15 / 35 / 70 | 20 / 50 / 90 |
| 4 | 20 / 45 / 80 | 30 / 65 / 105 |

**Nothing is locked (v0.27):** every level of both sides can be reached on any night, on any save, from the first play. (Before v0.27 a side's second level opened once one night held that side's seal and its third once three did; that lock and its `balance.open` are gone.)

On night 1 nothing moves the number down (MARKED is 0) and there is no red side, so night 1 can only end at EARTH or on the void side.

**How it shows:** crossing a level brushes its name at the top centre in its colour (`levelCross`, `balance.name`: 0.25 s in, 1.1 s held, 0.6 s out); crossing 0 shatters the last name (`sideCheck`); his look changes by level (robe whitening toward void, bloodied toward fire, sash colour, the moon reddening), easing `balance.ease` (0.5 s) a level, and is already part way toward the first level before it (`lookAim`, against that side's first number); and the ticks under each call-out.

**At dawn** a won night's level is its seal (section 12).

## 9. Powers and the wild looks

**A power belongs to a level, on the night (v0.27, prd-v0.27).** The first time on a night the number reaches BLOOD, LIGHT, FIRE or VOID (`powerCheck`, after every act that moves it: `award`, and a butchery's top-up), that level's power is his until dawn, whatever the number does after (`S.pw.at`, `powerOn`). No seal is needed and nothing in the save is read; the next night starts with none. Reaching a deeper level gives the shallower's too (VOID gives LIGHT; FIRE gives BLOOD). The lesson has none. What a power does is shown, never told: the level's name brushed as always (section 8), and its moment (`powerArrive`):

| Level | When | Does | Its moment |
| --- | --- | --- | --- |
| BLOOD | once, as it is reached | every heart he has lost comes back at once; with none lost, nothing is added. Leaving the level and reaching it again gives nothing | a dark red spark per lost heart lifts off where the act was and flies to its place (`power.heart`: rise 0.3 s, fly 0.65 s, 0.12 s apart); the hearts count at once, the sparks are their picture (a blow while they fly takes a heart as usual, and the spark bound for that slot goes with it); with none lost the three hearts swell; a red edge to the screen |
| LIGHT | from then to dawn | a circle on the weapon hand of every man who can be sent home, and **the circle is the hand**: radius `power.circle.r` 24 (today's hand target `hand.r` is 16), for strokes and bullet-time marks alike (`handR`, `paintTest`, `firstTouch`); a graze heading for it waits for it as for the hand, looked for as far beyond its edge as before (`handAhead`). It moves nothing by itself | a pale gold disc with a broken rim of three arcs turning slowly (`power.circle.spin`), a dark line under the gold, growing in from about twice its size over 0.45 s where it first shows (`circlesDraw`); a pale flash. Never on a thrower who has thrown, a man going home, a man in the air (leaping down or knocked back: `circled`), nor on anyone once FIRE is reached. Men who arrive later carry it |
| FIRE | from then to dawn | he can no longer send a man home: a stroke that meets a hand or a pole fells the man (`fell`): a CUT through his body where it lies nearest the hand, -1, counted fallen, his blood as a cut's; a parry parries and knocks the man back and moves nothing; a thrower whose kunai is cut leaves (as one whose kunai landed: not sent home); the circles go. The level cannot be left | a strong red edge to the screen, a shake, the blood beat |
| VOID | from then to dawn | he can no longer cut: a stroke that meets a body or a head, a graze, or (night 1) a mark sends the man home (`disarm`): DISARMED, +2, counted sent home, no blood; a thrower whose hand is empty drops nothing. A falling body cut before VOID cannot be butchered after (`butcherTest`). The level cannot be left | a pale flash |

**Every path by which a stroke becomes an act, at FIRE and VOID:** a direct stroke on a hand (`strokeTest`: FIRE fells) or a body (VOID sends home); a graze, settled by a lift, a turn or a pause (`haloKill`: VOID sends home); a graze waiting for the hand that reaches it (the hand: FIRE fells); a halberd's pole (`strokeTest`'s hand branch: FIRE fells instead of `cutPole`); one stroke through several men (each judged as above, in order); a parry that goes on to strike (the rest of the stroke judged as above); a kunai cut from the air (a parry: 0 at FIRE, and its thrower leaves, `settleHalos`); a butchery (VOID: none); bullet time's marks (`markFighter`: at FIRE a hand's mark is a cut through the body, at VOID a body's mark is a disarm; and `releaseFall` reads each mark again as it resolves, so a level reached by an earlier mark of the same replay rules the later ones).

**Wild looks** (`wild`, `TUNING.wild`; `wild.on` 0 turns them off): on any save (v0.27; before, a seal of that depth had to be held), his look changes as the number's eased look reaches that level: blood (red dripping blade, red mist, red eye streaks), fire (burning blade, embers, glowing ground; never on night 1), light (gold halo, motes, a light edge), void (a turning ring behind him, a light outline, a long white trail). They follow the number, not the powers: at BLOOD left behind the look eases out. Looks only; they change no judging.

**The dawn's first-time lines** (`POWER_LINE`, `giftBegin`): THE BLADE DRINKS., THE LIGHT GOES BEFORE YOU., IT IS NEVER FULL., NOTHING STANDS AGAINST NOTHING., each at the first dawn that ever earns that seal (`powerHeld` reads the seals for this and for the card's glint only).

## 10. The nights

| Night | Character, word | Place | Twist | Men |
| --- | --- | --- | --- | --- |
| 1 | 月 moon | his hermitage by the waterfall (`HERM`); rooftop if the paintings fail | **the brush** (`inkNight`) | throwers |
| 2 | 嵐 storm | the forest (`PLC`) | **wind** | throwers |
| 3 | 影 shadow | the mountain pass | **dark** | throwers, swordsmen |
| 4 | 道 the way | the road down (`PLC`, Art Pack 42): a stone road on a terrace above the village; rooftop if the paintings fail | the crest (section 11) | all six |

- **Night 1, the brush:** he begins kneeling at his painting and rises (`brush.rise` 0.3 s) at the first touch or when a man comes into view (`kneelCheck`). He holds a brush, not a sword: every kill is MARKED (black ink, he falls whole), nothing bleeds, no impact frames, no butchery, the number never falls, the count line says "marked" for "fell", BLOODLESS cannot be earned, the fire-side looks never show. The first won dawn of night 1 is the long scene (section 13).
- **Up high on nights 2 and 3 (v0.17.1):** a thrower waiting in his wind-up on the forest's left bough (feet at y 123) had his head off the top of an 844x390 screen, and a swordsman crouched on the pass's ledges raised his blade off it; on every painted place a thrower now waits in his low lunge and a swordsman climbs instead (section 5.2). The ledges and boughs themselves were measured right.
- **Night 2, wind** (`twistSetup`, `windPath`, `T.wind`): gusts from 4.5 s, each 3.5 to 5.5 s long, 2.5 to 4.5 s apart, direction kept or flipped (65% flip), all from the seed. A gust shows at once (streaks, leaves, his sash) but bends a kunai only once it has blown `wind.show` (0.6 s). A kunai's flight is fixed when thrown: into a headwind it bows up to `wind.bend` (30) units at mid-flight and arrives 35% of that higher, and flies 15% slower at full gust; with a tailwind, lower and faster.
- **Night 3, dark** (`T.shadow`, `lanternLit`): the lanterns go out one by one at 5, 12, 19, 26, 33, 40 s of night time (on the pass's four posts at 5, 19, 40, 12 by post, `place.pass.order`), guttering 0.6 s first. Away from his moonlit middle (clear to 135 units, dark from 215) the roof goes dark (up to 0.93); men in front of the dark masses are rimmed in pale light. It changes only what is seen, not what is judged.
- **Night 4, the road down** (v0.17, `place.down`): the rock shoulder and the leaning pine on the left, the roadside guard post on the right, the village far below. A man before either dark mass, or up on the bough or the eave (or dropping from them, `rim.up`), is rimmed in the moon's pale colour. The village's twelve lit windows waver a little (`place.down.lights`, `flick`); when he falls they go out one after another in the beat the rooftop's lanterns went out in (2.3 to 2.65 s); at a won dawn they pale with its light (to `dawn` 0.35). There are no lanterns on the road; the rooftop (the fallback) keeps its two. It changes only what is seen, not what is judged. Men from above (v0.17.1): only throwers, out along the pine's bough or the guard post's eave, crouched in their low lunge; the other five come up over the retaining wall instead (section 5.2), so every man is whole on screen at 844x390 and 667x375.

## 11. Before and inside a night: the story beats

Only when the night is entered the player's way (from the road, from the lesson's end, or AGAIN after such a night; `story: true`).

- **The night's line** (`lineBegin`, `STORY.lines`): the first time each night opens, one brushed line ("AFTER ALL THESE YEARS, THEY HAVE FOUND YOU." and so on); for `story.line.d` (0.7 s in, 2.6 s held) nobody comes and the incense waits; a touch ends the hold (`lineCut`) and is not a stroke. Marked seen as soon as it begins.
- **The crest** (night 4, `crestRest`, `crestBegin`, `CREST_W`): on night 4 a killed man's katana or nodachi drops and lies where it fell on the road (`dropSword`; on the rooftop when the road's paintings fail), and every katana or nodachi that comes to rest (dropped or disarmed) bears his clan's crest. The first ever: time eases to a stop (0.35 s), the dark closes on the sword, YOU KNOW THIS CREST. under its painting (`past-crest`, as the other panels show; if it fails to load, the line alone); a touch ends it only after `crest.lock` (0.8 s) (`crestCut`); then 2 s in which nobody can hurt him (`crest.grace`). The night will not end while a sword is still falling toward that moment (`crestWait`). It is marked seen as it begins.

## 12. Dawn

`endBegin`, `dawnStep`, `T.dawn`, `T.ending`.

1. **A won night:** the last ash falls (0.6 s), a bell (0.55 s), first light opens (0.65 to 2.1 s), he sheathes slowly (from 0.8 s), the fight's HUD fades, the view rises to the moon (1.9 to 2.9 s), the brush lays the night's whole character from 3.0 s; then the level's change to it (red for SWORD, blood drops for BLOOD and flames for FIRE, the stillness for EARTH, white with a saint's light for the void side); its name; then on the left "the way of <seal>" in the seal's colour and the count line "fell N · went home M" ("marked" on night 1); then the seal stamped on the right with its name.
2. **The seal is saved** the moment the dawn begins, in that night's place for its side (fire: SWORD, BLOOD, FIRE; earth: EARTH; void: WIND, LIGHT, VOID), replacing a seal there only if at least as deep. A night has at most three seals, one per place.
3. **The power's line:** the first dawn that ever earns a seal of blood, light, fire or void (v0.27: the seal no longer gives a power; the line stays), one line under the seal's name (`POWER_LINE`: blood THE BLADE DRINKS., light THE LIGHT GOES BEFORE YOU., fire IT IS NEVER FULL., void NOTHING STANDS AGAINST NOTHING.), 0.35 s after the seal, brushed over 0.9 s (`giftBegin`).
4. **The marks, the secrets** (`marksBegin`, `dawnSecrets`, `marksDraw`, `T.secret.dawn`; v0.26): the dawn's own moon takes each one earned. UNTOUCHED: light grows from behind the moon over 0.9 s from when the level's name begins (`lightDraw`: a colour-dodge glow, a pale bloom and a thin bright line round the rim, all outside the disc; the face is left as it is). BLOODLESS: sixteen painted flowers (`secret-flower`) open one after another round the rim, 0.09 s apart, each over 0.34 s, from when BLOODLESS is named. Both are on the moon, so behind the land and him. Each one's name (UNTOUCHED, BLOODLESS) appears beside the seal from 0.4 s after it, 0.32 s apart, where the v0.19 stamps were; no stamp is drawn. The first time ever each is earned, its line (`MARK_LINE`). With both: light first (with the level's name), then the names, then the flowers.
5. **ANOTHER TELLING OPENS** (`tellBegin`): for each earned memory whose blood or mercy telling this seal opens for the first time, a notice on the left, 0.4 s after the count lines (and the power's line), one after another, each 2.35 s.
6. **A MEMORY RETURNS** after night 1's full scene (TWENTY YEARS AGO) and night 4's panels (HIS STUDENTS), on the left under the count lines once they are in.
7. **The buttons** wake 0.45 s after everything above is due (the last flower included) (`dawnReady`). Before the lock (`dawn.lock` 1 s; a lost night 1.5 s) taps do nothing; after it, a tap (not a stroke) begun after the lock jumps to the end (`endTap`) and the buttons wake `dawn.wake` (0.3 s) later. After night 1's full first-dawn scene and night 4's first-dawn panels the lock begins again from their end (`D.from`, v0.28.1): a touch that went down during them never skips anything. A dawn already skipped is not skipped again: more taps do nothing to its clock. While A MEMORY RETURNS or an ANOTHER TELLING OPENS notice is showing or still due, the buttons do not wake; they wake `dawn.wake` after the last one ends, skipped or not. A skip does not unsave anything: seals, marks and lines were saved as the dawn began. A tap on the dawn's seal (once ready) opens the card of the seven.
8. **Night 1's first won dawn: the scene** (`scBegin`, `scCues`, needs the scene's paintings): the full form while `dawnSeen` is unset: a cut to black, the thirteen panels of the past with captions (`PAST`), his face young to old, back to him kneeling at the rock, he draws the wrapped sword, unwraps it, a long look, a single cut through the candle's flame, the slow sheathe. **A panel of the past waits for its reader** (v0.28, `readOn`, `readTap`, `T.scene.read`): a panel with a caption stops the scene's clock once its caption has brushed in and `read.lock` (0.5 s) more (1.55 s from its start); a tap (short, still) begun after that turns it, a tap begun before does nothing (so one tap never turns two); left alone it turns by itself once it has shown `read.long` (7 s from its start). The two panels with no caption (`past-road-1`, `past-road-2`, the walk after `past-wilderness`, which waits) turn by themselves after `read.walk` (1.6 s) each. After `read.mark.at` (2 s) of waiting a small pale dot with a ring breathing out of it shows in the lower right corner (`markDraw`, `inset` 30 px from the safe corner), the only hint that a touch turns the panel; no words. From the face on (the face, the present) **a touch does nothing**; that part cannot be skipped, hurried or paused. Its own clock (`scCues`, stopped while a panel waits) runs about 37 s; untouched, the whole scene takes about 97 s. At its end `dawnSeen` is saved and TWENTY YEARS AGO is earned (`scEnd`). Every later won night 1: the short form (`scene.short`, about 3 s), skippable by a tap. A lost night 1 has no scene.
9. **Night 4's first won dawn** (`p4Can`, `p4Step`, `STORY.past`): after the sheathe (1.7 s), the dark closes and the four panels of his students are brushed in with captions; each waits for its reader as in 8 (a tap after its lock turns it, it turns by itself at 7 s, the corner mark after 2 s of waiting); other touches do nothing; then `dawn4Seen` is saved and HIS STUDENTS is earned.

## 13. The road

`journey`, `T.road`.

- One long painting, dragged sideways (a fling glides, `road.glide`). Seven stops: the four nights (hermitage, forest, pass, road down), then the city gate, the city and the palace as small unlit moons.
- Each open stop shows its moon and character, its word, its three seal places (unearned ones dim on a dark disc), and its memory scrolls (painted, `memory-scroll` open and `memory-scroll-tied`; if either fails to load, both are drawn in code). The furthest open night with no seal breathes. Nothing marks a secret not yet earned (v0.26).
- **The secrets on the road** (v0.26, `roadLights`, `lightDraw`, `wreathDraw`, `T.secret`): a night holding UNTOUCHED has its moon lit from behind: its patch of the road (out to `secret.reach` (4.6) moon radii) is lit once at the size drawn, a colour-dodge glow (`secret.dodge` 0.85) that brings up the painted ridges and path, a pale bloom (`secret.bloom` 0.5, gone by 2.4 radii) and a thin bright line just outside the moon's dark edge (`secret.rim`), all under the moon, its word, seals and scrolls; it breathes 7 % over 5.5 s (`secret.breath`). A night holding BLOODLESS has the painted wreath (`secret-wreath`, Art Pack 44) on its moon's rim, its ring at 1.07 moon radii, over a dark shadow, drawn with the moon so always above the light. Both: the wreathed moon, lit. A tap on a decorated moon does what a tap on any moon does; the tied scroll's line keeps clear of a wreath (`tiedPlace`). If the two paintings fail, both are drawn in code (`wreathBrushed`, `flowerBrushed`).
- **Open nights** (`nightOpen`): in the release build, night 1, and any night whose previous night holds a seal, or which has a best or a seal itself. In the dev build every night is open.
- **A tap on a stop:** he walks the road there (`road.walk` 100 units/s, at most `road.max` 5.5 s), the road following him; a tap anywhere skips the walk. A tap on his own stop begins at once. On arrival (walked, skipped or already there), if that stop's painting of his walk out has never been seen (forest, pass, road down), it is shown (`road.show`: 0.85 in, 1.6 held, 0.55 out) with its line; a tap ends it early; it then counts as seen and A MEMORY RETURNS above him; a tap ends that; then the night. BACK or LESSON during any of this drop it unseen.
- **A tap on a stop's seals:** the card of the seven (`sealCard`): the ladder VOID, LIGHT, WIND, EARTH, SWORD, BLOOD, FIRE (`LADDER`), those held on that night in full ink, a glint beside a seal of blood, light, fire or void (v0.18's mark of a power; since v0.27 a seal holds nothing in a fight); nothing of the marks (v0.26). Any touch closes it.
- **A tap on a scroll:** earned, it replays over the road (a tap moves to the next panel at once, BACK leaves; small seals at the foot pick a telling when more than one is open; v0.28: a panel with a caption in the telling shown stays until a tap or 7 s, with the same corner mark after 2 s, one without turns after 1.6 s). TWENTY YEARS AGO (v0.28, `presentBegin`): after the face it goes on into the present as the first dawn played it, him kneeling at the rock, the wrapped sword drawn and unwrapped, the look, the cut through the candle's flame, the sheathe (about 8 s), drawn on night 1's place from a run of its own; a tap in it (not BACK) ends it: the dark closes over 0.6 s (`mem.play.out`), then the road; BACK leaves at once from a panel or the present. Nothing is saved or earned by a replay. Tied, it shakes and one brushed line by it says where it waits (`TIED`).
- **The student** (v0.30, `duelRoadDraw`, `dRoadRect`, `T.duel.road`): once the road down is open (`nightOpen(4)`), the halberdier stands small left of its moon (his guard painting and halberd at `road[4]` (0.036) road units a pixel, black over the road's pale rim, facing the stop on his right), touched in a box `road[2]` x `road[3]` (48 x 56) road units, clear of the moon, its seals and scrolls (44 px or more at 667 x 375). A tap on him walks the ronin there as a tap on the stop does (the painting and the notice first, if unseen), then the duel begins instead of the night (`journey.duel`). Above his hat: a white dot once he has been spared, a red diamond once he has fallen, both side by side; a faint ring breathes round him until either. The stop's moon still begins its night.
- **Buttons:** BACK (top left) to the title; LESSON (top right) to the lesson, always; SMITH (v0.29, `jSmith`, the same size just under LESSON; beside it, it hid the palace at the road's right end) to the smith (section 13a), always. Like LESSON, it wins over a walk, a painting and a notice, which are dropped unseen.

## 13a. The smith (v0.29; v0.29.1 tidied)

`smith` (a scene of its own), `SMITH` (the ladders), `SWORDS` (the swords), `T.smith`; where things lie: `smithForge`, `smithPanel`, `smithMarks`, `smithRows`.

- **The screen** (screen px; v0.29.1): the painted forge (`forge.webp`, from Art Pack 47's `forge.png`) is drawn at the screen's height (`smith.forge.h` 1), its fire's right side at 0.985 of the width and its ground at 0.76 of the height, so the forge, the smith at his anvil and his fire stand at the right on every screen; left of the painting its own left edge is drawn out to the screen's edge (the sky's red falls the same); if it fails, the road's dark. He stands at the left (`smith.him`: his feet at 0.10 of the width, 0.68 of the screen tall, so even the flame blade ends short of the rack at 667 x 375) in his ready pose, breathing, holding the sword he wears. BACK top left returns to the road as it was left: its scroll and the stop he stands at (`smith.road`, kept when SMITH is tapped, given back to `journey.enter`). Over the rack at the top (2 px down), the ladders' marks: a brushed ring each in its colour (earth pale, white ice blue, red), each a 44 px box, 14 apart; the one shown has a pale box. No words anywhere but BACK's mark.
- **The rack** (`smithRows`): one ladder at a time, its swords in rows from the bottom (the plainest) up, every ladder's rows the same height: 44 px or more where it fits (at most `smith.row` 52; the gap between rows 4, down to 2 so seven 44 px rows fit: 44 px at 667 x 375, 45 at 844 x 390 and 874 x 402), from just under the marks to 2 px above the foot (of the safe inset at the foot at most 12 px is kept, so the rows stay 44 px on a phone with a home bar). The rack runs from 0.40 of the width to 8 px short of the painted smith, and never nearer the right edge than 100 px (the right thumb's corner stays clear): 267 to 523 at 667 x 375, 350 to 716 at 874 x 402. Every sword is drawn at one scale, the longest (the flame blade) spanning the row's room less 52 px, so a longer sword is longer; a sword taller than 1.5 rows is drawn smaller (the toothed blade's tassel). The rows for the red and white scabbards and the pilgrim's staff show the sheathed half; every other row the drawn blade.
- **Open or not** (`swordOpen`, `smithHeld`): a sword opens for good the moment the save holds what it asks; nothing is spent. **What he wears** (`wornId`, v0.29.1) is the save's `wear.sword` only if it names a sword of its own (an own-name test: `constructor`, `toString` and the like are no sword) whose rung is open; anything else, a sword not yet earned included, reads as his katana on this screen and in the fight, and the save is left as it is. Earth's rungs ask for that many seals of any kind, every seal held on every night counting once (`all`); white's and red's ask for a seal of their side at least that deep on that many nights (a FIRE seal counts as SWORD, BLOOD and FIRE). The table (data, the designer's): earth: his katana (from the start), the wooden sword 1, the wanderer's 2, the pilgrim's staff 3, the ancient straight sword 5, folded steel 7, black stone 9; white: the bamboo practice sword WIND on one night, the white scabbard WIND on two, the ice blade LIGHT on one, the ice shard LIGHT on two, the crystal branch VOID on one, moonstone VOID on two, the blade of light VOID on four; red: the red scabbard SWORD on one, the toothed blade BLOOD on two, the flame blade FIRE on one, burning iron FIRE on three.
- **An open sword** is drawn in full; the worn one's row is lit with a pale border. **A closed sword** (v0.29.1) is a plain dark shape with a thin pale rim (`smith.shut` 0.8), and what it asks sits on a small dark plate at its row's right (it may lie over the tip of the longest closed swords): white and red, that many of the needed seal's painting at 20 px (two to a line from three on), each held one lit (a soft warm glow behind it and a thin pale ring round it), each not held faint and unringed; earth, that many rings of 19 px in earth's colour (two lines from four on), filled for each seal held and dark for the rest.
- **A tap** on an open sword's row wears it at once (`wear.sword` saved, a sheathing sound): he holds it on this screen and its cut line is drawn across the foot of the screen (a sweep of 0.3 s that fades over 1.1 s plus the rung's longer life, at 1.25 times the fight's size). A tap on a closed sword's row shakes it (0.35 s, 5 px) and does nothing else. A tap on a mark shows that ladder. On entering, the worn sword's ladder is shown and its line drawn once.
- **In the fight** (`wornDef`, `katPainted`): from night 2 on, in every pose, in bullet time, at dawn and in the fall, the worn sword is drawn where his katana was: its guard where the katana's guard was, along the same angle, at the katana's scale (`smith.ref` 726 candidate pixels is the katana's guard to tip), so a longer sword reaches further (the flame blade about 1.7 times). The halo, the glint, the blood on the edge and the red trail follow its guard-to-tip line. A pale sword keeps the katana's dark rim; a dark one (earth's, the flame blade, burning iron) gets a pale rim at `smith.rim` (0.6). While he sheathes, the blade is cut off at the scabbard's mouth as the katana is; his painted scabbard is his own. Night 1 is the brush (and the first dawn's scene and the memories' present keep his katana). A sword whose painting has not loaded, or fails, leaves him his katana. **Judging is the finger's path and nothing else**: the blade's length changes nothing.
- **The cut line** (`drawTrail`, `famLine`, `lineOf`): the finger's line takes the worn sword's family, stronger each rung, and lasts `smith.line.life` (0.26 s plus 0.025 s a rung). Plain (the cut's own red and white line): his katana, the red scabbard, the white scabbard. Earth (ink on a faint pale ground so it reads on the dark): a thin line widening each rung to a heavy stroke (`line.ink` 1.6 to 8.5), dry bristle edges from the pilgrim's staff, spatter from the ancient sword, a grey wash (its own ground) under black stone. Red: the toothed blade a red ribbon; the flame blade (v0.29.1) a dark red band torn along both edges, its upper edge burning orange with a flick of flame here and there, a hot yellow core (its points put in every `line.fine` 7 units, so it tears finer than the finger's points); burning iron fire (v0.29.1: a glow, two strands, orange and a pale core, that wave along it and lick, embers falling for 2.2 times the line's life). White: the practice sword a dry pale dashed line with a node at each dash; the ice blade a fine frost line with small ticks; the ice shard crystals standing on its upper side; the crystal branch larger shards on both sides over a blue glow; moonstone a soft glow with mist; the blade of light the glow with motes drifting up. (v0.29.1) Each layer of a line is laid as a few long paths, its colours fading in `line.steps` 4 steps, not a stroke a segment, so a line reads as one line and a wild line costs near the plain one (within 1 ms a frame of his katana's at 4x throttle, `_verify-v56-perf`). A dead stroke stays grey; in bullet time, and on night 1, the line is the plain one. Nothing in it is random at draw: its spatter, tears and crystals are fixed per point. A look only.
- Not yet: head pieces, the secret ladder (no mark, no row, whatever is held), a forge on the road itself.

## 13b. The student's duel (v0.30, v0.30.1)

`S.duel` (`duelBegin`, `duelStep`, `dTurn`, `duelTest`, `dFirst`, `duelWorld`, `duelHud`, `duelCard`), `T.duel`, `DPLANS` (his strings), `DPL` (the plates). The duel is the play scene with `S.duel` set (`setScene('play', { duel: true })`): the road down's place (night 4's ground; no wind, dark or crest), the ronin, the stroke and its tap rule, exposure, the hurt and its hit-stop, pause and the shuriken are the night's. No incense, no waves, no number, no powers, no seals, no chain or score, no call-outs (`step` hands over to `duelStep`; `drawHUD` drops the counts and the incense). Three hearts (`duel.hearts`); nothing gives one back.

**The man.** A spear fighter made by `spawn` and kept out of `S.fighters` (`D.e`), `duel.dist` (210) from the ronin, facing him; his painting is chosen by the duel (`e.pose`), his halberd turned by it (`e.dka`, degrees). His three plates are drawn in code over his painting, pose by pose (`DPL`: capsules in his painting's pixels; `dPlateDraw`: a shoulder guard, a breastplate and a thigh guard of dark lacquer with a pale rim, lames and red lacing; cracks drawn on them, more each stroke). Shoulder takes `plates[0]` (2) strokes, chest (3), thigh (2).

**How a stroke is judged** (`duelTest`, `dFirst`): each piece first cuts any knife it passes within `knife.r` (22) of, and a stroke that cuts a knife reaches nothing else (v0.30.1); then, along the piece, the first of: a plate still on (its capsule plus `platePad` 5), his blade (`fCaps`), his fist (a disc: `T.hand.r` 16 at rest; while he is open from `hand[0]` 34 down to `hand[1]` 18 over the opening), his pole (`fPole`), his painted body (`pframe`). A body point belongs to the plate whose edge is nearest it.

| He is | The stroke meets | Result |
| --- | --- | --- |
| in his wind-up's last `lead` (0.7 s) or striking, before the blow lands (`dInWindow`) | his weapon (blade, pole or fist) | **PARRY** (`dParry`): a clang, a hit-stop, he is knocked back `knock` (30) and his weapon turned up (`openKa`); he is **open**. The rest of that stroke reaches only his hand. Moves no bar; the shuriken +`charge.parry` (0.15) |
| | the same, within `perfect` (0.19 s) of the blow | **PERFECT**: as a parry, a higher ring, the opening `perfectK` (1.5) times as long, the shuriken +`charge.perfect` (0.3) |
| winding up, before the window | his weapon | **TOO EARLY**: the stroke stops, the ronin exposed `expose.early` (0.4 s) |
| in a feint's false wind-up | his weapon | **FOOLED**: exposed `expose.fool` (0.8 s); the true blow follows |
| at rest (idle, recovering, throwing) | his weapon | nothing; the stroke goes on |
| winding up, feinting, striking, throwing | his body or a plate | nothing (a sloppy thumb across him spoils no parry) |
| at rest, not open | his body or a plate | **NOT OPEN**: the stroke stops, exposed `expose.body` (0.4 s) |
| open (a lesson's) | anything the lesson does not ask (`dAsk`, `dAsked`) | nothing: the stroke stops, the line says again what is asked (v0.30.1) |
| open | his fist | white +2 (`dWhite`) |
| open | his pole or blade | white +1 |
| open | a plate | it cracks (`dPlateHit`; the crack grows and the sound grows heavier, `snd.dcrack`), and at its last stroke it flies off (`snd.doff`, a long hit-stop, a shake, a flash) |
| open | his body under a plate still on | the stroke goes on (so a thumb that enters him on its way to a plate still reaches it); if it ends having met nothing else, **ARMOUR FIRST** as it ends: a dull ring (`dClang`, `D.armP`), nothing more (v0.30.1: a stroke that goes on to a plate does not ring) |
| open | his body where its plate is gone | red +2 (`dRed`): a red slash and blood |
| staggered | his body | he falls (`dKill`) |

One stroke does one thing in an opening, and it ends the opening (`dAfter`): mid-string the string is dropped and he rests `gap.counter` (1.1 s); after a string's last blow `gap.after` (0.7). In the lessons' opening a crack does not end it. Openings last `open.mid` (0.6 s) after a blow inside a string, `open.last` (0.8) after a string's last; if every blow of the string was parried with no hit taken and no bounce (`D.clean`) the last opening is **wide**: `open.wide` (1.5 s), a gold ring, and its strokes count `wideK` (2) times (a plate takes two strokes' worth). A knife cut from the air opens him `open.knife` (0.55 s) unless he is already open, knocked, staggered or between stages; the stroke that cut it reaches nothing else (`D.kcut`): the opening is for the next stroke.

**The bars** (`duelHud`, `T.duel.bar`): white circles from the middle out to the left, red diamonds out to the right, `need` (18) each (`bar`: from `mid` 18, `gap` 11 apart, `r` 4.3), at y 366 (the foot, between both thumbs' corners), a tick at a third and two thirds, a dropped pole at white's end and a fallen man at red's. A white or red point flies from the stroke to its place in its colour (`D.fly`, 0.65 s). Always on screen in the duel (the sketch hid them until the first parry; the PRD keeps them). White full: he is **spared** (`dSpared`): the halberd drops and lies, he kneels and bows (`end.kneel`, `end.bow`), then walks off and fades; the ronin sheathes. Red full: he **staggers** (`ONE CUT`, a pulsing red ring), and one stroke through his body fells him with the night's own cut (`killFighter`): he **falls**; the ronin sheathes.

**His blows** (`T.duel.blows`; each wind-up times the stage's speed, never under `minWind` 0.55 s; v0.30.1: nor the feint's false wind-up, `dFeintT`, nor a knife's glint): the overhead (`chop`, 0.95 s, his tell painting, halberd raised behind), the low sweep (`sweep`, 0.9 s, low, a glow along the ground to the ronin), the thrust (`thrust`, 0.6 s, a dashed red aim line); from stage 2 the feint (a false wind-up of 0.5 s, at least 0.55 once timed, a hitch of 0.38 s, then a quick overhead `chopF`), a thrown knife (`knife`, a glint at his fist 0.62 s (at least 0.55 once timed), then a knife at `knife.v` units/s), crossing over (`cross`: he leaps over the ronin to the other side); from stage 3 two knives (`knife2`) and the leap strike (`leap`: a crouch, the leap over, then an overhead at once). A blow lands when its strike reaches `hit`; it takes a heart through the night's `hurt` (with its invulnerability, `run.inv`); a knife reaching the ronin likewise. His strings come from `DPLANS` by stage, one drawn per string from the try's own generator (`makeRng(seed * 1000 + tries)`, never the same string twice running; the first string of a try is always the first of stage 1): two to three blows in stage 1, three to four in 2, four to five in 3.

**Stages:** when the fuller bar reaches a third (6) and two thirds (12), never in the lessons, at the end of the string he steps back `stageBeat` (140 units), the screen hushes, a low bell (`snd.dstage`), the next of three brush strokes at the top lights (the third red), and he comes again `stage` (1, 0.92, 0.82) times as quick.

**The shuriken** (top left, the night's): fills only from parries and knives cut; no whiff drains it. Full, a tap (the tap rule, or Space) when he is at rest, winding up or throwing slows time to `slow.speed` (0.32) for `slow.secs` (3.2 s), with bullet time's look and sound, and opens him once (`open.slow` 1.1 s); a stroke in it counts as in any opening and ends the slowing early. It marks nobody.

**The lessons** (`D.seen`, saved as `duelSeen`; `dLessonOn` while any of white, plate, body is unlearnt): every blow is the slow overhead (`lesson.wind` 1.7 s, 1.3 once a parry is learnt; window `lesson.lead` 1.05 / 0.85 s), no heart is lost (a blow or knife landing says TOO LATE or CUT IT); the window's ring is big, the weapon lit, a ghost stroke shows the parry; the line says WAIT, then NOW; a stroke too soon says TOO EARLY. A lesson parry holds him open `open.lesson` (7 s) with his fist and pole ringed white and his plates ringed red, a ghost stroke on what is still to learn, and the line (`dAsk`): OPEN (hand, pole or plate), then ARMOUR (red not yet learnt), AGAIN (a plate cracked), THE BODY (a plate off), HAND OR POLE (white not yet learnt); then FIGHT. v0.30.1: only what the line asks counts (a stroke on his hand once white is learnt, a plate once a plate is off, gives nothing, stops, and the line says it again); the asked stroke sends its point to its bar and ends the opening (a crack does not: AGAIN); a lesson not done after `lesson.tries` (3) of its blows (`D.lesN`, counted from the last lesson passed) moves on and counts as seen (`dMoveOn`: parry, then plate, then body, then white; a plate moved on with every plate still on moves the body on too). When the last lesson passes (`D.fightUp`), at the end of that opening he steps back as at a stage (`stageBeat`, the bell) and the fight begins: both bars emptied, his plates on again and fading in (`D.pin`), stage 1, his first string stage 1's first. No stage turns in the lessons. Each later move (`DNEW`) is shown once alone, `intro` (1.45) times slower, its name large, no heart lost; a full shuriken's first time holds him still until the tap (a blue ripple, TAP). Passed lessons are saved at once and never shown again; the road's LESSON is unchanged.

**The end** (`dEnd`, `duelCard`): spared and fallen are won: `duels['4']` gains `spared` or `fell` true and `best` (the fastest won time, seconds). Lost (`duelLost`, from `hurt` at no hearts): the night's fall (`fallPose`, `drawFallSword`: his sword spins from his grip, he kneels and falls). Then a card (spared at 1.6 s, fallen 1.1, lost 2.1): SPARED / HE FELL / LOST, the hearts left and the time; ROAD (bottom left) and AGAIN (bottom right) wake `end.wake` (0.3 s) later. AGAIN begins a new try at once (no walk, no lesson passed); ROAD goes to the road. Pause is the night's: RESUME, AGAIN (a new try), JOURNEY (left unsaved, but the try is counted: `tries` is counted as a try begins).

**The export** (`duelLedger`, v0.30.1): at a try's end, a `duel` line (try, end, stage, secs, hearts, white, red, view), its `duel_line`s (each blow parried or perfect and how many ms before it landed, too early, fooled, hits, knives cut, each opening and what was struck in it, a lesson's stroke that was not asked, stage changes, lessons passed and moved on), and `duel_totals`. Every try keeps its two lines (`duel`, `duel_totals`); only the latest keeps its `duel_line`s: when a try's lines go in, the tries before lose theirs. The latest's are at most `ledger[1]` (24) and never more than the room the engine's 200 leaves (`EN.ledger.cap`), so no line that is not the duel's is pushed out; when they must be cut (`dPick`), one line says how many were left out, and what was struck, the hits, the stages and the end are kept first, spread over the fight. The duel's lines are never more than `ledger[0]` (30): the oldest try's two lines give way first, and also when the ledger has no room for the new try's two. A ledger already full with no duel lines in it loses its two oldest lines to the first try (the engine's cap), once.

**Not yet:** the other stops' students, each student's own weapon, the panels a duel gives, painted armour.

## 14. Memories and tellings

`MEMS`, `memGot`, `memEarn`. Earned when its first showing ends (or, for the road's three, is cut short by a tap).

| Memory | Kept at stop | Earned by | Saved as |
| --- | --- | --- | --- |
| TWENTY YEARS AGO | hermitage | watching night 1's first **won** dawn scene to its end (the full form) | `dawnSeen` |
| THE FOREST | forest | the forest's painting on first arriving there from the road | `roadSeen` has 2 |
| THE PASS | pass | the pass's painting, likewise | `roadSeen` has 3 |
| THE ROAD DOWN | road down | the road down's painting, likewise | `roadSeen` has 4 |
| THE CREST | road down | the crest's moment beginning on night 4 (section 11) | `crestSeen` |
| HIS STUDENTS | road down | night 4's first won dawn panels, to their end | `dawn4Seen` |

An earned scroll not on screen when earned glows once the next time the road shows it (`memGlow`). The title counts them ("4 OF 6").

**Tellings** (`TELL`, `TELL_WAY`, `tellOpen`): every memory has the plain telling, a blood telling and a mercy telling (other captions on the same panels). The blood telling opens when a named night holds BLOOD or FIRE; the mercy telling when it holds LIGHT or VOID. The night: TWENTY YEARS AGO blood night 2, mercy night 1; THE FOREST night 2; THE PASS night 3; THE ROAD DOWN, THE CREST, HIS STUDENTS night 4. Dots under an earned scroll show the extra tellings open. Since v0.28 the father's death is said: `past-death` reads HE TOOK IT HIMSELF, BY HIS OWN HAND. (plain), HE SPARED YOU THE WORK. (blood), HE CHOSE HIS DEATH, SO THE BOY MIGHT LIVE. (mercy), and the plain caption before it (`flashback-1`) is A FATHER PROMISED HIS LIFE IN EXCHANGE FOR HIS SON'S.; the panels with no caption in any telling are `past-road-1` and `past-road-2`.

## 15. The marks

`MARKS`, `marksBegin`, kept per night once earned (`nights.<id>.marks`). Since v0.26 they are secrets: nothing shows for either, on the road, the card or at dawn, until it is earned; then the stop's moon carries it (section 13) and the dawn's moon takes it (section 12).

- **UNTOUCHED:** a won night in which no heart was lost at any moment (hearts BLOOD gives back do not undo it). Every night, night 1 included; it can still be earned at FIRE.
- **BLOODLESS:** a won night, not night 1, with nobody fallen and at least one man sent home. "Sent home" includes throwers sent home by a cut kunai and men sent home at VOID by a stroke through the body; it does not include a thrower who leaves after his kunai landed or missed (5.3), nor one whose kunai was cut at FIRE. So it is earned at VOID if nobody fell before it, and never once FIRE is reached (FIRE needs men fallen).

## 16. The title, the lesson, pause, sound

- **Title** (`menu`, `titleScrolls`, `bestSeal`): RONIN over his hermitage; he holds the brush until `dawnSeen`, then the katana. A scroll per night on a cord: blank until that night holds a seal, then its character dressed as its deepest seal (at equal depth, the void side's), the seal at its foot. "N OF 6" memories, once one is earned. Buttons: Sound on/off (saved by the engine, `__muted`), Flashes on/off (the impact frames, saved as `impact`).
- **The lesson** (`lessonGo`, `lessonStep`, `LW`; night 1's place, the brush; nothing scored, no number, blows do no harm): 1. DRAW THROUGH HIM. (only a kill passes); 2. HIS BLADE STOPS YOURS. (a bounce, then a cut that goes round the kunai; or after two kills the step moves on); 3. STRIKE HIS HAND, AND HE RUNS. (only a disarm passes); 4. CUT HIS KUNAI FROM THE AIR. (his first kunai is held in the air near him for up to 15 s; then he throws at 0.67 speed; three misses move on; this thrower does throw again); 5. SIX MARKS FILL THE STAR. NOW TAP. (the shuriken is filled for you; three throwers walk in and freeze; any result passes, a bloodless try is asked for once: TRY FOR THE HANDS.); 6. MERCY OR REVENGE, THAT IS YOUR CHOICE. YOU BEAR THE WEIGHT OF ITS CONSEQUENCES. NOW THE NIGHT. then night 1 begins. SKIP (top right) ends it and counts as done (`lessonEnd`).
- **Pause:** a tap on the II button top right (on the lift, a touch begun on it and still within `tap.px`, section 3; v0.17.1, before it paused as the touch went down, so a slash begun there never happened), or the page hidden or the phone locked (not in the lesson, the scene, night 4's panels, the crest's moment, or once the dawn's buttons are up). A stroke in hand ends as if lifted. Held upright (portrait), the night waits behind a turn-the-phone card.
- **Sound** (`snd`): all synthesised: a tell sound per attack, whiff, cut, clang, ping for a disarm, tink for a kunai cut, hurt; a low beat under cuts in blood; bullet time quiets the world; at dawn the main bus is quiet and dawn sounds play alone (bell, drum, shimmer, stamp, the sheathe's click). Haptics on each act where the phone has them.

## 17. The save

Save version 13 (`saveVersion`), through `E.save`.

| Field | Holds | Written by |
| --- | --- | --- |
| `nights` | per night id: `best` (score), `seals` ({fire, earth, void}: a seal name), `marks` ({untouched, bloodless}: true) | best: `finish` (won or lost, when beaten); seals: `endBegin`; marks: `marksBegin` (`nightStore`) |
| `last` | the night last entered (the road stands him there) | `play.enter`, every night and the lesson |
| `lessonDone` | the lesson finished or skipped | `lessonEnd` |
| `dawnSeen` | night 1's full scene watched | `scEnd` |
| `roadSeen` | the stops (index + 1) whose painting was seen | `journey.toNote` |
| `linesSeen` | the night ids whose line has shown | `lineBegin` |
| `crestSeen`, `dawn4Seen` | the crest's moment begun; night 4's panels watched | `crestBegin`; `p4Step` |
| `memGlow` | memory keys owed a glow on the road; `note:crest` while the crest's notice is owed | `memEarn`, `crestBegin`, `crestStep`, the road |
| `bestBT` | the most marks in one bullet time | `releaseFall` |
| `impact` | Flashes on (default true) | the title |
| `untouchedSeen`, `bloodlessSeen` | the mark's first-time line shown | `marksBegin` |
| `duels` | v0.30: per stop id, `{ spared, fell, tries, best }`: spared or fallen at least once, the tries begun, the fastest won time (s) | `duelBegin` (tries), `dEnd` |
| `duelSeen` | v0.30: the duel's lessons and move introductions passed (`parry`, `white`, `plate`, `body`, `tap`, `sweep`, `thrust`, `feint`, `knife`, `knifecut`, `knife2`, `cross`, `leap`) | `dPass` |
| `wear` | `{ sword }`: the sword he wears (a key of `SWORDS` whose rung is open; anything else, a sword not yet earned included, reads as his katana, `e1`, and the save is left as it is) | the smith, a tap on an open sword |

The engine keeps `__muted`, `__ledger` and `__art` itself.

**Migrations** (`migrate`): from below 2, everything dropped; below 3, `seals` {} and `impact` true added; below 4, the old single best and seals become night 4's; below 5, `lessonDone` set if anything was ever earned; below 6, the old ways' seals become the seven (ronin to EARTH, saint to WIND, samurai without saint to SWORD); below 7, `dawnSeen` false; below 8, `roadSeen` []; below 9, `linesSeen` [], `crestSeen` false, `dawn4Seen` false; below 10, `memGlow` []; below 11, `untouchedSeen` and `bloodlessSeen` false; below 12, `wear` `{ sword: 'e1' }` (his katana); below 13, `duels` {} and `duelSeen` [].

**The export line** (`finish`, the ledger's `result`): `night`, `bal` (the number), `lv` (the level), `score`, `kills`, `disarms` (went home), `chain` (best chain), `bt` (most marks in one bullet time), `hearts` (left), `secs` (night seconds played), and the frame times (`perfResult`: `ms`, `p95`, `slow`, `most`, and on night 3 the dark's costs). Written for won and lost nights; not when the night is left by pause.

## 18. What the player is never told

The game teaches the lesson's five gestures and shows ticks, level names, his look, "READY: tap", the count lines and the tied scrolls' lines. Nowhere does it say:

1. That there is a number, what each act moves it by, or the thresholds; that the parry's +1 stops at the first level and counts once per man.
2. That each side has its own thresholds, and night 1 none on the red side.
3. That night 1's number can only rise (no SWORD, BLOOD or FIRE on night 1).
4. What BEHEADED needs (through the head, clear of the chest), or how to butcher (three passes through one man: by scribbling back and forth over the place he was cut with the finger down, each pass within 1.5 s, or by three touches, each within 0.6 s; a leg that also strikes a living man does not count, and a loop is not a scribble); only the empty third tick after the second cut hints at it.
5. That a thrower throws once and then leaves, and that he counts as sent home only if his kunai was cut from the air; that his empty hand cannot be disarmed while it flies.
6. That a stroke begun while exposed is ignored, and how long exposure lasts per weapon; that one plate struck cracks the rest.
7. That one stroke can parry a man and then cut or disarm him.
8. That grazes kill, and that a graze heading for the hand waits for it.
9. That a whiff drains the shuriken; that a full shuriken still pays a little per kill; that a fizzle keeps 0.4.
10. In bullet time: that touching steel ends it at once (the lit edges show where, not why), that a tap sheathes early, how three lines butcher, the order bonus, and the 300 for disarming three or more in one.
11. That the waves are the same every play of a night.
12. The score, the chain, the best: kept but never shown.
13. That each power comes the first time a level is reached and stays to dawn; that BLOOD comes once a night; that the circle is half again the hand; that FIRE and VOID cannot be left. Each is shown (the hearts fly back, the circles arrive, a struck hand falls a man, a struck body walks away), never explained.
14. How each memory is earned (only the tied line hints), that TWENTY YEARS AGO needs a **won** night 1 watched to its end, and which night's seal opens which telling.
15. That the marks exist at all, until one is earned (v0.26: no faint place, no row on the card), and their rules (BLOODLESS counts cut-kunai throwers and men sent home at VOID).
16. That the night cannot end while men stand, even after the incense.
17. That on the road the release build opens a night only after the one before holds a seal.
18. That Space starts bullet time on a keyboard.

## 19. Known gaps, oddities, and where documents disagree with the code

**Oddities in the code (left as they are):**
- v0.27: the card's glint beside a deep seal (`powerMark`) still marks a seal "holding a power", which since v0.27 it no longer does; the dawn's first-time lines (`POWER_LINE`) stay by the PRD.
- v0.27: LIGHT's circle stays on a walker through his small hops (it would flicker otherwise) and on a man on the higher roof; only a man leaping down or knocked back carries none, and while he does his hand is today's 16.
- v0.27: at VOID the stroke that sends a man home through his body shows the disarm's flash at his hand, not where the blade met him.
- In his wind-up the halberdier's curved blade behind him runs off the side of the screen at both sizes, on the road and on the rooftop (older than v0.17; `verify-v51-edge.mjs`'s four halberdier lines are known bugs).
- `score.deflect` and the `deflect` call-out are never awarded; the `stagger` state for men is never entered; `focus.pole` and `score.chainTop` are not read anywhere.
- The judging uses the finger's path, not the blade: a man at the far edge can be cut from the middle of the screen.
- Steel of men on the higher roof, crouching or leaping does not count, but their body may still be cut there (not verified in play).
- In bullet time a man already marked still carries steel that clangs (and it is lit), and a thrower's kunai in his fist never clangs (checked in `onethrow.mjs`).
- In bullet time an armoured man still wearing his chest plate shows the red chest mark on that plate, but a line through it clangs on the plate and ends bullet time; the mark offers a cut the plate forbids. The lit plate now shows over the mark (v0.25).
- At a screen taller than the stage, and as the dawn's view rises, each place's top row is carried up (`hermTop`): on the road the pine's foliage and the rock run up the top left as faint vertical streaks (the forest and the pass do the same with their own tops).
- The best score is saved on a lost night; in the release build a best alone opens that night's own stop (it already was open).
- A slow butchery (v0.24.1) is judged where he was cut, but his pieces fall at their usual speed: at a slow mouse's pace the second and third cuts land, with their gore and BUTCHERED, in the air where he stood after his pieces have dropped out of sight (`frames-v24/butcher-slow.gif`).

- **The powers, from the v53 verifier (2026-12-08):** BLOOD cannot save him inside bullet time: if his last heart goes during bullet time and the replay's cut then reaches BLOOD, the level is named, no heart comes back and the night is lost (section 7: the night ends when bullet time does). At FIRE a stroke through a fully plated armoured samurai's hand fells him: the cut goes through his body nearest the hand, so plates stop nothing against a hand at FIRE. At LIGHT a stroke across an armoured samurai's chest from his front enters his fist's circle first and is taken as the hand (he goes home) where before LIGHT it rang off his katana. When one piece of a stroke crosses two men in the same frame they are judged in the order of the men's list, not along the stroke (read in the code, not met in play), so a level crossed by the first can change how the second is read.
- **A night's outcome can depend on what was played before it in the same page, from the v58 verifier (2026-12-13):** on `ronin-v57` itself, playing night 3 first changes night 4's result with the same strokes at the same frames (`_verify-v58-nights.mjs`), against ADR-0008 (seeded setup, nothing random in resolution). Older than the duel and not the duel's; left for its own step (`prd-v0.30.1.md`, "Known and left").

**Documents against the code:**
- `CODEMAP.md` says `game.js` is about 5,000 lines; it is about 5,900.
- `story.md` names night 2 風 (wind) and says "Nothing here is built yet"; the code has 嵐 (storm) and most of it built. It says a *disarmed* sword standing in the roof bears the crest (since v0.17 night 4 is on the road, so it stands in the road); in the code any katana or nodachi at rest on night 4 bears it, a fallen man's dropped sword included.
- The TUNING comment on `balance` still describes the parry and CUT history accurately; the comment "(at least allMin)" on `bt.noBlood` holds; the `cut.view` comment is written twice. No number disagrees with its comment as far as checked.
- `prd-v0.17.md` (locked 2026-12-06) predates v0.24 and v0.25: its "kills, disarms, parries" and the arrivals it lists still hold; the throw-once rule and the lit edges it does not mention are unchanged on the road.
- `prd-v0.24.md` and `prd-v0.25.md`'s "what is true today" paragraphs agree with this file.

## 20. In flight (not yet in the build)

- Nothing from `prd-v0.25.md`: one throw, Space and the lit edges are built (sections 3, 5.3, 5.4, 7, 15, 18).
