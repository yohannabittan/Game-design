# Ronin: where things are

One file, `games/ronin/src/game.js` (about 7,000 lines). Line numbers move with every build: find a name with `node tools/codemap.mjs ronin --where <word>`, and see `INDEX.md` (generated) for every declaration. This page says which names to ask for. It is kept by hand from builders' "what I had to hunt for"; if a name here is gone, say so in your report.

| To change | Ask for |
| --- | --- |
| Any number | `TUNING` (`T.`): `balance`, `score`, `hand`, `cut`, `kill`, `paint`, `scene`, `road`, `place`, `herm`, `card`, `shadow`, `wind`, `lesson`, `focus`, `bt` |
| A night: its men, length, levels, twist | `NIGHTS` (`lv` is `{ fire: [...], void: [...] }`, each side's three levels, `fire: null` on the brush night; `twist`: `wind`, `shadow`), `POOL`, `OPENING`, `pickNight` |
| What a stroke does | `strokeTest`, `strokePiece`, `strokeUp`, `firstTouch`, `settleHalos` (a halo graze, and the thrower whose kunai was cut: `kunaiOwners`, `T.parryHome`) |
| Kills and their kinds | `killFighter`, `rewardKill`, `cutKind`, `markKind` (the brush), `haloKill` |
| Sending a man home | `disarm`, `goHome`, `cutPole`, `cutShot` (a kunai cut from the air) |
| The night's number | `balMove` (what each act moves it by; the parry's cap), `award`, `callout`, `actInk`, `WORD`, `CAP`, `T.balance.acts` |
| His look by level | `flav`, the `look` copies (`lookPose`), `T.balance.white`, `eyes`, `trail`; `S.lv` is the eased look value (half a second a level), and `blood()`/`mercy()` read it |
| The wild looks (v0.20) | `wild(k)` (on when the seal is held and the number is at its level), `TUNING.wild` (`on: 0` turns them all off), `geo.wild()`; every draw is gated on `wild() > 0` |
| Men: arriving, attacking | `spawn`, `updFighter`, `atkOf`, `rangeOf`, `hid` (not yet touchable), `climbAt`, `climbDy`, `ndy`, `fdy`, `nKunai`, `handW` |
| Thrown kunai, the storm | `S.shots`, `windPath`, `drawShots` |
| Bullet time | `S.pk` (marks), `T.bt`, the marks' drawing in the play render |
| The places (nights 1 to 3) | `PLC`, `T.place`, `placeOn`, `placePut`, `placeFx`, `placeLit`, `placeClimb`; the hermitage: `HERM`, `T.herm`, `hermOn`, `hermCanvas`, `hermPaint` (his paintings), `HFX`; the top carried on at dawn: `topRow`, `hermTop`; the forest's swaying trunks: `swayStrips` |
| Rims on men in front of the dark | `rimBatch`, `rimLay`, `silOf`, `T.place.*.rim`, `T.herm.rim`; night 3's dark: `lanternLit`, `lanternLevel`, `lanternOrder`, `T.shadow` (cost is guarded by `tools/checks/ronin/darkcost.mjs`) |
| The brush night | `inkNight`, `markKind`, `inkDown`, `S.kneel`, `kneelA` |
| Painted figures and loading | `ART`, `artLoad`, `artSettled`, `RP` (the ronin's poses), `NP`/`FP` (the fighters'), `KAT`, `BRUSH`, `ronGeom` |
| Dawn | `drawEnd`, `S.dawn` (`D`), `T.ending` (`crane` is the view's rise), `T.dawn`, the stamp: `seal`, `sealSized`, `sealIcon` (fallback), `T.card` |
| The first dawn's scene | `S.dawn.sc` (`SC`), `scDraw`, `scRonin`, `scCandle`, `scCandleLight`, `scSmoke`, `scArc`, `scGeo`, `scCutAge`, `T.scene`; the panels: `PAST` (image, hold, caption), `PAST_SOON`, `panelShow`, `scCaption`, `PANELS` |
| Memories | `MEMS` (the six, their panels, where kept), `memPlay*` (a replay over the road), `memScrolls`, `T.mem`, `snd.memo`; a memory is earned where its first showing is marked seen: `dawnSeen` in `scEnd`, `roadSeen` in `journey.go`, `crestSeen` in `crestBegin`, `dawn4Seen` in `p4Step` |
| The story across the nights | `STORY` (the lines and captions), the crest: `crestBegin`, `crestSeen`, `dropW` (a fallen man's sword on night 4); night 4's dawn panels: `p4Step`; they run only when a night is entered the player's way (`setScene('play', { story: true })`) |
| The dawn's words and count lines | `endWords` |
| The powers (v0.27: a level is its power) | `TUNING.power`, `POWER_OF`, `powerCheck` (after the number moves: a level reached for the first time this night), `powerArrive` (what the moment shows), `powerStep`, `S.pw` (set in `newRun`; `at` says which are reached); LIGHT: `circled` (who carries a circle), `handR` (the hand's size, so judging and drawing agree), `circlesDraw`, and `handAhead` (how far a graze looks ahead for the hand: a bigger hand is useless unless the graze waits for it); FIRE: `fell` (a struck hand or pole falls him); VOID: a struck body goes through `disarm`; `balMove` stops any rise at FIRE and any fall at VOID; bullet time reads each mark again as it lands (`markFighter`, `releaseFall`); BLOOD's sparks: `heartsFlyDraw`; the dawn's first-time lines still read seals: `POWER_LINE`, `powerHeld`, `giftBegin`/`giftDraw`, `powerMark` (the card's glint); checks: `levels.mjs`, `powers.mjs`; film: `_film-levels.mjs` |
| The journey (the road) | the `journey` scene, `T.road` (stops, legs, drag), `roadDraw`, `jMoonDraw`, `jSealsDraw`, `jSeals`, `sealCard`; the rooftops are the fallback only |
| The first lesson | `lessonStep`, `lessonGo`, `lessonSay`, `LW` (its words), `T.lesson` |
| The title and pause | the `menu` scene: it draws whatever night `NT` holds, and `menu.render` switches to night 1 while it draws (his home), then back; the scrolls: `TUNING.title`, `bestSeal`, `scrollMake`, `titleScrolls`, `cordAt`; `T.pause`, the engine's `onPause` |
| The secrets (v0.19 marks, v0.26) | `MARKS`, `MARK_LINE`, `marksGot`, `marksBegin` (what a night earned, the first-time lines), `dawnSecrets` (light behind the dawn's moon, flowers round it), `roadLights`, `lightDraw`, `wreathDraw`, `flowerDraw` (a stop's decoration on the road), `S.struck`, `T.secret`, `T.mark`; nothing shows until earned |
| A memory's tellings (v0.21) | `TELL_WAY`, `tellOpen`, `tellBegin`, `tellNoteStep` (ANOTHER TELLING OPENS, the memory notice on the left of the dawn), `T.mem.tell` |
| The past at the reader's pace (v0.28) | `T.scene.read` (`lock`, `long`, `walk`, `mark`), `readPoint`, `pastHold`: a captioned panel waits for a tap or `long`; `PAST` and `STORY.past` are `[painting, caption]`. The scroll's replay: `memPlay*` shows the panels, then the present part (the sword drawn, the cut, the sheathe) through the first dawn's own code on a temporary run, guarded so it saves and earns nothing. Checks that walk a fresh night 1 dawn untouched hide behind frame caps (7500, 9000), not behind names; check: `pace.mjs` |
| The smith and what he wears (v0.29) | `SWORDS` (each sword: its files, length, rim), `SMITH` (the ladders as data: `[id, need]` a rung), `smithHeld` (seals counted over all nights), `rungOf`, `wornId`, the save's `wear.sword` (v12); the screen: the `smith` scene, `smithPanel`, `smithMarks`, `smithRows`, `T.smith`; in a fight the sword is `katPainted(G, exp, bare, D)` with `swordSc` (his katana is `KAT`, `KLEN`, `KPHI`); the line a cut draws is `drawTrail` (the finger's line, by the worn sword's ladder), not `drawBladeTrail`; assets `sword-<id>.webp`, `forge.webp`; checks: `smith.mjs`; film: `_film-smith.mjs` |
| The student's duel (v0.30, v0.30.1) | `S.duel` (`D`), set by `play.enter({ duel: true })` and made in `duelBegin`; `T.duel` (every number), `DPLANS` (his strings by stage), `DPL` (his three plates, capsules in his painting's pixels per pose), `DNEW`/`DNAME` (moves shown first, their names); his turn: `duelStep` (hooked in `step` after the hit-stop), `dTurn` (phases: idle, wind, strike, recover, knock, stagger, feint, tellK, crouch, leap, stage, drop, leave), `dBlow`, `dPlan`, `dKnife`, `dHit` (soft in lessons; else the night's `hurt`, whose last heart calls `duelLost`); the lessons: `dLessonOn`, `dPass`, `dAsk`/`dAsked` (what a lesson's opening asks), `dMoveOn` (after `lesson.tries` blows), `D.fightUp` (the beat that empties the bars, in `dTurn`'s `stage`); a stroke: `duelTest` (hooked at the top of `strokeTest`), `dFirst` (plate, blade, fist, pole, painted body along the piece), `dParry`, `dBounce`/`dExpose`, `D.kcut` (a knife-cutting stroke reaches nothing else), `D.armP` (ARMOUR FIRST rung in `duelStep` once the stroke ends), `dFeintT`, `dWhite`, `dPlateHit`, `dClang`, `dRed`, `dKill`, `dSpared`, `dKnifeCut`; the tap: `duelSlow` (hooked in `tryTrigger`); drawing: `duelWorld` (in `drawScene` after the men), `dPlateDraw`, `dTells`, `dTeach`, `duelHud` (bars, stage strokes, the line `dLine`), `duelCard` (in `play.render`); the man is drawn by `drawFig` posed by `e.pose` (read first in `fpn`) and `e.dka` (added in `fWeapon`), his window glint by `e.lead` (`leadOf`); the road: `duelRoadDraw`, `dRoadRect`, `journey.duel`; the save: `duels`, `duelSeen` (v13), `duelRec`, `duelStore`, `dPass`; the export: `duelLedger`, `dPick` (`T.duel.ledger`); checks read `geo.duel()` and set up with `geo.duelSet`; check: `duel.mjs`; film: `_film-duel.mjs` |
| Sound | `snd` (`ring`, `stamp`, `throw`, `tink`, `ping`); at dawn the main bus is quiet, so a dawn sound must be solo (`snd.quiet`) |
| The save | `E.save`, `saveVersion`, `migrate`; fields: `nights` (seals, bests), `last`, `lessonDone`, `dawnSeen`, `roadSeen`, `linesSeen`, `crestSeen`, `dawn4Seen`, `memGlow`, `bestBT`; older checks pin the version in `journey`, `marks`, `memories`, `night`, `road`, `smith`, `story`, `tellings`, `ways`, `verify-balance`, `verify-v43-save`, `verify-v56-save` |
| What the checks read | `geo` (the play scene's hooks: `spawn`, `act`, `calls`, `shots`, `toScreen`, `scene`, `place`, `art`, `herm`) |

## Traps

- A new field kept per night must be carried by `nightSave`, or `nightStore` drops it silently.
- The dawn's `D.boxes` is read by position in `powers.mjs`; anything new drawn at dawn keeps boxes of its own (`D.markBoxes`).
- Hooks added to `endBegin` and `drawEnd` sit on adjacent lines: two builds in flight will meet there at landing (keep both).
- The save version is pinned in `journey`, `marks`, `memories`, `night`, `road`, `smith`, `story`, `tellings`, `verify-balance`, `verify-v43-save`, `verify-v56-save` and `ways`.
- The duel's man is not in `S.fighters`: anything that walks the men (rims, `nearestSide`, bullet time's marks) never sees him; the duel draws, faces and judges him itself.
- A check that pins a man's state to `adv` must stand him outside his `rangeOf`: inside it the game starts his wind-up on the next frame and draws that, while the check's queries still see him walking (the v47 verifier's "walking halberdier").
- Pause ends a touch (`pauseNow` calls `closeHeld`), as a lift does.
- A check that boots many games should close each (`g.close()`) when its part is done; the run's last line names files that hold more than six open.

## Checks

`tools/checks/ronin/`: one file per feature; `_kit.mjs` boots a quiet night (`duel`, `put`, `shape`, `cut`, `into`, `tapStage`); `_road.mjs` finds a stop on the road. Run some with `node tools/checks/run.mjs ronin <name> ... --jobs 2`. The full suite takes eight minutes or more and fails under a shared machine: run it once, in the background, and never while a landing runs.

- A rule changed? Grep every check file for the old number and words; older checks pin rules in files you would not guess (`verify-balance.mjs`, `journey.mjs`).
- Every stroke rule needs one check with the finger left down: a real thumb rests on the glass.
- To sample a pixel: `geo.toScreen` times the canvas-to-window ratio. To see whether a man is drawn: render the same instant with and without him.
