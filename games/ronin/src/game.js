// Ronin v0.2, the rooftop duel: a lone ronin planted on a moonlit roof; they come at him from every side and he only cuts.
// Body cuts kill, a stroke on a blade in its swing parries, steel at any other time bites back. Clean kills bank focus on the
// shuriken; a tap spends it on bullet time, then the strokes replay at full speed, the sheathe, the click and the fall.
// Everything happens on a stage of TUNING.stage units (the round 8 sketch's), scaled to fit and with the world drawn out to
// every edge of the screen. Waves are built from a seed in setup; nothing in resolution is random.

import { makeRng, clamp, lerp } from './engine.js';

const TUNING = {
  bg: '#0a0709',
  stage: { w: 874, h: 402, ground: 326, ronin: 437, upper: 150, upperEnd: 140, fig: 1.18 }, // upper: how far above the ground the higher roofs stand
  // v0.22, the title's hanging scrolls (stage units): cord: from off the left edge [x, y] to the drying line's post top, sagging by sag; x0, gap:
  // the first scroll's x and the step to the next (six fit left of the moon); w, h: the paper; z: the character's box; seal: its size at the
  // foot; paper: its colour top to foot; stir: the sway's size (radians) and its rates (one per scroll, out of step)
  title: { cord: [-10, 90], sag: 16, x0: 32, gap: 45, w: 34, h: 84, z: 30, seal: 11, paper: ['#e6c69c', '#d2a676'], stir: [0.022, [0.71, 0.93, 0.62, 0.84, 1.02, 0.77]] },
  // v0.43, the turn-your-phone card, a hanging scroll (design units: the scroll's middle is x 0, the cord's top y 0): paper (x half-width, top, foot),
  // rollers (the rod's overhang past the paper, its height), the cord's two feet, the scroll's sway (radians, rate), the loop (seconds: its length,
  // when each stroke starts and ends: phone upright, arrow, its head, phone on its side, the words, the seal; held until `fade` and gone by `gone`),
  // the brush (width, dry streaks, ends: how much of the stroke is the loaded tip and how much the dragging tail), the phones' sizes and corner, the
  // words' size and spread, the seal's size, and what of the screen is sky (the night's red low in it)
  turn: { half: 138, top: 60, foot: 640, rod: [14, 14], cord: [46, 8], fit: [0.84, 24], sway: [0.006, 2], loop: 6.2, fade: 5.5, gone: 6.0,
    t: { up: [0.2, 1.05], arrow: [1.25, 2.0], head: [2.0, 2.45], side: [2.75, 3.6], words: [3.85, 4.5], seal: [4.5, 4.8] },
    brush: { w: 7, dry: 5, head: 0.04, tail: 0.3, rough: 0.12 }, up: [-34, 204, 80, 136], side: [18, 432, 136, 80], corner: 15, notch: 0.34,
    arrow: [[36, 152], [90, 178], [114, 252], [100, 322], [60, 366]], headLen: 40, headOpen: 0.5, words: [15, 0.12, -26, 548], seal: [52, 92, 552], grain: 240,
    sky: ['#0a0709', '#3a0914', '#a91d27'] },
  // v0.44, the friends' kit (screen px unless said). wait: a chosen star or the last answer shows this long before the card moves on; offers:
  // how often the dawn's strip may offer itself; pick: how many of the first question's chips at once; design: the scroll is laid out on a
  // screen at least this wide and this tall, scaled to the phone; scroll: its paper's side margin, widest, top and foot (design units);
  // chip: the chips' columns, gap, height; big: the third question's buttons; star: the card's stars (radius, step) and the small row under THANK
  // YOU; strip: the dawn's small card (width, height, its paper's distance from the safe area's left and top, a star's radius and its touch
  // each way, "not now"'s touch width, the heading line's middle below the paper's top); read: how long the card must have been fully drawn
  // to count as an offer;
  // about: the title's button, its gap from Sound, and its red dot's radius
  friends: { wait: 0.3, offers: 2, pick: 3, design: [700, 402], scroll: { side: 16, max: 860, top: 58, foot: 22 }, chip: { cols: 4, gap: 8, h: 58 }, big: { h: 112 },
    // ask: a question's screen (design units, below the paper's top unless said): the small stars' middle, radius and step, the title's and hint's middles, the chips' and big buttons' tops; foot: the bottom row's top above the paper's foot; next, send: those buttons' widths, between: the gap
    ask: { starY: 33, starR: 15, step: 50, title: 77, hint: 103, chips: 119, big: 124, foot: 66, next: 130, send: 120, between: 14 },
    star: { r: 36, step: 104, small: 17, smallStep: 46 }, strip: { w: 228, h: 66, left: 10, top: 6, r: 13, step: 44, no: 70, line: 15 }, read: 1, about: { w: 90, gap: 8, dot: 5 } },
  run: { secs: 60, hearts: 3, firstWave: 0.7, seed: 11, inv: 1.0 },
  over: { wait: 0.45, menuW: 128, menuH: 48, menuPad: 12, menuGrace: 0.12 }, // the end screen ignores taps this long, so a stroke in flight doesn't retry by accident; v0.11: the dawn's two buttons (again, journey), their size and distance from the corners, in screen pixels; menuGrace: the menu ignores taps this long after it opens
  pause: { w: 52, h: 44, pad: 10, top: 6, veil: 0.74, bw: 200, bh: 50, row: 62, cap: 21 }, // v0.11: the pause button top right (screen pixels from the safe edge), its veil, and its three choices' boxes; the dawn's two buttons share bw and bh
  card: { row: 40, icon: 34, cap: 15, w: 236, faint: 0.3, jsize: 28, jgap: 31, dawn: 64, dawnName: 48 }, // v0.11: the card of the seven seals (stage units): a row each, the icon, its name's capitals; the seals not held, this faint; v0.12.1: the journey's seal and the gap between a night's three (the painted seven need more than the old icons' 20 to be told apart); v0.12 B: the dawn's seal, and its name this far below its middle
  mark: { dawn: 36, side: 30, name: 27, cap: 10, at: 0.4, step: 0.32, stamp: 0.16, line: 0.3 }, // v0.19: the two marks (stage units): at dawn the place beside the seal their names keep (v0.26), the gap from the seal, the name below; when each is named after the seal
  // v0.26, the secrets. light: UNTOUCHED, a light from behind the moon (in moon radii): dodge brightens the land as it is painted (its strength at
  // the rim, gone by `reach`), bloom a pale veil gone by `bloomR`, the rim's thin line outside the moon's dark edge (`rim`: gap, width, alpha);
  // breath: how far it dims and over how many seconds. wreath: BLOODLESS on the road, the ring's radius over the moon's and its shadow; dawn:
  // the flowers round the dawn's moon, how many, their size, how far out, each one's opening and the gap between.
  secret: { dodge: 0.85, reach: 4.6, bloom: 0.5, bloomR: 2.4, rim: [3.4, 1.3, 0.95], breath: [0.07, 5.5], wreath: { r: 1.07, shadow: 3 },
    dawn: { n: 16, size: 28, out: 0, open: 0.34, gap: 0.09, light: 0.9, lit: { dodge: 0.3, reach: 1.9, bloom: 0.45, bloomR: 1.45, rim: [2, 3, 0.95] } } },
  // v0.4 B, the three ways. incense: the stick (stage units), its ember, smoke and ash; the last `last` seconds the ember brightens and pulses
  // at `pulse` Hz. dawn: seconds from the roof clearing (ash: the last ash falls; the bell; first light opening; the sheathe starts and runs at
  // sheRate; hud: the fight's HUD fades; cam: the view settles on the moon; brush; saint: the sky darkens first; lock: no skip before this),
  // and for a lost night (snap, cam, brush). ending: the brush's thresholds (score for strokes 1 to 4; the last earned may run part-way and
  // dry, if at least minPart), seconds per stroke and between, the text and each seal; crane: how far the roof sinks as the view rises;
  // zoom, moonDy: the moon grows and settles. moon: casualties for a full blood moon; endTint: the most of it left in the ending, so red ink
  // still reads; disc: the painted moon's radius over its file's half-width; keep: how many tinted moons are kept ready; depth: how much a deep colour
  // deepens the painted seas, seas: the painting's mean darkening, given back (v0.11.2). impact:
  // frames shown, at most perSec a second.
  incense: { len: 160, w: 8, last: 10, pulse: 0.6, ash: 3.5, drift: 52, rise: 24 },
  // v0.5: a lost night is the ronin's fall (lost: seconds from the last blow): the hit-stop; his katana flies (sword: from, landing) and
  // stands in the roof `swordX` behind him; he reels back `reel` stage units; kneels; the fighters back away `backDist` and fade (back);
  // he falls; the stick snaps (snap, over snapDur); the lanterns go out one after the other; then the view rises (cam) and the reveal.
  // lock: no skip before this; wake: the buttons wake this long after a skip or the last notice. If the fall's paintings won't load, he holds the reel and fades out over `fade` from the fall.
  dawn: { ash: 0.6, bell: 0.55, light: [0.65, 2.1], sheathe: 0.8, sheRate: 0.8, hud: [0.6, 1.3], cam: [1.9, 2.9], brush: 3.0, lock: 1, wake: 0.3,
    lost: { stop: 0.25, sword: [0.25, 0.85], swordX: 80, reel: 14, kneel: 0.95, back: [1.05, 2.3], backDist: 110, fall: 1.85, snap: 2.0, snapDur: 0.5,
      lanterns: [2.3, 2.65], lanternOut: 0.18, cam: [2.85, 3.75], brush: 3.8, lock: 1.5, fade: 0.4 } },
  // v0.5, the reveal: ghost (the whole character fades in, as a guide), then the black ink; beat: the pause before the way changes it; then
  // samurai (hold: how long the change holds the name back; the look itself is char, below), saint (dark: the sky darkening; per: each stroke's light;
  // stagger: between strokes' lights), ronin (still: the stillness), lost (grey: dulling to grey); then the name, `name` before the score.
  // v0.6: a night's strokes are spread evenly from 0 to its samurai score; a character of n strokes brushes in (4 / n) ** quick of the time
  // each (stroke, gap, the saint's stagger), a long stroke longer than a dot (half by count, half by length), so 15 strokes take as long as 月's 4.
  ending: { minPart: 0.15, quick: 1, ghost: 0.45, stroke: 0.45, gap: 0.12, beat: 0.15, text: 0.4, name: 0.45, seal: 0.32,
    samurai: { hold: 1.27 }, red: { fade: 0.7 }, fire: { rise: 0.8 }, saint: { dark: 0.45, per: 0.36, stagger: 0.24 }, ronin: { still: 0.6 }, lost: { grey: 0.7 },
    crane: 92, zoom: 0.1, moonDy: 12,
    // v0.41, the character at BLOOD and FIRE (dawnChar): zref: the dawn's character's size (stage units), the small ones' strokes scale by size / zref.
    // fire: creep: each stroke's ember edge starts [a stroke] apart and takes [base + per unit of its length] s; cracks: one every gap[0] + up to gap[1]
    // points along a stroke wider than minW, a slit of side (share of its width from the middle) running len[0] + up to len[1] across it, skewed
    // up to skew, a second short one with chance branch; glow: a crack's light (steady, breathing breathe, hot for cool s after the edge passes, rising
    // over ramp s); line: the widths of a crack's red halo, orange and pale core; edge: the ember edge (tail points of warm band, the band's widths,
    // the edge's own widths); sparks: each stroke sheds 2 + one a each 'each' points, rising rise[0] + up to rise[1], drifting drift, living
    // life[0] + up to life[1]; then 'extra' more over the character, one each 'every' s from 'from' s, round and round; r: core radius
    // (at least 2 on the phone); small: a small character's cracks and sheen are this much thicker, so they hold at a scroll's size. blood: wet: where the red has run to (from, over secs; the edge's ragged sway amp, its soft sheet of 'soft'
    // layers), sheen: the pale rim's offset and strength, glint: when it crosses (from, over) and how strongly; runs: up to T.wild.blood.drips, kept
    // 'apart' from each other, never from a stroke narrower than minW nor lower than the ground less 'low', nor in front of him (x from his, y
    // below his ground less 'above'); each starts as the wet reaches its height (plus 'lag', 'step' between them), grows grow[0] + up to grow[1] s
    // to len[0] + up to len[1], hangs a drop, then falls as the blade's drops do (T.wild.blood.fall) and splashes for splash s
    char: { zref: 257, small: 1.6,
      // v0.41.1: the moon's own cream behind the ink, the character's shape grown by grow stage px and blurred (k: device px to a glow px; soft: blur passes),
      // made once per stroke when the character is laid; each stroke's comes up with it (alpha a at full); pad: stage px round the character's square
      halo: { col: '#fdf0e1', a: 0.92, grow: 5.5, k: 4, soft: 2, pad: 14 },
      fire: { seed: 77, creep: [0.13, 0.55, 0.003], minW: 2.2, gap: [11, 14], side: 0.72, len: [0.55, 0.65], skew: 3, branch: 0.4,
        glow: { steady: 0.46, breathe: 0.14, hot: 0.6, cool: 0.45, ramp: 0.12 }, line: [4.2, 2.1, 0.9], edge: { tail: 12, band: [1.1, 5, 2, 0.9] },
        sparks: { each: 60, rise: [14, 22], drift: 12, life: [1.1, 0.9], r: [2.1, 1.2], extra: 22, every: 0.9, from: 3 } },
      blood: { wet: { from: 0.15, secs: 1.9, amp: [9, 6], soft: 3 }, sheen: { off: 2.4, a: 0.9 }, glint: { from: 1.2, secs: 2.2, a: 0.95 },
        runs: { minW: 3, low: 46, apart: 34, above: 110, x: [-54, 105], lag: 0.35, step: 0.2, grow: [1, 0.35], len: [15, 6], wide: 1.6, splash: 0.6 } } } },
  ways: { samurai: 7500 }, // the score that brushes the whole character (v0.6: night 4's; each night has its own, NIGHTS)
  // v0.46 (prd-v0.46), the oni masks. on: the whole look (the TUNE panel's switch); size: a mask against its handoff side; keep: how many worn masks are kept
  // prepared; every: one made ahead every so many drawn frames; inset: how far inside his outline (painting pixels) the red edge is left out; hold: kept clear of
  // it: round his fist, and along his weapon (radius, half-width, length); brow: SWORD's
  // trace [reach, how far above the eye, strength, and past his own head] in mask sides; jaw: how dark BLOOD leaves the jaw; eye: tilt (degrees), half-width r (ninja: his share),
  // glow [the halo, the wind-up's], swell in the wind-up; dark: how much of a mask the pass's dark leaves lit; wet: how much of it is laid over his melted
  // helmet's red; hand: the fist's ring; shadow: strength at SWORD and BLOOD, size, steps away from the ronin, how low it
  // reaches before it fades (shares of his height), px: its picture's pixels per painting pixel; haze: strength by level, at: each place's share, px: the melted
  // place's grain (screen px); n: its drifts of smoke; trunks: how far the forest's swaying
  // trunks fade with it; out: how long it takes to thin away at the night's end (s); mask: per kind A and B: [side, eye x, eye y] (512 px file); seat: per painting where that eye sits [x, y, tilt in degrees, scale]; fan: the demon's fan tip; lord: his lit edge [width, strength, colour]
  demon: { on: 1, size: 1.4, keep: 180, every: 2, inset: 4, hold: [52, 16, 420], brow: [0.42, 0.12, 0.85, 0.22], jaw: 0.72,
    eye: { tilt: 14, r: 3, ninja: 0.8, glow: [5, 10], swell: 0.5, col: ['#ff3a34', '#ff7a22'], core: '#ffe9a8', halo: ['255,20,30,0.6', '255,96,12,0.6'] },
    dark: 0.7, wet: 0.75, hand: { r: [3.4, 4.4], w: 1.2, col: '#f3dcb4' },
    shadow: { a: [0.34, 0.2], size: 1.4, off: 18, in: 0.5, feet: [0.6, 0.95], px: 0.07, col: '#3c0812' },
    haze: { a: [0.22, 0.6, 0.88], at: { pass: 0.6, palace: 0.6, theatre: 0.6 }, px: 7.4, smoke: 0.8, n: 26, trunks: 1, out: 0.9, col: [[0, 'rgba(40,2,4,0.5)'], [0.62, 'rgba(150,24,14,0.45)'], [1, 'rgba(214,74,30,0.5)']] },
    fan: { point: [47, 523], raise: [155, 167] }, lord: [0.8, 0.8, '#e0663c'],
    mask: { swordsman: [[201, 262, 288], [196, 282, 256]], spearman: [[210, 157, 191], [208, 152, 181]], ninja: [[143, 352, 282], [143, 262, 212]], brute: [[203, 294, 230], [204, 282, 218]], armoured: [[201, 275, 256], [212, 307, 243]], heavy: [[220, 213, 299], [230, 190, 249]] },
    seat: {
      'ninja-run-1': [680, 303, 0], 'ninja-run-2': [676, 292, 0], 'ninja-tell': [581, 251, -6], 'ninja-strike': [760, 305, 2], 'ninja-reel': [293, 295, -41],
      'swordsman-guard': [534, 163, -2], 'swordsman-walk': [538, 162, 0], 'swordsman-tell': [518, 155, -6], 'swordsman-strike': [852, 384, 6], 'swordsman-reel': [303, 169, -54],
      'spearman-guard': [607, 245, 0], 'spearman-walk': [482, 270, 0], 'spearman-tell': [462, 235, 0], 'spearman-strike': [686, 395, 30], 'spearman-reel': [361, 212, -25],
      'brute-guard': [611, 167, -2], 'brute-walk': [563, 158, 0], 'brute-tell': [482, 171, -10], 'brute-strike': [769, 396, 8], 'brute-reel': [668, 196, 24],
      'armoured-guard': [609, 218, 0], 'armoured-walk': [590, 200, 0], 'armoured-tell': [550, 184, -2], 'armoured-strike': [688, 200, 14], 'armoured-reel': [305, 180, -46],
      'heavy-guard': [569, 141, 0], 'heavy-walk': [578, 120, 0], 'heavy-tell': [616, 122, -2], 'heavy-strike': [604, 208, 18], 'heavy-reel': [285, 141, -28],
    } },
  moon: { endTint: 0.45, disc: 0.992, keep: 6, depth: 1, seas: 0.07 },
  // v0.10, the balance: one number a night, up toward void, down toward fire. acts: what each act on a man moves it by (sent home +2; a parry +1,
  // once for each man; v0.11: CUT down -1, BEHEADED -2, BUTCHERED -3; a kunai cut from the air nothing); v0.14.3: every CUT counts, at any depth
  // (a cap on it left the number no way back down after a mistaken disarm); v0.11.3: a parry no higher than it, only the hand carries it on up. lead: how far his look
  // has come toward the first step as the number reaches it; ease: seconds his look takes to move one step; still: how much stiller the sash
  // hangs at the third step of void; trail: the red trail's length behind the blade (s); spray: how much more red (fire) or less (void) a cut
  // sprays; name: the level's name brushed top centre: in, hold, fade (s)
  balance: { acts: { disarm: 2, parry: 1, mark: 0, cut: -1, behead: -2, butcher: -3, deflect: 0 }, lead: 0.45, ease: 0.5, still: 0.85, trail: 0.32, spray: 0.45, name: [0.25, 1.1, 0.6] },
  // v0.27 (prd-v0.27), the levels are the powers, each from the first time the night's number reaches it, to the night's end. heart: BLOOD's
  // hearts, all given back at once (v0.38: as he eats, below); pop: a heart's swell as it fills (s). circle: LIGHT's circle on a weapon hand: r, its radius (the hand's target, T.hand.r, half again); grow: how long it takes to come
  // (s); a: its strength; spin: its broken rim's turn (rad/s).
  // line: the dawn's line under the seal the first time a seal is earned: capitals, below the seal's name, the gap between its two lines (a
  // long one is broken), [after the seal is pressed, brushing in] (s)
  power: { heart: { pop: 0.45 }, circle: { r: 24, grow: 0.45, a: 0.85, spin: 0.6 },
    line: { cap: 12, below: 20, gap: 14, at: [0.35, 0.9] },
    // v0.38, BLOOD's hearts from a heart he eats: secs, the whole moment (real s); crawl: the world's speed while it plays; lift: the heart rising
    // off the fallen man; fly: by then it is in his fist at his mouth; feed: the hearts fill; beats: its two beats [at, at] (s); r: its size
    eat: { secs: 0.9, crawl: 0.06, lift: 0.18, fly: 0.42, feed: 0.66, beats: [0.1, 0.3], r: 6.5 } },
  // v0.38 (prd-v0.38.md), the second button beside the shuriken: fill, what each of its side's acts adds (mercy: disarm; blood: behead, butcher);
  // gap: screen px between it and the shuriken's (its square is the shuriken's size); hs: the hit-stop as it is used; ring: the ring going out
  // from him (s, stage units); stasis: how long the men stay stopped (s, waits while bullet time is open); corrode: how long arrivals still
  // melt (s), and melt: how long a man's plates take to run off him (s, a look)
  power2: { fill: { disarm: 1 / 6, behead: 1 / 5, butcher: 1 / 3 }, gap: 6, hs: 0.08, ring: [0.6, 520], stasis: { secs: 4 }, corrode: { secs: 5, melt: 0.8 } },
  // v0.34 (prd-v0.34), the deep looks (sizes in stage units; colours and widths as the sketch, docs/games/ronin/sketches/looks2.html, has them).
  // on: 0 switches them all off (the checks' baseline); faint: how much of BLOOD's rim and LIGHT's edge is there at the first level (SWORD,
  // WIND), part of it before; ring: his outline grown, in layers [colour, grown by, raised by]; edge: lines along the blade's edge drawn under
  // the blade [width, colour], and over it (top). blood: coat, the blade's red; drips, fall (units/s²), per (s); mist: its strength, size, drift, speed.
  // fire: the flame is baked per pose as a loop of n frames at fps, in cells of cell units (cut into colour steps at 1 unit), from particles shed
  // from his outline (tops, a share from his sides: side) that rise (up), sway (curl), live (life s), stretch into wisps (str) and narrow
  // with height (bias, from y0 up over span units); lut: the steps [from, to, colour, shown in front]; fringe: the steps' strength over his
  // edge, kept off his body further in than inset units; box: the flame's room beyond his outline (sides, above, below); burn: the ring on his outline, eaten by gaps that crawl up it (gap: their tile's width and height, the height it climbs a loop, and
  // the gaps' size, units); live: the
  // particles off his blade and sleeve in a cut (cap, per 1/30 s at most); embers; glow: the blade's dull red; blend: a new pose's flame
  // takes over in this long (s). light: motes, how far they rise, their period; cut: the line where his blade's tip went, held and gone (s), kept
  // while cutting for keep (s). void: the vertical line behind him [width, colour]; beam: its widening (degrees), half-width at the guard, how far it
  // is drawn and its light fades, in (s), hold after the cut, out, kill (the oldest's fade when a fourth comes), at most max at once,
  // the ghosts that follow it through a cut (their alphas, gap s, the share of its length they reach)
  wild: { on: 1, faint: 0.35,
    blood: { ring: [['#2a0408', 3.6, -1.1], ['#ff2a22', 2.6, -1.4], ['#ffc4b8', 1.3, -1.6]], edge: [[4, 'rgba(40,4,8,0.55)'], [2.4, 'rgba(255,60,50,0.9)'], [0.9, 'rgba(255,200,190,0.95)']],
      coat: 0.82, drips: 4, fall: 120, per: 1.5, mist: 0.75, mistR: [62, 15], mistX: 70, mistT: 0.12 },
    fire: { n: 16, fps: 15, cell: 2, seed: 4242, up: 1.5, curl: 1, life: 1.1, str: 3.6, tops: 8, side: 0.35, bias: 0.2, y0: 124, span: 100, warm: 2, bakeEvery: 3, bakeSlow: 30, near: 1.2,
      lut: [[0.09, 0.14, '#c8162a', 1], [0.14, 0.2, '#ff7a30', 1], [0.2, 0.27, '#fff0b8', 1], [0.27, 1.01, '#07030a', 0]], fringe: 0.5,
      burn: [['#d8301e', 3.6], ['#ffe9a0', 2.4]], gap: [128, 24, 8], live: [24, 6], embers: 10, glow: [3.4, 'rgba(210,30,40,0.4)'], blend: 0.2, box: [14, 70, 4], inset: 5,
      // v0.37, the fallen burn (burnStep, burnDraw): his pieces fade out over dur (s) under black flame shed for emit s at rate a second from
      // seeds in his painting (pts of them a pose, found as its mask is built), each living life (+ up to 0.4 more of it), radius r[0] + up to r[1],
      // rising at rise, and none living past gone (s from the cut); tall: each is drawn this many times as tall as wide, a tongue rising from
      // where it is; follow: the share of its piece's flight it keeps, spread: its own drift (units/s); glow: his pieces' lit edge as they burn
      // (screen px of blur, in the fringe's orange); ember: the share that are black embers with a lit rim instead
      fall: { dur: 0.8, emit: 0.6, gone: 0.95, rate: 90, life: 0.36, r: [7, 5], tall: 1.6, follow: 1, spread: 6, rise: 60, glow: 7, pts: 48, ember: 0.08, cut: 0.4 } }, // v0.37.2: cut: a burning man's pieces can be cut only this long (s) after he is felled, while still mostly drawn
    light: { ring: [['#c9b88a', 3.4, -1.1], ['#fff1c8', 2.4, -1.3], ['#ffffff', 1.2, -1.5]], edge: [[4, 'rgba(120,100,60,0.35)'], [2.3, 'rgba(255,238,190,0.95)'], [0.9, '#ffffff']],
      top: [1.2, 'rgba(255,252,235,0.95)'], motes: 7, rise: 70, per: 3.2, cut: [0.08, 0.42, 0.5] },
    void: { ring: [['#aac4e6', 2.8, 0], ['#ffffff', 1.4, 0]], edge: [[3, 'rgba(120,150,200,0.35)'], [1.3, '#ffffff']], top: [1.3, '#ffffff'],
      line: [[3.2, 'rgba(120,150,200,0.22)'], [1.1, 'rgba(255,255,255,0.85)']],
      beam: { deg: 5, w0: 1.6, far: 1500, len: 900, in: 0.08, hold: 0.5, out: 1.2, kill: 0.15, max: 3, ghosts: [0.5, 0.34, 0.2, 0.1], gap: 0.04, ghostLen: 0.3 } } },
  impact: { frames: 2, perSec: 3 },
  focus: { perKill: 1 / 6, kunai: 0.5, pole: 0.5, whiff: 0.1, fizzleKeep: 0.4 }, // kunai, pole: share of a kill's focus
  // the acts' points (A4; v0.11: cut, behead, butcher), a disarm, a parry, a kunai cut from the air; the chain multiplies by 1 + chainStep per clean
  // action in a row, up to chainCap actions; full: points for a kill once the shuriken is full
  score: { cut: 25, mark: 25, behead: 40, butcher: 60, disarm: 60, parry: 10, deflect: 8, chainStep: 0.1, chainCap: 20, full: 5, chainTop: 18 }, // chainTop: the multiplier's top, under the incense
  // v0.11, how a kill is named: BEHEADED when the stroke's line runs through his head (head: its radius, stage units at an adult ninja's size,
  // round the point between his eye and the back of his head) or this close to his neck (neck) at least neckAng (radians) across his body's
  // axis, and passes clear of his chest (chest: its radius, the body's mark in bullet time); CUT otherwise. w: a drawn fighter's half-width (his own units). butcher: after a killing stroke his
  // falling body can still be cut for `window` seconds from the last cut (each further cut holds him `hold` seconds, the clock stopped,
  // and throws his pieces `jolt` units a second apart); the third stroke on one man is BUTCHERED
  kill: { w: 9, neck: 7, neckAng: 0.7, head: 9.5, chest: 10, window: 0.6, windowSame: 1.5, hold: 0.14, jolt: 60, turn: 110, turnGo: 24, turnSee: 10, turnStraight: 0.8, near: 26, callHold: 0.2 }, // v0.24: turn (degrees), turnGo (least travel before it), turnSee (how far back the path must have come to judge it): a turn within one touch is a new cut on a falling body; v0.24.1: turnStraight: a leg whose ends are nearer than this share of its length is a curve, and its end no turn (a loop is not a scribble); near: how close a later leg of the same touch must come back to where he was cut; windowSame: the time it is given between such cuts (window: a new touch's); callHold: the age (fully inked) his call-out is held at while it shows the empty third place
  // the weapon hand (A1): r: the disc round his grip (stage units); show: a debug ring on every hand (off when shipped)
  // look: a stroke grazing his body's near-miss halo while still heading for the disc (within this far along it) waits to see if it reaches it;
  // wait: a thumb that pauses there that long (s) cuts him after all; big (v0.32): the disc on the kinds in bigOn (the armoured samurai and the
  // heavy, whose fists sit close to helm and chest), and LIGHT's circle on them grows by as much
  hand: { r: 16, look: 72, wait: 0.1, show: false, big: 20, bigOn: ['armor', 'heavy'] },
  // v0.14.1: a thrower whose kunai was cut goes home at the stroke's end or this long (s) after the cut, whichever is first: past a fast stroke kunai-to-man, well under his 0.7 wind-up
  parryHome: 0.2,
  // a disarm: reel: seconds he clutches his wrist; push: how far he reels back (units/s); speed: his run off the roof; up, fly: the weapon's
  // throw (upward and along the stroke, units/s); spin: its turn (rad/s); stay: seconds it stays stuck in the roof; sink: how deep its tip goes in
  disarm: { reel: 0.42, push: 70, speed: 330, up: 330, fly: 150, spin: 15, stay: 5, sink: 4 },
  hit: { back: 90, vy: 230 }, // a blow that lands: he springs back this far (stage units), with this upward speed, then comes in again with a full tell
  call: { life: 0.5 }, // a call-out's life (seconds): it holds, then dries away over its second half (a disarm's lasts a quarter longer)
  // body, limb, bruteBody: the near-miss halo of a drawn fighter at v0.3's size (scaled with him); core, coreBig (brute, heavy), arm: the drawn
  // torso's and arm's half-widths in his own units: a stroke crossing them truly crosses him
  cut: { body: 25, edge: 15, limb: 21, bruteBody: 10, core: 8, coreBig: 2, arm: 5, kunai: 13, step: 12, climbShow: 6, paint: 14, kunaiHit: 5, kunaiParry: 10, steel: 6, plate: 2, view: 24, underShu: [60, 160], trailCap: 700, whiffLen: 45, duelMiss: 30 }, // radii in stage units; step: the longest piece a stroke is judged in; paint: how far outside a painted ninja a stroke still cuts him; kunaiHit: a stroke this close to the painted kunai in his fist crosses it, and is steel; steel, plate (v0.8): this far outside a painted weapon's steel, or a painted plate, still meets it; view (v0.11): a thrower winds up only this far inside the screen's edge; view (v0.11): a thrower winds up only this far inside the screen's edge
  ronin: { sori: 3.4, rearHand: 11.5, roll: 3, rollRate: 34 }, // sori: how far the katana bows (edge outside); rearHand: the back hand's distance from the front hand along the grip; roll: the turn rate (rad/s) that turns the edge to lead a cut; rollRate: how fast he rolls the wrist
  parryLead: 0.6, // the swing (the parry window) starts once this share of his wind-up is done, as his blade glints
  kunaiLead: 0.2, // v0.10.1: a ninja's kunai: his window opens at this share of his wind-up instead
  exposed: { kunai: 0.3, katana: 0.5, halberd: 0.7, nodachi: 0.7, club: 0.7, armor: 0.6, heavy: 0.8 },
  attacks: { // wind: the tell; strike: the blow; hit: when in the blow it lands; range: where he starts it, from the ronin
    punch: { wind: 0.45, strike: 0.16, hit: 0.06, range: 34 }, kick: { wind: 0.55, strike: 0.2, hit: 0.08, range: 46 },
    slash: { wind: 0.65, strike: 0.22, hit: 0.09, range: 60 },
    sweep: { wind: 0.85, strike: 0.3, hit: 0.12, range: 150 }, slam: { wind: 0.85, strike: 0.26, hit: 0.13, range: 56 },
    cleave: { wind: 0.95, strike: 0.28, hit: 0.13, range: 92 }, throw: { wind: 0.7, strike: 0.2, hit: 0.09, range: 250 },
  },
  // attack, walking speed (plus up to `jitter` more), size against the ronin's figure (grown men: a drawn swordsman's head at the ronin's shoulder;
  // the painted ninja's size is paint.ninja), the steel he carries; vary: each man is up to this share bigger or smaller than his kind
  fighters: {
    throw: { atk: 'throw', speed: 112, size: 1, w: 'kunai' }, // v0.11: every ninja throws; none leaps at the ronin
    slash: { atk: 'slash', speed: 112, size: 1.62, reach: 1.1, w: 'katana' }, spear: { atk: 'sweep', speed: 100, size: 1.62, reach: 1.1, w: 'halberd' },
    brute: { atk: 'slam', speed: 70, size: 1.9, reach: 1.41, w: 'club' }, armor: { atk: 'slash', speed: 92, size: 1.62, reach: 1.1, w: 'katana' },
    heavy: { atk: 'cleave', speed: 78, size: 1.8, reach: 1.32, w: 'nodachi' }, jitter: 30, vary: 0.03,
  },
  move: { gravity: 900, climb: 1.05, climbOff: [74, 17], climbAt: [0.28, 0.84], apart: 60, apartGap: 1.2, apartPace: 60, kunai: 330, walkHigh: 130, runBeam: 215, hopVy: 175, hopVyJit: 40, hopGap: 0.22, hopGapJit: 0.3,
    recover: 0.5, recoverJit: 0.15, throwRest: 1.1, throwRestJit: 0.5, knock: 270, knockUp: 200, knockRest: 0.7, stagger: 0.7,
    rush: 430, reach: 14 }, // rush: the lunge of one who saw you exposed; reach: how far past his attack's range a blow still lands
  // step: each mark after the first scores this much more than the one before; noBlood: everyone on the roof disarmed and nobody cut (at least allMin)
  // v0.32: grace: for this long (s) after bullet time has resolved nothing hurts him (a blow that would land is wound up again; a kunai passes)
  bt: { grace: 0.5, speed: 0.2, rest: { click: 1.18, end: 1.5 }, fall: { hold: 0.45, slow: 0.16, end: 1.5 }, // v0.43: the replay's own times: the sheathe's click and the release; the fall's held beat, its slow speed and its end
    secs: 5, ramp: 0.35, body: 20, paint: 9, bruteBody: 6, kunai: 4, steel: 3, minStroke: 30, replay: 0.24, replayMany: 0.15, allBeat: 0.3, step: 20, noBlood: 300, allMin: 3, // allBeat: the pause once everyone is disarmed
    lit: { col: '#46f0ff', w: 1.5, edge: 1.2, dark: 'rgba(6,8,18,0.75)', under: 3.2, fill: 0.13 },
    // v0.37: the shuriken is the button: a square of `size` screen px round it (kept inside the safe area, `gap` px below the hearts), and its line
    // (`word`, `below` stage units under its middle; the square grows down to `low` more if the letters would fall outside it) on the button too
    shu: { size: 72, gap: 3, word: 'TAP', below: 31, low: 5 } }, // v0.25.1: what would end it, lit at its true size: each edge's whole capsule (the faint band, a thin bright rim on a dark one) and a bright line down each blade and club
  thrower: { minSeen: 1.6 }, // v0.37.1: at least this long (s, his own time) from when he can first be struck and disarmed, on screen, to his first kunai leaving his fist
  tap: { px: 14, secs: 0.4, hold: 0.3 }, // hold: a cancelled touch is kept this long, then closed without a cut, a miss or a tap
  hitstop: { kill: 0.07, parry: 0.05, clank: 0.1, hurt: 0.1, kunai: 0.05, disarm: 0.06, clang: 0.07 },
  // the paintings (v0.3): ronin, ninja: stage units per painting pixel (150 and 110 units tall); kunai: grip to tip; blade: the katana from the
  // tsuba; reach: how far his hands follow the finger from the pose's grip; smear: how long the last
  // pose's ghost shows after a snap; bob: his breath; sink: his soles below the roof's ridge line; climbK: a painted climber starts this much lower
  // (he is taller); cell: the hit test's grid, painting pixels; wait: seconds the menu waits for the paintings; cloth: the sash tails (cosmetic);
  // sash: their weight, the breeze and its flutter (stage units per frame squared), the pull toward hanging, the damping per frame, how far
  // the free end lags a moving hip (0 none, 1 all), and how far above the hip they may rise (stage units), and how
  // straight a joint stays (the distance across it, in segments); snap: a hip move larger than this (stage units) is a change
  // of painting; kick: how hard a cut flings the free end back (stage units per frame);
  // runLift, runSink: the run pair is placed by the kunai fist, so it holds still: run-1's soles are drawn this far above the roof and run-2's
  // trailing toe this far into it (stage units)
  // katW: the painted katana's width against its length (1: as painted), so it reads as broad as v0.3's drawn blade; katRim: its dark edge
  // (stage units), so the pale steel holds its shape over the moon; katRoll: the narrowest the blade gets as the wrist rolls it over
  paint: { ronin: 0.161, ninja: 0.175, runLift: 10, runSink: 8, kunai: 24, blade: 82, reach: 6, smear: 0.035, bob: 0.006, sink: 3, climbK: 1.45, tip: 22, cell: 8, wait: 4, cloth: true,
    sash: { grav: 0.25, wind: 0.1, flut: 0.05, spring: 0.1, damp: 0.86, lag: 0.3, rise: 5, bend: 1.75, snap: 5, kick: 2.5 },
    katW: 1.18, katRim: 0.5, katRoll: 0.25,
    // v0.9, the end of a stroke: hold: the blade stays where the finger lifted (seconds); back: then he returns to guard, eased; ghost: the cut
    // pose fades out over this as the guard comes in; win: the finger's speed at the lift is measured over its last this-many seconds; a flick
    // (faster than fast, stage units a second) carries on along its line by its speed times k (k grows with speed to kMax, kMax at ref), at most far
    release: { hold: 0.25, back: 0.35, ghost: 0.16, win: 0.06, fast: 450, k: 0.05, kMax: 0.06, ref: 900, far: 40, trail: 0.06, turn: 36 },
    // v0.8, the other five painted: five: each man's height in his guard (stage units, before his few percent); wlen: his weapon from the fist
    // to its tip (stage units), as long as v0.4's drawn one reached, so his steel sits where it did; trail: the strike's sweep (seconds)
    five: { slash: 145, spear: 150, brute: 175, armor: 150, heavy: 170 }, wlen: { slash: 88, spear: 180, brute: 104, armor: 88, heavy: 150 }, trail: 0.16, sashW: 14, cap: 30 }, // sashW: the half-width of the armoured samurai's red sash and the heavy's orange one (painting pixels), drawn: the surest place to cut him; cap (v0.32.1): the butt cap of a sword's painted grip (piece pixels), kept at the end when the grip is carried back to the rear fist
  // v0.39, the men's walk (Art Pack 57): his three walking paintings played 1, 2, 3, 2, a painting to each half step of ground he covers
  // (his hops too, so his legs keep going); hold: he walks on this long (s) after he last moved, so a man edging along a queue does not flicker
  // to his guard; stride: that ground against his painted step (1: the feet keep pace with the ground); bob: how
  // far the passing painting (2) is drawn higher (stage units; drawn only: nothing judged moves)
  walk: { stride: 1, bob: 2, hold: 0.15 },
  perfLog: { on: true, slowMs: 25, busy: 6, gapMs: 250, skipSecs: 1, bin: 0.5, bins: 240, reWin: 3 }, // reWin (v0.11.1): frames after a repaint of the dark its cost is looked for in; the phone's frame time, written on the night's ledger line (read only: never feeds the game)
  // v0.6, 風: the first gust (night seconds), each gust's length and the still air between (s); show: a gust blows this long, seen, before it
  // bends a kunai; ramp: its rise and fall; bend: the most a kunai's path bows at mid-flight (stage units, rising into a headwind, dropping
  // with a tailwind); shift: the share of that by which it arrives higher or lower; speed: a tailwind's share faster (a headwind's slower);
  // sash: how hard a gust streams the ronin's sash; lantern: how far a full gust swings a lantern (radians); streaks: wisps drawn in a gust
  wind: { first: 4.5, len: [3.5, 5.5], gap: [2.5, 4.5], show: 0.6, ramp: 0.7, bend: 0, shift: 0.35, speed: 0.15, sash: 0.35, lantern: 0.32, streaks: 26 }, // v0.37: bend 0: the gusts touch no kunai (no bow, no change of speed): night 2's fly straight; 30 bent them before
  // v0.6, 影: when each lantern goes out (night seconds) and which of those times each of the six lanterns takes (left to right; the outermost go first); gutter: it flickers
  // this long first; die: it fades over this; max: the dark's darkness; mid: the moonlit middle, clear to [0] and dark from [1] (stage units
  // from the ronin, measured at midUp above the roof, heights stretched by midY); pool: a lit lantern's light, clear to [0], gone at [1]; cell:
  // the dark's grid (stage units)
  shadow: { out: [5, 12, 19, 26, 33, 40], order: [0, 2, 4, 5, 3, 1], gutter: 0.6, die: 0.5, max: 0.93, mid: [135, 215], midUp: 70, midY: 1.3, pool: [55, 120], cell: 6 },
  // v0.32: fodder: throwers added to every wave after the opening on the nights in fodderOn, walking in from the edge (drawn from a second
  // generator, so the night's own men are unchanged); fodderSeed: that generator's seed, mixed with the night's
  waves: { gap: 4.4, gapStep: 0.12, gapMin: 2.6, gapJit: 0.4, size: 5, sizeLate: 6, late: 10, count: 60, fodder: 1, fodderOn: [3, 4], fodderSeed: 7919 },
  // v0.32: a man who climbs or drops comes down at least his range plus clear (stage units) from the ronin, kept in view (keep: inside the
  // view's edges); rest: no wind-up sooner than this (s) after he can first be touched
  arrive: { clear: 30, keep: 40, rest: 0.4 },
  // v0.7, the first lesson: dx: where a lesson's ninja stands (stage units from the ronin), guard: where he stands with his kunai held out
  // (clear of the ronin's blade); sword: where lesson 2's swordsman stands (v0.37.2: his whole blade is in clear air between him and the ronin, with room for a thumb's stroke across it); ph: the run painting he is held in then (the one with a foot on the roof); glint: the share of his wind-up he starts from in lesson 4; slow: lesson 4's speed
  // once `misses` blows have landed at full speed; ring, let, wrong, kr (v0.10.2): seconds the held kunai waits before a ring leads the eye to it, then before it is let go, the wrong strokes that let it go, the ring's radius; tries: strokes on his hand or body before his blade has stopped one (and blades stopped again) before lesson 2 moves on; hint: [seconds, taps elsewhere] after which lesson 5 names the shuriken and rings it larger; star: where lesson
  // 5's three stop (stage units from the ronin) and how fast they come; read: the least time a line is shown before the next replaces it;
  // brush: how long a line takes to brush in; fade: the dimming between steps; next: the pause after a pass; end: "now the night" holds this
  // long; cap, y: the lettering's cap height and line (stage units); stand: the share of his wind-up lesson 5's men are held at (short of the glint)
  lesson: { ghost: [1.4, 0.45], dx: 125, guard: 185, sword: 180, ph: 4, glint: 0.8, slow: 0.67, misses: 3, throw: 210, hold: 110, lean: 1.3, tries: 3, hint: [5, 3], ring: 5, let: 15, wrong: 3, kr: 20, star: [125, 125, 235], run: 200, read: 1.1, brush: 0.4,
    fade: 0.45, next: 1.1, end: 1.6, cap: 17, y: 80, stand: 0.15 },
  // v0.13, the journey is the road (Art Pack 40): w, h: the painting in its own units (its height fills the screen's); stops: left to right,
  // one per night and then those not yet reached (drawn as faint marks): at: his feet on the road; leg: the road walked from the stop before,
  // traced on the painting, [x, y, seen] (seen 0: behind a rise, he fades there); past: the painting of the place from his walk out, brushed in
  // the first time he arrives, and its line. moon, word: their height above his feet; seals: the first seal's middle from his feet, the gap is
  // T.card.jgap; hit: a stop's target [half width, top above his feet, below]. walk: his pace (units/s), max: the longest walk (s; a longer one
  // is quickened), cad: strides a second, fig: his size (1: the rooftop's), glow: the light about him (its reach at size 1, its strength), follow: how fast the scroll keeps up with him (1/s), lead: where he
  // is kept across the screen, walking right; rest: his stop's place across the screen on entering; slop: screen px a touch may move and
  // still be a tap; glide: how fast a flung scroll slows (1/s), fling: its fastest (units/s), catch: a touch on a scroll moving faster than
  // this only stops it; show: the painting's [in, hold, out] (s), per: v0.45: it holds at least this for each letter of its line; veil: how dark the road goes behind it; v0.14: a walk tapped while his
  // stop is within edge screen px of the screen's side (or off it) first brings the scroll to him, this fast (1/s)
  road: { w: 1903, h: 402, stops: [
    { at: [172, 321] }, // 月 the hermitage by the waterfall
    { at: [378, 361], past: ['past-road-2', 'I CAME THIS WAY ONCE.'], // 嵐 the forest
      leg: [[172, 321], [195, 323], [218, 327], [236, 333], [247, 342], [256, 352], [272, 360], [296, 366], [325, 367], [352, 364], [378, 361]] },
    { at: [548, 302], past: ['past-road-1', 'THE WIND REMEMBERS ME.'], // 影 the pass, by the lantern under the bridge
      leg: [[378, 361], [410, 358], [440, 355], [470, 351], [500, 346], [520, 340], [540, 333], [560, 326], [575, 318], [582, 313], [579, 309], [570, 307], [560, 305], [548, 302]] },
    { at: [935, 347], past: ['past-wilderness', 'THE ROAD BACK IS THE SAME ROAD.'], // 道 the road down to the village
      leg: [[548, 302], [560, 305], [572, 308], [583, 313], [596, 321, 0], [640, 341, 0], [672, 356, 0], [686, 364], [700, 372], [720, 379], [740, 385],
        [760, 391], [778, 397], [795, 395], [812, 388], [840, 378], [870, 368], [900, 358], [920, 352], [935, 347]] },
    { at: [1185, 232], past: ['past-gate', 'THEY LOWERED THEIR EYES AS I MARCHED OUT.'], // 門 the city gate (v0.31)
      leg: [[935, 347], [965, 355], [995, 367], [1025, 375], [1060, 367], [1095, 352], [1120, 340], [1130, 325], [1133, 310], [1140, 295], [1160, 285], [1185, 276],
        [1202, 265], [1210, 252], [1205, 242], [1192, 236], [1185, 232]] },
    // 殿 the palace (v0.36): from the gate on through the town, past the city's heart (its small unlit moon at 1380, 218), up the winding
    // road's foot below the palace's walls (there, where the road comes out from the houses, its moon, word, seals and memory's scroll stand
    // clear of the road's buttons at its right end). Listed before the heart, so the stops a night stands on stay the first in the list (stop i is NIGHTS[i])
    { at: [1688, 184], past: ['past-hall', 'MY LORD GAVE THE ORDER FROM THAT SEAT. I BOWED, AND WENT.'],
      leg: [[1185, 232], [1200, 222], [1226, 226, 0], [1262, 229, 0], [1301, 231], [1325, 227], [1361, 222], [1380, 218], [1408, 220], [1439, 215], [1460, 207],
        [1478, 196], [1530, 190, 0], [1600, 186, 0], [1650, 186, 0], [1688, 184]] },
    // 座 the theatre (v0.42): the city's heart, on the walk from the gate to the palace (the palace's leg passes through it); listed after the
    // palace so each night keeps its place (stop i is NIGHTS[i]); it has no leg of its own: roadPath walks the one road between any two stops
    { at: [1380, 218], past: ['past-theatre', 'THAT NIGHT NO ONE TURNED TO LOOK AT ME.'] }],
  moon: 98, word: 52, seals: [34, -12], hit: [50, 140, 24], walk: 100, max: 5.5, cad: 1.7, fig: 0.72, glow: [46, 0.3], follow: 2.5, lead: 0.42, rest: 1 / 3,
  slop: 8, glide: 4.5, fling: 1800, catch: 80, show: [0.85, 1.6, 0.55], per: 0.055, veil: 0.6, bring: 9, edge: 36 },
  // v0.12, night 1 at his hermitage (Art Pack 38). k: stage units per painting pixel; row: the painting's ground line, set on the stage's
  // ground; open: the shelf's clear span (stage x) against the sky (the cliff and his home stand right of it; v0.12.1: a man may wind up beyond
  // it too, lit by his lamp, rim; a climber on the left comes up no further out than its start); rock:
  // where a man stands on the far-left rock (x, its top); ledge: on the ledge above his home (x, its top), hidden by the cliff right of hide;
  // climbR, landR: where a man climbs up or lands right of the ronin (v0.12.1: as far from him as on the left); falls: the pale water's two legs [x0, y0, x1, y1], how fast its shimmer
  // runs down (stage units/s) and how strong; mist: puffs at its foot (count, span, line, radius, drift, strength); lamp: [x, y, radius,
  // strength] for the lit room and the lantern, flick: how much they flicker; tint: the painting in bullet time (v0.12.2: the flat far mountain is gone; the painted cliff and sky stand alone)
  herm: { k: 874 / 1536, row: 527, open: [104, 532], rock: [42, 291], ledge: [606, 92], hide: 664, climbR: [557, 764], landR: [542, 672],
    falls: [[798, -80, 841, 326], [791, 326, 831, 480]], fallV: 55, fallA: 0.22, mist: { n: 7, x: [760, 880], y: 320, r: 24, v: 7, a: 0.2 },
    lamp: [[702, 262, 44, 0.3], [612, 240, 22, 0.42]], flick: 0.15, tint: '#c8303c',
    // v0.12.1, the lamp's rim on a man before the dark: x: where it starts and is full (stage x); col: its colour; w: its width all round, lamp:
    // on the lamp's side (stage units); a: its strength far from and at the lamp; near: how far (stage units) from a lamp it is at its strongest
    rim: { x: [548, 590], col: '#ffb468', w: 1.3, lamp: 2.6, a: [0.8, 1], near: 170 },
    // v0.14.2, his paintings (Art Pack 38), laid on the kept picture over the three layers: [file, stage x, top y, w, h] (the five scrolls on the
    // porch's eave beam, the drying line from its post to the eave); post: the line's stake [x, top, foot, width] and its pale rim
    paint: { pieces: [['paint-scroll-falls', 622, 191, 14, 52], ['paint-scroll-mountain', 640, 191, 13, 42], ['paint-scroll-circle', 676, 196, 13, 30],
      ['paint-scroll-pine-heron', 744, 191, 13, 46], ['paint-scroll-back', 762, 191, 13, 38], ['paint-line', 458, 166, 148, 42]], post: [456, 164, 304, 3], rim: '#c89a7a' } },
  // v0.14, nights 2 and 3 in their painted places (Art Pack 41; same canvas, scale and ground row as the hermitage). perch: where a man
  // crouches to drop, on the forest's boughs or the pass's ledges (x, his feet), left and right; rim: a man before a dark mass is rimmed in
  // col at a [full, gone] stage x on the left (L) and [gone, full] on the right (R), at strength a, w all round and lit toward the light;
  // forest: warm: the rim's colour at the lit stone lantern, near: how far (stage units) its warmth reaches; lamp: the lantern's glow
  // [x, y, radius, strength]; sway: far trunks cut out of the back layer as strips (painting x from, to; rows from the top) swaying out of
  // step: amp stage units at the strip's top, gust: more with the gust, rate: each strip's sway (rad/s); leaves: count, size, their band
  // (stage y), drift in still air and speed in a full gust (stage units/s), strength. pass: posts: the painted posts and cairns (x, top) the
  // night's lanterns stand on, order: which of shadow.out each takes (outermost out first, as the rooftop's); snow: count, band, fall and
  // drift (stage units/s), flake size, strength, how much the dark takes of it
  place: {
    forest: { perch: [[226, 123], [692, 146]], rim: { col: '#f6cfba', warm: '#ffb468', near: 120, L: [140, 185], R: [655, 700], a: 0.9, w: 1.3, lit: 2.4 },
      lamp: [722, 274, 24, 0.5], sway: { strips: [[540, 576], [990, 1024], [1030, 1100]], rows: 430, amp: 0.9, gust: 1.6, rate: [0.9, 0.7, 1.15] },
      leaves: { n: 9, size: 3.2, y: [40, 300], drift: 14, gust: 230, a: 0.85 } },
    pass: { perch: [[108, 146], [778, 146]], rim: { col: '#d6e4f0', L: [200, 245], R: [715, 750], a: 0.9, w: 1.3, lit: 2.2 },
      posts: [[270, 278], [378, 289], [487, 282], [605, 288]], order: [0, 2, 5, 1], snow: { n: 34, y: [-60, 330], fall: 16, drift: -22, size: 1.8, a: 0.75, dark: 0.6 } },
    // v0.17, night 4 on the road down (Art Pack 42): perch: the pine's bough over the rock, the guard post's eave (v0.17.1: where the painting's
    // top edge is, measured from the layers: the handoff's numbers were 25 too high), each at its lowest flat stretch; rim: up: a man off the road
    // (feet this far above it, on the bough or eave, or dropping) is rimmed wherever he is; lights: the far village's lit windows (stage x, y,
    // w, h, measured from the back layer, where no nearer layer covers them), cut out of the kept picture and laid each frame: flick, how much
    // they waver; glow: a small warm halo [radius, strength]; at a fall they go out one after another, as the rooftop's lanterns did; at a won
    // dawn they fade with its light (to this share)
    down: { perch: [[264, 124], [762, 125]], rim: { col: '#f6cfba', L: [150, 190], R: [690, 730], up: 20, a: 0.9, w: 1.3, lit: 2.4 },
      lights: [[637.9, 249.2, 5.7, 4], [290.8, 249.8, 5.7, 3.4], [489.9, 250.9, 4.6, 4], [408, 261.7, 5.7, 5.1], [141.7, 265.2, 6.8, 5.1], [583.2, 267.4, 6.8, 5.1],
        [651.5, 267.4, 8, 5.7], [694.8, 267.4, 8, 5.7], [274.8, 270.8, 6.8, 5.1], [511.5, 274.8, 5.7, 5.1], [177, 286.8, 10.2, 6.3], [315.8, 290.2, 6.8, 5.7]],
      flick: 0.2, glow: [6, 0.4], dawn: 0.35 },
    // v0.31, night 5 at the city gate (Art Pack 52, measured from its layers). rx: where he stands, a third in from the left, the blank wall
    // at his back; seed: the night's waves. door: the lit doorway [left, right]; its right leaf stands in front of whatever is behind it, so a
    // man there is drawn only left of it (reach: a man whose middle is further left than this from the leaf can't reach behind it and is drawn
    // unclipped); from: where a walker begins, behind the leaf; out: his middle once his whole figure is in front of the light (from then he can
    // be struck); gap: the column, each man leaving the doorway this long after the one before [least, more by chance]. eave: the lower roof's
    // tiles [x, his feet] from its tip up into the gatehouse, whose edge (hide) a thrower comes out from behind (from: where he begins), where
    // he crouches to drop (perch: its low tip, the only place up there a crouching man is whole on an 844 x 390 screen), and his leap's upward
    // speed (hop: he steps off; the roof's 200 would lift his head off the top). bank: the moat's stepped bank, where a climber comes up [from,
    // to]. rim: as the road's; out: the doorway's light [full, gone], where a black figure needs none; climb: a climber is rimmed wherever he
    // is (the moat's face is dark). flame: the fire-basket [x, y, radius, strength], wavering by flick; glow: the doorway's light from within
    // [x, y, radius, strength] and spill: on the paving before it [x, y, half-width, half-height, strength], both laid once in the kept picture.
    // crane (v0.31.1): the dawn's rise here (ending.crane elsewhere), low enough that he stands whole at its foot at 874 x 402 and 844 x 390
    gate: { rx: 300, seed: 505, crane: 66, door: [721, 847], reach: 160, from: 877, out: 822, gap: [0.5, 0.4],
      eave: { tiles: [[560, 103], [575, 94], [600, 93], [620, 88], [640, 82], [660, 76], [680, 69], [700, 63], [720, 57]], hide: 688, down: 22, from: 712, perch: 568, hop: 0 },
      bank: [645, 715], rim: { near: 22, col: '#f6cfba', L: [120, 160], R: [560, 595], out: [712, 735], up: 20, climb: 1, a: 0.9, w: 1.3, lit: 2.4 },
      flame: [591, 232, 26, 0.5], glow: [784, 246, 74, 0.2], spill: [784, 327, 92, 12, 0.22], flick: 0.18 },
    // v0.36, night 6 in the palace hall (Art Pack 55, its handoff's stage points plus the place's 26.1 drop to the stage's ground). seat: the
    // lord's seat on the dais; lord: his paintings' scale (stage units per painting pixel), their seat point and the fan's tip pointing and
    // raised (painting pixels); floor: the gallery floor's underside (a man on a stair is touchable once his top is below it); beam: its upper
    // surface and lower edge; stairs: [top x, y, foot x, y], left then right; marks: the beam's dropping marks, left and right; lamps: the
    // lanterns beside the edge posts; flare: a lantern's flare as the lord points its way [radius, strength, flicker]; glint: how long the
    // fan's glint lasts as it moves (s); rope: [colour, width, sway]; rim: as the gate's, on the floor only before the edge posts and the stairs' tops
    // beside them (between, the far roofs and the sky show through the stairs); hang: a man on a stair or a rope is rimmed wherever he is
    palace: { seat: [436.5, 106.9], lord: { k: 0.0632, base: [590, 984], point: [44, 395], raise: [330, 163] }, floor: 137.6, beam: [28.4, 58],
      stairs: [[46, 130, 210, 326], [828, 130, 663, 326]], marks: [330, 544], lamps: [[67.7, 91.8], [808.6, 91.6]], flare: [58, 0.95, 0.12], glint: 0.35,
      rope: ['#eadfcd', 2, 2], rim: { near: 22, col: '#f6cfba', L: [60, 120], R: [754, 814], up: 20, hang: 1, a: 0.9, w: 1.3, lit: 2.4 } },
    // v0.42, night 7 on the theatre's stage (Art Pack 59, its handoff's measures in the layers' own pixels). doors: each doorway's opening
    // [left, top, right], far left to far right, its foot on the ground line; a screen (theatre-screen) is laid in each. post: the corner
    // posts' inner edges (stage x): a man further than wide from the middle is drawn only between them, so one leaving goes behind a post. shade: a
    // shadow's colour, how soft its far copy and its near copy are (stage units), the most device pixels a unit its copies are kept at, and the
    // room kept round a copy; dark: the screens with the lamps out (dawn); slit: a slash in the paper [the light's colour and width, its glow's
    // colour and width (added to the paper's light), the torn edge's colour and width]; blot: blood on the paper from behind [colour (it darkens
    // the paper), a blot's radius least and most, drops, how far they fly, runs, a run's length least and most]; rim: as the palace's, on the stage only beyond the
    // outermost screens; door: and a man before a doorway whose screen is open (black on its dark), by how far open it is, full within the first
    // of these of the doorway's sides and gone by the second (before lit paper a black figure needs no rim, and a rim a man a frame is dear)
    theatre: { doors: [[122.5, 129, 228.5], [247, 132, 354.5], [377.5, 136.5, 485], [1052.5, 136.5, 1158], [1177, 133.5, 1284], [1307, 131, 1413.5]], post: [52, 822], wide: 300,
      shade: { col: '#2a1a16', soft: 4.2, sharp: 0.55, px: 2, room: 8 }, dark: '#3a2f33', slit: ['#fffdf2', 1.2, 'rgba(255,214,140,0.4)', 6, 'rgba(64,32,14,0.62)', 3],
      blot: ['#a01220', 3, 6.5, 12, 30, 3, 10, 28], rim: { near: 22, col: '#f6cfba', L: [58, 72], R: [802, 816], door: [8, 30], a: 0.9, w: 1.3, lit: 2.4 } },
  },
  // v0.36, night 6's rule, the lord's fan (prd-v0.36.md): seed: its waves; lead: his signal shows this long before its men come (0: no
  // warning); second: a two-way wave's second part this long after the first; two, twoP: from this wave (0-based) a wave comes two ways at these
  // odds; ways: a part's way [left below, right below, else the ropes]; gap: one man after another [least, more by chance] (s); hold: the
  // signal stays this long after its first man is seen; run: down a stair (stage units across a second); rope: drop: its unrolling (s), v: the
  // slide (units/s), let: he lets go this far above the floor; top: a man is whole on screen once his top is this far inside its edge
  palace: { seed: 606, lead: 1.0, second: 1.6, two: 8, twoP: 0.5, ways: [0.35, 0.7], gap: [0.4, 0.4], hold: 0.3, run: 120, rope: { drop: 0.5, v: 170, let: 60 }, top: 4 },
  // v0.42, night 7's rule, shadows first (prd-v0.42.md): seed: its waves; cut: 1: a stroke across a sharp shadow fells the man behind the
  // paper, 0: the paper only takes the slash (the TUNE panel's switch; the designer picks by play); lead: a man is a shadow on his screen this
  // long; ripe: the last of it, the shadow at his size, dark and sharp (with cut, it can be cut down from then); far: a shadow as it first
  // shows [times his size, share of its strength]; dark: its strength at the paper; in: it comes up over this (s); slide: his screen slides
  // aside (s); step: he steps through the doorway (s, the longest); front, frontT: as he does, what of him is past its jamb on the ronin's
  // side shows out to this far, within this share of step; back: and behind him, out to this far by step's end; reach: a stroke this near a shadow's edge is on it; drop, sink: a felled shadow sinks down the paper this far, fading, over this long (s);
  // doors: the screens a kind may come from (0 nearest the ronin, 1 middle, 2 far: outside his reach and arrive.clear); gap: one man after
  // another in a wave [least, more by chance]; file: two on one screen come at least this far apart [least, more by chance]; two, bothP: from
  // this wave (0-based) a man may share a screen with another, and a wave comes from both wings at these odds; keep: the slashes and blots
  // the paper keeps (the oldest go first)
  theatre: { seed: 707, cut: 0, lead: 1.0, ripe: 0.4, far: [1.3, 0.33], dark: 0.8, in: 0.12, slide: 0.25, step: 0.3, front: 320, frontT: 0.4, back: 110, reach: 5, drop: 0.35, sink: 70,
    doors: { slash: [0, 1], brute: [0, 1], armor: [1], heavy: [1], spear: [2], throw: [2] }, gap: [0.4, 0.4], file: [0.8, 0.3], two: 8, bothP: 0.5, keep: [70, 14] },
  // v0.12, the brush (night 1): kneel: his kneeling hand (that painting's pixel), the brush's point he holds there (its end) and its angle (degrees, facing right); paper and stone:
  // stage units before his hand [from, to]; rise: seconds he takes to stand; tassel: its spring and damping, how far his hand's speed swings it
  brush: { kneel: [836, 750], end: [150, 256], ka: -24, paper: [44, 112], stone: [8, 22], rise: 0.3, tas: { k: 90, damp: 7, swing: 0.0035, max: 1.3 } },
  // v0.12 B (prd-v0.12 section 8, revised), night 1's dawn, watched: the past first, then the bridge (his face), then the present. full: the
  // first time, each beat's seconds after the last (scBegin lays them out, leaving out any panel whose painting is missing): fade: [begin,
  // black, up] the cut through the dark to him kneeling at the cleft; dim: [after, over] the scene darkens round him; words: TWENTY YEARS AGO
  // [in, hold, out] (only when the captions are off: with them on, panel 1's caption carries it); panel: each panel [in, out] (its hold, from
  // its start to the next's, is its own, in PAST); face: [in, young, the ink runs, old,
  // the hat's shadow]; up: back from the dark to him at the cleft; pull: [after, over] he draws the wrapped sword out of the rock; rise: he
  // stands with it across his hands; unwrap: [after, over] the cloth comes off; regard: the long look; sheathe: the slow sheathe begins this
  // long after the draw; end: after the click the dawn goes on, from its camera rising (T.dawn.cam[0]). short: every clear after, in seconds
  // from its start: the draw, the flame, the sheathe; a tap skips it.
  scene: {
    full: { fade: [0.9, 1.4, 1.9], dim: [0.2, 0.7], words: [0.8, 1.1, 0.5], gap: 0.25, panel: [0.85, 0.5], face: [1.0, 0.8, 1.8, 0.8, 0.7],
      up: 0.7, pull: [0.3, 1.0], rise: 0.2, unwrap: [0.3, 1.2], regard: 2.2, sheathe: 0.5, end: 0.5 },
    short: { fade: [0, 0.2, 0.45], draw: 0.75, sheathe: 1.25, end: 2.9 },
    // bell: the dawn's bell (the first time only: in the short form the ring takes its place); hud: the fight's HUD fades; lt: the first light
    // grows from this second to the end, to where the dawn's own stands when it goes on; rise: his kneel dissolves into his standing (s)
    bell: 0.55, hud: [0.1, 0.9], lt: 0.4, rise: 0.3,
    // panel: its size and middle (stage units; a face is square), the dark behind the past (the scene's darkness, how dark), the brush's
    // strokes (count, their wet edge as a share of the width), made this long before it begins; words: their size (capitals, stage units), middle
    panel: { h: 272, y: 184, face: 262, veil: 0.9, bands: 3, soft: 0.16, prep: 0.5 }, words: { cap: 30, y: 196 },
    // captions: one small pale line beneath each panel that has one (PAST), brushed in just after it and gone with it; false: none, and TWENTY
    // YEARS AGO alone before the first panel. caption: its capitals (stage units), how far under the panel's foot, how long after the panel
    // begins, how long its brushing takes
    captions: true, caption: { cap: 12, below: 16, delay: 0.45, in: 0.6 },
    // v0.45, how a panel's words are set, long or short: px: their capitals are never smaller than this on the screen (px); w: the widest line (stage
    // units); lead: from line to line (capitals); part: a list's sentences stand this much further apart (leads); gap: from the painting's foot to the first line's top; pad: kept under the last line, and top:
    // over the painting (screen px); row: letters a brushed line is reckoned at, step: each reckoned line past the first adds this to the brushing
    // (s); alone: words with no painting: their size (the others' times this), their line's width, their middle (stage y); count: the count under
    // an ending: its size, this long after the words are in, its fade; poem: a poem's lines: their size (px on the screen), their lead
    talk: { px: 12, w: 700, lead: 1.55, part: 0.4, gap: 10, pad: 6, top: 8, row: 60, step: 0.25, alone: [1.35, 640, 188], count: [0.8, 0.5, 0.6], poem: [19, 1.4] },
    // v0.28, a panel of the past waits for its reader (night 1's first dawn, night 4's, a memory watched again): one with a caption stays until a
    // tap, and a tap counts only once its caption has brushed in and this lock more (s); untouched, it turns by itself once it has shown long (s,
    // from its start); walk: the hold of a panel with no caption, told in a run (the walk), which turns by itself; mark: the quiet sign that a
    // touch turns it, in the lower right corner, once a panel has waited at (s): its radius, how far in from the corner (screen px), its
    // breath (s), its strength. v0.45: per: a long panel's untouched showing grows by this for each letter (s); still: a dawn's panel with no
    // words: when a tap may first turn it, how long it shows untouched (s)
    read: { lock: 0.5, long: 7, walk: 1.6, per: 0.075, still: [1.2, 4.5], mark: { at: 2, r: 6, inset: 30, breath: 2.4, a: 0.55 } },
    // cleft: the crack in the rock (stage x at its foot, height, width); reach: his kneeling hand this far short of it; grip: where his fist
    // holds the wrapped sword (its painting's pixel), pullBy: how far he draws it back; stand: where he stands, from where he knelt;
    // palm: the sword's point that lies on his palms (its painting's pixel), lift: above them
    cleft: [596, 34, 6], reach: 4, grip: [250, 256], pullBy: 30, stand: 8, palm: [470, 256], lift: 2.5,
    // flame: where it burns, on the path his blade travels in the draw (v0.12.3: not where it ends): at this share of the blade (at), on the
    // blade's way down this far (radians) before the follow-through's angle (cross); its size, how far its top drifts up and in what time, how soon
    // the wick goes dark, its smoke; jump: how far the severed top has leapt (aside, up) on the first frame of the follow-through; flash: how long the
    // stroke's arc lasts; sheRate: the sheathe's clock (sheathe() at
    // this rate; its click where it brings the hilt home); cloth: the rags of the wrapping (count, how long they fall, gravity)
    // v0.12.2: the candle is thick and knee high on a flat stone (cw: its width; stone: the stone's half width and its height; wick: the black
    // wick's length), the flame three times as tall; lit: the light it throws on the ground and on him (radius, strength); smoke, once the wick is
    // cut: emit: how long the wick gives it; life: how long each wisp of it lasts (it is gone emit + life, about four seconds, after the cut); rise: its speed (stage units/s) and how soon it slows (s); curl: how far
    // it swings (grows with its age); drift: its lean (units/s); w: its width at the wick and at its widest; a: its strength; ember: the wick's tip glows this long (s)
    flame: { at: 0.96, cross: 0.41, jump: [5, 9], h: 36, w: 15, rise: 70, drift: 1.3, out: 0.05, glow: 100, cw: 11, stone: [17, 4], wick: 3, lit: [130, 0.26],
      smoke: { life: 2, emit: 2.1, rise: 66, tau: 1.7, curl: 9, drift: -3, w: [3, 12], a: 1, ember: 1 } },
    // cut: the painting he ends the draw in, the blade clear of the candle (past it, low and before him); sweep: how far back (radians) the blade's
    // path begins, raised, the arc the stroke leaves
    cut: 'down', sweep: 1.75, flash: 0.09, sheRate: 0.85, cloth: { n: 7, fall: 1.3, g: 240 },
    // ring: the note at the draw: its pitch (Hz), how long it hangs (s), how loud; parts: [pitch, loudness, length] of each partial
    ring: { f: 1245, dur: 3.4, vol: 0.17, parts: [[1, 1, 1], [1.0032, 0.6, 0.95], [2.76, 0.3, 0.5], [5.4, 0.14, 0.28]] },
  },
  // v0.15, the story across the nights. line: the brushed line as a night first opens: its capitals and middle (stage units), [in, hold, out]
  // (the night waits through in and hold; a touch ends the hold). dawn: what he feels, in panels (READ): at (this long after the dawn has shown
  // its seal and all that comes with it, or the duel its card), dark (the veil's in and out), each panel's [in, out]
  story: {
    line: { cap: 14, y: 86, d: [0.7, 2.6, 0.6] },
    dawn: { at: 0.6, dark: [0.6, 0.6], panel: [0.85, 0.5], veil: 0.9 },
    // unwrap: the three lines as he unwraps the sword: the first's start after he has risen, the pause between two, the breath before the draw (s);
    // long: each one's showing when watched again (s); y: their middle (stage y)
    unwrap: { at: 0.4, gap: 0.2, breath: 0.9, long: 3.4, y: 84 },
  },
  // v0.16, the memories. On the road (its units), a stop's scrolls: the first's middle from the stop's ground point, the next this far right,
  // (v0.45: ends: the palace's three endings, in a row of their own, the first's middle from the stop's ground point) each a square touch target this wide, drawn this long; a tied one shakes this long; an earned one glows once over glow s. note: "A MEMORY
  // RETURNS" [in, hold, out]; its capitals and the name's; where it sits: on the road this far above the stop's ground, at dawn under the count
  // lines (stage y), after the duel left of its card (stage y). play: a memory watched again: the dark [in, out], how dark, the first panel this long
  // after the dark begins, out: v0.28, the dark closing on Twenty years ago's present part when it ends or a tap ends it. title: the count
  // under RONIN (stage y, capitals)
  mem: { at: [74, -80], ends: [48, 58], gap: 48, hit: 48, len: 26, shake: 0.4, glow: 1.8, note: [0.4, 1.5, 0.45], cap: [11, 9], road: 156, dawn: 270, duel: 214,
    // v0.21.1: a tap on a tied scroll writes one line by it, saying where it waits: its capitals' size, in / held / out (s), the room kept round it
    // and round everything else on the road (road units), the smallest it may be drawn (a share of its size), the ground under it
    tied: { cap: 8, wrap: 28, show: [0.3, 2.4, 0.4], pad: 4, min: 0.7, ground: 0.55 },
    play: { dark: [0.45, 0.5], veil: 0.88, lead: 0.3, out: 0.6 }, title: { y: 108, cap: 13 },
    // v0.21, the tellings: while a memory replays, a seal for each telling open, in a row at the screen's foot (screen px): drawn this big, each
    // a square touch target this wide, this far apart, this far above the safe foot; one not playing this faint. dots: under an earned scroll on
    // the road, one for each telling beyond the plain (road units): their radius, apart, how far below the scroll's middle, red and pale.
    // note: "ANOTHER TELLING OPENS" at dawn waits this long after the count lines (and the seal's line, if it has one)
    tell: { size: 26, hit: 44, gap: 54, foot: 4, dim: 0.42, dots: { r: 2.2, gap: 7, below: 20, col: ['#c0392b', '#f1dfcb'] }, note: 0.4 } },
  // v0.29, the smith (screen px unless said). rack: its left edge (a share of the screen's width) and how far its right edge keeps from the painted
  // smith (it also keeps 100 px from the right edge, the right thumb's corner); row: the tallest a row may be, the gap between rows and the least
  // gap; foot: the room kept under the rack, and the most of the safe inset at the foot honoured (v0.29.1: seven 44 px rows fit at 844 x 390 with a
  // home bar); mark: a ladder's brushed ring (radius) in its touch box, the gap between boxes and their top; him: his height (a share of the
  // screen's) and where his feet stand (a share of the width); forge (v0.29.1): the painting's height (a share of the screen's), where its fire's
  // right side stands (a share of the width) and its ground (a share of the height), and in the painting's pixels the fire's right side, the
  // smith's left (his anvil) and the ground, and its size; fit: every sword in the rack drawn at one scale, the longest spanning this share of
  // its room, and at most this many row heights tall; need: the room kept at a row's right for what it asks (a plate that may lie over the
  // longest closed swords' tips), a seal's size there, an earth ring's radius and spacing, the plate's margin; shut: a closed sword's pale rim (its
  // alpha); shake: a closed sword's shake when tapped (s, px); sample: the cut line drawn
  // across the foot when a sword is worn (its sweep and how long it lasts, s; its scale over the fight's); ref: his katana's guard to tip in the
  // candidates' pixels (sword48-r1), so every sword is drawn at the katana's scale; rim: the pale edge laid round a dark sword, its alpha
  smith: { rack: [0.4, 8], row: [52, 4, 2], foot: [2, 12], mark: { r: 14, box: 44, gap: 14, y: 2 }, him: { h: 0.68, x: 0.1 }, fit: [0.98, 1.5],
    forge: { h: 1, x: 0.985, ground: 0.76, at: [1120, 830, 580], size: [1280, 853] }, need: { w: 52, seal: 20, ring: 9.5, rgap: 20.5, pad: 4 },
    shut: 0.8, shake: [0.35, 5], sample: [0.3, 1.1, 1.25], ref: 726, rim: 0.6,
    // the cut lines, one family a ladder, stronger each rung (stage units, s): earth's ink from thin to heavy with spatter and a wash; red's ribbon,
    // torn burning edge and fire with embers; white's clack, frost, crystals and glow with motes. life: how long a family's line lasts (a cut's own is
    // 0.26) and how much longer each rung up; ink: earth's width, thin to heavy; spat: its spatter's throw; ember: the embers' fall; crystal: their height;
    // fine (v0.29.1): the flame blade's points put in this far apart at most, so its edges tear finer than the finger's points; steps: how many
    // steps a line's colours fade in (one path each, not a stroke a segment)
    line: { life: [0.26, 0.025], ink: [1.6, 8.5], spat: 4, ember: 120, crystal: [4, 12], mote: 26, fine: 7, steps: 4 } },
  // v0.30, a student's duel (stage units and seconds); v0.35, the duel is a fight (prd-v0.35.md). stop: the road's stop he waits at; seed: his
  // strings' generator (one per try, from the try's count); need: each bar's length; plates: strokes each takes (shoulder, chest, thigh);
  // nearR: on his right a little nearer too (v0.35.1: the raised blade's tip stays inside the view); nearL: on his left the swing is fought this much nearer the ronin (near and dist less it), so his raised halberd's far end never comes under the shuriken (v0.35, 2026-12-16);
  // dist: from the ronin where a blow is struck from (then the strike's lunge); near: where a rush ends and the wind-up's last steps begin; far:
  // his ground between rushes (he begins there, crosses to it and steps back to it), near the view's edge; edge: never further (his back
  // stays in the view at 667x375); throw: how far a parry throws him back (he slides, throwT); again: the longest he waits after a throw before
  // he comes again; guard: his guard's marks by stage (a parry takes one, a PERFECT two, a knife cut one; a blow landed gives one back);
  // platePad: a plate is met this far outside its drawn edge; plateArt (v0.39): a plate's painting fills its capsule's width (w) and length
  // with its ends (h) at most, keeping its shape; rim: a pale line round it (stage units; 0: none) in rimCol; openKa, staggerKa: his weapon's turn in a break and a stagger (degrees);
  // perfect: a bat this late in his swing (real seconds), a break by it perfectK as long;
  // minWind: no swing shorter in real time (no feint's swing nor a knife's glint either); stage: his speed by stage; intro: a move shown first,
  // this much slower; hand: his fist's reach while open, from the break's start to its end; open: the break (break: how long; strokes: how
  // many count; tail: how long he stays open after the last, or after a lesson's asked stroke; lesson: a lesson's break); expose: how long
  // the ronin is helpless after each mistake; charge: what fills the shuriken; slow: the tap's slowed time (s, speed, ease in, ease out);
  // hold: hit-stops (brk: the break); lesson: the first blows' swing (real seconds), before and after a first parry, the blows a lesson waits
  // before it moves on, his guard in the lessons, his rush's speed there; swing (v0.35, amended): his swing in slowed time: the world's
  // speed, its real length (times the blow's k and the stage's speed), a feint's; move (v0.35): rush speeds by kind (run: the overhead, slide: the
  // sweep, lunge: the thrust), the throw's slide, the step back after a blow lands, the reel back at a break and its time, his pacing speed
  // and width between blows, the run's bob, the time of one step (DPOSE's pairs); blows: the swing's length (k), lunge, lean,
  // sound, tell, weapon turn at the swing's start and end, the rush's kind (his painting for each moment is DPOSE); feint: (unused), the
  // hitch before the true blow, how far he steps back in it, how far its swing goes before it stops; knife: speeds by stage, near: slowed time this near, its tell, the second knife's delay; leap: time, height,
  // crouch, a cross's time; stageBeat: the step back's time, the stillness; gap: his first pause, after a landing; gmark: his guard's marks
  // (size, apart, above his head, never higher than top below the view's top); end: the spared man's kneel and bow, his walk off, the
  // sheathe's start and each card's; bar: the bars at the foot (y, gap from the middle, between marks, size; v0.35: points to a mark, a
  // pole's single point fills half of one); mark: the stage strokes; word:
  // the line's height; ledger (v0.30.1): the duel's lines the export may hold in all, and the latest try's blow-by-blow lines at most; road:
  // the student on the road (offset from the stop, touch box w and h, painting scale); blunt (v0.32.1): the red bar with the practice sword
  duel: { stop: 4, seed: 30, hearts: 3, need: 36, plates: [1, 2, 1], platePad: 5, plateArt: { w: 1, h: 1, rim: 0.6, rimCol: '#f6cfba' }, dist: 200, near: 222, nearL: 45, nearR: 14, far: 280, edge: 352, throw: 130, again: 0.35, guard: [3, 4, 5],
    openKa: -50, staggerKa: 40, perfect: 0.19, perfectK: 1.5, minWind: 0.55, stage: [1, 0.92, 0.82], intro: 1.45, hand: [34, 18],
    open: { break: 2.2, strokes: 3, tail: 0.3, lesson: 7 }, expose: { early: 0.4, fool: 0.8, body: 0.4 },
    charge: { parry: 0.15, perfect: 0.3, knife: 0.15 }, slow: { secs: 3.2, speed: 0.32, ramp: 0.1, out: 0.25 }, hold: { perfect: 0.1, crack: 0.05, off: 0.09, brk: 0.16 },
    lesson: { swing: [1.6, 1.2], tries: 5, guard: 2, run: 0.5 }, swing: { slow: 0.25, real: 0.75, feint: 0.6 },
    move: { run: 420, slide: 460, lunge: 600, throwT: 0.38, back: 0.42, reel: 40, reelT: 0.28, pace: 60, paceW: 30, bob: 6, step: 0.16 },
    blows: {
      chop: { k: 1, lunge: 34, lean: 0.09, snd: 'slash', tell: 'high', ka: 115, kaS: 0, run: 'run' },
      sweep: { k: 1, lunge: 60, lean: 0, snd: 'hop', tell: 'low', ka: -40, kaS: 8, run: 'slide' },
      thrust: { k: 0.9, lunge: 88, lean: -0.05, snd: 'tink', tell: 'aim', ka: 0, kaS: 0, run: 'lunge' },
      chopQ: { k: 0.85, lunge: 34, lean: 0.09, snd: 'slash', tell: 'high', ka: 115, kaS: 0, run: 'run' },
      chopF: { k: 0.85, lunge: 34, lean: 0.09, snd: 'slash', tell: 'high', ka: 115, kaS: 0, run: 'run' },
      lesson: { k: 1, lunge: 34, lean: 0.09, snd: 'slash', tell: 'high', ka: 115, kaS: 0, run: 'run' } },
    feint: [0, 0.38, 24, 0.45], strikeRest: 0.2,
    knife: { v: [400, 400, 470], intro: 1.6, r: 22, reach: 22, near: 110, tell: 0.62, second: 0.3, after: 0.15, after2: 0.4 },
    leap: { secs: 0.55, h: 150, crouch: 0.4, cross: 0.75 }, stageBeat: [0.45, 0.9],
    gap: { first: 0.9, land: 0.45 }, gmark: { r: 5.5, gap: 15, up: 22, top: 30 },
    end: { kneel: 0.5, hold: 0.8, bow: [0.8, 0.16], walk: 110, fade: 1.1, sheathe: 0.6, sparedCard: 1.6, fellCard: 1.1, lostCard: 2.1, wake: 0.3 },
    bar: { y: 366, mid: 18, gap: 11, r: 4.3, per: 2 }, blunt: { dim: 0.35, tilt: 5, w: 2.4 }, mark: [437, 24], word: 80, flyDur: 0.65, ledger: [30, 24],
    road: [-80, 6, 48, 56, 0.036] },
};
const T = TUNING, ST = T.stage;
const W = ST.w, H = ST.h, GY = ST.ground, MX = ST.ronin, K = ST.fig, PY = GY - ST.upper, PLX = ST.upperEnd; // MX: the stage's middle, where the words and the incense stand
let RX = MX; // v0.31: where he stands, set as a night begins (the gate's own place, T.place.gate.rx; every other night the middle) and back at the middle when it ends

// ---------- the waves (plain data). Each fighter: [kit, side (-1 left, 1 right), arrival, delay s]. Arrivals: walk (along the roof),
// climb (up over the front edge), drop (seen on the higher roof behind, crouches, leaps down), beam (runs the beam across the back, leaps over).
const OPENING = [
  [['throw', 1, 'walk', 0]],                                                   // one ninja: a body cut
  [['throw', -1, 'walk', 0], ['throw', 1, 'climb', 0.6]],                        // two, from both sides
  [['slash', 1, 'walk', 0]],                                                 // a swordsman: parry on the glint
  [['throw', -1, 'walk', 0], ['throw', 1, 'drop', 0.5]],                       // a thrower
  [['spear', 1, 'walk', 0], ['throw', -1, 'beam', 0.2], ['slash', -1, 'walk', 0.9]], // a spearman from the second rank
  [['armor', -1, 'walk', 0], ['throw', 1, 'drop', 0.4], ['throw', 1, 'climb', 0.9], ['slash', 1, 'walk', 1.4]], // armour
  [['spear', 1, 'walk', 0], ['armor', -1, 'walk', 0.3], ['throw', -1, 'beam', 0.8], ['throw', 1, 'drop', 0.5], ['throw', -1, 'climb', 1.2]],
  [['heavy', -1, 'walk', 0], ['slash', 1, 'walk', 0.4], ['throw', 1, 'drop', 0.6], ['spear', -1, 'walk', 0.9], ['throw', 1, 'climb', 1.2]],
  [['brute', 1, 'walk', 0], ['armor', -1, 'walk', 0.2], ['throw', -1, 'beam', 0.5], ['throw', 1, 'drop', 0.9], ['slash', 1, 'climb', 1.0], ['throw', -1, 'climb', 1.3]],
];
const POOL = [['throw', 'throw', 'slash', 'slash', 'spear', 'throw', 'armor'], [9, 'heavy', 'brute', 'spear'], [11, 'armor', 'heavy', 'slash']]; // the base pool, then [from wave, ...added]
const ARRIVE = [[0.4, 'walk'], [0.62, 'climb'], [0.82, 'drop'], [1, 'beam']];
// v0.31, night 5, the city gate: one way in. Every man comes from the right (side 1): out of the lit doorway (walk; a beam, but for the thrower),
// along the eave and down (a thrower's drop or beam), or up the moat's bank (climb; another's drop). The column: the doorway's men leave one
// behind another (gateWaves). The first nine teach it: two swordsmen in file; a halberdier behind a swordsman; a thrower on the eave above an
// armoured man; a heavy alone; a brute with two throwers; then mixed files of three and four. The pool is night 4's with one more armoured
// man and one more halberdier.
const GATE_OPENING = [
  [['slash', 1, 'walk', 0], ['slash', 1, 'walk', 0.7]],
  [['slash', 1, 'walk', 0], ['spear', 1, 'walk', 0.7]],
  [['armor', 1, 'walk', 0], ['throw', 1, 'drop', 1.6]],
  [['heavy', 1, 'walk', 0]],
  [['brute', 1, 'walk', 0], ['throw', 1, 'walk', 0.8], ['throw', 1, 'drop', 0.6]],
  [['slash', 1, 'walk', 0], ['spear', 1, 'walk', 0.6], ['armor', 1, 'walk', 1.3], ['throw', 1, 'beam', 0.9]],
  [['armor', 1, 'walk', 0], ['slash', 1, 'walk', 0.7], ['spear', 1, 'walk', 1.3], ['throw', 1, 'walk', 2.1]],
  [['heavy', 1, 'walk', 0], ['slash', 1, 'walk', 0.8], ['spear', 1, 'walk', 1.5], ['slash', 1, 'climb', 1.0]],
  [['brute', 1, 'walk', 0], ['armor', 1, 'walk', 0.8], ['spear', 1, 'walk', 1.5], ['slash', 1, 'walk', 2.2], ['throw', 1, 'drop', 1.2]],
];
const GATE_POOL = [['throw', 'throw', 'slash', 'slash', 'spear', 'spear', 'throw', 'armor', 'armor'], [9, 'heavy', 'brute', 'spear'], [11, 'armor', 'heavy', 'slash']];
// v0.36, night 6, the palace hall: the lord's fan. Each wave comes one way, signalled first: down the left stair (L), down the right (R), or
// down ropes from the beam (rope: throwers and swordsmen only). The first eight teach the fan, [way, ...men]; after them night 5's pool with
// one more thrower, a wave's way drawn first (palaceWaves).
const PALACE_OPENING = [['L', 'slash', 'slash'], ['R', 'spear', 'slash'], ['rope', 'throw', 'throw'], ['L', 'armor'], ['R', 'heavy'], ['L', 'slash', 'brute'],
  ['rope', 'slash', 'slash', 'slash'], ['R', 'spear', 'armor', 'throw']];
const PALACE_POOL = [['throw', 'throw', 'slash', 'slash', 'spear', 'spear', 'throw', 'armor', 'armor', 'throw'], [9, 'heavy', 'brute', 'spear'], [11, 'armor', 'heavy', 'slash']];
// v0.42, night 7, the theatre: shadows first. Every man is first his shadow on a screen of his wing, then steps out of its doorway. The first
// eight teach reading a shadow, [kind, side, screen (0 nearest him, 1 middle, 2 far), seconds after the wave begins]: one swordsman, near
// left; one each side; a halberdier, far right; a thrower far left and a swordsman near right; an armoured man, middle left; a brute near
// right with a swordsman behind him on the same screen; a heavy middle right and a thrower far left; a halberdier far left, an armoured man
// middle right, a swordsman near left. After them night 6's pool (theatreWaves).
const THEATRE_OPENING = [
  [['slash', -1, 0, 0]],
  [['slash', -1, 0, 0], ['slash', 1, 0, 0.5]],
  [['spear', 1, 2, 0]],
  [['throw', -1, 2, 0], ['slash', 1, 0, 0.6]],
  [['armor', -1, 1, 0]],
  [['brute', 1, 0, 0], ['slash', 1, 0, 0.9]],
  [['heavy', 1, 1, 0], ['throw', -1, 2, 0.5]],
  [['spear', -1, 2, 0], ['armor', 1, 1, 0.5], ['slash', -1, 0, 1]],
];

// ---------- v0.6, the journey: four nights, each one entry. opening: its first waves, then pool ([kits], then [from wave, ...added]) and
// sizes (how many at once, by wave; the last repeats; none: night 4's own rule, TUNING.waves); twist: the night's one rule ('wind': gusts bend
// thrown kunai, TUNING.wind; 'shadow': the lanterns go out, TUNING.shadow); secs: its length; samurai: its score for the samurai's way and the
// sword saint's, and the brush's strokes are spread evenly from 0 to it; lv (v0.27): each side's three levels, by distance from 0 (fire: SWORD,
// BLOOD, FIRE; void: WIND, LIGHT, VOID; null: no level on that side, night 1, where the brush lets nobody fall); glyph: its character's strokes (GLYPHS); place: its rooftop, drawn
// in code. Night 4 is the mixed night the game has been until now: today's waves from today's seed, unchanged.
const NIGHTS = [
  { id: 1, ch: '月', word: 'moon', glyph: 'moon', place: 'moon', twist: null, secs: 60, lv: { fire: null, void: [15, 40, 80] }, samurai: 3000, seed: 101, pool: [['throw']],
    sizes: [1, 1, 2, 2, 3, 3, 3, 3, 4],
    opening: [[['throw', 1, 'walk', 0]], [['throw', -1, 'walk', 0]], [['throw', 1, 'walk', 0], ['throw', -1, 'climb', 0.8]], [['throw', -1, 'drop', 0], ['throw', 1, 'walk', 0.6]],
      [['throw', 1, 'beam', 0], ['throw', -1, 'walk', 0.4], ['throw', 1, 'climb', 1.0]]] },
  { id: 2, ch: '嵐', word: 'storm', glyph: 'storm', place: 'wind', twist: 'wind', secs: 60, lv: { fire: [15, 35, 65], void: [20, 45, 85] }, samurai: 4500, seed: 202, pool: [['throw', 'throw', 'throw']],
    sizes: [1, 1, 2, 2, 3, 3, 3, 4, 4, 5],
    opening: [[['throw', 1, 'walk', 0]], [['throw', -1, 'walk', 0]], [['throw', -1, 'walk', 0], ['throw', 1, 'walk', 0.5]], [['throw', 1, 'drop', 0], ['throw', -1, 'climb', 0.6]],
      [['throw', 1, 'walk', 0], ['throw', -1, 'beam', 0.4], ['throw', -1, 'walk', 0.9]]] },
  { id: 3, ch: '影', word: 'shadow', glyph: 'shadow', place: 'shadow', twist: 'shadow', secs: 60, lv: { fire: [15, 35, 70], void: [20, 50, 90] }, samurai: 6000, seed: 303, pool: [['throw', 'throw', 'slash', 'slash', 'throw']],
    sizes: [1, 1, 2, 2, 3, 3, 4, 4, 4, 5],
    opening: [[['throw', 1, 'walk', 0]], [['slash', -1, 'walk', 0]], [['throw', -1, 'walk', 0], ['slash', 1, 'walk', 0.6]], [['throw', 1, 'walk', 0], ['throw', -1, 'climb', 0.5]],
      [['slash', 1, 'walk', 0], ['throw', -1, 'drop', 0.4], ['throw', -1, 'walk', 1.0]]] },
  { id: 4, ch: '道', word: 'the way', glyph: 'way', place: 'way', twist: null, secs: T.run.secs, lv: { fire: [20, 45, 80], void: [30, 65, 105] }, samurai: T.ways.samurai, seed: T.run.seed, pool: POOL, opening: OPENING },
  { id: 5, ch: '門', word: 'gate', glyph: 'gate', place: 'way', twist: null, secs: T.run.secs, lv: { fire: [25, 55, 95], void: [25, 55, 90] }, samurai: T.ways.samurai, seed: T.place.gate.seed, pool: GATE_POOL, opening: GATE_OPENING, gate: true, rx: T.place.gate.rx }, // v0.31: the city gate
  { id: 6, ch: '殿', word: 'palace', glyph: 'hall', place: 'way', twist: null, secs: T.run.secs, lv: { fire: [25, 55, 100], void: [25, 55, 90] }, samurai: T.ways.samurai, seed: T.palace.seed, pool: PALACE_POOL, opening: PALACE_OPENING, palace: true }, // v0.36: the palace hall
  // v0.42: the theatre at the city's heart. after: the night whose seal opens it (the gate's, as the palace: not the night numbered before it)
  { id: 7, ch: '座', word: 'theatre', glyph: 'seat', place: 'way', twist: null, secs: T.run.secs, lv: { fire: [25, 55, 100], void: [25, 55, 90] }, samurai: T.ways.samurai, seed: T.theatre.seed, pool: PALACE_POOL, opening: THEATRE_OPENING, theatre: true, after: 5 },
];
let NT = NIGHTS[3]; // the night being played (the journey picks it; the checks' plain setScene('play') gets night 4, today's night)
const nightOf = (id) => NIGHTS.find((n) => n.id === +id) || NIGHTS[3];
function makeWaves(seed, N = NIGHTS[3]) {
  if (N.palace) return palaceWaves(seed, N);
  if (N.theatre) return theatreWaves(seed, N);
  if (N.gate) return gateWaves(seed, N);
  const r = makeRng(seed), WV = T.waves, out = [], OP = N.opening, PL = N.pool;
  const mk = (kit, s, arr, d) => ({ kit, s, arr, d, j: r(), seed: (r() * 4294967296) >>> 0 });
  for (let i = 0; i < WV.count; i++) {
    const items = [];
    if (i < OP.length) OP[i].forEach((h) => items.push(mk(...h)));
    else {
      const pool = PL[0].slice();
      for (const [from, ...k] of PL.slice(1)) if (i >= from) pool.push(...k);
      const n = N.sizes ? N.sizes[Math.min(i, N.sizes.length - 1)] : i < WV.late ? WV.size : WV.sizeLate;
      let side = r() < 0.5 ? -1 : 1, t = 0;
      for (let k = 0; k < n; k++) {
        const kit = r.pick(pool), q = r();
        items.push(mk(kit, side, ARRIVE.find((a) => q < a[0])[1], t));
        t += 0.15 + 0.4 * r(); side = r() < 0.6 ? -side : side;
      }
    }
    out.push({ items, gap: Math.max(WV.gapMin, WV.gap - i * WV.gapStep) + r() * WV.gapJit });
  }
  return fodder(out, seed, N);
}
function fodder(out, seed, N) { // v0.32: on nights 3 and 4, a thrower more in every wave after the opening, walking in from the edge; drawn from its own generator, so the night's men are as they were
  const WV = T.waves; if (!WV.fodderOn.includes(N.id)) return out;
  const r = makeRng((seed * WV.fodderSeed) >>> 0);
  for (let i = N.opening.length; i < out.length; i++) for (let k = 0; k < WV.fodder; k++) {
    const s = r() < 0.5 ? -1 : 1, d = 0.2 + 0.6 * r();
    out[i].items.push({ kit: 'throw', s, arr: 'walk', d, j: r(), seed: (r() * 4294967296) >>> 0, fodder: true });
  }
  return out;
}

function gateWaves(seed, N) { // v0.31: night 5's waves: all from the right; the doorway's men in a column, gap apart; the eave's and the bank's alongside
  const r = makeRng(seed), WV = T.waves, G = T.place.gate, out = [], door = (kit, arr) => arr === 'walk' || (arr === 'beam' && kit !== 'throw');
  const mk = (kit, s, arr, d) => ({ kit, s, arr, d, j: r(), seed: (r() * 4294967296) >>> 0 });
  for (let i = 0; i < WV.count; i++) {
    const items = [];
    if (i < N.opening.length) N.opening[i].forEach((h) => items.push(mk(...h)));
    else {
      const pool = N.pool[0].slice();
      for (const [from, ...k] of N.pool.slice(1)) if (i >= from) pool.push(...k);
      let t = 0;
      for (let k = 0, n = i < WV.late ? WV.size : WV.sizeLate; k < n; k++) {
        const kit = r.pick(pool), q = r(), arr = ARRIVE.find((a) => q < a[0])[1];
        if (door(kit, arr)) { items.push(mk(kit, 1, arr, t)); t += G.gap[0] + G.gap[1] * r(); } else items.push(mk(kit, 1, arr, Math.max(0, t - 0.3)));
      }
    }
    out.push({ items, gap: Math.max(WV.gapMin, WV.gap - i * WV.gapStep) + r() * WV.gapJit });
  }
  return out;
}
function palaceWaves(seed, N) { // v0.36: night 6's waves: each part of a wave is a signal (sig: its way; men: its men), then its men lead later, gap apart
  const r = makeRng(seed), WV = T.waves, P = T.palace, out = [], hang = (k) => k === 'throw' || k === 'slash';
  const mk = (kit, s, arr, d) => ({ kit, s, arr, d, j: r(), seed: (r() * 4294967296) >>> 0 });
  const part = (items, way, kits, t0) => {
    const sig = { sig: way, d: t0, men: [] }; let t = t0 + P.lead, side = r() < 0.5 ? 1 : -1; items.push(sig);
    for (const kit of kits) { // the ropes' men take the two marks in turn
      const s = way === 'L' ? -1 : way === 'R' ? 1 : (side = -side), it = mk(kit, s, way === 'rope' ? 'rope' : 'stair', t);
      sig.men.push(it); items.push(it); t += P.gap[0] + P.gap[1] * r();
    }
  };
  const pick = (not) => { let w; do { const q = r(); w = q < P.ways[0] ? 'L' : q < P.ways[1] ? 'R' : 'rope'; } while (w === not); return w; };
  for (let i = 0; i < WV.count; i++) {
    const items = [];
    if (i < N.opening.length) { const [way, ...kits] = N.opening[i]; part(items, way, kits, 0); }
    else {
      const pool = N.pool[0].slice();
      for (const [from, ...k] of N.pool.slice(1)) if (i >= from) pool.push(...k);
      const n = i < WV.late ? WV.size : WV.sizeLate, ways = [pick()];
      if (i >= P.two && r() < P.twoP) ways.push(pick(ways[0]));
      const first = ways.length > 1 ? Math.ceil(n / 2) : n;
      ways.forEach((way, p) => { const sub = way === 'rope' ? pool.filter(hang) : pool; part(items, way, Array.from({ length: p ? n - first : first }, () => r.pick(sub)), p * P.second); });
    }
    out.push({ items, gap: Math.max(WV.gapMin, WV.gap - i * WV.gapStep) + r() * WV.gapJit });
  }
  return out;
}
function theatreWaves(seed, N) { // v0.42: night 7's waves: each man with his side and his screen (door: 0 nearest the ronin); arr: how he comes if the paintings fail (the rooftop, as night 4)
  const r = makeRng(seed), WV = T.waves, P = T.theatre, out = [];
  const mk = (kit, s, door, d) => { const q = r(); return { kit, s, door, d, arr: ARRIVE.find((a) => q < a[0])[1], j: r(), seed: (r() * 4294967296) >>> 0 }; };
  for (let i = 0; i < WV.count; i++) {
    const items = [];
    if (i < N.opening.length) N.opening[i].forEach((h) => items.push(mk(...h)));
    else {
      const pool = N.pool[0].slice(), last = {};
      for (const [from, ...k] of N.pool.slice(1)) if (i >= from) pool.push(...k);
      const n = i < WV.late ? WV.size : WV.sizeLate, both = i >= P.two && r() < P.bothP; let side = r() < 0.5 ? -1 : 1, t = 0;
      for (let k = 0; k < n; k++) { // a screen already taken in this wave: the man behind comes file later, his shadow behind the first's
        const kit = r.pick(pool), D = P.doors[kit]; if (both && k && r() < 0.5) side = -side;
        const free = D.filter((q) => last[side * 4 + q] == null), door = free.length && (i < P.two || r() < 0.5) ? free[0] : r.pick(D), key = side * 4 + door;
        const d = last[key] == null ? t : Math.max(t, last[key] + P.file[0] + P.file[1] * r());
        items.push(mk(kit, side, door, d)); last[key] = d; t += P.gap[0] + P.gap[1] * r();
      }
    }
    out.push({ items, gap: Math.max(WV.gapMin, WV.gap - i * WV.gapStep) + r() * WV.gapJit });
  }
  return out;
}

// ---------- small maths
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeOut = (t) => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
const R2 = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function bend(a, b, k) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [mx + dy / L * k, my - dx / L * k]; }
function nearOnSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; const t = l ? clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0; return [ax + dx * t, ay + dy * t]; }
function ptSeg(px, py, ax, ay, bx, by) { const q = nearOnSeg(px, py, ax, ay, bx, by); return Math.hypot(px - q[0], py - q[1]); }
function segCross(ax, ay, bx, by, cx_, cy_, dx, dy) {
  const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
  return o(ax, ay, bx, by, cx_, cy_) * o(ax, ay, bx, by, dx, dy) < 0 && o(cx_, cy_, dx, dy, ax, ay) * o(cx_, cy_, dx, dy, bx, by) < 0;
}
function segDist(ax, ay, bx, by, cx_, cy_, dx, dy) {
  if (segCross(ax, ay, bx, by, cx_, cy_, dx, dy)) return 0;
  return Math.min(ptSeg(ax, ay, cx_, cy_, dx, dy), ptSeg(bx, by, cx_, cy_, dx, dy), ptSeg(cx_, cy_, ax, ay, bx, by), ptSeg(dx, dy, ax, ay, bx, by));
}
const wrapA = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const chs = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
const rad = (d) => d * Math.PI / 180;

// ---------- the paintings (v0.3): the ronin and the ninja are whole painted poses that snap. Each shipped file is a crop of its 1024 px painting,
// scaled by k: CROP[file] = [x0, y0, k], so the file's pixel (i, j) is the painting's (x0 + i / k, y0 + j / k). Every point below is in the
// painting's own pixels, facing right.
const CROP = {
  'ronin-ready': [290, 43, 0.75], 'ronin-windup': [114, 28, 0.75], 'ronin-cut-down': [171, 208, 0.75], 'ronin-cut-up': [232, 32, 0.75],
  'ronin-cut-across': [131, 55, 0.75], 'ronin-exposed': [188, 53, 0.75], 'ronin-sheathe': [322, 39, 0.75], 'ronin-eat': [290, 30, 0.75],
  // v0.8, the other five (Art Pack 37): each pose cropped round his painting at half size; each weapon cropped round the piece
  'swordsman-guard': [172, 14, 0.5], 'swordsman-walk': [135, 26, 0.5], 'swordsman-tell': [239, 28, 0.5], 'swordsman-strike': [84, 260, 0.5], 'swordsman-reel': [58, 103, 0.5],
  'spearman-guard': [119, 83, 0.5], 'spearman-walk': [90, 137, 0.5], 'spearman-tell': [69, 63, 0.5], 'spearman-strike': [38, 245, 0.5], 'spearman-reel': [50, 77, 0.5],
  'brute-guard': [186, 44, 0.5], 'brute-walk': [192, 53, 0.5], 'brute-tell': [227, 25, 0.5], 'brute-strike': [58, 294, 0.5], 'brute-reel': [90, 70, 0.5],
  'armoured-guard': [169, 91, 0.5], 'armoured-walk': [183, 67, 0.5], 'armoured-tell': [198, 67, 0.5], 'armoured-strike': [55, 104, 0.5], 'armoured-reel': [106, 81, 0.5],
  'heavy-guard': [80, 20, 0.5], 'heavy-walk': [120, 24, 0.5], 'heavy-tell': [152, 45, 0.5], 'heavy-strike': [51, 13, 0.5], 'heavy-reel': [28, 57, 0.5], // the heavy repainted in armour (Pack 37 step 3); v0.32: guard, walk, tell repainted (Pack 53), the armoured samurai's too
  // v0.39 (Art Pack 57): each man's second and third walking paintings; (Pack 56) the student's rush, lunge and slide (rescaled by their z in
  // FPOSE) and his three plates
  'swordsman-walk2': [271, 26, 0.5], 'swordsman-walk3': [147, 26, 0.5], 'spearman-walk2': [189, 137, 0.5], 'spearman-walk3': [91, 137, 0.5],
  'brute-walk2': [229, 53, 0.5], 'brute-walk3': [182, 53, 0.5], 'armoured-walk2': [346, 69, 0.5], 'armoured-walk3': [162, 69, 0.5],
  'heavy-walk2': [171, 26, 0.5], 'heavy-walk3': [123, 26, 0.5], 'spearman-rush': [114, 36, 0.5], 'spearman-lunge': [12, 293, 0.5], 'spearman-slide': [105, 14, 0.5],
  'plate-shoulder': [126, 81, 0.25], 'plate-chest': [171, 59, 0.25], 'plate-thigh': [144, 57, 0.25],
  'swordsman-katana': [64, 187, 0.34], 'armoured-katana': [27, 163, 0.34], 'brute-club': [64, 152, 0.34], 'heavy-nodachi': [2, 147, 0.26], 'spearman-halberd': [48, 172, 0.36],
  'lord-seated': [40, 160, 0.3], 'lord-point': [40, 160, 0.3], 'lord-raise': [40, 160, 0.3], // v0.36: the lord, his three paintings cut to one box
  'lord-oni-seated': [40, 100, 0.3], 'lord-oni-point': [40, 100, 0.3], 'lord-oni-raise': [40, 100, 0.3], // v0.46: his demon form, on the same seat, its box taller for the horns
  'ninja-run-1': [80, 236, 0.5], 'ninja-run-2': [130, 212, 0.5], 'ninja-reel': [174, 158, 0.5], 'ninja-tell': [124, 120, 0.5], 'ninja-strike': [94, 240, 0.5], 'ninja-kunai': [84, 160, 0.25],
  katana: [64, 184, 0.5], 'ronin-kneel': [100, 176, 0.75], 'ronin-fallen': [118, 183, 0.75],
  brush: [30, 185, 0.5], // v0.12: the brush, cropped like the katana (the place's three layers and the tassel are shipped whole)
  'ronin-regard': [290, 40, 0.75], 'katana-wrapped': [64, 160, 0.3], 'katana-sheathed': [64, 160, 0.3], // v0.12 B: the dawn's scene (its panels are shipped whole)
  // v0.29: the smith's swords, each cut from its candidate (Art Packs 48 to 50, 1536 x 1024), trimmed to its paint and halved
  'sword-r1': [137, 674, 0.5], 'sword-r1-sheathed': [137, 240, 0.5], 'sword-r2': [90, 506, 0.5], 'sword-r3': [29, 665, 0.5], 'sword-r4': [21, 586, 0.5],
  'sword-w0': [109, 288, 0.5], 'sword-w1': [118, 666, 0.5], 'sword-w1-sheathed': [119, 238, 0.5], 'sword-w2': [88, 584, 0.5], 'sword-w3': [52, 606, 0.5],
  'sword-w4': [39, 598, 0.5], 'sword-w5': [105, 562, 0.5], 'sword-w6': [130, 334, 0.5], 'sword-e5': [121, 435, 0.5], 'sword-e2': [114, 623, 0.5],
  'sword-e6': [70, 681, 0.5], 'sword-e6-sheathed': [66, 262, 0.5], 'sword-e7': [107, 413, 0.5], 'sword-e4': [154, 602, 0.5], 'sword-e8': [103, 404, 0.5],
};
// The ronin. fx, by: his feet (the planted foot in exposed) and the row his soles stand on; T: the tsuba and a: the blade's angle (degrees, clockwise
// from pointing right) while the pose is held; es: the edge's side; sF, sN: the far and near sleeve openings the forearms start from; free: a
// free forearm [cuff, hand]; one: he holds the katana one-handed; hip: where the scabbard crosses the sash; back: the back of his waist, where the
// sash tails are pinned (measured on the painting, just inside its edge); M: the scabbard's mouth. v0.10: hat: ellipses [x, y, rx, ry, degrees] round
// his hat and head (v0.34: the first is where LIGHT's motes and FIRE's embers rise from); eye: his eyes.
const RP = {
  ready: { file: 'ronin-ready', fx: 509, by: 981, T: [520, 512], a: -6, es: 1, sF: [655, 430], sN: [345, 425], hip: [410, 480], back: [394, 495], hat: [[495, 115, 150, 80, 12]], eye: [526, 164] },
  windup: { file: 'ronin-windup', fx: 516, by: 924, T: [150, 95], a: -135, es: 1, sF: [165, 110], sN: [250, 60], hip: [470, 482], back: [406, 497], hat: [[450, 170, 125, 62, 20]], eye: [478, 203] },
  down: { file: 'ronin-cut-down', fx: 494, by: 835, T: [810, 370], a: 35, es: 1, sF: [780, 380], sN: [700, 330], hip: [532, 490], back: [390, 505], hat: [[328, 272, 128, 66, -14]], eye: [392, 282] },
  up: { file: 'ronin-cut-up', fx: 508, by: 973, T: [870, 95], a: -50, es: -1, sF: [835, 75], sN: [740, 200], hip: [560, 445], back: [469, 460], hat: [[385, 190, 128, 82, -50]], eye: [452, 178] },
  across: { file: 'ronin-cut-across', fx: 484, by: 957, T: [985, 238], a: -5, es: 1, sF: [900, 250], sN: null, hip: [370, 505], back: [282, 520], hat: [[445, 128, 150, 72, 15]], eye: [482, 182] },
  exposed: { file: 'ronin-exposed', fx: 662, by: 884, T: [790, 270], a: -20, es: 1, sF: [737, 287], sN: null, free: [[225, 328], [186, 334]], one: 1, hip: [590, 395], back: [449, 410], hat: [[455, 122, 140, 70, 12]], eye: [484, 166] },
  sheathe: { file: 'ronin-sheathe', fx: 527, by: 974, M: [565, 410], a: 158, es: 1, sF: [585, 385], sN: null, one: 1, hip: [520, 430], back: [414, 445], hat: [[497, 113, 145, 70, 12]], eye: [520, 160] },
};
// v0.5, the fall (Art Pack 36, step 7): his own paintings, with hands and no sword; loaded as their own set, so the rest of him never waits on
// them. fx, by: the point that stays put from the pose before (kneel: the planted front foot, where exposed's planted foot was); fallen's pin
// is kneel's `knee` (where his knee rests on the roof). still: the sash is not flung when he snaps to it; bare: no forearms or fists drawn.
const FP = {
  kneel: { file: 'ronin-kneel', fx: 618, by: 771, knee: [345, 771], hip: [470, 480], back: [405, 478], still: 1, bare: 1, hat: [[735, 285, 120, 62, 40]] },
  fallen: { file: 'ronin-fallen', fx: 371, by: 808, hip: [330, 520], back: [262, 515], still: 1, bare: 1, hat: [[785, 680, 135, 62, 0], [505, 300, 75, 85, 0]] },
};
// v0.12 B: the dawn's scene. regard: standing as in ready (his feet where ready's are), both hands held out open, palms up (palm: between
// them); its hands are painted, so nothing is drawn on it but what lies across them. SCN: the present's paintings, one set (without them
// there is no scene); PAST: the past, in the order it is told (each loads on its own, and one that will not load is left out); FACE: the bridge.
const SCP = { regard: { file: 'ronin-regard', fx: 509, by: 985, palm: [790, 322], a: 0, es: 1, hip: [470, 480], back: [394, 495], still: 1, bare: 1, hat: [[470, 100, 160, 70, 10]] } };
const SCN = ['katana-wrapped', 'katana-sheathed', 'ronin-regard'], FACE = ['face-young', 'face-old'];
const PAST = [ // the past as it is told: [painting, its caption (the designer's to change) or null]; v0.28: one with a caption waits for its
  // reader, one without turns by itself (T.scene.read)
  ['past-master', 'TWENTY YEARS AGO, I WAS THE FIRST SWORD OF A GREAT HOUSE.'],
  ['past-war', 'THEN MY LORD SENT ME TO WAR.'],
  ['past-assault', 'I CARRIED IT TO THEIR GATES.'],
  ['flashback-1', "A FATHER OFFERED ME HIS LIFE FOR HIS SON'S."],
  ['past-notices', 'THE BOY WAS WATCHING.'],
  ['past-death', 'HE TOOK IT HIMSELF, BY HIS OWN HAND.'],
  ['past-fallen', 'HE KEPT HIS WORD.'],
  ['past-insignia', 'I KEPT MINE. IT COST ME MY NAME.'],
  ['past-wilderness', 'I WALKED UNTIL THE ROADS ENDED.'], // the walk: this one waits, the two after it turn by themselves
  ['past-road-1', null],
  ['past-road-2', null],
  ['past-road-3', 'WHERE THE WATER FALLS, I STOPPED.'],
  ['past-road-4', 'AND LAID THE SWORD TO REST.'],
];
// v0.45: the story's words, all his own voice, copied from docs/games/ronin/script.md (the designer's to change there first): the line before
// each night, the same on every road; first: the first dawn's, before the past; unwrap: as he unwraps the sword; ends: the count under an ending
const STORY = {
  lines: { 1: 'AFTER ALL THESE YEARS, THEY HAVE FOUND ME.', 2: 'THE BOY WOULD BE A MAN BY NOW.', 3: 'SOMETHING IN THAT CUT FEELS FAMILIAR.', 4: 'THE ROAD GOES DOWN INTO THE WORLD.', 5: 'THE GATE I MARCHED OUT OF, TO WAR.', 6: 'THE HALL I WAS SENT FROM.', 7: 'THE STAGE IS EMPTY. THE PLAY GOES ON.' },
  first: [
    'They came up to my waterfall in the dark with their blades already drawn. Amateurs draw early.',
    'I had a wet brush in my hand. It was enough.',
    'By first light each of them wore my mark.',
  ],
  unwrap: [
    'Twenty years the sword has slept in its cloth, and I have slept the better for it.',
    'I swore I would never wake it.',
    'With a brush or a blade, there is no second stroke.',
  ],
  ends: ['ALL THREE ENDINGS FOUND.', '1 ENDING LEFT TO DISCOVER.', '2 ENDINGS LEFT TO DISCOVER.'],
};
// v0.45: what he feels, by the road the night was won on (roadOf): at each stop's won dawn, after the student's duel, and at the palace's dawn
// the three endings. A panel is [its painting or null, his words or null, a poem's lines]; words in a list are set one under another. Set in
// capitals where they are brushed. blood is the vengeance road.
const READ = {
  forest: {
    earth: [
      ['forest-earth-2', 'Twenty years of silence, and the sword answered before I did.'],
      ['forest-earth-1', 'Some of them fell. Some ran home without their swords. I did not choose which. The moment did.'],
      ['forest-earth-3', 'It was good to hold it again, and terrible to use it. Both are true.'],
    ],
    mercy: [
      ['forest-mercy-1', "Any butcher can open a throat. To take the sword from a man's hand at full speed: that is why I was first."],
      ['forest-mercy-2', 'Most of them left theirs in the mud and ran. Not all. The ones who did not were my failure, not theirs.'],
      ['forest-mercy-3', 'Boy, if this is you: you are owed. But not this.'],
    ],
    blood: [
      ['forest-venge-1', 'They sent men who stand on their heels. To me.'],
      ['forest-venge-2', 'I had forgotten the sound a blade makes when it is used well. I have missed it more than any voice.'],
      ['forest-venge-3', 'Boy. I bought your life with everything I had. I can take it back at the same price.'],
    ],
  },
  pass: {
    earth: [
      ['pass-earth-2', 'They put the lanterns out. A man fights by what he hears, then.'],
      ['pass-earth-3', 'One of them cut the way I once did. Something in it was familiar.'],
      ['pass-earth-1', 'I killed where I had to and spared where I could. I am proud of neither.'],
    ],
    mercy: [
      ['pass-mercy-1', 'They put the lanterns out, and still most of them walked home tonight. Not all.'],
      ['pass-mercy-2', 'For twenty years I have wished I could forget the sword. Tonight it is the only reason most of them still breathe.'],
      ['pass-mercy-3', 'One swordsman had a familiar style.'],
    ],
    blood: [
      ['pass-venge-1', 'They put out the lanterns, as if the dark were theirs. I owned the dark before they could walk.'],
      ['pass-venge-2', 'They forgot I was the first sword.'],
      ['pass-venge-3', 'I had almost forgotten it myself. It is good to remember.'],
    ],
  },
  down: {
    earth: [
      ['village-earth-1', "Twenty years I watched this village's lanterns from my mountain, and never once came down."],
      ['village-earth-2', "Rice on the racks, a child's sandal by the well: I had forgotten that people live like this."],
      ['village-earth-3', 'They have barred every door against what came down the mountain, and by light I will be gone to the city.'],
    ],
    mercy: [
      ['village-mercy-1', 'Their swords are stacked in the village street, and the men who carried them will see their homes again.'],
      ['village-mercy-2', 'For the ones under the straw I took off my hat: their deaths are mine to carry.'],
      ['village-mercy-3', 'Hate sent these men up my mountain, and I am going to the city to end this vicious cycle.'],
    ],
    blood: [
      ['village-venge-1', 'Twenty years I kept the wolves off the village below my mountain by my name alone, and not one of them ever climbed up with a bowl of rice.'],
      ['village-venge-2', 'Let them watch through their shutters while I clean my sword at their well; they will tell their grandchildren they saw me.'],
      ['village-venge-3b', 'They came to kill me in my own home, and the city that sent them will pay me with twenty years of interest.'],
    ],
  },
  gate: {
    earth: [
      ['gate-earth-2', 'I marched out through this gate under banners. The same watch-fires burn against me now.'],
      ['gate-earth-3', 'They held it in a column, shoulder to shoulder. Whoever drilled them knew his work.'],
      ['gate-earth-1', 'They have their duty tonight and I have mine. I bear them no grudge for it.'],
    ],
    mercy: [
      ['gate-mercy-1', 'They were my students. Every night, every one. I should have known their feet.'],
      ['gate-mercy-2', 'The man who trained them and then spent them was me.'],
      ['gate-mercy-3', 'I put the sword in their hands. I have no right to ask for it back. I will ask anyway.'],
    ],
    blood: [
      ['gate-venge-1', 'I gave up my rank, my fame, my power. And this is how I am repaid?'],
      ['gate-venge-2', 'I won this city its war, and it bars its gate to me like a thief.'],
      ['gate-venge-3', 'A gate is only wood. I have cut through better men.'],
    ],
  },
  theatre: {
    earth: [
      ['theatre-earth-2', 'A playhouse. They came at me from behind lit paper, and I knew each one by his shadow first.'],
      ['theatre-earth-3', 'A shadow is a brushstroke someone else has made.'],
      ['theatre-earth-1', 'Some of the men behind them went home. Some did not. I gave the night what it asked, and kept nothing for myself.'],
    ],
    mercy: [
      ['theatre-mercy-1', 'They play my story here, and in it I am the traitor.'],
      ['theatre-mercy-2', 'Twenty years ago I would have cut down the man who wrote it. Tonight I watched to the end. They are not wrong about all of it.'],
      ['theatre-mercy-3', 'I will not cut a shadow for telling it their way.'],
    ],
    blood: [
      ['theatre-venge-1', 'They have made a play of my disgrace and sold seats to it. The actor who plays me cannot hold a sword.'],
      ['theatre-venge-2', 'For twenty years this city has laughed at the man who saved it.'],
      ['theatre-venge-3', 'Let them keep their seats. I am bringing them the last act.'],
    ],
  },
  student: {
    mercy: [
      ['past-students', '"We wanted the boy dead. You stood between us and him."'],
      ['past-disarm', '"You took our swords in front of the enemy, and left us alive to carry it."'],
      ['past-punished', '"The shogun made us pay for your mercy. Then he gave us your name to hate."'],
      ['past-vow', '"He sent us. I was blind with it. I see now. The others do not."'],
      [null, 'It was never the boy.'],
      [null, "I spared a stranger's son, and left my own sons to pay for it."],
      [null, 'I called it honour. It was pride.'],
    ],
    blood: [
      ['duel-fallen', ['This one was good. His feet were right. Someone had taught him properly.', 'He fought as a man fights who has hated for years. It made him slow.', 'He was trying to speak when I stepped over him.']],
    ],
  },
  palace: {
    mercy: [
      ['end-mercy-1', 'He had no one left to send. Two old men in an empty hall.'],
      ['end-mercy-2', 'I have seen a man kneel like this before. I let that one finish.'],
      ['end-mercy-3', 'Not again.'],
      ['end-mercy-4', null],
      ['end-mercy-5', 'We wrote until it was light. His hand shook. So did mine.'],
    ],
    blood: [
      ['end-venge-1', null],
      ['end-venge-3', 'There was no demon in that hall but the one I carried in.'],
      ['end-venge-4', null],
      ['end-venge-5', null, ['Seven nights of fire.', 'The last face under the mask', 'was the one I wore.']],
    ],
    earth: [
      ['end-earth-1', 'He did not look at me. It was his to do, and I let him do it.'],
      ['past-hall', null],
      ['past-road-3', 'Another great man dead.'],
      ['past-road-4', 'I wonder: could I have done things differently?'],
    ],
  },
};
const STOPS = { 2: 'forest', 3: 'pass', 4: 'down', 5: 'gate', 6: 'palace', 7: 'theatre' }; // each night's place in READ (night 1 has one voice: STORY.first)
// v0.44: every word a friend reads in the about scroll, the feedback card, the dawn's strip and the message they send (drafts, the
// designer's to change). A chip is [its label, the brushed picture beside it].
const FRIENDS = {
  about: { button: 'ABOUT', lines: ['TWENTY YEARS AGO HE LAID DOWN THE SWORD.', 'TONIGHT THEY HAVE FOUND HIM.', 'SEVEN NIGHTS. ONE BLADE. ONE THUMB.'], small: 'RONIN IS STILL BEING MADE, AND YOU ARE AMONG THE FIRST TO PLAY IT.', tell: 'TELL US HOW IT WAS',
    keep: 'KEEP IT ON YOUR PHONE', steps: [['share', 'TAP SHARE'], ['plus', 'ADD TO HOME SCREEN'], ['home', 'OPEN RONIN FROM ITS ICON']], offline: 'IT PLAYS WITHOUT A CONNECTION.', before: 'DO IT BEFORE YOU PLAY: YOUR PROGRESS STAYS WITH THE ICON.' },
  back: 'back', how: 'HOW WAS IT?', notNow: 'not now', thanks: 'THANK YOU', now: 'SEND IT TO US', send: 'SEND IT', done: 'done', skip: 'skip', next: 'NEXT', of: 'OF',
  addWord: 'IT OPENS A MESSAGE. ADD A WORD OF YOUR OWN IF YOU LIKE.', bye: 'WE READ EVERY ONE.',
  q: [
    { key: 'enjoy', title: 'WHAT DID YOU ENJOY MOST?', hint: 'PICK UP TO THREE', chips: [['CUTTING THEM DOWN', 'slash'], ['DISARMING THEM', 'disarm'], ['SLOWING TIME', 'slow'], ['THE POWERS', 'flame'], ['THE BOSS DUEL', 'duel'], ['THE STORY', 'scroll'], ['HOW IT LOOKS', 'eye'], ['HOW IT SOUNDS', 'bell']] },
    { key: 'spoil', title: 'WHAT SPOILED IT?', hint: 'PICK ANY, OR NOTHING', none: 'NOTHING', chips: [['TOO HARD'], ['TOO EASY'], ["I DIDN'T KNOW WHAT TO DO"], ["MY CUTS DIDN'T LAND"], ['IT GOT REPETITIVE'], ['SOMETHING BROKE'], ['NOTHING']] },
    { key: 'again', title: 'WOULD YOU PLAY IT AGAIN?', chips: [['YES'], ['MAYBE'], ['NO']] },
  ],
  msg: { stars: 'stars', five: 'of 5', enjoy: 'enjoyed', spoil: 'spoiled it', again: 'again', seals: 'seals', night: 'night', last: 'last night', fell: 'fell', home: 'sent home' },
};
// v0.16: the memories, each a run of panels kept at a stop on the road (its index) and earned by what the save already holds. road: the stop
// whose first-arrival painting it is. The scroll's two paintings (Art Pack 42b); the code-drawn scrolls are the fallback.
// v0.45: late: no scroll on the road until it is earned (the student's, the endings: the road does not say they are there to find).
const MEMS = [
  { key: 'twenty', name: 'TWENTY YEARS AGO', stop: 0, got: () => !!EN.save.get('dawnSeen', false), tell: { blood: 2, mercy: 1 } },
  { key: 'forest', name: 'THE FOREST', stop: 1, road: 1, tell: { blood: 2, mercy: 2 } },
  { key: 'pass', name: 'THE PASS', stop: 2, road: 2, tell: { blood: 3, mercy: 3 } },
  { key: 'down', name: 'THE ROAD DOWN', stop: 3, road: 3, tell: { blood: 4, mercy: 4 } },
  { key: 'student', name: 'THE FIRST STUDENT', stop: 3, late: true, got: () => !!(rdHas('student', 'mercy') || rdHas('student', 'blood')) }, // v0.45
  { key: 'gate', name: 'THE GATE', stop: 4, road: 4, tell: { blood: 5, mercy: 5 } }, // v0.31
  { key: 'hall', name: 'THE HALL', stop: 5, road: 5, tell: { blood: 6, mercy: 6 } }, // v0.36
  { key: 'theatre', name: 'THE THEATRE', stop: 6, road: 6, tell: { blood: 7, mercy: 7 } }, // v0.42
  { key: 'brush', name: 'THE BRUSH', stop: 5, late: true, end: 'mercy', got: () => !!rdHas('palace', 'mercy') },
  { key: 'mirror', name: 'THE MIRROR', stop: 5, late: true, end: 'blood', got: () => !!rdHas('palace', 'blood') },
  { key: 'question', name: 'THE QUESTION', stop: 5, late: true, end: 'earth', got: () => !!rdHas('palace', 'earth') },
];
// v0.21.1: where a tied scroll's memory waits, said by the line a tap on it writes (drafts, the designer's to change)
const TIED = { twenty: 'IT RETURNS AT THE FIRST DAWN, WATCHED TO ITS END.', forest: 'IT WAITS ON THE WALK TO THE FOREST.', pass: 'IT WAITS ON THE WALK TO THE PASS.', down: 'IT WAITS ON THE WALK DOWN.', gate: 'IT WAITS ON THE WALK TO THE GATE.', hall: 'IT WAITS ON THE WALK TO THE PALACE.', theatre: 'IT WAITS ON THE WALK TO THE THEATRE.' };
// v0.21: a memory's older pictures told two more ways: [blood, mercy] for each panel's caption, by its painting (PAST's), the road's six by their
// memory, as their paintings show elsewhere with other words. A panel not here has no caption in either. PAST and the road's stops are the plain
// telling. tell (in MEMS): the night whose blood (or fire) seal opens the blood telling, and whose light (or void) opens the mercy telling
// (night 1's number only rises: Twenty years ago's blood is night 2's). v0.45: the dawns' own readings (READ) open by what was won, not here.
const TELL = {
  'past-master': ['THEY BOWED. I HAD EARNED IT.', 'THEY BOWED TO THE SWORD, NOT TO ME.'],
  'past-war': ['THEY SENT ME BECAUSE NO ONE ELSE COULD WIN IT.', 'MY LORD POINTED, AND I WENT.'],
  'past-assault': ['NONE STOOD BEFORE ME.', 'I WENT FIRST, SO FEWER WOULD FALL. MANY FELL.'],
  'flashback-1': ['A LORD KNELT TO ME.', 'A FATHER, ASKING AS FATHERS DO.'],
  'past-notices': ['THE BOY WAS WATCHING. HE WOULD REMEMBER WHO SPARED HIM.', 'A CHILD, SEEING WHAT MEN ARE.'],
  'past-death': ['THE ONLY MAN I EVER RESPECTED, DEAD BY HIS OWN HAND.', 'HE CHOSE HIS DEATH SO THE BOY MIGHT LIVE. I DID NOT STOP HIS HAND.'],
  'past-fallen': ['HE KEPT HIS WORD.', 'ENOUGH HAD DIED.'],
  'past-insignia': ["I KEPT MINE. MY RANK, MY FAME, MY POWER: ALL OF IT, FOR A STRANGER'S CHILD.", 'A NAME IS LIGHTER THAN A LIFE.'],
  'past-wilderness': ['I WALKED AWAY FROM EVERYTHING.', 'THE ROAD ASKED NOTHING OF ME.'],
  'past-road-3': ['I ASKED FOR NOTHING.', 'THE WATER ASKED NOTHING EITHER.'],
  'past-road-4': ['TWENTY YEARS OF NOTHING.', 'I GAVE THE SWORD ITS REST. I HAD NOT EARNED MINE.'],
  forest: ['I CAME THIS WAY WITH NOTHING. I HAD GIVEN IT ALL AWAY.', 'I CAME THIS WAY CARRYING WHAT I HAD DONE.'],
  pass: ['THE COLD NEVER LEFT ME.', 'I CROSSED IT ALONE. I HAD LEFT MY STUDENTS BEHIND.'],
  down: ['EVERY ROAD LEADS BACK TO THOSE WHO OWE ME.', 'THE SAME ROAD. I HOPE, A DIFFERENT MAN.'],
  gate: ['THEY LOWERED THEIR EYES. THEY KNEW WHO I WAS.', 'THEY LOWERED THEIR EYES. THEY KNEW WHAT I WAS BEING SENT TO DO.'],
  theatre: ['TONIGHT THEY WILL ALL LOOK.', 'THEY WERE WATCHING A PLAY ABOUT A WAR. I WAS WALKING TO ONE.'],
  hall: ['I WON HIS WAR. HE NEVER SAID MY NAME AGAIN.', 'HE GAVE THE ORDER. I CARRIED IT. THE HAND WAS MINE.'],
};
const SCROLL = ['memory-scroll', 'memory-scroll-tied'];
const MARKS = ['untouched', 'bloodless'], SECRET_ART = ['secret-wreath', 'secret-flower']; // v0.26: the wreath (Art Pack 44) and one flower (Pack 43); both or neither
// The ninja. cx, cy: the middle of his painted mass (where he stands); by: his lowest sole; top: his highest pixel; hip: his sash; kn, ka: the
// fist that holds the kunai (in the run, the forward fist, at the same point in both paintings) and the kunai's angle; knot: the head-wrap's knot; eye: his eye slit.
const NP = {
  'run-1': { file: 'ninja-run-1', cx: 500, cy: 470, by: 767, top: 242, hip: [509, 479], kn: [900, 374], ka: -3, knot: [573, 264], eye: [687, 289] },
  'run-2': { file: 'ninja-run-2', cx: 509, cy: 529, by: 904, top: 218, hip: [551, 486], kn: [900, 369], ka: -3, knot: [566, 257], eye: [680, 283] },
  tell: { file: 'ninja-tell', cx: 487, cy: 469, by: 810, top: 128, hip: [450, 455], kn: [328, 160], ka: -30, knot: [478, 222], eye: [595, 255] },
  strike: { file: 'ninja-strike', cx: 540, cy: 463, by: 697, top: 247, hip: [526, 424], kn: [965, 355], ka: 0, knot: [668, 280], eye: [770, 286] },
  reel: { file: 'ninja-reel', cx: 493, cy: 496, by: 817, top: 164, hip: [560, 520], kn: [320, 185], ka: -125, knot: [235, 370], eye: [318, 300] },
};
const KUNAI = { file: 'ninja-kunai', grip: [320, 256], tip: [931, 256] };
// The ronin's painted katana (option B), lying tip right with the edge down on the convex side: its guard (tsuba) and tip, and points along
// its cutting edge and down the middle of the blade, for the glint and the halo.
const KAT = { file: 'katana', guard: [442, 254], tip: [1459, 213],
  edge: [[480, 284], [600, 291], [700, 296], [800, 299], [900, 299], [1000, 297], [1100, 292], [1200, 285], [1300, 275], [1380, 264], [1430, 243], [1455, 219]],
  mid: [[470, 258], [600, 266], [800, 273], [1000, 272], [1200, 262], [1380, 245], [1455, 216]] };
// v0.12: his brush (Art Pack 38), tip right like the katana: its grip (where his front fist closes), tip, and the knot the tassel hangs from;
// the tassel's own file, hanging from its top (piv). The hermitage's three registered layers, back to front, each 1536 x 707.
// v0.29, the smith's swords. guard: where the blade leaves the hilt (his front fist closes just behind it, as on his katana); tip: its point; both
// in the candidate's pixels (CROP). rim: the thin edge laid round it, dark so a pale sword reads on the moon, pale so a dark one reads on his robe;
// sheathed: the rack shows its sheathed half (the rungs whose scabbard is the point). e1 is his own katana (KAT).
const SWORDS = { // v0.32: blunt: a sword that cannot cut (bluntOn; the practice sword)
  e1: { kat: 1 }, e5: { guard: [463, 497], tip: [1407, 481], rim: 'pale' }, e2: { guard: [441, 676], tip: [1414, 658], rim: 'pale' },
  e6: { guard: [346, 711], tip: [1464, 704], rim: 'dark', sheathed: 1 }, e7: { guard: [420, 491], tip: [1361, 492], rim: 'pale' },
  e4: { guard: [496, 660], tip: [1376, 639], rim: 'pale' }, e8: { guard: [385, 510], tip: [1425, 508], rim: 'pale' },
  w0: { guard: [433, 347], tip: [1409, 344], rim: 'dark', blunt: 1 }, w1: { guard: [397, 713], tip: [1167, 690], rim: 'dark', sheathed: 1 },
  w2: { guard: [293, 652], tip: [1434, 650], rim: 'dark' }, w3: { guard: [377, 677], tip: [1480, 656], rim: 'dark' }, w4: { guard: [297, 713], tip: [1485, 688], rim: 'dark' },
  w5: { guard: [403, 622], tip: [1102, 601], rim: 'dark' }, w6: { guard: [352, 519], tip: [1371, 481], rim: 'dark' },
  r1: { guard: [398, 718], tip: [1124, 694], rim: 'dark', sheathed: 1 }, r2: { guard: [412, 657], tip: [1417, 623], rim: 'dark' },
  r3: { guard: [289, 710], tip: [1513, 699], rim: 'pale' }, r4: { guard: [360, 702], tip: [1502, 667], rim: 'pale' },
};
for (const [id, D] of Object.entries(SWORDS)) { // the blade's line, for the halo, the glint and the trail: points along it from guard to tip
  if (D.kat) continue; D.file = `sword-${id}`; D.phi = Math.atan2(D.tip[1] - D.guard[1], D.tip[0] - D.guard[0]);
  D.mid = D.edge = [0.04, 0.2, 0.36, 0.52, 0.68, 0.84, 0.97].map((u) => mix(D.guard, D.tip, u));
}
// The ladders, bottom rung first: [sword, what it asks]. Earth asks for that many seals of any kind, counted over all nights; white and red for a
// seal of their side at least that deep on that many nights (a deeper seal counts as the shallower ones of its side). The designer's to tune.
const SMITH = [
  { key: 'earth', col: '#e9dcc4', rungs: [['e1', 0], ['e5', 1], ['e2', 2], ['e6', 3], ['e7', 5], ['e4', 7], ['e8', 9]] },
  { key: 'white', col: '#a9cdee', rungs: [['w0', ['wind', 1]], ['w1', ['wind', 2]], ['w2', ['light', 1]], ['w3', ['light', 2]], ['w4', ['void', 1]], ['w5', ['void', 2]], ['w6', ['void', 4]]] },
  { key: 'red', col: '#e0303a', rungs: [['r1', ['sword', 1]], ['r2', ['blood', 2]], ['r3', ['fire', 1]], ['r4', ['fire', 3]]] },
];
const BRUSH = { file: 'brush', grip: [360, 256], tip: [1498, 258], knot: [88, 288], tas: 'brush-tassel', piv: [56, 0] };
const HERM = { files: ['hermitage-back', 'hermitage-home', 'hermitage-ground'], w: 1536, h: 707, paint: ['paint-scroll-falls', 'paint-scroll-mountain', 'paint-scroll-circle', 'paint-scroll-pine-heron', 'paint-scroll-back', 'paint-line'] }; // paint: v0.14.2, his paintings; if they fail the place is as it was
// v0.14: nights 2 and 3's places (Art Pack 41), each three layers on the hermitage's canvas, back to front
const PLC = { 2: { key: 'forest', files: ['forest-back', 'forest-mid', 'forest-ground'] }, 3: { key: 'pass', files: ['pass-back', 'pass-mid', 'pass-ground'] },
  4: { key: 'down', files: ['road-back', 'road-mid', 'road-ground'] }, // v0.17: night 4 on the road down (Art Pack 42)
  5: { key: 'gate', files: ['gate-back', 'gate-mid', 'gate-ground'] }, // v0.31: night 5 at the city gate (Art Pack 52)
  6: { key: 'palace', files: ['palace-back', 'palace-mid', 'palace-ground'] }, // v0.36: night 6 in the palace hall (Art Pack 55)
  7: { key: 'theatre', files: ['theatre-back', 'theatre-mid', 'theatre-ground'], need: 'screen' } }; // v0.42: night 7 on the theatre's stage (Art Pack 59); need: its paper screen, or it is the rooftop
// v0.36: the lord on the dais (Art Pack 55): three paintings registered on one seat point, each cut to the three's box and kept at 0.3 (CROP)
const LORD = { seated: 'lord-seated', point: 'lord-point', raise: 'lord-raise' };
const TH_SCREEN = 'theatre-screen'; // v0.42: the paper screen laid over each of the theatre's doorways (Art Pack 59)
// Loading: each figure is painted only once all its poses are in; one that fails, or isn't in after TUNING.paint.wait s, keeps v0.2's drawing
// and hit test for the session. The menu waits for both, so a figure never shows drawn and then painted.
const ART = { on: false, t: 0, im: {}, moon: { ok: false, bad: false }, ron: { ok: false, bad: false }, nin: { ok: false, bad: false }, shu: { ok: false, bad: false }, kat: { ok: false, bad: false }, fall: { ok: false, bad: false }, herm: { ok: false, bad: false }, paint: { ok: false, bad: false }, forest: { ok: false, bad: false }, pass: { ok: false, bad: false }, down: { ok: false, bad: false }, gate: { ok: false, bad: false }, palace: { ok: false, bad: false }, lord: { ok: false, bad: false }, theatre: { ok: false, bad: false }, screen: { ok: false, bad: false }, tops: { herm: { ok: false, bad: false }, forest: { ok: false, bad: false }, pass: { ok: false, bad: false }, down: { ok: false, bad: false }, gate: { ok: false, bad: false }, palace: { ok: false, bad: false }, theatre: { ok: false, bad: false } }, brush: { ok: false, bad: false }, seals: { ok: false, bad: false }, scene: { ok: false, bad: false }, road: { ok: false, bad: false }, scroll: { ok: false, bad: false }, mark: { ok: false, bad: false }, past: {}, tale: {}, // v0.12 B: past: each panel and the face on its own; v0.45: tale: the dawns' panels (taleLoad)
  oni: {}, oniLord: { ok: false, bad: false }, // v0.46: each kind's two masks; the shogun's demon form (demonLoad)
  eat: { ok: false, bad: false }, // v0.38: his taking the heart to his mouth (Art Pack 58)
  five: { slash: { ok: false, bad: false }, spear: { ok: false, bad: false }, brute: { ok: false, bad: false }, armor: { ok: false, bad: false }, heavy: { ok: false, bad: false } }, // v0.8: each of the five loads, or falls back, on his own
  steps: { slash: { ok: false, bad: false }, spear: { ok: false, bad: false }, brute: { ok: false, bad: false }, armor: { ok: false, bad: false }, heavy: { ok: false, bad: false } }, // v0.39: each man's walk2 and walk3, or his one walking painting
  dpose: { ok: false, bad: false }, plates: { ok: false, bad: false } }; // v0.39: the student's rush, lunge and slide (or his old poses); his painted plates (or the drawn ones)
// The painted shuriken (the focus meter), cropped to its 256 px file: c, r: its hub and the reach of its longest tip; tip: the first hook tip's
// angle from straight up (degrees, clockwise); lean: how far a blade's body sits counter-clockwise of its tip, so a lit wedge holds the whole blade.
const SHU = { file: 'shuriken', c: [128, 128], r: 124.5, tip: -3, lean: -14 };
const MASK = {};
function artLoad() {
  artAdopt(); if (ART.on) return; ART.on = true; demonLoad();
  const sets = { moon: ['moon'], ron: [...new Set(Object.values(RP).map((p) => p.file))], nin: [...new Set(Object.values(NP).map((p) => p.file)), KUNAI.file], shu: [SHU.file], kat: [KAT.file], fall: [...new Set(Object.values(FP).map((p) => p.file))], herm: HERM.files, paint: HERM.paint, forest: PLC[2].files, pass: PLC[3].files, down: PLC[4].files, gate: PLC[5].files, palace: PLC[6].files, lord: Object.values(LORD), theatre: PLC[7].files, screen: [TH_SCREEN], brush: [BRUSH.file, BRUSH.tas], seals: Object.keys(SEAL_COL).map((k) => `seal-${k}`), scene: SCN, road: ['road-scroll'] };
  for (const f of [...PAST.map((p) => p[0]), T.road.stops[4].past[0], T.road.stops[5].past[0], T.road.stops[6].past[0]].concat(FACE.join('|'))) { ART.past[f] = { ok: false, bad: false }; sets[f] = f.split('|'); } // the face's two go together // v0.31: and the gate's painting
  for (const k in TOPS) sets['top-' + k] = TOPS[k]; // v0.33: each place's top piece, or that place keeps its repeated row
  sets.scroll = SCROLL; // v0.16: both or neither (one that fails keeps the code-drawn scrolls)
  sets.mark = SECRET_ART; // v0.26
  sets.eat = [EAT.file]; // v0.38: his own, so he never waits on it
  for (const k in FPOSE) sets[k] = [...Object.keys(FPOSE[k].p).filter((p) => !XPOSE[p]).map((p) => `${FIGF[k]}-${p}`), FPOSE[k].w]; // v0.8
  for (const k in FPOSE) sets['steps-' + k] = WALKX.map((p) => `${FIGF[k]}-${p}`); // v0.39: his own set, so a failed load keeps his one walking painting
  sets.dpose = DPX.map((p) => `spearman-${p}`); sets.plates = DZN.map((z) => `plate-${z}`);
  for (const k in sets) {
    const F = ART[k] || ART.five[k] || ART.past[k] || ART.tops[k.slice(4)] || ART.steps[k.slice(6)], files = sets[k]; let left = files.length;
    for (const f of files) {
      const im = new Image();
      im.onload = () => { if (F.bad && !F.late) return; const c = CROP[f] || [0, 0, 1]; ART.im[f] = { im, x0: c[0], y0: c[1], k: c[2] }; if (--left === 0) { if (k === 'nin') buildMasks(new Set(Object.values(NP).map((p) => p.file)), T.paint.ninja); else if (FPOSE[k]) buildMasks(sets[k].slice(0, -1), T.paint.five[k] / FPOSE[k].h); else if (k.startsWith('steps-')) buildMasks(files, T.paint.five[k.slice(6)] / FPOSE[k.slice(6)].h); else if (k === 'dpose') buildMasks(files, T.paint.five.spear / FPOSE.spear.h); if (F.late) F.arrived = true; else F.ok = true; } }; // v0.43: a set that came in after its wait waits for the next scene (artAdopt)
      im.onerror = () => { F.bad = true; F.ok = false; F.late = false; F.arrived = false; };
      im.src = `assets/${f}.webp`;
    }
  }
}
// v0.45: the paintings of what he feels (READ): asked for when a night that could show them begins, or when the road could show them again; each on
// its own, never waited for (not in artSets): a panel looks for its painting as it begins, and shows its words alone without it
function taleLoad(key, roads) {
  for (const r of roads) for (const [f] of READ[key][r]) if (f && !ART.past[f] && !ART.tale[f]) {
    const F = ART.tale[f] = { ok: false, bad: false }, im = new Image();
    im.onload = () => { ART.im[f] = { im, x0: 0, y0: 0, k: 1 }; F.ok = true; }; im.onerror = () => { F.bad = true; }; im.src = `assets/${f}.webp`;
  }
}
const artSets = () => [ART.moon, ART.ron, ART.nin, ART.shu, ART.kat, ART.fall, ART.herm, ART.paint, ART.forest, ART.pass, ART.down, ART.gate, ART.palace, ART.lord, ART.theatre, ART.screen, ...Object.values(ART.tops), ART.brush, ART.seals, ART.scene, ART.road, ART.scroll, ART.mark, ...Object.values(ART.five), ...Object.values(ART.steps), ART.dpose, ART.plates, ...Object.values(ART.past), ART.eat];
function artTick(dt) { if (!ART.on) return; ART.t += dt; for (const F of artSets()) if (!F.ok && !F.bad && ART.t > T.paint.wait) { F.bad = true; F.late = true; } } // v0.43: only a load error is final; a set past its wait is the fallback for this scene
function artAdopt() { for (const F of artSets()) if (F.late && F.arrived) { F.late = false; F.arrived = false; F.bad = false; F.ok = true; } } // at a scene's start, never in the middle of a night
const artSettled = () => artSets().every((F) => F.ok || F.bad);
// What you see is what you cut: per ninja pose, a signed distance (painting pixels; negative inside) to the edge of his painting, on a grid of
// TUNING.paint.cell pixels, padded out past the cut's tolerance. Built once from the shipped files, so the same stroke always meets the same edge.
function chamfer(g, w, h) {
  const D = Math.SQRT2, at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 1e9 : g[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; g[i] = Math.min(g[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + D, at(x + 1, y - 1) + D); }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; g[i] = Math.min(g[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + D, at(x - 1, y + 1) + D); }
}
function buildMasks(files, sc) { // sc: stage units per painting pixel, for the padding
  const cs = T.paint.cell;
  for (const f of files) {
    const A = ART.im[f], sk = A.k * cs, w0 = Math.ceil(A.im.width / sk), h0 = Math.ceil(A.im.height / sk), pad = Math.ceil((T.cut.body + 4) / (sc * cs)) + 1;
    const c = document.createElement('canvas'); c.width = w0; c.height = h0;
    const x = c.getContext('2d'); x.drawImage(A.im, 0, 0, A.im.width / sk, A.im.height / sk);
    const px = x.getImageData(0, 0, w0, h0).data, gw = w0 + 2 * pad, gh = h0 + 2 * pad, n = gw * gh, inn = new Uint8Array(n);
    for (let j = 0; j < h0; j++) for (let i = 0; i < w0; i++) inn[(j + pad) * gw + i + pad] = px[(j * w0 + i) * 4 + 3] >= 110 ? 1 : 0;
    const out = new Float32Array(n), ins = new Float32Array(n);
    for (let i = 0; i < n; i++) { out[i] = inn[i] ? 0 : 1e9; ins[i] = inn[i] ? 1e9 : 0; }
    chamfer(out, gw, gh); chamfer(ins, gw, gh);
    const d = new Float32Array(n);
    for (let i = 0; i < n; i++) d[i] = (inn[i] ? 0.5 - ins[i] : out[i] - 0.5) * cs;
    const pts = [], box = [1e9, 1e9, -1e9, -1e9]; // v0.37: seeds of the burning fall, and the painting's own box (underShu)
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const v = d[j * gw + i], X = A.x0 - pad * cs + (i + 0.5) * cs, Y = A.y0 - pad * cs + (j + 0.5) * cs; if (v < -cs) pts.push([X, Y]); if (v < 0) { box[0] = Math.min(box[0], X - cs); box[1] = Math.min(box[1], Y - cs); box[2] = Math.max(box[2], X + cs); box[3] = Math.max(box[3], Y + cs); } }
    MASK[f] = { x0: A.x0 - pad * cs, y0: A.y0 - pad * cs, cs, gw, gh, d, box, pts: pts.filter((_, i) => i % Math.max(1, Math.floor(pts.length / T.wild.fire.fall.pts)) === 0) };
  }
}
function sdAt(m, sx, sy) { const i = Math.floor((sx - m.x0) / m.cs), j = Math.floor((sy - m.y0) / m.cs); return i < 0 || j < 0 || i >= m.gw || j >= m.gh ? 1e6 : m.d[j * m.gw + i]; }

// ---------- the run state. S is the whole run; `now` is its clock in real seconds (bullet time does not slow it).
let S = null, now = 0, EN = null;
// v0.11.1: what the last frame drew that costs (night 3): men laid down from the dark layer, runs of them, rims made, repaints of the dark picture
const WORK = { dark: 0, runs: 0, re: 0, rims: 0, moon: 0, md: 0 }; // moon: tinted moons made (v0.11.2), md: moons drawn this frame
function newPerf() { return { h: new Int32Array(T.perfLog.bins + 1), n: 0, sum: 0, slow: 0, bn: 0, bsum: 0, most: 0, t0: -1, last: -1, dn: 0, dsum: 0, dslow: 0, dmost: 0, re: 0, rwin: 0, rslow: 0 }; }
function perfTick(n) { // one rendered frame: the gap since the last one, binned; the first second and gaps from the background are skipped
  const P = T.perfLog, f = S.pf, t = performance.now();
  if (f.t0 < 0) f.t0 = t;
  const d = t - f.last; f.last = t;
  if (n > f.most) f.most = n;
  if (d <= 0 || d > P.gapMs || t - f.t0 < P.skipSecs * 1000) return;
  f.h[Math.min(P.bins, Math.floor(d / P.bin))]++; f.n++; f.sum += d;
  if (d > P.slowMs) f.slow++;
  if (n >= P.busy) { f.bn++; f.bsum += d; }
  if (WORK.re) { f.re++; f.rwin = P.reWin; } // the gap just ended held the last frame's work; a repaint's cost can land a frame or two later
  if (f.rwin > 0) { f.rwin--; if (d > P.slowMs) f.rslow++; }
  if (WORK.dark) { f.dn++; f.dsum += d; if (d > P.slowMs) f.dslow++; if (WORK.dark > f.dmost) f.dmost = WORK.dark; }
}
function perfResult() {
  const P = T.perfLog, f = S.pf; if (!P.on || !f.n) return null;
  let c = 0, i = 0; const goal = f.n * 0.95; while (i < P.bins && c + f.h[i] < goal) c += f.h[i++];
  const r1 = (v) => Math.round(v * 10) / 10, out = { ms: r1(f.sum / f.n), p95: r1((i + 0.5) * P.bin), slow: Math.round(100 * f.slow / f.n), most: f.most };
  if (f.bn) out.msBusy = r1(f.bsum / f.bn);
  if (f.dn || f.re) Object.assign(out, { slowN: f.slow, msDark: f.dn ? r1(f.dsum / f.dn) : 0, darkN: f.dn, slowDark: f.dslow, darkMost: f.dmost, re: f.re, slowRe: f.rslow }); // v0.11.1, night 3: where its time goes
  return out;
}
function newRun(fight) {
  RX = fight && NT.rx || MX; // v0.31: the gate's place in its night's fight (v0.31.1: the title, the smith and a memory's run stand him at the middle)
  S = {
    now: 0, fighters: [], shots: [], halves: [], parts: [], decals: [], floats: [], slashes: [], pending: [], cl: [], calls: [], disarms: 0, noBlood: -9,
    night: NT, waves: makeWaves(NT.seed, NT), wi: 0, wtimer: T.run.firstWave, idc: 0,
    score: 0, lives: T.run.hearts, chain: 0, bestChain: 0, focus: 0, clock: NT.secs, over: false, overAt: 0,
    kills: 0, bal: 0, lv: 0, lvShown: 0, lvName: null, lvLast: null, lvBreak: null, side: 0, parries: 0, kunaiCut: 0, btDone: 0, lastBT: 0, lastTotal: 0, newBest: false,
    best: EN ? nightSave(NT.id).best : 0, bestBT: EN ? EN.save.get('bestBT', 0) : 0,
    shake: 0, flash: 0, redFlash: 0, hs: 0, inv: 0, hurtT: 0, heartPop: [0, 0, 0], rstep: 0, rlean: 0, ts: 1, pk: null,
    pf: newPerf(),
    readyAt: -9, tapFx: null, missDust: 0,
    // the stroke in hand
    down: false, pid: null, nopeLate: false, pend: [], btQ: [], btHeld: [], heldAt: -1, trail: [], strokeId: 0, cutId: 0, leg: null, deadId: -1, bouncedId: -1, strokeHit: false, strokeLen: 0, spd: 0, downT: 0, whiffed: false, maxPx: 0,
    rn: { ef: 1, eft: 1, pal: 0, exp: 0, expMax: 1, x: 0, face: 1, w: 0, alW: 0.5, hand: [17, -37], swHand: null, swX: 0, crouch: 5, knee: 1, lean: 0, fwd: 2, wide: 5, sg: 1, sid: -1, rel: -1, brace: 0, bx: 0, by: 0, stag: 0, fcool: 0, bnc: 0, tr: [], o: null, mode: 'ready', sx: 0, g: null, sm: null, pAl: -0.1, cutP: 'across', sheL: 0, btr: [], btrGap: true },
  };
  now = 0; CL.P = null; kunaiOwners.length = 0; // v0.25: a cut kunai's thrower never crosses into another night
  twistSetup(); // v0.6: the night's gusts or lanterns, from its seed
  S.pw = powersNew(); // v0.18
  S.p2 = p2New(); // v0.38
  S.th = NT.theatre ? thNew() : null; // v0.42
  demonDeal(S.waves, NT.seed); // v0.46
  return S;
}

// ---------- fighters
// How far a climber is below the edge (off) and his hop at the top (up); the clip line is where the roof's edge hides him.
function climbAt(b) {
  const p = clamp(b.st / T.move.climb, 0, 1); let off, up = 0;
  const [o0, o1] = T.move.climbOff, [p0, p1] = T.move.climbAt; // v0.43: the offset he starts at and the one at the top of the wall, and the shares of the climb where it holds and where it rises
  if (p < p0) off = o0; else if (p < p1) off = lerp(o0, o1, ease((p - p0) / (p1 - p0))); else { const u = (p - p1) / (1 - p1); off = lerp(o1, 0, ease(u)); up = -9 * Math.sin(Math.PI * u); }
  return { off, up, clipB: GY - 4 + clamp((o1 - off) / o1, 0, 1) * 44 };
}
// A fighter you can see can be cut. The one exception is a climber whose head is still under the roof's edge.
const eaveDown = (e) => e.eave && e.state === 'walkh' && e.x <= T.place.gate.eave.hide - T.place.gate.eave.down; // v0.31.1: out from behind the gatehouse on the eave: drawn, rimmed and queued behind, not yet touchable (hid)
const hid = (e) => {
  if (e.state === 'shade') return true; // v0.42: a shadow on the paper
  if (e.state === 'door') return !thOutside(e); // v0.42: a man in his doorway cannot be struck until any of him is drawn past its jambs, in front of the wall (then as a man on a stair: body, fist, pole, plates; his steel not until he is out)
  if (e.hideX && e.state === 'walkh' && e.x > e.hideX) return true; // v0.12: still behind the cliff, on the ledge above his home
  if (e.door && e.state === 'adv' && e.x > T.place.gate.out) return true; // v0.31: not yet wholly out of the gatehouse's leaf, in front of its light
  if (e.stair && e.state === 'walkh') return false; // v0.41: on a stair he is a man walking in from the first frame of him drawn, under the buttons too
  if (e.rope && e.state === 'rope') return palTop(e) < VT + T.palace.top || shuHid(e); // v0.36: on a rope, once wholly on screen; v0.37.3: not while he lies under the button (a thrower's rope is near the left post)
  if (e.eave && e.state === 'walkh') return true; // v0.31.1: walking down the eave his head runs off the top of a phone's screen; he can be struck from his crouch at its tip
  if (shuHid(e)) return true; // v0.37: on the higher ground he passes under the shuriken's button; nothing judged sits under it
  if (e.state !== 'climb') return false;
  const c = climbAt(e);
  if (painted(e)) { const P = NP[npose(e)]; return e.y + ndy(e, true) + (P.top - P.by) * nsc(e) > c.clipB - T.cut.climbShow; }
  if (figP(e)) { const P = fpz(e); return e.y + fdy(e, true) + (P.top - P.by) * fsc(e) > c.clipB - T.cut.climbShow; } // v0.8
  const P = pose(e); return e.y + c.off * e.sc + c.up + (P.head[1] - 6) * e.sc > c.clipB - T.cut.climbShow;
};
const stairWait = (e) => palTop(e) < T.place.palace.floor + T.palace.top || shuHid(e); // v0.36's rule, kept for what is counted from it (arrive.rest, a thrower's seen, the queue, the facing): when a stair man was first touchable before v0.41
const hidWait = (e) => (e.stair && e.state === 'walkh' ? stairWait(e) : hid(e));
const HIGH = { walkh: 1, run: 1, cr: 1, leap: 1, rope: 1 };
const shuHid = (e) => !!HIGH[e.state] && underShu(e);
function underShu(e) { // v0.37: up high, does his painting's box, grown by what still meets a stroke (a graze, his kunai), lie under the shuriken's button (SHUB)?
  const g = T.cut.paint; let x0 = e.x - T.cut.underShu[0], x1 = e.x + T.cut.underShu[0], y0 = e.y - T.cut.underShu[1], y1 = e.y;
  if (painted(e) || figP(e)) { const fig = figP(e), P = fig ? fpz(e) : NP[npose(e)], m = MASK[P.file]; if (m) { const a = fig ? fW(e, P, [m.box[0], m.box[1]]) : nW(e, P, [m.box[0], m.box[1]]), b = fig ? fW(e, P, [m.box[2], m.box[3]]) : nW(e, P, [m.box[2], m.box[3]]); x0 = Math.min(a[0], b[0]); x1 = Math.max(a[0], b[0]); y0 = Math.min(a[1], b[1]); y1 = Math.max(a[1], b[1]); } }
  const k = painted(e) && !e.dead && !e.disarmed && nKunai(e), r = T.cut.kunaiParry; // the kunai in his fist, past his painting's edge
  for (const B of p2Shown() ? [SHUB, SHUB2] : [SHUB]) { // v0.38: the second button, once it shows, as the shuriken's
    if (x0 - g < B[2] && x1 + g > B[0] && y0 - g < B[3] && y1 + g > B[1]) return true;
    if (k && Math.min(k.s[0], k.s[2]) - r < B[2] && Math.max(k.s[0], k.s[2]) + r > B[0] && Math.min(k.s[1], k.s[3]) - r < B[3] && Math.max(k.s[1], k.s[3]) + r > B[1]) return true;
  }
  return false;
}
// the painted ninja (the kunai thrower): which painting, at what scale, and where a painting point is on the stage
const painted = (e) => e.kit === 'throw' && ART.nin.ok;
function npose(e) {
  const st = e.state;
  if (e.lower) return 'run-1'; // v0.5: backing away from the fallen ronin
  if (perched(e)) return 'run-1'; // v0.17.1: up on a place's bough, ledge or eave he waits in his low lunge (his wind-up stands too tall for the screen there)
  if (st === 'climb' || st === 'tell' || st === 'cr' || st === 'recover' || st === 'rope') return 'tell'; // v0.36: down a rope, his raised fist on it
  if (st === 'strike' || st === 'leap') return 'strike';
  if (st === 'knock' || st === 'stagger' || st === 'reel') return 'reel';
  return Math.sin(e.ph) > 0 ? 'run-1' : 'run-2';
}
const nsc = (e) => T.paint.ninja * e.sc / K;
const perched = (e) => e.state === 'cr' && !!placeOn();
// v0.15.1: on a place a climber is drawn only as low as his top still shows T.paint.tip above the edge (his blade, his hands, then his head),
// where the roof's start is under it; whether he can be cut (hid) goes by the roof's own depth (old), so he is as untouchable as before
const climbDy = (e, c, k, H, old) => c.off * (old || !placeOn() ? k : Math.min(k, (H + 4 - T.paint.tip) / 74)) + c.up;
const ndy = (e, old) => { // a climber is drawn this far below his feet
  if (e.state !== 'climb') { const p = npose(e); return p === 'run-1' ? (perched(e) ? 0 : -T.paint.runLift * e.sc / K) : p === 'run-2' ? T.paint.runSink * e.sc / K : 0; }
  const P = NP[npose(e)]; return climbDy(e, climbAt(e), e.sc * T.paint.climbK, (P.by - P.top) * nsc(e), old);
};
const npiv = (e, P) => [e.x, e.y + ndy(e) + (P.cy - P.by) * nsc(e)];
const nW = (e, P, q) => { const s = nsc(e), pv = npiv(e, P); return [pv[0] + e.f * (q[0] - P.cx) * s, pv[1] + (q[1] - P.cy) * s]; };
function nKunai(e) { // the kunai in his fist: grip, angle, and the steel segment [x1, y1, x2, y2]; none while he climbs, once he has thrown (in the lesson, until he walks in again), or once disarmed
  if (e.disarmed || e.state === 'climb' || (e.kit === 'throw' && ((e.state === 'strike' && e.st >= atkOf(e).hit) || (e.state === 'recover' && e.thrown)))) return null;
  const P = NP[npose(e)], g = nW(e, P, P.kn), a = e.f > 0 ? rad(P.ka) : Math.PI - rad(P.ka), L = T.paint.kunai * e.sc / K, u = [Math.cos(a), Math.sin(a)];
  return { g, a, s: [g[0] - u[0] * 2, g[1] - u[1] * 2, g[0] + u[0] * L, g[1] + u[1] * L] };
}
// a piece of a stroke against his painting (the ninja's, and since v0.8 the other five's): the deepest point it reaches (sd, stage units,
// negative inside), the first sample inside the painting, the first on his steel (capsules {s, r}) and how close it came to it, the first in
// his hand zone (a disc at the fist, or the halberd's pole) and, for the two armoured men, the first on a plate. A plate's capsule only says
// which plate a place is; it is met only where the painting is (prd-v0.8 2c), so a capsule may be drawn generously over its plate
function paintTest(e, ax, ay, bx, by, steel = [], hands = [], plates = [], bare = []) { // bare (v0.32, bullet time): plates still on, where his painting is no body to mark
  const sdf = pframe(e), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.6));
  const r = { n, sd: 1e9, x: ax, y: ay, inAt: -1, kAt: -1, kd: 1e9, kx: ax, ky: ay, kw: null, hAt: -1, hx: ax, hy: ay, pole: false, pAt: -1, px: ax, py: ay, pid: null }, hr = handR(e);
  for (let i = 0; i <= n; i++) {
    const x = lerp(ax, bx, i / n), y = lerp(ay, by, i / n), d = sdf(x, y);
    if (!(bare.length && d <= T.cut.plate && bare.some((c) => ptSeg(x, y, c.s[0], c.s[1], c.s[2], c.s[3]) <= c.r))) {
      if (d < r.sd) { r.sd = d; r.x = x; r.y = y; }
      if (d <= 0 && r.inAt < 0) r.inAt = i;
    }
    for (const k of steel) { const q = ptSeg(x, y, k.s[0], k.s[1], k.s[2], k.s[3]); if (q < r.kd) { r.kd = q; r.kx = x; r.ky = y; } if (q <= k.r && r.kAt < 0) { r.kAt = i; r.kw = k; } }
    if (r.hAt < 0) for (const h of hands) if (h.p ? Math.hypot(x - h.p[0], y - h.p[1]) <= hr : ptSeg(x, y, h.s[0], h.s[1], h.s[2], h.s[3]) <= h.r) { r.hAt = i; r.hx = x; r.hy = y; r.pole = !!h.pole; break; }
    if (r.pAt < 0 && d <= T.cut.plate) for (const c of plates) if (ptSeg(x, y, c.s[0], c.s[1], c.s[2], c.s[3]) <= c.r) { r.pAt = i; r.px = x; r.py = y; r.pid = c.id; break; }
  }
  return r;
}
// the signed distance (stage units, negative inside) from a stage point to the edge of the painting he is in now
function pframe(e) {
  if (figP(e)) { // a climber is drawn only above the roof's edge (the clip line), so he is cut only there (prd-v0.8 2c); a near miss counts
    // only where the painting it nears must be above the edge too (y + d <= the line), never a part of him the roof hides
    const P = fpz(e), s = fsc(e), m = MASK[P.file], y0 = e.y + fdy(e), cb = e.state === 'climb' ? climbAt(e).clipB : 1e9;
    return (x, y) => { if (y > cb) return 1e6; const d = sdAt(m, P.ox + e.f * (x - e.x) / s, P.by + (y - y0) / s) * s; return d > 0 && y + d > cb ? 1e6 : d; };
  }
  const P = NP[npose(e)], m = MASK[P.file], s = nsc(e), pv = npiv(e, P);
  return (x, y) => sdAt(m, P.cx + e.f * (x - pv[0]) / s, P.cy + (y - pv[1]) / s) * s;
}

// ---------- v0.8: the other five, painted (Art Pack 37). The swordsman, spearman, brute, armoured samurai and heavy are each five painted poses
// that snap (guard, walk, tell, strike, reel) and his weapon as its own piece, in his fist. The hit tests read the paintings as the ninja's do.
// Per pose, in the painting's own pixels facing right: ox, by: the point that stands on his place on the roof (guard: between his feet; tell,
// strike, reel: the planted foot where the guard's was; walk: the weapon fist where the guard's is) and the row his soles stand on; top: his
// highest pixel; kn: the weapon fist (reel: the open hand the weapon is flung up in); ka: the weapon's angle (degrees clockwise from pointing
// right); eye; hip; front: the weapon is drawn over him (otherwise behind, so the fist closes over the grip); pl: the armoured samurai's and the heavy's plates
// (capsules [x1, y1, x2, y2, r]: they only name which plate a place is, and are met only on painted pixels, so cover each plate generously); sash: the ends of his red sash. h: the guard's figure height (pixels), which TUNING.paint.five sets in stage units.
const FIGF = { slash: 'swordsman', spear: 'spearman', brute: 'brute', armor: 'armoured', heavy: 'heavy' }; // each kind's file names
const FPOSE = {
  slash: { w: 'swordsman-katana', h: 932, p: {
    guard: { ox: 513, by: 956, top: 24, kn: [605, 292], ka: -10, eye: [452, 120], hip: [423, 461] },
    walk: { ox: 508, by: 967, top: 35, kn: [600, 300], ka: -10, eye: [450, 118], hip: [423, 461] },
    tell: { ox: 567, by: 936, top: 38, kn: [552, 28], ka: -125, eye: [445, 112], hip: [423, 461] },
    strike: { ox: 402, by: 794, top: 270, kn: [950, 580], ka: 18, eye: [790, 340], hip: [490, 510] },
    reel: { ox: 652, by: 867, top: 113, kn: [106, 165], ka: -150, eye: [300, 210], hip: [410, 435] } } },
  spear: { w: 'spearman-halberd', h: 788, p: {
    guard: { ox: 493, by: 879, top: 91, kn: [872, 372], ka: -3, eye: [575, 225], hip: [513, 487] },
    walk: { ox: 365, by: 951, top: 146, kn: [744, 346], ka: -3, eye: [445, 250], hip: [410, 487] },
    tell: { ox: 516, by: 831, top: 73, kn: [125, 385], ka: 165, eye: [430, 215], hip: [410, 487] },
    strike: { ox: 410, by: 772, top: 255, kn: [897, 478], ka: 16, eye: [660, 370], hip: [436, 538] },
    reel: { ox: 432, by: 890, top: 87, kn: [716, 150], ka: -55, eye: [350, 235], hip: [461, 461] } } },
  brute: { w: 'brute-club', h: 890, p: {
    guard: { ox: 512, by: 942, top: 52, kn: [345, 75], ka: -135, eye: [600, 160], hip: [513, 513] },
    walk: { ox: 512, by: 925, top: 62, kn: [345, 80], ka: -135, eye: [585, 160], hip: [513, 487] },
    tell: { ox: 558, by: 915, top: 35, kn: [412, 50], ka: -150, eye: [480, 175], hip: [513, 513] },
    strike: { ox: 376, by: 689, top: 304, kn: [915, 592], ka: 10, eye: [775, 380], hip: [462, 487] },
    reel: { ox: 634, by: 876, top: 80, kn: [146, 120], ka: -135, eye: [690, 175], hip: [410, 435] } } },
  armor: { w: 'armoured-katana', h: 810, p: {
    guard: { ox: 500, by: 911, top: 101, kn: [892, 387], ka: -32, rf: [798, 445, 34], eye: [625, 250], hip: [510, 650], sash: [[400, 655], [615, 655]],
      pl: { helm: [575, 150, 605, 240, 62], padR: [330, 380, 420, 470, 70], padF: [640, 370, 680, 430, 50], chest: [480, 430, 520, 550, 85] } },
    walk: { ox: 502, by: 903, top: 77, kn: [855, 370], ka: -6, rf: [750, 381, 28], eye: [600, 240], hip: [500, 590], sash: [[400, 590], [600, 590]],
      pl: { helm: [570, 150, 585, 240, 55], padR: [350, 280, 430, 350, 65], padF: [610, 300, 640, 340, 45], chest: [520, 360, 560, 500, 75] } },
    tell: { ox: 527, by: 899, top: 77, kn: [815, 293], ka: -87, rf: [810, 398, 32], eye: [515, 215], hip: [490, 590], sash: [[400, 590], [600, 590]],
      pl: { helm: [495, 110, 505, 220, 55], padR: [320, 280, 360, 400, 70], padF: [590, 270, 630, 300, 45], chest: [440, 380, 500, 490, 75] } },
    strike: { ox: 381, by: 850, top: 114, kn: [911, 455], ka: 35, eye: [650, 200], hip: [480, 590], sash: [[400, 590], [600, 560]],
      pl: { helm: [625, 130, 635, 215, 55], padR: [340, 290, 420, 330, 60], padF: [600, 280, 640, 310, 45], chest: [440, 380, 530, 470, 75] } },
    reel: { ox: 654, by: 931, top: 91, kn: [819, 164], ka: -60, eye: [240, 195], hip: [420, 500], sash: [[380, 560], [560, 560]],
      pl: { helm: [215, 150, 245, 215, 55], padR: [300, 300, 340, 340, 55], padF: [480, 280, 520, 300, 45], chest: [380, 360, 450, 465, 75] } } } },
  // v0.32 (Art Pack 53): the heavy's and the armoured samurai's guard, walk and tell repainted with the fists held out clear of head and body;
  // kn is the front fist (the handoff's measure), ka the line from the rear fist through it, so the hilt runs back toward the other hand;
  // rf (v0.32.1): the rear fist [x, y, r], where the hilt is carried back to when the painted grip is too short (pieceAt)
  heavy: { w: 'heavy-nodachi', h: 958, p: {
    guard: { ox: 472, by: 994, top: 30, kn: [843, 332], ka: -15, rf: [692, 373, 35], eye: [575, 165], hip: [513, 487], sash: [[423, 487], [560, 487]],
      pl: { mask: [545, 145, 545, 145, 55], padR: [412, 217, 418, 217, 82], padF: [638, 225, 638, 245, 36], chest: [537, 252, 553, 252, 57] } },
    walk: { ox: 489, by: 973, top: 34, kn: [903, 312], ka: -26, rf: [768, 378, 38], eye: [590, 150], hip: [538, 487], sash: [[448, 487], [585, 487]],
      pl: { mask: [567, 127, 567, 153, 37], padR: [437, 217, 453, 217, 67], padF: [640, 210, 640, 250, 40], chest: [550, 240, 550, 250, 50] } },
    tell: { ox: 387, by: 968, top: 55, kn: [260, 157], ka: -100, eye: [585, 150], hip: [538, 513], sash: [[448, 513], [618, 513]],
      pl: { mask: [607, 127, 607, 163, 37], padR: [487, 157, 508, 157, 42], padF: [677, 212, 677, 233, 27], chest: [612, 242, 612, 348, 42] } },
    strike: { ox: 247, by: 922, top: 23, kn: [837, 328], ka: 40, eye: [585, 170], hip: [487, 487], sash: [[397, 487], [567, 487]],
      pl: { mask: [602, 177, 602, 218, 32], padR: [427, 202, 483, 202, 57], chest: [575, 385, 575, 455, 25] } }, // his far pauldron is behind his arm
    reel: { ox: 390, by: 943, top: 67, kn: [718, 145], ka: -70, eye: [215, 150], hip: [410, 487], sash: [[360, 487], [490, 487]],
      pl: { mask: [257, 117, 257, 158, 42], padR: [172, 267, 228, 267, 72], padF: [430, 220, 430, 220, 70], chest: [310, 350, 370, 350, 70] } } } },
};
// The weapon pieces, lying tip right, in their own pixels: grip: the point that sits in his fist; tip; butt: the far end behind the grip;
// steel: points down the middle of the hard part, from the guard (tsuba or collar) to the tip, with its half-width there ([x, y, hw]; a capsule
// between two takes the wider, so follow a tapering, curving tip with close points); pole: the halberd's pole ahead of his fist, a disarm
const FWPN = {
  'swordsman-katana': { grip: [236, 256], tip: [1465, 220], butt: 70, steel: [[406, 254, 46], [430, 259, 24], [646, 273, 24], [838, 280, 24], [1030, 280, 24], [1222, 270, 23], [1366, 255, 21], [1465, 220, 4]] },
  'armoured-katana': { grip: [190, 253], tip: [1501, 204], butt: 33, steel: [[369, 254, 83], [400, 260, 36], [609, 274, 37], [801, 278, 38], [993, 278, 38], [1185, 273, 36], [1377, 255, 31], [1411, 249, 31], [1443, 240, 26], [1473, 225, 17], [1491, 213, 10], [1501, 204, 4]] },
  'heavy-nodachi': { grip: [190, 257], tip: [2038, 188], butt: 8, steel: [[410, 255, 94], [440, 268, 45], [776, 293, 46], [1064, 302, 46], [1352, 299, 46], [1640, 280, 43], [1880, 252, 37], [1922, 241, 36], [1964, 232, 30], [2002, 212, 21], [2024, 200, 12], [2038, 188, 4]] },
  'spearman-halberd': { grip: [800, 268], tip: [1934, 180], butt: 55, pole: [[800, 268], [1300, 268], 20], steel: [[1303, 270, 52], [1351, 281, 41], [1495, 291, 42], [1639, 290, 41], [1783, 274, 40], [1879, 239, 28], [1934, 182, 4]] },
  'brute-club': { grip: [230, 262], tip: [1455, 262], butt: 70, steel: [[420, 264, 30], [700, 264, 40], [900, 262, 66], [1200, 258, 78], [1440, 258, 70]] },
};
// v0.39 (Art Pack 57): walk2 (the passing step) and walk3 (the other foot forward) keep walk's points, as the handoff kept everything above
// the belt from walk's own pixels. sl: his painted step, how far a planted foot goes back from walk's front foot to walk3's back foot (pixels)
const WALKX = ['walk2', 'walk3'], WALK4 = ['walk', 'walk2', 'walk3', 'walk2'], STEPPX = { slash: 538, spear: 485, brute: 493, armor: 458, heavy: 420 };
for (const k in FPOSE) { const w = FPOSE[k].p.walk; w.sl = STEPPX[k]; for (const p of WALKX) FPOSE[k].p[p] = { ...w }; }
// v0.39 (Art Pack 56): the student runs in for the overhead (rush), lunges in for the thrust, is thrown back (slide). Points measured on their
// own canvases (the handoff), ox just behind his hip as guard's is; then all scaled by z, with their crops, so his hat is the size it is in his guard
const DPX = ['rush', 'lunge', 'slide'], XPOSE = { walk2: 1, walk3: 1, rush: 1, lunge: 1, slide: 1 }; // XPOSE: loaded on their own (artLoad)
Object.assign(FPOSE.spear.p, {
  rush: { z: 1.16, ox: 591, by: 879, top: 44, kn: [363, 95], ka: -54, eye: [775, 310], hip: [611, 490] },
  lunge: { z: 1.16, ox: 479, by: 879, top: 301, kn: [977, 509], ka: -1, eye: [625, 420], hip: [499, 610] },
  slide: { z: 1.1, ox: 442, by: 879, top: 22, kn: [162, 85], ka: 180, eye: [335, 205], hip: [462, 477] },
});
for (const pn of DPX) {
  const P = FPOSE.spear.p[pn], z = P.z, c = CROP[`spearman-${pn}`];
  for (const q of ['ox', 'by', 'top']) P[q] *= z; for (const q of ['kn', 'eye', 'hip']) P[q] = P[q].map((v) => v * z);
  CROP[`spearman-${pn}`] = [c[0] * z, c[1] * z, c[2] / z];
}
for (const k in FPOSE) for (const pn in FPOSE[k].p) FPOSE[k].p[pn].file = `${FIGF[k]}-${pn}`;
const fpn = (e) => { // which painting: the walk pair only while he moves; the wind-up also for the climb and the drop; reel when knocked, staggered or disarmed
  if (e.pose) return e.pose; // v0.30: the duel's student is posed by his fight
  const st = e.state;
  if (e.lower || st === 'recover') return 'guard';
  if (st === 'climb' || st === 'cr' || st === 'leap' || st === 'tell' || st === 'rope') return 'tell'; // v0.36: down a rope, his raised fist on it
  if (st === 'strike') return 'strike';
  if (st === 'knock' || st === 'stagger' || st === 'reel') return 'reel';
  const mv = e.hopping || e.rush || st === 'walkh' || st === 'run' || st === 'flee' || (e.x0 != null && e.x0 !== e.x);
  if (!(ART.steps[e.kit] && ART.steps[e.kit].ok)) return mv && Math.sin(e.ph) <= 0 ? 'walk' : 'guard'; // his one walking painting, as before v0.39
  if (!mv && !(now - (e.mvT ?? -9) < T.walk.hold)) return 'guard'; // v0.39: a man edging up behind another keeps walking, not flickering to his guard
  return WALK4[Math.floor((e.wd || 0) / wHalf(e)) % 4];
};
const wHalf = (e) => FPOSE[e.kit].p.walk.sl * fsc(e) * T.walk.stride / 2; // v0.39: the ground one walking painting covers: half his step
const wBob = (e) => (fpn(e) === 'walk2' && ART.steps[e.kit] && ART.steps[e.kit].ok ? T.walk.bob * e.sc / (K * T.fighters[e.kit].size) : 0);
const figP = (e) => !!FPOSE[e.kit] && ART.five[e.kit].ok;
const fpz = (e) => FPOSE[e.kit].p[fpn(e)];
const fsc = (e) => T.paint.five[e.kit] / FPOSE[e.kit].h * e.sc / (K * T.fighters[e.kit].size); // stage units per painting pixel
const fdy = (e, old) => { if (e.state !== 'climb') return 0; const P = fpz(e), H = (P.by - P.top) * fsc(e); return climbDy(e, climbAt(e), H / 64, H, old); }; // a climber is drawn this far below his feet
const fW = (e, P, q) => [e.x + e.f * (q[0] - P.ox) * fsc(e), e.y + fdy(e) + (q[1] - P.by) * fsc(e)];
const figArmed = (e) => !!e.pl && !e.cracked && !!fpz(e).pl; // the armoured samurai's and (v0.8, Pack 37 step 3) the heavy's painted plates
// his weapon in pose pn: the piece placed in his fist (g, its angle a in his own facing-right frame, ws: stage units per piece pixel), and the
// stage point of any of its pixels; null once he has lost it
function fWeapon(e, pn = fpn(e)) {
  if (e.disarmed || e.dropW) return null; // v0.15: dropW: a fallen man's pieces, his sword already lying apart from them
  const F = FPOSE[e.kit], P = F.p[pn], Wd = FWPN[F.w], g = fW(e, P, P.kn), a = rad(P.ka + (e.dka || 0)), c = Math.cos(a), s = Math.sin(a); // v0.30: dka, the duel turns his weapon
  const ws = T.paint.wlen[e.kit] / Math.hypot(Wd.tip[0] - Wd.grip[0], Wd.tip[1] - Wd.grip[1]) * e.sc / (K * T.fighters[e.kit].size);
  const W_ = (q) => { const dx = q[0] - Wd.grip[0], dy = q[1] - Wd.grip[1]; return [g[0] + e.f * (dx * c - dy * s) * ws, g[1] + (dx * s + dy * c) * ws]; };
  return { e, pn, P, Wd, file: F.w, g, a, ws, f: e.f, W: W_ };
}
const fCaps = (Wp, tol) => { const out = [], st = Wp.Wd.steel; for (let i = 1; i < st.length; i++) { const a = Wp.W(st[i - 1]), b = Wp.W(st[i]); out.push({ s: [a[0], a[1], b[0], b[1]], r: Math.max(st[i - 1][2], st[i][2]) * Wp.ws + tol }); } out.push(out.shift()); return out; }; // the blade first, the guard last
const fSteel = (e, Wp, tol) => { const c = fCaps(Wp, tol); if (bigHand(e)) c.pop(); return c; }; // his hard edges: the blade, and the guard but on the armoured samurai and the heavy (v0.32.1: theirs is part of the hand)
function fPole(Wp) { const p = Wp.Wd.pole; if (!p) return null; const a = Wp.W(p[0]), b = Wp.W(p[1]); return { s: [a[0], a[1], b[0], b[1]], r: p[2] * Wp.ws + T.cut.steel, pole: true }; }
function fPlates(e) { const P = fpz(e), s = fsc(e), out = []; for (const id in e.pl) { const c = P.pl[id]; if (!c) continue; const a = fW(e, P, [c[0], c[1]]), b = fW(e, P, [c[2], c[3]]); out.push({ id, s: [a[0], a[1], b[0], b[1]], r: c[4] * s + T.cut.plate, e }); } return out; }
const atkOf = (e) => T.attacks[e.atk] || T.attacks.punch;
// where he starts his blow: grown men step in closer rather than strike from further off; reach: the size his blow is measured at (v0.3's size, a tenth more)
const rangeOf = (e) => { const F = T.fighters[e.kit]; return atkOf(e).range * e.sc * (F.reach || F.size) / F.size; };
// v0.17.1: two men do not begin a climb within T.move.apart of each other less than T.move.apartGap apart. A man who would takes the next free
// spot outward (a step of apart at a time, kept inside the view), or waits out the time, whichever keeps him nearer his own spot; returns the wait, or 0 once he is out
function spawnApart(it) {
  if (it.sig) { palaceSig(it); return 0; } // v0.36: the lord's signal, before its men
  const b = spawn(it, VL, VR); if (b.state !== 'climb') return 0;
  const near = (x) => S.cl.filter((c) => Math.abs(c.x - x) < T.move.apart), M = T.move;
  if (!near(b.x).length) { S.cl.push({ x: b.x, age: 0 }); return 0; }
  const out = Math.sign(b.x - RX) || b.s, x0 = b.x; let x = x0;
  while (near(x).length && Math.abs(x - RX) < 800) x += out * M.apart;
  const wait = Math.max(...near(x0).map((c) => M.apartGap - c.age));
  if (x > VL + 40 && x < VR - 40 && Math.abs(x - x0) <= wait * M.apartPace) { b.x = x; S.cl.push({ x, age: 0 }); return 0; }
  S.fighters.pop(); S.idc--; return wait;
}
function spawn(it, vl, vr) {
  const F = T.fighters[it.kit], s = it.s, r = makeRng(it.seed);
  const b = { id: S.idc++, kit: it.kit, atk: F.atk, s, f: -s, x: 0, y: GY, gy: GY, vx: 0, vy: 0, state: 'adv', st: 0, wt: 0, ph: r() * 6,
    speed: F.speed + it.j * T.fighters.jitter, gt: it.kit === 'throw' ? 99 : 0.15 + it.j * 0.3, sc: K * F.size * (1 + T.fighters.vary * Math.round((2 * r() - 1) * 2) / 2),
    hopping: false, done: false, parry: -1, r };
  b.oni = DEMON.of.get(it) ?? b.id % 2; // v0.46: his mask
  if (it.kit === 'armor') b.pl = { helm: 1, padF: 1, padR: 1, chest: 1 };
  if (it.kit === 'heavy') b.pl = { mask: 1, padF: 1, padR: 1, chest: 1 };
  if (NT.palace) palaceArrive(b, it, vl, vr); // v0.36: down the stairs or the ropes, as the lord signalled
  else if (NT.theatre && it.door != null && placeOn()) theatreArrive(b, it); // v0.42: a shadow on his screen first
  else if (NT.gate) gateArrive(b, it, vl, vr); // v0.31: one way in
  else if (hermOn()) hermArrive(b, it, vl, vr); // v0.12: night 1's arrivals come from what the painting shows
  else if (placeOn() && (it.arr === 'drop' || it.arr === 'beam')) placeArrive(b, it, vl, vr); // v0.14: from the forest's boughs, the pass's ledges
  else if (it.arr === 'climb') { b.state = 'climb'; b.x = RX + s * (120 + it.j * 230); }
  else if (it.arr === 'drop') { b.x = s < 0 ? vl - 40 : vr + 40; b.y = b.gy = PY; b.state = 'walkh'; b.tx = s < 0 ? PLX - 24 : W - PLX + 24; b.land = RX + s * (100 + it.j * 130); }
  else if (it.arr === 'beam') { b.x = s < 0 ? vl - 40 : vr + 40; b.y = b.gy = PY; b.state = 'run'; b.tx = RX + s * 80; b.land = RX - s * (80 + it.j * 70); }
  else b.x = s < 0 ? vl - 40 : vr + 40;
  arriveClear(b, vl, vr);
  if (b.state === 'shade') S.th.shades.push(b); else S.fighters.push(b); // v0.42: a shadow is no man on the stage yet
  return b;
}
function arriveClear(b, vl, vr) { // v0.32: a climber or a dropper comes down at least his range plus arrive.clear from the ronin, moved outward along the edge and kept in view
  if (NT.gate || (NT.palace && placeOn()) || b.state === 'shade') return; // night 5's arrivals are its own (prd-v0.31); night 6's ropes are cleared when the lord signals (ropeX); v0.42: night 7's screens are chosen clear of each kind's reach
  const A = T.arrive, need = rangeOf(b) + A.clear, lo = vl + A.keep, hi = vr - A.keep;
  const out = (x) => { const s = Math.sign(x - RX) || b.s || 1; return Math.abs(x - RX) >= need ? x : clamp(RX + s * need, lo, hi); };
  if (b.state === 'climb') b.x = out(b.x);
  else if (b.land != null) { const L = out(b.land); b.land = L === b.land ? L : L + (Math.sign(L - RX) || 1) * 4; } // the leap lands within a few units of its mark
}

// The pose, in local coordinates (feet at 0,0, facing +x): lean, hip, head, shoulders, hands, legs, the weapon, and the part that strikes.
function pose(b, ov) {
  const st = b.state, A = atkOf(b), ph = b.ph || 0, gy = b.gy || GY, am = b.atk === 'cleave' ? 'slash' : b.atk;
  let mode = 'guard', tp = 0, su = 0;
  if (st === 'tell') { tp = ease(clamp(b.st / b.wt, 0, 1)); mode = am; }
  else if (st === 'strike') { su = easeOut(clamp(b.st / A.strike, 0, 1)); mode = am + 'S'; }
  else if (st === 'cr') { tp = ease(clamp(b.st / b.wt, 0, 1)); mode = 'hop'; }
  else if (st === 'stagger' || st === 'reel') mode = 'stagger';
  else if (st === 'leap') mode = 'fly';
  else if (st === 'knock') mode = 'knock';
  else if (st === 'climb') mode = 'climb';
  const air = b.y < gy - 4 || st === 'leap' || st === 'knock' || st === 'climb';
  const spearKit = b.kit === 'spear' && !b.disarmed, swordKit = ((b.kit === 'slash' || b.kit === 'armor' || b.kit === 'heavy') && !b.disarmed && !b.dropW) || spearKit;
  const SL = spearKit ? 60 : (b.kit === 'heavy' ? 74 : 46);
  let lean = 0.1, drop = 0, fh = [15, -27], rh = [9, -21], ang = -0.55, hilt = null, kick = null, eyes = false;
  let kn = b.kit === 'throw' && !b.disarmed ? { a: -0.85 } : null;
  if (spearKit) { hilt = [13, -29]; ang = -1.05; }
  if (b.kit === 'brute') fh = [21, -25]; // his club hand held out from his bulk, where it can be seen
  if (b.kit === 'armor' || b.kit === 'heavy') { fh = b.kit === 'heavy' ? [24, -2] : [20, -2]; ang = 0.25; } // armour's guard (A1d): hands low at the hip, the blade forward and down in front of them
  const walk = ((st === 'adv' || st === 'walkh' || st === 'run' || st === 'flee') && !b.hopping) ? Math.sin(ph) * 0.03 : 0; lean += walk;
  if (st === 'run' || st === 'flee' || b.rush) lean += 0.22;
  if (mode === 'punch') { lean = 0.1 - 0.3 * tp; drop = 2 * tp; fh = mix(fh, [-10, -12], tp); rh = mix(rh, [13, -30], tp); }
  else if (mode === 'punchS') { lean = -0.2 + 0.5 * su; drop = 2 * (1 - su); fh = mix([-10, -12], [40, -24], su); rh = mix([13, -30], [6, -22], su); }
  else if (mode === 'kick') { lean = 0.1 - 0.42 * tp; fh = mix(fh, [12, -34], tp); rh = mix(rh, [-12, -22], tp); kick = { k: mix([5, -12], [14, -22], tp), f: mix([6, 0], [1, -9], tp) }; }
  else if (mode === 'kickS') { lean = -0.32 + 0.12 * su; fh = [12, -34]; rh = [-12, -22]; kick = { k: mix([14, -22], [25, -26], su), f: mix([1, -9], [51, -28], su) }; }
  else if (mode === 'slash') { lean = 0.1 - 0.25 * tp; hilt = mix(fh, [9, -47], tp); ang = lerp(ang, -1.85, tp); }
  else if (mode === 'slashS') { const u = su * su * (3 - 2 * su); lean = -0.15 + 0.5 * u; hilt = mix([9, -47], [26, -22], u); ang = lerp(-1.85, 0.6, u); }
  else if (mode === 'sweep') { lean = 0.1 - 0.3 * tp; hilt = mix([13, -29], [0, -42], tp); ang = lerp(-1.05, -2.5, tp); }
  else if (mode === 'sweepS') { const u = su * su * (3 - 2 * su); lean = -0.2 + 0.6 * u; hilt = mix([0, -42], [28, -20], u); ang = lerp(-2.5, 0.45, u); }
  else if (mode === 'throw' && kn) { lean = 0.1 - 0.3 * tp; fh = mix(fh, [-14, -44], tp); rh = mix(rh, [10, -26], tp); kn = { a: lerp(-0.85, -1.35, tp) }; }
  else if (mode === 'throwS' && kn) { lean = -0.2 + 0.45 * su; fh = mix([-14, -44], [38, -38], su); rh = [8, -24]; kn = { a: lerp(-1.35, -0.05, su) }; }
  else if (mode === 'slam') { lean = 0.1 - 0.38 * tp; fh = mix(fh, [11, -56], tp); rh = mix(rh, [3, -54], tp); }
  else if (mode === 'slamS') { lean = -0.28 + 0.75 * su; drop = 4 * su; fh = mix([11, -56], [38, -12], su); rh = mix([3, -54], [30, -10], su); }
  else if (mode === 'stagger') { lean = -0.4; fh = [16, -40]; rh = [-12, -36]; }
  else if (mode === 'hop') { lean = 0.1 + 0.3 * tp; drop = 13 * tp; fh = mix(fh, [-8, -8], tp); rh = mix(rh, [-12, -12], tp); eyes = true; if (kn) kn = { a: lerp(-0.85, -0.3, tp) }; }
  else if (mode === 'fly') { lean = 0.55; fh = [30, -26]; rh = [24, -16]; eyes = true; if (kn) kn = { a: -0.04 }; }
  else if (mode === 'knock') { lean = -0.5; fh = [18, -38]; rh = [-14, -34]; }
  else if (mode === 'climb') { lean = 0.04; fh = [7, -60]; rh = [-7, -60]; }
  if (st === 'recover') { lean = 0; fh = [10, -16]; rh = [6, -14]; }
  if (b.lower) { lean = -0.06; fh = [12, -14]; rh = [7, -13]; hilt = null; ang = spearKit ? 0.55 : 1.0; } // v0.5: the ronin is down; he lowers his weapon
  if (b.kit === 'throw' && ((st === 'strike' && b.st >= A.hit) || st === 'recover')) kn = null;
  const hy = -24 + drop;
  const abs = (p) => { const q = R2(p, lean); return [q[0], hy + q[1]]; };
  const P = { hy, lean, hip: [0, hy], head: abs([0, -32]), fsh: abs([3, -21]), rsh: abs([-3, -21]), sword: null, limb: null, tip: null, eyes: eyes || tp > 0.3 || st === 'strike', air };
  let fhand = abs(fh), rhand = abs(rh);
  if (swordKit) {
    const h = abs(hilt || fh), a = ang + lean;
    P.sword = [h, [h[0] + Math.cos(a) * SL, h[1] + Math.sin(a) * SL]]; fhand = h; rhand = [h[0] - 4, h[1] + 3]; P.tip = P.sword[1];
    if (spearKit) P.tip = [P.sword[1][0] + Math.cos(a) * 34, P.sword[1][1] + Math.sin(a) * 34];
  }
  if (ov && ov.hands) { fhand = ov.hands[0]; rhand = ov.hands[1]; }
  P.fh = fhand; P.rh = rhand; P.elf = bend(P.fsh, fhand, -5); P.elr = bend(P.rsh, rhand, -5);
  if (kn && !ov) P.kn = { p: fhand, a: kn.a };
  if (mode === 'punch' || mode === 'punchS' || mode === 'slamS') { P.limb = [P.fsh, fhand]; P.tip = fhand; }
  if (b.kit === 'brute' && !b.disarmed) {
    const ca = b.lower ? 1.0 : mode === 'slam' ? lerp(-1.15, -2.15, tp) : (mode === 'slamS' ? lerp(-2.15, 0.75, su) : -1.15), u = [Math.cos(ca), Math.sin(ca)];
    P.club = { h: fhand, u, a: ca }; if (mode === 'slamS') P.tip = [fhand[0] + u[0] * 46, fhand[1] + u[1] * 46];
  }
  let ff, rf, bk = 3;
  if (air) {
    if (mode === 'climb') { const w = Math.sin(now * 14 + b.id) * 5; ff = [3 + w, hy + 19]; rf = [-3 - w, hy + 21]; bk = 5; }
    else if (mode === 'fly') { ff = [-6, hy + 10]; rf = [-12, hy + 14]; bk = -6; }
    else { ff = [8, hy + 13]; rf = [-6, hy + 19]; bk = 6; }
  } else {
    const stride = ((st === 'adv' || st === 'walkh') && !b.hopping && !b.rush) ? Math.sin(ph) * 8 : (st === 'run' || st === 'flee' || b.rush ? Math.sin(ph) * 13 : 0);
    ff = [5 + stride, 0]; rf = [-5 - stride, 0]; bk = 3 + drop * 0.7;
    if (mode === 'hop') { ff = [9, 0]; rf = [-7, 0]; }
    if (kick) { rf = [-7, 0]; bk = 2; }
  }
  const hF = [3, hy], hR = [-3, hy];
  if (kick) { P.legs = { f: [hF, kick.k, kick.f], r: [hR, bend(hR, rf, 2), rf] }; P.limb = [hF, kick.f]; P.tip = kick.f; }
  else P.legs = { f: [hF, bend(hF, ff, bk), ff], r: [hR, bend(hR, rf, bk), rf] };
  return P;
}
const toW = (b, p) => [b.x + b.f * p[0] * b.sc, b.y + p[1] * b.sc];
function bodySeg(b) {
  if (painted(b)) { const P = NP[npose(b)], a = nW(b, P, P.hip), h = nW(b, P, P.eye); return [a[0], a[1] + 16 * b.sc, h[0], h[1]]; } // as v0.2's: below his sash, up to his eye
  if (figP(b)) { const P = fpz(b), a = fW(b, P, P.hip), h = fW(b, P, P.eye); return [a[0], a[1] + 16 * K, h[0], h[1]]; } // v0.8: the same, on his painting
  const P = pose(b), a = toW(b, [P.hip[0], P.hip[1] + 16]), h = toW(b, [P.head[0], P.head[1] - 6]);
  if (b.state === 'climb') { const c = climbAt(b), dy = c.off * b.sc + c.up; a[1] += dy; h[1] += dy; } // he is drawn that far below his feet
  return [a[0], a[1], h[0], h[1]];
}
function limbSeg(b) {
  if ((b.state !== 'tell' && b.state !== 'strike') || figP(b)) return null; // v0.8: a painted man's arm is his painting
  const P = pose(b); if (!P.limb) return null;
  const a = toW(b, P.limb[0]), c = toW(b, P.limb[1]);
  if (handW(b)) { const dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1, k = Math.max(0.3, 1 - T.hand.r / L); c[0] = a[0] + dx * k; c[1] = a[1] + dy * k; } // his weapon arm stops short of his hand
  return [a[0], a[1], c[0], c[1]];
}
function swordWorld(b) { // the hard edge: a katana's blade, a halberd's big blade (not its pole)
  if (figP(b)) { const Wp = fWeapon(b); if (!Wp || hid(b) || b.kit === 'brute') return null; const st = Wp.Wd.steel, a = Wp.W(st[0]), c = Wp.W(st[st.length - 1]); return [a[0], a[1], c[0], c[1]]; } // v0.8: the painted blade, end to end
  const P = pose(b); if (!P.sword || hid(b)) return null;
  const s0 = P.sword[0], s1 = P.sword[1], dx = s1[0] - s0[0], dy = s1[1] - s0[1], L = Math.hypot(dx, dy) || 1;
  const [a, c] = b.kit === 'spear' ? [s1, [s1[0] + dx / L * 34, s1[1] + dy / L * 34]] : [[s0[0] + dx * 0.22, s0[1] + dy * 0.22], s1];
  const A = toW(b, a), C = toW(b, c); return [A[0], A[1], C[0], C[1]];
}
function poleWorld(b) { // the halberd's wooden pole
  if (figP(b)) { const Wp = fWeapon(b); if (!Wp || hid(b)) return null; const q = fPole(Wp); return q ? q.s : null; } // v0.8
  const P = pose(b); if (b.kit !== 'spear' || b.disarmed || !P.sword || hid(b)) return null;
  const s0 = P.sword[0], s1 = P.sword[1], a = toW(b, [s0[0] + (s1[0] - s0[0]) * 0.3, s0[1] + (s1[1] - s0[1]) * 0.3]), c = toW(b, s1);
  return [a[0], a[1], c[0], c[1]];
}
// armour: capsules in the hip frame, [x1, y1, x2, y2, r]. The waist between the chest plate and the skirt is cloth (the sash).
const PLATES = {
  armor: { helm: [0, -34, 0, -32, 9], padF: [12, -20, 12, -19, 5], padR: [-12, -20, -12, -19, 5], chest: [0, -16, 0, -12, 6.5] },
  heavy: { mask: [1, -33, 1, -31, 9.5], padF: [14, -19, 14, -18, 7], padR: [-14, -19, -14, -18, 7], chest: [0, -15, 0, -11, 8] },
};
const hipW = (e, P, p) => { const q = R2(p, P.lean); return toW(e, [P.hip[0] + q[0], P.hip[1] + q[1]]); };
function plateCaps(e) {
  if (figP(e)) return figArmed(e) && !e.dead && !e.disarmed && !hid(e) && e.state !== 'climb' ? fPlates(e) : []; // v0.8: the plates on his painting. Hauling himself over the edge he has none (prd-v0.8 2b), as v0.2's code plates never followed him down it
  if (!e.pl || e.cracked || e.dead || e.disarmed || hid(e)) return [];
  const P = pose(e), d = PLATES[e.kit], out = [];
  for (const id in e.pl) { const c = d[id], a = hipW(e, P, [c[0], c[1]]), b = hipW(e, P, [c[2], c[3]]); out.push({ id, s: [a[0], a[1], b[0], b[1]], r: c[4] * e.sc, e }); }
  return out;
}
function clubSeg(e, P) { const u = P.club.u, h = P.club.h, a = toW(e, [h[0] + u[0] * 18, h[1] + u[1] * 18]), c = toW(e, [h[0] + u[0] * 48, h[1] + u[1] * 48]); return [a[0], a[1], c[0], c[1]]; }
// The steel a real-time stroke can meet: blade, kunai in hand, club. A fighter who is staggered, knocked back or recovering has nothing up.
const STEEL_UP = { adv: 1, tell: 1, strike: 1, fly: 1 };
const steelUp = (e) => !!STEEL_UP[e.state]; // v0.41: a man on a stair (walkh) is not in STEEL_UP: a stroke passes his blade there, as on ronin-v68
function steelEdges(e) {
  const out = []; if (e.dead || e.disarmed || hid(e) || !steelUp(e) || (e.state === 'strike' && e.done)) return out;
  if (painted(e)) return out; // v0.37: a thrower's kunai in the fist is his hand (kunaiHand), not steel
  if (figP(e)) { const Wp = fWeapon(e); if (Wp) for (const c of fSteel(e, Wp, T.cut.steel)) out.push({ s: c.s, r: c.r, w: T.fighters[e.kit].w }); return out; } // v0.8: the painted steel
  const sw = swordWorld(e); if (sw) out.push({ s: sw, w: T.fighters[e.kit].w });
  const P = pose(e);
  if (e.kit === 'brute' && P.club) out.push({ s: clubSeg(e, P), w: 'club' });
  return out;
}
// v0.37: a thrower's kunai in his fist is part of his hand: a stroke that meets it disarms him as his fist does (as wide as it was steel), in the lesson too.
// Fallback figures: the drawn kunai.
function kunaiHand(e) {
  if (e.kit !== 'throw' || e.dead || e.disarmed || hid(e)) return null;
  const r = inSwing(e) ? T.cut.kunaiParry : T.cut.kunaiHit;
  if (painted(e)) { const k = nKunai(e); return k ? { s: k.s, r } : null; }
  const P = pose(e); if (!P.kn) return null; const q = P.kn, a = toW(e, [q.p[0] - 3 * Math.cos(q.a), q.p[1] - 3 * Math.sin(q.a)]), c = toW(e, [q.p[0] + 14 * Math.cos(q.a), q.p[1] + 14 * Math.sin(q.a)]);
  return { s: [a[0], a[1], c[0], c[1]], r: T.cut.edge };
}
// The hard edges in bullet time: the blades and the club of those caught in it (v0.32: no plate; a line goes on over a plate, which is simply no mark).
function weaponCaps(e) {
  const out = []; if (e.dead || e.disarmed || hid(e) || (e.stair && e.state === 'walkh') || (S.pk && !e.peak)) return out;
  if (figP(e)) { const Wp = fWeapon(e); if (Wp) for (const c of fSteel(e, Wp, T.bt.steel)) out.push({ s: c.s, r: c.r, e }); return out; } // v0.8
  const sw = swordWorld(e); if (sw) out.push({ s: sw, r: e.kit === 'heavy' || e.kit === 'spear' ? 7 : 5, e });
  if (e.kit === 'brute') { const P = pose(e); if (P.club) out.push({ s: clubSeg(e, P), r: 9 * e.sc / K, e }); }
  return out;
}
const leadOf = (e) => (e.lead != null ? e.lead : T.fighters[e.kit] && T.fighters[e.kit].w === 'kunai' ? T.kunaiLead : T.parryLead); // v0.30: the duel's window
const inSwing = (e) => e.state === 'strike' || (e.state === 'tell' && e.wt > 0 && e.st >= e.wt * leadOf(e));
const rested = (e) => S.lesson || S.duel || (e.touchAt != null && now - e.touchAt >= T.arrive.rest); // v0.32: no wind-up sooner than arrive.rest after he could first be touched
const given = (e) => e.atk !== 'throw' || S.lesson || S.duel || (e.seen || 0) >= T.thrower.minSeen - atkOf(e).wind - atkOf(e).hit; // v0.37: a thrower's first kunai leaves his fist no sooner than thrower.minSeen after he could be struck and disarmed on screen
const inView = (e) => e.x > VL + T.cut.view && e.x < VR - T.cut.view; // v0.12.1: at the hermitage too, before the cliff and his home (lit by his lamp, hermRims)
function aheadDist(b) {
  let m = -1e3; const d = Math.abs(b.x - RX);
  for (const o of S.fighters) { if (o === b || o.dead || o.disarmed || o.s !== b.s || (hidWait(o) && !eaveDown(o)) || o.state === 'leap') continue; const od = Math.abs(o.x - RX); if (od < d) m = m < 0 ? od : NT.gate ? Math.max(m, od) : Math.min(m, od); } // v0.31: at the gate each man queues behind the one before him, so the column holds
  return m;
}
function toRecover(b, backstep) {
  const M = T.move; b.state = 'recover'; b.rush = false; b.st = 0; b.rec = M.recover + b.r() * M.recoverJit; b.hopping = false;
  if (b.landed) { // his blow landed: he springs well back, and comes in again from there with a full tell
    const air = 2 * T.hit.vy / M.gravity, away = Math.sign(b.x - RX) || -b.f; b.landed = false;
    b.vx = away * T.hit.back / air; b.vy = -T.hit.vy; b.rec = air + 0.12; return;
  }
  if (backstep) { b.vx = -b.f * 85; b.vy = -170; } else { b.vx = 0; b.vy = 0; }
}
function dust(x, n, sp, life, r) { for (let i = 0; i < n; i++) S.parts.push({ k: 'dust', x: x + (Math.random() - 0.5) * 24, y: GY, vx: (Math.random() - 0.5) * sp, vy: -Math.random() * 40, life: 0, max: life, r, g: 0 }); }
function updFighter(b, dt) {
  if (b.marked || stzHeld(b)) return; // v0.38: stopped by the stasis, he does nothing until it ends
  if (b.touchAt == null && !hidWait(b)) b.touchAt = now; // v0.32: when he could first be touched (arrive.rest)
  if (b.atk === 'throw' && !b.thrown && !(b.pal && hidWait(b)) && (b.seen || (b.x > VL && b.x < VR && handW(b)))) b.seen = (b.seen || 0) + dt; // v0.37: how long he has been strikable and disarmable on screen (given)
  if (b.thrown && !b.disarmed && !S.lesson && !S.shots.some((k) => k.by === b) && !kunaiOwners.some((o) => o.e === b)) leave(b); // v0.25: one throw; once it is resolved he goes
  if (b.x0 != null && b.state !== 'knock' && b.x0 !== b.x) { b.wd = (b.wd || 0) + Math.abs(b.x - b.x0); b.mvT = now; } // v0.39: the ground he has covered (his walk's paintings follow it, through his hops too), and when he last moved
  b.x0 = b.x; // v0.8: where he stood, so a painted man shows his walk only while he moves
  b.st += dt; b.ph += dt * 9;
  const st = b.state, A = atkOf(b), M = T.move, d = Math.abs(b.x - RX);
  if (b.pal && (st === 'walkh' || st === 'rope')) palaceMove(b, st, dt); // v0.36: down a stair or a rope
  else if (st === 'door') thDoorStep(b, dt); // v0.42: out of his doorway
  else if (st === 'climb') { if (b.st >= M.climb) { b.state = 'adv'; b.st = 0; b.hopping = false; dust(b.x, 7, 90, 0.5, 3); } }
  else if (st === 'walkh' || st === 'run') { // on the higher roof: walks, or runs the beam, to where he will leap from
    const dx = b.tx - b.x, mv = (st === 'run' ? M.runBeam : M.walkHigh) * dt; b.f = Math.sign(dx) || b.f; if (st === 'run') b.ph += dt * 5;
    if (Math.abs(dx) <= mv) { b.x = b.tx; b.state = 'cr'; b.st = 0; b.wt = st === 'run' ? 0.34 : 0.6; b.f = Math.sign(b.land - b.x) || b.f; snd.tell('hop'); }
    else b.x += Math.sign(dx) * mv;
    if (b.eave) b.y = b.gy = eaveY(b.x); // v0.31: down the gate's eave, on its tiles
  }
  else if (st === 'cr') {
    if (b.st >= b.wt) { const v0 = b.eave ? -T.place.gate.eave.hop : b.wt < 0.4 ? -250 : -200, tt = (-v0 + Math.sqrt(v0 * v0 + 2 * M.gravity * (GY - b.y))) / M.gravity; b.vy = v0; b.vx = (b.land - b.x) / tt; b.state = 'leap'; b.st = 0; snd.whiff(); }
  }
  else if (st === 'leap') {
    b.vy += M.gravity * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.vy > 0 && b.y >= GY) { b.y = b.gy = GY; b.vx = b.vy = 0; b.s = Math.sign(b.x - RX) || b.s; b.f = -b.s; toRecover(b, false); b.rec = 0.4; dust(b.x, 8, 100, 0.5, 3); }
  }
  else if (st === 'adv') {
    if (b.hopping) {
      b.vy += M.gravity * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.vy > 0 && b.y >= GY) { b.y = GY; b.vx = b.vy = 0; b.hopping = false; b.gt = M.hopGap + b.r() * M.hopGapJit; dust(b.x, 3, 50, 0.35, 2); }
    } else if (b.rush) { // the lunge: fast and low; still exposed when he gets there, he strikes at once, else he winds up as usual
      const want = rangeOf(b) * 0.85, lim = b.kit === 'spear' ? want : Math.max(want, aheadDist(b) + 26 * b.sc);
      b.ph += dt * 9;
      if (d > lim + 0.5) b.x += b.f * Math.min(M.rush * dt, d - lim);
      else {
        b.rush = false; b.gt = 0.1;
        if (lim <= want + 0.5 && rested(b)) { b.state = 'tell'; b.wt = A.wind; if (S.rn.exp > 0) b.st = b.wt; else { b.st = 0; snd.tell(b.atk); } } // v0.32.1: not rested, he walks on (and waits in range)
      }
    } else {
      const rg = b.stop || rangeOf(b), lim = b.kit === 'spear' ? rg : Math.max(rg, aheadDist(b) + 26 * b.sc), want = d > lim + 0.5; // a halberd reaches over the front rank
      if (want) b.x += b.f * Math.min(b.speed * dt, d - lim);
      if (!want && lim <= rg + 0.5 && (b.atk !== 'throw' || inView(b)) && rested(b) && given(b)) { b.state = 'tell'; b.st = 0; b.wt = A.wind; snd.tell(b.atk); } // v0.11: no kunai from where his wind-up can't be seen
      else { b.gt -= dt; if (b.gt <= 0) { b.hopping = true; b.vy = -M.hopVy - b.r() * M.hopVyJit; const tt = 2 * -b.vy / M.gravity; b.vx = want ? b.f * Math.min(b.speed * 1.8, (d - lim) / tt) : 0; } }
    }
  }
  else if (st === 'tell') {
    if (b.st >= b.wt) {
      b.state = 'strike'; b.st = 0; b.done = false; snd.whiff();
    }
  }
  else if (st === 'stagger') { b.x -= b.f * 230 * Math.max(0, 1 - b.st / 0.35) * dt; if (b.st >= M.stagger) { b.state = 'adv'; b.st = 0; b.gt = 0.1; } }
  else if (st === 'strike') {
    if (!b.done && b.st >= A.hit && b.atk !== 'throw' && graceBlow(b, d)) return; // v0.32
    if (!b.done && b.st >= A.hit) { b.done = true; if (b.atk === 'throw') throwKunai(b); else if (S.inv <= 0 && S.lives > 0 && d <= rangeOf(b) + M.reach) { hurt(b.s); b.landed = true; } } // out of reach, the blow whiffs
    if (b.st >= A.strike) { toRecover(b, true); if (b.atk === 'throw') b.rec = M.throwRest + b.r() * M.throwRestJit; }
  }
  else if (st === 'recover') {
    if (b.y < GY || b.vy < 0) { b.vy += M.gravity * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.vy > 0 && b.y >= GY) { b.y = GY; b.vx = b.vy = 0; } }
    if (b.st >= b.rec && b.y >= b.gy - 0.5 && !(b.thrown && !S.lesson)) { b.state = 'adv'; b.st = 0; b.hopping = false; b.gt = 0.1; }
  }
  else if (st === 'reel' || st === 'flee') { // disarmed: he clutches his wrist, turns, and runs off the way he came; he does not come back (a thrower whose kunai is spent only runs: leave)
    if (b.y < b.gy || b.vy < 0) { b.vy += M.gravity * dt; b.y += b.vy * dt; if (b.vy > 0 && b.y >= b.gy) { b.y = b.gy; b.vy = 0; } }
    if (st === 'reel') { b.x -= b.f * T.disarm.push * Math.max(0, 1 - b.st / T.disarm.reel) * dt; if (b.st >= T.disarm.reel) { b.state = 'flee'; b.st = 0; b.f = b.s; } }
    else { b.x += b.s * T.disarm.speed * dt; b.ph += dt * 6; if (b.x < VL - 140 || b.x > VR + 140) b.gone = true; }
  }
  else if (st === 'knock') {
    b.vy += M.gravity * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= Math.pow(0.05, dt);
    if (b.vy > 0 && b.y >= GY) { b.y = GY; b.vx = b.vy = 0; b.state = 'recover'; b.st = 0; b.rec = M.knockRest; }
  }
}
function throwKunai(b) {
  const P = pose(b), Q = NP[npose(b)], h = painted(b) ? nW(b, Q, Q.kn) : toW(b, P.kn ? P.kn.p : P.fh), dx = RX - h[0], dy = GY - 58 - h[1], L = Math.hypot(dx, dy) || 1;
  b.thrown = 1; S.shots.push({ by: b, x: h[0], y: h[1], vx: dx / L * T.move.kunai, vy: dy / L * T.move.kunai, s: b.s, age: 0, path: windPath(h, [RX, GY - 58]) }); snd.throw();
}
function resolved(k) { const b = k.by; if (b && b.thrown && !b.marked && !b.disarmed && !S.lesson) leave(b); } // v0.25.1: his one throw is over this frame: he is no target in the hurt's hit-stop either
function updShots(dt) {
  for (const k of S.shots) {
    if (k.held || stzHeld(k)) continue; // v0.10.1: the lesson holds his first throw in the air; v0.38: the stasis hangs it
    if (k.path) shotOnPath(k, dt); else { k.x += k.vx * dt; k.y += k.vy * dt; } k.age += dt;
    if (!k.dead && !k.pass && Math.abs(k.x - RX) < 15 && k.y > GY - 120 && k.y < GY - 4) { if (graceOn()) { k.pass = true; resolved(k); } else { k.dead = true; hurt(k.s); resolved(k); } } // v0.32: in the grace it passes him
    if (k.x < -W || k.x > 2 * W) { k.dead = true; resolved(k); }
  }
  S.shots = S.shots.filter((k) => !k.dead);
}

// ---------- the ronin is hurt; the run ends
function hurt(side) {
  if (S.lesson) { lessonHurt(); return; } // v0.7: in the lesson a blow does no harm
  if (S.inv > 0 || S.lives <= 0) return;
  const rn = S.rn;
  S.rstep = -side * 22; S.rlean = -side * 0.4; rn.stag = 0.42; rn.fcool = 0.6; setFace(side);
  S.lives--; S.struck = true; S.inv = T.run.inv; S.hurtT = 0.35; S.redFlash = 0.55; S.shake = 14; S.hs = T.hitstop.hurt; breakChain(); S.heartPop[S.lives] = 0.001;
  snd.hurt(); buzz(60);
  const last = S.lives <= 0, pale = last || inkNight(); // v0.5: the last blow is quiet, no blood on him: pale sparks, no red slash; v0.12: on night 1, no blood at all
  for (let i = 0; i < 14; i++) S.parts.push({ k: 'spark', x: RX, y: GY - 44, vx: (Math.random() - 0.5) * 420, vy: -Math.random() * 320, life: 0, max: 0.5, col: pale ? '#f4e6d6' : RED, r: 2.6, g: 700 });
  if (last) S.redFlash = 0.3; else S.slashes.push({ x: RX, y: GY - 44, dx: -0.8, dy: 0.6, age: 0, max: 0.5, len: 80, red: !pale, pale });
  if (S.lives <= 0) { if (S.duel) duelLost(); else if (S.pk) lastHeartInBT(); else finish(); } // v0.30: the duel's own end
}
function lastHeartInBT() { // cut down in bullet time: what was cut is still replayed, sheathed and felled, and scores; then the run ends
  const pk = S.pk; S.endAfterBT = true;
  if (pk.ph !== 'in' && pk.ph !== 'draw') return;
  if (pk.marks.length) execute(); else { S.down = false; S.trail = []; fizzle(); }
}
function finish() {
  if (S.over) return;
  S.over = true; S.overAt = now; S.pk = null; S.ts = 1; S.down = false; snd.quiet(0);
  if (S.score > S.best) { S.best = S.score; S.newBest = true; nightStore(NT.id, { best: S.best }); }
  EN.ledger.add('result', { night: NT.id, bal: S.bal, lv: levelNow(), score: S.score, kills: S.kills, disarms: S.disarms, chain: S.bestChain, bt: S.lastBT, hearts: S.lives, secs: Math.round(NT.secs - S.clock), ...p2Result(), ...perfResult() });
  endBegin(); // v0.4 B: the dawn (or the snapped stick), then the ending
}

// ---------- cuts
function addDecal(x, y, r, life, big) { const lobes = []; for (let i = 0; i < 11; i++) lobes.push(0.55 + Math.random() * 0.7); S.decals.push({ x, y, r, age: 0, life, lobes, rot: Math.random() * 6, big, ink: inkNight() }); } // v0.12: ink on night 1
function splash(x, y, nx, ny, n, big) {
  const F = flav(), white = 0.65 - T.balance.spray * F.r + 0.25 * F.m, sz = 1 + 0.4 * F.r - 0.35 * F.m; // v0.10: redder and heavier in blood, paler and lighter in mercy (the same draws, so nothing else moves)
  for (let i = 0; i < n; i++) {
    const a = Math.atan2(ny, nx) + (Math.random() - 0.5) * (big ? 5 : 2.6), v = (big ? 160 : 90) + Math.random() * (big ? 460 : 300);
    S.parts.push({ k: 'drop', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0, max: 0.7 + Math.random() * 0.7, col: inkNight() ? (i % 4 ? SUMI : '#3a3034') : Math.random() < white ? '#ffffff' : (F.r > 0.5 && i % 3 === 0 ? '#9c0f19' : RED), r: ((big ? 2 : 1.6) + Math.random() * (big ? 3.4 : 2.6)) * sz, g: 900 });
  }
  addDecal(x, y, big ? 58 + Math.random() * 34 : 15 + Math.random() * 10, big ? 2.4 : 1.4, big);
  if (!big) for (let i = 0; i < 2; i++) addDecal(x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 40, 6 + Math.random() * 7, 1.1, false);
}
function killFighter(b, px, py, dx, dy, big, kind = 'cut', more = []) { // more: bullet time's further strokes across a butchered man
  b.dead = true; S.kills++;
  const F = flav(); if (F.r > 0 && !S.pk) snd.blood(F.r); // v0.10: a low beat under the cut, in blood
  const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; const nx = -dy, ny = dx, snap = Object.assign({}, b), H = kind === 'behead' ? headW(b) : null;
  // v0.11: his body is a set of pieces, each his painting cut by every line through it; until it has fallen away (TUNING.kill) it can be cut again
  const cp = { n: 1, t: 0, hold: 0, at: [px, py], sid: S.cutId, tid: S.strokeId, call: S.lastCall, mv: S.lastMv || 0, kind, done: !!S.pk || kind === 'butcher' || kind === 'mark' };
  if (kind === 'mark') { inkDown(b, snap, cp, px, py, dx, dy); return; } // v0.12: the brush puts him down whole, a slash of ink across him
  if (NT.id === 4 && !S.lesson && DROP_W[T.fighters[b.kit].w]) { dropSword(b); snap.dropW = true; } // v0.15: on night 4 his sword falls from his hand and lies where it fell
  if (powerOn('fire')) { cp.burn = 0; cp.fl = []; cp.pts = burnPts(snap); (S.burns || (S.burns = [])).push(cp); } // v0.37: at FIRE he burns: no blood
  for (const sd of [1, -1]) {
    const head = H && ((H[0] - px) * nx + (H[1] - py) * ny) * sd > 0; // BEHEADED: the piece with his head flies up and spins away
    S.halves.push({ snap, cp, px, py, clips: [{ px, py, nx, ny, sd }], x: 0, y: 0, vx: nx * sd * (70 + b.r() * 70) + (b.vx || 0) * 0.5, vy: ny * sd * 70 - 130 - b.r() * 80 - (head ? 170 : 0), r: 0, vr: sd * (1.2 + b.r() * 2.6) * (big ? 1.4 : 1) * (head ? 2 : 1), age: 0 });
  }
  for (const l of more) carve(cp, l[0] - l[2] * 140, l[1] - l[3] * 140, l[0] + l[2] * 140, l[1] + l[3] * 140);
  const fire = cp.burn != null;
  if (!fire) splash(px, py, nx, ny, big ? 34 : 18, big);
  S.slashes.push({ x: px, y: py, dx, dy, age: 0, max: big ? 0.5 : 0.18, len: big ? 110 : 80, red: false, fire });
  if (more.length && !fire) gore(px, py, nx, ny, true);
  impactAt(px, py, dx, dy); // v0.4 B: a fighter died
}
// v0.12: put down in ink: he falls whole, away from the ronin, a slash of ink across him, and lies there until he fades; ink flies
function inkDown(b, snap, cp, px, py, dx, dy) {
  const away = Math.sign(b.x - RX) || -b.f;
  S.halves.push({ snap, cp, px: b.x, py: b.y, clips: [], ink: [px, py, dx, dy], down: away, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, age: 0 });
  splash(px, py, -dy, dx, 14, false);
  S.slashes.push({ x: px, y: py, dx, dy, age: 0, max: 0.35, len: 70, ink: true });
}
// v0.11: a world point in a piece's own frame (the frame his painting was cut in)
function pieceLocal(h, x, y) { const c = Math.cos(-h.r), n = Math.sin(-h.r), wx = x - h.x - h.px, wy = y - h.y - h.py; return [h.px + wx * c - wy * n, h.py + wx * n + wy * c]; }
const inPiece = (h, q) => h.clips.every((c) => ((q[0] - c.px) * c.nx + (q[1] - c.py) * c.ny) * c.sd > 0.5); // strictly inside: a line along an edge cuts nothing
// a stroke a to b through the pieces of one body: each piece it enters is cut in two along it. Returns the first world point inside him, or null.
// reach (v0.24): a piece the stroke passes within this far of is cut along the parallel line through its nearest point (the halves of a cut part
// either side of its line, so a thumb scribbling back along it would pass between them)
function carve(cp, ax, ay, bx, by, reach = 0) {
  let first = null; const L = Math.hypot(bx - ax, by - ay) || 1, n = Math.ceil(L / 2), wn = [-(by - ay) / L, (bx - ax) / L];
  for (const h of S.halves.filter((q) => q.cp === cp)) {
    const a = pieceLocal(h, ax, ay), b = pieceLocal(h, bx, by), sd = painted(h.snap) || figP(h.snap) ? pframe(h.snap) : null; let hit = null;
    const inside = (q) => inPiece(h, q) && (sd ? sd(q[0], q[1]) <= 0 : bodyAt(h.snap, q[0], q[1])), ln = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    for (let i = 0; i <= n && !hit; i++) { const q = mix(a, b, i / n); if (inside(q)) hit = { q, w: mix([ax, ay], [bx, by], i / n) }; }
    for (let k = 2; k <= reach && !hit; k += 2) for (let i = 0; i <= n && !hit; i++) for (const sg of [1, -1]) {
      const q0 = mix(a, b, i / n), q = [q0[0] + ln[0] * sg * k, q0[1] + ln[1] * sg * k];
      if (inside(q)) { const w = mix([ax, ay], [bx, by], i / n); hit = { q, w: [w[0] + wn[0] * sg * k, w[1] + wn[1] * sg * k] }; break; }
    }
    if (!hit) continue;
    if (!first) first = hit.w;
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, J = T.kill.jolt;
    S.halves.splice(S.halves.indexOf(h), 1);
    for (const s of [1, -1]) S.halves.push(Object.assign({}, h, { clips: [...h.clips, { px: hit.q[0], py: hit.q[1], nx: -uy, ny: ux, sd: s }], vx: h.vx + wn[0] * s * J, vy: h.vy + wn[1] * s * J - J * 0.5, vr: h.vr + s * 3 }));
  }
  return first;
}
function gore(x, y, nx, ny, most) { // v0.11: the bloodiest thing in the game: a butchered man
  splash(x, y, nx, ny, most ? 60 : 26, true); splash(x, y, -nx, -ny, most ? 30 : 10, most);
  for (let i = 0; i < (most ? 4 : 1); i++) addDecal(x + (Math.random() - 0.5) * 120, y + (Math.random() - 0.5) * 90, 40 + Math.random() * 50, 2.4, true);
  if (most) { S.redFlash = Math.max(S.redFlash, 0.4); snd.blood(1); }
}
const cutWindow = (cp) => cp.tid === S.strokeId && S.down ? T.kill.windowSame : T.kill.window; // v0.24.1: how long after his last cut he can be cut again
// a stroke through a body already falling (v0.11): each further cut jolts and holds him and takes another piece; the third is BUTCHERED
function butcherTest(ax, ay, bx, by) {
  if (S.legHit === S.cutId || powerOn('void')) return; // v0.24.1: a leg that has struck a living man cuts no falling body; v0.27: at VOID he cuts nothing, a falling body neither
  for (const cp of new Set(S.halves.map((h) => h.cp))) {
    const same = cp.tid === S.strokeId; // v0.24.1: a later leg of the touch that cut him: it must come back to where he was cut, and is given longer
    if (cp.done || cp.sid === S.cutId || cp.t > cutWindow(cp) || (cp.burn != null && cp.burn > T.wild.fire.fall.cut)) continue; // v0.37.2: a burning man is cut only while still mostly drawn
    let p;
    if (same) { if (ptSeg(cp.at[0], cp.at[1], ax, ay, bx, by) > T.kill.near) continue; p = carve(cp, ax, ay, bx, by, T.kill.near) || nearOnSeg(cp.at[0], cp.at[1], ax, ay, bx, by); }
    else { p = carve(cp, ax, ay, bx, by); if (!p) continue; }
    cp.sid = S.cutId; cp.tid = S.strokeId; cp.n++; cp.t = 0; cp.hold = T.kill.hold; S.strokeHit = true;
    const L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L, most = cp.n >= 3;
    if (cp.burn != null) { if (most) snd.blood(1); } else gore(p[0], p[1], nx, ny, most); // v0.37: a burning man sheds no blood
    S.slashes.push({ x: p[0], y: p[1], dx: -ny, dy: nx, age: 0, max: 0.3, len: 90, red: true, fire: cp.burn != null });
    S.hs = T.hitstop.kill * (most ? 2 : 1); S.shake = Math.max(S.shake, most ? 14 : 7); snd.cut(S.chain); buzz(most ? 40 : 18);
    if (!most) { const c = cp.call; if (c && c.ticks && !c.empty && S.calls.includes(c)) { c.t0 = c.ticks; c.ticks = Math.max(c.ticks, 2); c.empty = 1; } continue; } // v0.24: a third place, empty, while he can still be cut
    cp.done = true; cutAng = Math.atan2(by - ay, bx - ax);
    S.calls = S.calls.filter((c) => c !== cp.call); // his CUT or BEHEADED becomes BUTCHERED, and he counts -3 in all
    const B = T.balance.acts.butcher, pts = S.lesson ? 0 : Math.round((T.score.butcher - T.score[cp.kind]) * mult());
    if (!S.lesson) { S.bal += B - cp.mv; S.score += pts; }
    callout('butcher', p[0], p[1] - 40, pts, 0, B);
    impactAt(p[0], p[1], -ny, nx); powerCheck(p[0], p[1]); // v0.27
    p2Fill('butcher'); // v0.38
  }
}
// ---------- what scores (A4): every clean action pays its points at the chain's multiplier and pops its call-out; a blow or a clank breaks the chain
const mult = () => 1 + T.score.chainStep * Math.min(S.chain, T.score.chainCap);
const WORD = { cut: 'CUT', mark: 'MARKED', behead: 'BEHEADED', butcher: 'BUTCHERED', disarm: 'DISARMED', parry: 'PARRY', deflect: 'DEFLECT' };
let cutAng = 0; // the line of the cut being scored, for its call-out's underline
function award(kind, x, y, k = 1, delay = 0, e = null) {
  if (S.lesson) { S.lastCall = callout(kind, x, y, 0, delay, T.balance.acts[kind] || 0); S.lastMv = 0; return 0; } // v0.10.1: with the ticks a night shows; nothing kept // v0.7: the lesson names the cut and scores nothing
  const pts = Math.round(T.score[kind] * k * mult()), mv = balMove(kind, e);
  S.bal += mv; // v0.10: each man counted where he is scored (bullet time's when it resolves); the score runs on underneath, unseen
  S.score += pts; S.chain++; S.bestChain = Math.max(S.bestChain, S.chain);
  S.lastCall = callout(kind, x, y, pts, delay, mv); S.lastMv = mv; // v0.11: kept, so a butchered man's call-out can replace it
  powerCheck(x, y + 40); // v0.27
  p2Fill(kind); // v0.38
  return pts;
}
function balMove(kind, e) { // v0.10: what this act moves the night's number by: a parry once for each man, no higher than the first number (v0.11.3); v0.14.3: a CUT always -1
  let d = T.balance.acts[kind] || 0;
  if (kind === 'parry') { if (!e || e.parBal) d = 0; else e.parBal = true; d = Math.min(d, Math.max(0, NT.lv.void[0] - S.bal)); }
  if (powerOn('fire')) d = Math.min(d, 0); // v0.27: at FIRE nothing raises it, at VOID nothing lowers it
  if (powerOn('void')) d = Math.max(d, 0);
  return d;
}
function breakChain() { S.chain = 0; }
// is a stage point on him (his painting, or a drawn man's body)
function bodyAt(e, x, y) {
  if (painted(e) || figP(e)) return pframe(e)(x, y) <= 0;
  const b = bodySeg(e); return ptSeg(x, y, b[0], b[1], b[2], b[3]) <= T.kill.w * e.sc;
}
function neckW(e) {
  if (painted(e)) { const P = NP[npose(e)]; return nW(e, P, mix(P.eye, P.hip, 0.2)); }
  if (figP(e)) { const P = fpz(e); return fW(e, P, mix(P.eye, P.hip, 0.2)); } // v0.8
  const P = pose(e), q = R2([0, -25], P.lean), w = toW(e, [q[0], P.hy + q[1]]);
  if (e.state === 'climb') { const c = climbAt(e); w[1] += c.off * e.sc + c.up; }
  return w;
}
// v0.11: his head (the middle of it) and his chest, where bullet time marks them; headR: the head's radius at his size
function headW(e) {
  if (painted(e)) { const P = NP[npose(e)]; return nW(e, P, mix(P.eye, P.knot, 0.4)); }
  if (figP(e)) { const P = fpz(e), f = FPOSE[e.kit].h / 900; return fW(e, P, [P.eye[0] - 22 * f, P.eye[1] - 6 * f]); }
  const P = pose(e), w = toW(e, P.head); if (e.state === 'climb') { const c = climbAt(e); w[1] += c.off * e.sc + c.up; } return w;
}
const headR = (e) => T.kill.head * e.sc / K * (painted(e) || e.kit === 'throw' ? 1 : 0.7);
function chestW(e) {
  if (painted(e)) { const P = NP[npose(e)]; return nW(e, P, mix(P.eye, P.hip, 0.62)); }
  if (figP(e)) { const P = fpz(e); return fW(e, P, mix(P.eye, P.hip, 0.55)); }
  const b = bodySeg(e); return mix([b[0], b[1]], [b[2], b[3]], 0.6);
}
// a killing stroke's name (v0.11): BEHEADED when its line runs through his head (or across his neck) and passes clear of his chest; CUT otherwise
const chestR = (e) => T.kill.chest * Math.min(1.35, e.sc / K);
function cutKind(e, px, py, dx, dy, limb) {
  if (inkNight()) return 'mark'; // v0.12: the brush marks him; it cannot behead
  if (limb) return 'cut';
  const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, C = T.kill, b = bodySeg(e), al = Math.hypot(b[2] - b[0], b[3] - b[1]) || 1;
  const off = (q) => Math.abs((q[0] - px) * uy - (q[1] - py) * ux), N = neckW(e), across = Math.abs(ux * (b[3] - b[1]) / al - uy * (b[2] - b[0]) / al);
  const head = off(headW(e)) <= headR(e) || (off(N) <= C.neck * e.sc / K && across >= Math.sin(C.neckAng));
  return head && off(chestW(e)) > chestR(e) ? 'behead' : 'cut';
}
function rewardKill(e, px, py, dx, dy, limb) {
  S.hs = T.hitstop.kill; S.shake = Math.max(S.shake, 5); snd.cut(S.chain); buzz(14);
  const kind = cutKind(e, px, py, dx, dy, limb);
  award(kind, px, py - 40);
  gainFocus(T.focus.perKill);
  return kind;
}
function gainFocus(a) { // a charge you bank: full, it waits until you spend it
  if (S.pk || S.lesson) return; // v0.7: the lesson fills the shuriken itself, in lesson 5
  if (S.focus < 1) { S.focus = Math.min(1, S.focus + a); if (S.focus > 0.999) { S.focus = 1; S.readyAt = now; snd.ready(); buzz(20); } }
  else S.score += T.score.full;
}
function firstCap(caps, ax, ay, bx, by) { // the first point along a stroke that touches a hard edge, or null
  if (!caps.length) return null;
  const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / 2));
  for (let i = 0; i <= n; i++) {
    const x = lerp(ax, bx, i / n), y = lerp(ay, by, i / n);
    for (const c of caps) if (ptSeg(x, y, c.s[0], c.s[1], c.s[2], c.s[3]) <= c.r) { const v = Math.max(0, (i - 1) / n); return { x: lerp(ax, bx, v), y: lerp(ay, by, v), hx: x, hy: y, c, e: c.e, id: c.id }; }
  }
  return null;
}
function nearOnStroke(ax, ay, bx, by, s) { let bd = 1e9, bp = { x: ax, y: ay }; for (let i = 0; i <= 14; i++) { const x = lerp(ax, bx, i / 14), y = lerp(ay, by, i / 14), d = ptSeg(x, y, s[0], s[1], s[2], s[3]); if (d < bd) { bd = d; bp = { x, y }; } } return bp; }
function stepIn(e) { // he sees the opening: within reach he strikes at once, no wind-up left; further off he lunges in (updFighter)
  if (e.state === 'strike') return;
  const A = atkOf(e), d = Math.abs(e.x - RX), want = rangeOf(e) * 0.85;
  if (e.atk === 'throw') { if (e.state === 'adv' && d <= rangeOf(e) + 0.5 && inView(e) && rested(e) && given(e)) { e.hopping = false; e.vx = 0; e.state = 'tell'; e.st = 0; e.wt = A.wind; snd.tell(e.atk); } return; } // v0.11: a thrower never lunges or throws unseen: he winds up in full where he stands
  if (d > want + 0.5) { if (e.state !== 'adv') { e.state = 'adv'; e.st = 0; } e.rush = true; return; }
  if (!rested(e)) return; // v0.32.1: no blow inside arrive.rest of his being touchable; he waits as any man in range does (updFighter)
  e.hopping = false; e.vx = 0; e.vy = 0; e.y = e.gy || GY; if (e.state !== 'tell') e.wt = A.wind; e.state = 'tell'; e.st = e.wt;
}
function expose(e, secs, x, y) { // the katana is flung wide: he can't cut for a moment, and the one you hit steps in
  const rn = S.rn;
  rn.exp = rn.expMax = secs; rn.bnc = 0; rn.brace = 0; rn.rel = -1; rn.sg = rn.sg || 1; setFace(e.s); S.exposures = (S.exposures || 0) + 1;
  S.rstep = -e.s * (secs >= 0.7 ? 36 : secs >= 0.5 ? 22 : 12); S.rlean = -e.s * (secs >= 0.7 ? 0.35 : 0.22);
  breakChain(); snd.clank(); buzz(70); S.hs = T.hitstop.clank; S.shake = Math.max(S.shake, secs >= 0.7 ? 13 : 9); S.redFlash = Math.max(S.redFlash, 0.22);
  for (let i = 0; i < 9; i++) S.parts.push({ k: 'spark', x, y, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 220, life: 0, max: 0.3 + Math.random() * 0.2, col: Math.random() < 0.5 ? '#a89a92' : '#d6b6a0', r: 2, g: 600 });
  S.floats.push({ x, y, age: 0, max: 0.4, ring: true });
  stepIn(e);
}
function steelBounce(e, w, p) { e.parry = S.strokeId; S.strokeHit = true; expose(e, T.exposed[w], p.x, p.y); }
function plateBounce(e, h) { // a plate bites back, falls, and the rest of his armour cracks
  delete e.pl[h.id]; e.cracked = true; e.parry = S.strokeId; S.strokeHit = true;
  if (figP(e)) { const c = fpz(e).pl[h.id]; S.parts.push({ k: 'plate', x: h.hx, y: h.hy, vx: -e.f * 120, vy: -260, life: 0, max: 1.3, r: c[4] * fsc(e) * 0.75, g: 900, rot: 0, vr: -e.f * 9 }); } // v0.8: the struck plate flies off whole
  for (let i = 0; i < 4; i++) S.parts.push({ k: 'plate', x: h.hx, y: h.hy, vx: -e.f * (40 + Math.random() * 180) + (Math.random() - 0.5) * 160, vy: -180 - Math.random() * 260, life: 0, max: 1.1, r: 3 + Math.random() * 3, g: 900, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 18 });
  expose(e, T.exposed[e.kit] || T.exposed.armor, h.hx, h.hy);
}
// ---------- the hand (A1): a disc at his grip. A stroke that reaches it before his steel or his body strikes the weapon from his hand: bloodless.
function handW(e) {
  if (e.dead || e.gone || e.disarmed || hid(e)) return null;
  if (e.state === 'climb') { // v0.32.1: a painted man hauling himself over the edge holds his weapon up, drawn: his fist is a hand once it shows above the edge
    const Wp = figP(e) && fWeapon(e); return Wp && Wp.g[1] <= climbAt(e).clipB ? Wp.g : null; }
  if (painted(e)) { const k = nKunai(e); return k ? k.g : null; }
  if (figP(e)) { const Wp = fWeapon(e); return Wp ? Wp.g : null; } // v0.8: the painted fist (both fists, for the two-handed grips that hold them together)
  const P = pose(e); return P.sword || P.club || P.kn ? toW(e, P.fh) : null;
}
function weaponOf(e) { // what flies from his hand: its kind, length and angle (world)
  if (painted(e)) { const k = nKunai(e); return { w: 'kunai', L: T.paint.kunai * e.sc / K, a: k ? k.a : 0, sc: e.sc }; }
  if (figP(e)) { const Wp = fWeapon(e); if (Wp) { const D = Wp.Wd, b = Wp.W([D.butt, D.grip[1]]), t = Wp.W([D.tip[0], D.grip[1]]); return { w: T.fighters[e.kit].w, L: Math.hypot(t[0] - b[0], t[1] - b[1]), a: Math.atan2(t[1] - b[1], t[0] - b[0]), sc: e.sc, pk: Wp.file, fy: e.f, c: [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2] }; } } // v0.8: the painted piece flies
  const P = pose(e), ang = (u) => Math.atan2(u[1], e.f * u[0]), w = T.fighters[e.kit].w;
  if (P.sword) { const d = [P.sword[1][0] - P.sword[0][0], P.sword[1][1] - P.sword[0][1]], L = Math.hypot(d[0], d[1]) * e.sc; return { w, L: w === 'halberd' ? L + 34 * e.sc : L, a: ang(d), sc: e.sc }; }
  if (P.club) return { w: 'club', L: 52 * e.sc, a: ang(P.club.u), sc: e.sc };
  return { w: 'kunai', L: 16 * e.sc, a: P.kn ? ang([Math.cos(P.kn.a), Math.sin(P.kn.a)]) : 0, sc: e.sc };
}
// the weapon struck from his grip: it spins up and away along the stroke, and sticks in the roof (a club or a halberd drops and lies there);
// he reels, then runs off the way he came. bt: resolved after bullet time (scored there). pole: the halberd's pole was cut, so its blade end flies.
function disarm(e, dx, dy, bt, pole) {
  const h = handW(e) || [e.x, midY(e)], W_ = weaponOf(e), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, D = T.disarm;
  if (!pole && (handW(e) || !painted(e))) { // v0.27: an empty hand (a thrower who has thrown, sent home at VOID) drops nothing
    const sticks = W_.w !== 'club' && W_.w !== 'halberd';
    S.parts.push({ k: 'wpn', w: W_.w, pk: W_.pk, fy: W_.fy, len: W_.L, sc: W_.sc, x: W_.c ? W_.c[0] : h[0] + Math.cos(W_.a) * W_.L * 0.4, y: W_.c ? W_.c[1] : h[1] + Math.sin(W_.a) * W_.L * 0.4, vx: ux * D.fly - e.f * 30, vy: -D.up + uy * 60, rot: W_.a, vr: (ux >= 0 ? 1 : -1) * D.spin, life: 0, max: D.stay, g: 900, sticks, sy: GY + 6 + Math.random() * 22, stuck: false });
  }
  goHome(e);
  const F = flav(); // v0.10: in mercy a disarm's flash is the bright thing
  S.slashes.push({ x: h[0], y: h[1], dx: ux, dy: uy, age: 0, max: 0.22 + 0.12 * F.m, len: 40 * (1 + 0.6 * F.m), pale: true });
  S.floats.push({ x: h[0], y: h[1], age: 0, max: 0.4 + 0.25 * F.m, ring: true, pale: true, big: F.m });
  if (F.m > 0 && !bt) { if (impactOn()) S.flash = Math.max(S.flash, 0.22 * F.m); snd.mercy(F.m); }
  for (let i = 0; i < 8; i++) S.parts.push({ k: 'spark', x: h[0], y: h[1], vx: (Math.random() - 0.5) * 320, vy: -Math.random() * 260, life: 0, max: 0.3, col: Math.random() < 0.6 ? '#ffffff' : '#ffe9c8', r: 1.8, g: 500 });
  if (bt) return;
  S.hs = T.hitstop.disarm; S.shake = Math.max(S.shake, 4); snd.ping(); buzz(18);
  award('disarm', h[0], h[1] - 40); gainFocus(T.focus.perKill);
}
function goHome(e) { // he reels, turns and runs off the way he came, untouchable; he does not come back, and is counted among those who went home
  const air = e.state === 'leap' || e.hopping, up = e.state === 'climb' && figP(e) ? fdy(e) : 0; // v0.32.1: a climber disarmed scrambles up from where he is drawn, onto the roof
  e.disarmed = true; e.state = 'reel'; e.st = 0; e.rush = false; e.hopping = false; e.peak = false; e.marked = false; e.done = true;
  e.vx = 0; if (air) { e.gy = GY; } else if (e.y >= e.gy - 0.5) e.vy = 0;
  if (up > 0) { e.y += up; e.vy = -Math.sqrt(2 * T.move.gravity * (up + 6)); }
  S.disarms++;
}
function leave(e) { // v0.25: a thrower whose one kunai landed or missed turns and runs off the way he came, untouchable; not counted as sent home, worth nothing
  if (S.pk && e.peak && S.pk.total > 0) S.pk.total--; // he is no longer one of those in bullet time
  e.disarmed = true; e.left = true; e.state = 'flee'; e.st = 0; e.f = e.s; e.rush = false; e.hopping = false; e.peak = false; e.marked = false; e.done = true; e.vx = 0; e.gy = GY;
}
function cutPole(e, h, dx, dy) { // the halberd's pole is cut: the blade end spins away, and he runs as if his hand were struck
  if (figP(e)) { // v0.8: the painted halberd, in two at the cut: the blade end spins away and lies on the roof, the butt end drops
    const Wp = fWeapon(e), D = Wp.Wd, g = Wp.g, a = Wp.a, f = e.f, wa = f > 0 ? a : Math.PI - a, u = ((h.x - g[0]) * Math.cos(wa) + (h.y - g[1]) * Math.sin(wa)) / Wp.ws + D.grip[0];
    for (const [x0, x1, vx, vy, vr] of [[u, D.tip[0], f * 60, -230, -f * 9], [D.butt, u, -f * 50, -120, f * 6]]) {
      const m = Wp.W([(x0 + x1) / 2, D.grip[1]]);
      S.parts.push({ k: 'wpn', w: 'pole', pk: Wp.file, fy: f, cl: [x0, x1], len: (x1 - x0) * Wp.ws, sc: e.sc, x: m[0], y: m[1], vx, vy, rot: wa, vr, life: 0, max: T.disarm.stay, g: 900, sticks: false, sy: GY + 6, stuck: false });
    }
    for (let i = 0; i < 10; i++) S.parts.push({ k: 'spark', x: h.x, y: h.y, vx: (Math.random() - 0.5) * 420, vy: -Math.random() * 300, life: 0, max: 0.35, col: '#ffe9a0', r: 2.2, g: 500 });
    snd.clang(true); disarm(e, dx, dy, false, true); return;
  }
  const P = pose(e), a = toW(e, P.sword[0]), c = toW(e, P.sword[1]), ang = Math.atan2(c[1] - a[1], c[0] - a[0]), L = Math.hypot(c[0] - h.x, c[1] - h.y) + 34 * e.sc;
  S.parts.push({ k: 'pole', x: h.x, y: h.y, vx: e.f * 60, vy: -230, life: 0, max: 1.3, g: 900, rot: ang, vr: -e.f * 9, len: L, sc: e.sc });
  S.parts.push({ k: 'wpn', w: 'pole', len: Math.hypot(h.x - a[0], h.y - a[1]) + 14 * e.sc, sc: e.sc, x: (h.x + a[0]) / 2, y: (h.y + a[1]) / 2, vx: -e.f * 50, vy: -120, rot: ang, vr: e.f * 6, life: 0, max: T.disarm.stay, g: 900, sticks: false, sy: GY + 6 + Math.random() * 18, stuck: false });
  for (let i = 0; i < 10; i++) S.parts.push({ k: 'spark', x: h.x, y: h.y, vx: (Math.random() - 0.5) * 420, vy: -Math.random() * 300, life: 0, max: 0.35, col: '#ffe9a0', r: 2.2, g: 500 });
  snd.clang(true); disarm(e, dx, dy, false, true);
}
function cutShot(k) { // a kunai cut out of the air: two halves spin away
  k.dead = true; S.hs = T.hitstop.kunai; S.shake = Math.max(S.shake, 3); S.kunaiCut++; snd.tink(); buzz(14);
  const a = Math.atan2(k.vy, k.vx);
  for (const sd of [-1, 1]) S.parts.push({ k: 'kn', x: k.x, y: k.y, vx: k.vx * 0.15 + sd * 60, vy: -90 + sd * 70, life: 0, max: 0.8, g: 900, rot: a, vr: sd * 14, sd });
  for (let i = 0; i < 12; i++) S.parts.push({ k: 'spark', x: k.x, y: k.y, vx: (Math.random() - 0.5) * 460, vy: (Math.random() - 0.5) * 380, life: 0, max: 0.3, col: Math.random() < 0.5 ? '#fff' : RED, r: 2.2, g: 300 });
  S.floats.push({ x: k.x, y: k.y, age: 0, max: 0.3, star: true }); award('parry', k.x, k.y - 30, 1, 0, k.by || null); // v0.10.1: a parry, once for each man who throws
  gainFocus(T.focus.perKill * T.focus.kunai);
  if (k.by && !S.lesson) kunaiOwners.push({ e: k.by, id: S.strokeId, at: now }); // v0.11.3: his one kunai is gone, and so is he, once the stroke is over and has not judged him (settleHalos)
}
const kunaiOwners = [];
function parry(e, sw) { // his swing meets the blade: a bright clang, he is knocked back and open
  const rn = S.rn;
  snd.clang(); buzz(25); S.hs = T.hitstop.parry; S.shake = Math.max(S.shake, 6); S.parries++;
  const mx = (sw[0] + sw[2]) / 2, my = (sw[1] + sw[3]) / 2;
  for (let i = 0; i < 16; i++) S.parts.push({ k: 'spark', x: mx, y: my, vx: (Math.random() - 0.5) * 520, vy: -Math.random() * 380, life: 0, max: 0.35 + Math.random() * 0.3, col: Math.random() < 0.5 ? '#ffe9a0' : '#ffffff', r: 2.2, g: 600 });
  S.floats.push({ x: mx, y: my - 14, age: 0, max: 0.25, star: true }); award('parry', mx, my - 30, 1, 0, e);
  rn.brace = 0.32; rn.bx = mx; rn.by = my; setFace(e.s); S.rstep = -e.s * 13;
  e.state = 'knock'; e.rush = false; e.st = 0; e.vx = -e.f * T.move.knock; e.vy = -T.move.knockUp; e.y -= 2; e.hopping = false;
}
// What one piece of a stroke, a to b, meets first on one fighter, as v0.2's rules and the hand (A1) put it: steel (his blade, kunai or club, which
// bites back or parries), a plate, his weapon hand or the halberd's pole (a disarm), his body or a limb (a kill). Along the piece, in order; at
// one point, steel before the hand before the body. In bullet time (peak) the hand and the body are both reported (the hand wins later).
function firstTouch(e, ax, ay, bx, by, peak) {
  const C = T.cut, live = !peak && e.parry !== S.strokeId, hand = handW(e);
  if (painted(e) || figP(e)) { // the painted: the ninja (v0.3) and the other five (v0.8). An armoured man's body is his whole painting, as
    // every man's is; only a plate still on him stops the stroke (prd-v0.8 2b). While he has plates there is no near-miss halo, as v0.2 has him
    const caps = figP(e) ? plateCaps(e) : [], po = figP(e) && (live || peak) ? poleWorld(e) : null;
    const gd = hand && figP(e) && bigHand(e) ? fCaps(fWeapon(e), T.cut.steel).pop() : null; // v0.32.1: the guard's disc, a hand (as wide as it was steel)
    const kh = hand && painted(e) ? kunaiHand(e) : null; // v0.37: the kunai in his fist is his hand
    const hz = [...(hand ? [{ p: hand }] : []), ...(gd ? [{ s: gd.s, r: gd.r }] : []), ...(kh ? [kh] : []), ...(po ? [{ s: po, r: fPole(fWeapon(e)).r, pole: true }] : [])];
    const r = paintTest(e, ax, ay, bx, by, live ? steelEdges(e) : [], hz, live ? caps : [], peak ? caps : []), tol = caps.length ? 0 : peak ? T.bt.paint : C.paint;
    const bI = r.inAt >= 0 ? r.inAt : (tol > 0 && r.sd <= tol ? 1e6 : -1), f = (i) => (i >= 1e6 ? 1 : i / r.n), pv = Math.max(0, r.pAt - 1) / r.n;
    const out = { steel: r.kAt >= 0 ? { u: f(r.kAt), w: r.kw, p: { x: r.kx, y: r.ky } } : null, plate: r.pAt >= 0 ? { u: f(r.pAt), h: { x: lerp(ax, bx, pv), y: lerp(ay, by, pv), hx: r.px, hy: r.py, id: r.pid } } : null,
      hand: r.hAt >= 0 ? { u: f(r.hAt), x: r.hx, y: r.hy, pole: r.pole } : null, body: bI >= 0 ? { u: f(bI), x: r.x, y: r.y, halo: r.inAt < 0 } : null };
    return out;
  }
  const armed = !!(e.pl && !e.cracked), caps = armed && live ? plateCaps(e) : [], edges = live ? steelEdges(e) : [], po = (live || peak) ? poleWorld(e) : null, kh = hand ? kunaiHand(e) : null;
  // the zones grow with the man (v0.3's sizes were at e.sc = K); armour: only the sash, between the plates. core: the drawn torso and arm
  const bs = bodySeg(e), brute = e.kit === 'brute', z = e.sc / K, rb = armed ? 1 : z * (peak ? T.bt.body + (brute ? T.bt.bruteBody : 0) : C.body + (brute ? C.bruteBody : 0));
  const rc = armed ? 1 : e.sc * (C.core + (brute || e.kit === 'heavy' ? C.coreBig : 0)), rl = C.limb * z, ra = C.arm * e.sc;
  const ls = !armed ? limbSeg(e) : null, L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L)), out = { steel: null, plate: null, hand: null, body: null };
  let halo = null; const hr = handR(e);
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = lerp(ax, bx, u), y = lerp(ay, by, u);
    if (!out.plate) for (const c of caps) if (ptSeg(x, y, c.s[0], c.s[1], c.s[2], c.s[3]) <= c.r) { const v = Math.max(0, (i - 1) / n); out.plate = { u, h: { x: lerp(ax, bx, v), y: lerp(ay, by, v), hx: x, hy: y, id: c.id } }; break; }
    if (!out.steel) for (const w of edges) if (ptSeg(x, y, w.s[0], w.s[1], w.s[2], w.s[3]) <= C.edge) { out.steel = { u, w, p: { x, y } }; break; }
    if (!out.hand && hand && Math.hypot(x - hand[0], y - hand[1]) <= hr) out.hand = { u, x, y };
    if (!out.hand && po && ptSeg(x, y, po[0], po[1], po[2], po[3]) <= C.edge + 1) out.hand = { u, x, y, pole: true };
    if (!out.hand && kh && ptSeg(x, y, kh.s[0], kh.s[1], kh.s[2], kh.s[3]) <= kh.r) out.hand = { u, x, y }; // v0.37
    if (!out.body) {
      const dB = ptSeg(x, y, bs[0], bs[1], bs[2], bs[3]), dL = ls ? ptSeg(x, y, ls[0], ls[1], ls[2], ls[3]) : 1e9, core = dB <= rc || dL <= ra;
      if (core || (!halo && (dB <= rb || dL <= rl))) { // the cut point: on his body's axis at the stroke's height (or the middle of the limb, if only that was cut)
        const lo = Math.min(bs[1], bs[3]), hi = Math.max(bs[1], bs[3]) - 10, inB = dB <= (core ? rc : rb);
        const b = inB ? { u, x: bs[0], y: clamp(y, lo, hi), limb: false } : { u, x: (ls[0] + ls[2]) / 2, y: (ls[1] + ls[3]) / 2, limb: true };
        if (core) out.body = b; else halo = Object.assign(b, { halo: true });
      }
    }
  }
  if (!out.body && halo) out.body = halo;
  return out;
}
// One piece of a stroke, a to b, judged against everything it crosses. Returns where it stopped on steel, or null.
function strokeTest(ax, ay, bx, by) {
  if (S.duel) return duelTest(ax, ay, bx, by); // v0.30: the duel judges its man by its own rules
  const C = T.cut, peak = S.pk && S.pk.ph === 'draw', dx = bx - ax, dy = by - ay; let stop = null; cutAng = Math.atan2(dy, dx);
  for (const k of S.shots) {
    if (k.dead || k.pass) continue; const L = Math.hypot(k.vx, k.vy) || 1, ux = k.vx / L, uy = k.vy / L;
    if (segDist(ax, ay, bx, by, k.x - ux * 9, k.y - uy * 9, k.x + ux * 9, k.y + uy * 9) <= C.kunai + (peak ? T.bt.kunai : 0)) { cutShot(k); S.strokeHit = true; }
  }
  for (const e of S.fighters) {
    if (e.dead || e.gone || e.disarmed || hid(e) || (e.state === 'stagger' && e.parry === S.strokeId) || (peak && !e.peak)) continue; // a disarmed man running away is untouchable
    if (peak) { // bullet time: one mark each; a touch on his hand marks him disarmed, before or after a cut across him (A3)
      const m = S.pk.marks.find((q) => q.e === e); if (m && m.k === 'dis') continue;
      const t = firstTouch(e, ax, ay, bx, by, true), hb = t.hand, bd = t.body, H = headW(e);
      if (bd && (!hb || bd.u < hb.u)) { S.strokeHit = true; const B = chestW(e), pl = btPlated(e); markFighter(e, 'cut', bd.x, bd.y, dx, dy, !pl.head && ptSeg(H[0], H[1], ax, ay, bx, by) <= headR(e), ptSeg(B[0], B[1], ax, ay, bx, by) <= chestR(e)); }
      if (hb) { S.strokeHit = true; e.btHand = S.strokeId; markFighter(e, 'dis', hb.x, hb.y, dx, dy); }
      continue;
    }
    const t = firstTouch(e, ax, ay, bx, by, false), pend = e.halo && e.halo.id === S.strokeId ? e.halo : null;
    let k = null, best = 2;
    for (const [name, h] of [['plate', t.plate], ['steel', t.steel], ['hand', t.hand], ['body', t.body]]) if (h && h.u < best) { best = h.u; k = name; } // ties: the earlier name
    // the body's near-miss halo never beats the hand (A1d): a piece that only grazes the halo while heading for his fist waits for the next piece
    if (k === 'body' && t.hand && (t.body.halo || bigHand(e))) k = 'hand'; // v0.32: on the armoured samurai and the heavy, a hand this piece meets beats his body or head
    // v0.32.1: on those two a stroke that enters his body waits for the hand as a graze does, unless it began inside him (met at its very start, with nothing pending)
    const waits = k === 'body' && (t.body.halo || (bigHand(e) && (!!pend || t.body.u > 0)));
    if (pend && k !== 'hand' && ((k && !waits) || !handAhead(e, bx, by, dx, dy))) { S.legHit = S.cutId; S.legHitL = S.strokeLen; e.halo = null; S.strokeHit = true; haloKill(e, pend); continue; } // it grazed him first: as before
    if (!k) continue;
    S.legHit = S.cutId; S.legHitL = S.strokeLen; // v0.24.1: this leg has met a living man
    if (waits && handAhead(e, bx, by, dx, dy)) { if (!pend) e.halo = { id: S.strokeId, b: t.body, dx, dy, at: now }; S.strokeHit = true; continue; }
    e.halo = null;
    if (k === 'plate') { plateBounce(e, t.plate.h); stop = t.plate.h; break; }
    if (k === 'steel') {
      if (inSwing(e)) { e.parry = S.strokeId; S.strokeHit = true; parry(e, t.steel.w.s); continue; }
      const q = painted(e) || figP(e) ? t.steel.p : nearOnStroke(ax, ay, bx, by, t.steel.w.s); steelBounce(e, t.steel.w.w, q); stop = q; break;
    }
    S.strokeHit = true;
    if (k === 'hand') { if (powerOn('fire')) fell(e, t.hand.x, t.hand.y, dx, dy); else if (t.hand.pole) cutPole(e, t.hand, dx, dy); else disarm(e, dx, dy); continue; } // v0.27: at FIRE the hand fells him
    if (powerOn('void')) { disarm(e, dx, dy); continue; } // v0.27: at VOID the body sends him home
    if (bluntOn()) { clack(e, t.body.x, t.body.y); continue; } // v0.32: the practice sword
    const b = t.body, kind = rewardKill(e, b.x, b.y, dx, dy, b.limb); killFighter(e, b.x, b.y, dx, dy, false, kind);
  }
  if (!peak) butcherTest(ax, ay, bx, by); // v0.11
  if (!stop && S.th) thStroke(ax, ay, bx, by); // v0.42: the paper, and the shadows on it
  return stop;
}

function handAhead(e, x, y, dx, dy) { // is his hand disc still ahead along this stroke?
  const h = handW(e), L = Math.hypot(dx, dy), hr = handR(e); if (!h || !L) return false;
  const vx = h[0] - x, vy = h[1] - y, along = (vx * dx + vy * dy) / L, perp = Math.abs(vx * dy - vy * dx) / L;
  return along > -hr && along < T.hand.look + hr - T.hand.r && perp <= hr; // v0.27: LIGHT's circle is looked for as far beyond its edge as today's hand
}
function haloKill(e, p) { if (powerOn('void')) { disarm(e, p.dx, p.dy); return; } if (bluntOn()) { clack(e, p.b.x, p.b.y); return; } const b = p.b, kind = rewardKill(e, b.x, b.y, p.dx, p.dy, b.limb); killFighter(e, b.x, b.y, p.dx, p.dy, false, kind); } // v0.27: at VOID a graze sends him home
// v0.27, FIRE: a stroke that meets his hand or pole fells him, a CUT through his body where it lies nearest the hand
function fell(e, x, y, dx, dy) { const b = bodySeg(e), q = nearOnSeg(x, y, b[0], b[1], b[2], b[3]), kind = rewardKill(e, q[0], q[1], dx, dy, true); killFighter(e, q[0], q[1], dx, dy, false, kind); }
function settleHalos(all) { // a halo graze that never reached his hand: it kills, as it always did (at the stroke's end, or once the thumb has paused)
  for (const e of S.fighters) { const p = e.halo; if (!p) continue; if (e.dead || e.disarmed) { e.halo = null; continue; } if (all || p.id !== S.strokeId || !S.down || now - p.at > T.hand.wait) { e.halo = null; haloKill(e, p); } }
  for (let i = kunaiOwners.length - 1; i >= 0; i--) { // the man whose kunai that stroke cut goes home, if the same stroke did nothing else to him
    const { e, id, at } = kunaiOwners[i]; if (!all && id === S.strokeId && S.down && (S.pk || now - at <= T.parryHome)) continue; // v0.14.1: bullet time waits for the sweep; otherwise a held thumb waits only a moment
    kunaiOwners.splice(i, 1);
    if (!e.dead && !e.disarmed && !e.gone && !(S.pk && S.pk.marks.some((m) => m.e === e))) { if (powerOn('fire')) leave(e); else goHome(e); } // v0.27: at FIRE nobody goes home; his one throw spent, he only leaves
  }
}

// ---------- bullet time: the banked focus spent; the fight already on screen slows to a fifth
const btIn = (e) => !e.dead && !e.gone && !e.disarmed && !hid(e) && (e.state !== 'climb' || !!handW(e)); // v0.32.1: a climber is in bullet time once his hand is drawn, so he can be disarmed
const targetsNow = () => S.fighters.filter(btIn);
function tryTrigger(x, y) {
  if (S.duel) return duelSlow(x, y); // v0.30
  if (S.pk || S.over || S.focus < 1 || !targetsNow().length || (S.lesson && !lessonReady())) return false;
  S.tapFx = { x, y, t: now }; startBT(); return true;
}
function startBT() {
  S.rn.exp = 0; S.deadId = -1;
  const tg = targetsNow(); tg.forEach((e) => { e.peak = true; });
  S.btHeld = []; S.pk = { ph: 'in', t: 0, marks: [], acc: [], m0: 0, limit: T.bt.secs, total: tg.length, clangs: [] }; // v0.11: its seconds are its one limit; the line drawn is not
  snd.btIn(); buzz(30); snd.quiet(0.9);
}
// one mark per fighter: 'cut' (a red line across him for each stroke) or 'dis' (his hand touched: the ring snaps full); a cut is upgraded by a
// later touch on his hand, a disarm never undone. v0.11: a stroke through his head makes the cut BEHEADED, three strokes across him BUTCHERED.
// Nothing happens to him until bullet time ends.
const markKind = (m) => (inkNight() ? 'mark' : m.lines.length >= 3 ? 'butcher' : m.sids.some((i) => m.hs[i] && !m.cs[i]) ? 'behead' : 'cut'); // a stroke through his head that kept off his chest
function markFighter(e, k, px, py, dx, dy, head, chest) {
  if (k === 'dis' && powerOn('fire')) { const b = bodySeg(e); [px, py] = nearOnSeg(px, py, b[0], b[1], b[2], b[3]); k = 'cut'; head = chest = false; } // v0.27: at FIRE a hand's mark is a cut
  else if (k === 'cut' && powerOn('void')) k = 'dis'; // at VOID a body's mark sends him home
  if (k === 'cut' && bluntOn()) return; // v0.32: the practice sword marks no body
  const pk = S.pk, m = pk.marks.find((q) => q.e === e);
  if (m) {
    if (k === 'dis' && m.k === 'cut') { m.k = 'dis'; m.kind = 'disarm'; m.up = now; m.t = now; snd.mark(pk.marks.length + 1); buzz(8); }
    else if (k === 'cut' && m.k === 'cut') {
      if (head && !m.hs[S.strokeId]) { m.hs[S.strokeId] = true; m.ht = now; } if (chest) m.cs[S.strokeId] = true;
      if (!m.sids.includes(S.strokeId)) { m.sids.push(S.strokeId); m.lines.push([px, py, dx, dy]); snd.mark(pk.marks.length + m.lines.length); buzz(6); S.floats.push({ x: px, y: py, age: 0, max: 0.5, ring: true }); }
      m.kind = markKind(m);
    }
    return;
  }
  e.marked = true;
  const nm = { e, k, px, py, dx, dy, ox: e.x, oy: e.y, t: now, ht: now, up: null, hs: { [S.strokeId]: !!head }, cs: { [S.strokeId]: !!chest }, sids: [S.strokeId], lines: [[px, py, dx, dy]] }; nm.kind = k === 'dis' ? 'disarm' : markKind(nm);
  pk.marks.push(nm);
  snd.mark(pk.marks.length); buzz(6);
  if (k === 'cut') S.floats.push({ x: px, y: py, age: 0, max: 0.5, ring: true });
}
const pathPts = () => S.trail.map((p) => [p.x, p.y]);
function pathLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
function pathAt(pts, d) {
  let a = d;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (a <= l || i === pts.length - 1) { const u = l ? clamp(a / l, 0, 1) : 0; return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u), Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; }
    a -= l;
  }
  return [pts[0][0], pts[0][1], 0];
}
function execute() { // the replay: the ronin runs the player's own strokes again at full speed, in order, cutting each where the stroke met him
  const pk = S.pk;
  if (S.down && S.trail.length > 1) pk.acc.push(pathPts()); S.down = false;
  let strokes = pk.acc.filter((a) => a.length > 1); if (!strokes.length) strokes = [[[RX - 40, GY - 60], [RX + 40, GY - 60]]];
  pk.strokes = strokes.map((p) => ({ pts: p, len: Math.max(1, pathLen(p)) }));
  const n = strokes.length; pk.per = n <= 2 ? T.bt.replay : T.bt.replayMany; pk.zipT = n * pk.per; pk.cutN = 0;
  for (const m of pk.marks) {
    let best = 1e9; m.si = 0; m.d = 0;
    pk.strokes.forEach((s, i) => {
      let a = 0;
      for (let j = 1; j < s.pts.length; j++) {
        const p = s.pts[j - 1], q = s.pts[j], l = Math.hypot(q[0] - p[0], q[1] - p[1]), dd = ptSeg(m.px, m.py, p[0], p[1], q[0], q[1]);
        if (dd < best) { best = dd; m.si = i; m.d = a + (l ? clamp(((m.px - p[0]) * (q[0] - p[0]) + (m.py - p[1]) * (q[1] - p[1])) / (l * l), 0, 1) : 0) * l; }
        a += l;
      }
    });
    m.at = (m.si + m.d / pk.strokes[m.si].len) * pk.per; m.done = false;
  }
  pk.ph = 'zip'; pk.t = 0; S.flash = 0.35; S.shake = 4; snd.zip(); snd.quiet(1, true); buzz(40);
}
function cutFx(m) { // the moment the replayed stroke reaches him: red for a cut, pale for a disarm
  const L = Math.hypot(m.dx, m.dy) || 1, dx = m.dx / L, dy = m.dy / L, dis = m.k === 'dis';
  const ink = inkNight() && !dis; // v0.12: the brush's stroke reaching him is ink
  S.slashes.push({ x: m.px, y: m.py, dx, dy, age: 0, max: 0.3, len: dis ? 40 : 78, red: !dis && !ink, pale: dis, ink });
  for (let i = 0; i < 8; i++) S.parts.push({ k: 'spark', x: m.px, y: m.py, vx: (Math.random() - 0.5) * 520, vy: (Math.random() - 0.5) * 420, life: 0, max: 0.3 + Math.random() * 0.25, col: ink ? SUMI : Math.random() < 0.5 || dis ? '#ffffff' : RED, r: 2.6, g: 300 });
  snd.mark(S.pk.cutN++); S.shake = Math.max(S.shake, 2.5);
}
function releaseFall() { // after the sheathe, everything resolves together: the disarmed drop their weapons and run, the cut fall
  const pk = S.pk, C = T.score, ms = pk.marks.slice().sort((a, b) => a.at - b.at), n = ms.length;
  let dis = 0;
  ms.forEach((m, i) => {
    if (m.k === 'dis' && powerOn('fire')) { const b = bodySeg(m.e); [m.px, m.py] = nearOnSeg(m.px, m.py, b[0], b[1], b[2], b[3]); m.k = 'cut'; m.kind = 'cut'; m.lines = [[m.px, m.py, m.dx, m.dy]]; } // v0.27: FIRE reached earlier in this same fall
    else if (m.k !== 'dis' && powerOn('void')) m.k = 'dis';
    const e = m.e, kind = m.k === 'dis' ? 'disarm' : m.kind, base = 2 * C[kind] + i * T.bt.step, top = figP(e) ? fW(e, fpz(e), [0, fpz(e).top])[1] - 10 : e.y - (painted(e) ? 120 : 70) * e.sc / K;
    if (m.k === 'dis') { dis++; e.marked = false; disarm(e, m.dx, m.dy, true); } else killFighter(e, m.px, m.py, m.dx, m.dy, true, kind, kind === 'butcher' ? m.lines.slice(1, 3).map((l) => { const L = Math.hypot(l[2], l[3]) || 1; return [l[0], l[1], l[2] / L, l[3] / L]; }) : []);
    cutAng = Math.atan2(m.dy, m.dx); award(kind, e.x, top, base / C[kind], i * 0.12, e);
  });
  S.bestChain = Math.max(S.bestChain, S.chain);
  impact(ms.filter((m) => m.k !== 'dis').map((m) => [m.px, m.py, m.dx, m.dy])); // v0.4 B: one impact frame for the group's dead; none for the disarmed
  for (const e of S.fighters) if (e.peak && !e.dead) e.peak = e.marked = false; // the ones he missed keep fighting where they are
  const clean = dis === n && n >= pk.total && pk.total >= T.bt.allMin;
  if (clean) { if (!S.lesson) S.score += T.bt.noBlood; S.noBlood = now; }
  pk.last = { d: dis, c: n - dis, n: pk.total, at: now };
  S.btDone++;
  if (n > S.lastBT || (n === S.lastBT && pk.total < S.lastTotal)) { S.lastBT = n; S.lastTotal = pk.total; }
  if (n > S.bestBT && !S.lesson) { S.bestBT = n; S.btNew = true; EN.save.set('bestBT', n); }
  S.flash = 1; S.shake = dis === n ? 8 : 26; S.focus = 0; snd.fall(n - dis); if (dis) snd.ping(); snd.quiet(0); buzz(120);
  pk.ph = 'fall'; pk.t = 0;
  if (dis < n) for (let i = 0; i < 3; i++) addDecal(RX + (Math.random() - 0.5) * 260, GY - 140 + (Math.random() - 0.5) * 200, 70 + Math.random() * 50, 2.2, true);
}
function fizzle() { // bullet time ran out with nobody cut: a little focus is kept
  for (const e of S.fighters) if (e.peak && !e.dead) e.peak = e.marked = false;
  S.focus = T.focus.fizzleKeep; snd.fizzle(); snd.quiet(0); S.pk.ph = 'fall'; S.pk.t = 0; S.pk.fizzle = true;
}
function quietEnd() { S.down = false; S.trail = []; S.pk = null; S.ts = 1; snd.quiet(0); S.graceTo = now + T.bt.grace; }
function btJoin(pk) { // v0.32: a man who becomes touchable while bullet time is open is in it from that moment, and the count grows
  for (const e of S.fighters) if (!e.peak && btIn(e)) { e.peak = true; pk.total++; }
}
// v0.32: from the moment bullet time resolves (the fall, or its quiet end) until bt.grace after it has gone, nothing hurts him
const graceOn = () => !S.lesson && !S.duel && (eatOn() || (S.pk ? S.pk.ph === 'fall' : now < (S.graceTo || -1))); // v0.38: and while he eats a heart
function graceBlow(b, d) { // a blow that would land in the grace does not: he winds up again
  if (!graceOn() || S.inv > 0 || S.lives <= 0 || d > rangeOf(b) + T.move.reach) return false;
  b.state = 'tell'; b.st = 0; b.wt = atkOf(b).wind; b.done = false; snd.tell(b.atk); return true;
}
function stepBT(dt) {
  const pk = S.pk, R = T.bt.ramp; pk.t += dt;
  if (pk.ph === 'in' || pk.ph === 'draw') btJoin(pk);
  if ((pk.ph === 'in' || pk.ph === 'draw') && !pk.marks.length && !S.fighters.some((e) => e.peak && !e.dead)) { quietEnd(); return; } // v0.25.1: nobody left in it: it ends with the shuriken as it was
  if (pk.ph === 'in') { S.ts = lerp(1, T.bt.speed, ease(pk.t / R)); if (pk.t >= R) { pk.ph = 'draw'; pk.t = R; btDrain(); } }
  else if (pk.ph === 'draw') {
    S.ts = T.bt.speed;
    const left = S.fighters.some((e) => e.peak && !e.dead && !hid(e) && !pk.marks.some((m) => m.e === e && m.k === 'dis')); // everyone disarmed: a short beat, then the replay
    if (!left && pk.marks.length) { if (pk.allAt == null) pk.allAt = pk.t; if (pk.t - pk.allAt >= T.bt.allBeat) { execute(); return; } }
    if (pk.t >= pk.limit + R) { if (pk.marks.length) execute(); else { S.down = false; S.trail = []; fizzle(); } }
  }
  else if (pk.ph === 'zip') {
    S.ts = 0;
    for (const m of pk.marks) if (!m.done && pk.t >= m.at) { m.done = true; cutFx(m); }
    if (pk.t >= pk.zipT + 0.12) { for (const m of pk.marks) if (!m.done) { m.done = true; cutFx(m); } pk.ph = 'rest'; pk.t = 0; }
  }
  else if (pk.ph === 'rest') {
    S.ts = 0;
    if (pk.t >= T.bt.rest.click && !pk.clicked) { pk.clicked = true; snd.sheath(); buzz(12); S.shake = 2; for (let i = 0; i < 7; i++) S.parts.push({ k: 'spark', x: RX + S.rn.face * 14, y: GY - 52, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 220, life: 0, max: 0.4, col: Math.random() < 0.5 ? '#ffffff' : RED, r: 2.2, g: 500 }); }
    if (pk.t >= T.bt.rest.end) releaseFall();
  }
  else if (pk.ph === 'fall') { S.ts = pk.t < T.bt.fall.hold ? T.bt.fall.slow : lerp(T.bt.fall.slow, 1, ease((pk.t - T.bt.fall.hold) / 0.8)); if (pk.t > T.bt.fall.end) { S.pk = null; S.ts = 1; S.graceTo = now + T.bt.grace; if (S.endAfterBT) finish(); } }
}
function steelLit(a) { // v0.25.1: everything that would end bullet time (weaponCaps, no more and no less), at the size it ends it: the faint band is each cap's whole capsule, its rim is the outline of that band (no line inside a blade where two caps meet), and a bright line runs down each blade and club (four draws however many men)
  const L = T.bt.lit, cp = new Path2D(), rm = new Path2D(), bl = new Path2D(), PI = Math.PI; let any = false;
  for (const e of S.fighters) {
    const cs = weaponCaps(e); if (!cs.length) continue; any = true;
    for (const c of cs) {
      const [x1, y1, x2, y2] = c.s, t = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(t) * c.r, ny = Math.cos(t) * c.r, r = c.r;
      cp.moveTo(x2 + nx, y2 + ny); cp.arc(x2, y2, r, t + PI / 2, t - PI / 2, true); cp.arc(x1, y1, r, t - PI / 2, t + PI / 2, true); cp.closePath(); // the capsule firstCap tests: a blade's width, a hilt's disc, a plate's edge
      rm.moveTo(x1 + nx, y1 + ny); rm.lineTo(x2 + nx, y2 + ny); rm.moveTo(x1 - nx, y1 - ny); rm.lineTo(x2 - nx, y2 - ny);
      for (const [px, py, fwd] of [[x1, y1, false], [x2, y2, true]]) { // an end: a free one is rounded; a joint with a narrower cap is the whole disc (the hilt); a joint of equal width is no line at all
        const nb = cs.filter((o) => o !== c && ((o.s[0] === px && o.s[1] === py) || (o.s[2] === px && o.s[3] === py)));
        if (!nb.length) { if (fwd) { rm.moveTo(px + nx, py + ny); rm.arc(px, py, r, t + PI / 2, t - PI / 2, true); } else { rm.moveTo(px - nx, py - ny); rm.arc(px, py, r, t - PI / 2, t + PI / 2, true); } }
        else if (nb.some((o) => o.r < r - 0.3)) { rm.moveTo(px + r, py); rm.arc(px, py, r, 0, 2 * PI); }
      }
      if (!c.id) { bl.moveTo(x1, y1); bl.lineTo(x2, y2); } // a blade or club also gets its centre line
    }
  }
  if (!any) return;
  cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.globalAlpha = a * L.fill; cx.fillStyle = L.col; cx.fill(cp); cx.globalAlpha = a;
  cx.strokeStyle = L.dark; cx.lineWidth = L.under; cx.stroke(rm);
  cx.strokeStyle = L.col; cx.lineWidth = L.edge; cx.stroke(rm); cx.lineWidth = L.w; cx.stroke(bl);
  cx.restore();
}
function bladeStop(ax, ay, bx, by) { // v0.32: a man whose hand this line has marked (or marks in this piece, before his steel) does not end it with his own steel
  const skip = new Set(S.fighters.filter((e) => e.btHand === S.strokeId));
  for (;;) {
    const caps = []; for (const e of S.fighters) if (!skip.has(e)) for (const c of weaponCaps(e)) caps.push(c);
    const h = firstCap(caps, ax, ay, bx, by); if (!h || !h.e) return h;
    if (!firstTouch(h.e, ax, ay, h.x, h.y, true).hand) return h;
    skip.add(h.e);
  }
}
function clangFx(h) {
  snd.clang(true); buzz(25); S.hs = T.hitstop.clang; S.shake = Math.max(S.shake, 5);
  for (let i = 0; i < 18; i++) S.parts.push({ k: 'spark', x: h.hx, y: h.hy, vx: (Math.random() - 0.5) * 560, vy: -Math.random() * 420, life: 0, max: 0.4 + Math.random() * 0.35, col: Math.random() < 0.5 ? '#ffe9a0' : '#ffffff', r: 2.4, g: 500 });
  S.floats.push({ x: h.hx, y: h.hy, age: 0, max: 0.35, star: true });
  S.pk.clangs.push({ x: h.x, y: h.y, t: now });
}
function endStroke(h) { // a bullet-time stroke met steel: a clang
  S.down = false; S.whiffed = false; clangFx(h);
  if (S.trail.length > 1) S.pk.acc.push(pathPts()); S.trail = [];
  if (S.pk.marks.length) execute(); else fizzle(); // a clang ends bullet time at once (A3)
}

// ---------- the stroke, from the thumb (stage coordinates)
function strokeDown(x, y, onBtn) { // onBtn (v0.43): it began on a button, which exposure does not refuse: the refusal sounds only if the tap is refused (strokeUp), or once it is a stroke (thumbMove)
  S.legHit = -1; S.down = true; S.downT = now; S.strokeId++; S.cutId++; S.leg = { s: [x, y], a: [x, y], ad: 0, sL: 0, aL: 0, tail: [] }; S.strokeHit = false; S.strokeLen = 0; S.spd = 0; S.maxPx = 0; S.pend = []; S.btQ = []; S.heldAt = -1; S.trail = [{ x, y, t: now }];
  S.deadId = (!S.pk && S.rn.exp > 0) ? S.strokeId : -1; S.nopeLate = onBtn && S.deadId === S.strokeId; if (S.deadId === S.strokeId && !onBtn) snd.nope(); // exposed: this stroke is ignored
  if (S.pk && S.pk.ph === 'draw') S.pk.m0 = S.pk.marks.length;
}
function strokeMove(x, y, t = now) { // judged in short pieces, so a fast thumb meets things in the order it crosses them
  if (!S.down) return;
  const p = S.btQ.length ? S.btQ[S.btQ.length - 1] : S.trail[S.trail.length - 1], n = Math.max(1, Math.ceil(Math.hypot(x - p.x, y - p.y) / T.cut.step)); // v0.43: in bullet time's opening, from the last point kept
  for (let i = 1; i <= n && S.down; i++) strokePiece(lerp(p.x, x, i / n), lerp(p.y, y, i / n), lerp(p.t, t, i / n));
}
// A touch is a tap until it has gone T.tap.px from where it began: nothing is cut or drawn until then. A real stroke passes that on its first
// frame or two, and the path so far is judged at once from where the thumb came down, so the cut still shows on the frame it moves.
function thumbMove(x, y, px) {
  if (!S.down) return;
  S.maxPx = Math.max(S.maxPx, px); if (S.nopeLate && S.maxPx >= T.tap.px) { S.nopeLate = false; snd.nope(); }
  if (S.maxPx < T.tap.px) { S.pend.push({ x, y, t: now }); return; }
  for (const q of S.pend) strokeMove(q.x, q.y, q.t);
  S.pend = []; strokeMove(x, y);
}
function btDrain() { // the points a stroke made while bullet time opened, judged one piece at a time as if drawn now
  const H = S.btHeld; S.btHeld = [];
  if (H.length) { // v0.43: strokes lifted inside the opening come first, in the order drawn, each closed as a lifted stroke is
    const live = { id: S.strokeId, trail: S.trail, len: S.strokeLen, spd: S.spd, hit: S.strokeHit, down: S.down };
    for (const h of H) {
      if (!S.pk || S.pk.ph !== 'draw') break;
      S.strokeId = h.id; S.trail = h.trail; S.strokeLen = h.len; S.spd = h.spd; S.strokeHit = h.hit; S.down = true;
      for (const q of h.q) { if (!S.pk || S.pk.ph !== 'draw') break; strokePiece(q.x, q.y, q.t); }
      S.down = false; settleHalos(true);
      if (S.pk && S.pk.ph === 'draw') { if (S.strokeLen >= T.bt.minStroke) S.pk.acc.push(pathPts()); S.trail = []; }
    }
    S.strokeId = live.id; S.trail = live.trail; S.strokeLen = live.len; S.spd = live.spd; S.strokeHit = live.hit; S.down = live.down;
  }
  const Q = S.btQ; if (!Q.length) return; S.btQ = [];
  for (const q of Q) { if (!S.down || !S.pk || S.pk.ph !== 'draw') break; strokePiece(q.x, q.y, q.t); }
}
function strokePiece(x, y, t) {
  const pk = S.pk;
  if (S.bouncedId === S.strokeId) return;
  const p = S.trail[S.trail.length - 1], dx = x - p.x, dy = y - p.y; let d = Math.hypot(dx, dy); if (d < 1) return;
  S.spd = lerp(S.spd, d / Math.max(0.004, t - p.t), 0.4);
  if (pk && pk.ph !== 'draw') { if (pk.ph === 'in' && S.btQ.length < T.cut.trailCap) S.btQ.push({ x, y, t }); return; } // v0.43: bullet time's opening keeps the thumb's points, judged in order when drawing begins (btDrain)
  if (S.deadId === S.strokeId && !pk) { S.strokeLen += d; S.trail.push({ x, y, t }); return; }
  if (pk && S.trail.length > T.cut.trailCap) return;
  let hit = null;
  if (pk) { const h = bladeStop(p.x, p.y, x, y); if (h) { x = h.x; y = h.y; d = Math.hypot(x - p.x, y - p.y); hit = h; } }
  S.strokeLen += d; S.trail.push({ x, y, t });
  if (!pk) turnStep(x, y);
  const bn = strokeTest(p.x, p.y, x, y);
  if (bn && !pk) { S.trail[S.trail.length - 1] = { x: bn.x, y: bn.y, t }; S.bouncedId = S.strokeId; return; }
  if (hit) { endStroke(hit); return; }
  if (!pk && S.strokeLen > 30 && !S.strokeHit && S.spd > 500 && !S.whiffed) { S.whiffed = true; snd.whiff(); }
}
// v0.24: the path turning back on itself (more than T.kill.turn degrees from the way it went, after T.kill.turnGo of travel) starts a new cut,
// for a body already falling and nothing else: the leg runs from its start to the point farthest from it, and the turn is judged once the thumb has come T.kill.turnSee back
function turnStep(x, y) {
  const L = S.leg, K = T.kill; if (!L) return;
  const ds = Math.hypot(x - L.s[0], y - L.s[1]);
  if (ds >= L.ad) { L.a = [x, y]; L.ad = ds; L.aL = S.strokeLen; L.tail = []; return; }
  const vx = x - L.a[0], vy = y - L.a[1], v = Math.hypot(vx, vy);
  if (v < K.turnSee || L.aL - L.sL < K.turnGo || ((L.a[0] - L.s[0]) * vx + (L.a[1] - L.s[1]) * vy) / (L.ad * v) > Math.cos(K.turn * Math.PI / 180)) { L.tail.push([x, y]); return; }
  if (L.ad < K.turnStraight * (L.aL - L.sL)) { S.leg = { s: L.a, a: [x, y], ad: v, sL: L.aL, aL: S.strokeLen, tail: [] }; return; } // v0.24.1: a loop comes back on itself as a scribble does, but it is no turn
  S.cutId++; if (S.legHit === S.cutId - 1 && S.legHitL > L.aL) S.legHit = S.cutId; // a living man met after the turn's point was met by the new leg
  let q = L.a; for (const r of L.tail) { butcherTest(q[0], q[1], r[0], r[1]); q = r; } // the path since the turn, for the new cut; this piece is judged next
  S.leg = { s: L.a, a: [x, y], ad: v, sL: L.aL, aL: S.strokeLen, tail: [] };
}
function strokeUp(notTap, onShu, onP2) { // notTap: the touch began on the pause button, so it is never the bullet-time tap nor the sheathe; onShu (v0.37): it began on the shuriken's button; onP2 (v0.38): on the second button
  if (!S.down) return;
  if (!S.pk && S.rn.sid !== S.strokeId && S.strokeLen > 10) updRonin(0, true); // a flick over before he moved still gets its swing
  S.down = false; S.whiffed = false; S.heldAt = -1; settleHalos(true);
  if (S.over) return;
  const pk = S.pk;
  if (!pk && !notTap && S.maxPx < T.tap.px && now - S.downT < T.tap.secs && !S.strokeHit) { const l = S.trail[0]; if (onShu) { if (!tryTrigger(l.x, l.y) && S.nopeLate) snd.nope(); } else if (onP2) { if (!p2Use() && S.nopeLate) snd.nope(); } else if (S.lesson && S.lesson.i === 4) S.lesson.f.taps = (S.lesson.f.taps || 0) + 1; S.trail = []; return; } // a tap, not a stroke; v0.37: only the shuriken's starts bullet time (v0.38: the duel's slowed time too); v0.38: the second button's spends it
  if (S.nopeLate) { S.nopeLate = false; snd.nope(); } // v0.43: a touch on a refused button that was not a tap (held still): the refusal is heard once, at the lift
  if (pk && pk.ph === 'in' && S.btQ.length) { S.btHeld.push({ id: S.strokeId, trail: S.trail, q: S.btQ, len: S.strokeLen, spd: S.spd, hit: S.strokeHit }); S.btQ = []; S.trail = []; return; } // v0.43: a stroke begun and lifted inside bullet time's opening waits for drawing to begin (btDrain)
  if (pk && onP2 && !notTap && (pk.ph === 'in' || pk.ph === 'draw') && S.maxPx < T.tap.px && now - S.downT < T.tap.secs && !S.strokeHit) { p2Use(); S.trail = []; return; } // v0.41: the second button's tap in bullet time: the power, and bullet time goes on untouched
  if (pk) {
    if (pk.ph === 'draw') {
      if (S.strokeLen < T.bt.minStroke) { // a tap once something is marked: the player has drawn what they want, sheathe now (A1d)
        S.trail = [];
        if (!notTap && onShu && S.maxPx < T.tap.px && now - S.downT < T.tap.secs && pk.marks.length) execute(); // v0.37: on the shuriken
        return;
      }
      pk.acc.push(pathPts()); S.trail = [];
    }
    return;
  }
  if (S.duel) { const D = S.duel; if (D.open > 0 && !S.strokeHit && S.strokeLen > T.cut.duelMiss && S.deadId !== S.strokeId && !D.over) { D.n.misses++; dEv(D, 'stroke in an opening missed'); } return; } // v0.30: no whiff drains the duel's shuriken
  if (S.strokeLen > T.cut.whiffLen && !S.strokeHit && S.deadId !== S.strokeId) { if (S.focus < 1) S.focus = Math.max(0, S.focus - T.focus.whiff); S.missDust = 0.5; }
}
// pointercancel is not a release (iPhone Safari sends it mid-stroke): the stroke is held, then closed with no tap, no miss and no end to
// bullet time, at the next touch or after T.tap.hold. In bullet time what it drew is kept.
function closeHeld() {
  if (!S.down) return;
  const pk = S.pk;
  if (pk && pk.ph === 'draw') { if (S.strokeLen >= T.bt.minStroke) pk.acc.push(pathPts()); S.trail = []; }
  S.down = false; S.whiffed = false; S.heldAt = -1; S.pid = null; settleHalos(true);
}

// ---------- the ronin: a ready stance, a swing along each stroke, a parry, a stagger, being exposed, the sheathe
const RDYH = [17, -37], MOUTH = [16, -45];
const readyW = (f) => (f > 0 ? 0.5 : Math.PI - 0.5);
function setFace(f) { const rn = S.rn; if (rn.face !== f) { rn.face = f; rn.alW = Math.PI - rn.alW; } }
function nearestSide() { let bd = 1e9, s = 0; for (const e of S.fighters) { if (e.dead || e.disarmed || hidWait(e) || e.marked) continue; const d = Math.abs(e.x - RX); if (d < bd) { bd = d; s = Math.sign(e.x - RX) || 1; } } return s || (S.th ? thSide() : 0); } // v0.42: nobody on the stage, he faces the next shadow
function ronL(x, y, o, w) { const f = o.face || 1, l = o.lean || 0, cs = Math.cos(l), sn = Math.sin(l), dx = (w[0] - x) / K, dy = (w[1] - y) / K; return [f * (dx * cs + dy * sn), -dx * sn + dy * cs]; }
function ronW(x, y, o, p) { const f = o.face || 1, mx = f * p[0], my = p[1], l = o.lean || 0, cs = Math.cos(l), sn = Math.sin(l); return [x + (mx * cs - my * sn) * K, y + (mx * sn + my * cs) * K]; }
function updRonin(dt, hold) { // hold: in a hit-stop he still swings into the cut, but his timers wait with the world
  const R = S.rn, pk = S.pk, tr = S.trail;
  const active = S.down && !pk && !S.over && S.strokeLen > 6 && tr.length > 1 && S.bouncedId !== S.strokeId && S.deadId !== S.strokeId;
  if (!hold) { R.fcool -= dt; R.brace -= dt; R.stag -= dt; R.bnc -= dt; R.exp = pk ? 0 : Math.max(0, R.exp - dt); }
  let t = { hand: RDYH, crouch: 5 + 0.9 * Math.sin(now * 2.2), knee: 1, wide: 5, fwd: 2, lean: 0.04 * R.face, xt: 0, w: 0, rate: 12, al: readyW(R.face) + 0.03 * Math.sin(now * 2.2 + 1), br: 1.4, eyes: false }, mode = 'ready';
  if (pk && pk.ph === 'zip') { R.mode = 'replay'; R.x = 0; R.tr.length = 0; return; }
  if (pk && pk.ph === 'rest') { R.mode = 'sheathe'; R.x = 0; R.tr.length = 0; sheathe(); return; }
  if (R.stag > 0) { mode = 'stagger'; Object.assign(t, { hand: [8, -36], crouch: 10, knee: 1.5, wide: 7, fwd: -3, lean: 0, al: readyW(R.face) + (R.face > 0 ? 0.7 : -0.7), rate: 16 }); }
  else if (R.exp > 0) { // the katana is flung wide and back, he staggers on his heels: helpless for a moment
    mode = 'exposed'; const u = R.exp / R.expMax;
    Object.assign(t, { hand: [-2, -56], crouch: 11, knee: 1.7, wide: 9, fwd: -5, lean: -0.3 * R.face + 0.05 * Math.sin(now * 34), w: 1, al: (R.swAl !== undefined ? R.swAl : readyW(R.face)) - (R.sg || 1) * 2.3 + 0.12 * Math.sin(now * 40), rate: 34, xt: -R.face * 8 * u });
  }
  else if (R.brace > 0) {
    mode = 'parry'; const hw = ronW(RX + R.x + S.rstep, GY, { face: R.face, lean: 0 }, [26, -50]);
    Object.assign(t, { hand: [26, -50], crouch: 8, knee: 1.4, wide: 7, fwd: -1, lean: -0.1 * R.face, w: 1, al: Math.atan2(R.by - hw[1], R.bx - hw[0]), rate: 34, eyes: true });
  }
  else if (active) { // the blade points at the fingertip, so the stroke on screen is the arc his sword takes
    mode = 'swing';
    const fresh = R.sid !== S.strokeId;
    if (R.sid !== S.strokeId) { R.sid = S.strokeId; R.sg = 0; R.rel = -1; R.sx = tr[0].x; }
    const F = tr[tr.length - 1], p0 = tr[0], bx = RX + R.x + S.rstep, so = { face: R.face, lean: R.lean + S.rlean };
    const Sh = ronW(bx, GY, so, [7 + R.fwd, -58 + R.crouch]);
    if (!R.sg && S.strokeLen >= 10) { // turn to the side he is cutting; which way the blade sweeps decides the wind-up behind
      const ds = R.sx - RX, f = Math.abs(ds) > 26 ? Math.sign(ds) : (Math.sign(F.x - p0.x) || R.face); setFace(f);
      R.sg = ((F.x - Sh[0]) * (F.y - p0.y) - (F.y - Sh[1]) * (F.x - p0.x)) >= 0 ? 1 : -1;
    }
    if (fresh || S.strokeLen < 40) { const a = Math.atan2(F.y - p0.y, Math.abs(F.x - p0.x) || 1e-6); R.cutP = a > 0.55 ? 'down' : a < -0.55 ? 'up' : 'across'; } // the painting: by the stroke's direction
    const ddx = F.x - Sh[0], ddy = F.y - Sh[1], dist = Math.max(1, Math.hypot(ddx, ddy)), Ra = (11 + 13 * clamp(dist / 100, 0, 1)) * K;
    const hw = [Sh[0] + ddx / dist * Ra, Sh[1] + ddy / dist * Ra];
    Object.assign(t, { w: 1, rate: 30, crouch: 7, fwd: 6, knee: 1.4, wide: 7, lean: 0.16 * R.face, eyes: true, hand: ronL(bx, GY, so, hw), xt: clamp(F.x - R.face * 62 - RX, -40, 40) });
    t.al = Math.atan2(F.y - hw[1], F.x - hw[0]) - (R.sg ? R.sg * 0.9 * clamp(1 - S.strokeLen / 50, 0, 1) : 0);
    R.swAl = t.al; R.swHand = t.hand; R.swX = t.xt; R.rel = 0; R.liftT = now;
  }
  else if (pk && (pk.ph === 'in' || pk.ph === 'draw')) { mode = 'coil'; Object.assign(t, { hand: [16, -34], crouch: 9, knee: 1.5, wide: 8, fwd: 3, lean: 0.1 * R.face, al: readyW(R.face) + (R.face > 0 ? 0.3 : -0.3) + 0.03 * Math.sin(now * 3), eyes: true }); }
  else if (R.rel >= 0 && R.sg && R.rel < T.paint.release.hold + T.paint.release.back && (R.rel > 0 || relStart(R))) { // v0.9: the blade holds where the finger lifted, then he returns to guard
    mode = 'release'; R.rel += dt; const a = R.rel < T.paint.release.hold;
    Object.assign(t, { w: a ? 1 : 0, rate: a ? 30 : 9, crouch: a ? 7 : 5, fwd: a ? 6 : 2, knee: 1.3, eyes: true, lean: (a ? 0.16 : 0.04) * R.face });
    if (a) { t.al = R.swAl; t.xt = R.swX; t.hand = R.swHand || R.hand; }
  }
  else { R.rel = -1; if (R.fcool <= 0) { const s = nearestSide(); if (s && s !== R.face) { setFace(s); R.fcool = 0.4; } } }
  if (pk && pk.ph === 'fall') R.fcool = Math.max(R.fcool, 0.5);
  R.mode = mode;
  const rt = t.rate;
  R.alW += wrapA(t.al - R.alW) * (1 - Math.exp(-rt * dt * (mode === 'swing' ? 1.2 : 1)));
  R.x = chs(R.x, t.xt, mode === 'swing' ? 22 : 9, dt); R.w = chs(R.w, t.w, rt, dt);
  R.crouch = chs(R.crouch, t.crouch, 16, dt); R.knee = chs(R.knee, t.knee, 12, dt); R.wide = chs(R.wide, t.wide, 12, dt); R.fwd = chs(R.fwd, t.fwd, 16, dt); R.lean = chs(R.lean, t.lean, 14, dt);
  const f = R.face, alL = Math.atan2(Math.sin(R.alW), f * Math.cos(R.alW));
  // the edge leads the cut: the wrist rolls so the cutting side is the one the blade is turning toward, and the spine trails
  if (dt > 0) {
    const rate = wrapA(alL - R.pal) / dt;
    if (mode === 'swing') { if (R.sg && Math.abs(rate) > T.ronin.roll) R.eft = Math.sign(rate); } else if (mode !== 'release') R.eft = 1;
    R.ef = chs(R.ef, R.eft, T.ronin.rollRate, dt);
  }
  R.pal = alL;
  R.hand = [chs(R.hand[0], t.hand[0], 26, dt), chs(R.hand[1], t.hand[1], 26, dt)];
  const aura = S.focus >= 1 || (pk && (pk.ph === 'in' || pk.ph === 'draw'));
  R.o = { face: f, al: alL, ef: R.ef, hand: R.hand, bl: 78, crouch: R.crouch, knee: R.knee, fwd: R.fwd, lean: R.lean + S.rlean, stance: R.wide, br: t.br, exp: R.exp > 0 ? R.exp / R.expMax : 0, eyes: t.eyes || S.focus >= 1, aura: aura ? 0.7 + 0.3 * Math.sin(now * 6) : 0 };
  const G = ronPaint(R, mode, dt);
  if (mode === 'swing' || mode === 'parry' || (mode === 'release' && R.rel < T.paint.release.trail)) { // the blade's arc, for its trail: the tip and a point two-fifths down
    if (ART.ron.ok) { const u = [Math.cos(G.al), Math.sin(G.al)]; R.tr.push({ tx: G.H[0] + u[0] * G.bl, ty: G.H[1] + u[1] * G.bl, mx: G.H[0] + u[0] * G.bl * 0.75, my: G.H[1] + u[1] * G.bl * 0.75, t: now }); }
    else {
      const bx = RX + R.x + S.rstep, o = R.o, h = o.hand, ux = Math.cos(o.al), uy = Math.sin(o.al), tp = ronW(bx, GY, o, [h[0] + ux * 78, h[1] + uy * 78]), md = ronW(bx, GY, o, [h[0] + ux * 60, h[1] + uy * 60]);
      R.tr.push({ tx: tp[0], ty: tp[1], mx: md[0], my: md[1], t: now });
    }
  }
  while (R.tr.length && now - R.tr[0].t > 0.22) R.tr.shift();
}
// v0.9: where the blade ends when the finger lifts: where the finger left it, or a little further along a flick's own line, never turned down.
// After a parry it stays on the parry. Anything else (a stagger, being exposed) goes straight back to guard.
function relStart(R) {
  const C = T.paint.release, tr = S.trail;
  if (R.mode === 'parry') { R.relP = 'across'; R.relTo = [R.bx, R.by]; R.holdAl = R.pAl; return true; }
  if (R.mode !== 'swing' || !tr.length) { R.rel = -1; return false; }
  const F = tr[tr.length - 1]; let o = F;
  for (let i = tr.length - 1; i >= 0 && R.liftT - tr[i].t <= C.win; i--) o = tr[i];
  const dt = Math.max(0.016, F.t - o.t), vx = (F.x - o.x) / dt, vy = (F.y - o.y) / dt, sp = Math.hypot(vx, vy);
  const ext = sp > C.fast ? Math.min(C.far, sp * Math.min(C.kMax, C.k * sp / C.ref)) : 0;
  R.relP = R.cutP; R.relTo = sp > 1 ? [F.x + vx / sp * ext, F.y + vy / sp * ext] : [F.x, F.y]; R.holdAl = R.pAl;
  return true;
}
function sheathe() { // he turns his back on them, raises the blade across his body and slides it home slowly; the click lands as the hilt meets the mouth
  const R = S.rn, pk = S.pk, t = pk.t;
  if (!pk.fa) { let sx = 0; for (const m of pk.marks) sx += Math.sign(m.px - RX); pk.fa = sx > 0 ? -1 : sx < 0 ? 1 : -R.face; }
  setFace(t < 0.1 ? R.face : pk.fa); R.fcool = 1; const f = R.face;
  const c = 3 + (t > 1.18 && t < 1.34 ? 2.5 * Math.sin((t - 1.18) / 0.16 * Math.PI) : 0);
  const M = [MOUTH[0], MOUTH[1] + c * 0.6], A = [18, -40], Bh = [26, -52]; let hand = A, al = 0.45, bl = 78;
  if (t >= 0.3) {
    const u = ease((t - 0.3) / 0.32), v = ease((t - 0.62) / 0.53); hand = t < 0.62 ? mix(A, Bh, u) : mix(Bh, M, v);
    const d = Math.hypot(M[0] - hand[0], M[1] - hand[1]), aT = d < 4 ? 2.5 : Math.atan2(M[1] - hand[1], M[0] - hand[0]);
    al = t < 0.62 ? lerp(0.45, aT, u) : aT; bl = t < 0.62 ? lerp(78, 34, u) : d + 2; if (t >= 1.15) bl = 0;
  }
  R.hand = hand; R.alW = Math.atan2(Math.sin(al), f * Math.cos(al));
  R.o = { face: f, al, hand, bl, crouch: c, knee: 1.2, fwd: -2, lean: 0.05 * f, stance: 5, br: 1.6, eyes: false, aura: 0 };
  R.sheL = t < 0.3 ? 46 : (t >= 1.15 ? 0 : 46 * (1 - ease((t - 0.3) / 0.85))); // the painted sheathe: the blade slides home into the mouth
  ronPaint(R, 'sheathe', 0);
}
// The painted ronin: the pose each mode shows, where his feet stand, and the hands and katana drawn on it. In a cut or a parry his hands follow
// the finger a little from the pose's grip and the blade points at it, as v0.2's did; held poses keep the blade where the painting holds it.
function ronGeom(p, f, ax, ay, sy, dyn) {
  const P = RP[p] || FP[p] || SCP[p], sc = T.paint.ronin, W = (q) => [ax + f * (q[0] - P.fx) * sc, ay - (P.by - q[1]) * sc * sy];
  const ap = f > 0 ? rad(P.a) : Math.PI - rad(P.a); let al = ap, H, bl = T.paint.blade;
  if (!P.T && !P.M) H = W(P.hip); // v0.5: the fall's paintings hold no katana
  else if (P.M) { const M = W(P.M), L = dyn && dyn.L != null ? dyn.L : 46; H = [M[0] - Math.cos(al) * (L + 6.5), M[1] - Math.sin(al) * (L + 6.5)]; bl = L; }
  else {
    const T0 = W(P.T); H = [T0[0] - Math.cos(ap) * 6.5, T0[1] - Math.sin(ap) * 6.5];
    if (dyn && dyn.to) { const dx = dyn.to[0] - H[0], dy = dyn.to[1] - H[1], d = Math.hypot(dx, dy) || 1, r = Math.min(T.paint.reach, d); H = [H[0] + dx / d * r, H[1] + dy / d * r]; }
    if (dyn && dyn.al != null) al = dyn.al;
  }
  return { p, f, ax, ay, sy, P, W, H, al, bl, es: P.es * f };
}
function ronPaint(R, mode, dt) {
  const pk = S.pk; let p = 'ready';
  if (mode === 'swing') p = R.cutP; else if (mode === 'parry') p = 'across'; else if (mode === 'release') p = R.rel < T.paint.release.hold ? R.relP : 'ready';
  else if (mode === 'exposed' || mode === 'stagger') p = 'exposed'; else if (mode === 'coil') p = 'windup'; else if (mode === 'sheathe') p = 'sheathe';
  if (pk && pk.ph === 'fall' && !pk.fizzle) p = 'sheathe'; // he stands sheathed while they fall
  const f = R.face, ax = RX + R.x + S.rstep, ay = GY + T.paint.sink, sy = p === 'ready' ? 1 + T.paint.bob * Math.sin(now * 2.4) : 1;
  let dyn = null;
  if (mode === 'swing' || mode === 'parry') {
    const l = S.trail[S.trail.length - 1], to = mode === 'swing' && l ? [l.x, l.y] : [R.bx, R.by], H = ronGeom(p, f, ax, ay, sy, { to }).H;
    let want = Math.atan2(to[1] - H[1], to[0] - H[0]); if (mode === 'swing' && R.sg) want -= R.sg * 0.9 * clamp(1 - S.strokeLen / 50, 0, 1);
    const a0 = R.pAl; R.pAl += wrapA(want - R.pAl) * (1 - Math.exp(-(mode === 'swing' ? 36 : 34) * dt));
    // the painted edge leads: it turns to the side the blade is sweeping toward at once, and the wrist rolls it broad again
    if (dt > 0) { const w = wrapA(R.pAl - a0) / dt; if (Math.abs(w) > T.ronin.roll) { if (Math.sign(w) !== R.pet) R.pe = 0; R.pet = Math.sign(w); } R.pe = chs(R.pe || 0, 1, T.ronin.rollRate, dt); }
    dyn = { to, al: R.pAl };
  } else if (mode === 'release') { // v0.9: held where the finger lifted (turning on to a flick's end), then eased back to the guard's angle
    const C = T.paint.release;
    if (R.rel < C.hold) {
      const to = R.relTo, H = ronGeom(p, f, ax, ay, sy, { to }).H;
      R.pAl += wrapA(Math.atan2(to[1] - H[1], to[0] - H[0]) - R.pAl) * (1 - Math.exp(-C.turn * dt)); R.holdAl = R.pAl;
      dyn = { to, al: R.pAl };
    } else dyn = { al: R.holdAl + wrapA(ronGeom('ready', f, ax, ay, sy).al - R.holdAl) * ease((R.rel - C.hold) / C.back) };
  } else if (p === 'sheathe') dyn = { L: pk && pk.ph === 'fall' ? 0 : R.sheL };
  const G = ronGeom(p, f, ax, ay, sy, dyn);
  const es = () => (ART.kat.ok ? (R.pet || f) * Math.max(R.pe || 0, T.paint.katRoll) : (R.ef || 1) * f);
  if (mode === 'swing') G.es = es();
  else if (mode === 'release') { if (R.rel < T.paint.release.hold) G.es = R.holdEs = es(); else G.es = R.holdEs + (G.es - R.holdEs) * ease((R.rel - T.paint.release.hold) / T.paint.release.back); }
  else { R.pAl = G.al; R.pet = G.es > 0 ? 1 : -1; R.pe = 1; }
  if (R.g && (R.g.p !== p || R.g.f !== f)) R.sm = { G: R.g, t: now, dur: mode === 'release' ? T.paint.release.ghost : 0 }; // a snap: the last pose's ghost and the blade's sweep, for a moment; back to guard, a slow fade
  R.g = G;
  return G;
}
// The sash tails: two heavy chains pinned at the back of his waist, trailing down and back in a seeded breeze. When a pose moves the hip, the
// chain is carried with it and its free end lags, so it trails the cut. Never far above the hip, never under the roof. Cosmetic: nothing reads them.
const CHN = [
  { n: 6, seg: 7, w0: 7.5, w1: 2.6, ang: 2.65, ph: 0, off: [0, 0] },
  { n: 5, seg: 7, w0: 6.5, w1: 2.3, ang: 2.4, ph: 2, off: [6, 28] },
];
const CL = { P: null, V: null, t: 0, dts: 1 };
const WINDN = (() => { const r = makeRng(11), t = []; for (let i = 0; i < 128; i++) t.push(r()); return (x) => { const i = Math.floor(x), u = x - i, a = t[((i % 128) + 128) % 128], b = t[(((i + 1) % 128) + 128) % 128]; return a + (b - a) * u * u * (3 - 2 * u); }; })();
function clothStep(dt) {
  const G = S && S.rn.g; if (!T.paint.cloth || !G || dt <= 0) return;
  const C = T.paint.sash, SUBS = 4, dts = Math.min(3, dt * 60) / SUBS, m = G.f, pins = CHN.map((c) => G.W([G.P.back[0] + c.off[0], G.P.back[1] + c.off[1]]));
  const calm = 1 - T.balance.still * clamp(mercy() / 3, 0, 1); // v0.10: in mercy the sash hangs still, nearly straight down
  const rest = (c, pin) => { const ca = lerp(1.75, c.ang, calm), a = m > 0 ? ca : Math.PI - ca, out = [pin.slice()]; for (let i = 1; i < c.n; i++) out.push([pin[0] + Math.cos(a) * c.seg * i, pin[1] + Math.sin(a) * c.seg * i]); return out; };
  if (!CL.P) { CL.P = CHN.map((c, j) => rest(c, pins[j])); CL.V = CL.P.map((p) => p.map((q) => q.slice())); CL.dts = dts; }
  const kv = dts / CL.dts; CL.dts = dts; // a slower world: the cloth keeps its motion but slows with it
  CL.P.forEach((p, j) => p.forEach((q, i) => { const v = CL.V[j][i]; v[0] = q[0] - (q[0] - v[0]) * kv; v[1] = q[1] - (q[1] - v[1]) * kv; }));
  for (let s = 0; s < SUBS; s++) {
    CL.t += dts;
    const wn = WINDN(CL.t / 30), wx = (-m * C.wind * (0.6 + 0.8 * wn) + gustNow() * T.wind.sash) * calm; // v0.6: a gust streams it
    CHN.forEach((c, j) => {
      const p = CL.P[j], pv = CL.V[j], pin = pins[j], rs = rest(c, pin), kk = 1 - Math.pow(1 - C.spring, dts), damp = Math.pow(C.damp, dts);
      const dx = pin[0] - p[0][0], dy = pin[1] - p[0][1], snap = Math.hypot(dx, dy) > C.snap, cut = snap && G.p !== 'ready' && G.p !== 'sheathe' && !G.P.still;
      for (let i = 1; i < c.n; i++) { // a snap to a new painting carries the tail whole (a cut flings it back); a moving hip leaves the free end behind
        const w = snap ? 1 : 1 - C.lag * i / (c.n - 1), k = cut ? m * C.kick * i / (c.n - 1) : 0;
        p[i][0] += dx * w; p[i][1] += dy * w; pv[i][0] += dx * w + k; pv[i][1] += dy * w;
      }
      p[0] = pin.slice(); pv[0] = pin.slice();
      for (let i = 1; i < c.n; i++) {
        const vx = (p[i][0] - pv[i][0]) * damp, vy = (p[i][1] - pv[i][1]) * damp, tw = i / (c.n - 1); pv[i] = p[i].slice();
        p[i][0] += vx + wx * tw * dts * dts + (rs[i][0] - p[i][0]) * kk;
        p[i][1] += vy + (C.grav + C.flut * calm * Math.sin(CL.t * 0.12 - i * 0.9 + c.ph) * tw) * dts * dts + (rs[i][1] - p[i][1]) * kk;
      }
      for (let it = 0; it < 4; it++) for (let i = 1; i < c.n; i++) {
        const a = p[i - 1], b = p[i], ex = b[0] - a[0], ey = b[1] - a[1], d = Math.hypot(ex, ey) || 1e-6, e = (d - c.seg) / d;
        if (i === 1) { b[0] -= ex * e; b[1] -= ey * e; } else { a[0] += ex * e * 0.5; a[1] += ey * e * 0.5; b[0] -= ex * e * 0.5; b[1] -= ey * e * 0.5; }
        if (i > 1) { // heavy cloth bends, it does not fold: the points either side of a joint keep apart
          const o = p[i - 2], fx = b[0] - o[0], fy = b[1] - o[1], fd = Math.hypot(fx, fy) || 1e-6, min = C.bend * c.seg;
          if (fd < min) { const k = (min - fd) / fd; if (i === 2) { b[0] += fx * k; b[1] += fy * k; } else { o[0] -= fx * k * 0.5; o[1] -= fy * k * 0.5; b[0] += fx * k * 0.5; b[1] += fy * k * 0.5; } }
        }
      }
      for (let i = 1; i < c.n; i++) {
        if (p[i][1] > GY + 1) { p[i][1] = GY + 1; pv[i][1] = GY + 1; pv[i][0] = p[i][0] - (p[i][0] - pv[i][0]) * 0.5; } // it lies on the roof, never under it
        const top = pin[1] - C.rise; if (p[i][1] < top) { p[i][1] = top; pv[i][1] = top; } // and never rises far above the hip
      }
    });
  }
}
const clothRate = () => { const pk = S.pk; return !pk || pk.ph === 'rest' || pk.ph === 'fall' ? 1 : Math.max(S.ts, 0.15); }; // nearly frozen in bullet time, settling in the sheathe

// ---------- stepping the run
function fx(dt) {
  for (const p of S.parts) {
    p.life += dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt;
    if (p.k === 'wpn' && !p.stuck && p.vy > 0 && p.y >= (p.sticks ? p.sy : GY - 3)) { // it lands: a blade sticks in the roof tip first, a club or a pole lies on it
      p.stuck = true; p.vx = p.vy = p.vr = p.g = 0;
      if (p.sticks) { p.rot = Math.PI / 2 + (p.x < RX ? -1 : 1) * (0.15 + Math.random() * 0.35); p.x -= Math.cos(p.rot) * (p.len / 2 - T.disarm.sink); p.y = p.sy - Math.sin(p.rot) * (p.len / 2 - T.disarm.sink); }
      else { p.rot = (Math.random() - 0.5) * 0.12; p.y = GY - 3; }
    }
  }
  S.parts = S.parts.filter((p) => p.life < p.max);
  for (const c of new Set(S.halves.map((h) => h.cp))) { if (c.hold > 0) c.hold -= dt; else c.t += dt; if (c.call && c.call.empty && !c.done) { if (c.t > cutWindow(c)) { c.call.ticks = c.call.t0; c.call.empty = 0; } else c.call.age = Math.min(c.call.age, T.kill.callHold); } } // v0.11: a further cut holds him a moment; v0.24: his call-out holds, with its empty third place, while he can still be cut, then dries as any other
  for (const h of S.halves) { if (h.down) { h.age += dt; h.r = h.down * Math.PI / 2 * 0.94 * easeOut(h.age / 0.45); h.y = -6 * easeOut(h.age / 0.45); continue; } if (h.cp.hold > 0) continue; h.age += dt; h.vy += 1050 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.r += h.vr * dt; }
  S.halves = S.halves.filter((h) => h.age < 1.5 || (!h.cp.done && h.cp.t <= cutWindow(h.cp))); // v0.24.1: a scribble's pieces stay while it may still cut them
  if (S.burns) { for (const c of S.burns) burnStep(c, dt); S.burns = S.burns.filter((c) => c.burn < T.wild.fire.fall.dur || c.fl.length); } // v0.37
  for (const d of S.decals) d.age += dt; S.decals = S.decals.filter((d) => d.age < d.life);
  for (const f of S.floats) { if (f.delay > 0) { f.delay -= dt; continue; } f.age += dt; } S.floats = S.floats.filter((f) => f.age < f.max);
  for (const c of S.calls) c.age += dt; S.calls = S.calls.filter((c) => c.age < callLife(c));
  for (const s of S.slashes) s.age += dt; S.slashes = S.slashes.filter((s) => s.age < s.max);
}
// v0.10, the balance: the night's one number (up toward void, down toward fire); its level against its side's three numbers (v0.27: each side
// its own, every level open on any night), -3 to 3; his look's step on it, eased (lv) so a change comes in over T.balance.ease a step, and
// already under way before the first number
const balNow = () => (S.lesson ? 0 : S.bal);
const sideLv = (b, N = NT) => (b < 0 ? N.lv.fire : N.lv.void) || null;
const levelOf = (b, N = NT) => { const t = sideLv(b, N); return (t && Math.sign(b) * t.filter((n) => Math.abs(b) >= n).length) || 0; };
const wayOf = (lv) => (lv < 0 ? 'fire' : lv > 0 ? 'void' : 'earth');
const levelNow = () => levelOf(balNow());
const lookAim = () => { const L = levelNow(), b = balNow(), t = sideLv(b); return L || (t ? clamp(T.balance.lead * b / t[0], -T.balance.lead, T.balance.lead) : 0); };
const blood = () => (S ? Math.max(0, -S.lv) : 0), mercy = () => (S ? Math.max(0, S.lv) : 0);
const stepsAt = (tab, x) => { const i = Math.min(tab.length - 2, Math.floor(x)); return lerp(tab[i], tab[i + 1], clamp(x - i, 0, 1)); }; // a value per step, 0 to 3, between them
function step(dtR) {
  // the night's time comes in ticks of 1/3600 s: the engine's dt is a difference of two clock readings, so its last bits carry the page's age,
  // and a timer set on a whole frame (the first wave's 0.7 s) fired a frame sooner or later by what was played before it
  dtR = Math.round(dtR * 3600) / 3600;
  S.now += dtR; now = S.now;
  S.lv += clamp((S.lesson ? S.lesson.lean || 0 : lookAim()) - S.lv, -dtR / T.balance.ease, dtR / T.balance.ease); // v0.10.1: the lesson leans him while it names a leaning
  if (!S.lesson && !S.duel) { sideCheck(); const L = levelNow(); if (L !== S.lvShown) levelCross(L); }
  S.shake *= Math.pow(0.0008, dtR); S.flash = Math.max(0, S.flash - dtR * (S.pk && S.pk.ph === 'rest' ? 1 : 2.6)); S.redFlash = Math.max(0, S.redFlash - dtR * 1.6);
  S.missDust = Math.max(0, S.missDust - dtR); S.rstep *= Math.pow(0.003, dtR); S.rlean *= Math.pow(0.004, dtR);
  for (let i = 0; i < 3; i++) if (S.heartPop[i] > 0) S.heartPop[i] += dtR;
  if (S.heldAt >= 0 && now - S.heldAt > T.tap.hold) closeHeld();
  if (S.memNote && (S.memNote.where !== 'dawn' || (S.dawn && S.dawn.t >= S.dawn.textAt)) && !memNoteTick(S.memNote, dtR)) S.memNote = null; // v0.16: at dawn it waits for the count lines
  tellNoteStep(); // v0.21
  if (S.over && S.dawn && ((S.memNote && S.memNote.where === 'dawn') || (S.dawn.tells && S.dawn.tells.length))) S.overAt = Math.max(S.overAt, now + T.dawn.wake - T.over.wait); // v0.28.1: "again" waits for every notice showing or due
  if (S.dawn) { if (S.th) thSlide(dtR); dawnStep(dtR); return; } // v0.4 B: the night is over; the dawn and the ending run it; v0.42: a screen left open slides shut
  if (S.hs > 0) { S.hs -= dtR; updRonin(dtR, true); return; }
  if (S.duel) { duelStep(dtR); return; } // v0.30: the duel runs its own turn: no incense, no waves, no number
  if (S.lesson && lessonStep()) return; // v0.7: the lesson's controller; true when it has handed over to night 1
  if (S.line) { lineStep(dtR); if (S.line && S.line.held) return; } // v0.15: the night waits for its line
  if (S.pk) stepBT(dtR); else S.ts = S.lesson && S.lesson.slow ? T.lesson.slow : 1;
  if (S.pw && S.pw.eat) S.ts = eatStep(dtR); // v0.38: he eats the heart, the world at a crawl
  const dt = dtR * S.ts;
  updRonin(dtR); kneelCheck(); // v0.12
  if (S.over) { fx(dt); return; }
  if (S.inv > 0) S.inv -= dtR; if (S.hurtT > 0) S.hurtT -= dtR;
  if (!S.pk && !S.lesson) { // the night's clock and new fighters both wait while bullet time lasts (and through the lesson)
    S.clock = Math.max(0, S.clock - dtR); if (!S.clock) { S.wtimer = 1e9; S.pending.length = 0; } // v0.4 B: the incense is out, nobody new comes
    S.wtimer -= dtR;
    if (S.wtimer <= 0 && S.wi < S.waves.length) { const w = S.waves[S.wi++]; w.items.forEach((it) => S.pending.push({ at: it.d, it })); S.wtimer = w.gap; }
    for (const c of S.cl) c.age += dtR;
    S.cl = S.cl.filter((c) => c.age < T.move.apartGap);
    for (let i = S.pending.length - 1; i >= 0; i--) { const p = S.pending[i]; p.at -= dtR; if (p.at <= 0) { const w = spawnApart(p.it); if (w) p.at = w; else S.pending.splice(i, 1); } }
  }
  powerStep(dt); // v0.18
  p2Step(dtR); // v0.38
  settleHalos(false);
  if (S.th) thStep(dt); // v0.42: the shadows near the paper, the screens slide
  for (const e of S.fighters) if (!e.dead && !e.held) updFighter(e, dt); // held: only the lesson holds a fighter in his pose
  if (S.pk && (S.pk.ph === 'in' || S.pk.ph === 'draw')) btJoin(S.pk); // v0.32.1: in it the frame his hand shows, not the next
  updShots(dt);
  S.fighters = S.fighters.filter((e) => !e.dead && !e.gone);
  if (!S.clock && !S.pk && !S.fighters.length && !S.shots.length && !(S.th && S.th.shades.length)) finish(); // v0.4 B: the incense is out and the roof is clear: dawn
  fx(dt);
}

// ---------- sound: synthesised, through one master gain and a low-pass so the world can go quiet in bullet time
const snd = (() => {
  let ac = null, mg, lp, nb, windG, tinG, pg, playing = false, held = false; // pg: everything passes through it, shut while the night is paused
  const on = () => ac && EN && !EN.audio.muted;
  function quiet(q, mute) {
    if (!ac) return; const t = ac.currentTime, m = EN.audio.muted;
    mg.gain.setTargetAtTime(mute ? 0 : 1 - 0.9 * q, t, 0.08); lp.frequency.setTargetAtTime(18000 * Math.pow(0.04, q), t, 0.12);
    tinG.gain.setTargetAtTime(mute || m ? 0 : 0.012 * q, t, 0.2); windG.gain.setTargetAtTime(m || !playing ? 0 : 0.05, t, 0.3);
  }
  function init() {
    const c = EN && EN.audio.ctx; if (!c || c === ac) return;
    try {
      ac = c; nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      pg = ac.createGain(); pg.gain.value = held ? 0 : 1; pg.connect(ac.destination);
      mg = ac.createGain(); lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; mg.connect(lp); lp.connect(pg);
      const w = ac.createBufferSource(); w.buffer = nb; w.loop = true; const wf = ac.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 380; wf.Q.value = 0.7;
      windG = ac.createGain(); windG.gain.value = 0; w.connect(wf); wf.connect(windG); windG.connect(mg); w.start();
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = 1318; tinG = ac.createGain(); tinG.gain.value = 0; o.connect(tinG); tinG.connect(pg); o.start();
      quiet(0);
    } catch (e) { ac = null; }
  }
  const out = (solo) => (solo ? pg : mg);
  function burst(freq, dur, vol, type, o = {}) {
    if (!on()) return; const t = ac.currentTime + (o.dl || 0);
    const s = ac.createBufferSource(); s.buffer = nb; const f = ac.createBiquadFilter(); f.type = type || 'highpass'; f.frequency.value = freq;
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur); f.Q.value = o.q || 0.8;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(out(o.solo)); s.start(t, Math.random() * 0.5, dur + 0.05);
  }
  function tone(freq, dur, vol, type, o = {}) {
    if (!on()) return; const t = ac.currentTime + (o.dl || 0); const os = ac.createOscillator(); os.type = type || 'sine'; os.frequency.setValueAtTime(freq, t);
    if (o.slide) os.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); os.connect(g); g.connect(out(o.solo)); os.start(t); os.stop(t + dur + 0.02);
  }
  return {
    init, quiet, setPlaying(v) { playing = v; quiet(0); },
    hold(v) { held = v; if (ac) pg.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, 0.015); }, // v0.11: the pause silences everything at once
    cut: (c) => { burst(3200, 0.1, 0.55); burst(6000, 0.05, 0.25); tone(150, 0.14, 0.45, 'sine', { slide: 60 }); tone(520 * Math.pow(1.06, Math.min(c, 12)), 0.14, 0.12, 'triangle'); },
    clang: (solo) => { const o = { solo }; tone(1900, 0.45, 0.22, 'triangle', o); tone(2720, 0.5, 0.12, 'sine', o); tone(3380, 0.3, 0.08, 'sine', o); burst(4500, 0.07, 0.35, 'bandpass', o); },
    hurt: () => { tone(120, 0.35, 0.6, 'sine', { slide: 45 }); burst(500, 0.25, 0.5, 'lowpass'); tone(70, 0.4, 0.4, 'sawtooth', { slide: 40 }); },
    clank: () => { tone(430, 0.22, 0.5, 'square', { slide: 150, solo: true }); tone(230, 0.3, 0.4, 'sawtooth', { slide: 90, solo: true }); burst(900, 0.16, 0.5, 'bandpass', { solo: true, to: 300 }); tone(80, 0.25, 0.5, 'sine', { solo: true, slide: 40 }); },
    nope: () => tone(170, 0.07, 0.1, 'square', { slide: 110, solo: true }),
    clack: () => { burst(1700, 0.05, 0.45, 'bandpass', { q: 3 }); tone(620, 0.06, 0.2, 'square', { slide: 380 }); }, // v0.32: the practice sword on a body
    tink: () => { tone(3100, 0.12, 0.12, 'triangle'); burst(6000, 0.04, 0.2); },
    throw: () => { burst(2600, 0.2, 0.12, 'bandpass', { to: 5200 }); tone(900, 0.1, 0.05, 'sine', { slide: 2400 }); },
    whiff: () => burst(700, 0.14, 0.14, 'bandpass', { to: 300 }),
    tell: (k) => {
      if (k === 'slash' || k === 'cleave' || k === 'sweep') { tone(2600, 0.12, 0.06, 'sine'); burst(7000, 0.05, 0.07); }
      else if (k === 'hop') { tone(110, 0.2, 0.2, 'sine', { slide: 70 }); burst(300, 0.12, 0.12, 'lowpass'); }
      else { burst(5000, 0.05, 0.07); tone(900, 0.06, 0.04, 'sine'); }
    },
    ready: () => { [880, 1318, 1760].forEach((f, i) => tone(f, 0.7, 0.07, 'sine', { solo: true, dl: i * 0.07 })); burst(5000, 0.06, 0.15, 'highpass', { solo: true }); },
    btIn: () => { tone(340, 0.8, 0.28, 'sine', { slide: 50, solo: true }); burst(900, 0.7, 0.18, 'lowpass', { solo: true, to: 120 }); tone(60, 0.5, 0.35, 'sine', { solo: true }); },
    mark: (n) => tone(660 * Math.pow(1.122, Math.min(n, 10)), 0.16, 0.09, 'sine', { solo: true }),
    zip: () => { burst(300, 0.34, 0.5, 'bandpass', { solo: true, to: 7000, q: 1.4 }); tone(1800, 0.34, 0.05, 'sine', { solo: true, slide: 3900 }); },
    sheath: () => { burst(4200, 0.02, 0.6, 'highpass', { solo: true }); tone(3200, 0.03, 0.25, 'triangle', { solo: true }); burst(1400, 0.05, 0.5, 'highpass', { solo: true, dl: 0.06 }); tone(900, 0.06, 0.3, 'triangle', { solo: true, dl: 0.06 }); },
    fall: (n) => {
      tone(120, 1.1, 0.8, 'sine', { slide: 32, solo: true }); burst(1000, 0.7, 0.5, 'lowpass', { solo: true, to: 90 });
      for (let i = 0; i < Math.min(n, 10); i++) { burst(3200, 0.08, 0.4, 'highpass', { solo: true, dl: i * 0.018 }); tone(180, 0.14, 0.3, 'sine', { solo: true, dl: i * 0.018, slide: 70 }); }
      [784, 1175, 1568].forEach((f, i) => tone(f, 1.4, 0.06, 'sine', { solo: true, dl: 0.1 + i * 0.05 }));
    },
    fizzle: () => tone(300, 0.4, 0.2, 'sawtooth', { slide: 60, solo: true }),
    bell: () => { [[1, 0.42, 7], [1.007, 0.3, 7], [2.41, 0.12, 4.5], [2.97, 0.08, 3.5], [4.16, 0.05, 2.4], [5.43, 0.03, 1.6]].forEach(([m, v, d]) => tone(87 * m, d, v, 'sine', { solo: true })); burst(260, 0.3, 0.3, 'lowpass', { solo: true }); }, // v0.4 B: the dawn's temple bell, two near partials beating
    stamp: () => { burst(500, 0.07, 0.3, 'lowpass', { solo: true }); tone(150, 0.07, 0.22, 'sine', { solo: true, slide: 90 }); }, // v0.4 B: a seal pressed
    memo: () => { burst(500, 0.06, 0.12, 'lowpass', { solo: true }); tone(150, 0.06, 0.08, 'sine', { solo: true, slide: 90 }); tone(784, 1.2, 0.035, 'sine', { solo: true, dl: 0.09 }); }, // v0.16: a memory returns: the stamp, quieter, and one soft note
    // v0.5: the fall and the reveal. thunk: his katana stands in the roof; thud: a knee, a body on the roof (k: how heavy); snap: the incense
    // stick; drum: a low taiko under the samurai's blood; shimmer: the sword saint's light beginning
    thunk: () => { burst(2400, 0.05, 0.35, 'bandpass', { solo: true }); tone(620, 0.25, 0.08, 'triangle', { solo: true, slide: 560 }); tone(140, 0.1, 0.2, 'sine', { solo: true, slide: 80 }); },
    thud: (k) => { tone(90, 0.3 + 0.2 * k, 0.35 + 0.3 * k, 'sine', { solo: true, slide: 45 }); burst(400, 0.18 + 0.1 * k, 0.3 * k + 0.15, 'lowpass', { solo: true, to: 120 }); },
    fan: () => { burst(2800, 0.035, 0.32, 'bandpass', { q: 2 }); burst(1100, 0.07, 0.14, 'bandpass', { to: 600 }); }, // v0.36: the lord's fan, snapped open
    rasp: () => { burst(420, 0.22, 0.3, 'bandpass', { q: 1.5, to: 260 }); burst(1500, 0.16, 0.1, 'bandpass', { to: 900 }); tone(110, 0.05, 0.25, 'sine', { dl: 0.2, slide: 70 }); }, // v0.42: a screen slid aside in its wooden track, and its stop
    paper: () => { burst(3800, 0.09, 0.28, 'highpass'); burst(2100, 0.13, 0.16, 'bandpass', { to: 3400 }); }, // v0.42: a slash through paper
    snap: () => { burst(5200, 0.03, 0.35, 'highpass', { solo: true }); tone(1400, 0.04, 0.08, 'triangle', { solo: true, slide: 700 }); },
    drum: () => { tone(64, 1.1, 0.8, 'sine', { solo: true, slide: 40 }); burst(220, 0.35, 0.55, 'lowpass', { solo: true, to: 60 }); tone(110, 0.3, 0.25, 'triangle', { solo: true, slide: 55, dl: 0.02 }); },
    shimmer: () => { [1318, 1760, 2637].forEach((f, i) => tone(f, 1.8, 0.04, 'sine', { solo: true, dl: i * 0.22 })); },
    blood: (k) => { tone(52, 0.45, 0.22 * k, 'sine', { slide: 34, dl: 0.04 }); tone(78, 0.3, 0.1 * k, 'triangle', { slide: 50, dl: 0.04 }); }, // v0.10: the accents, quiet
    mercy: (k) => { tone(2093, 0.9, 0.035 * k, 'sine', { dl: 0.05 }); tone(3136, 0.6, 0.018 * k, 'sine', { dl: 0.09 }); },
    ping: () => { tone(1320, 0.3, 0.12, 'sine', { slide: 1760 }); tone(2640, 0.16, 0.05, 'sine'); burst(5200, 0.05, 0.25, 'highpass'); }, // a disarm: the grip struck, a bright ring, no flesh
    // v0.30, the duel: a plate cracks (k: how many times, heavier each), a plate flies off (loud), the feint fools him, a stage begins, a perfect parry's high ring
    dcrack: (k) => { tone(700 - 120 * k, 0.16 + 0.05 * k, 0.12 + 0.04 * k, 'square', { slide: 140 }); burst(1800 - 300 * k, 0.12, 0.35, 'bandpass', { to: 400 }); tone(150, 0.2 + 0.08 * k, 0.25 + 0.1 * k, 'sine', { slide: 60 }); },
    doff: () => { tone(1900, 0.5, 0.22, 'triangle'); tone(2720, 0.5, 0.1, 'sine'); burst(1200, 0.3, 0.6, 'bandpass', { to: 200 }); tone(110, 0.45, 0.55, 'sine', { slide: 40 }); tone(300, 0.25, 0.2, 'sawtooth', { slide: 70 }); },
    dfool: () => { tone(130, 0.3, 0.3, 'square', { slide: 70, solo: true }); burst(300, 0.2, 0.2, 'lowpass', { solo: true }); },
    dstage: () => { [[1, 0.3, 4], [1.007, 0.2, 4], [2.41, 0.08, 2.5]].forEach(([m, v, d]) => tone(131 * m, d, v, 'sine')); burst(300, 0.25, 0.25, 'lowpass'); },
    ring2: () => tone(3700, 0.5, 0.06, 'sine', { dl: 0.02 }),
    step: () => { burst(260, 0.08, 0.12, 'lowpass', { solo: true, to: 90 }); tone(95, 0.07, 0.08, 'sine', { solo: true, slide: 60 }); }, // v0.9 B: a soft footfall on a rooftop
    // v0.12 B: the katana drawn at night 1's dawn: the steel's hiss leaving the mouth, then one clear note that hangs (a struck bar's partials,
    // the first doubled a breath apart so it shimmers as it dies away). Solo: the dawn has shut the fight's sounds.
    ring: () => { const R = T.scene.ring; burst(4200, 0.1, 0.3, 'highpass', { solo: true, to: 9000 }); R.parts.forEach(([m, v, d]) => tone(R.f * m, R.dur * d, R.vol * v, 'sine', { solo: true, dl: 0.04 })); },
    // v0.18: beat: a heart taken, one low double beat; wave: the pale light going out, a breath of air rising under three soft bells; gift: the
    // dawn's line as a power is first held (solo), blood's beat or mercy's bells, slower
    beat: (o = {}) => { for (const [dl, v] of [[0, 0.55], [0.19, 0.4]]) { tone(58, 0.26, v, 'sine', { slide: 36, dl: dl + (o.dl || 0), solo: o.solo }); burst(240, 0.14, v * 0.45, 'lowpass', { to: 90, dl: dl + (o.dl || 0), solo: o.solo }); } },
    wave: (o = {}) => { burst(500, 0.9, 0.16, 'bandpass', { to: 4200, q: 1.1, solo: o.solo }); [1568, 2093, 2637].forEach((f, i) => tone(f, 1.3, 0.045, 'sine', { dl: 0.06 + i * (o.slow ? 0.2 : 0.09), solo: o.solo })); },
    gift: (way) => (way === 'fire' ? snd.beat({ solo: true, dl: 0.05 }) : snd.wave({ solo: true, slow: true })),
    // v0.38: stasis, a glass note falling still over a breath of air; corrosion, a wet hiss over a low growl
    stasis: () => { tone(1760, 0.6, 0.16, 'sine', { slide: 880 }); tone(2637, 0.4, 0.07, 'triangle', { slide: 1320 }); burst(3200, 0.45, 0.1, 'highpass'); },
    corrode: () => { burst(2200, 0.7, 0.28, 'bandpass', { to: 380, q: 1.2 }); tone(72, 0.45, 0.35, 'sawtooth', { slide: 42 }); },
  };
})();
const buzz = (ms) => { if (EN) EN.haptic(ms); };

// ---------- drawing: the silhouette look. Near-black figures, a thin moonlit rim, colour only in small lights.
const BLK = '#0a0709', PAPER = '#fbeedd', RED = '#f0262e', MCX = 437, MCY = 172, MR = 150;
let cx = null, IV = 0, GC = BLK, RIMC = '#f6cfba', VL = 0, VR = W, VT = 0, VB = H, SHUB = [0, 0, 0, 0], SHUB2 = [0, 0, 0, 0]; // SHUB (v0.37): the shuriken's button in stage units; SHUB2 (v0.38): the second button's
const BTL = { // bullet time stays night: deep crimson and a blood moon (look A)
  sky: ['#020104', '#14030b', '#4e0a14', '#7d111a'], moon: '#c4252e', halo: [190, 24, 36], haloA: 0.5, gr: 1.3, roofF: '#12040a', roofB: '#080206', pag: '#0b0308', pagG: 0.18,
  tileA: '#1a0a10', tileB: '#15080d', band: '#070204', ground: '#0c0407', ridge: '#d22a36', rim: '#ff3c48', rg: 0.3, rk: 0.8, lan: 0.55, lanC: '#8a1c22', ringA: 0.9, eye: '#ff3a3a',
};
const hx2 = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
const lc = (a, b, t) => (t <= 0 ? a : `rgb(${Math.round(lerp(hx2(a, 0), hx2(b, 0), t))},${Math.round(lerp(hx2(a, 1), hx2(b, 1), t))},${Math.round(lerp(hx2(a, 2), hx2(b, 2), t))})`);
const rimOff = (x) => { const k = 1 + BTL.rk * IV; return [clamp((MCX - x) / 60, -1, 1) * 1.9 * k, -1.4 * k]; }; // the moonlit edge, on the side facing the moon
function line(pts, w, col) { cx.strokeStyle = col; cx.lineWidth = w; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.beginPath(); pts.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); cx.stroke(); }
function poly(pts) { cx.beginPath(); pts.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); cx.closePath(); cx.fill(); }
const ln = (pts, w) => line(pts, w, GC);
function disc(x, y, r) { cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); }
function glow(x, y, r, a) { const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${0.95 * a})`); g.addColorStop(0.35, `rgba(255,130,105,${0.6 * a})`); g.addColorStop(1, 'rgba(255,60,60,0)'); cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2); }
function star(x, y, r) { cx.beginPath(); cx.moveTo(x - r, y); cx.lineTo(x, y - r * 0.28); cx.lineTo(x + r, y); cx.lineTo(x, y + r * 0.28); cx.closePath(); cx.moveTo(x, y - r); cx.lineTo(x + r * 0.28, y); cx.lineTo(x, y + r); cx.lineTo(x - r * 0.28, y); cx.closePath(); cx.fill(); }
function rrect(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }

// the world: sky, moon, far roofs, the pagoda, the higher roofs and the beam, the roof he stands on
function roofs(col, base, hmin, hmax, seed) {
  const r = makeRng(seed); let x = VL - 80 - r() * 60; cx.fillStyle = col;
  while (x < VR + 60) {
    const w = 60 + r() * 90, h = hmin + r() * (hmax - hmin);
    cx.beginPath(); cx.moveTo(x - 8, base - h + 6); cx.quadraticCurveTo(x + w * 0.25, base - h + 2, x + w / 2, base - h - 10); cx.quadraticCurveTo(x + w * 0.75, base - h + 2, x + w + 8, base - h + 6);
    cx.lineTo(x + w, base - h + 10); cx.lineTo(x + w, base); cx.lineTo(x, base); cx.lineTo(x, base - h + 10); cx.closePath(); cx.fill();
    x += w * 0.8 + r() * 18;
  }
}
function pagoda(x, base) {
  cx.fillStyle = lc('#2a0812', BTL.pag, IV);
  for (let i = 0; i < 5; i++) {
    const w = 120 - i * 18, yb = base - i * 44;
    cx.fillRect(x - w * 0.3, yb - 40, w * 0.6, 40);
    cx.beginPath(); cx.moveTo(x - w / 2 - 16, yb - 38); cx.quadraticCurveTo(x - w * 0.32, yb - 30, x, yb - 48); cx.quadraticCurveTo(x + w * 0.32, yb - 30, x + w / 2 + 16, yb - 38); cx.lineTo(x + w / 2, yb - 27); cx.lineTo(x - w / 2, yb - 27); cx.closePath(); cx.fill();
    cx.fillRect(x - w / 2 - 16, yb - 37, 3, 7); cx.fillRect(x + w / 2 + 13, yb - 37, 3, 7);
  }
  const top = base - 5 * 44; cx.fillRect(x - 2, top - 56, 4, 56); for (let i = 0; i < 4; i++) cx.fillRect(x - 6 + i * 0.8, top - 54 + i * 9, 12 - i * 1.6, 3);
  const g = cx.createLinearGradient(0, base - 120, 0, base); g.addColorStop(0, 'rgba(150,20,30,0)'); g.addColorStop(1, `rgba(150,20,30,${0.4 * (1 - IV) + BTL.pagG * IV})`); cx.fillStyle = g; cx.fillRect(x - 80, base - 120, 160, 120);
}
const LGLOW = { c: null, ds: 0 };
function lanternGlow() { // the lantern's red glow, at the screen's pixel size
  if (LGLOW.c && LGLOW.ds === DS) return LGLOW.c;
  const n = Math.max(2, Math.ceil(92 * DS)), c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d'), g = x.createRadialGradient(n / 2, n / 2, 2 * n / 92, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(240,50,50,0.4)'); g.addColorStop(1, 'rgba(240,50,50,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n);
  LGLOW.c = c; LGLOW.ds = DS; return c;
}
function lantern(x, y, lit = 1, lean = 0) { // lit: v0.5, 0 is out; lean: v0.6, the wind swings it from its hook (radians)
  if (lean) { cx.save(); cx.translate(x, y - 8); cx.rotate(lean); cx.translate(-x, 8 - y); lantern(x, y, lit); cx.restore(); return; }
  const fl = 0.85 + 0.15 * Math.sin(now * 7 + x), dim = ((1 - IV) + BTL.lan * IV) * lit;
  if (dim > 0.005) { const a0 = cx.globalAlpha; cx.globalAlpha = a0 * fl * dim; cx.drawImage(lanternGlow(), x - 46, y - 28, 92, 92); cx.globalAlpha = a0; } // v0.6: its glow, painted once and placed (night 3 hangs six)
  cx.fillStyle = BLK; cx.fillRect(x - 0.8, y - 8, 1.6, 12); rrect(x - 10, y + 4, 20, 28, 5); cx.fill(); cx.fillRect(x - 8, y + 2, 16, 3); cx.fillRect(x - 8, y + 31, 16, 3);
  cx.fillStyle = lit < 1 ? lc('#2a1416', '#ff7040', lit) : lc('#ff7040', BTL.lanC, IV); for (let j = 0; j < 4; j++) cx.fillRect(x - 7, y + 9 + j * 5.5, 14, 2.4);
}
const LANTERNS = [[PLX - 30, PY + 14], [W - PLX + 30, PY + 14]];
function highRoofs() { // the higher roofs behind, left and right, and the beam between them: where fighters are seen before they come
  const col = lc('#3c0a17', BTL.roofF, IV), col2 = lc('#2a0711', BTL.roofB, IV), rim = lc('#f6bba5', BTL.ridge, IV), wood = lc('#150609', BTL.band, IV);
  for (const d of [-1, 1]) {
    const ex = d < 0 ? PLX : W - PLX, ox = d < 0 ? VL - 40 : VR + 40;
    cx.fillStyle = col; cx.beginPath(); cx.moveTo(ox, PY); cx.lineTo(ex, PY); cx.quadraticCurveTo(ex + d * 8, PY + 4, ex + d * 17, PY - 9); cx.quadraticCurveTo(ex + d * 8, PY + 14, ex + d * 3, PY + 20); cx.lineTo(ex + d * 3, GY); cx.lineTo(ox, GY); cx.closePath(); cx.fill();
    cx.fillStyle = col2; for (let y = PY + 22; y < GY - 6; y += 16) cx.fillRect(Math.min(ox, ex + d * 3), y, Math.abs(ex + d * 3 - ox), 2.6);
    cx.fillStyle = lc('#1a070d', BTL.band, IV); cx.fillRect(Math.min(ox, ex), PY, Math.abs(ex - ox), 5);
    cx.fillStyle = rim; cx.fillRect(Math.min(ox, ex), PY - 0.8, Math.abs(ex - ox), 1.6);
    cx.globalAlpha = 0.7; cx.fillRect(ex + d * 2 - 1, PY + 20, 1.6, GY - PY - 20); cx.globalAlpha = 1;
  }
  cx.fillStyle = wood; cx.fillRect(PLX, PY, W - 2 * PLX, 6); cx.fillRect(PLX, PY + 6, W - 2 * PLX, 2); cx.fillStyle = rim; cx.fillRect(PLX, PY - 0.8, W - 2 * PLX, 1.5);
  for (let x = PLX + 30; x < W - PLX; x += 62) cx.fillRect(x, PY + 6, 3, 7);
}
function drawWorld() {
  const iv = IV, Tp = VT - 10, L = VL - 10, Wd = VR - VL + 20, B = BTL;
  let g = cx.createLinearGradient(0, Tp, 0, GY);
  g.addColorStop(0, lc('#06020a', B.sky[0], iv)); g.addColorStop(0.35, lc('#3a0914', B.sky[1], iv)); g.addColorStop(0.72, lc('#a91d27', B.sky[2], iv)); g.addColorStop(1, lc('#e44a46', B.sky[3], iv));
  cx.fillStyle = g; cx.fillRect(L, Tp, Wd, GY - Tp + 2);
  const gr = MR * lerp(2.1, B.gr, iv), h = B.halo; g = cx.createRadialGradient(MCX, MCY, MR * 0.9, MCX, MCY, gr);
  g.addColorStop(0, `rgba(${lerp(255, h[0], iv) | 0},${lerp(226, h[1], iv) | 0},${lerp(204, h[2], iv) | 0},${lerp(0.42, B.haloA, iv)})`); g.addColorStop(1, `rgba(${h[0]},${h[1]},${h[2]},0)`); cx.fillStyle = g; cx.fillRect(MCX - gr, MCY - gr, gr * 2, gr * 2);
  if (moonArt()) { // v0.11.2: the painted moon; in bullet time's fade the blood moon over the night's, which is the code moon's colour exactly
    if (iv < 1) moonDraw(moonPale(), MCX, MCY, MR);
    if (iv > 0) { const a0 = cx.globalAlpha; cx.globalAlpha = a0 * iv; moonDraw(B.moon, MCX, MCY, MR); cx.globalAlpha = a0; }
  } else {
    cx.fillStyle = lc(moonPale(), B.moon, iv); disc(MCX, MCY, MR); // v0.4 B3: the night's blood in it
    cx.fillStyle = `rgba(226,190,170,${0.16 * (1 - iv)})`; SEAS.forEach((c) => disc(MCX + c[0], MCY + c[1], c[2]));
  }
  if (iv > 0.02) { cx.strokeStyle = `rgba(255,48,60,${B.ringA * iv})`; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(MCX, MCY, MR + 3, 0, 7); cx.stroke(); }
  drawFore();
}
function drawFore() { // the roofs, far and near, and the one he stands on (v0.4 B: the ending draws them under its own sky)
  const iv = IV, L = VL - 10, Wd = VR - VL + 20, B = BTL; let g;
  if (hermOn()) { hermPlace(); return; } // v0.12: night 1 is his hermitage
  if (placeOn()) { placeLay(); return; } // v0.14: nights 2 and 3 in the forest and on the pass; v0.17: night 4 on the road down
  const pl = NT.place; // v0.6: each night's rooftop, now only where its place's paintings fail; night 4's ('way') is the roof as it has always been
  if (pl === 'moon') { cx.save(); cx.translate(640, GY - 26); cx.scale(0.5, 0.5); pagoda(0, 0); cx.restore(); } // the pagoda far off, still to climb to
  if (pl === 'wind') { roofs(lc('#4a0a15', B.roofF, iv), GY - 2, 6, 18, 3); roofs(lc('#2c0610', B.roofB, iv), GY, 3, 10, 9); } // higher up: the town drops away
  else { roofs(lc('#5a0c18', B.roofF, iv), GY - 2, 22, 54, 3); roofs(lc('#2c0610', B.roofB, iv), GY, 10, 30, 9); }
  if (pl === 'way') pagoda(790, GY - 2);
  if (pl === 'shadow') courtWall(iv);
  highRoofs();
  cx.fillStyle = lc('#0b0508', B.ground, iv); cx.fillRect(L, GY, Wd, VB - GY + 10);
  g = cx.createLinearGradient(0, GY, 0, GY + 46); g.addColorStop(0, `rgba(228,74,70,${0.32 * (1 - iv) + B.rg * iv})`); g.addColorStop(1, 'rgba(228,74,70,0)'); cx.fillStyle = g; cx.fillRect(L, GY, Wd, 46);
  cx.globalAlpha = 0.8;
  for (let row = 0, y = GY + 16, h_ = 9; y < VB + 30; row++, y += h_, h_ *= 1.12) {
    const w = h_ * 2.6; cx.fillStyle = lc(row % 2 ? '#2b2933' : '#24232c', row % 2 ? B.tileA : B.tileB, iv);
    cx.beginPath(); for (let x = VL - w * 2 + (row % 2) * w / 2; x < VR + w; x += w) { cx.moveTo(x, y); cx.lineTo(x + w * 0.88, y); cx.lineTo(x + w * 0.88 - h_ * 0.7, y + h_ * 0.8); cx.lineTo(x - h_ * 0.7, y + h_ * 0.8); cx.closePath(); } cx.fill();
  }
  cx.globalAlpha = 1;
  cx.fillStyle = lc(BLK, B.band, iv); cx.fillRect(L, GY, Wd, 11);
  cx.fillStyle = lc('#f6bba5', B.ridge, iv); cx.fillRect(L, GY - 0.5, Wd, 1.8);
  cx.fillStyle = BLK; [[VL + 12, 1], [VR - 12, -1]].forEach(([x, d]) => { cx.beginPath(); cx.moveTo(x - d * 18, GY + 14); cx.lineTo(x - d * 16, GY - 8); cx.quadraticCurveTo(x, GY - 6, x + d * 5, GY - 40); cx.quadraticCurveTo(x - d * 7, GY - 16, x - d * 2, GY + 14); cx.fill(); });
}
// The world is the same picture every frame outside the bullet-time fade: painted once per screen size into a canvas (night, and blood moon).
// v0.11.1: its two canvases are kept and painted over, never made again; on night 3 a lantern's step repaints only that lantern's pool, and
// bullet time (whose blood-moon picture has no dark in it) no longer throws the night's picture away.
const worldCache = { key: '', night: null, blood: null, lv: null };
function worldLayer(E, view, blood) {
  const dark = NT.twist === 'shadow' && S && !S.dawn, key = `${E.w}|${E.h}|${E.dpr}|${moonKey()}|${!!moonArt()}|${NT.id}|${hermOn()}|${!!placeOn()}|${dark ? shadeBase(E, view, 0) : ''}`; // v0.4 B3: redrawn as the moon reddens; v0.6: for each night's place, and as its lanterns go out
  if (worldCache.key !== key) { worldCache.key = key; worldCache.night = worldCache.blood = null; }
  const slot = blood ? 'blood' : 'night', lv = dark && !blood ? lanternLevels() : null;
  let part = null;
  if (worldCache[slot] && lv) { part = dirtyRect(worldCache.lv, lv, E, view); if (part && !part[2]) return worldCache[slot]; }
  if (!worldCache[slot] || part) {
    const c = canvasFor('world-' + slot, E), keep = cx, iv = IV; cx = part ? c.getContext('2d') : fresh(c); IV = blood ? 1 : 0;
    if (part) { cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.clearRect(...part); cx.beginPath(); cx.rect(...part); cx.clip(); }
    stageOn(cx, E, view); drawWorld();
    if (lv) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(shadeLayer(E, view), 0, 0); WORK.re++; } // v0.6, 影: the roof and the sky in the dark
    if (part) cx.restore();
    cx = keep; IV = iv; worldCache[slot] = c; if (lv) worldCache.lv = lv;
  }
  return worldCache[slot];
}

// the ronin: a wide kasa, a long ragged coat, a katana. Every pose is a few numbers (updRonin), drawn facing +x and mirrored by o.face.
function ronBody(o, br, wide) {
  cx.fillStyle = GC;
  const c = o.crouch || 0, fw = o.fwd || 0, kn = o.knee || 0, hc = c * 0.6;
  ln([[-7, -30 + c], [-12 - wide - kn * 3, -15], [-14 - wide, -2]], 10); ln([[7, -30 + c], [12 + wide + kn * 9, -15], [14 + wide, -2]], 10);
  cx.beginPath(); cx.moveTo(-12 + fw, -63 + br + c); cx.lineTo(12 + fw, -63 + br + c); cx.lineTo(19 + wide, -8);
  for (let i = 0; i <= 6; i++) { const u = i / 6; cx.lineTo(lerp(19 + wide, -19 - wide, u), -2 - (i % 2 ? 8 : 0)); }
  cx.lineTo(-19 - wide, -8); cx.lineTo(-24 - wide, -24); cx.lineTo(-17 + fw * 0.6, -31 + hc); cx.closePath(); cx.fill();
  ln([[16, -45 + hc], [-22, -27 + hc]], 4.4); ln([[-22, -27 + hc], [-28, -24 + hc]], 5); // the scabbard
  const Sh = [7 + fw, -58 + br + c], hand = o.hand || [16, -45 + hc];
  if (!(o.bl > 0)) { ln([Sh, bend(Sh, hand, -4), hand], 6.5); disc(hand[0], hand[1], 3.4); }
  else {
    const Hd = hand, ux = Math.cos(o.al), uy = Math.sin(o.al), S2 = [-3 + fw, -58 + br + c], H2 = [Hd[0] - ux * T.ronin.rearHand, Hd[1] - uy * T.ronin.rearHand];
    ln([S2, bend(S2, H2, -5), H2], 5.4); disc(H2[0], H2[1], 3.1); ln([Sh, bend(Sh, Hd, -5), Hd], 6.5); ln([[Hd[0] - ux * 15, Hd[1] - uy * 15], [Hd[0] + ux * 3, Hd[1] + uy * 3]], 4.4); disc(Hd[0] - ux * 15, Hd[1] - uy * 15, 2.9); disc(Hd[0], Hd[1], 3.4);
  }
  cx.save(); cx.translate(fw, c); disc(2, -65 + br, 7.2);
  cx.beginPath(); cx.moveTo(-38, -67 + br); cx.quadraticCurveTo(0, -63 + br, 36, -68 + br); cx.lineTo(3, -99 + br); cx.closePath(); cx.fill(); cx.restore();
}
function drawRonin(x, y, o) {
  const br = Math.sin(now * 2) * (o.br || 0.8), wide = o.stance || 0, f = o.face || 1, c = o.crouch || 0, fw = o.fwd || 0;
  cx.save(); cx.translate(x, y); cx.scale(K, K); if (o.lean) cx.rotate(o.lean);
  if (o.ghost) { cx.globalAlpha = o.ghost; cx.scale(f, 1); GC = '#ff4048'; ronBody(o, br, wide); cx.restore(); GC = BLK; return; }
  const ro = rimOff(x), big = o.aura ? 1.7 + 0.7 * Math.sin(now * 6) : 1;
  cx.save(); cx.translate(ro[0] * big / K, ro[1] * big / K); cx.scale(f, 1); GC = o.aura ? '#ffffff' : RIMC; ronBody(o, br, wide); cx.restore();
  cx.scale(f, 1); GC = BLK; ronBody(o, br, wide);
  const hot = o.eyes || o.aura, nt = IV > 0.2;
  if (nt) glow(7 + fw, -62.6 + br + c, 11, 0.55 * IV);
  cx.fillStyle = nt ? BTL.eye : (hot ? '#ffffff' : '#e9d9cc'); cx.fillRect(3.5 + fw, -63.4 + br + c, hot || nt ? 6 : 4, hot || nt ? 1.8 : 1.4);
  cx.fillStyle = '#ff3a3a'; cx.fillRect(-25, -26 + c * 0.6, 1.6, 12); // the tassel
  if (o.bl > 0 && !o.noBlade) bladeDraw(o);
  cx.restore();
}
// a blade as a polygon: a is the guard end, b the tip; w its thickness, sori how far the middle bows toward the edge (the edge is the
// outside of the curve and the spine the inside, as on a katana); side is +1 with the edge on the clockwise side of a to b, -1 the other
function bladePts(a, b, w, sori, side = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * side, ny = dx / L * side, N = 9, sp = [], ed = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, bow = sori * 4 * t * (1 - t), px = a[0] + dx * t + nx * bow, py = a[1] + dy * t + ny * bow, tw = t < 0.9 ? w * (1 - 0.25 * t) : w * 0.78 * (1 - t) / 0.1;
    sp.push([px - nx * tw * 0.42, py - ny * tw * 0.42]); ed.push([px + nx * tw * 0.58, py + ny * tw * 0.58]);
  }
  return { sp, ed };
}
function bladeLit(a, b, o) { // pale steel, a bright edge, a spine line, a glint that travels along it
  const { sp, ed } = bladePts(a, b, o.w, o.sori, o.side), night = IV > 0.2;
  cx.beginPath(); sp.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); for (let i = ed.length - 1; i >= 0; i--) cx.lineTo(ed[i][0], ed[i][1]); cx.closePath();
  cx.fillStyle = night ? '#f1c9ce' : '#dfe7f2'; cx.fill();
  line(sp, 0.9, night ? '#5a1a24' : '#6b7790'); line(ed, o.ew || 1.3, '#fff');
  const g = (now * (o.gs || 0.8) + (o.ph || 0)) % 2.2; if (g < 1 && o.gr) { const q = ed[Math.round(g * (ed.length - 1))]; cx.fillStyle = '#fff'; cx.globalAlpha = 0.9 * Math.sin(Math.PI * g); star(q[0], q[1], o.gr); cx.globalAlpha = 1; }
}
function bladeDraw(o) { // the ronin's katana in his local space: a wrapped grip, a round tsuba, a long curved single-edged blade
  const Hd = o.hand, L = o.bl, ux = Math.cos(o.al), uy = Math.sin(o.al), nx = -uy, ny = ux, night = IV > 0.2;
  const tip = [Hd[0] + ux * L, Hd[1] + uy * L], T0 = [Hd[0] + ux * 5.5, Hd[1] + uy * 5.5];
  line([Hd, tip], 9, night ? 'rgba(255,70,80,0.3)' : 'rgba(255,255,255,0.22)');
  for (let i = 0; i < 5; i++) { const c = [Hd[0] - ux * (2 + i * 2.9), Hd[1] - uy * (2 + i * 2.9)]; line([[c[0] + nx * 2.1 + ux * 1.4, c[1] + ny * 2.1 + uy * 1.4], [c[0] - nx * 2.1 - ux * 1.4, c[1] - ny * 2.1 - uy * 1.4]], 0.9, night ? 'rgba(255,150,160,0.8)' : 'rgba(255,236,222,0.8)'); }
  if (L > 9) {
    cx.save(); cx.translate(T0[0] - ux * 0.5, T0[1] - uy * 0.5); cx.rotate(o.al); cx.fillStyle = '#16101a'; cx.beginPath(); cx.ellipse(0, 0, 2, 5.6, 0, 0, 7); cx.fill();
    cx.strokeStyle = night ? '#ff9aa4' : '#f0dcb8'; cx.lineWidth = 1; cx.stroke(); cx.restore();
    bladeLit([Hd[0] + ux * 7.5, Hd[1] + uy * 7.5], tip, { w: 3.9, sori: T.ronin.sori, gr: 5.5, side: o.ef === undefined ? 1 : o.ef });
  }
}
function drawRoninBlade(x, y, o) { // over the fighters, so a cut shows the blade going through him
  if (!(o.bl > 0)) return;
  cx.save(); cx.translate(x, y); cx.scale(K, K); if (o.lean) cx.rotate(o.lean); cx.scale(o.face || 1, 1); bladeDraw(o);
  if (o.exp > 0) { const Hd = o.hand, ux = Math.cos(o.al), uy = Math.sin(o.al), on = Math.sin(now * 46) > 0; line([[Hd[0] + ux * 7, Hd[1] + uy * 7], [Hd[0] + ux * o.bl, Hd[1] + uy * o.bl]], on ? 6.5 : 4, on ? 'rgba(240,30,40,0.8)' : 'rgba(120,10,20,0.55)'); } // exposed: the blade flickers red
  cx.restore();
}
// ---------- the paintings, drawn: from copies made once at the screen's own pixel size (and again only if it changes), so a frame only places them
let DS = 1; // device pixels per stage unit
function pre(A, d, tint, ex = 0) { // ex: extra device pixels of height (his breath)
  const key = (tint || 'plain') + ex + '@' + d.toFixed(4); let c = A[key]; // one copy per size: a handful (each kind's men come in five sizes)
  if (!c) {
    c = document.createElement('canvas'); c.width = Math.max(1, Math.round(A.im.width / A.k * d)); c.height = Math.max(1, Math.round(A.im.height / A.k * d) + ex); c.d = d;
    const x = c.getContext('2d'); x.drawImage(A.im, 0, 0, c.width, c.height);
    if (tint) { x.globalCompositeOperation = 'source-in'; x.fillStyle = tint; x.fillRect(0, 0, c.width, c.height); }
    A[key] = c;
  }
  return c;
}
function blit(file, x, y, ax, by, sc, f, sy = 1, tint) { // the painting's point (ax, by) at stage (x, y), sc stage units per painting pixel, mirrored when f < 0
  const A = ART.im[file], d = sc * DS, h = Math.round(A.im.height / A.k * d), ex = Math.round((sy - 1) * h), c = pre(A, d, tint, ex), k = (h + ex) / h;
  cx.save(); cx.translate(x, y); cx.scale(f / DS, 1 / DS);
  const m = cx.getTransform();
  if (!m.b && !m.c && Math.abs(Math.abs(m.a) - 1) < 1e-6 && Math.abs(m.d - 1) < 1e-6) { // upright at the screen's own size: placed on whole pixels, a plain copy
    cx.setTransform(m.a, 0, 0, 1, Math.round(m.e), Math.round(m.f)); cx.drawImage(c, Math.round((A.x0 - ax) * d), Math.round((A.y0 - by) * d * k), c.width, h + ex);
  } else cx.drawImage(c, (A.x0 - ax) * d, (A.y0 - by) * d * k, c.width, h + ex);
  cx.restore();
}
function forearm(a, h, w) { // a black forearm with a slight bend, from the cuff to the hand, its top edge lit
  const e = bend(a, h, 3); line([a, e, h], w + 0.6, '#0a0709'); line([a, e, h], w, '#1b1117');
  line([[a[0], a[1] - w * 0.4], [e[0], e[1] - w * 0.45], [h[0], h[1] - w * 0.4]], 0.7, 'rgba(255,205,185,0.4)');
}
function fist(h) { cx.fillStyle = '#0a0709'; disc(h[0], h[1], 3.6); cx.fillStyle = '#1b1117'; disc(h[0], h[1], 3); }
function chainDraw(p, c, fill) { // a tapered strip: black (v0.10: or the balance's colour) with a thin pale rim, or a plain colour
  const L = [], R = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = (c.w0 + (c.w1 - c.w0) * i / (p.length - 1)) / 2;
    L.push([p[i][0] - dy / d * w, p[i][1] + dx / d * w]); R.push([p[i][0] + dy / d * w, p[i][1] - dx / d * w]);
  }
  cx.beginPath(); L.forEach((q, i) => (i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]))); for (let i = R.length - 1; i >= 0; i--) cx.lineTo(R[i][0], R[i][1]); cx.closePath();
  cx.fillStyle = c.col || fill || BLK; cx.fill();
  if (!c.col) { // the rim fades in from the root, so the tail grows out of his waist rather than sitting on it
    const rc = IV > 0.01 ? '255,60,72' : '246,207,186', q = p[Math.min(2, p.length - 1)], gr = cx.createLinearGradient(p[0][0], p[0][1], q[0], q[1]);
    gr.addColorStop(0, `rgba(${rc},0)`); gr.addColorStop(1, `rgba(${rc},0.8)`);
    const E = L.reduce((a, q) => a + q[1], 0) < R.reduce((a, q) => a + q[1], 0) ? L : R; // only the upper edge is lit, so it reads as one cloth, not an outline
    cx.beginPath(); E.forEach((q, i) => (i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])));
    cx.strokeStyle = gr; cx.lineWidth = 0.8; cx.lineJoin = 'round'; cx.lineCap = 'round'; cx.stroke();
  }
}
const SASH = { blood: ['#0a0709', '#6e0c15', '#9e121c', '#d0222e'], mercy: ['#0a0709', '#5e575a', '#b3aba6', '#f3ece5'] };
const sashCol = () => { const r = blood(), m = mercy(); if (r < 0.01 && m < 0.01) return null; const tab = r > 0 ? SASH.blood : SASH.mercy, x = r > 0 ? r : m, i = Math.min(2, Math.floor(x)); return lc(tab[i], tab[i + 1], x - i); };
// his forearms (cuff, hand, width) and fists as a pose holds them: drawn on his painting, and grown for a look's ring
function armsOf(G) {
  const P = G.P; if (P.bare) return { arms: [], fists: [] };
  const u = [Math.cos(G.al), Math.sin(G.al)], Fh = G.H, Rh = [Fh[0] - u[0] * 9, Fh[1] - u[1] * 9], arms = [], fists = [];
  if (P.sF) arms.push([G.W(P.sF), Fh, 5]);
  if (P.sN) arms.push([G.W(P.sN), Rh, 5]);
  if (P.free) { const h = G.W(P.free[1]); arms.push([G.W(P.free[0]), h, 4.6]); fists.push(h); }
  if (!P.one) fists.push(Rh);
  fists.push(Fh);
  return { arms, fists };
}
function drawRonPaint(G, o = {}) { // his painting, the sash tails on it, and his forearms and hands on it (the katana is drawn later, over the fighters)
  const P = G.P, a0 = cx.globalAlpha, sc = sashCol();
  if (o.ghost) { cx.globalAlpha = a0 * o.ghost; blit(P.file, G.ax, G.ay, P.fx, P.by, T.paint.ronin, G.f, G.sy, '#ff4048'); cx.globalAlpha = a0; return; }
  if (o.aura) { const ro = rimOff(G.ax), big = 1.7 + 0.7 * Math.sin(now * 6); cx.globalAlpha = a0 * o.aura; blit(P.file, G.ax + ro[0] * big, G.ay + ro[1] * big, P.fx, P.by, T.paint.ronin, G.f, G.sy, '#ffffff'); cx.globalAlpha = a0; }
  blit(P.file, G.ax, G.ay, P.fx, P.by, T.paint.ronin, G.f, G.sy);
  if (o.cloth && CL.P) CL.P.forEach((p, j) => chainDraw(p, CHN[j], sc)); // over the hakama, as a sash tied at the back hangs
  const { arms, fists } = armsOf(G);
  for (const [a, h, w] of arms) forearm(a, h, w);
  for (const h of fists) fist(h);
  if (o.look && P.sF && !P.bare) { const wb = looksNow().hand; if (wb > 0) { cx.globalAlpha = a0 * wb; const a = G.W(P.sF); line([a, bend(a, G.H, 3), G.H], 5.4, 'rgba(140,10,22,0.88)'); cx.globalAlpha = a0; } } // v0.34: BLOOD's sword arm
}
function drawRonKatana(G, exp) { // the painted katana in his hands; v0.2.1's drawn one if its painting will not load
  if (G.bl <= 0 && !G.P.M) return;
  if (inkNight() && !swordOut()) { drawBrush(G, exp); return; } // v0.12: night 1 is fought with the brush (v0.12 B: until he takes up the katana at its dawn)
  if (ART.kat.ok) { katPainted(G, exp, false, wornDef(), true); return; }
  KD = { painted: false, al: G.al, t: now };
  cx.save(); cx.translate(G.H[0], G.H[1]); cx.scale(K, K); bladeDraw({ hand: [0, 0], al: G.al, bl: G.bl / K, ef: G.es });
  if (exp > 0 && G.bl > 8) { const ux = Math.cos(G.al), uy = Math.sin(G.al), on = Math.sin(now * 46) > 0, L = G.bl / K; line([[ux * 7, uy * 7], [ux * L, uy * L]], on ? 6.5 : 4, on ? 'rgba(240,30,40,0.8)' : 'rgba(120,10,20,0.55)'); } // exposed: the blade flickers red
  cx.restore();
}
// The painted katana: its guard where the drawn tsuba was, its guard-to-tip chord along the blade's angle and as long as the drawn blade, so the
// tip lands where it always did. es (+1 or -1, or between while the wrist rolls) turns the edge to the clockwise side of the chord. Its blade is
// cut off at the scabbard's mouth while he sheathes. KD: what was last drawn, for the checks.
const KLEN = Math.hypot(KAT.tip[0] - KAT.guard[0], KAT.tip[1] - KAT.guard[1]), KPHI = Math.atan2(KAT.tip[1] - KAT.guard[1], KAT.tip[0] - KAT.guard[0]);
KAT.phi = KPHI;
let KD = null;
// v0.29: D, the sword he wears (SWORDS), laid by its guard where the katana's is, at the katana's scale, so a longer sword is longer
const swordSc = (D) => (T.paint.blade - 6.5) / (D === KAT ? KLEN : T.smith.ref);
function katPainted(G, exp, bare, D = KAT, look = false) { // bare: no fists on it (v0.5: the katana struck from his grip); look: the level's looks on it (v0.34)
  const KAT = D, KPHI = D.phi, A = ART.im[D.file], sc = swordSc(D), u = [Math.cos(G.al), Math.sin(G.al)];
  const gd = [G.H[0] + u[0] * 6.5, G.H[1] + u[1] * 6.5], es = G.es || 1, sy = Math.sign(es) * Math.max(Math.abs(es), T.paint.katRoll) * T.paint.katW; // es: the edge's side, its size the wrist's roll
  const cut = G.P.M ? Math.max(0, G.bl) : Infinity, cp = Math.cos(KPHI), sp = Math.sin(KPHI);
  const kw = (p) => { const vx = p[0] - KAT.guard[0], vy = p[1] - KAT.guard[1], x = (vx * cp + vy * sp) * sc, y = (-vx * sp + vy * cp) * sc * sy; return [gd[0] + x * u[0] - y * u[1], gd[1] + x * u[1] + y * u[0]]; };
  const along = (p) => (p[0] - gd[0]) * u[0] + (p[1] - gd[1]) * u[1];
  const night = IV > 0.2, mid = KAT.mid.map(kw).filter((p) => along(p) <= cut);
  if (mid.length > 1) line(mid, 7, night ? 'rgba(255,70,80,0.26)' : 'rgba(255,255,255,0.18)'); // the halo the drawn blade had
  const put = (c, ox = 0, oy = 0, a0, a1) => {
    cx.save(); cx.translate(gd[0] + ox, gd[1] + oy); cx.rotate(G.al);
    if (cut < Infinity || a0 != null) { cx.beginPath(); cx.rect(a0 == null ? -60 : a0, -30, Math.min(cut, a1 == null ? 200 : a1) - (a0 == null ? -60 : a0), 60); cx.clip(); }
    cx.scale(1, sy); cx.rotate(-KPHI); cx.drawImage(c, (A.x0 - KAT.guard[0]) * sc, (A.y0 - KAT.guard[1]) * sc, c.width / DS, c.height / DS); cx.restore();
  };
  const d = sc * DS, r = T.paint.katRim, dark = pre(A, d, D.rim === 'pale' ? '#efdcc6' : '#0a0709');
  if (D.rim === 'pale') cx.globalAlpha = T.smith.rim; // v0.29: a dark sword's edge is pale, and fainter
  for (let i = 0; i < 8; i++) put(dark, Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r);
  cx.globalAlpha = 1;
  const ed = KAT.edge.map(kw).filter((p) => along(p) <= cut), L = look ? bladeLooks() : null;
  if (L && ed.length > 1) for (const [k, a] of [['blood', L.rb], ['light', L.rl], ['void', L.wv]]) if (a > 0) { cx.globalAlpha = a; for (const [w, col] of T.wild[k].edge) line(ed, w, col); cx.globalAlpha = 1; } // v0.34: the edge's own rim, under the blade
  put(pre(A, d));
  if (L && L.hand > 0) { cx.globalAlpha = L.hand * T.wild.blood.coat; put(pre(A, d, '#930a16'), 0, 0, 1.5); cx.globalAlpha = 1; } // v0.34: BLOOD's blade runs red (dull at FIRE)
  if (L && L.lit > 0) { cx.globalAlpha = L.lit; put(pre(A, d, '#fffaf0'), 0, 0, 0); cx.globalAlpha = 1; } // v0.34: VOID in a cut: the whole blade light, from the guard
  if (exp > 0 && G.bl > 8) { const on = Math.sin(now * 46) > 0; cx.globalAlpha = on ? 0.8 : 0.5; put(pre(A, d, on ? '#f01e28' : '#780a14'), 0, 0, 1.5); cx.globalAlpha = 1; } // exposed: the blade flickers red
  const bl = blood(), e = bl > 0.01 ? stepsAt([0, 0.45, 0.75, 1], bl) : 0;
  if (e > 0.01 && ed.length > 1) { line(ed, 1.6, `rgba(226,24,40,${0.95 * e})`); line(ed.slice(2, 8), 0.6, `rgba(255,170,160,${0.75 * e})`); } // v0.10: the edge wet red (v0.34: as the sketch draws it)
  if (L && ed.length > 1) {
    if (L.wf > 0) { cx.globalAlpha = L.wf; line(ed, T.wild.fire.glow[0], T.wild.fire.glow[1]); }
    if (L.rl > 0) { cx.globalAlpha = L.rl; line(ed, T.wild.light.top[0], T.wild.light.top[1]); }
    if (L.wv > 0) { cx.globalAlpha = L.wv; line(ed, T.wild.void.top[0], T.wild.void.top[1]); }
    if (L.lit > 0) { cx.globalAlpha = L.lit; line(ed, 1.6, '#ffffff'); }
    cx.globalAlpha = 1;
  }
  const g = (now * 0.8) % 2.2; if (g < 1 && ed.length > 1) { const q = ed[Math.round(g * (ed.length - 1))]; cx.fillStyle = '#fff'; cx.globalAlpha = 0.9 * Math.sin(Math.PI * g); star(q[0], q[1], 5.5 * K); cx.globalAlpha = 1; } // the glint
  if (!bare) { fist(G.H); if (!G.P.one) fist([G.H[0] - u[0] * 9, G.H[1] - u[1] * 9]); } // his fists close over the wrap
  if (L && L.hand > 0 && !bare) { cx.globalAlpha = L.hand; cx.fillStyle = 'rgba(150,12,24,0.95)'; disc(G.H[0], G.H[1], 3.6); cx.globalAlpha = 1; } // v0.34: BLOOD's sword hand
  KD = { painted: true, al: G.al, es: sy, gd, tip: kw(KAT.tip), cut, t: now, ed, file: D.file };
}
// v0.10: the red trail to the sword. Where the blade has been in the last T.balance.trail seconds, its outer half laid down in red behind it.
// v0.10.1: it belongs to the run (each run's clock starts at 0) and to one cut: laid only while he cuts or parries, as his white trail is, and a
// new cut or parry starts it afresh, so it never joins one cut to the next and never outlives its own.
const cutting = (R) => R.mode === 'swing' || R.mode === 'parry' || (R.mode === 'release' && R.rel < T.paint.release.trail);
function bladeTrailPush(R) {
  const B = R.btr, key = R.mode === 'parry' ? 'parry' : R.sid, L = B[B.length - 1];
  if (L && (L.t > now || L.key !== key || R.btrGap)) B.length = 0;
  R.btrGap = !cutting(R) || !KD || !KD.painted || KD.t !== now;
  if (!R.btrGap) { if (B.length && B[B.length - 1].t === now) B.pop(); B.push({ t: now, key, tip: KD.tip, mid: mix(KD.gd, KD.tip, 0.45) }); }
  while (B.length && now - B[0].t > T.balance.trail) B.shift();
}
function redTrail(R) {
  const BTR = R.btr, r = blood(); if (r < 0.01 || BTR.length < 2 || S.pk) return; const e = stepsAt([0, 0.5, 0.8, 1], r);
  for (let i = 1; i < BTR.length; i++) {
    const p = BTR[i - 1], q = BTR[i], k = clamp(1 - (now - q.t) / T.balance.trail, 0, 1); if (k <= 0 || Math.hypot(q.tip[0] - p.tip[0], q.tip[1] - p.tip[1]) < 0.3) continue;
    cx.fillStyle = `rgba(150,8,20,${0.5 * k * e})`; cx.beginPath(); cx.moveTo(p.mid[0], p.mid[1]); cx.lineTo(p.tip[0], p.tip[1]); cx.lineTo(q.tip[0], q.tip[1]); cx.lineTo(q.mid[0], q.mid[1]); cx.closePath(); cx.fill();
    line([p.tip, q.tip], 1 + 3 * k * e, `rgba(230,30,40,${0.85 * k * e})`);
  }
}
function fanDraw(G0, G) { // the swept sector between the last pose's blade and this one's
  let d = wrapA(G.al - G0.al); if (Math.abs(d) < 0.35 || Math.abs(d) > 3.1 || G.bl < 20) return;
  const pv = [G.H[0] + Math.cos(G.al) * 6.5, G.H[1] + Math.sin(G.al) * 6.5], r0 = G.bl * 0.55, r1 = G.bl, from = G0.al;
  cx.fillStyle = 'rgba(255,232,224,0.22)'; cx.beginPath(); cx.arc(pv[0], pv[1], r1, from, from + d, d < 0); cx.arc(pv[0], pv[1], r0, from + d, from, d > 0); cx.closePath(); cx.fill();
  cx.strokeStyle = 'rgba(255,248,244,0.8)'; cx.lineWidth = 1.1; cx.beginPath(); cx.arc(pv[0], pv[1], r1, from, from + d, d < 0); cx.stroke();
}
const smearOn = (R) => R.sm && now - R.sm.t < (R.sm.dur || T.paint.smear);
function drawRonStanding(R, o) { // the ronin where he stands, the level's looks behind and round him; a snap shows the last pose's ghost for a moment
  lookBehind(R);
  if (smearOn(R)) { const a0 = cx.globalAlpha; cx.globalAlpha = a0 * 0.45 * (R.sm.dur ? 1 - (now - R.sm.t) / R.sm.dur : 1); drawRonPaint(R.sm.G); cx.globalAlpha = a0; }
  drawRonPaint(R.g, { cloth: true, aura: o.aura ? 0.85 : 0, look: true }); lookFront(R);
}
function drawRonBlade(R, o) { redTrail(R); if (smearOn(R) && !R.sm.dur) fanDraw(R.sm.G, R.g); drawRonKatana(R.g, o.exp); lookTrack(R); bladeTrailPush(R); }
// v0.34 (prd-v0.34), the deep looks. His painted figure stays black at every level: nothing is laid on his body. A level is told by his edge,
// his blade and the air round him, each side the same two devices a level apart: BLOOD a red rim, a red dripping blade and sword hand, a slow
// mist; FIRE his outline burning black; LIGHT a pale edge, a bright blade edge, motes, a line of light where his blade's tip went; VOID a fine
// white line, the blade's white edge, a vertical line of light behind him, and in a cut the whole blade light with a beam carrying it on to the
// screen's edge. At the first level (SWORD, WIND) BLOOD's rim and LIGHT's edge are already faintly there. A deeper look takes over from the one
// before it. Everything but his blade is drawn behind him, and so behind every man. Each look eases in as his look does (S.lv), follows the
// number and not the powers (wild, POWER_OF), and is a look only: nothing here is read by judging.
const wild = (k) => { if (!T.wild.on || !S || S.lesson) return 0; const [way, d] = POWER_OF[k]; if (way === 'fire' && NT.id === 1) return 0; return clamp((way === 'fire' ? blood() : mercy()) - d + 1, 0, 1); }; // the brush night never wears blood or fire
const edgeOf = (way) => { if (!T.wild.on || !S || S.lesson || (way === 'fire' && NT.id === 1)) return 0; const x = way === 'fire' ? blood() : mercy(), f = T.wild.faint; return f * clamp(x, 0, 1) + (1 - f) * clamp(x - 1, 0, 1); };
function looksNow() { // each look's strength now
  const wb = wild('blood'), wf = wild('fire'), wl = wild('light'), wv = wild('void');
  return { wb, wf, wl, wv, rb: edgeOf('fire') * (1 - wf), rl: edgeOf('void') * (1 - wv), mist: wb * (1 - wf), hand: wb * (1 - 0.5 * wf), motes: wl * (1 - wv) };
}
const brushed = () => inkNight() && !swordOut(); // night 1 is fought with the brush: the blade's looks are the painted katana's only
function bladeLooks() { const L = looksNow(); L.lit = brushed() ? 0 : L.wv * beamLit(S.rn); return L; }
const WSPR = {};
function wSprite(kind) { // a soft dot: 'r,g,b,a' fading to nothing; spr: the flame's density dot; rim and core: a live flame particle's lit fringe and black
  // heart; ember: a black ember with a lit rim
  if (WSPR[kind]) return WSPR[kind];
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 32;
  const stops = kind === 'spr' ? [[0, '255,255,255,1'], [0.35, '255,255,255,0.62'], [0.7, '255,255,255,0.2'], [1, '255,255,255,0']] : null;
  if (kind === 'ember') { x.fillStyle = '#0a0409'; x.strokeStyle = '#ffd98a'; x.lineWidth = 3; x.beginPath(); x.arc(16, 16, 12.5, 0, 7); x.fill(); x.stroke(); }
  else if (kind === 'rim' || kind === 'core') { const L = T.wild.fire.lut; x.fillStyle = kind === 'core' ? L[3][2] : L[0][2]; x.beginPath(); x.arc(16, 16, 16, 0, 7); x.fill(); if (kind === 'rim') { x.fillStyle = L[1][2]; x.beginPath(); x.arc(16, 16, 14.5, 0, 7); x.fill(); x.fillStyle = L[2][2]; x.beginPath(); x.arc(16, 16, 13, 0, 7); x.fill(); } }
  else { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16), [r, gg, b, a] = kind.split(','); for (const [at, col] of stops || [[0, `${r},${gg},${b},${a}`], [1, `${r},${gg},${b},0`]]) g.addColorStop(at, `rgba(${col})`); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
  return (WSPR[kind] = c);
}
const wDot = (col, x, y, rx, ry = rx) => cx.drawImage(wSprite(col), x - rx, y - ry, rx * 2, ry * 2);
const wHat = (G) => (G.P.hat ? G.W(G.P.hat[0]) : [G.ax, G.ay - 130]);
// a look's ring: his outline grown by a few units and raised a little, in layers (the outermost first), made once per painting, look and screen
// size from twelve shifted copies of the tinted painting a layer, so a frame lays it with one blit; his forearms and fists are grown with it, in one layer
function ringDraw(G, layers, a) {
  if (a <= 0.004 || !layers.length) return;
  const P = G.P, A = ART.im[P.file], d = T.paint.ronin * DS, key = 'ring' + layers.join() + '@' + d.toFixed(4), a0 = cx.globalAlpha;
  if (!A[key]) {
    const pad = Math.ceil(Math.max(...layers.map((L) => (L[1] + Math.abs(L[2])) * DS))) + 2, b = pre(A, d), c = document.createElement('canvas'); c.width = b.width + 2 * pad; c.height = b.height + 2 * pad;
    const x = c.getContext('2d'); for (const L of layers) { const src = pre(A, d, L[0]), r = L[1] * DS; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; x.drawImage(src, pad + Math.cos(an) * r, pad + Math.sin(an) * r + L[2] * DS); } }
    A[key] = { c, pad };
  }
  cx.globalAlpha = a0 * Math.min(1, a);
  const { arms, fists } = armsOf(G);
  const L = layers[Math.min(1, layers.length - 1)]; // the arms carry one layer, the look's own colour
  cx.save(); cx.translate(0, L[2]); cx.beginPath(); for (const [p, q] of arms) { const m = bend(p, q, 3); cx.moveTo(p[0], p[1]); cx.lineTo(m[0], m[1]); cx.lineTo(q[0], q[1]); } cx.strokeStyle = L[0]; cx.lineWidth = 5.6 + 2 * L[1]; cx.lineCap = cx.lineJoin = 'round'; cx.stroke();
  cx.fillStyle = L[0]; cx.beginPath(); for (const q of fists) { cx.moveTo(q[0] + 3.6 + L[1], q[1]); cx.arc(q[0], q[1], 3.6 + L[1], 0, 7); } cx.fill(); cx.restore();
  const { c, pad } = A[key], h = Math.round(A.im.height / A.k * d), ex = Math.round((G.sy - 1) * h), k = (h + ex) / h;
  cx.save(); cx.translate(G.ax, G.ay); cx.scale(G.f / DS, 1 / DS); cx.drawImage(c, (A.x0 - P.fx) * d - pad, (A.y0 - P.by) * d * k - pad * k, c.width, c.height * k); cx.restore();
  cx.globalAlpha = a0;
}
function lookBehind(R) { // behind him: VOID's beams and line, LIGHT's cut lines and motes, BLOOD's mist and drips, FIRE's flame, then the rings
  const G = R.g; if (!G) return;
  beamTrack(R, G.P.M == null && !brushed()); fireSpread(G);
  const L = looksNow(); if (!(L.rb || L.rl || L.wb || L.wf || L.wl || L.wv) && !(R.vb && R.vb.length)) return;
  const a0 = cx.globalAlpha, V = T.wild.void, LI = T.wild.light, B = T.wild.blood;
  if (L.wv > 0 && R.vb) { for (const b of R.vb) beamDraw(b, L.wv); for (const [w, col] of V.line) { cx.globalAlpha = a0 * L.wv; line([[G.ax, VT - 30], [G.ax, GY]], w, col); } cx.globalAlpha = a0; }
  const lw = L.wl * (1 - L.wv);
  if (lw > 0 && R.lc) for (const c of R.lc) { const A = c.end == null ? 1 : (now - c.end < LI.cut[0] ? 1 : 1 - ease((now - c.end - LI.cut[0]) / LI.cut[1])); if (A <= 0 || c.pts.length < 2) continue; cx.globalAlpha = a0 * lw * A; line(c.pts, 4, 'rgba(120,100,60,0.3)'); line(c.pts, 1.8, '#fff3cf'); }
  if (L.motes > 0) { const hat = wHat(G); for (let i = 0; i < LI.motes; i++) { const per = LI.per + hsh(i) * 1.4, u = (now / per + hsh(i + 7)) % 1, x = hat[0] + (hsh(i + 2) - 0.5) * (i % 2 ? 90 : 40) + Math.sin(now * 0.8 + i) * 5, y = hat[1] + (i % 2 ? 24 : 4) - u * LI.rise;
    cx.globalAlpha = a0 * L.motes * Math.sin(Math.PI * u) * 0.95; wDot('255,240,200,0.5', x, y, 6); cx.fillStyle = '#fffaf0'; disc(x, y, 1.2 + hsh(i) * 0.8); } }
  if (L.mist > 0) for (let j = 0; j < 4; j++) { const u = (now * B.mistT + j / 4) % 1; cx.globalAlpha = a0 * L.mist * B.mist * Math.sin(Math.PI * u); wDot('170,10,26,0.8', G.ax + (u * 2 - 1) * B.mistX + (j - 1.5) * 12, GY - 5 - Math.sin(j * 2.3) * 3, B.mistR[0], B.mistR[1]); }
  if (L.hand > 0 && R.drip) dripsDraw(R, L.hand);
  cx.globalAlpha = a0;
  if (L.wf > 0) fireBehind(R, G, L.wf);
  ringDraw(G, T.wild.blood.ring, L.rb); ringDraw(G, LI.ring, L.rl); ringDraw(G, V.ring, L.wv);
}
function lookFront(R) { const wf = wild('fire'); if (wf > 0 && R.g) fireFront(R.g, wf); } // FIRE's lit fringe, over his edge
function lookTrack(R) { // after the blade is drawn: where its tip went (LIGHT's line), BLOOD's drips' starts, FIRE's live particles
  const k = KD; if (!k || !k.painted || k.t !== now || !k.ed || k.ed.length < 10 || brushed()) return;
  const C = T.wild.light.cut, on = cutting(R) && !S.pk;
  if (!R.lc) R.lc = [];
  for (const c of R.lc) if (c.end == null && (!on || c.sid !== R.sid)) c.end = now;
  if (on && wild('light') > 0) { let c = R.lc.find((q) => q.sid === R.sid && q.end == null); if (!c) R.lc.push(c = { sid: R.sid, pts: [], ts: [], end: null }); c.pts.push(k.tip); c.ts.push(now); while (c.ts.length > 2 && now - c.ts[0] > C[2]) { c.ts.shift(); c.pts.shift(); } }
  R.lc = R.lc.filter((c) => c.end == null || now - c.end < C[0] + C[1]);
  if (wild('blood') > 0) { const B = T.wild.blood; if (!R.drip) R.drip = []; for (let i = 0; i < B.drips; i++) { const per = B.per + hsh(i) * 0.5, n = Math.floor(now / per + hsh(i + 5)), d = R.drip[i]; if (!d || d.n !== n) R.drip[i] = { n, p: k.ed[3 + (i * 2 + n) % 7].slice() }; } }
  if (wild('fire') > 0) fireLive(R, k);
}
function dripsDraw(R, a) { // BLOOD: drops fall from where the blade's edge was as each began, and splash on the roof
  const B = T.wild.blood, a0 = cx.globalAlpha;
  R.drip.forEach((d, i) => { if (!d) return; const per = B.per + hsh(i) * 0.5, u = (now / per + hsh(i + 5)) % 1, tau = u * per, q = d.p, y = q[1] + 5 + B.fall * tau * tau;
    if (y < GY + 2) { cx.globalAlpha = a0 * a; cx.fillStyle = '#8f0c1a'; cx.beginPath(); cx.ellipse(q[0], y, 1.5, 2.2 + tau * 1.6, 0, 0, 7); cx.fill(); cx.fillStyle = 'rgba(255,170,160,0.7)'; disc(q[0] - 0.5, y - 0.6, 0.45); }
    else { const k = clamp((tau - Math.sqrt(Math.max(0, (GY - q[1]) / B.fall))) / 0.5, 0, 1); cx.globalAlpha = a0 * a * (1 - k) * 0.9; cx.fillStyle = '#8f0c1a'; cx.beginPath(); cx.ellipse(q[0], GY + 3, 2 + k * 6, 0.8 + k * 1.2, 0, 0, 7); cx.fill(); } });
  cx.globalAlpha = a0;
}
// VOID's beams: when he cuts, his blade (its guard and its angle, as the pose he cuts in holds it, mirrored as he is) is carried on past its tip
// to the screen's edge by a thin beam, following the blade through the cut with a few fading copies, then held where the cut left it and gone
// (beamA). At most `max` at once: a further cut takes the oldest out by a quick fade. The finger's line is not read here.
const beamA = (b) => { const B = T.wild.void.beam; let a = ease((now - b.t0) / B.in); if (b.end != null && now - b.end > B.hold) a *= 1 - ease((now - b.end - B.hold) / B.out); if (b.kill != null) a *= 1 - ease((now - b.kill) / B.kill); return Math.max(0, a); };
const beamLit = (R) => (R && R.vb ? R.vb.reduce((m, b) => Math.max(m, beamA(b)), 0) : 0); // the blade is light while a beam of his shows
function beamTrack(R, can) {
  const B = T.wild.void.beam, G = R.g, on = can && R.mode === 'swing' && !S.pk; if (!R.vb) R.vb = [];
  for (const b of R.vb) if (b.end == null && (!on || b.sid !== R.sid)) b.end = now;
  if (on && wild('void') > 0) {
    const u = [Math.cos(G.al), Math.sin(G.al)], gd = [G.H[0] + u[0] * 6.5, G.H[1] + u[1] * 6.5]; let b = R.vb.find((q) => q.sid === R.sid && q.end == null);
    if (!b) { R.vb.push(b = { sid: R.sid, t0: now, h: [], end: null, kill: null }); const live = R.vb.filter((q) => q.kill == null); if (live.length > B.max) live[0].kill = now; }
    if (!b.h.length || b.h[b.h.length - 1].t !== now) b.h.push({ t: now, gd, al: G.al });
    while (b.h.length > 2 && now - b.h[1].t > B.gap * (B.ghosts.length + 1)) b.h.shift();
  }
  R.vb = R.vb.filter((b) => b.end == null || beamA(b) > 0);
}
const BEAM = { c: null, key: '' };
function beamSprite() { // the beam as the sketch draws it, laid once along +x at the screen's own pixel size: a dark under-layer so it reads on the pale
  // moon, its light, cool edges, a bright core and its halo, all fading to nothing at its length
  const B = T.wild.void.beam, key = DS.toFixed(3); if (BEAM.key === key) return BEAM;
  const th = Math.tan(B.deg * Math.PI / 360), hw = B.w0 + th * B.len + 3, c = document.createElement('canvas'); c.width = Math.ceil((B.len + 4) * DS); c.height = Math.ceil(2 * hw * DS);
  const x = c.getContext('2d'); x.scale(DS, DS); x.translate(2, hw);
  const near = (s) => [0, B.w0 * s], far = (s) => [B.len, (B.w0 + th * B.len) * s], lg = (stops) => { const g = x.createLinearGradient(0, 0, B.len, 0); for (const [o, col] of stops) g.addColorStop(o, col); return g; };
  const quad = () => { x.beginPath(); [near(1), far(1), far(-1), near(-1)].forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.fill(); };
  const fade = (p, q, w, col, a) => { const g = x.createLinearGradient(p[0], p[1], q[0], q[1]); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = a; x.strokeStyle = g; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); };
  x.fillStyle = lg([[0, 'rgba(20,30,70,0.32)'], [1, 'rgba(20,30,70,0)']]); quad();
  x.fillStyle = lg([[0, 'rgba(255,248,232,0.9)'], [0.35, 'rgba(255,248,232,0.45)'], [1, 'rgba(255,248,232,0)']]); quad();
  for (const s of [1, -1]) fade(near(s), far(s), 1, '#b6cdec', 0.7);
  fade([0, 0], [B.len, 0], 1.7, '#ffffff', 1); fade([0, 0], [B.len, 0], 5, 'rgba(255,248,232,0.5)', 0.35);
  return Object.assign(BEAM, { c, key, hw });
}
function beamOne(apex, al, A, k = 1) { // a thin beam from the guard along the blade, at strength A; k: the share of its length drawn (a ghost's is short)
  const B = T.wild.void.beam, S_ = beamSprite(), a0 = cx.globalAlpha, th = Math.tan(B.deg * Math.PI / 360), c = S_.c; cx.save(); cx.translate(apex[0], apex[1]); cx.rotate(al); cx.globalAlpha = a0 * A;
  for (const [u0, u1] of [[0, 0.3], [0.3, 1]]) { if (u0 >= k) break; const x0 = u0 * B.len, x1 = Math.min(u1, k) * B.len + (u1 < 1 ? 0 : 2), h = Math.min(S_.hw, B.w0 + th * x1 + 3); // a piece at a time, each only as wide as the beam has grown
    cx.drawImage(c, Math.floor((x0 + 2) * DS), Math.floor((S_.hw - h) * DS), Math.ceil((x1 - x0) * DS), Math.ceil(2 * h * DS), x0, -h, x1 - x0, 2 * h); }
  cx.restore();
}
function beamDraw(b, wv) {
  const B = T.wild.void.beam, A = beamA(b) * wv, last = b.h[b.h.length - 1]; if (A <= 0 || !last) return;
  if (b.end == null) B.ghosts.forEach((ga, j) => { const tk = now - (j + 1) * B.gap; let h = null; for (const q of b.h) if (q.t <= tk) h = q; if (h && Math.abs(wrapA(h.al - last.al)) > 0.01) beamOne(h.gd, h.al, A * ga, B.ghostLen); });
  beamOne(last.gd, last.al, A);
}
// FIRE: his outline burns black. The flame is a loop baked once per pose, a frame at a time while FIRE is worn (fireBake), at one canvas
// pixel a stage unit, facing right and drawn mirrored as he faces: particles shed from the tops and sides of his outline rise, sway and
// stretch into wisps, are summed into a density and cut into colour steps (black inside, a lit fringe round it), with a ring on his outline
// eaten by gaps that climb it. What is shed at each step repeats with the loop, and the gaps climb one tile a loop, so the loop is exact. A
// frame lays one baked picture behind him and its fringe over his edge; in a cut a few live particles stream off his blade and sleeve, and
// black embers rise off his hat and sleeve.
const FLM = { pose: {}, gap: null, n: 0 };
const NZ = (() => { const n = 64, r = makeRng(7), t = new Float32Array(n * n).map(() => r()), g = (X, Y) => t[(((Y % n) + n) % n) * n + (((X % n) + n) % n)];
  const one = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(g(xi, yi), g(xi + 1, yi), u), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), u), v); };
  return (x, y, s) => 0.67 * one(x / s, y / s) + 0.33 * one(x * 2 / s + 17, y * 2 / s + 5); })(); // smooth value noise, features about s units
const fireCanvas = (w, h, read) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d', read ? { willReadFrequently: true } : undefined)]; };
function fireSil(F, x, col) { // his silhouette in the pose, at rest, onto x (whose transform is set): painting, forearms, fists
  const P = F.P, A = ART.im[P.file], sc = T.paint.ronin, keep = cx; cx = x;
  x.drawImage(A.im, (A.x0 - P.fx) * sc, (A.y0 - P.by) * sc, A.im.width / A.k * sc, A.im.height / A.k * sc);
  const { arms, fists } = armsOf(F.G); for (const [a, q, w] of arms) line([a, bend(a, q, 3), q], w + 0.6, '#000'); cx.fillStyle = '#000'; for (const q of fists) disc(q[0], q[1], 3.6);
  cx = keep; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, x.canvas.width, x.canvas.height); x.globalCompositeOperation = 'source-over';
}
function firePose(p) { // the pose's flame rectangle, its outline's tops and sides, its ring, and its particles
  if (FLM.pose[p]) return FLM.pose[p];
  const C = T.wild.fire, P = RP[p] || FP[p], A = ART.im[P.file], sc = T.paint.ronin, G = ronGeom(p, 1, 0, 0, 1), cl = C.cell;
  let x0 = (A.x0 - P.fx) * sc, y0 = (A.y0 - P.by) * sc, x1 = x0 + A.im.width / A.k * sc, y1 = y0 + A.im.height / A.k * sc;
  const { arms, fists } = armsOf(G); for (const q of [...arms.flatMap((a) => [a[0], a[1]]), ...fists]) { x0 = Math.min(x0, q[0] - 6); x1 = Math.max(x1, q[0] + 6); y0 = Math.min(y0, q[1] - 6); }
  x0 = Math.floor(x0 - C.box[0]); x1 = Math.ceil(x1 + C.box[0]); y0 = Math.floor(y0 - C.box[1]); y1 = Math.ceil(y1 + C.box[2]);
  const F = { p, P, G, x0, y0, w: x1 - x0, h: y1 - y0, fr: [], k: 0, pt: [] };
  const [m, mx] = fireCanvas(F.w / cl, F.h / cl, true); mx.setTransform(1 / cl, 0, 0, 1 / cl, -x0 / cl, -y0 / cl); fireSil(F, mx, '#000');
  const a = mx.getImageData(0, 0, m.width, m.height).data, body = (i, j) => i >= 0 && j >= 0 && i < m.width && j < m.height && a[(j * m.width + i) * 4 + 3] > 110; F.tops = []; F.sides = [];
  for (let j = 1; j < m.height - 1; j++) for (let i = 1; i < m.width - 1; i++) if (body(i, j)) { const X = x0 + (i + 0.5) * cl, Y = y0 + (j + 0.5) * cl; if (!body(i, j - 1)) F.tops.push(X, Y); else if (!body(i - 1, j) || !body(i + 1, j)) F.sides.push(X, Y); }
  const [rc, rx] = fireCanvas(F.w, F.h, true), [sc2, sx] = fireCanvas(F.w, F.h);
  for (const [col, r] of C.burn) { sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, sc2.width, sc2.height); sx.setTransform(1, 0, 0, 1, -x0, -y0); fireSil(F, sx, col); for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; rx.drawImage(sc2, Math.cos(an) * r, Math.sin(an) * r); } }
  F.rd = rx.getImageData(0, 0, rc.width, rc.height).data; // read once, laid into each frame as it is baked
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, sc2.width, sc2.height); sx.setTransform(1, 0, 0, 1, -x0, -y0); fireSil(F, sx, '#000'); // his outline shrunk by `inset`: the fringe stays off his body
  const [ic, ix] = fireCanvas(F.w, F.h, true); ix.drawImage(sc2, 0, 0); ix.globalCompositeOperation = 'destination-in'; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; ix.drawImage(sc2, Math.cos(an) * C.inset, Math.sin(an) * C.inset); }
  F.in = ix.getImageData(0, 0, ic.width, ic.height).data;
  return (FLM.pose[p] = F);
}
function fireStep(F, k, dt) { // one step of the pose's particles; what is shed depends only on k within the loop, so the loop repeats exactly
  const C = T.wild.fire, q = k % (C.n * 2), r = makeRng(C.seed + q * 7919), tm = q * dt, pt = F.pt;
  const add = (arr, o) => { if (!arr.length) return; const i = Math.floor(r() * arr.length / 2) * 2; pt.push(Object.assign({ x: arr[i] + (o.j ? (r() - 0.5) * 2 : 0), y: arr[i + 1] - (o.j ? 1 : 0), ag: 0 }, o.f())); };
  for (let i = 0; i < C.tops; i++) add(F.tops, { j: 1, f: () => ({ vx: (r() - 0.5) * 8 * C.curl, vy: -(24 + r() * 26) * C.up, lf: C.life * (0.8 + 0.5 * r()), r: (5.2 + r() * 3.4) * 1.05, a: 0.55 + 0.25 * r() }) });
  if (r() < C.side) add(F.sides, { j: 0, f: () => ({ vx: (r() - 0.5) * 14 * C.curl, vy: -(14 + r() * 16) * C.up, lf: C.life * 0.55 * (0.8 + 0.5 * r()), r: (4 + r() * 2) * 1.05, a: 0.4 }) });
  F.pt = pt.filter((p) => { p.ag += dt; if (p.ag >= p.lf) return false;
    const cxn = (NZ(p.x, p.y + tm * 18, 34) - 0.5) * 120 * C.curl, cyn = (NZ(p.x + 50, p.y + tm * 9, 28) - 0.5) * 36 * C.curl;
    p.vx += (cxn - p.vx) * Math.min(1, dt * 3.2); p.vy += cyn * dt * 2.2; p.x += p.vx * dt; p.y += p.vy * dt; return true; });
}
function fireDensity(x, pts, ox, oy, cl) { // each particle a soft dot (and its wisp behind it, stretching as it ages), summed
  const C = T.wild.fire, spr = wSprite('spr');
  for (const p of pts) { const u = p.ag / p.lf, r = (p.r * Math.pow(1 - u, 0.95) + 0.5) / cl, al = p.a * (1 - u * 0.5), vl = Math.hypot(p.vx, p.vy) || 1, st = r * (0.3 + C.str * u * u), tx = -p.vx / vl * st, ty = -p.vy / vl * st, X = (p.x - ox) / cl, Y = (p.y - oy) / cl;
    x.globalAlpha = al; x.drawImage(spr, X - r, Y - r, r * 2, r * 2); x.globalAlpha = al * 0.85; x.drawImage(spr, X + tx - r * 0.8, Y + ty - r * 0.8, r * 1.6, r * 1.6);
    if (st > r * 1.6) { x.globalAlpha = al * 0.7; x.drawImage(spr, X + tx * 0.5 - r * 0.85, Y + ty * 0.5 - r * 0.85, r * 1.7, r * 1.7); } }
  x.globalAlpha = 1;
}
function fireBake(F) { // the pose's next frame: two steps of its particles (after a warm-up the first time), their density cut into the colour steps
  const C = T.wild.fire, dt = 1 / (C.fps * 2), cl = C.cell;
  if (!F.k) for (; F.k < Math.round(C.warm / dt / (C.n * 2)) * C.n * 2; F.k++) fireStep(F, F.k, dt);
  fireStep(F, F.k++, dt); fireStep(F, F.k++, dt);
  if (!FLM.dc || FLM.dc.width < Math.ceil(F.w / cl) || FLM.dc.height < Math.ceil(F.h / cl)) { [FLM.dc, FLM.dx] = fireCanvas(F.w / cl + 8, F.h / cl + 8, true); [FLM.mc, FLM.mx] = fireCanvas(F.w + 16, F.h + 16, true); }
  const x = FLM.dx, gw = Math.ceil(F.w / cl), gh = Math.ceil(F.h / cl), mw = Math.ceil(F.w), mh = Math.ceil(F.h);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, FLM.dc.width, FLM.dc.height); x.globalCompositeOperation = 'lighter';
  fireDensity(x, F.pt, F.x0, F.y0, cl); x.globalCompositeOperation = 'source-over';
  const mx = FLM.mx; mx.clearRect(0, 0, FLM.mc.width, FLM.mc.height); mx.imageSmoothingEnabled = true; mx.drawImage(FLM.dc, 0, 0, gw, gh, 0, 0, mw, mh);
  const src = mx.getImageData(0, 0, mw, mh).data, [bc, bx] = fireCanvas(mw, mh), [fc, fx] = fireCanvas(mw, mh), bi = bx.createImageData(mw, mh), fi = fx.createImageData(mw, mh), bd = bi.data, fd = fi.data;
  if (!FLM.lut) { FLM.lut = new Uint8Array(1024); FLM.lutF = new Uint8Array(1024); for (const [lo, hi, col, fr] of C.lut) { const c = [1, 3, 5].map((o) => parseInt(col.slice(o, o + 2), 16)); for (let i = Math.round(lo * 255); i < Math.min(256, Math.round(hi * 255)); i++) { FLM.lut.set([...c, 255], i * 4); if (fr) FLM.lutF.set([...c, 255], i * 4); } } }
  const LB = FLM.lut, LF = FLM.lutF, [tw, th] = C.gap, ga = fireGap(), RD = F.rd, oy = Math.round(th * F.fr.length / C.n); // the ring, its gaps a frame further up
  for (let j = 0; j < mh; j++) { const bias = C.bias * clamp((-C.y0 - (F.y0 + j + 0.5)) / C.span, 0, 1.3), gr = ((j + oy) % th) * tw;
    for (let i = 0, o = j * mw * 4; i < mw; i++, o += 4) { const v = src[o + 3] / 255 - bias, k = (v <= 0 ? 0 : v >= 1 ? 255 : (v * 255) | 0) * 4;
      if (F.in[o + 3] < 128) { fd[o] = LF[k]; fd[o + 1] = LF[k + 1]; fd[o + 2] = LF[k + 2]; fd[o + 3] = LF[k + 3]; }
      const ra = RD[o + 3] * ga[gr + (i % tw)] / 65025; // the ring over the flame
      if (ra > 0) { const fa = LB[k + 3] / 255, oa = ra + fa * (1 - ra); for (let c = 0; c < 3; c++) bd[o + c] = (RD[o + c] * ra + LB[k + c] * fa * (1 - ra)) / oa; bd[o + 3] = oa * 255; }
      else { bd[o] = LB[k]; bd[o + 1] = LB[k + 1]; bd[o + 2] = LB[k + 2]; bd[o + 3] = LB[k + 3]; } } }
  bx.putImageData(bi, 0, 0); fx.putImageData(fi, 0, 0); F.fr.push([bc, fc]);
}
function fireGap() { // the gaps that eat the ring: soft blotches (an alpha a pixel), a tile that repeats up and down every gap[1] units, so they climb the ring
  // a tile a loop
  if (FLM.gap) return FLM.gap;
  const [tw, th, sz] = T.wild.fire.gap, cw = Math.round(tw / sz), ch = Math.round(th / sz), r = makeRng(11), t = new Float32Array(cw * ch).map(() => r()), g = (X, Y) => t[(((Y % ch) + ch) % ch) * cw + (((X % cw) + cw) % cw)], a = new Uint8Array(tw * th);
  for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { const X = i / sz, Y = j / sz, xi = Math.floor(X), yi = Math.floor(Y), u = X - xi, v = Y - yi, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    const n = lerp(lerp(g(xi, yi), g(xi + 1, yi), su), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), su), sv), k = clamp((n - 0.36) / 0.14, 0, 1); a[j * tw + i] = 255 * k * k * (3 - 2 * k); }
  return (FLM.gap = a);
}
const fireReady = (F) => F.fr.length >= T.wild.fire.n;
function fireWant(p) { // bake one frame a call: the pose he stands in first, then the cut poses, then the rest
  const want = [p, 'ready', 'across', 'down', 'up', 'windup', 'exposed', 'sheathe'].filter((q) => RP[q] || FP[q]);
  for (const q of want) { const F = firePose(q); if (!fireReady(F)) { fireBake(F); return; } }
}
function fireSpread(G) { // v0.34.1: from the first step to the red side (any night but the first) one frame in bakeEvery bakes, none in bullet time or with a stroke down, so FIRE's flame is ready when it arrives
  if (!T.wild.on || !S || S.lesson || NT.id === 1 || blood() <= 0 || !G || !(RP[G.p] || FP[G.p])) return;
  const C = T.wild.fire; // v0.40: a bake is about 5 ms, so at SWORD (blood() 1) one frame in bakeSlow bakes; from BLOOD on, FIRE a step away, one in bakeEvery
  if (S.pk || S.down || ++FLM.n % (blood() > C.near ? C.bakeEvery : C.bakeSlow)) return;
  fireWant(G.p);
}
function fireAt(G, F, a, front) { // the pose's baked frame now, where he stands, mirrored as he faces
  if (!fireReady(F) || a <= 0.004) return; const C = T.wild.fire, fr = F.fr[Math.floor(now * C.fps) % C.n][front ? 1 : 0], a0 = cx.globalAlpha;
  cx.save(); cx.translate(G.ax, G.ay); cx.scale(G.f, G.sy); cx.globalAlpha = a0 * a * (front ? C.fringe : 1); cx.imageSmoothingEnabled = true; cx.drawImage(fr, F.x0, F.y0, fr.width, fr.height); cx.restore();
}
function fireBehind(R, G, wf) {
  const C = T.wild.fire, p = G.p; if (!(RP[p] || FP[p])) return;
  if (R.fp !== p) { R.fpOld = R.fp; R.fpT = now; R.fp = p; }
  const F = firePose(p), k = R.fpOld && now - R.fpT < C.blend ? 1 - (now - R.fpT) / C.blend : 0;
  if (k > 0) fireAt(G, firePose(R.fpOld), wf * k, false);
  fireAt(G, F, wf, false);
  const a0 = cx.globalAlpha;
  if (R.fl && R.fl.length) { cx.globalAlpha = a0 * wf; for (const kind of ['rim', 'core']) for (const q of R.fl) { const u = q.ag / q.lf, r = q.r * Math.pow(1 - u, 0.7) * (kind === 'core' ? 0.72 : 1); cx.drawImage(wSprite(kind), q.x - r, q.y - r, r * 2, r * 2); } }
  const hat = wHat(G), sl = G.P.sF ? G.W(G.P.sF) : hat; // black embers rising off his hat and sleeve
  for (let i = 0; i < C.embers; i++) { const per = 1.5 + hsh(i) * 1.2, u = (now / per + hsh(i + 50)) % 1, n = Math.floor(now / per + hsh(i + 50)), s = i % 3 === 0 ? sl : [hat[0] + (hsh(i + n) - 0.5) * 60, hat[1] + 6 + hsh(i * 5 + n) * 30];
    const x = s[0] + Math.sin(now * 1.4 + i) * 7 * u + (hsh(i + 9) - 0.5) * 14 * u, y = s[1] - 14 - u * (45 + hsh(i + 20) * 45), r = (1 + hsh(i + 7) * 1.6) * (1 - 0.55 * u);
    cx.globalAlpha = a0 * wf * Math.min(1, u * 8) * (1 - u * u); const e = (r + 0.8) * 1.14; cx.drawImage(wSprite('ember'), x - e, y - e, e * 2, e * 2); }
  cx.globalAlpha = a0;
}
function fireFront(G, wf) { const p = G.p; if (FLM.pose[p]) fireAt(G, FLM.pose[p], wf, true); }
function fireLive(R, k) { // in a cut: particles shed off his blade's edge (more the faster it moves) and his sleeve, streaming back and up
  const C = T.wild.fire, dt = clamp(now - (R.flT == null ? now : R.flT), 0, 0.05); R.flT = now; if (!R.fl) R.fl = []; if (!R.flR) R.flR = makeRng(C.seed);
  const r = R.flR, G = R.g, prev = R.flE; R.flE = k.ed.map((q) => q.slice());
  R.fl = R.fl.filter((q) => { q.ag += dt; if (q.ag >= q.lf) return false; q.vx *= Math.pow(0.4, dt); q.vy -= 30 * dt; q.x += q.vx * dt; q.y += q.vy * dt; return true; });
  if (!cutting(R) || S.pk || !prev || dt <= 0 || !G || !G.P.sF) return;
  const sp = Math.hypot(k.tip[0] - prev[prev.length - 1][0], k.tip[1] - prev[prev.length - 1][1]) / dt, n = Math.min(C.live[1], 1 + Math.round(sp / 90)) * dt * 30, sl = G.W(G.P.sF);
  for (let i = 0; i < n + r() - 0.5 && R.fl.length < C.live[0]; i++) { const j = Math.floor(r() * Math.min(prev.length, k.ed.length)), u = r(), a = prev[j], b = k.ed[j];
    R.fl.push({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) - 1, vx: (b[0] - a[0]) / dt * 0.12 + (r() - 0.5) * 10, vy: (b[1] - a[1]) / dt * 0.12 - (16 + r() * 22) * C.up, ag: 0, lf: C.life * (0.6 + 0.4 * r()), r: 4 + r() * 2.5 }); }
  if (r() < 0.5 && R.fl.length < C.live[0]) { const u = r(); R.fl.push({ x: lerp(sl[0], G.H[0], u), y: lerp(sl[1], G.H[1], u) - 2, vx: (r() - 0.5) * 10, vy: -(18 + r() * 20) * C.up, ag: 0, lf: C.life * (0.5 + 0.4 * r()), r: 4 + r() * 2 }); }
}
// v0.37, FIRE: the fallen burn. A man felled once FIRE is reached sheds no blood: FIRE's own black flame with its lit fringe (the live flame's
// rim and core sprites) is shed from inside his pieces as they fall, a few black embers rising, and the pieces fade out under it (drawHalf)
function burnPts(b) { // seeds inside his painting as he is cut (stage units, the frame his pieces are cut in)
  const fig = figP(b);
  if (painted(b) || fig) { const P = fig ? fpz(b) : NP[npose(b)], m = MASK[P.file]; if (m && m.pts.length) return m.pts.map((q) => (fig ? fW(b, P, q) : nW(b, P, q))); }
  const s = bodySeg(b); return Array.from({ length: 12 }, (_, i) => mix([s[0], s[1]], [s[2], s[3]], i / 11));
}
function burnStep(c, dt) {
  const B = T.wild.fire.fall, up = T.wild.fire.up; c.burn += dt;
  c.fl = c.fl.filter((q) => { q.ag += dt; if (q.ag >= q.lf) return false; q.vx *= Math.pow(0.4, dt); q.vy -= B.rise * dt; q.x += q.vx * dt; q.y += q.vy * dt; return true; });
  if (c.burn >= B.emit || !c.pts.length) return;
  const hs = S.halves.filter((h) => h.cp === c && !h.down); if (!hs.length) return;
  c.acc = (c.acc || 0) + B.rate * dt;
  for (; c.acc >= 1; c.acc--) {
    const q = c.pts[Math.floor(Math.random() * c.pts.length)], h = hs.find((p) => inPiece(p, q)); if (!h) continue;
    const co = Math.cos(h.r), si = Math.sin(h.r), dx = q[0] - h.px, dy = q[1] - h.py, ember = Math.random() < B.ember;
    c.fl.push({ x: h.x + h.px + dx * co - dy * si, y: h.y + h.py + dx * si + dy * co, vx: h.vx * B.follow + (Math.random() - 0.5) * 2 * B.spread, vy: (h.cp.hold > 0 ? 0 : h.vy * B.follow) - (18 + Math.random() * 24) * up,
      ag: 0, lf: Math.min(B.life * (1 + 0.4 * Math.random()), B.gone - c.burn), r: ember ? 1.4 + Math.random() * 1.4 : B.r[0] + Math.random() * B.r[1], ember });
  }
}
function burnDraw() { // all the rims first, then the black hearts over them: one black flame with a lit fringe round it; then the embers
  if (!S.burns || !S.burns.length) return; const a0 = cx.globalAlpha;
  const k = T.wild.fire.fall.tall;
  for (const kind of ['rim', 'core']) { const sp = wSprite(kind); for (const c of S.burns) for (const q of c.fl) if (!q.ember) { const r = q.r * Math.pow(1 - q.ag / q.lf, 0.7) * (kind === 'core' ? 0.72 : 1); cx.drawImage(sp, q.x - r, q.y - r * (2 * k - 1), r * 2, r * 2 * k); } }
  const em = wSprite('ember'); for (const c of S.burns) for (const q of c.fl) if (q.ember) { const u = q.ag / q.lf, e = (q.r * (1 - 0.55 * u) + 0.8) * 1.14; cx.globalAlpha = a0 * Math.min(1, u * 8) * (1 - u * u); cx.drawImage(em, q.x - e, q.y - e, e * 2, e * 2); }
  cx.globalAlpha = a0;
}
// the replay's dash: the cut-across painting, its hands on the stroke, the blade along it
function dashGeom(x, y, ang) { const f = Math.cos(ang) >= 0 ? 1 : -1, H = ronGeom('across', f, 0, 0, 1).H; return ronGeom('across', f, x - H[0], y - H[1], 1, { al: ang }); }
// the painted ninja: his painting, the kunai in his fist, the ties of his head-wrap streaming from the knot, his eyes, and the glint of his swing
function drawTies(b, P) {
  const k = nW(b, P, P.knot), s = b.sc / K, moving = b.state === 'run' || b.state === 'leap' || b.rush || (b.state === 'adv' && b.speed > 0), col = '#b9c4d8';
  for (let j = 0; j < 2; j++) {
    const pts = [k]; let q = k;
    for (let i = 1; i <= 5; i++) {
      const a = Math.PI - 0.3 - 0.35 * j + 0.1 * i - (moving ? 0.25 : 0) + Math.sin(now * 11 + i * 0.8 + j * 1.7 + b.id) * 0.06 * i, w = b.f > 0 ? a : Math.PI - a;
      q = [q[0] + Math.cos(w) * 4.4 * s, q[1] + Math.sin(w) * 4.4 * s]; pts.push(q);
    }
    chainDraw(pts, { w0: 2.8 * s, w1: 1 * s, col });
  }
}
function drawNinja(b) {
  const P = NP[npose(b)], st = b.state, live = st === 'tell' || st === 'strike' || st === 'cr', tp = st === 'tell' ? clamp(b.st / b.wt, 0, 1) : (live ? 1 : 0), pu = 0.6 + 0.4 * Math.sin(now * 26);
  cx.save();
  if (st === 'climb') { const c = climbAt(b); cx.beginPath(); cx.rect(b.x - 130, GY - 300, 260, 300 + c.clipB - GY); cx.clip(); }
  gateClip(b); // v0.31
  drawTies(b, P);
  const pv = npiv(b, P), dl = demonOf(b); blit(P.file, pv[0], pv[1], P.cx, P.cy, nsc(b), b.f); demonWear(b, P, pv[0], pv[1], P.cx, P.cy, nsc(b), dl);
  const kn = nKunai(b), ks = (T.paint.kunai * b.sc / K) / (KUNAI.tip[0] - KUNAI.grip[0]);
  if (kn) { cx.save(); cx.translate(kn.g[0], kn.g[1]); cx.rotate(kn.a); blit(KUNAI.file, 0, 0, KUNAI.grip[0], KUNAI.grip[1], ks, 1); cx.restore(); }
  const hot = tp > 0.3 || st === 'strike' || st === 'cr', e = nW(b, P, P.eye), f = b.f;
  if (dl > 0) { demonHand(b, kn && kn.g, dl); demonEyes(b, dl, tp, hot); } else {
    if (hot) glow(e[0], e[1], 9, 0.5 * Math.max(tp, 0.5)); else if (IV > 0.05) glow(e[0], e[1], 10, 0.6 * IV);
    cx.fillStyle = '#ff3a3a'; const ew = hot || IV > 0.3 ? 1 : 0.75;
    cx.fillRect(f > 0 ? e[0] - 4.2 * ew : e[0], e[1] - 0.8, 4.2 * ew, 1.7); cx.fillRect(f > 0 ? e[0] - 8 * ew : e[0] + 5.6 * ew, e[1] - 0.6, 2.4 * ew, 1.3); // two slits
  }
  if (kn && tp > 0) { const t = [kn.s[2], kn.s[3]]; cx.fillStyle = '#fff'; cx.globalAlpha = 0.5 + 0.5 * pu; star(t[0], t[1], 3 + 6 * tp); cx.globalAlpha = 1; }
  if (kn && !b.dead && !S.pk && ((st === 'tell' && b.wt > 0 && b.st >= b.wt * leadOf(b)) || (st === 'strike' && !b.done))) { // the swing begins: his steel glints (the parry window)
    const q = mix([kn.s[0], kn.s[1]], [kn.s[2], kn.s[3]], 0.6), fl = 0.6 + 0.4 * Math.sin(now * 50); glow(q[0], q[1], 17, 0.8 * fl); cx.fillStyle = '#fff'; star(q[0], q[1], 8 * fl + 2);
  }
  cx.restore();
}
// =====================================================================================================================================
// v0.46 (prd-v0.46.md): the men seen through vengeance. As the night's number goes down the red road (S.lv, eased) each man comes to wear an
// oni mask, painted for his kind (Art Packs 62, 67): at SWORD his eyes go out and a trace of it shows at the brow; at BLOOD it is on; at FIRE
// whole, its eyes like coals. A larger faint shadow of him stands behind him (gone at FIRE), and the place melts into red haze behind them all.
// The shogun becomes a demon from BLOOD (palLord). Looks only: nothing here is read by judging, and at EARTH, on the mercy road, in the
// lesson and in the duel nothing of it is drawn. A mask as worn on one painting at one level is one small picture (demonPic), made once from
// the mask and the painting and kept, the last demon.keep of them; a frame only places them.
// =====================================================================================================================================
const ONI_KIND = { throw: 'ninja', slash: 'swordsman', spear: 'spearman', brute: 'brute', armor: 'armoured', heavy: 'heavy' };
const LORD_ONI = { seated: 'lord-oni-seated', point: 'lord-oni-point', raise: 'lord-oni-raise' };
const DEMON = { of: new WeakMap(), pics: new Map(), shade: {}, made: 0, sh: 0, hz: null, hzKey: '', wKey: '', wC: null, sc: [], todo: null, todoKey: '', tick: 0, DS: 0 };
const demonLv = () => { // 0 at EARTH (his number only leaning red too), 1 SWORD, 2 BLOOD, 3 FIRE, eased between
  if (!T.demon.on || !S || S.lesson || S.duel || inkNight()) return 0;
  const x = blood(), a = T.balance.lead; return x < 1 ? Math.max(0, (x - a) / (1 - a)) : Math.min(3, x);
};
const demonOf = (b) => { const k = ONI_KIND[b.kit]; return ART.oni[k] && ART.oni[k].ok ? demonLv() : 0; }; // his mask not loaded: he is the man he was
function demonLoad() { // never waited for (not in artSets): only a red night shows them
  const get = (F, files) => { let n = files.length; for (const f of files) { const im = new Image(), c = CROP[f] || [0, 0, 1]; im.onload = () => { ART.im[f] = { im, x0: c[0], y0: c[1], k: c[2] }; if (--n === 0) F.ok = true; }; im.onerror = () => { F.bad = true; }; im.src = `assets/${f}.webp`; } };
  for (const k of Object.values(ONI_KIND)) get(ART.oni[k] = { ok: false, bad: false }, ['a', 'b'].map((m) => `oni-${k}-${m}`));
  get(ART.oniLord, Object.values(LORD_ONI));
}
function demonDeal(waves, seed) { // which of his kind's two masks each man of the night wears: settled as the night is made, in pairs, so any three of a kind show both
  const n = {}, kinds = Object.keys(ONI_KIND);
  for (const w of waves) for (const it of w.items) if (it.kit) { const c = n[it.kit] = (n[it.kit] ?? -1) + 1, flip = hsh(seed % 997 + kinds.indexOf(it.kit) * 31 + (c >> 1) * 7) < 0.5; DEMON.of.set(it, (c & 1) ^ (flip ? 1 : 0)); }
}
const demonPose = (file) => file.replace(/walk[23]$/, 'walk'); // the other two walking paintings are the first above the belt
function demonScratch(i, w, h) { const c = DEMON.sc[i] || (DEMON.sc[i] = document.createElement('canvas')); if (c.width < w) c.width = w; if (c.height < h) c.height = h; return [c, fresh(c)]; }
function demonPic(kit, file0, m, lv) { // the mask m as worn on this painting at level lv: { c, x0, y0, d }, x0, y0 its corner in the painting's pixels, d device pixels per painting pixel
  const D = T.demon, file = demonPose(file0), key = `${file}|${m}|${lv}`;
  if (DEMON.DS !== DS) { DEMON.DS = DS; DEMON.pics.clear(); DEMON.shade = {}; }
  let p = DEMON.pics.get(key); if (p) { DEMON.pics.delete(key); DEMON.pics.set(key, p); return p; }
  const k = ONI_KIND[kit], A = ART.im[file], M = ART.im[`oni-${k}-${'ab'[m]}`].im, [side, ex, ey] = D.mask[k][m], [qx, qy, deg, big = 1] = D.seat[file];
  const s = side * D.size * big / 512, a = rad(deg), ca = Math.cos(a), sa = Math.sin(a), sc = kit === 'throw' ? T.paint.ninja : T.paint.five[kit] / FPOSE[kit].h, d = sc * (1 + T.fighters.vary) * DS;
  const X = [], Y = []; for (const [i, j] of [[0, 0], [512, 0], [0, 512], [512, 512]]) { const u = (i - ex) * s, v = (j - ey) * s; X.push(qx + u * ca - v * sa); Y.push(qy + u * sa + v * ca); }
  const x0 = Math.min(...X) - 4, y0 = Math.min(...Y) - 4, w = Math.ceil((Math.max(...X) + 4 - x0) * d), h = Math.ceil((Math.max(...Y) + 4 - y0) * d);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  const lay = (g, half) => { g.setTransform(d, 0, 0, d, -x0 * d, -y0 * d); g.translate(qx, qy); g.rotate(a); g.scale(s, s); g.drawImage(M, half * 256, 0, 256, 256, -ex, -ey, 512, 512); g.setTransform(1, 0, 0, 1, 0, 0); };
  if (lv === 1) x.globalAlpha = D.brow[3]; lay(x, 0); x.globalAlpha = 1; // SWORD's trace is fainter past his own head
  const [bc, bx] = demonScratch(0, w, h), [wc, wx] = demonScratch(1, w, h), e = D.inset * d; // worn, not stuck on: over his own body (shrunk by inset) the mask without its red edge
  bx.drawImage(A.im, (A.x0 - x0) * d, (A.y0 - y0) * d, A.im.width / A.k * d, A.im.height / A.k * d);
  lay(wx, 1); wx.globalCompositeOperation = 'destination-in'; for (const [i, j] of [[-e, 0], [e, 0], [0, -e], [0, e]]) wx.drawImage(bc, i, j);
  x.drawImage(wc, 0, 0, w, h, 0, 0, w, h);
  const at = [(qx - x0) * d, (qy - y0) * d], R = side * D.size * big * d, dim = (g0, g1, stops, op) => { const g = x.createLinearGradient(at[0] - sa * g0 * R, at[1] + ca * g0 * R, at[0] - sa * g1 * R, at[1] + ca * g1 * R); for (const [o, col] of stops) g.addColorStop(o, col); x.globalCompositeOperation = op; x.fillStyle = g; x.fillRect(0, 0, w, h); };
  if (lv === 1) { // a trace, at the brow
    const [r, up, al] = D.brow, q = [at[0] + sa * up * R, at[1] - ca * up * R], g = x.createRadialGradient(q[0], q[1], 0, q[0], q[1], r * R); g.addColorStop(0, `rgba(0,0,0,${al})`); g.addColorStop(0.5, `rgba(0,0,0,${al * 0.8})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, w, h);
  } else if (lv === 2) dim(0.02, 0.2, [[0, 'rgba(8,3,6,0)'], [1, `rgba(8,3,6,${D.jaw})`]], 'source-atop'); // the jaw and the tusks still in the dark
  const F = kit === 'throw' ? Object.values(NP).find((q) => q.file === file) : FPOSE[kit].p[file.split('-')[1]], [hr, hw, hl] = D.hold, u = rad(F.ka); // his fist and his weapon stay in front of it
  x.globalCompositeOperation = 'destination-out'; x.setTransform(d, 0, 0, d, -x0 * d, -y0 * d); x.beginPath(); x.arc(F.kn[0], F.kn[1], hr, 0, 7); x.fill(); x.lineWidth = 2 * hw; x.beginPath(); x.moveTo(F.kn[0], F.kn[1]); x.lineTo(F.kn[0] + Math.cos(u) * hl, F.kn[1] + Math.sin(u) * hl); x.stroke();
  p = { c, x0, y0, d }; DEMON.pics.set(key, p); DEMON.made++;
  if (DEMON.pics.size > D.keep) DEMON.pics.delete(DEMON.pics.keys().next().value);
  return p;
}
function demonWear(b, P, x, y, ax, ay, sc, lv) { // his mask over his painting, whose point (ax, ay) is at (x, y); between two levels the deeper comes in over the other
  if (lv <= 0) return;
  const i = Math.floor(lv), u = lv - i, a0 = cx.globalAlpha, m = b.oni ?? b.id % 2;
  cx.save(); cx.translate(x, y); cx.scale(b.f * sc, sc);
  for (const [l, a] of [[i, 1], [i + 1, u]]) if (l > 0 && a > 0.004) { const p = demonPic(b.kit, P.file, m, l); cx.globalAlpha = a0 * a; cx.drawImage(p.c, p.x0 - ax, p.y0 - ay, p.c.width / p.d, p.c.height / p.d); }
  cx.restore();
}
const demonOn = (b, lv) => { if (painted(b)) { const P = NP[npose(b)], v = npiv(b, P); demonWear(b, P, v[0], v[1], P.cx, P.cy, nsc(b), lv); } else { const P = fpz(b); demonWear(b, P, b.x, b.y + fdy(b), P.ox, P.by, fsc(b), lv); } };
const demonLit = (b, lv, a) => { const bob = figP(b) ? wBob(b) : 0; cx.globalAlpha = a * T.demon.dark; if (bob) cx.translate(0, -bob); demonOn(b, lv); if (bob) cx.translate(0, bob); cx.globalAlpha = a; }; // in the pass's dark his mask still shows
const demonEyeAt = (b) => { if (painted(b)) { const P = NP[npose(b)]; return nW(b, P, T.demon.seat[P.file]); } const P = fpz(b); return fW(b, P, T.demon.seat[demonPose(P.file)]); };
// his eyes: at SWORD out, but for his wind-up, when they light as they always have; from BLOOD lit red in the mask's eye, at FIRE coals. The
// wind-up's own signal, now they are always lit: they swell and go white. Out when he is dead
function demonEyes(b, lv, tp, hot, a = 1) {
  if (b.dead) return;
  const Q = T.demon.eye, e = demonEyeAt(b), k = b.sc / K * (b.kit === 'throw' ? Q.ninja : 1), a0 = cx.globalAlpha, bl = clamp(lv - 1, 0, 1), fr = clamp(lv - 2, 0, 1), sl = clamp(1 - lv, 0, 1);
  const s = b.kit === 'throw' ? 1 : b.sc / (K * T.fighters[b.kit].size), w = hot ? Math.max(tp, 0.5) : 0, t = rad((T.demon.seat[demonPose((painted(b) ? NP[npose(b)] : fpz(b)).file)][2] + Q.tilt)) * b.f;
  const lit = Math.max(sl, w, bl); if (lit <= 0.01) return;
  if (hot) glow(e[0], e[1], Q.glow[1], 0.5 * w * a); else if (IV > 0.05) glow(e[0], e[1], Q.glow[1], 0.6 * IV * a);
  if (bl > 0) { cx.globalAlpha = a0 * a * bl; wDot(fr > 0.5 ? Q.halo[1] : Q.halo[0], e[0], e[1], Q.glow[0] * (1 + 0.5 * w)); }
  const r = Q.r * (b.kit === 'throw' ? Q.ninja : 1) * s * (1 + Q.swell * w * bl);
  cx.globalAlpha = a0 * a * lit; cx.fillStyle = lc(hexLerp(Q.col[0], Q.col[1], fr), '#ffffff', 0.85 * w * bl); cx.beginPath(); cx.ellipse(e[0], e[1], r, r * lerp(0.42, 0.62, w * bl), t, 0, 7); cx.fill();
  if (fr > 0 && w < 0.5) { cx.globalAlpha = a0 * a * fr; cx.fillStyle = Q.core; cx.beginPath(); cx.ellipse(e[0], e[1], r * 0.5, r * 0.22, t, 0, 7); cx.fill(); }
  cx.globalAlpha = a0;
}
function demonHand(b, h, lv, a = 1) { // from BLOOD, the fist that holds his weapon keeps a mark of its own: a small still ring of bone (the glints are white four-pointed stars)
  const Q = T.demon.hand, k = clamp(lv - 1, 0, 1) * (1 - IV) * a; if (k <= 0.01 || !h || b.dead) return;
  const r = b.kit === 'throw' ? Q.r[0] : Q.r[1], a0 = cx.globalAlpha; cx.globalAlpha = a0 * k; cx.beginPath(); cx.arc(h[0], h[1], r, 0, 7); cx.strokeStyle = 'rgba(10,4,6,0.9)'; cx.lineWidth = Q.w * 2.2; cx.stroke(); cx.strokeStyle = Q.col; cx.lineWidth = Q.w; cx.stroke(); cx.globalAlpha = a0;
}
function demonShade(file, by) { // a painting as a soft flat shape without its feet, very small: laid large it is soft
  let c = DEMON.shade[file]; if (c) return c;
  const Q = T.demon.shadow, A = ART.im[file], w = Math.ceil(A.im.width / A.k * Q.px) + 4, h = Math.ceil(A.im.height / A.k * Q.px) + 4; c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(A.im, 2, 2, w - 4, h - 4); x.globalCompositeOperation = 'source-in'; x.fillStyle = Q.col; x.fillRect(0, 0, w, h);
  const y1 = (by - A.y0) * Q.px + 2, g = x.createLinearGradient(0, y1 * Q.feet[0], 0, y1 * Q.feet[1]); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, 0, w, h);
  DEMON.sh++; return (DEMON.shade[file] = c);
}
function demonShadows(f = 1) { // each man's larger shadow, all of them laid before any man: strongest at SWORD, gone at FIRE; only of a man standing whole on the ground
  const lv = demonLv(); DEMON.shades = 0; if (lv <= 0 || lv >= 3) return;
  if (DEMON.DS !== DS) { DEMON.DS = DS; DEMON.pics.clear(); DEMON.shade = {}; }
  const Q = T.demon.shadow, al = (lv < 1 ? Q.a[0] * lv : stepsAt([0, ...Q.a, 0], lv)) * (1 - IV) * f; if (al <= 0.005) return;
  cx.save();
  for (const b of S.fighters) {
    const nin = painted(b), ok = (nin || figP(b)) && !b.dead && !b.disarmed && b.y >= GY - 1 && !hid(b) && demonOf(b) > 0 && b.state !== 'climb' && b.state !== 'door' && b.state !== 'leap';
    if (!ok) { b.oniT = null; continue; } if (b.oniT == null) b.oniT = now;
    const P = nin ? NP[npose(b)] : fpz(b), A = ART.im[P.file], sc = (nin ? nsc(b) : fsc(b)) * Q.size, c = demonShade(P.file, P.by), away = Math.sign(b.x - RX) || 1;
    cx.globalAlpha = al * clamp((now - b.oniT) / Q.in, 0, 1);
    cx.save(); cx.translate(b.x + away * Q.off, GY); cx.scale(b.f * sc, sc); cx.drawImage(c, A.x0 - (nin ? P.cx : P.ox) - 2 / Q.px, A.y0 - P.by - 2 / Q.px, c.width / Q.px, c.height / Q.px); cx.restore(); DEMON.shades++;
  }
  cx.restore();
}
const demonHazeK = (f = 1) => { const lv = demonLv(); if (lv <= 0) return 0; const P = placeOn(); return stepsAt([0, ...T.demon.haze.a], lv) * ((P && T.demon.haze.at[P.key]) ?? 1) * (1 - IV) * f; }; // how thick it is now
function demonHaze(E, v, h, to = cx) { // the place melts into red heat: its own picture very small, under the red and the smoke, laid large over it, down to the ground's line. Before the lanterns, the shogun and every man
  if (h <= 0.005 || !worldCache.night) return;
  const Q = T.demon.haze, W_ = E.canvas.width, gy = Math.round((v.oy + (GY - 2) * v.s) * E.dpr), w = Math.ceil(E.w / Q.px), hh = Math.ceil(gy / E.dpr / Q.px), key = `${worldCache.key}|${WORK.re}|${W_}|${gy}`;
  if (DEMON.hzKey !== key) { // again only when the place's picture is (the moon reddening, a lantern out)
    DEMON.hzKey = key; const c = DEMON.hz || (DEMON.hz = document.createElement('canvas')); if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; }
    const x = fresh(c), keep = cx; x.imageSmoothingQuality = 'high'; x.drawImage(worldCache.night, 0, 0, W_, gy, 0, 0, w, hh);
    const g = x.createLinearGradient(0, 0, 0, hh); for (const [o, col] of Q.col) g.addColorStop(o, col); x.fillStyle = g; x.fillRect(0, 0, w, hh);
    cx = x; x.globalAlpha = Q.smoke; for (let i = 0; i < Q.n; i++) wDot(i % 3 ? '30,3,6,0.6' : '255,96,44,0.4', hsh(i) * w, (0.35 + 0.6 * hsh(i + 5)) * hh, w * (0.1 + 0.14 * hsh(i + 1)), hh * (0.06 + 0.1 * hsh(i + 2))); cx = keep; // soft dark and red drifts
  }
  to.save(); to.setTransform(1, 0, 0, 1, 0, 0); to.globalAlpha = h; to.imageSmoothingQuality = 'high'; to.drawImage(DEMON.hz, 0, 0, w, hh, 0, 0, W_, gy); to.restore();
}
function demonWorld(E, v, night) { // the place with the haze already on it, once a level has settled: one picture, so the haze costs a frame nothing. null: draw them apart
  const lv = demonLv(), h = demonHazeK(); if (h <= 0.005 || lv % 1 || IV > 0) return null;
  const key = `${worldCache.key}|${WORK.re}|${h.toFixed(4)}|${v.oy}|${v.s}`, c = canvasFor('world-haze', E);
  if (DEMON.wKey !== key || DEMON.wC !== c) { DEMON.wKey = key; DEMON.wC = c; const x = fresh(c); x.drawImage(night, 0, 0); demonHaze(E, v, h, x); }
  return c;
}
function demonAhead() { // the masks the night's men will wear, made ahead of need: one every demon.every-th drawn frame while the number is on the red side, none in bullet time or under a stroke
  if (!T.demon.on || S.lesson || S.duel || inkNight() || S.over || S.pk || S.down || S.bal >= 0 || ++DEMON.tick % T.demon.every) return;
  const top = Math.min(3, Math.floor(blood()) + 1), key = `${NT.id}|${DS}|${top}`;
  if (DEMON.todoKey !== key) {
    DEMON.todoKey = key; DEMON.todo = []; const kits = [...new Set(S.waves.flatMap((w) => w.items.map((it) => it.kit)).filter(Boolean))];
    for (const l of top > 1 ? [top - 1, top] : [top]) for (const k of kits) for (const f of k === 'throw' ? Object.values(NP).map((p) => p.file) : ['walk', 'guard', 'tell', 'strike', 'reel'].map((p) => `${ONI_KIND[k]}-${p}`)) for (const m of [0, 1]) DEMON.todo.push([k, f, m, l]);
  }
  while (DEMON.todo.length) { const [k, f, m, l] = DEMON.todo.shift(); if (ART.oni[ONI_KIND[k]].ok && ART.im[f] && !(DEMON.DS === DS && DEMON.pics.has(`${f}|${m}|${l}`))) { demonPic(k, f, m, l); return; } }
}
// ---------- v0.8: a painted man of the other five, whole: his weapon behind his fist (or over him where the pose holds it in front), his
// painting, the armoured samurai's red sash and cracks, his eye, and the lights that tell: the blade lit through his wind-up, the glint of the
// swing, the sweep of the blow. Everything of him is drawn here and nowhere else.
function pieceAt(Wp, tint) {
  const D = Wp.Wd, gx = D.grip[0], gy = D.grip[1], ws = Wp.ws;
  cx.save(); cx.translate(Wp.g[0], Wp.g[1]); cx.scale(Wp.f, 1); cx.rotate(Wp.a); blit(Wp.file, 0, 0, gx, gy, ws, 1, 1, tint);
  const rf = Wp.P && Wp.P.rf; // v0.32.1: both fists on the sword: the painted grip, carried back past his rear fist, a copy at a time (the farthest keeps the butt's cap)
  if (rf) {
    const R = fW(Wp.e, Wp.P, rf), have = gx - D.butt, need = (Math.hypot(R[0] - Wp.g[0], R[1] - Wp.g[1]) + rf[2] * 0.6 * fsc(Wp.e)) / ws, E = need - have;
    if (E > 0) { const n = Math.ceil(E / (have - T.paint.cap)); for (let j = 1; j <= n; j++) { const sh = E * j / n; cx.save(); cx.beginPath(); cx.rect((D.butt - gx - sh) * ws, -gy * ws, have * ws, 2 * gy * ws); cx.clip(); blit(Wp.file, -sh * ws, 0, gx, gy, ws, 1, 1, tint); cx.restore(); } }
  }
  cx.restore();
}
const steelPts = (Wp) => Wp.Wd.steel.map((q) => Wp.W(q));
function drawFig(b) {
  const pn = fpn(b), P = FPOSE[b.kit].p[pn], s = fsc(b), st = b.state, live = st === 'tell' || st === 'strike', tp = st === 'tell' ? clamp(b.st / b.wt, 0, 1) : (live ? 1 : 0), pu = 0.6 + 0.4 * Math.sin(now * 26);
  cx.save();
  if (st === 'climb') { const c = climbAt(b); cx.beginPath(); cx.rect(b.x - 160, GY - 360, 320, 360 + c.clipB - GY); cx.clip(); }
  gateClip(b); // v0.31
  const bob = wBob(b); if (bob) cx.translate(0, -bob); // v0.39: the passing step drawn a little higher
  const Wp = fWeapon(b, pn);
  if (st === 'strike' && Wp && b.st < T.paint.trail) { // the blow's sweep: from the wind-up's blade to the blow's, fading
    const W0 = fWeapon(b, 'tell'), a0 = steelPts(W0), a1 = steelPts(Wp), k = 1 - b.st / T.paint.trail;
    cx.fillStyle = `rgba(255,236,228,${0.28 * k})`; poly([W0.g, a0[a0.length - 1], a1[a1.length - 1], Wp.g]);
    line([a0[a0.length - 1], mix(a0[a0.length - 1], a1[a1.length - 1], 0.5), a1[a1.length - 1]], 1 + 2.5 * k, `rgba(255,255,255,${0.8 * k})`);
  }
  if (Wp && !P.front) pieceAt(Wp);
  blit(P.file, b.x, b.y + fdy(b), P.ox, P.by, s, b.f);
  const dl = demonOf(b); demonWear(b, P, b.x, b.y + fdy(b), P.ox, P.by, s, dl);
  if (Wp && P.front) pieceAt(Wp);
  if (P.sash) { // the sash between his chest plate and his skirt (the armoured samurai's red, the heavy's orange): where a cut goes through
    const a = fW(b, P, P.sash[0]), c = fW(b, P, P.sash[1]), hv = b.kit === 'heavy'; line([a, c], 2 * T.paint.sashW * s, hv ? '#d9731f' : '#c41d26'); line([[a[0], a[1] - 7 * s], [c[0], c[1] - 7 * s]], 4 * s, hv ? 'rgba(255,180,110,0.55)' : 'rgba(255,120,110,0.55)');
  }
  if (P.pl && b.cracked && b.pl) for (const id in b.pl) { // a plate has fallen: the rest crack, and stop nothing now
    const c = P.pl[id]; if (!c) continue; const m = fW(b, P, [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2]), r = c[4] * s * 0.8, j = id.length;
    line([[m[0] - r * 0.7, m[1] - r * 0.6], [m[0] - r * 0.1, m[1] - r * 0.15], [m[0] - r * 0.35, m[1] + r * 0.25], [m[0] + r * 0.3, m[1] + r * 0.7]], 1, 'rgba(255,246,236,0.85)');
    line([[m[0] - r * 0.1, m[1] - r * 0.15], [m[0] + r * (0.4 + 0.05 * j), m[1] - r * 0.3]], 0.8, 'rgba(255,246,236,0.7)');
  }
  const hot = tp > 0.3 || st === 'strike', e = fW(b, P, P.eye);
  if (dl > 0) { demonHand(b, Wp && Wp.g, dl); demonEyes(b, dl, tp, hot); } else {
    if (hot) glow(e[0], e[1], 9, 0.5 * Math.max(tp, 0.5)); else if (IV > 0.05) glow(e[0], e[1], 10, 0.6 * IV);
    cx.fillStyle = '#ff3a3a'; const ew = hot || IV > 0.3 ? 1 : 0.75; cx.fillRect(b.f > 0 ? e[0] - 4.6 * ew : e[0], e[1] - 0.9, 4.6 * ew, 1.8); // one lit slit
  }
  if (Wp && !b.dead) {
    const sp = steelPts(Wp), tip = sp[sp.length - 1];
    if (st === 'tell' && tp > 0) { line(sp, 3 + 10 * tp, `rgba(255,255,255,${0.26 * tp * pu})`); cx.fillStyle = '#fff'; cx.globalAlpha = 0.4 + 0.6 * tp; star(tip[0], tip[1], 2 + 5 * tp * pu); cx.globalAlpha = 1; if (b.kit === 'brute' || b.kit === 'spear') glow(tip[0], tip[1], 8 + 15 * tp, tp * (0.7 + 0.3 * pu)); }
    if (!S.pk && ((st === 'tell' && b.wt > 0 && b.st >= b.wt * leadOf(b)) || (st === 'strike' && !b.done))) { // the swing begins: his steel glints (the parry window)
      const q = sp[Math.round((sp.length - 1) * 0.6)], fl = 0.6 + 0.4 * Math.sin(now * 50); glow(q[0], q[1], 17, 0.8 * fl); cx.fillStyle = '#fff'; star(q[0], q[1], 8 * fl + 2);
    }
  }
  cx.restore();
}
const midY = (e) => { if (figP(e)) { const P = fpz(e); return fW(e, P, mix(P.eye, P.hip, 0.5))[1]; } if (!painted(e)) return e.y - 34 * e.sc; const P = NP[npose(e)]; return nW(e, P, [P.cx, P.cy])[1] - 8 * e.sc / K; }; // where his rings centre
const flav = () => { const bp = S && !S.pk && !S.lesson; return { r: bp ? stepsAt([0, 0.45, 0.75, 1], blood()) : 0, m: bp ? stepsAt([0, 0.45, 0.75, 1], mercy()) : 0 }; }; // v0.10: how far the juice takes each side's flavour
function drawBladeTrail() {
  const Tr = S.rn.tr; if (Tr.length < 2) return; const F = flav(), ink = inkNight(); const life = 0.2;
  for (let i = 1; i < Tr.length; i++) {
    const p = Tr[i - 1], q = Tr[i], k = clamp(1 - (now - q.t) / life, 0, 1); if (k <= 0) continue;
    if (ink) { cx.fillStyle = `rgba(10,7,9,${0.5 * k})`; cx.beginPath(); cx.moveTo(p.mx, p.my); cx.lineTo(p.tx, p.ty); cx.lineTo(q.tx, q.ty); cx.lineTo(q.mx, q.my); cx.closePath(); cx.fill(); line([[p.tx, p.ty], [q.tx, q.ty]], 1 + 2.6 * k, INK_HI + `${0.5 * k})`); continue; } // v0.12: the brush sweeps ink
    if (F.m < 1) { cx.fillStyle = `rgba(${255 - 90 * F.r | 0},${48 - 36 * F.r | 0},${60 - 36 * F.r | 0},${(0.55 + 0.3 * F.r) * k * (1 - F.m)})`; cx.beginPath(); cx.moveTo(p.mx, p.my); cx.lineTo(p.tx, p.ty); cx.lineTo(q.tx, q.ty); cx.lineTo(q.mx, q.my); cx.closePath(); cx.fill(); }
    line([[p.tx, p.ty], [q.tx, q.ty]], 1 + 3.2 * k * (1 - 0.3 * F.m), `rgba(255,255,255,${k})`); // in mercy only this: a single pale line
  }
}
function dashOpts(a, extra) { const f = Math.cos(a) >= 0 ? 1 : -1; return Object.assign({ face: f, al: Math.atan2(Math.sin(a), f * Math.cos(a)), hand: [24, -50], bl: 78, stance: 6, crouch: 7, knee: 1.3, fwd: 7, lean: 0.16 * f, aura: 0, eyes: true }, extra); }

// the fighters: each kind has its own outline (hood and tail, spiked hair, straw hat, horns, helmet, mask, bulk)
function fighterShapes(b, P) {
  const k = b.kit, wide = k === 'slash' || k === 'spear' || k === 'armor' || k === 'heavy', brute = k === 'brute';
  const lw = wide || brute ? (k === 'heavy' ? 11 : 9) : 5.4, aw = brute || k === 'heavy' ? 8 : (wide ? 5.4 : 4.6), wig = Math.sin(now * 9 + b.id);
  cx.fillStyle = GC;
  ln(P.legs.r, lw); ln(P.legs.f, lw); ln([P.rsh, P.elr, P.rh], aw);
  cx.save(); cx.translate(P.hip[0], P.hip[1]); cx.rotate(P.lean);
  if (k === 'throw') { poly([[-6, 3], [6, 3], [7, -22], [-7, -22]]); disc(0, -32, 8); ln([[-1, -38], [-3, -45]], 3); disc(-3, -47, 4.2); ln([[-5, -47], [-15, -45 + wig * 2], [-22, -40 + wig * 3]], 2.6); }
  else if (k === 'slash') {
    poly([[-9, -23], [9, -23], [10, 0], [15, 13], [-15, 13], [-10, 0]]); poly([[-14, -24], [14, -24], [11, -19], [-11, -19]]); disc(0, -32, 8);
    poly([[-3, -38], [-9, -52], [0, -41]]); poly([[-6, -37], [-23, -47], [-8, -32]]); poly([[-7, -34], [-27, -33], [-8, -28]]); poly([[1, -39], [-1, -56], [6, -40]]); ln([[8, -3], [-26, -12]], 3.4);
  }
  else if (k === 'spear') {
    poly([[-9, -23], [9, -23], [10, 0], [14, 12], [-14, 12], [-10, 0]]); poly([[-13, -24], [13, -24], [11, -18], [-11, -18]]); disc(0, -32, 8);
    cx.beginPath(); cx.ellipse(0, -37, 15, 12, 0, Math.PI, 0); cx.fill(); cx.fillRect(-18, -37.5, 36, 2.6); disc(0, -49.5, 2.6);
  }
  else if (brute) {
    poly([[-12, 3], [12, 3], [16, -25], [-16, -25]]); disc(2, -34, 7.6); cx.beginPath(); cx.ellipse(1, -37, 10, 9, 0, Math.PI, 0); cx.fill();
    for (const s_ of [-1, 1]) { ln([[s_ * 7 + 1, -39], [s_ * 15 + 1, -44], [s_ * 17 + 1, -53]], 4.6); ln([[s_ * 17 + 1, -53], [s_ * 14 + 1, -62]], 2.6); }
  }
  else if (k === 'armor') { poly([[-9, -23], [9, -23], [10, 0], [16, 13], [-16, 13], [-10, 0]]); poly([[-14, -24], [14, -24], [11, -19], [-11, -19]]); disc(0, -32, 8); ln([[8, -3], [-26, -12]], 3.4); }
  else if (k === 'heavy') { poly([[-13, -23], [13, -23], [15, 0], [19, 13], [-19, 13], [-15, 0]]); disc(1, -32, 8.5); poly([[-6, -38], [-13, -46], [-8, -30]]); }
  cx.restore();
  ln([P.fsh, P.elf, P.fh], aw); disc(P.fh[0], P.fh[1], brute ? 6.2 : (P.limb && P.limb[1] === P.fh ? 5 : 3.8));
  if (!P.air) { disc(P.legs.f[2][0], P.legs.f[2][1], 3.6); disc(P.legs.r[2][0], P.legs.r[2][1], 3.6); }
  if (P.sword) {
    const s = P.sword, dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    if (k === 'spear') { ln([[s[0][0] - ux * 14, s[0][1] - uy * 14], s[1]], 3.6); disc(s[1][0], s[1][1], 3.8); ln([s[1], [s[1][0] + ux * 9, s[1][1] + uy * 9]], 5.2); } // the pole, a collar, the blade's socket
    else { const g = [s[0][0] + dx * 0.22, s[0][1] + dy * 0.22]; ln([[s[0][0] - ux * 4, s[0][1] - uy * 4], g], k === 'heavy' ? 5.4 : 4.2); cx.save(); cx.translate(g[0], g[1]); cx.rotate(Math.atan2(dy, dx)); cx.beginPath(); cx.ellipse(0, 0, 1.8, k === 'heavy' ? 7 : 5.4, 0, 0, 7); cx.fill(); cx.restore(); } // grip, then the tsuba
  }
  if (P.kn) { const q = P.kn; cx.save(); cx.translate(q.p[0], q.p[1]); cx.rotate(q.a); ln([[-7, 0], [2, 0]], 2.8); cx.strokeStyle = GC; cx.lineWidth = 1.3; cx.beginPath(); cx.arc(-9.4, 0, 2.5, 0, 7); cx.stroke(); cx.restore(); }
  if (P.club) {
    const c = P.club, u = c.u, h = c.h, nx = -u[1], ny = u[0]; ln([[h[0] - u[0] * 10, h[1] - u[1] * 10], [h[0] + u[0] * 20, h[1] + u[1] * 20]], 4.6);
    const a_ = [h[0] + u[0] * 20, h[1] + u[1] * 20], b2 = [h[0] + u[0] * 52, h[1] + u[1] * 52];
    poly([[a_[0] + nx * 3, a_[1] + ny * 3], [b2[0] - u[0] * 14 + nx * 8, b2[1] - u[1] * 14 + ny * 8], [b2[0] + nx * 9, b2[1] + ny * 9], [b2[0] + u[0] * 4, b2[1] + u[1] * 4], [b2[0] - nx * 9, b2[1] - ny * 9], [b2[0] - u[0] * 14 - nx * 8, b2[1] - u[1] * 14 - ny * 8], [a_[0] - nx * 3, a_[1] - ny * 3]]);
  }
}
function kunaiLit(x, y, a, sc, tp, pu) { // the kunai's leaf blade: pale steel, a bright edge, a glint
  cx.save(); cx.translate(x, y); cx.rotate(a); cx.scale(sc, sc);
  cx.fillStyle = IV > 0.2 ? '#f1c9ce' : '#e4ebf6'; poly([[1, -1.3], [5, -3.8], [15, 0], [5, 3.8], [1, 1.3]]);
  line([[1, 1.3], [5, 3.8], [15, 0]], 1, '#fff');
  if (tp > 0) { cx.fillStyle = '#fff'; cx.globalAlpha = 0.5 + 0.5 * pu; star(15, 0, 3 + 6 * tp); cx.globalAlpha = 1; }
  cx.restore();
}
// a weapon struck from a hand, lying along +x from its grip (-len/2) to its tip (+len/2), in stage units
function weaponDraw(w, len, sc, o) {
  if (o && o.pk && ART.im[o.pk]) { // v0.8: the painted piece (or the part of it in cl), from end to end along +x; mirrored as he faced
    const D = FWPN[o.pk], cl = o.cl || [D.butt, D.tip[0]], ws = len / (cl[1] - cl[0]);
    cx.save(); if (o.cl) { cx.beginPath(); cx.rect(-len / 2, -len, len, 2 * len); cx.clip(); } cx.scale(1, o.fy < 0 ? -1 : 1);
    blit(o.pk, -len / 2, 0, cl[0], D.grip[1], ws, 1); cx.restore(); return;
  }
  if (w === 'kunai') {
    if (ART.nin.ok) { blit(KUNAI.file, -len / 2, 0, KUNAI.grip[0], KUNAI.grip[1], len / (KUNAI.tip[0] - KUNAI.grip[0]), 1); return; }
    line([[-len / 2, 0], [0, 0]], 2.4, BLK); kunaiLit(0, 0, 0, len / 30, 0, 0); return;
  }
  cx.scale(sc, sc); const l = len / sc, g = -l / 2;
  if (w === 'pole') { line([[g, 0], [l / 2, 0]], 3.6, BLK); return; }
  if (w === 'halberd') { line([[g, 0], [l / 2 - 34, 0]], 3.6, BLK); disc(l / 2 - 34, 0, 3.8); bladeLit([l / 2 - 30, 0], [l / 2, 0], { w: 8.5, sori: 6.5, gs: 0, ph: 0, gr: 0, ew: 1.6 }); return; }
  if (w === 'club') {
    line([[g, 0], [g + 22, 0]], 4.6, BLK); const a_ = [g + 22, 0], b2 = [l / 2, 0];
    cx.fillStyle = lc('#3d4458', '#2c1420', IV); poly([[a_[0], 3], [b2[0] - 14, 7], [b2[0], 8], [b2[0] + 3, 0], [b2[0], -8], [b2[0] - 14, -7], [a_[0], -3]]);
    line([[a_[0], -3], [b2[0] - 14, -7], [b2[0], -8], [b2[0] + 3, 0]], 1.2, lc('#e6edf8', '#ff9aa6', IV)); return;
  }
  const hv = w === 'nodachi', gl = l * 0.22; // a katana or a nodachi: the wrapped grip, the tsuba, the blade
  line([[g - 4, 0], [g + gl, 0]], hv ? 5.4 : 4.2, BLK); cx.fillStyle = BLK; cx.beginPath(); cx.ellipse(g + gl, 0, 1.8, hv ? 7 : 5.4, 0, 0, 7); cx.fill();
  bladeLit([g + gl * 1.08, 0], [l / 2, 0], { w: hv ? 4.6 : 3.2, sori: hv ? 5 : 3.2, gs: 0.7, ph: 0, gr: 0 });
}
function fighterLights(b, P) { // the only colour: eyes, a sash or a band, and every blade lit
  const k = b.kit, st = b.state, live = st === 'tell' || st === 'strike' || st === 'cr', tp = st === 'tell' ? clamp(b.st / b.wt, 0, 1) : (live ? 1 : 0), pu = 0.6 + 0.4 * Math.sin(now * 26), wig = Math.sin(now * 9 + b.id);
  const hot = tp > 0.3 || P.eyes;
  cx.save(); cx.translate(P.hip[0], P.hip[1]); cx.rotate(P.lean);
  const ec = '#ff3a3a', ex = k === 'brute' ? 5 : 3.4, ey = k === 'brute' ? -34.6 : -33.5;
  if (hot) glow(ex + 2, ey + 1, 9, 0.5 * tp); else if (IV > 0.05) glow(ex + 2, ey + 1, 10, 0.6 * IV);
  cx.fillStyle = ec; cx.fillRect(ex, ey, hot || IV > 0.3 ? 6 : 4.4, hot || IV > 0.3 ? 2.3 : 1.7);
  if (k === 'slash') { cx.fillStyle = '#6fd6dc'; cx.fillRect(-9.5, -7, 19, 3.2); cx.fillRect(7, -4, 3, 9); }
  else if (k === 'throw') { cx.fillStyle = '#b9c4d8'; cx.fillRect(-6.5, -9, 13, 3); line([[-6, -7.5], [-15, -5 + wig * 2], [-22, -2 + wig * 3]], 2.4, '#b9c4d8'); }
  else if (k === 'brute') { cx.fillStyle = '#e0262e'; cx.fillRect(-14, -6, 28, 2.4); }
  else if (k === 'armor') { cx.fillStyle = '#e0262e'; cx.fillRect(-9.5, -5, 19, 3.6); cx.fillRect(7, -2, 3, 10); } // the red sash: the cloth between the plates
  else if (k === 'heavy') { cx.fillStyle = '#f08a2e'; cx.fillRect(-13, -5, 26, 3.6); }
  cx.restore();
  if (P.sword && k !== 'spear') {
    const s = P.sword, hv = k === 'heavy', dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1], g = [s[0][0] + dx * 0.22, s[0][1] + dy * 0.22];
    if (tp > 0) line([g, s[1]], 3 + 10 * tp, `rgba(255,255,255,${0.26 * tp * pu})`);
    bladeLit([g[0] + dx * 0.02, g[1] + dy * 0.02], s[1], { w: hv ? 4.6 : 3.2, sori: hv ? 5 : 3.2, gs: 0.7, ph: b.id * 0.37, gr: hv ? 6 : 4.2 });
    if (tp > 0) { cx.fillStyle = '#fff'; cx.globalAlpha = 0.4 + 0.6 * tp; star(s[1][0], s[1][1], 2 + 5 * tp * pu); cx.globalAlpha = 1; }
  }
  if (k === 'spear' && P.sword) {
    const s = P.sword, dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, a = [s[1][0] + ux * 8, s[1][1] + uy * 8], t = [s[1][0] + ux * 42, s[1][1] + uy * 42];
    if (tp > 0) line([a, t], 5 + 12 * tp, `rgba(255,255,255,${0.26 * tp * pu})`);
    bladeLit(a, t, { w: 8.5, sori: 6.5, gs: 0.55, ph: b.id * 0.5, gr: 6, ew: 1.6 }); // the halberd's big curved blade
    line([[s[1][0] + ux * 3, s[1][1] + uy * 3], [s[1][0] + ux * 1 - uy * 8, s[1][1] + uy * 1 + ux * 8 + 7]], 2.2, '#e0262e'); // a red tassel at the socket
    if (tp > 0) { glow(t[0], t[1], 12 + 10 * tp, tp * pu); cx.fillStyle = '#fff'; star(t[0], t[1], 4 + 8 * tp * pu); }
  }
  if (P.sword || P.club || P.kn) { cx.strokeStyle = RIMC; cx.lineWidth = 0.9; cx.beginPath(); cx.arc(P.fh[0], P.fh[1], k === 'brute' ? 6.6 : 4.4, 0, Math.PI * 2); cx.stroke(); } // the weapon fist, rimmed so it reads over his own body
  if (P.kn) { const q = P.kn; kunaiLit(q.p[0] + Math.cos(q.a), q.p[1] + Math.sin(q.a), q.a, 1.15, k === 'throw' ? tp : 0, pu); }
  if (tp > 0 && k === 'brute') { const g = P.limb ? P.limb[1] : (P.tip || P.fh); glow(g[0], g[1], 8 + 15 * tp, tp * (0.7 + 0.3 * pu)); }
}
function fighterMetal(b, P) { // armour and the club: metal shapes with a lit edge. A hit plate falls; the rest crack and stop nothing.
  const k = b.kit;
  if (P.club) {
    const c = P.club, u = c.u, h = c.h, nx = -u[1], ny = u[0], b2 = [h[0] + u[0] * 52, h[1] + u[1] * 52], a_ = [h[0] + u[0] * 22, h[1] + u[1] * 22];
    cx.fillStyle = lc('#3d4458', '#2c1420', IV); poly([[a_[0] + nx * 3, a_[1] + ny * 3], [b2[0] - u[0] * 14 + nx * 7, b2[1] - u[1] * 14 + ny * 7], [b2[0] + nx * 8, b2[1] + ny * 8], [b2[0] + u[0] * 3, b2[1] + u[1] * 3], [b2[0] - nx * 8, b2[1] - ny * 8], [b2[0] - u[0] * 14 - nx * 7, b2[1] - u[1] * 14 - ny * 7], [a_[0] - nx * 3, a_[1] - ny * 3]]);
    line([[a_[0] - nx * 3, a_[1] - ny * 3], [b2[0] - u[0] * 14 - nx * 7, b2[1] - u[1] * 14 - ny * 7], [b2[0] - nx * 8, b2[1] - ny * 8], [b2[0] + u[0] * 3, b2[1] + u[1] * 3]], 1.2, lc('#e6edf8', '#ff9aa6', IV));
    cx.fillStyle = lc('#e6edf8', '#ff9aa6', IV); for (const [d, sd] of [[0.45, 1], [0.7, -1], [0.9, 1], [0.95, -1]]) disc(h[0] + u[0] * (22 + 30 * d) + nx * sd * 5.2 * d, h[1] + u[1] * (22 + 30 * d) + ny * sd * 5.2 * d, 1.5);
  }
  if (!b.pl) return;
  const cr = b.cracked, pl = b.pl, mt = lc(cr ? '#363c4e' : '#4d5876', '#2c1420', IV), mr = lc(cr ? '#a9b3c6' : '#eaf0fa', '#ff9aa6', IV), dk = lc('#1c2130', '#16080e', IV), hv = k === 'heavy';
  cx.save(); cx.translate(P.hip[0], P.hip[1]); cx.rotate(P.lean);
  const gl = (x, y, sz) => { if (!cr && Math.sin(now * 2.1 + b.id * 1.9 + x * 0.3) > 0.82) { cx.fillStyle = '#fff'; star(x, y, sz); } };
  const crack = (x, y) => { if (cr) line([[x - 3, y - 4], [x - 0.5, y - 1], [x - 2.5, y + 2], [x + 1, y + 5]], 0.9, '#fff'); };
  const pad = (x, y, rx, ry) => { cx.fillStyle = mt; cx.beginPath(); cx.ellipse(x, y, rx, ry, 0, 0, 7); cx.fill(); line([[x - rx + 1, y - 1], [x, y - ry + 0.5], [x + rx - 1, y - 1]], 1.1, mr); line([[x - rx + 1.5, y + ry * 0.35], [x + rx - 1.5, y + ry * 0.35]], 0.8, dk); gl(x - rx * 0.3, y - ry * 0.5, 3); crack(x, y); };
  if (pl.padR) pad(hv ? -14 : -12, hv ? -19 : -20, hv ? 8.5 : 6.5, hv ? 6 : 5);
  if (pl.chest) { const w = hv ? 9 : 7.5; cx.fillStyle = mt; poly([[-w, -23], [w, -23], [w - 1, -6], [-w + 1, -6]]); for (const y of [-18, -13, -9]) line([[-w + 1, y], [w - 1, y]], 0.8, dk); line([[-w + 0.6, -22], [-w + 1.6, -6.5]], 1.2, mr); line([[-w, -23], [w, -23]], 1.1, mr); gl(-w + 2, -19, 3.4); crack(0, -14); }
  if (k === 'armor' && pl.helm) { // kabuto: a dome, a flared neck guard, a crescent crest
    cx.fillStyle = mt; poly([[-12, -26], [-9.5, -30], [9.5, -30], [13, -25], [10.5, -22], [-10.5, -22]]);
    cx.beginPath(); cx.ellipse(0, -34, 9.6, 9.5, 0, Math.PI, 0); cx.fill(); cx.fillRect(-9.6, -34.2, 19.2, 5);
    poly([[1, -43], [12, -62], [8, -45], [3, -40]]); poly([[-2, -43], [-11, -59], [-6, -43]]);
    line([[-9, -34], [-6.5, -41], [0, -43.5], [6.5, -41]], 1.2, mr); line([[1.5, -43], [11.5, -61]], 1, mr); line([[-10, -23], [10, -23]], 1, mr);
    cx.fillStyle = dk; cx.fillRect(-3, -34.6, 11, 2.8); gl(-4, -40, 3.4); gl(10, -58, 3); crack(-3, -38);
  }
  if (hv && pl.mask) { // the metal mask: tusks, a snarl, horns
    cx.fillStyle = mt; poly([[-5, -40], [-12, -57], [-1, -41]]); poly([[5, -40], [14, -56], [8, -39]]);
    cx.beginPath(); cx.ellipse(1.5, -32, 9.2, 10.4, 0, 0, 7); cx.fill(); poly([[-4, -24], [-2, -18], [0, -24]]); poly([[5, -24], [8, -19], [9, -25]]);
    line([[-6, -38], [-1, -41.5], [7, -39.5]], 1.2, mr); line([[-6.5, -26], [3, -22.5], [9, -26]], 1, mr); line([[-5, -39.5], [-11, -56]], 1, mr);
    cx.fillStyle = dk; cx.fillRect(-4, -34.8, 13, 3); gl(-3, -37, 3.6); crack(0, -30);
  }
  if (pl.padF) pad(hv ? 14 : 12, hv ? -19 : -20, hv ? 8.5 : 6.5, hv ? 6 : 5);
  cx.restore();
}
function drawFighterBody(b, ov) {
  const P = pose(b, ov), ro = rimOff(b.x);
  cx.save(); cx.translate(ro[0] / (b.f * b.sc), ro[1] / b.sc); GC = RIMC; fighterShapes(b, P); cx.restore();
  GC = BLK; fighterShapes(b, P); fighterMetal(b, P); fighterLights(b, P);
}
function drawFighter(b) {
  if (!b.clip && thCut(b)) { cx.save(); thClip(b); b.clip = true; drawFighter(b); b.clip = false; cx.restore(); return; } // v0.42: only what his doorway shows of him; a man leaving the stage, behind its corner post
  if (b.hideX && b.state === 'walkh' && !b.clip) { cx.save(); cx.beginPath(); cx.rect(VL - 200, VT - 200, b.hideX - VL + 200, VB - VT + 400); cx.clip(); b.clip = true; drawFighter(b); b.clip = false; cx.restore(); return; } // v0.12: on the ledge, the cliff hides him until he steps out
  if (painted(b)) { drawNinja(b); return; }
  if (figP(b)) { drawFig(b); return; } // v0.8: one draw for each painted man, so a light factor can be applied here
  if (b.state === 'climb') { drawClimb(b); return; }
  cx.save();
  cx.translate(b.x, b.y); cx.scale(b.f * b.sc, b.sc);
  drawFighterBody(b);
  if (!b.dead && !S.pk && ((b.state === 'tell' && b.wt > 0 && b.st >= b.wt * leadOf(b)) || (b.state === 'strike' && !b.done))) { // the swing begins: his steel glints (the parry window)
    const P = pose(b), q = P.sword ? P.sword[1] : (P.kn ? P.kn.p : (P.club ? [P.club.h[0] + P.club.u[0] * 44, P.club.h[1] + P.club.u[1] * 44] : null));
    if (q) { const fl = 0.6 + 0.4 * Math.sin(now * 50); glow(q[0], q[1], 17, 0.8 * fl); cx.fillStyle = '#fff'; star(q[0], q[1], 8 * fl + 2); }
  }
  if (b.state === 'strike') {
    const pts = []; for (let k = 3; k >= 0; k--) { const q = pose(Object.assign({}, b, { st: Math.max(0, b.st - k * 0.03) })); if (q.tip) pts.push(q.tip); }
    for (let i = 1; i < pts.length; i++) { cx.globalAlpha = i / pts.length * 0.85; line([pts[i - 1], pts[i]], 2 + i * 1.6, '#fff'); } cx.globalAlpha = 1;
  }
  cx.restore();
}
function drawClimb(b) {
  const p = clamp(b.st / T.move.climb, 0, 1), { off, up, clipB } = climbAt(b);
  cx.save(); cx.beginPath(); cx.rect(b.x - 110, GY - 300, 220, 300 + clipB - GY); cx.clip();
  cx.translate(b.x, GY + off * b.sc + up); cx.scale(b.f * b.sc, b.sc);
  const wig = Math.sin(now * 16 + b.id) * (p < 0.28 ? 1.6 : 0.6);
  drawFighterBody(b, { hands: [[8, -off - 3 + wig], [-8, -off - 3 - wig]] });
  cx.restore();
}
function drawShots() { // a thrown kunai: a streak, a ring, a bright leaf blade: the thing to cut
  for (const k of S.shots) {
    const a = Math.atan2(k.vy, k.vx), L = Math.hypot(k.vx, k.vy) || 1, ux = k.vx / L, uy = k.vy / L;
    if (k.path && k.age < k.path.dur) { const tr = windTrail(k); line(tr, 5, IV > 0.2 ? 'rgba(255,90,100,0.25)' : 'rgba(255,255,255,0.22)'); line(tr.slice(2), 1.4, 'rgba(255,255,255,0.8)'); } // v0.6: a bent kunai's streak follows its bend
    else { line([[k.x - ux * 42, k.y - uy * 42], [k.x - ux * 6, k.y - uy * 6]], 5, IV > 0.2 ? 'rgba(255,90,100,0.25)' : 'rgba(255,255,255,0.22)'); line([[k.x - ux * 34, k.y - uy * 34], [k.x - ux * 6, k.y - uy * 6]], 1.4, 'rgba(255,255,255,0.8)'); }
    glow(k.x + ux * 6, k.y + uy * 6, 13, 0.5 + 0.3 * Math.sin(now * 30));
    cx.save(); cx.translate(k.x, k.y); cx.rotate(a); cx.strokeStyle = BLK; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-11, 0); cx.lineTo(0, 0); cx.stroke(); cx.beginPath(); cx.arc(-13.6, 0, 3.2, 0, 7); cx.lineWidth = 1.8; cx.stroke(); cx.restore();
    kunaiLit(k.x, k.y, a, 1.45, 0.6, 0.5 + 0.5 * Math.sin(now * 40));
  }
}
function drawHalf(h) {
  const fire = h.cp.burn != null, ba = fire ? 1 - sstep(0, T.wild.fire.fall.dur, h.cp.burn) : 1; if (ba <= 0) return; // v0.37: burnt away
  cx.save(); cx.globalAlpha = clamp((1.5 - h.age) / 0.5, 0, 1) * ba; if (fire) { cx.shadowColor = T.wild.fire.lut[1][2]; cx.shadowBlur = T.wild.fire.fall.glow * DS; } // v0.37: his edge lit as he burns
  cx.translate(h.x, h.y); cx.translate(h.px, h.py); cx.rotate(h.r); cx.translate(-h.px, -h.py);
  const k = 420;
  for (const c of h.clips) { const dx = c.ny, dy = -c.nx, sx = c.nx * c.sd * k, sy = c.ny * c.sd * k; cx.beginPath(); cx.moveTo(c.px - dx * k, c.py - dy * k); cx.lineTo(c.px + dx * k, c.py + dy * k); cx.lineTo(c.px + dx * k + sx, c.py + dy * k + sy); cx.lineTo(c.px - dx * k + sx, c.py - dy * k + sy); cx.closePath(); cx.clip(); }
  drawFighter(h.snap);
  if (h.ink) { const [x, y, ux, uy] = h.ink, A = [x - ux * 26, y - uy * 26], B = [x + ux * 26, y + uy * 26]; line([A, B], 7.5, INK_HI + '0.55)'); line([A, B], 4.6, SUMI); } // v0.12: the ink across him
  const L = T.wild.fire.lut; // v0.37: a burning man's cut edges glow as the flame's fringe, not red
  for (const c of h.clips) { const dx = c.ny, dy = -c.nx, A = [c.px - dx * 30, c.py - dy * 30], B = [c.px + dx * 30, c.py + dy * 30]; line([A, B], 7, fire ? L[1][2] : 'rgba(255,40,52,0.9)'); line([A, B], 2.6, fire ? L[2][2] : '#fff'); }
  cx.restore();
}
function blot(d) { // blood and light: a red burst with a white heart, quick
  const t = d.age / d.life, a = t < 0.4 ? 1 : 1 - (t - 0.4) / 0.6, sc = easeOut(d.age / 0.08) * (1 + t * 0.15) * (d.big ? 0.6 : 0.8);
  cx.save(); cx.translate(d.x, d.y); cx.rotate(d.rot); cx.globalAlpha = a * (d.big ? 0.32 : 0.9);
  const n = d.lobes.length;
  for (const [m, col] of d.ink ? [[1, SUMI], [0.45, '#3a3034']] : [[1, RED], [0.45, '#fff']]) {
    cx.beginPath();
    for (let i = 0; i <= n; i++) { const an = i / n * Math.PI * 2, r = d.r * sc * d.lobes[i % n] * m, rr = i % 2 ? r * 0.55 : r; i ? cx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : cx.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    cx.closePath(); cx.fillStyle = col; cx.fill();
  }
  cx.restore();
}
function drawParts() {
  for (const p of S.parts) {
    const a = 1 - p.life / p.max;
    if (p.k === 'spark') { cx.strokeStyle = p.col; cx.globalAlpha = a; cx.lineWidth = p.r * 0.7; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); cx.stroke(); cx.globalAlpha = 1; }
    else if (p.k === 'plate') { cx.save(); cx.globalAlpha = Math.min(1, a * 2); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = '#56627e'; cx.strokeStyle = '#f0f5fc'; cx.lineWidth = 1.2; cx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); cx.strokeRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); cx.restore(); }
    else if (p.k === 'pole') { cx.save(); cx.globalAlpha = Math.min(1, a * 2); cx.translate(p.x, p.y); cx.rotate(p.rot); line([[0, 0], [p.len - 34 * p.sc, 0]], 3.4, BLK); bladeLit([p.len - 34 * p.sc + 6, 0], [p.len, 0], { w: 8.5 * p.sc, sori: 6.5 * p.sc, gs: 0, ph: 0, gr: 0 }); cx.restore(); }
    else if (p.k === 'kn') { cx.save(); cx.globalAlpha = Math.min(1, a * 2); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = '#e4ebf6'; const e = p.sd > 0 ? 10 : -10; poly([[0, -2], [e, 0], [0, 2]]); line([[0, 0], [e, 0]], 1, '#fff'); cx.restore(); }
    else if (p.k === 'wpn') { const wa = clamp((p.max - p.life) / 0.5, 0, 1); cx.save(); cx.globalAlpha = wa; cx.translate(p.x, p.y); cx.rotate(p.rot); weaponDraw(p.w, p.len, p.sc, p); cx.restore(); }
    else if (p.k === 'drop') { cx.globalAlpha = Math.min(1, a * 2); cx.fillStyle = p.col; disc(p.x, p.y, p.r); cx.globalAlpha = 1; }
    else { cx.globalAlpha = a * 0.45; cx.fillStyle = lc('#f6cfba', '#7a2a32', IV); disc(p.x, p.y, p.r * (1 + p.life * 3)); cx.globalAlpha = 1; }
  }
}
function drawSlashes() {
  for (const s of S.slashes) {
    const t = s.age / s.max, a = 1 - t, l = s.len * (0.5 + 0.5 * easeOut(t * 3));
    if (s.pale) { cx.globalAlpha = a; line([[s.x - s.dx * l, s.y - s.dy * l], [s.x + s.dx * l, s.y + s.dy * l]], 2.2, '#fff6ec'); cx.globalAlpha = 1; continue; } // a disarm: a thin pale line, no blood
    if (s.fire) { const L = T.wild.fire.lut; cx.globalAlpha = a; line([[s.x - s.dx * l, s.y - s.dy * l], [s.x + s.dx * l, s.y + s.dy * l]], 9 * a + 1, L[1][2]); line([[s.x - s.dx * l * 0.85, s.y - s.dy * l * 0.85], [s.x + s.dx * l * 0.85, s.y + s.dy * l * 0.85]], 3, L[2][2]); cx.globalAlpha = 1; continue; } // v0.37: at FIRE the cut glows as the flame's fringe
    if (s.ink) { cx.globalAlpha = a; line([[s.x - s.dx * l, s.y - s.dy * l], [s.x + s.dx * l, s.y + s.dy * l]], 11 * a + 3, INK_HI + '0.3)'); line([[s.x - s.dx * l, s.y - s.dy * l], [s.x + s.dx * l, s.y + s.dy * l]], 8 * a + 1.5, SUMI); cx.globalAlpha = 1; continue; } // v0.12: a slash of ink
    cx.globalAlpha = a; line([[s.x - s.dx * l, s.y - s.dy * l], [s.x + s.dx * l, s.y + s.dy * l]], (s.red ? 11 : 9) * a + 1, s.red ? '#ff2a35' : 'rgba(255,60,70,0.85)');
    line([[s.x - s.dx * l * 0.85, s.y - s.dy * l * 0.85], [s.x + s.dx * l * 0.85, s.y + s.dy * l * 0.85]], 3, '#fff'); cx.globalAlpha = 1;
  }
}
// v0.29: the line a cut draws, by the sword he wears: one family a ladder (earth ink, red fire, white frost and light), stronger each rung, after the
// painted samples (mark48-*, mark49-*, mark50-*). The plain rungs (his katana, the red and white scabbards) keep the cut's own line; night 1 keeps the
// brush's ink; a dead stroke stays grey; in bullet time the line stays plain, so it never hides a hand, steel or a lit edge. A look only.
const lineOf = (id) => { const r = rungOf(id); return r ? { fam: r.L.key, lv: r.i } : { fam: 'earth', lv: 0 }; };
const linePlain = (L) => (L.fam === 'white' ? L.lv === 1 : L.lv === 0);
const h01 = (a) => { const x = Math.sin(a * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }; // a fixed number in [0, 1) for a point, so its spatter and crystals hold still
let LINE = null; // what the last frame's cut line was drawn as, for the checks
const FIRE = ['rgba(255,90,24,', 'rgba(255,236,170,']; // burning iron's strands: orange, a pale core
// v0.29.1: the line is laid as a few long paths, not a stroke a segment: each layer's segments of one colour step and width join into one path
// (one stroke or fill), so a line reads as one line, not beads where round caps overlap; with fewer layers, a wild line costs near the plain one
const RUNS = [];
function rseg(j, A, B, w, base, a, cap = 'round') { // a segment on layer j; base: 'rgba(r,g,b,' (alpha a), or a whole colour (a null)
  const qa = a == null ? 1 : Math.round(a * 12) / 12; if (qa <= 0) return;
  const qw = w < 4 ? Math.round(w * 2) / 2 || 0.5 : Math.round(w / 2) * 2, key = qa * 4096 + qw * 8 + (cap === 'butt' ? 1 : 0), Ly = RUNS[j] || (RUNS[j] = []), r = Ly[Ly.length - 1];
  if (r && r.key === key && r.base === base) { if (r.ex !== A[0] || r.ey !== A[1]) r.v.push(NaN, A[0], A[1]); r.v.push(B[0], B[1]); r.ex = B[0]; r.ey = B[1]; return; }
  Ly.push({ key, base, v: [A[0], A[1], B[0], B[1]], ex: B[0], ey: B[1], col: a == null ? base : base + qa + ')', w: qw, cap });
}
function rfill(j, poly, base, a, r) { // a filled shape on layer j: a polygon ([[x, y], ...]) or, with r, a disc at poly ([x, y])
  const qa = Math.round(a * 40) / 40; if (qa <= 0) return; // finer: a soft band's steps would show
  const Ly = RUNS[j] || (RUNS[j] = []); let q = Ly[Ly.length - 1];
  if (!q || q.key !== qa || q.base !== base) Ly.push(q = { key: qa, base, s: [], col: base + qa + ')', fill: true });
  q.s.push(r != null ? [poly[0], poly[1], r] : poly);
}
function rband(j, i, u0, u1, d0, d1, base, a) { // a piece of a band (between its upper and lower edges); a run of pieces of one colour is one shape
  const qa = Math.round(a * 40) / 40; if (qa <= 0) return;
  const Ly = RUNS[j] || (RUNS[j] = []); let q = Ly[Ly.length - 1];
  if (q && q.key === qa && q.base === base && q.i === i - 1) { q.up.push(u1); q.dn.push(d1); q.i = i; return; }
  Ly.push({ key: qa, base, i, up: [u0, u1], dn: [d0, d1], col: base + qa + ')', band: true });
}
function rflush() { // each run drawn as one path, in layer order
  for (const Ly of RUNS) if (Ly) for (const r of Ly) {
    cx.beginPath();
    if (r.band) { r.up.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); for (let i = r.dn.length - 1; i >= 0; i--) cx.lineTo(r.dn[i][0], r.dn[i][1]); cx.fillStyle = r.col; cx.fill(); continue; }
    if (r.fill) {
      for (const o of r.s) { if (typeof o[0] === 'number') { const [x, y, rr] = o; if (rr < 1.6) cx.rect(x - rr, y - rr, 2 * rr, 2 * rr); else { cx.moveTo(x + rr, y); cx.arc(x, y, rr, 0, 7); } continue; } // a speck is a square
        o.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); cx.closePath(); }
      cx.fillStyle = r.col; cx.fill(); continue; }
    const v = r.v; cx.lineCap = r.w < 4 ? 'butt' : r.cap; cx.lineJoin = r.w < 4 ? 'bevel' : 'round'; cx.strokeStyle = r.col; cx.lineWidth = r.w; // a thin line's joins and ends are too small to see
    cx.moveTo(v[0], v[1]); for (let i = 2; i < v.length; i += 2) { if (Number.isNaN(v[i])) { i++; cx.moveTo(v[i], v[i + 1]); } else cx.lineTo(v[i], v[i + 1]); } // NaN: a gap
    cx.stroke();
  }
  cx.lineJoin = 'miter'; RUNS.length = 0;
}
function densify(pts, step) { // points put in along each straight piece, this far apart at most (its time between theirs)
  const o = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], m = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / step);
    for (let j = 1; j < m; j++) { const u = j / m; o.push({ x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u), t: lerp(p.t, q.t, u) }); } o.push(q); }
  return o;
}
function famLine(pts, L, tn, life) { // pts: [{x, y, t}], oldest first; tn: the clock now
  const all = pts, i0 = pts.findIndex((q) => tn - q.t < life); if (i0 < 0) return 0; // the line itself: its living points, and the one before them
  pts = pts.slice(Math.max(0, i0 - 1)); if (pts.length < 2) return 0;
  if (L.fam === 'red' && L.lv === 2) pts = densify(pts, T.smith.line.fine); // the flame blade's edge is torn finer than the finger's points are apart
  const C = T.smith.line, n = pts.length, f = L.fam, lv = L.lv, K = [], Wd = [], U = [], Hq = [], Hr = [];
  for (let i = 0; i < n; i++) { // per point: its life left, width, the normal pointing up the screen, and two fixed numbers
    const q = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, s = dx / d < 0 ? -1 : 1;
    K[i] = clamp(1 - (tn - q.t) / life, 0, 1); Wd[i] = 12 * K[i] * (0.35 + 0.65 * (i / n)) + 1; U[i] = [dy / d * s, -dx / d * s]; Hq[i] = h01(q.t * 733 + q.x); Hr[i] = h01(q.t * 211 + q.y);
  }
  const at = (i, o) => [pts[i].x + U[i][0] * o, pts[i].y + U[i][1] * o], band = (j, i, up, dn, base, a) => rband(j, i, at(i - 1, up(i - 1)), at(i, up(i)), at(i - 1, dn(i - 1)), at(i, dn(i)), base, a); // a band between two edges
  let dash = 0, drawn = 0;
  for (let i = 1; i < n; i++) {
    const p = pts[i - 1], q = pts[i], k = Math.ceil(K[i] * C.steps) / C.steps; if (K[i] <= 0) continue; // its colours fade in a few steps, so its pieces join into long paths
    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, [ux, uy] = U[i], w = Wd[i], A = [p.x, p.y], B = [q.x, q.y], hq = Hq[i], hr = Hr[i]; drawn++;
    if (f === 'plain') { rseg(0, A, B, w * 2.6, 'rgba(255,70,70,', 0.3 * k, 'butt'); rseg(1, A, B, w + 2.4, 'rgba(224,36,44,', 0.9 * k, 'butt'); rseg(2, A, B, w * 0.7, 'rgba(255,255,255,', k); continue; } // the cut's own line, as a sample
    if (f === 'earth') { const s = (lv - 1) / 5, iw = (j) => lerp(C.ink[0], C.ink[1], s) * K[j] * (0.35 + 0.65 * (j / n)) + 0.8, w1 = iw(i);
      const hw = (m, c) => [(j) => (iw(j) * m + c) / 2, (j) => -(iw(j) * m + c) / 2];
      if (lv === 6) band(0, i, ...hw(3, 6), 'rgba(70,62,64,', 0.3 * k);
      else band(1, i, ...hw(1.4, 3), INK_HI, 0.24 * k); // black stone's wash is its ground rseg(2, A, B, w1, SUMI, null);
      if (lv >= 3) for (const sd of [-1, 1]) rseg(sd < 0 ? 3 : 4, at(i - 1, sd * (iw(i - 1) / 2 + 1 + 1.4 * Hq[i - 1])), at(i, sd * (w1 / 2 + 1 + 1.4 * hq)), 0.7, 'rgba(10,7,9,', 0.55 * k);
      if (lv >= 4 && hq < 0.2 + 0.12 * lv) { const o = (w1 * 0.6 + hr * C.spat * (lv - 2)) * (hr < 0.5 ? -1 : 1); rfill(5, at(i, o), 'rgba(10,7,9,', k, 0.6 + 1.6 * hq * s + 0.4); }
      continue; }
    if (f === 'red') {
      if (lv === 1) { rseg(0, A, B, w * 1.6 + 2, 'rgba(150,8,20,', 0.6 * k, 'butt'); rseg(1, A, B, w * 0.8 + 1.2, 'rgba(232,32,44,', 0.9 * k); rseg(2, A, B, 0.8, 'rgba(255,170,160,', 0.7 * k); continue; }
      if (lv === 2) { // the flame blade: a dark red band torn along both edges, its upper edge burning in ragged flicks, a hot core
        const up = (j) => Wd[j] * (0.55 + 0.5 * Hq[j] * Hq[j] + (Hr[j] > 0.86 ? 0.6 * Hr[j] : 0)), dn = (j) => -Wd[j] * (0.4 + 0.36 * Hr[j]);
        const u0 = at(i - 1, up(i - 1)), u1 = at(i, up(i)), d0 = at(i - 1, dn(i - 1)), d1 = at(i, dn(i));
        rband(0, i, u0, u1, d0, d1, 'rgba(150,20,12,', 0.8 * k);
        rseg(1, u0, u1, 0.9 + 1.2 * k, 'rgba(255,140,40,', k);
        if (Hr[i] > 0.93) rseg(3, u1, [u1[0] + ux * (3 + 6 * hq) * k - dx / d * 4, u1[1] + uy * (3 + 6 * hq) * k - dy / d * 4], 1.1, 'rgba(255,170,60,', 0.9 * k); // a flick of flame off the torn edge
        rseg(4, A, B, 0.6 + w * 0.2, 'rgba(255,196,96,', 0.9 * k); // the hot core
        continue; }
      // burning iron: a glow, two licking strands (orange, a pale core) that wave along it, embers falling
      band(0, i, (j) => Wd[j] * 0.9 + 2, (j) => -Wd[j] * 0.9 - 2, 'rgba(255,80,20,', 0.32 * k);
      for (let m = 0; m < 2; m++) { const so = (j) => Wd[j] * ((m - 0.5) * 0.3 + 0.2 * Math.sin(pts[j].t * 90 + m * 1.9) + 0.1 * Math.sin(tn * 16 + pts[j].t * 160 + m)); // strands that wave along it and lick
        rseg(1 + m, at(i - 1, so(i - 1)), at(i, so(i)), (3.8 - 1.2 * m) * (0.5 + 0.5 * k), FIRE[m], k); }
      continue; }
    // white
    if (lv === 0) { // the practice sword: a dry pale clack, in dashes with a node at each
      const on = (dash % 14) < 8; dash += d; if (on) { rseg(0, A, B, 2.2 * k + 1, 'rgba(246,236,216,', 0.95 * k, 'butt'); rseg(1, [A[0] - ux * 2.5, A[1] - uy * 2.5], [A[0] + ux * 2.5, A[1] + uy * 2.5], 1, 'rgba(246,236,216,', 0.8 * k); } continue; }
    if (lv <= 4) {
      rseg(0, A, B, lv === 4 ? 10 : 5, 'rgba(150,200,255,', (lv === 4 ? 0.3 : 0.22) * k, 'butt'); rseg(1, A, B, 1.3 + 1.2 * k, 'rgba(220,240,255,', 0.95 * k);
      if (lv === 2) { const L2 = (2 + 3 * hq) * k; rseg(2, [q.x - ux * L2, q.y - uy * L2], [q.x + ux * L2, q.y + uy * L2], 0.8, 'rgba(216,236,255,', 0.9 * k); continue; } // frost
      const big = lv === 4 ? 1.4 : 1; // standing crystals; the shards stand on both sides
      for (const sd of lv === 4 ? [1, -1] : [1]) { if (h01(q.t * 97 + sd) > 0.7) continue; const hgt = lerp(C.crystal[0], C.crystal[1], hr) * big * k * (sd === 1 ? 1 : 0.7), bw = 2 + 2 * hq;
        const tri = [[q.x - dx / d * bw, q.y - dy / d * bw], [q.x + ux * sd * hgt + dx / d * hgt * 0.15, q.y + uy * sd * hgt + dy / d * hgt * 0.15], [q.x + dx / d * bw, q.y + dy / d * bw]];
        rfill(3, tri, 'rgba(120,170,235,', 0.85 * k); rseg(4, tri[0], tri[1], 0.7, 'rgba(235,248,255,', 0.9 * k); rseg(4, tri[1], tri[2], 0.7, 'rgba(235,248,255,', 0.9 * k); }
      continue; }
    band(0, i, (j) => Wd[j] * 1.1 + 3.5, (j) => -Wd[j] * 1.1 - 3.5, 'rgba(255,236,224,', (lv === 6 ? 0.34 : 0.22) * k); rseg(1, A, B, 1.6 + w * 0.4, 'rgba(255,250,244,', 0.9 * k); // a soft glow
    if (lv === 5 && hq < 0.3) rfill(2, [q.x + ux * 3, q.y + uy * 3], 'rgba(255,240,232,', 0.1 * k, 4 + 5 * hr); // its mist
    if (lv === 6 && hq < 0.55) rfill(3, [q.x + ux * (hr - 0.5) * 24, q.y + uy * (hr - 0.5) * 24 - C.mote * (tn - q.t)], 'rgba(255,255,255,', k, 0.7 + hq); // drifting motes
  }
  if (f === 'red' && lv === 3) for (const q of all) { const age = tn - q.t, hq = h01(q.t * 311 + q.x); if (hq > 0.22 || age > life * 2.2) continue; // embers fall, from the finger's own points
    rfill(6, [q.x + (hq - 0.11) * 28, q.y + 0.5 * C.ember * age * age + 4 * hq], 'rgba(255,190,80,', Math.ceil(4 * clamp(1 - age / (life * 2.2), 0, 1)) / 4, 1.1); }
  rflush();
  return drawn;
}
function drawTrail() { // the finger's stroke: red and white; grey when exposed; in bullet time it stays
  const pk = S.pk, life = pk && pk.ph === 'draw' ? 99 : 0.26; let pts = S.trail.filter((p) => now - p.t < life);
  const L = !pk && !inkNight() && S.deadId !== S.strokeId ? lineOf(wornId()) : null; // v0.29
  if (L && !linePlain(L)) { const lf = T.smith.line.life[0] + T.smith.line.life[1] * L.lv; pts = S.trail.filter((p) => now - p.t < lf * (L.fam === 'red' && L.lv === 3 ? 2.2 : 1)); if (pts.length < 2) return; LINE = { fam: L.fam, lv: L.lv, n: famLine(pts, L, now, lf), t: now, id: wornId() }; return; }
  if (pts.length < 2) return;
  LINE = { fam: 'plain', lv: L ? L.lv : -1, n: pts.length - 1, t: now, id: wornId() };
  const F = flav(), ink = inkNight();
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], q = pts[i], age = now - q.t;
    const k = life > 50 ? 1 : clamp(1 - age / life, 0, 1), tap = life > 50 ? 1 : 0.35 + 0.65 * (i / pts.length), w = (life > 50 ? 7 : 12) * k * tap + 1;
    if (S.deadId === S.strokeId && !pk) { cx.lineCap = 'round'; cx.strokeStyle = `rgba(118,118,130,${0.75 * k})`; cx.lineWidth = w * 0.8 + 1; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); continue; }
    if (ink) { cx.lineCap = 'butt'; cx.strokeStyle = INK_HI + `${0.28 * k})`; cx.lineWidth = w * 1.5 + 3; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); cx.lineCap = 'round'; cx.strokeStyle = SUMI; cx.lineWidth = w * 0.8 + 1.2; cx.stroke(); continue; } // v0.12: the brush's stroke is black ink, on a faint pale ground so it reads on the dark
    // v0.10: heavier and darker red in blood; in mercy the red gives way to one pale brushed line
    cx.lineCap = 'butt'; cx.strokeStyle = `rgba(255,70,70,${0.3 * k * (1 + 0.6 * F.r) * (1 - F.m)})`; cx.lineWidth = w * (2.6 + 1.2 * F.r); cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke();
    cx.strokeStyle = F.m > 0 ? `rgba(${lerp(224, 240, F.m) | 0},${lerp(36, 226, F.m) | 0},${lerp(44, 212, F.m) | 0},${0.9 * k * (1 - 0.55 * F.m)})` : `rgba(${224 - 70 * F.r | 0},${36 - 24 * F.r | 0},${44 - 26 * F.r | 0},${0.9 * k})`;
    cx.lineWidth = w * (1 - 0.4 * F.m) + 2.4 * (1 + 0.5 * F.r); cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke();
    cx.lineCap = 'round'; cx.strokeStyle = `rgba(255,255,255,${k})`; cx.lineWidth = w * 0.7; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke();
  }
}
const btLeft = () => { const pk = S.pk; return !pk ? null : (pk.ph === 'in' ? 1 : (pk.ph === 'draw' ? clamp(1 - (pk.t - T.bt.ramp) / pk.limit, 0, 1) : 0)); };
// the painted shuriken at a size in device pixels: the painting, and each of its six blades lit pale gold (the wedge from the hub masked by the
// painting's own alpha, so a hooked blade lights whole), made once per size
const SHC = {};
function shuCanvases(px) {
  if (SHC[px]) return SHC[px];
  const A = ART.im[SHU.file].im, k = px / (2 * SHU.r), mk = () => { const c = document.createElement('canvas'); c.width = c.height = px; return c; };
  const base = mk(), bx = base.getContext('2d'); bx.drawImage(A, px / 2 - SHU.c[0] * k, px / 2 - SHU.c[1] * k, A.width * k, A.height * k);
  const lit = [];
  for (let i = 0; i < 6; i++) {
    const c = mk(), x = c.getContext('2d'), a = rad(SHU.tip + SHU.lean + i * 60) - Math.PI / 2;
    x.beginPath(); x.moveTo(px / 2, px / 2); x.arc(px / 2, px / 2, px, a - Math.PI / 6, a + Math.PI / 6); x.closePath(); x.fillStyle = '#ffe9b8'; x.fill();
    x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.3; x.drawImage(base, 0, 0); // a little of the steel's own detail shows through the light
    x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; x.drawImage(base, 0, 0);
    lit.push(c);
  }
  return (SHC[px] = { base, lit });
}
function shuriken(x, y, R, icon) { // six points; each clean kill lights one; full: it spins slowly and waits; bullet time: it spins down, points going dark
  const pk = S.pk, inBT = !icon && pk && (pk.ph === 'in' || pk.ph === 'draw'), lvl = icon ? 1 : inBT ? btLeft() : (pk ? 0 : S.focus), wait = !icon && !pk && S.focus >= 1, full = icon || S.focus >= 1 || inBT;
  const lit = inBT ? Math.ceil(lvl * 6 - 1e-6) : Math.floor(lvl * 6 + 1e-6), part = inBT ? 0 : lvl * 6 - lit;
  const rot = inBT ? now * (2 + 9 * lvl) : (wait ? now * 0.9 : 0), fl = full && !icon ? 0.5 + 0.5 * Math.sin(now * (wait ? 3.5 : 14)) : 0;
  if (ART.shu.ok) { shurikenPainted(x, y, R, icon, lit, part, rot, fl, full, (inBT && lit > 0) || wait, wait); return; }
  cx.save(); cx.translate(x, y); cx.rotate(-Math.PI / 2 + rot);
  if ((inBT && lit > 0) || wait) { const g = cx.createRadialGradient(0, 0, 2, 0, 0, R * 2.2); g.addColorStop(0, `rgba(255,255,255,${(wait ? 0.5 : 0.35) * fl + 0.15})`); g.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = g; cx.fillRect(-R * 2.2, -R * 2.2, R * 4.4, R * 4.4); }
  cx.fillStyle = 'rgba(8,8,16,0.45)'; disc(0, 0, R * 1.15);
  for (let i = 0; i < 6; i++) {
    const on = i < lit, half = i === lit && part > 0.02;
    cx.save(); cx.rotate(i * Math.PI / 3);
    cx.beginPath(); cx.moveTo(R * 0.2, -R * 0.17); cx.lineTo(R, 0); cx.lineTo(R * 0.2, R * 0.17); cx.lineTo(R * 0.08, 0); cx.closePath();
    cx.fillStyle = on ? (full ? `rgba(255,255,255,${0.8 + 0.2 * fl})` : '#dfe6ee') : (half ? `rgba(27,26,23,${0.5 + 0.5 * part})` : 'rgba(241,232,212,0.12)'); cx.fill();
    cx.strokeStyle = on ? '#6b7480' : (half ? PAPER : 'rgba(241,232,212,0.4)'); cx.lineWidth = on || half ? 1.4 : 1; cx.stroke();
    if (on) line([[R * 0.3, -R * 0.01], [R * 0.92, 0]], 1, 'rgba(255,255,255,0.9)');
    cx.restore();
  }
  cx.fillStyle = '#1b1a17'; cx.strokeStyle = lit >= 6 ? '#fff' : 'rgba(241,232,212,0.6)'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(0, 0, R * 0.2, 0, Math.PI * 2); cx.fill(); cx.stroke();
  cx.restore();
}
function shurikenPainted(x, y, R, icon, lit, part, rot, fl, full, glowOn, wait) {
  const m = cx.getTransform(), px = Math.max(8, Math.ceil(2 * R * Math.hypot(m.a, m.b) / 4) * 4), C = shuCanvases(px);
  cx.save(); cx.translate(x, y);
  if (glowOn) { const g = cx.createRadialGradient(0, 0, 2, 0, 0, R * 2.2); g.addColorStop(0, `rgba(255,236,190,${(wait ? 0.5 : 0.35) * fl + 0.15})`); g.addColorStop(1, 'rgba(255,236,190,0)'); cx.fillStyle = g; cx.fillRect(-R * 2.2, -R * 2.2, R * 4.4, R * 4.4); }
  if (!icon) { // the steel is near black on a dark sky: a lighter disc and a faint ring behind it
    cx.fillStyle = 'rgba(92,62,74,0.5)'; disc(0, 0, R * 1.08);
    cx.strokeStyle = 'rgba(241,220,200,0.3)'; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(0, 0, R * 1.08, 0, Math.PI * 2); cx.stroke();
  }
  cx.rotate(rot);
  cx.drawImage(C.base, -R, -R, 2 * R, 2 * R);
  const a0 = cx.globalAlpha;
  for (let i = 0; i < 6; i++) {
    const k = i < lit ? (full ? 0.85 + 0.15 * fl : 0.9) : (i === lit && part > 0.02 ? 0.3 * part : 0);
    if (k > 0) { cx.globalAlpha = a0 * k; cx.drawImage(C.lit[i], -R, -R, 2 * R, 2 * R); }
  }
  cx.globalAlpha = a0; cx.restore();
}
function heartPath(x, y, s) { cx.beginPath(); cx.moveTo(x, y + s * 0.9); cx.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.7, y - s * 1.1, x, y - s * 0.35); cx.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); cx.closePath(); }
function drawHUD(hud) { // hearts and the shuriken top left, the counts top right, the night's clock as a thin line along the top; all inside the safe area
  const { l, r, t } = hud;
  for (let i = 0; i < 3; i++) {
    const x = l + 14 + i * 28, y = t + 16, pop = S.heartPop[i];
    const fp = S.pw ? (now - S.pw.fill[i]) / T.power.heart.pop : 9, fs = fp >= 0 && fp < 1 ? 1 + 0.45 * Math.sin(Math.PI * fp) * (1 - fp) : 1; // v0.18: a heart taken swells as it fills
    if (i < S.lives && S.pw && S.pw.fly.some((f) => f.slot === i)) { cx.strokeStyle = RED; cx.lineWidth = 1.8; cx.globalAlpha = 0.55 + 0.25 * Math.sin(now * 9); cx.setLineDash([3, 3]); heartPath(x, y, 9); cx.stroke(); cx.setLineDash([]); cx.globalAlpha = 1; } // v0.18.1: counted, its spark still on the way: an outline
    else if (i < S.lives) { cx.fillStyle = RED; cx.strokeStyle = PAPER; cx.lineWidth = 1.8; heartPath(x, y, 9 * fs); cx.fill(); cx.stroke(); if (fs > 1) { cx.save(); cx.globalAlpha = 1 - fp; cx.strokeStyle = '#ff5a5e'; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, 9 + 22 * easeOut(fp), 0, 7); cx.stroke(); cx.restore(); } }
    else {
      cx.fillStyle = 'rgba(241,232,212,0.12)'; heartPath(x, y, 9); cx.fill();
      if (pop > 0 && pop < 0.7) { cx.save(); cx.globalAlpha = 1 - pop / 0.7; cx.fillStyle = RED; for (let k = 0; k < 5; k++) { const a = k * 1.26 + 0.4, d = pop * 70; cx.fillRect(x + Math.cos(a) * d - 3, y + Math.sin(a) * d + pop * pop * 90 - 3, 6, 6); } cx.restore(); }
    }
  }
  const sx = l + 28, sy = t + 66, ready = !S.pk && S.focus >= 1, pu = 0.5 + 0.5 * Math.sin(now * 3.5);
  shuriken(sx, sy, 24 * (ready ? 1 + 0.07 * pu : 1)); // v0.37: full, it is a button: it pulses (v0.38: in the duel too)
  if (ready) {
    const g = clamp((now - S.readyAt) / 0.25, 0, 1);
    cx.strokeStyle = `rgba(255,255,255,${(0.35 + 0.4 * pu) * g})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(sx, sy, 24 * (1.35 + 0.25 * pu), 0, Math.PI * 2); cx.stroke();
    cx.fillStyle = `rgba(255,250,235,${0.7 + 0.3 * pu})`; cx.font = 'bold 11px system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(T.bt.shu.word, sx, sy + T.bt.shu.below);
  }
  cx.textAlign = 'right'; cx.textBaseline = 'middle'; // v0.10: no score and no best on the screen; who fell and who went home
  if ((S.kills || S.disarms) && !S.duel) { cx.font = 'bold 11px system-ui,sans-serif'; cx.globalAlpha = 0.75; cx.fillStyle = PAPER; cx.fillText(`${inkNight() ? 'marked' : 'fell'} ${S.kills} · went home ${S.disarms}`, r - 4 - (T.pause.w + 8) / ((play.view && play.view.s) || 1), t + 16); cx.globalAlpha = 1; } // v0.11: left of the pause button
  if (!S.duel) incense(t + 10); // v0.4 B1: the night running out, a stick of incense along the top
  p2Hud(hud); // v0.38
  cx.textAlign = 'center';
}
function drawBTHud(hud) {
  const pk = S.pk; if (!pk || pk.ph === 'in' || pk.ph === 'fall') return;
  // the count sits high, just under the night's clock, above the highest leap (a beam runner's head stays below y 60)
  let d = 0; for (const m of pk.marks) if (m.k === 'dis') d++;
  const n = pk.marks.length, all = d >= pk.total, txt = `disarmed ${d} · ${inkNight() ? 'marked' : 'cut'} ${n - d} of ${pk.total}`, y = hud.t + 24;
  cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = 'bold 19px Georgia,serif';
  cx.lineJoin = 'round'; cx.lineWidth = 6; cx.strokeStyle = 'rgba(8,8,16,0.8)'; cx.strokeText(txt, MX, y); cx.fillStyle = all ? '#fff4cf' : PAPER; cx.fillText(txt, MX, y);
  cx.restore();
  if (pk.ph === 'draw') { // v0.11: the seconds left: a ring round the fingertip shrinks, and a thin line under the count
    const l = S.trail[S.trail.length - 1], rem = btLeft();
    if (S.down && l) { cx.strokeStyle = rem < 0.25 ? 'rgba(255,110,100,0.9)' : 'rgba(255,216,138,0.8)'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(l.x, l.y, 9 + 17 * rem, 0, Math.PI * 2); cx.stroke(); }
    cx.fillStyle = 'rgba(241,232,212,0.2)'; cx.fillRect(MX - 50, y + 17, 100, 3); cx.fillStyle = rem < 0.25 ? '#ff7a70' : '#ffd88a'; cx.fillRect(MX - 50, y + 17, 100 * rem, 3);
  }
  for (const c of pk.clangs) { const a = clamp(1 - (now - c.t) / 1.2, 0, 1); if (a <= 0) continue; cx.globalAlpha = a; line([[c.x - 9, c.y - 9], [c.x + 9, c.y + 9]], 3, '#fff'); line([[c.x + 9, c.y - 9], [c.x - 9, c.y + 9]], 3, '#fff'); cx.globalAlpha = 1; }
}
// ---------- the call-outs and the chain (A4): hand-built block lettering (the designer's pick from sketches/ronin-callouts/, chain style 1).
// Each glyph is centre-line strokes on a 0..w by 0..1 cell, drawn thick with square caps and mitred joins.
const GL = {};
const defG = (ch, w, d) => { GL[ch] = { w, subs: d.split(/(?=M)/).map((q) => ({ closed: /Z/.test(q), pts: (q.match(/-?\d*\.?\d+/g) || []).map(Number).reduce((a, v, i) => { if (i % 2) a[a.length - 1].push(v); else a.push([v]); return a; }, []) })) }; };
[['A', 0.8, 'M0,1 L.4,0 L.8,1 M.15,.68 L.65,.68'], ['C', 0.8, 'M.8,.2 L.62,0 L.2,0 L0,.2 L0,.8 L.2,1 L.62,1 L.8,.8'], ['D', 0.8, 'M0,1 L0,0 L.5,0 L.8,.25 L.8,.75 L.5,1 Z'],
  ['E', 0.72, 'M.72,0 L0,0 L0,1 L.72,1 M0,.5 L.55,.5'], ['F', 0.7, 'M.7,0 L0,0 L0,1 M0,.5 L.52,.5'], ['H', 0.8, 'M0,0 L0,1 M.8,0 L.8,1 M0,.5 L.8,.5'], ['I', 0.12, 'M0,0 L0,1'],
  ['K', 0.8, 'M0,0 L0,1 M.8,0 L0,.6 M.25,.46 L.8,1'], ['L', 0.7, 'M0,0 L0,1 L.7,1'], ['M', 0.95, 'M0,1 L0,0 L.475,.7 L.95,0 L.95,1'], ['N', 0.8, 'M0,1 L0,0 L.8,1 L.8,0'],
  ['P', 0.8, 'M0,1 L0,0 L.55,0 L.8,.2 L.8,.4 L.55,.6 L0,.6'], ['R', 0.8, 'M0,1 L0,0 L.55,0 L.8,.2 L.8,.4 L.55,.58 L0,.58 M.42,.58 L.8,1'],
  ['S', 0.8, 'M.8,.15 L.62,0 L.2,0 L0,.18 L0,.34 L.2,.5 L.6,.5 L.8,.66 L.8,.84 L.62,1 L.2,1 L0,.85'], ['T', 0.9, 'M0,0 L.9,0 M.45,0 L.45,1'], ['Y', 0.8, 'M0,0 L.4,.52 L.8,0 M.4,.52 L.4,1'],
  ['!', 0.1, 'M0,0 L0,.62 M0,.9 L0,1'], ['0', 0.72, 'M.18,0 L.54,0 L.72,.18 L.72,.82 L.54,1 L.18,1 L0,.82 L0,.18 Z'], ['1', 0.5, 'M0,.22 L.32,0 L.32,1'],
  ['2', 0.72, 'M0,.2 L.2,0 L.54,0 L.72,.2 L.72,.4 L0,1 L.76,1'], ['3', 0.72, 'M0,.15 L.18,0 L.54,0 L.72,.18 L.72,.32 L.52,.5 L.2,.5 M.52,.5 L.72,.68 L.72,.82 L.54,1 L.18,1 L0,.85'],
  ['4', 0.76, 'M.55,1 L.55,0 L0,.68 L.76,.68'], ['5', 0.72, 'M.7,0 L.05,0 L0,.46 L.45,.4 L.72,.6 L.72,.82 L.54,1 L.18,1 L0,.84'],
  ['6', 0.72, 'M.68,.12 L.52,0 L.18,0 L0,.18 L0,.82 L.18,1 L.54,1 L.72,.82 L.72,.62 L.54,.45 L.18,.45 L0,.6'], ['7', 0.72, 'M0,0 L.72,0 L.25,1'],
  ['8', 0.72, 'M.18,0 L.54,0 L.7,.15 L.7,.33 L.54,.48 L.18,.48 L.02,.33 L.02,.15 Z M.18,.48 L0,.64 L0,.84 L.18,1 L.54,1 L.72,.84 L.72,.64 L.54,.48'],
  ['9', 0.72, 'M.04,.88 L.2,1 L.54,1 L.72,.82 L.72,.18 L.54,0 L.18,0 L0,.18 L0,.38 L.18,.55 L.54,.55 L.72,.4'], ['+', 0.6, 'M0,.55 L.6,.55 M.3,.25 L.3,.85'],
  ['B', 0.8, 'M0,1 L0,0 L.55,0 L.75,.15 L.75,.33 L.55,.48 L0,.48 M.55,.48 L.8,.64 L.8,.84 L.6,1 L0,1'], ['G', 0.8, 'M.8,.2 L.62,0 L.2,0 L0,.2 L0,.8 L.2,1 L.62,1 L.8,.8 L.8,.55 L.45,.55'],
  ['O', 0.8, 'M.2,0 L.6,0 L.8,.2 L.8,.8 L.6,1 L.2,1 L0,.8 L0,.2 Z'], ['U', 0.8, 'M0,0 L0,.8 L.2,1 L.6,1 L.8,.8 L.8,0'], ['V', 0.8, 'M0,0 L.4,1 L.8,0'], ['W', 1, 'M0,0 L.24,1 L.5,.35 L.76,1 L1,0'],
  ['.', 0.2, 'M.1,.88 L.1,1'], ['x', 0.62, 'M0,.4 L.62,1 M.62,.4 L0,1'], [' ', 0.32, '']].forEach((g) => defG(...g));
const PALE = '#fdf0e1';
// the call-outs (style D, the designer's pick): the word in small brushed capitals, pale for a kill, gold for a disarm, with one short brushed
// underline laid along the cut; by the fighter, about half a second, then it fades like ink drying. Each word is brushed once into a canvas.
const CAP = { past: T.scene.words.cap, caption: T.scene.caption.cap, cut: 15, mark: 15, behead: 15, butcher: 17, parry: 15, deflect: 15, disarm: 20, lvl: 26 };
const callLife = (c) => (c.kind === 'disarm' || c.kind === 'butcher' ? T.call.life * 1.25 : T.call.life);
const hsh = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const nzz = (seed, x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hsh(seed * 57.3 + i) * (1 - u) + hsh(seed * 57.3 + i + 1) * u; };
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function resamp(pts, step) {
  const out = [{ x: pts[0][0], y: pts[0][1], s: 0 }]; let acc = 0, next = step;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (acc + d >= next) { const u = (next - acc) / d; out.push({ x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, s: next }); next += step; } acc += d; }
  const L = out[out.length - 1].s || 1;
  out.forEach((p, i) => { const a = out[Math.max(0, i - 3)], b = out[Math.min(out.length - 1, i + 3)], dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1; p.nx = -dy / m; p.ny = dx / m; p.t = p.s / L; });
  return out;
}
// one dry brush stroke: bristle lines of uneven weight and ragged edges, a wet start, drying toward the tail
function bristles(g, P, W, seed, tones, o) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < o.nb; i++) {
    const off = ((i + 0.5) / o.nb) * 2 - 1, thr = 0.3 + 0.75 * hsh(seed + i * 7.7) + Math.abs(off) * 0.4, cm = 0.15 + 0.85 * hsh(seed + i * 1.9);
    g.strokeStyle = lc(tones[0], tones[1], cm * (1 - Math.abs(off) * 0.3)); g.globalAlpha = Math.min(1, 0.8 + 0.4 * hsh(seed + i * 5.3)); g.lineWidth = Math.max(1, (W / o.nb) * 2.2);
    let down = false; g.beginPath();
    for (const q of P) {
      const t = q.t, w = W * (0.7 + 0.3 * Math.pow(Math.sin(Math.PI * (0.04 + 0.92 * t)), 0.5)) * (0.82 + 0.36 * nzz(seed * 3.1, q.s / o.ws)) * (1 - 0.85 * sst(o.taper, 1, t));
      const D = o.base + sst(o.dry0, 1, t) * o.dryAmt, vis = nzz(seed + i * 13.7, q.s / o.ds) + (t < 0.06 ? 0.5 : 0) > D * thr * 1.6;
      const e = (nzz(seed + i * 3.3, q.s / 12) - 0.5) * w * 0.22 * Math.abs(off), d = off * w / 2 + e, x = q.x + q.nx * d, y = q.y + q.ny * d;
      if (vis) { if (!down) { g.moveTo(x, y); down = true; } else g.lineTo(x, y); } else down = false;
    }
    g.stroke();
  }
  g.restore();
}
const SS = 4, INK = {};
function inkWord(k, str, tone, ticks = 0, empty = 0) { // the word's glyph skeletons, each stroke brushed; a steady hand (little jitter) so it reads as a brush, not a handwriting font
  const key = k + str + tone + ticks + '/' + empty; return INK[key] || (INK[key] = inkMake(k, str, tone, ticks, empty));
}
function inkMake(k, str, tone, ticks = 0, empty = 0) { // v0.45: made and not kept: the story's long lines are let go with their panel
  const cap = CAP[k], sx = 0.8, tr = 0.28, sl = 0.1, r = makeRng(5 + str.length), paths = []; let pen = 0;
  for (const ch of str) {
    const q = GL[ch] || GL[' '], lw = q.w * sx * cap, wk = 0.9 + r() * 0.2, dy = (r() - 0.5) * cap * 0.03;
    for (const sb of q.subs) { if (sb.pts.length < 2) continue; const pts = sb.pts.map(([u, v]) => { const y = (v - 0.5) * cap + dy; return [pen + lw / 2 + (u - q.w / 2) * sx * cap - sl * y, y]; }); if (sb.closed) pts.push(pts[0].slice()); paths.push({ pts, wk }); }
    pen += lw + tr * cap;
  }
  for (let i = 0; i < ticks; i++) { const x = pen + cap * (0.3 + 0.95 * i); paths.push({ pts: [[x, cap * 0.02], [x + cap * 0.24, cap * 0.45], [x + cap * 0.75, -cap * 0.62]], wk: 1.2 }); } // v0.10: its weight, one or two brushed ticks
  for (let i = ticks; i < ticks + empty; i++) { const x = pen + cap * (0.3 + 0.95 * i); paths.push({ pts: [[x, cap * 0.02], [x + cap * 0.24, cap * 0.45], [x + cap * 0.75, -cap * 0.62]], wk: 0.55, empty: true }); } // v0.24: a place still to fill
  if (ticks + empty) pen += cap * (0.3 + 0.95 * (ticks + empty));
  const w = pen - tr * cap; paths.forEach((p) => p.pts.forEach((q) => { q[0] -= w / 2; }));
  const cw = Math.ceil((w + cap) * SS), chh = Math.ceil(cap * 2 * SS), c = document.createElement('canvas'); c.width = cw; c.height = chh;
  const g = c.getContext('2d'); g.translate(cw / 2, chh / 2); g.scale(SS, SS);
  const tones = tone || (k === 'disarm' ? ['#c99a3a', '#f4dc94'] : ['#e8c3ab', '#fff6ea']);
  paths.forEach((p, i) => bristles(g, resamp(chaikin(p.pts, 1), 0.3), cap * 0.25 * p.wk, 31 + i * 7, p.empty ? ACT_INK.none : tones, { nb: 8, ws: 3.5, ds: 2.6, dry0: 0.8, dryAmt: 0.45, taper: 0.9, base: 0.02 }));
  return { c, w, cap, W: cw / SS, H: chh / SS };
}
function inkLine(k, len, tone) {
  const key = 'u' + k + Math.round(len) + tone; if (INK[key]) return INK[key];
  const th = CAP[k] * 0.3, c = document.createElement('canvas'); c.width = Math.ceil((len + 20) * SS); c.height = Math.ceil(th * 3 * SS); const g = c.getContext('2d'); g.translate(10 * SS, c.height / 2); g.scale(SS, SS);
  const pts = chaikin([[0, 0.8], [len * 0.3, -0.5], [len * 0.7, 0.4], [len, -0.6]], 3), tones = tone || (k === 'disarm' ? ['#b98a2f', '#e8c36a'] : ['#cfae98', '#f6e4d2']);
  bristles(g, resamp(pts, 0.3), th * 0.8, 77 + Math.round(len), tones, { nb: 6, ws: 8, ds: 3, dry0: 0.3, dryAmt: 1.1, taper: 0.55, base: 0.08 });
  return (INK[key] = { c, W: c.width / SS, H: c.height / SS });
}
function placeCall(x, y, w) { // clear of the ronin and of every weapon hand on the roof
  const hands = S.fighters.map(handW).filter(Boolean), onRonin = (x, y) => Math.abs(x - RX) < w / 2 + 40 && y > GY - 165;
  const clash = (x, y) => onRonin(x, y) || hands.some((h) => Math.abs(h[0] - x) < w / 2 + T.hand.r && Math.abs(h[1] - y) < 14 + T.hand.r);
  for (let k = 0; k < 6 && clash(x, y); k++) { if (onRonin(x, y)) x = RX + (x < RX ? -1 : 1) * (w / 2 + 44); else y -= 22; }
  return [clamp(x, VL + w / 2 + 8, VR - w / 2 - 8), clamp(y, 70, GY - 20)];
}
// v0.10: the ink an act's word takes: pale toward void, red toward fire, grey when it moves nothing (the lesson and a kunai cut keep theirs)
const ACT_INK = { void: ['#d9d3d0', '#ffffff'], fire: ['#b8121e', '#ff4c4c'], none: ['#5e585b', '#8f888b'] };
const actInk = (kind, mv) => (kind === 'mark' ? INK_CALL : mv == null || kind === 'deflect' ? null : ACT_INK[mv > 0 ? 'void' : mv < 0 ? 'fire' : 'none']); // v0.12: MARKED in black ink, no tick
function callout(kind, x, y, pts, delay = 0, mv = null) {
  const tone = actInk(kind, mv), ticks = tone ? Math.abs(mv) : 0, str = WORD[kind], w = inkWord(kind, str, tone, ticks).w + 10;
  const busy = S.calls.filter((c) => Math.abs(c.x - x) < w && c.age < callLife(c) * 0.6).length;
  let a = wrapA(cutAng); if (a > Math.PI / 2) a -= Math.PI; else if (a < -Math.PI / 2) a += Math.PI; // the cut's line, either way along it
  const [px, py] = placeCall(x, y - busy * 24, w);
  const c = { kind, str, x: px, y: py, pts, ang: clamp(a, -1, 1), age: -delay, tone, ticks }; S.calls.push(c); return c;
}
function drawCalls() {
  for (const c of S.calls) {
    const age = c.age; if (age < 0) continue;
    const life = callLife(c), f = age * 24, I = inkWord(c.kind, c.str, c.tone, c.ticks, c.empty), dry = life * 0.5; // f: frames of the sketch (24 a second)
    const al = age < life - dry ? 1 : clamp(1 - (age - (life - dry)) / dry, 0, 1), u = clamp((f + 1) / 3, 0, 1), sc = f < 1 ? 1.12 : f < 2 ? 1.04 : 1, rot = c.ang * 0.18;
    cx.save(); cx.translate(c.x + (c.empty ? (I.W - inkWord(c.kind, c.str, c.tone, c.t0).W) / 2 : 0), c.y); cx.rotate(rot); cx.scale(sc, sc); cx.globalAlpha = al; // v0.24: the word stays where it was as its places grow
    cx.save(); cx.beginPath(); cx.rect(-I.W / 2, -I.H / 2, I.W * u, I.H); cx.clip(); // the brush lays the word down left to right
    cx.shadowColor = c.kind === 'mark' ? 'rgba(246,207,186,0.85)' : 'rgba(10,7,9,0.95)'; cx.shadowBlur = 5 * DS; cx.drawImage(I.c, -I.W / 2, -I.H / 2, I.W, I.H); cx.shadowBlur = 2 * DS; cx.drawImage(I.c, -I.W / 2, -I.H / 2, I.W, I.H); cx.restore(); // v0.12: black ink takes a pale glow
    {
      const len = I.w * 0.92, U = inkLine(c.kind, len, c.tone), u2 = clamp((f - 1) / 3.5, 0, 1);
      if (u2 > 0) { cx.save(); cx.translate(0, I.cap * 0.78 + 1); cx.rotate(c.ang * 0.5 - rot); cx.beginPath(); cx.rect(-len / 2 - 10, -U.H, (len + 20) * u2, U.H * 2); cx.clip(); cx.shadowColor = 'rgba(10,7,9,0.9)'; cx.shadowBlur = 4 * DS; cx.drawImage(U.c, -len / 2 - 10, -U.H / 2, U.W, U.H); cx.restore(); }
    }
    cx.restore();
  }
}
// v0.10: crossing a level names it top centre, where the chain numeral was: the seal's name brushed in its colour, a beat, then it fades.
// When the number crosses from one side of 0 to the other, the word last shown breaks with the chain's old shatter.
const LV_NAME = { '-3': 'fire', '-2': 'blood', '-1': 'sword', 0: 'earth', 1: 'wind', 2: 'light', 3: 'void' };
const LV_INK = { '-3': ['#ff5a2a', '#ffb070'], '-2': ['#a80f1c', '#e0303a'], '-1': ['#c81e28', '#ff5a52'], 0: ['#1a1214', '#3a2c30'], 1: ['#cfc8c4', '#f4eeea'], 2: ['#f6ecdc', '#ffffff'], 3: ['#ffffff', '#fffbe8'] };
const LV_GLOW = { '-3': 'rgba(255,90,30,0.7)', '-2': 'rgba(10,7,9,0.95)', '-1': 'rgba(10,7,9,0.95)', 0: 'rgba(246,207,186,0.85)', 1: 'rgba(10,7,9,0.9)', 2: 'rgba(255,246,230,0.6)', 3: 'rgba(255,250,235,0.9)' };
function levelCross(to) {
  S.lvShown = to; S.lvName = { lv: to, t: now }; S.lvLast = to;
}
function sideCheck() { // the number has crossed 0: the word last shown breaks
  const sd = Math.sign(S.bal); if (!sd) return; if (S.side && sd !== S.side && S.lvLast != null) { S.lvBreak = { lv: S.lvLast, t: now }; S.lvName = null; } S.side = sd;
}
const lvWord = (lv) => inkWord('lvl', LV_NAME[lv].toUpperCase(), LV_INK[lv]);
const LVY = 44, LVD = { top: 0 }; // the name's centre below the HUD's top; for the checks, the top of its ink
function drawLevelName(hud) {
  const pk = S.pk; if (pk && pk.ph !== 'fall') return;
  const y = hud.t + LVY, B = T.balance.name; LVD.top = y - CAP.lvl / 2; const high = S.fighters.some((e) => !e.dead && e.y < GY - 60 && Math.abs(e.x - MX) < 110); // a fighter on the higher roof behind it: it steps back
  cx.save(); if (high) cx.globalAlpha = 0.35;
  const br = S.lvBreak, q = br ? (now - br.t) * 15 : 99; // q: the break's age in frames of the sketch (15 a second)
  if (q < 16) { // shattered: triangles of the word fly apart, a pale ring
    const I = lvWord(br.lv), Wd = I.W, Ht = I.H, r = makeRng(9), cols = 8, rows = 3, cw = Wd / cols, rh = Ht / rows, J = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) J.push([i * cw + (i && i < cols ? (r() - 0.5) * cw * 0.6 : 0), j * rh + (j && j < rows ? (r() - 0.5) * rh * 0.6 : 0)]);
    const rr = makeRng(21), al0 = cx.globalAlpha;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const A = J[j * (cols + 1) + i], Bq = J[j * (cols + 1) + i + 1], Cc = J[(j + 1) * (cols + 1) + i], D = J[(j + 1) * (cols + 1) + i + 1];
      for (const t of [[A, Bq, Cc], [Bq, D, Cc]]) {
        const gx = (t[0][0] + t[1][0] + t[2][0]) / 3, gy = (t[0][1] + t[1][1] + t[2][1]) / 3, sp = 0.5 + rr() * 1.1, vx = (gx - Wd / 2) * 0.13 * sp + (rr() - 0.5) * 2, vy = (gy - Ht / 2) * 0.2 * sp - 2 - rr() * 3, w = (rr() - 0.5) * 0.35;
        const al = q < 8 ? 1 : Math.max(0, 1 - (q - 8) / 8); if (al <= 0) continue;
        cx.save(); cx.globalAlpha = al0 * al; cx.translate(MX - Wd / 2 + gx + vx * q, y - Ht / 2 + gy + vy * q + 0.55 * q * q); cx.rotate(w * q); cx.translate(-gx, -gy);
        cx.beginPath(); cx.moveTo(t[0][0], t[0][1]); cx.lineTo(t[1][0], t[1][1]); cx.lineTo(t[2][0], t[2][1]); cx.closePath(); cx.clip();
        cx.shadowColor = LV_GLOW[br.lv]; cx.shadowBlur = 4 * DS; cx.drawImage(I.c, 0, 0, Wd, Ht); cx.restore();
      }
    }
    if (q < 3) { cx.globalAlpha = al0 * (0.8 - q * 0.25); cx.strokeStyle = PALE; cx.lineWidth = 2; cx.beginPath(); cx.arc(MX, y, 30 + q * 22, 0, 7); cx.stroke(); }
    cx.restore(); return;
  }
  const N = S.lvName, age = N ? now - N.t : 99; if (age > B[0] + B[1] + B[2]) { cx.restore(); return; }
  const I = lvWord(N.lv), u = clamp(age / B[0], 0, 1), al = 1 - clamp((age - B[0] - B[1]) / B[2], 0, 1), sc = age < 0.08 ? 1.12 : 1;
  cx.globalAlpha *= al; cx.translate(MX, y); cx.scale(sc, sc);
  cx.beginPath(); cx.rect(-I.W / 2, -I.H / 2, I.W * u, I.H); cx.clip(); // the brush lays the name down left to right
  cx.shadowColor = LV_GLOW[N.lv]; cx.shadowBlur = (N.lv > 1 || N.lv === -3 ? 9 : 5) * DS; cx.drawImage(I.c, -I.W / 2, -I.H / 2, I.W, I.H); cx.shadowBlur = 2 * DS; cx.drawImage(I.c, -I.W / 2, -I.H / 2, I.W, I.H);
  cx.restore();
}
function drawNoBlood() { // every hand on the roof touched in one bullet time, nobody cut: a pale flash and the words
  const k = (now - S.noBlood) / 1.8; if (k < 0 || k > 1) return;
  cx.fillStyle = `rgba(255,250,244,${0.6 * clamp(1 - k / 0.22, 0, 1)})`; cx.fillRect(VL - 10, VT - 10, VR - VL + 20, VB - VT + 20);
  cx.save(); cx.globalAlpha = clamp(1 - (k - 0.55) / 0.45, 0, 1) * clamp(k / 0.06, 0, 1); cx.translate(MX, 128 - 10 * ease(clamp(k / 0.5, 0, 1)));
  cx.font = 'italic bold 44px Georgia,serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = 6; cx.strokeStyle = 'rgba(20,4,10,0.85)'; cx.strokeText('no blood', 0, 0); cx.fillStyle = '#fffaf2'; cx.fillText('no blood', 0, 0);
  cx.restore();
}
function drawFloats() {
  for (const f of S.floats) {
    if (f.delay > 0) continue; const t = f.age / f.max;
    if (f.star) { cx.fillStyle = `rgba(255,255,255,${1 - t})`; star(f.x, f.y, 20 * (1 - t) + 6); continue; }
    if (f.ring) { const m = f.big || 0; cx.strokeStyle = f.pale ? `rgba(255,246,236,${1 - t})` : `rgba(255,120,110,${1 - t})`; cx.lineWidth = 3 + 1.5 * m; cx.beginPath(); cx.arc(f.x, f.y, 10 + 40 * (1 + 0.5 * m) * easeOut(t), 0, Math.PI * 2); cx.stroke(); if (m > 0) { cx.fillStyle = `rgba(255,250,240,${0.35 * m * (1 - t)})`; cx.fill(); } continue; }
  }
}
function ronPos() { // where the ronin is in the replay: along stroke i, then back to his place
  const pk = S.pk; if (!pk || pk.ph !== 'zip') return null;
  const St = pk.strokes, n = St.length;
  if (pk.t < pk.zipT) { const i = Math.min(n - 1, Math.floor(pk.t / pk.per)), q = clamp((pk.t - i * pk.per) / pk.per, 0, 1), a = pathAt(St[i].pts, q * St[i].len); return { x: clamp(a[0], 14, W - 14), y: a[1] + 50, ang: a[2], prog: q, si: i, out: true }; }
  const last = St[n - 1].pts, end = last[last.length - 1], p = ease((pk.t - pk.zipT) / 0.12), ex = clamp(end[0], 14, W - 14), ey = end[1] + 50;
  return { x: lerp(ex, RX, p), y: lerp(ey, GY, p), ang: Math.atan2(GY - ey, RX - ex) };
}
function drawReplay(rp) { // the blade trails of every stroke so far, his afterimages, then the ronin
  const pk = S.pk, St = pk.strokes;
  St.forEach((s, i) => {
    const q = clamp((pk.t - i * pk.per) / pk.per, 0, 1); if (q <= 0) return; const age = pk.t - (i + 1) * pk.per, k = q < 1 ? 1 : clamp(1 - age / 0.3, 0, 1); if (k <= 0) return;
    for (const [w, c] of [[30, `rgba(255,70,70,${0.3 * k})`], [10, `rgba(224,36,44,${0.95 * k})`], [4.5, `rgba(255,255,255,${k})`]]) {
      cx.strokeStyle = c; cx.lineWidth = w; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.beginPath(); for (let j = 0; j <= 48; j++) { const a = pathAt(s.pts, s.len * q * j / 48); j ? cx.lineTo(a[0], a[1]) : cx.moveTo(a[0], a[1]); } cx.stroke();
    }
  });
  if (ART.ron.ok) { // the painted dash: red ghosts along the stroke, then him, the blade along it
    if (rp.out) { const s = St[rp.si]; for (let k = 5; k >= 1; k--) { const a = pathAt(s.pts, clamp(rp.prog - k * 0.1, 0, 1) * s.len); drawRonPaint(dashGeom(clamp(a[0], 14, W - 14), a[1], a[2]), { ghost: 0.2 * (6 - k) / 5 }); } }
    const G = dashGeom(rp.x, rp.y - 50, rp.ang); drawRonPaint(G); drawRonKatana(G, 0); return;
  }
  if (rp.out) { const s = St[rp.si]; for (let k = 5; k >= 1; k--) { const a = pathAt(s.pts, clamp(rp.prog - k * 0.1, 0, 1) * s.len); drawRonin(clamp(a[0], 14, W - 14), a[1] + 50, dashOpts(a[2], { ghost: 0.2 * (6 - k) / 5 })); } }
  drawRonin(rp.x, rp.y, dashOpts(rp.ang));
}
// ---------- the screen: the stage scaled to fit, centred, and the world drawn out to every edge
function fit(E) {
  const s = Math.min(E.w / W, E.h / H), ox = (E.w - W * s) / 2, oy = (E.h - H * s) / 2, sf = E.safe;
  VL = -ox / s; VR = (E.w - ox) / s; VT = -oy / s; VB = (E.h - oy) / s;
  const v = { s, ox, oy, hud: { l: VL + Math.max(12, (sf.left + 10) / s), r: VR - Math.max(12, (sf.right + 10) / s), t: VT + Math.max(10, (sf.top + 8) / s) } }, b = shuRect(E, v);
  SHUB = [(b.x - ox) / s, (b.y - oy) / s, (b.x + b.w - ox) / s, (b.y + b.h - oy) / s];
  const b2 = p2Rect(E, v); SHUB2 = [(b2.x - ox) / s, (b2.y - oy) / s, (b2.x + b2.w - ox) / s, (b2.y + b2.h - oy) / s]; // v0.38
  return v;
}
const toStage = (v, p) => ({ x: (p.x - v.ox) / v.s, y: (p.y - v.oy) / v.s });
function drawScene(ctx, E, v) {
  cx = ctx; const pk = S.pk; DS = v.s * E.dpr;
  IV = pk ? (pk.ph === 'in' ? ease(pk.t / T.bt.ramp) : (pk.ph === 'fall' ? ease(1 - pk.t / 0.9) : 1)) : (S.duel ? duelIV() : 0); // v0.30: the duel's slowed time looks as bullet time does
  RIMC = IV > 0.01 ? lc('#f6cfba', BTL.rim, IV) : '#f6cfba';
  const sk = S.shake > 0.3 ? [(Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake] : [0, 0];
  let hazed = null; // v0.46: the place with its haze on it
  if (IV <= 0 || IV >= 1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, sk[0] * v.s * E.dpr, sk[1] * v.s * E.dpr); const wl = worldLayer(E, v, IV >= 1); hazed = demonWorld(E, v, wl); ctx.drawImage(hazed || wl, 0, 0); ctx.restore(); }
  ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.translate(sk[0], sk[1]);
  if (IV > 0 && IV < 1) { drawWorld(); if (NT.twist === 'shadow') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(shadeLayer(E, v), 0, 0); ctx.restore(); } } // v0.6, 影: the dark over the live world
  if (!hazed) demonHaze(E, v, demonHazeK()); // v0.46: over the place, under all that moves in it
  drawPlace(); // v0.6: the night's lanterns, banners and wind
  mercySky(RX + S.rn.x + S.rstep); // v0.10
  demonShadows(); demonAhead(); // v0.46
  for (const d of S.decals) blot(d);
  const rp = ronPos(), hurtOn = S.hurtT > 0 && Math.floor(now * 20) % 2 === 0, rx = RX + S.rn.x + S.rstep, o = S.rn.o;
  if (!rp) { cx.fillStyle = `rgba(5,5,12,${0.42 * kneelA()})`; cx.beginPath(); cx.ellipse(rx, GY + 3, 17 * K, 4.5 * K, 0, 0, Math.PI * 2); cx.fill(); }
  const ka = kneelA(); if (!rp && ka < 1) drawKneel(1 - ka); // v0.12: night 1 begins with him kneeling at his painting
  if (!rp && o) { cx.save(); if (hurtOn) cx.globalAlpha = 0.4; cx.globalAlpha *= ka; if (ART.ron.ok) { if (!eatPose(S.rn)) drawRonStanding(S.rn, o); } else if (ART.ron.bad) drawRonin(rx, GY, Object.assign({}, o, { noBlade: true })); cx.restore(); } // v0.38: eatPose while he eats a heart
  const tellRing = (e) => { if (e.state !== 'tell') return; const tp = clamp(e.st / e.wt, 0, 1); cx.strokeStyle = IV > 0.5 ? `rgba(255,60,70,${0.3 + 0.5 * tp})` : `rgba(255,226,210,${0.3 + 0.5 * tp})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(e.x, midY(e), (34 * (1 - tp) + 14) * e.sc / K * 1.1, 0, Math.PI * 2); cx.stroke(); };
  const fs = S.fighters.slice().sort((a, b) => a.y - b.y);
  for (let i = 0; i < fs.length;) {
    const n = darkRun(fs, i, E, v); // v0.6, 影: in the dark, darkened from outside (v0.11.1: a run of them at once)
    if (n) { for (let k = i; k < i + n; k++) tellRing(fs[k]); i += n; } else { drawFighter(fs[i]); tellRing(fs[i++]); }
  }
  if (S.duel) duelWorld(); // v0.30: the student, his plates, his tells, his knives, the lessons' marks
  if (NT.twist === 'shadow') drawShadow(); // v0.6, 影: the dark beyond the moonlit middle, and what still shows in it
  else if (hermOn()) hermRims(); // v0.12.1: men before the cliff and his home, lit by his lamp
  else if (placeOn()) placeRims(); // v0.14: men before the forest's trunks
  if (T.hand.show) for (const e of S.fighters) { const h = handW(e); if (!h) continue; cx.strokeStyle = '#39ff6a'; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(h[0], h[1], T.hand.r, 0, Math.PI * 2); cx.stroke(); cx.fillStyle = '#39ff6a'; disc(h[0], h[1], 1.2); }
  for (const h of S.halves) drawHalf(h);
  burnDraw(); // v0.37
  p2Front(); // v0.38: corroded armour, hanging kunai, the ring from him
  drawShots(); circlesDraw(); // v0.27: LIGHT's circles, over the men
  if (IV > 0.01) { // the night closes in slowly while the stroke is drawn
    const pr = pk ? (pk.ph === 'draw' ? clamp((pk.t - T.bt.ramp) / pk.limit, 0, 1) : (pk.ph === 'in' ? 0 : 1)) : 0, vg = IV * (0.3 + 0.7 * ease(pr));
    const inner = lerp(W * 0.95, W * 0.38, vg), r0 = inner * 0.55, g = cx.createRadialGradient(RX, GY - 90, r0, RX, GY - 90, inner * 1.25);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.8 * vg + 0.1 * IV})`); cx.fillStyle = g;
    cx.beginPath(); cx.rect(VL - 40, VT - 40, VR - VL + 80, VB - VT + 80); cx.arc(RX, GY - 90, r0, 0, Math.PI * 2); cx.fill('evenodd'); // nothing to darken inside its clear middle
  }
  drawBladeTrail();
  if (!rp && o && !hurtOn && !(S.duel && S.duel.fd)) { cx.globalAlpha = ka; if (ART.ron.ok) { if (eatOn() && ART.eat.ok) eatSword(S.rn); else drawRonBlade(S.rn, o); } else if (ART.ron.bad) drawRoninBlade(rx, GY, o); cx.globalAlpha = 1; }
  if (!rp && !pk && S.rn.exp > 0) { // the exposed ring: how long until he can cut again
    const u = S.rn.exp / S.rn.expMax, fl = 0.55 + 0.45 * (Math.sin(now * 30) > 0 ? 1 : 0.5);
    cx.strokeStyle = `rgba(255,40,52,${0.9 * fl})`; cx.lineWidth = 3.2; cx.beginPath(); cx.arc(rx, GY - 52, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); cx.stroke();
    cx.strokeStyle = 'rgba(120,120,132,0.35)'; cx.lineWidth = 1.4; cx.beginPath(); cx.arc(rx, GY - 52, 50, 0, Math.PI * 2); cx.stroke();
  }
  if (rp && !hurtOn) drawReplay(rp);
  eatHeart(S.rn); // v0.38
  drawParts(); drawSlashes();
  if (pk && (pk.ph === 'in' || pk.ph === 'draw')) {
    for (const e of S.fighters) { if (e.dead || hid(e) || !e.peak || pk.marks.some((m) => m.e === e && m.k === 'dis')) continue; const pu = 0.5 + 0.5 * Math.sin(now * 5 + e.id); cx.strokeStyle = e.marked ? 'rgba(255,74,86,0.95)' : `rgba(255,80,90,${0.22 + 0.25 * pu})`; cx.lineWidth = e.marked ? 3 : 1.5; cx.beginPath(); cx.arc(e.x, midY(e), (e.marked ? 36 : 32 + 3 * pu) * e.sc / K * 1.1, 0, Math.PI * 2); cx.stroke(); }
  }
  if (pk && (pk.ph === 'in' || pk.ph === 'draw' || pk.ph === 'rest' || pk.ph === 'zip')) { // the marks: a red line across a cut man (fading if his hand was touched after), a full pale ring on a touched hand; while time is slow, a thin ring on every weapon hand
    const a = pk.ph === 'rest' ? clamp(pk.t / 0.15, 0, 1) * 0.9 : 0.9, slow = pk.ph === 'in' || pk.ph === 'draw', gl = pk.ph === 'in' ? clamp(pk.t / T.bt.ramp, 0, 1) : 1;
    for (const m of pk.marks) {
      const e = m.e; if (e.dead || (pk.ph === 'zip' && !m.done) || m.px == null) continue;
      const fade = m.k === 'dis' ? (m.up == null ? 0 : clamp(1 - (now - m.up) / 0.35, 0, 1)) : 1; if (fade <= 0) continue;
      const ox = e.x - m.ox, oy = e.y - m.oy; cx.globalAlpha = a * fade;
      for (const l of m.lines) { const L = Math.hypot(l[2], l[3]) || 1, A = [l[0] + ox - l[2] / L * 30, l[1] + oy - l[3] / L * 30], B = [l[0] + ox + l[2] / L * 30, l[1] + oy + l[3] / L * 30]; if (inkNight()) { line([A, B], 6, INK_HI + '0.5)'); line([A, B], 3.6, SUMI); } else { line([A, B], 4.2, '#ff2a35'); line([A, B], 1.6, '#fff'); } } // v0.12: ink on night 1
      cx.globalAlpha = 1;
    }
    for (const e of S.fighters) { // v0.11: three marks on each held man, each in the colour of what it costs: his hand pale, his body red, his head deep red
      if (e.dead || !e.peak) continue; const h = handW(e), m = pk.marks.find((q) => q.e === e), dis = m && m.k === 'dis';
      const pick = m ? (dis ? 'hand' : m.kind === 'behead' ? 'head' : 'body') : null, dim = (w) => (pick && pick !== w ? 0.22 : 1) * (slow || pick === w ? gl : 0);
      if (!dis) {
        const B = chestW(e), Hd = headW(e), rb = 10 * Math.min(1.35, e.sc / K), rh = headR(e) + 2, on = (w, t) => (pick === w ? 1 + 0.6 * (1 - clamp((now - t) / 0.2, 0, 1)) : 1);
        const mk = (p, r, col, w, t) => { const al = dim(w); if (al <= 0) return; const sc = on(w, t); cx.save(); cx.globalAlpha = al; cx.shadowColor = col === SUMI ? 'rgba(251,238,221,0.95)' : 'rgba(10,7,9,0.9)'; cx.shadowBlur = 4 * DS; cx.strokeStyle = col; cx.lineWidth = pick === w ? 2.8 : 1.6; cx.beginPath(); cx.arc(p[0], p[1], r * sc, 0, Math.PI * 2); cx.stroke(); cx.fillStyle = col; cx.globalAlpha = al * (pick === w ? 0.45 : 0.18); cx.fill(); cx.restore(); };
        if (inkNight()) mk(B, rb, SUMI, 'body', m ? m.t : 0); // v0.12: the brush marks his hand and his body, never his head
        else { if (pick === 'body' || !plateCaps(e).some((c) => c.id === 'chest')) mk(B, rb, '#ff4c4c', 'body', m ? m.t : 0); if (!(figArmed(e) && (e.pl.helm || e.pl.mask))) mk(Hd, rh, '#b8121e', 'head', m ? m.ht : 0); } // a helmet or mask still on: steel, not a mark
      }
      if (!h) continue;
      if (dis) { const k = clamp((now - m.t) / 0.14, 0, 1), r = handR(e) + 18 * (1 - ease(k)); cx.save(); cx.strokeStyle = 'rgba(255,246,236,0.96)'; cx.lineWidth = 2.4; cx.beginPath(); cx.arc(h[0], h[1], r, 0, Math.PI * 2); cx.stroke(); if (k < 1) { cx.fillStyle = `rgba(255,246,236,${0.35 * (1 - k)})`; cx.fill(); } cx.restore(); }
      else if (dim('hand') > 0) { cx.strokeStyle = `rgba(255,240,228,${0.6 * dim('hand')})`; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(h[0], h[1], handR(e), 0, Math.PI * 2); cx.stroke(); }
    }
  }
  if (pk && (pk.ph === 'in' || pk.ph === 'draw')) steelLit(pk.ph === 'in' ? clamp(pk.t / T.bt.ramp, 0, 1) : 1); // over the marks: what ends it is never hidden by one
  const sr = inkNight() ? '10,7,9' : '224,36,44'; // v0.12: ink on night 1
  if (pk && pk.ph === 'rest') { const k = 1 - clamp(pk.t / 0.6, 0, 1); if (k > 0) for (const s of pk.strokes) line(s.pts, 2.2, `rgba(${sr},${0.6 * k})`); }
  else if (!pk || pk.ph !== 'zip') { if (pk && pk.ph === 'draw') for (const s of pk.acc) line(s, 2, `rgba(${sr},0.4)`); drawTrail(); }
  if (!S.over) { drawFloats(); drawCalls(); } // the end card stands alone
  if (S.tapFx && now - S.tapFx.t < 0.6) { const u = (now - S.tapFx.t) / 0.6; cx.strokeStyle = `rgba(255,58,68,${1 - u})`; cx.lineWidth = 3; cx.beginPath(); cx.arc(S.tapFx.x, S.tapFx.y, 10 + 60 * easeOut(u), 0, Math.PI * 2); cx.stroke(); }
  drawBTHud(v.hud);
  if (S.missDust > 0) { const l = S.trail[S.trail.length - 1]; if (l) { cx.globalAlpha = S.missDust; cx.fillStyle = lc(PAPER, '#a04048', IV); for (let i = 0; i < 5; i++) disc(l.x + (i - 2) * 7, l.y + Math.sin(i * 2 + now * 6) * 4 - (0.5 - S.missDust) * 20, 2.5); cx.globalAlpha = 1; } }
  cx.restore();
  ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); // full-screen flashes and the HUD, outside the shake
  if (S.redFlash > 0) { const g = cx.createRadialGradient(RX, H / 2, H * 0.3, RX, H / 2, W * 0.6); g.addColorStop(0, 'rgba(184,36,44,0)'); g.addColorStop(1, `rgba(184,36,44,${S.redFlash * 0.9})`); cx.fillStyle = g; cx.fillRect(VL - 10, VT - 10, VR - VL + 20, VB - VT + 20); }
  if (S.flash > 0) { cx.fillStyle = `rgba(255,250,235,${Math.min(1, S.flash) * (pk && pk.ph === 'rest' ? 0.15 : 0.55)})`; cx.fillRect(VL - 10, VT - 10, VR - VL + 20, VB - VT + 20); }
  drawNoBlood();
  if (!S.over && !S.lesson) { drawHUD(v.hud); drawLevelName(v.hud); }
  if (S.duel) duelHud(); // v0.30: the bars, the stage, the line of the moment // v0.7: the lesson has no hearts, score or incense; v0.18: a heart flying in
  ctx.restore();
}

// ---------- held upright: the game is played sideways. A phone on the canvas turns to show it.
const portrait = (E) => E.h > E.w;
const TURN = { key: '', ink: null };
const tcNoise = (x, seed) => { const i = Math.floor(x), f = x - i, r = (k) => { const v = Math.sin((k + seed * 17.13) * 127.1) * 43758.5453; return v - Math.floor(v); }, u = f * f * (3 - 2 * f); return r(i) * (1 - u) + r(i + 1) * u; };
function tcCurve(P, step = 1.5) { // Catmull-Rom through the points, dense
  const out = [], n = P.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)], m = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  out.push(P[n - 1]); return out;
}
function tcRound(cxm, cym, w, h, r, a0, a1) { // a rounded phone's outline from side-point a0 to a1 (going round clockwise), as dense points; a: 0 top-left corner's end ... 8 round
  const x0 = cxm - w / 2, x1 = cxm + w / 2, y0 = cym - h / 2, y1 = cym + h / 2, arc = (ex, ey, s) => Array.from({ length: 7 }, (_, i) => [ex + r * Math.cos(s + i * Math.PI / 12), ey + r * Math.sin(s + i * Math.PI / 12)]);
  const parts = [[[x0 + r, y0], [x1 - r, y0]], arc(x1 - r, y0 + r, -Math.PI / 2), [[x1, y0 + r], [x1, y1 - r]], arc(x1 - r, y1 - r, 0), [[x1 - r, y1], [x0 + r, y1]], arc(x0 + r, y1 - r, Math.PI / 2), [[x0, y1 - r], [x0, y0 + r]], arc(x0 + r, y0 + r, Math.PI)];
  const pts = parts.flat(); return pts.slice(Math.round(a0 * (pts.length - 1)), Math.round(a1 * (pts.length - 1)) + 1);
}
function tcBrush(x, pts, p, seed, o) { // one brushed stroke laid up to progress p: a loaded tip, a pressed belly, a dry tail dragging
  if (p <= 0) return;
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1], Sx = L * clamp(p, 0, 1), B = T.turn.brush, w = o.w || B.w, head = o.head || B.head, tail = o.tail || B.tail;
  const prof = (u) => 0.3 + 0.7 * Math.min(Math.sin(clamp(u / head, 0, 1) * Math.PI / 2), Math.pow(clamp((1 - u) / tail, 0, 1), 0.6));
  const a0 = x.globalAlpha; x.fillStyle = o.col || BLK;
  for (let i = 0; i < pts.length && cum[i] <= Sx; i++) {
    const u = cum[i] / L, ww = w * prof(u), a = pts[Math.min(i + 1, pts.length - 1)], b = pts[Math.max(i - 1, 0)], tx = a[0] - b[0], ty = a[1] - b[1], tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl;
    const rough = 1 - B.rough + 0.3 * tcNoise(cum[i] * 0.35, seed), off = (tcNoise(cum[i] * 0.05, seed + 3) - 0.5) * w * 0.12;
    x.globalAlpha = a0; x.beginPath(); x.arc(pts[i][0] + nx * off, pts[i][1] + ny * off, Math.max(0.4, ww / 2 * rough * 0.9), 0, 7); x.fill();
    for (let k = 0; k < B.dry; k++) { // the bristles that trail outside the core, more toward the tail
      const q = ((k + 0.5) / B.dry - 0.5) * 1.2 * ww; if (tcNoise(cum[i] * 0.09 + k * 7.7, seed + k) < 0.2 + 0.55 * u) continue;
      x.globalAlpha = a0 * 0.8; x.beginPath(); x.arc(pts[i][0] + nx * q, pts[i][1] + ny * q, Math.max(0.4, ww * 0.1), 0, 7); x.fill();
    }
  }
  x.globalAlpha = a0;
}
function tcStrokes() { // every stroke of the scroll's picture, once: its points, when it is laid, its seed
  const C = T.turn, tt = C.t, [ux, uy, uw, uh] = C.up, [sx, sy, sw, sh] = C.side, r = C.corner, strokes = [];
  strokes.push({ pts: tcRound(ux, uy, uw, uh, r, 0.02, 0.56), t: tt.up, seed: 11 }, { pts: tcRound(ux, uy, uw, uh, r, 0.52, 1.0).concat(tcRound(ux, uy, uw, uh, r, 0, 0.06)), t: [tt.up[0] + (tt.up[1] - tt.up[0]) * 0.5, tt.up[1]], seed: 12 });
  strokes.push({ pts: [[ux - uw * C.notch / 2, uy - uh / 2 + 15], [ux + uw * C.notch / 2, uy - uh / 2 + 15]], t: [tt.up[1] - 0.12, tt.up[1] + 0.1], seed: 13, w: 5, tail: 0.5 });
  const arc = tcCurve(C.arrow), e = arc[arc.length - 1], pr = arc[arc.length - 6], ang = Math.atan2(e[1] - pr[1], e[0] - pr[0]), hl = C.headLen;
  strokes.push({ pts: C.arrow, t: tt.arrow, seed: 14, w: 9, tail: 0.45 });
  strokes.push({ pts: [[e[0] + Math.cos(ang + Math.PI - C.headOpen) * hl, e[1] + Math.sin(ang + Math.PI - C.headOpen) * hl], [e[0] + Math.cos(ang + Math.PI - C.headOpen) * hl * 0.5, e[1] + Math.sin(ang + Math.PI - C.headOpen) * hl * 0.5], e, [e[0] + Math.cos(ang + Math.PI + C.headOpen) * hl * 0.5, e[1] + Math.sin(ang + Math.PI + C.headOpen) * hl * 0.5], [e[0] + Math.cos(ang + Math.PI + C.headOpen) * hl, e[1] + Math.sin(ang + Math.PI + C.headOpen) * hl]], t: tt.head, seed: 15, w: 8, head: 0.12, tail: 0.15 });
  strokes.push({ pts: tcRound(sx, sy, sw, sh, r, 0.02, 0.56), t: tt.side, seed: 16 }, { pts: tcRound(sx, sy, sw, sh, r, 0.52, 1.0).concat(tcRound(sx, sy, sw, sh, r, 0, 0.06)), t: [tt.side[0] + (tt.side[1] - tt.side[0]) * 0.5, tt.side[1]], seed: 17 });
  strokes.push({ pts: [[sx - sw / 2 + 15, sy - sh * C.notch / 2], [sx - sw / 2 + 15, sy + sh * C.notch / 2]], t: [tt.side[1] - 0.12, tt.side[1] + 0.1], seed: 18, w: 5, tail: 0.5 });
  return strokes.map((s) => ({ ...s, pts: tcCurve(s.pts) }));
}
function turnCard(ctx, E) {
  cx = ctx; const C = T.turn, R = C.rod, tm = (E.time || 0) % C.loop, sf = E.safe, fit = C.fit;
  const hmax = C.foot + 16 - C.cord[1] + 10, k = Math.min((E.w - 2 * Math.max(sf.left, sf.right)) * fit[0] / (2 * (C.half + R[0])), (E.h - sf.top - sf.bottom - fit[1]) / hmax);
  const ox = E.w / 2, oy = sf.top + (E.h - sf.top - sf.bottom - hmax * k) / 2 * 0.9 - C.cord[1] * k + 0;
  ctx.fillStyle = BLK; ctx.fillRect(0, 0, E.w, E.h);
  const g = ctx.createRadialGradient(E.w / 2, E.h * 1.05, 10, E.w / 2, E.h * 1.05, E.h * 0.85); g.addColorStop(0, C.sky[2] + 'cc'); g.addColorStop(0.45, C.sky[1]); g.addColorStop(1, C.sky[0]); ctx.fillStyle = g; ctx.fillRect(0, 0, E.w, E.h);
  const key = `${k.toFixed(3)}|${E.dpr}`, a = tm >= C.fade ? 1 - ease((tm - C.fade) / (C.gone - C.fade)) : 1;
  if (TURN.key !== key) { TURN.key = key; TURN.ink = tcStrokes(); }
  ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k);
  ctx.save(); ctx.translate(0, C.cord[1]); ctx.rotate(C.sway[0] * Math.sin(tm / C.loop * Math.PI * 2 * C.sway[1])); ctx.translate(0, -C.cord[1]);
  ctx.strokeStyle = 'rgba(251,238,221,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-C.half + 40, C.top - 8); ctx.lineTo(0, C.cord[1]); ctx.lineTo(C.half - 40, C.top - 8); ctx.stroke();
  ctx.fillStyle = '#c2564a'; disc(0, C.cord[1], 3.2);
  const pg = ctx.createLinearGradient(0, C.top, 0, C.foot); pg.addColorStop(0, T.title.paper[0]); pg.addColorStop(1, T.title.paper[1]); ctx.fillStyle = pg; ctx.fillRect(-C.half, C.top, 2 * C.half, C.foot - C.top);
  ctx.strokeStyle = 'rgba(96,52,34,0.45)'; ctx.lineWidth = 1.5; ctx.strokeRect(-C.half + 10, C.top + 14, 2 * C.half - 20, C.foot - C.top - 28);
  ctx.save(); ctx.beginPath(); ctx.rect(-C.half, C.top, 2 * C.half, C.foot - C.top); ctx.clip();
  const rn = makeRng(3); ctx.globalAlpha = 0.06; ctx.fillStyle = '#6a3a1a'; for (let i = 0; i < C.grain; i++) ctx.fillRect(-C.half + rn() * 2 * C.half, C.top + rn() * (C.foot - C.top), 1 + rn() * 2, 0.8);
  ctx.globalAlpha = a;
  for (const s of TURN.ink) tcBrush(ctx, s.pts, ease((tm - s.t[0]) / (s.t[1] - s.t[0])), s.seed, s);
  const [ux, uy] = C.up, [sx, sy] = C.side, dot = (x, y, u) => { ctx.globalAlpha = a * ease(u); ctx.fillStyle = BLK; disc(x, y, 3.2); };
  dot(ux, uy + C.up[3] / 2 - 15, (tm - C.t.up[1]) / 0.2); dot(sx + C.side[2] / 2 - 15, sy, (tm - C.t.side[1]) / 0.2);
  const [ws, wsp, wx, wy] = C.words, wu = ease((tm - C.t.words[0]) / (C.t.words[1] - C.t.words[0]));
  ctx.globalAlpha = a * wu; ctx.font = `bold ${ws}px Georgia,serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = BLK; if ('letterSpacing' in ctx) ctx.letterSpacing = ws * wsp + 'px'; ctx.fillText('TURN THE PHONE', wx, wy); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  const su = ease((tm - C.t.seal[0]) / (C.t.seal[1] - C.t.seal[0])); ctx.globalAlpha = a; if (su > 0) seal('sword', C.seal[1], C.seal[2], C.seal[0], su, 0);
  ctx.restore(); ctx.globalAlpha = 1;
  for (const [y, h] of [[C.top - 12, 14], [C.foot - 2, 18]]) { // the rods, dark with a pale rim as the title's
    const x0 = -C.half - R[0], w = 2 * (C.half + R[0]);
    ctx.fillStyle = '#1c1012'; rrect(x0, y, w, h, h / 2); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(251,238,221,0.5)'; ctx.stroke(); ctx.fillStyle = '#0a0709'; rrect(x0 + 4, y + 3, w - 8, h - 6, (h - 6) / 2); ctx.fill();
  }
  ctx.restore(); ctx.restore();
}

// =====================================================================================================================================
// v0.4 B, the three ways (prd-v0.4.md, build B): the incense, the dawn, the moon's blood, the brushed ending, the seals, the impact frame.
// Everything build B adds is in this block; the rest of the file reaches it through one-line hooks marked "v0.4 B".
// =====================================================================================================================================

// ---------- B: the night's result, read from build A's counts: casualties are the dead, the disarmed ran off alive. A night with no
// casualties earns the sword saint's way, however many were disarmed.
const nightCleared = () => S.lives > 0 && S.clock <= 0;
const nightScore = () => S.score;
const nightCasualties = () => S.kills;
const nightDisarmed = () => S.disarms;

// ---------- B: small helpers. A device-pixel canvas the size of the screen, kept per use; a smooth step; colour and noise.
const CANV = {};
function canvasFor(slot, E, k = 1) {
  const w = Math.max(1, Math.round(E.w * E.dpr / k)), h = Math.max(1, Math.round(E.h * E.dpr / k)); let c = CANV[slot];
  if (!c || c.width !== w || c.height !== h) { c = CANV[slot] = document.createElement('canvas'); c.width = w; c.height = h; }
  return c;
}
function layerFor(slot, E, v, key, draw, side) { // a cached picture: drawn again only when its key or the screen changes. side: a square canvas instead
  const c = side ? (CANV[slot] && CANV[slot].width === Math.ceil(side) ? CANV[slot] : (CANV[slot] = Object.assign(document.createElement('canvas'), { width: Math.ceil(side), height: Math.ceil(side) }))) : canvasFor(slot, E);
  const k = `${key}|${E.w}|${E.h}|${E.dpr}|${v.s}`;
  if (CANV[slot + 'Key'] !== k) { CANV[slot + 'Key'] = k; const x = fresh(c); if (!side) stageOn(x, E, v); const keep = cx; cx = x; draw(); cx = keep; }
  return c;
}
const stageOn = (x, E, v) => x.setTransform(E.dpr * v.s, 0, 0, E.dpr * v.s, E.dpr * v.ox, E.dpr * v.oy);
const fresh = (c) => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); return x; };
const sstep = (a, b, x) => ease((x - a) / (b - a));
const hexLerp = (a, b, t) => '#' + [0, 1, 2].map((i) => Math.round(lerp(hx2(a, i), hx2(b, i), clamp(t, 0, 1))).toString(16).padStart(2, '0')).join('');
const nz = (tab, x) => { const n = tab.length, i = Math.floor(x), u = x - i, a = tab[((i % n) + n) % n], b = tab[(((i + 1) % n) + n) % n]; return a + (b - a) * u * u * (3 - 2 * u); };
const nzTable = (r, n = 64) => { const t = new Float32Array(n); for (let i = 0; i < n; i++) t[i] = r(); return t; };

// ---------- B3: the moon tells you. v0.10: it follows the balance's blood: pale at 0 and in mercy, warming through the first two steps, a blood
// moon at the third. Bullet time's blood-moon look is unchanged. The world's cached picture is redrawn as it changes (worldLayer's key), in
// eighths of a step. Mercy rings it with pale lines instead (mercySky), drawn over the cached picture.
const MOON_PALE = '#fdf0e1', MOON_WARM = '#f2bf98';
const moonKey = () => Math.round(blood() * 8);
// in eighths of a step, so each colour is one tint (v0.11.2)
const moonPale = (cap = 1) => { const r = Math.min(moonKey() / 8, Math.round(24 * cap) / 8); return r <= 2 ? hexLerp(MOON_PALE, MOON_WARM, r / 2) : hexLerp(MOON_WARM, BTL.moon, r - 2); };
// v0.11.2: the painted moon (assets/moon.webp). Its colour is laid over the painting (multiply, by the colour over the code moon's pale, so the
// pale moon is the painting as painted and the seas darken with every colour). Each colour at each pixel size is tinted once into its own canvas
// and the last TUNING.moon.keep are kept, so drawing a moon is one image (the night's and the dawn's growing one share one size, the largest,
// set down smaller). Should the painting not load, the code moon of v0.4 is drawn.
const SEAS = [[-60, -30, 34], [40, 20, 46], [-10, 64, 24], [70, -62, 18]];
const MOONT = new Map();
const moonArt = () => ART.moon.ok && ART.im.moon;
function moonTint(col, px) {
  const key = `${col}|${px}`; let c = MOONT.get(key);
  if (c) { MOONT.delete(key); MOONT.set(key, c); return c; }
  const im = ART.im.moon.im, f = (i) => Math.round(255 * Math.min(1, hx2(col, i) / hx2(MOON_PALE, i)));
  c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, px, px);
  if (col !== MOON_PALE) { // the deeper the colour, the more the seas are deepened (the painting over itself), its brightness given back in the colour
    const d = T.moon.depth * (1 - Math.min(f(0), f(1), f(2)) / 255), up = 1 / (1 - d * T.moon.seas), g = (i) => Math.min(255, Math.round(f(i) * up));
    x.globalCompositeOperation = 'multiply'; if (d > 0) { x.globalAlpha = d; x.drawImage(im, 0, 0, px, px); x.globalAlpha = 1; }
    x.fillStyle = `rgb(${g(0)},${g(1)},${g(2)})`; x.fillRect(0, 0, px, px); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0, px, px);
  }
  MOONT.set(key, c); if (MOONT.size > T.moon.keep) MOONT.delete(MOONT.keys().next().value);
  WORK.moon++;
  return c;
}
function moonDraw(col, x, y, r, seas = SEAS, sa = 0.16) { // col: a #rrggbb; seas: the code moon's, scaled to r, if the painting failed
  WORK.md++;
  if (moonArt()) { const R = r / T.moon.disc, px = Math.max(8, Math.round(2 * (r >= MR ? MR * (1 + T.ending.zoom) : r) / T.moon.disc * DS)); cx.drawImage(moonTint(col, px), x - R, y - R, 2 * R, 2 * R); return; }
  const k = seas === SEAS ? r / MR : 1; cx.fillStyle = col; disc(x, y, r); cx.fillStyle = `rgba(226,190,170,${sa})`; seas.forEach((q) => disc(x + q[0] * k, y + q[1] * k, q[2] * k));
}
function mercySky(rx) { // a thin pale ring round the moon, a second at the third step; a few pale motes drifting near him
  const m = mercy() * (1 - IV); if (m < 0.01) return;
  const a1 = clamp(m, 0, 1), a2 = clamp(m - 2, 0, 1), t = now * 0.05;
  cx.lineCap = 'round';
  if (a1 > 0) { cx.strokeStyle = `rgba(255,244,232,${0.7 * a1})`; cx.lineWidth = 1.4; cx.beginPath(); cx.arc(MCX, MCY, MR + 12, t, t + 5.7); cx.stroke(); }
  if (a2 > 0) { cx.strokeStyle = `rgba(255,244,232,${0.5 * a2})`; cx.lineWidth = 1; cx.beginPath(); cx.arc(MCX, MCY, MR + 27, -t * 0.7 + 2, -t * 0.7 + 2 + 5.2); cx.stroke(); }
  const n = Math.round(MOTES.length * clamp(m / 3, 0, 1) * 0.6);
  for (let i = 0; i < n; i++) {
    const q = MOTES[i], ph = (q[1] + now * (0.05 + 0.06 * q[2])) % 1, x = rx + (q[0] - 0.5) * 190 + Math.sin(now * 0.7 + i) * 8, y = GY - 8 - ph * 180;
    cx.fillStyle = `rgba(255,246,236,${0.75 * Math.sin(Math.PI * ph) * Math.min(1, m)})`; disc(x, y, 1 + 1.3 * q[3]);
  }
}

// ---------- B1: the incense. A stick lies where the grey bar was, top centre: its length is the time left, an ember glows at its burning end and a
// wisp of smoke drifts in the wind that blows the ronin's sash. In the last seconds the ember brightens and pulses slowly; it never flashes. Out,
// with fighters still on the roof, the last nub of ember waits; when the roof clears its last ash falls. A lost night snaps it and it goes dark.
const INC = { wind: -1, at: 0, flakes: [], burnt: 0, last: null };
function stickSeg(a, b, y, w) {
  if (b - a < 0.5) return;
  cx.fillStyle = 'rgba(12,6,8,0.55)'; cx.fillRect(a - 0.5, y - w / 2 - 1, b - a + 1, w + 2); // a dark edge, so it reads on any sky
  cx.fillStyle = '#e0872e'; cx.fillRect(a, y - w / 2, b - a, w);
  cx.fillStyle = '#ffc872'; cx.fillRect(a, y - w / 2, b - a, w * 0.32);
  cx.fillStyle = '#a14f1c'; cx.fillRect(a, y + w * 0.2, b - a, w * 0.3);
}
function ember(x, y, g) {
  if (g <= 0.01) return;
  const r = 11 + 8 * g, gr = cx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(255,244,205,${Math.min(1, 0.95 * g)})`); gr.addColorStop(0.3, `rgba(255,140,60,${0.7 * g})`); gr.addColorStop(1, 'rgba(255,70,40,0)');
  cx.fillStyle = gr; cx.fillRect(x - r, y - r, r * 2, r * 2);
  cx.fillStyle = `rgba(255,236,180,${Math.min(1, g)})`; disc(x, y, 3.6);
}
function smoke(x, y, a0) {
  if (a0 <= 0.02) return;
  const I = T.incense, n = 18; let px = x, py = y; cx.lineCap = 'round';
  for (let i = 1; i < n; i++) {
    const a = i / (n - 1), qx = x + INC.wind * Math.pow(a, 1.5) * I.drift + Math.sin(a * 7 - now * 2.2) * a * 4, qy = y - 1.5 - a * I.rise - a * a * 4;
    cx.strokeStyle = `rgba(236,226,220,${a0 * 0.9 * (1 - a * 0.8) * Math.min(1, a * 4)})`; cx.lineWidth = 1.6 + a * 5;
    cx.beginPath(); cx.moveTo(px, py); cx.lineTo(qx, qy); cx.stroke(); px = qx; py = qy;
  }
}
function incense(y) {
  const I = T.incense, L = I.len, x0 = MX - L / 2, D = S.dawn, k = clamp(S.clock / NT.secs, 0, 1), dt = clamp(now - INC.at, 0, 0.1);
  INC.at = now; INC.wind = chs(INC.wind, -(S.rn.face || 1) * (0.6 + 0.8 * WINDN(CL.t / 30)), 1.5, dt); // the sash's wind (clothStep)
  cx.fillStyle = '#2a1a1c'; rrect(x0 - 10, y - 3.5, 10, 7.5, 2); cx.fill(); cx.fillStyle = 'rgba(206,196,186,0.6)'; cx.fillRect(x0 - 9, y - 3.5, 8, 1.6); // a little dish of ash
  cx.fillStyle = 'rgba(241,232,212,0.16)'; cx.fillRect(x0, y - I.w / 2, L, I.w); // faint: the whole night's length
  const lastK = S.clock > 0 ? clamp(1 - S.clock / I.last, 0, 1) : 1, pulse = 0.5 - 0.5 * Math.cos(2 * Math.PI * I.pulse * now);
  let xe = x0 + L * k, ey = y, g = 0.72 + 0.18 * lastK + 0.22 * lastK * pulse;
  if (D && D.lost && D.t >= T.dawn.lost.snap) { // snapped: the burning half drops and tilts, and its ember goes dark
    const u = ease((D.t - T.dawn.lost.snap) / T.dawn.lost.snapDur), xm = (x0 + xe) / 2, a = 0.4 * u, l = xe - xm;
    stickSeg(x0, xm, y, I.w);
    cx.save(); cx.translate(xm + 1.5 * u, y + 6 * u); cx.rotate(a); stickSeg(0, l, 0, I.w); cx.restore();
    xe = xm + 1.5 * u + Math.cos(a) * l; ey = y + 6 * u + Math.sin(a) * l; g *= 1 - u;
    if (u < 1) { cx.fillStyle = `rgba(150,140,134,${1 - u})`; disc(xe + 1, ey, 1.4); }
  } else {
    stickSeg(x0, xe, y, I.w);
    if (D && !D.lost) g *= 1 - sstep(0, T.dawn.ash, D.t); // the roof is clear: the last of it burns out
    const burnt = Math.floor((NT.secs - S.clock) / I.ash); // now and then a flake of ash drops from the ember
    if (!D && burnt > INC.burnt && S.clock > 0) INC.flakes.push({ x: xe, t: now }); INC.burnt = burnt;
    if (D && !D.lost && D.t < T.dawn.ash + 0.8) { const u = clamp(D.t / (T.dawn.ash + 0.8), 0, 1); cx.fillStyle = `rgba(190,180,172,${1 - u})`; cx.fillRect(x0 - 1.5 + 2 * u, y - 1.5 + 22 * u * u, 3, 2.4); } // the last ash falls
    else if (g > 0.05) { cx.fillStyle = '#d6cfc8'; cx.fillRect(xe, y - I.w / 2 + 0.4, 10, I.w - 0.8); cx.fillStyle = '#f2ede6'; cx.fillRect(xe, y - I.w / 2 + 0.4, 10, 1.6); } // its pale ash end
  }
  INC.flakes = INC.flakes.filter((f) => f.t <= now && now - f.t < 1.2);
  for (const f of INC.flakes) { const u = (now - f.t) / 1.2; cx.fillStyle = `rgba(190,180,172,${0.8 * (1 - u)})`; cx.fillRect(f.x - 1 + 3 * u, y + 2 + 16 * u * u, 2, 1.6); }
  ember(xe, ey, g); smoke(xe, ey, g);
  INC.last = { x0, xe, y, len: xe - x0, glow: g };
}

// ---------- B1, B2: the dawn and the three ways. finish() hands the night over here. A survived night: the last ash falls, a low bell, the fight
// goes quiet, first light opens along the horizon, the ronin sheathes slowly, the view rises and settles on the moon, the brush. A lost night:
// the stick snaps and goes dark, the view settles, one grey stroke. Taps do nothing for the first second; after it a tap finishes the ending.
// v0.10: the night's level at dawn decides its seal, one of seven, and the change the ending makes to the character (D.top): red (sword);
// the samurai's blood across it (blood), and flames along it (fire); the ronin's stillness (earth); white (wind), the sword saint's light
// (light), and a halo (void). A cleared night's character is brushed whole; a lost night's as far as the night got, and takes no level.
const WAYS = ['fire', 'earth', 'void']; // each night's three places for seals
const SEAL_LV = { fire: -3, blood: -2, sword: -1, earth: 0, wind: 1, light: 2, void: 3 };
const LV_TOP = { '-3': 'samurai', '-2': 'samurai', '-1': 'red', 0: 'ronin', 1: 'saint', 2: 'saint', 3: 'saint' };
const wayLine = (seal) => (seal ? `the way of ${seal}` : 'the night took you'); // v0.10.1: one line at dawn, named by the seal
// v0.23: a fallen night's dawn shows his death poem in place of the way's line (and the count line): three lines, by night id
const POEMS = {
  1: ['Twenty years of ink', 'and the last stroke is my own.', 'The moon keeps the page.'],
  2: ['Rain in the bamboo.', 'It was falling before me.', 'It is falling still.'],
  3: ['Snow on the high pass.', 'My footprints fill behind me.', 'No one walks this way.'],
  4: ['The road went on down.', 'I went as far as tonight.', 'Lanterns, one by one.'],
};
const POEM = { size: 24, lead: 1.5, fade: 0.6, gap: 1.1, pad: 14 }; // the longest line sets the size, up to size; lines arrive gap apart, each fading over fade
const SHEATHE_CLICK = 1.18; // where sheathe() brings the hilt home
const glyphOf = (N = NT) => (GLYPH_OK[N.glyph] ? GLYPHS[N.glyph] : GLYPH_CIRCLE); // v0.6: a character not yet checked brushes the circle
const quickOf = (N = NT) => Math.min(1, Math.pow(4 / glyphOf(N).length, T.ending.quick));
function strokesFor(score, N = NT) { // strokes earned in order against the thresholds; the next, if begun far enough, runs part-way and dry
  const G = glyphOf(N), top = N.samurai;
  if (G.length === 1) return clamp(score / top, T.ending.minPart, 1); // the circle: more or less closed by the score
  const th = G.map((_, i) => top * i / (G.length - 1)); let n = 0; while (n < th.length && score >= th[n]) n++;
  if (n >= th.length) return n;
  const part = n ? (score - th[n - 1]) / (th[n] - th[n - 1]) : 0;
  return Math.max(1, n + (part >= T.ending.minPart ? part : 0));
}
function endBegin() {
  const lost = !nightCleared(), score = nightScore(), cas = nightCasualties(), dis = nightDisarmed(), A = T.dawn, G = T.ending, bal = balNow();
  const lv = lost ? null : levelNow(), sl = lost ? null : LV_NAME[lv], way = lost ? null : wayOf(lv), ways = sl ? [sl] : [], top = lost ? 'lost' : LV_TOP[lv];
  const got = lost ? strokesFor(NT.samurai * clamp(1 - S.clock / NT.secs, 0, 1)) : glyphOf().length; // a lost night's share of the night he survived
  const D = S.dawn = { t: 0, lost, ways, top, lv, way, seal: sl, bal, score, cas, dis, strokes: got, strokeAt: [] };
  // v0.5, the reveal: the ghost, the black ink as far as the score reaches, the way's change, then the name, the score and the seals
  let at = D.brushAt = lost ? A.lost.brush : A.brush;
  at += G.ghost;
  const GL = glyphOf(), qk = D.quick = quickOf(), n = D.n = GL.length, lens = GL.map((d) => d.pts.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - d.pts[i - 1][0], p[1] - d.pts[i - 1][1]) : 0), 0)), sum = lens.reduce((a, b) => a + b, 0); // v0.6: more strokes, each quicker
  for (let i = 0; i < Math.ceil(D.strokes); i++) { const part = Math.min(1, D.strokes - i), d = G.stroke * qk * (n === 1 ? 1 : 0.5 + 0.5 * n * lens[i] / sum) * Math.max(0.45, part); D.strokeAt.push([at, d, part]); at += d + G.gap * qk; }
  D.changeAt = at - G.gap * qk + G.beat;
  const C = G[top], ch = top === 'samurai' ? C.hold : top === 'saint' ? C.dark + (n - 1) * C.stagger * qk + C.per : top === 'ronin' ? C.still : top === 'red' ? C.fade : C.grey;
  D.nameAt = D.changeAt + ch; D.textAt = D.nameAt + G.name;
  D.sealAt = ways.map((_, i) => D.textAt + G.text + i * G.seal); D.readyAt = D.textAt + G.text + ways.length * G.seal + 0.2;
  if (lost && POEMS[NT.id]) { D.poem = POEMS[NT.id]; D.readyAt = Math.max(D.readyAt, D.textAt + (D.poem.length - 1) * POEM.gap + POEM.fade + 0.2); } // v0.23: the buttons wait for the last line
  S.overAt = now + D.readyAt - T.over.wait; // "tap to go again" and the menu button wait for the ending
  const had = sealsGot()[way]; // a deeper seal of a way takes its place; a shallower never replaces a deeper
  if (sl && (!had || Math.abs(SEAL_LV[sl]) >= Math.abs(SEAL_LV[had]))) nightStore(NT.id, { seals: Object.assign({}, sealsGot(), { [way]: sl }) });
  giftBegin(D, had); // v0.18
  marksBegin(D); // v0.19
  const due = rdDawn(D); // v0.45: once all of that has shown
  tellBegin(D, had); // v0.21: its notices after the panels
  if (due) S.overAt = now + 1e6; // the buttons wait for the panels
  if (lost) fallBegin(D);
  else if (scCan()) scBegin(D); // v0.12 B: night 1's dawn begins with the scene
}
// ---------- v0.5: the ronin's fall. The last blow's hit-stop (and one impact frame, if they are on, with no red in it); his katana is struck
// from his grip and stands in the roof behind him; he reels, kneels; the fighters lower their weapons and back away into the dark; he falls;
// the stick snaps; the lanterns go out. Nothing strikes him after the blow. Every beat is read from the dawn's clock, so a skip lands whole.
function fallBegin(D) {
  const R = S.rn, L = T.dawn.lost;
  D.fall = { x: RX + R.x + S.rstep, f: R.face || 1 };
  S.shots = []; S.hs = L.stop;
  for (const e of S.fighters) {
    e.fallAway = Math.sign(e.x - RX) || 1; e.fallOn = !hid(e) && e.state !== 'climb' && e.state !== 'walkh' && e.state !== 'run' && e.state !== 'cr';
    if (!e.disarmed && e.fallOn) { e.state = 'recover'; e.st = 0; e.rec = 1e9; e.rush = false; e.hopping = false; e.marked = false; if (e.y >= GY - 0.5) e.vx = 0; e.lowerAt = T.dawn.lost.back[0] - 0.25; }
  }
  if (impactOn()) S.imp = { at: now, left: T.impact.frames, cuts: [] };
}
const fallFade = (e, t) => { const L = T.dawn.lost; return e.disarmed ? 1 : e.fallOn ? 1 - sstep(L.back[0] + 0.45, L.back[1], t) : 1 - sstep(0, 0.6, t); };
function fallStep(D, dt) {
  const L = T.dawn.lost, t0 = D.t - dt, t = D.t, at = (x) => t0 < x && t >= x;
  if (at(L.stop)) snd.quiet(0, true); // the fight's sounds drop away
  if (!D.skip) {
    if (at(L.sword[1])) { snd.thunk(); buzz(10); }
    if (at(L.kneel)) { snd.thud(0.5); buzz(25); }
    if (at(L.fall)) { snd.thud(1); buzz(40); }
    if (at(L.snap)) snd.snap();
  }
  if (t < L.stop) return;
  for (const e of S.fighters) {
    if (e.disarmed || !e.fallOn) { if (e.disarmed) updFighter(e, dt); continue; }
    updFighter(e, dt); // recover: he lands if he was in the air, and stands; nothing in it strikes
    if (t >= e.lowerAt && e.y >= GY - 0.5) e.lower = true;
    if (t > L.back[0]) e.x += e.fallAway * L.backDist / (L.back[1] - L.back[0]) * sstep(L.back[0], L.back[0] + 0.4, t) * dt;
  }
}
function fallGeom(D) { // his painting this moment: reeling, kneeling (its front foot where the reel's planted foot was), fallen (its knees where the kneel's knee was)
  const L = T.dawn.lost, F = D.fall, t = D.t, p = !ART.fall.ok || t < L.kneel ? 'exposed' : t < L.fall ? 'kneel' : 'fallen';
  const ax = F.x - F.f * L.reel * easeOut((t - L.stop) / (L.kneel - L.stop)), ay = GY + T.paint.sink;
  if (p !== 'fallen') return ronGeom(p, F.f, ax, ay, 1);
  const k = ronGeom('kneel', F.f, ax, ay, 1).W(FP.kneel.knee);
  return ronGeom('fallen', F.f, k[0], k[1], 1);
}
function fallPose(D) {
  const R = S.rn; if (!ART.ron.ok) return;
  const G = fallGeom(D); if (R.g && (R.g.p !== G.p || R.g.f !== G.f)) R.sm = { G: R.g, t: now };
  R.g = G;
}
function fallSword(D) { // the katana in flight from his grip, spinning, to stand tip-down in the roof behind him: its guard and angle, or null while he holds it
  const L = T.dawn.lost, F = D.fall, t = D.t; if (t < L.sword[0]) return null;
  const G0 = ronGeom('exposed', F.f, F.x - F.f * L.reel * easeOut((L.sword[0] - L.stop) / (L.kneel - L.stop)), GY + T.paint.sink, 1);
  const bl = T.paint.blade - 6.5, a0 = G0.al, g0 = [G0.H[0] + Math.cos(a0) * 6.5, G0.H[1] + Math.sin(a0) * 6.5];
  const a1 = Math.PI / 2 - F.f * 0.22, tip = [F.x - F.f * L.swordX, GY + 7], g1 = [tip[0] - Math.cos(a1) * bl, tip[1] - Math.sin(a1) * bl];
  const u = clamp((t - L.sword[0]) / (L.sword[1] - L.sword[0]), 0, 1), turn = wrapA(a1 - a0) - F.f * 4 * Math.PI;
  const w = t > L.sword[1] ? 0.1 * Math.exp(-(t - L.sword[1]) * 7) * Math.sin((t - L.sword[1]) * 38) : 0; // it quivers where it stands
  return { g: [lerp(g0[0], g1[0], u), lerp(g0[1], g1[1], u) - 4 * 70 * u * (1 - u)], a: a0 + turn * u + w };
}
function drawFallSword(D) {
  const k = fallSword(D); if (!k) return;
  const H = [k.g[0] - Math.cos(k.a) * 6.5, k.g[1] - Math.sin(k.a) * 6.5];
  if (inkNight()) brushAt({ H, al: k.a, f: 1 }); // v0.12: on night 1 it is the brush that flies
  else if (ART.kat.ok) katPainted({ H, al: k.a, es: 1, bl: T.paint.blade, P: { one: 1 } }, 0, true, wornDef());
  else { cx.save(); cx.translate(H[0], H[1]); cx.scale(K, K); bladeDraw({ hand: [0, 0], al: k.a, bl: T.paint.blade / K, ef: 1 }); cx.restore(); }
}
function dawnSheathe(u) { // sheathe() runs on bullet time's clock: lend it one, facing the way he stands
  const R = S.rn; R.mode = 'sheathe'; R.x = 0; R.tr.length = 0;
  S.pk = { t: Math.min(u, 1.5), fa: R.face, marks: [] }; sheathe(); S.pk = null;
}
function dawnStep(dt) {
  const D = S.dawn, A = T.dawn, G = T.ending;
  if (D.lost && S.hs > 0) { S.hs -= dt; return; } // v0.5: the last blow's hit-stop
  const t0 = D.t, t = (D.t += dt), at = (x) => t0 < x && t >= x;
  if (D.lost) { fallStep(D, dt); fallPose(D); }
  else if (D.sc) { if (!D.sc.done) { D.t = t0; scStep(D, dt); return; } scHold(); } // v0.12 B: the dawn waits for the scene, then goes on with him as it left him
  else if (rdDue() && t >= S.rd.at) { // v0.45: the dawn's clock waits for the panels, then the buttons (or a memory's notice) come
    D.t = Math.max(t0, S.rd.at); fx(dt); if (!rdStep(dt)) return;
    D.from = D.t; S.overAt = now + Math.max(0, D.readyAt - D.t) + A.wake - T.over.wait; return;
  }
  else {
    if (t < A.sheathe) updRonin(dt); else dawnSheathe((t - A.sheathe) * A.sheRate);
    if (at(A.bell)) { snd.bell(); snd.quiet(0, true); buzz(40); }
    if (!D.skip && at(A.sheathe + SHEATHE_CLICK / A.sheRate)) { snd.sheath(); buzz(12); }
  }
  if (!D.skip) {
    if (D.top === 'samurai' && at(D.changeAt)) { snd.drum(); buzz(30); }
    if (D.top === 'saint' && at(D.changeAt + G.saint.dark)) snd.shimmer();
    for (const s of D.sealAt) if (at(s)) { snd.stamp(); buzz(10); }
    if (D.gift && at(D.giftAt)) snd.gift(D.way); // v0.18
    if (D.marks) for (const s of D.markAt) if (at(s)) { snd.stamp(); buzz(6); } // v0.19
  }
  fx(dt);
}
function endTap(p, E) { // until the ending is ready nothing goes again; after the lock (a lost night's is longer) a tap, not a stroke, finishes it at once
  const D = S.dawn; if (!D || now - S.overAt > T.over.wait) return false;
  const held = E.time - p.startT, lock = D.lost ? T.dawn.lost.lock : T.dawn.lock; // a real tap: short, still, and down only after the lock
  if (rdOn()) { readTap(S.rd, p, E); return true; } // v0.45: a tap turns a waiting panel, and nothing else
  if (scOn()) { // v0.12 B: the first time a touch does nothing but turn a waiting panel (v0.28); after it, a tap begun in the scene skips it
    if (!D.sc.short) readTap(D.sc, p, E);
    else if (D.sc.short && p.startT >= D.sc.e0 && held < T.tap.secs && !p.cancelled && Math.hypot(p.x - p.startX, p.y - p.startY) < T.tap.px) scEnd(D);
    return true;
  }
  // v0.28.1: after the first dawn's scene or a dawn's panels the lock begins again from their end (D.from); a dawn already skipped is not skipped again
  if (!D.skip && D.t - held >= (D.from || 0) + lock && held < T.tap.secs && !p.cancelled && Math.hypot(p.x - p.startX, p.y - p.startY) < T.tap.px) { D.skip = true; D.t = Math.max(D.t, D.readyAt); S.hs = 0; if (!rdDue()) S.overAt = Math.min(S.overAt, now - T.over.wait + T.dawn.wake); }
  return true;
}

// ---------- B1, B4: the dawn and the ending, drawn. Its own sky and moon (the moon grows a little and settles as the view rises), first light
// along the horizon behind the roofs, the brush on the moon, then the roofs, the ronin and what is left of the night, sinking as the view rises.
// For the sword saint the sky darkens and the moon dims, so the white character glows, with a soft halo and slow rays.
const RAYS = (() => { const r = makeRng(5); return Array.from({ length: 14 }, () => [r(), r()]); })();
const MOTES = (() => { const r = makeRng(7); return Array.from({ length: 22 }, () => [r(), r(), r(), r()]); })();
// v0.31.1: the dawn's two columns beside the moon: the words (the way, the count, the memory's notice) and the seal's (the seal, its name, the
// power's line, the secrets). At the gate the seal's stands on the sky left of the moon and the words go right, over the gatehouse.
const gateDawn = () => !!NT.gate && !!placeOn() && placeOn().key === 'gate';
function dawnCols(v) { const M = endMoon(1), l = (v.hud.l + M.x - M.r) / 2, r = (v.hud.r + M.x + M.r) / 2; return gateDawn() ? { words: r, seal: l } : { words: l, seal: r }; }
const dawnRoom = (v, x) => { const M = endMoon(1); return 2 * Math.min(Math.abs(x - M.x) - M.r, x < M.x ? x - v.hud.l : v.hud.r - x) - 8; }; // a line's width in a column
const endCam = (D) => { const c = D.lost ? T.dawn.lost.cam : T.dawn.cam; return ease((D.t - c[0]) / (c[1] - c[0])); };
const endMoon = (c) => ({ x: MCX, y: MCY + T.ending.moonDy * c, r: MR * (1 + T.ending.zoom * c) });
function endSky(M, fy, dk, lt, c) {
  const Tp = VT - 10, L = VL - 10, Wd = VR - VL + 20, hy = GY + fy;
  let g = cx.createLinearGradient(0, Tp + fy, 0, hy);
  g.addColorStop(0, '#06020a'); g.addColorStop(0.35, '#3a0914'); g.addColorStop(0.72, lc('#a91d27', '#b8352c', lt)); g.addColorStop(1, lc('#e44a46', '#f58a5c', lt)); // drawWorld's sky, warming at dawn
  cx.fillStyle = g; cx.fillRect(L, Tp, Wd, VB - Tp + 20);
  if (dk > 0) { cx.fillStyle = `rgba(6,3,7,${0.86 * dk})`; cx.fillRect(L, Tp, Wd, VB - Tp + 20); }
  const fade = 1 - 0.72 * dk, gr = M.r * 2.1;
  g = cx.createRadialGradient(M.x, M.y, M.r * 0.9, M.x, M.y, gr); g.addColorStop(0, `rgba(255,226,204,${0.42 * fade})`); g.addColorStop(1, 'rgba(255,226,204,0)');
  cx.fillStyle = g; cx.fillRect(M.x - gr, M.y - gr, gr * 2, gr * 2);
  cx.globalAlpha = fade; moonDraw(moonPale(lerp(1, T.moon.endTint, c)), M.x, M.y, M.r); // drawWorld's moon, grown
  cx.globalAlpha = 1;
  if (lt > 0) { // first light: a bright band opening from the middle along the horizon, in front of the low moon, behind the roofs
    const hw = Math.max(2, lt * (Wd / 2 + 60)), ly = hy - 40;
    for (const [vy, a, c0, c1] of [[84, 0.8, '255,214,170', '255,160,110'], [20, 1, '255,250,232', '255,226,176']]) {
      cx.save(); cx.translate(MX, ly); cx.scale(hw / 60, vy / 60); g = cx.createRadialGradient(0, 0, 0, 0, 0, 60);
      g.addColorStop(0, `rgba(${c0},${a * lt})`); g.addColorStop(0.5, `rgba(${c1},${0.4 * a * lt})`); g.addColorStop(1, `rgba(${c1},0)`);
      cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 60, 0, 7); cx.fill(); cx.restore();
    }
  }
}
function saintLight(ctx, E, v, M, dk) { // the saint: a soft halo behind the character, slow rays turning, a few motes rising (the halo and rays drawn once)
  const R = 330, c = layerFor('rays', E, v, 'rays', () => {
    const k = E.dpr * v.s; cx.setTransform(k, 0, 0, k, R * k, R * k);
    let g = cx.createRadialGradient(0, 0, 20, 0, 0, 250); g.addColorStop(0, 'rgba(255,240,225,0.22)'); g.addColorStop(1, 'rgba(255,240,225,0)'); cx.fillStyle = g; cx.fillRect(-250, -250, 500, 500);
    RAYS.forEach(([h0, h1], i) => { const w = 0.05 + 0.03 * h0; cx.save(); cx.rotate(i / RAYS.length * Math.PI * 2); g = cx.createLinearGradient(0, 0, 0, -R); g.addColorStop(0, `rgba(253,240,225,${0.04 + 0.025 * h1})`); g.addColorStop(1, 'rgba(253,240,225,0)'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(-6, 0); cx.lineTo(6, 0); cx.lineTo(R * w, -R); cx.lineTo(-R * w, -R); cx.fill(); cx.restore(); });
  }, 2 * R * E.dpr * v.s);
  const k = E.dpr * v.s, h = c.width / 2;
  ctx.save(); ctx.setTransform(k, 0, 0, k, E.dpr * v.ox + M.x * k, E.dpr * v.oy + M.y * k); ctx.rotate(now * 0.05); ctx.globalAlpha = dk * (0.9 + 0.1 * Math.sin(now * 0.8)); ctx.drawImage(c, -h / k, -h / k, c.width / k, c.height / k); ctx.restore();
  MOTES.forEach(([a, b, c2, d], i) => { const y0 = (now * (6 + 10 * b) + c2 * 300) % 300, x = M.x - 150 + a * 300 + Math.sin(now * 0.35 + i) * 8, y = M.y + 150 - y0; cx.fillStyle = `rgba(253,240,225,${(0.15 + 0.35 * d) * dk * sstep(0, 50, y0) * (1 - sstep(220, 300, y0))})`; disc(x, y, 0.9 + 1.4 * d); });
}
function hudFade(ctx, E, v, a) { // the fight's HUD, fading as the night ends
  if (a >= 1) { drawHUD(v.hud); return; }
  const c = canvasFor('hud', E), x = fresh(c); stageOn(x, E, v);
  const keep = cx; cx = x; drawHUD(v.hud); cx = keep;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.drawImage(c, 0, 0); ctx.restore();
}
function drawEnd(ctx, E, v) {
  if (scOn()) { scDraw(ctx, E, v, S.dawn); return; } // v0.12 B
  cx = ctx; DS = v.s * E.dpr; IV = 0; RIMC = '#f6cfba';
  const D = S.dawn, A = T.dawn, c = endCam(D), fy = (gateDawn() ? T.place.gate.crane : T.ending.crane) * c, M = endMoon(c);
  const dk = D.top === 'saint' ? sstep(D.changeAt, D.changeAt + T.ending.saint.dark, D.t) : 0, lt = D.lost ? 0 : sstep(A.light[0], A.light[1], D.t);
  const sk = S.shake > 0.3 ? [(Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake] : [0, 0];
  const q = (x) => Math.round(x * 200), back = layerFor('back', E, v, `${q(c)}|${q(dk)}|${q(lt)}|${moonKey()}|${!!moonArt()}`, () => endSky(M, fy, dk, lt, c)), fore = layerFor('fore', E, v, 'fore' + NT.id + hermOn() + !!placeOn(), drawFore);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(back, 0, 0); ctx.restore();
  dawnSecrets(ctx, v, D, M); // v0.26: on the moon, behind the land and him
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(fore, sk[0] * v.s * E.dpr, (sk[1] + fy) * v.s * E.dpr); ctx.restore();
  ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s);
  if (dk > 0) saintLight(ctx, E, v, M, dk);
  ctx.save(); ctx.translate(sk[0], sk[1] + fy);
  if (hermOn()) hermTop(hermCanvas(false), VT - 10 - fy, VT); // v0.12: the cliff and the falls run on up as the view rises
  else if (placeOn()) hermTop(placeCanvas(placeOn(), false), VT - 10 - fy, VT); // v0.14
  if (placeOn() && placeOn().key === 'forest') swayStrips(0, fy); // v0.14.3: the far trunks stand at dawn too (they were cut from the layer and never laid back)
  if (D.t < T.demon.haze.out) { const u = 1 - ease(D.t / T.demon.haze.out); demonHaze(E, v, demonHazeK(u)); demonShadows(u); } // v0.46: the haze thins away as the night ends, before the view moves
  const L = A.lost, F = D.fall; // v0.5: a lost night's fall
  if (NT.place === 'wind' && !placeOn()) for (const [x, f, k] of BANNERS) banner(x, f, k, 0); // v0.6: the night's banners, hanging in the still air
  const LS = placeLanterns(); // v0.6: the night's lanterns, as many as are still lit, going out one after the other in a fall
  LS.forEach(([x, y], i) => { const u = lerp(L.lanterns[0], L.lanterns[1], LS.length > 1 ? i / (LS.length - 1) : 0); lantern(x, y, lanternLit(i) * (F ? 1 - sstep(u, u + L.lanternOut, D.t) : 1)); });
  if (placeOn() && placeOn().key === 'down') { // v0.17: the village's lights below: at a fall they go out one after another in the lanterns' beat, at a won dawn they pale with its light
    const nL = T.place.down.lights.length;
    villageLights((i) => { const u = lerp(L.lanterns[0], L.lanterns[1], ((i * 7) % nL) / (nL - 1)); return F ? villageFlick(i) * (1 - sstep(u, u + L.lanternOut, D.t)) : 1 - (1 - T.place.down.dawn) * lt; });
  }
  if (palOn()) palLord(null, D.lost ? 1 : 1 - lt); // v0.36: through a lost night he watches; at a won dawn his seat empties with the first light
  if (thOn() && S.th) thFx(D.lost ? sstep(L.lanterns[0], L.lanterns[1] + L.lanternOut, D.t) : lt); // v0.42: the screens go dark with the first light (a lost night: as its lanterns go out)
  ctx.save(); ctx.translate(-sk[0], -(sk[1] + fy)); inkDraw(ctx, E, v, D, dk); ctx.restore(); // v0.41: after every layer of the place (its top piece, the lanterns, the lord), so none is drawn over it; under the ronin
  for (const d of S.decals) blot(d);
  const rx = F ? F.x : RX + S.rn.x + S.rstep, o = S.rn.o, ra = F && !ART.fall.ok ? 1 - sstep(L.fall, L.fall + L.fade, D.t) : 1;
  cx.fillStyle = `rgba(5,5,12,${0.42 * ra})`; cx.beginPath(); cx.ellipse(rx, GY + 3, 17 * K, 4.5 * K, 0, 0, Math.PI * 2); cx.fill();
  if (F) drawFallSword(D);
  cx.globalAlpha = ra;
  if (o && ART.ron.ok) drawRonStanding(S.rn, o); else if (o && ART.ron.bad) drawRonin(rx, GY, Object.assign({}, o, { noBlade: true }));
  cx.globalAlpha = 1;
  if (D.sc && D.sc.done) scCandle(D.sc); // v0.12.2: the candle stands, cold, and its smoke thins away as the dawn goes on
  for (const e of S.fighters.slice().sort((a, b) => a.y - b.y)) {
    const fa = F ? fallFade(e, D.t) : 1; if (fa <= 0.01) continue;
    if (fa >= 0.99) { drawFighter(e); continue; }
    const c = canvasFor('fadeF', E), x = fresh(c); x.setTransform(ctx.getTransform()); cx = x; drawFighter(e); cx = ctx; // whole, then faded: his lights fade with him
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = fa; ctx.drawImage(c, 0, 0); ctx.restore();
  }
  for (const h of S.halves) drawHalf(h);
  burnDraw(); // v0.37
  drawShots();
  if (!F || D.t < L.sword[0]) { if (o && ART.ron.ok) drawRonBlade(S.rn, o); else if (o && ART.ron.bad) drawRoninBlade(rx, GY, o); }
  drawParts(); drawSlashes(); if (c <= 0) drawFloats();
  ctx.restore();
  if (S.redFlash > 0) { const g = cx.createRadialGradient(RX, H / 2, H * 0.3, RX, H / 2, W * 0.6); g.addColorStop(0, 'rgba(184,36,44,0)'); g.addColorStop(1, `rgba(184,36,44,${S.redFlash * 0.9})`); cx.fillStyle = g; cx.fillRect(VL - 10, VT - 10, VR - VL + 20, VB - VT + 20); }
  const ha = 1 - (D.lost ? sstep(L.snap + L.snapDur, L.cam[0] + 0.4, D.t) : sstep(A.hud[0], A.hud[1], D.t));
  if (ha > 0) hudFade(ctx, E, v, ha);
  endWords(ctx, E, v, D);
  ctx.restore();
  giftDraw(ctx, E, v, D); // v0.18
  marksDraw(ctx, E, v, D); // v0.19
  if (rdOn()) rdDraw(ctx, E, v); // v0.45
}

// =====================================================================================================================================
// v0.12 B (prd-v0.12 section 8, as revised): night 1's dawn, watched. The first time night 1 is cleared, before its character is brushed: a
// cut through the dark to him kneeling at the cleft in the rock beside his door; the dark closes round him; TWENTY YEARS AGO, brushed; the past
// in panels, one after another (PAST); the bridge: his young face, the ink running down to leave his old one, the hat's shadow; back at the
// cleft he draws the wrapped sword out and stands with it across his open hands; the cloth comes off; he looks at it a long while; the draw,
// in a blink, with one ringing note; the candle's flame cut, the candle out; the slow sheathe and the click. Every clear after: the draw, the
// flame and the sheathe, and a tap skips them. Nothing is asked of the player. Without the present's paintings, or the place's, the dawn is as
// it was; a panel or the face that will not load is left out.
// =====================================================================================================================================
// v0.28 (prd-v0.28): a panel of the past waits for its reader. Its place in the told run (hold) ends where a tap may first turn it: its
// caption brushed in and the lock more; there the clock stops (R.w: the panel, how long it has waited, the engine's time it began) until a
// tap begun after that, or until it has shown its long (readLong). A panel with no caption runs on the walk's hold and does not wait.
const talkIn = (say) => T.scene.caption.in + T.scene.talk.step * clamp(Math.ceil((say ? say.length : 0) / T.scene.talk.row) - 1, 0, 4); // v0.45: how long a panel's words take to brush in
const readPoint = (say) => { const C = T.scene.caption; return C.delay + talkIn(say) + T.scene.read.lock; };
const readLong = (say, hold) => Math.max(T.scene.read.long, hold + (say ? say.length : 0) * T.scene.read.per); // v0.45: untouched, a long one stays longer
const pastHold = (cap) => (cap ? readPoint(cap) : T.scene.read.walk);
function readOn(R, Q, t0, dt) { // the clock after dt: it stops on a waiting panel's point and stays there while it waits
  if (R.w) { R.w.u += dt; if (R.w.p.hold + R.w.u >= R.w.p.long) R.w = null; return t0; }
  const t = t0 + dt, p = Q.find((q) => q.wait && t0 < q.at + q.hold && t >= q.at + q.hold);
  if (!p) return t;
  R.w = { p, u: 0, e0: EN.time }; return p.at + p.hold;
}
function readTap(R, p, E) { // a tap (short, still) begun once the panel waits turns it; one begun before (in the lock) does nothing
  if (!R.w || portrait(E) || p.startT < R.w.e0 || p.cancelled || E.time - p.startT >= T.tap.secs || Math.hypot(p.x - p.startX, p.y - p.startY) >= T.tap.px) return false;
  R.w = null; return true;
}
const markRect = (E) => { const M = T.scene.read.mark, x = E.w - E.safe.right - M.inset, y = E.h - E.safe.bottom - M.inset, r = M.r * 2.2; return { x: x - r, y: y - r, w: 2 * r, h: 2 * r }; }; // screen px, its widest breath
function markDraw(ctx, E, u) { // u: seconds it has shown. A pale dot, a fingertip's touch, and a thin ring breathing out from it
  const M = T.scene.read.mark, a = M.a * sstep(0, 0.6, u); if (a <= 0.005) return;
  const x = E.w - E.safe.right - M.inset, y = E.h - E.safe.bottom - M.inset, b = (u % M.breath) / M.breath;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fbeedd'; ctx.beginPath(); ctx.arc(x, y, M.r * (0.42 + 0.06 * Math.sin(b * Math.PI * 2)), 0, 7); ctx.fill();
  ctx.globalAlpha = a * (1 - b); ctx.strokeStyle = '#fbeedd'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, M.r * (0.8 + 1.4 * ease(b)), 0, 7); ctx.stroke(); ctx.restore();
}
const readMark = (ctx, E, R) => { if (R.w && R.w.u >= T.scene.read.mark.at) markDraw(ctx, E, R.w.u - T.scene.read.mark.at); };
const scCan = () => NT.id === 1 && !S.lesson && ART.scene.ok && ART.herm.ok && ART.ron.ok && ART.fall.ok && ART.kat.ok;
const scOn = () => !!(S && S.dawn && S.dawn.sc && !S.dawn.sc.done);
const swordOut = () => !!(S && S.dawn && S.dawn.sc && S.dawn.sc.kat); // from the draw on, he has the katana
function scGeo() { // where he kneels (his hand at the cleft), where he stands, and the flame (on the path his blade travels in the draw; th: the blade's angle as it crosses)
  const C = T.scene, ay = GY + T.paint.sink, kx = C.cleft[0] - C.reach - (T.brush.kneel[0] - FP.kneel.fx) * T.paint.ronin, x = kx + C.stand;
  const G = ronGeom(C.cut, -1, x, ay, 1), u = [Math.cos(G.al), Math.sin(G.al)], pv = [G.H[0] + u[0] * 6.5, G.H[1] + u[1] * 6.5];
  const th = G.al - G.f * C.flame.cross, d = C.flame.at * G.bl; // the blade turns about his hands from raised (al - f*sweep) down to the follow-through (al): the flame is on that way, not where it ends
  return { kx, x, ay, th, flame: [pv[0] + Math.cos(th) * d, pv[1] + Math.sin(th) * d] };
}
function scCues(again) { // again: watched again, the lines at the sword turn by themselves (there a tap ends it). the first time's beats laid end to end, in seconds from the scene's start; the past only as many panels as loaded
  const F = T.scene.full, Q = { fade: F.fade, panels: [] }, sum = (a) => a.reduce((x, y) => x + y, 0); let t = F.fade[2];
  Q.dim = [t + F.dim[0], t + F.dim[0] + F.dim[1]]; t = Q.dim[1];
  if (!T.scene.captions) { Q.words = t; t += sum(F.words) + F.gap; }
  if (T.scene.captions) for (const say of STORY.first) { const p = talkPanel([null, say]); p.at = t; Q.panels.push(p); t += p.hold; } // v0.45: the night itself, then what it brings back
  for (const [f, cap] of PAST) if (ART.past[f] && ART.past[f].ok) { const hold = pastHold(cap); Q.panels.push({ f, at: t, hold, long: readLong(cap, hold), cap: T.scene.captions ? cap : null, wait: !!cap }); t += hold; }
  if (Q.panels.length) t += F.panel[1] + F.gap;
  if (ART.past[FACE.join('|')].ok) { Q.face = t; t += sum(F.face); }
  Q.up = [t, t + F.up]; t += F.up;
  Q.pull = [t + F.pull[0], t + F.pull[0] + F.pull[1]]; t = Q.pull[1];
  Q.rise = t + F.rise; t = Q.rise;
  // v0.45: three lines at the sword, each waiting as a panel does: with it still wrapped, as the cloth has come away, and last before the draw
  const U = T.story.unwrap, say = (i, at, least) => { const p = talkPanel([null, STORY.unwrap[i]]); p.at = at; p.hold = Math.max(p.hold, least); if (again) { p.wait = false; p.hold = Math.max(U.long, least); } return p; };
  const told = T.scene.captions, s0 = say(0, t + U.at, 0); if (told) t = s0.at + s0.hold + U.gap;
  Q.unwrap = [t + F.unwrap[0], t + F.unwrap[0] + F.unwrap[1]]; t = Q.unwrap[1];
  const s1 = say(1, Q.unwrap[0], F.unwrap[1] + T.scene.cloth.fall), s2 = say(2, s1.at + s1.hold + U.gap, 0); Q.says = told ? [s0, s1, s2] : []; Q.reads = [...Q.panels, ...Q.says];
  Q.draw = Math.max(t + F.regard, told ? s2.at + s2.hold + U.breath : 0); Q.sheathe = Q.draw + F.sheathe; Q.end = Q.sheathe + SHEATHE_CLICK / T.scene.sheRate + F.end;
  return Q;
}
function scBegin(D) {
  const short = !!EN.save.get('dawnSeen', false);
  D.sc = { t: 0, short, Q: short ? T.scene.short : scCues(), done: false, kat: false, e0: EN.time, g: scGeo(), from: null, rags: null };
  S.overAt = now + 1e6; snd.quiet(0, true); // the dawn's buttons wait for the scene; the fight's sounds drop away
}
function scStep(D, dt) {
  const SC = D.sc, C = T.scene, Q = SC.Q, t0 = SC.t, t = (SC.t = SC.short ? t0 + dt : readOn(SC, Q.reads, t0, dt)), at = (x) => x != null && t0 < x && t >= x; // v0.28: a panel waits
  if (!SC.short && at(C.bell)) { snd.bell(); buzz(40); }
  if (at(Q.draw)) { snd.ring(); buzz(18); SC.kat = true; }
  if (at(Q.sheathe + SHEATHE_CLICK / C.sheRate)) { snd.sheath(); buzz(12); }
  if (Q.unwrap && at(Q.unwrap[0])) SC.rags = scRags(SC);
  if (t < Q.fade[1]) updRonin(dt); else scPose(SC);
  fx(dt);
  if (t >= Q.end) scEnd(D);
}
function scEnd(D) { // the dawn goes on from its camera rising, with him standing sheathed where the scene left him
  const SC = D.sc; if (SC.done) return;
  SC.done = true; SC.kat = true; for (const k in PANELS) delete PANELS[k]; for (const k in TALKS) delete TALKS[k];
  if (!SC.short && !SC.again) { EN.save.set('dawnSeen', true); S.memNote = memEarn('twenty', 'dawn'); } // v0.16: a memory returns (v0.28: not when watched again)
  D.t = T.dawn.cam[0]; scHold(); if (!SC.short) D.from = D.t;
  S.overAt = now + D.readyAt - D.t - T.over.wait;
}
function scSheathe(x, u) { const R = S.rn; R.x = x - RX - S.rstep; R.face = -1; S.pk = { t: Math.min(1.5, u), fa: -1, marks: [] }; sheathe(); S.pk = null; } // sheathe() on a lent clock, as dawnSheathe
const scHold = () => scSheathe(S.dawn.sc.g.x, 1.5);
function scPose(SC) {
  const C = T.scene, Q = SC.Q, t = SC.t, R = S.rn, g = SC.g; let G;
  if (Q.rise != null && t < Q.rise) G = ronGeom('kneel', 1, g.kx - C.pullBy * (Q.pull ? ease((t - Q.pull[0]) / (Q.pull[1] - Q.pull[0])) : 0), g.ay, 1);
  else if (t < Q.draw) G = ronGeom('regard', -1, g.x, g.ay, 1);
  else if (t < Q.sheathe) G = ronGeom(C.cut, -1, g.x, g.ay, 1);
  else { scSheathe(g.x, (t - Q.sheathe) * C.sheRate); return; }
  if (R.g && R.g.p === 'kneel' && G.p === 'regard') SC.from = { G: R.g, at: t }; // he rises: the kneel dissolves into his standing
  R.g = G; R.face = G.f; R.x = G.ax - RX - S.rstep;
}
function scRags(SC) { // the wrapping's rags, falling from along the sword as the cloth comes away
  const C = T.scene, G = ronGeom('regard', -1, SC.g.x, SC.g.ay, 1), p = G.W(SCP.regard.palm), r = makeRng(29), n = C.cloth.n, span = SC.Q.unwrap[1] - SC.Q.unwrap[0];
  return Array.from({ length: n }, (_, i) => ({ x: p[0] + 12 - i * 13, y: p[1] - C.lift, vx: (r() - 0.5) * 34, vy: -8 - r() * 22, a: r() * 3, va: (r() - 0.5) * 7, l: 6 + r() * 6, d: span * i / n }));
}
function sheathAt(file, H, al, f, grip, clip) { // the katana in its scabbard (or still wrapped), its painting's point grip at H, along al; clip: nothing right of it (in the rock)
  const A = ART.im[file], sc = (T.paint.blade - 6.5) / KLEN, c = pre(A, sc * DS);
  cx.save(); if (clip != null) { cx.beginPath(); cx.rect(VL - 10, VT - 10, clip - VL + 10, VB - VT + 20); cx.clip(); }
  cx.translate(H[0], H[1]); cx.rotate(al); cx.scale(1, f); cx.rotate(-KPHI);
  cx.drawImage(c, (A.x0 - grip[0]) * sc, (A.y0 - grip[1]) * sc, c.width / DS, c.height / DS); cx.restore();
}
function scFig(SC, G) {
  const C = T.scene, Q = SC.Q, t = SC.t;
  drawRonPaint(G, { cloth: !G.P.bare });
  if (G.p === 'kneel') { const h = G.W(T.brush.kneel); sheathAt('katana-wrapped', h, 0, 1, C.grip, C.cleft[0]); fist(h); }
  else if (G.p === 'regard') {
    const p = G.W(SCP.regard.palm), H = [p[0], p[1] - C.lift], k = Q.unwrap ? sstep(Q.unwrap[0], Q.unwrap[1], t) : 1, a0 = cx.globalAlpha;
    sheathAt('katana-sheathed', H, Math.PI, -1, C.palm);
    if (k < 1) { cx.globalAlpha = a0 * (1 - k); sheathAt('katana-wrapped', H, Math.PI, -1, C.palm); cx.globalAlpha = a0; }
  } else katPainted(G, 0);
}
function scRonin(SC) {
  const C = T.scene, G = S.rn.g, t = SC.t, F = SC.from; if (!G) return;
  cx.fillStyle = 'rgba(5,5,12,0.42)'; cx.beginPath(); cx.ellipse(G.ax + (G.p === 'kneel' ? 12 : 0), GY + 3, (G.p === 'kneel' ? 28 : 17) * K, 4.5 * K, 0, 0, Math.PI * 2); cx.fill();
  const a0 = cx.globalAlpha, k = F ? clamp((t - F.at) / C.rise, 0, 1) : 1;
  if (k < 1) { cx.globalAlpha = a0 * (1 - k); scFig(SC, F.G); cx.globalAlpha = a0 * k; }
  scFig(SC, G); cx.globalAlpha = a0;
  const u = t - SC.Q.draw; // the stroke: the arc his blade swept, from raised back by his side down through the flame to where it ends, for a moment
  if (u >= 0 && u < C.flash && G.p === C.cut) { cx.globalAlpha = a0 * (1 - u / C.flash); scArc(G); cx.globalAlpha = a0; }
}
function scArc(G) { // the blade's path in one bright thin arc: the tip's, with a faint sector behind it, crossing the flame
  const C = T.scene, pv = [G.H[0] + Math.cos(G.al) * 6.5, G.H[1] + Math.sin(G.al) * 6.5], a0 = G.al - G.f * C.sweep, d = G.f, r1 = G.bl, r0 = r1 * C.flame.at * 0.8;
  cx.fillStyle = 'rgba(255,232,224,0.2)'; cx.beginPath(); cx.arc(pv[0], pv[1], r1, a0, G.al, d < 0); cx.arc(pv[0], pv[1], r0, G.al, a0, d > 0); cx.closePath(); cx.fill();
  cx.lineCap = 'round'; cx.strokeStyle = 'rgba(12,6,10,0.5)'; cx.lineWidth = 3.4; cx.beginPath(); cx.arc(pv[0], pv[1], r1 - 0.8, a0, G.al, d < 0); cx.stroke(); // a dark edge under it: the moon is as pale as the arc
  cx.strokeStyle = 'rgba(255,250,244,0.98)'; cx.lineWidth = 1.7; cx.beginPath(); cx.arc(pv[0], pv[1], r1 - 0.8, a0, G.al, d < 0); cx.stroke();
  cx.strokeStyle = 'rgba(255,244,230,0.6)'; cx.lineWidth = 1; cx.beginPath(); cx.arc(pv[0], pv[1], r1 * C.flame.at, a0, G.al, d < 0); cx.stroke();
}
function scCleft() { // the crack at the foot of the rock beside his door, where the sword has lain
  const [x, h, w] = T.scene.cleft, P = [[x - w / 2, GY], [x - w * 0.3, GY - h * 0.4], [x - w * 0.45, GY - h * 0.75], [x - 0.5, GY - h], [x + w * 0.2, GY - h * 0.7], [x + w * 0.45, GY - h * 0.35], [x + w / 2, GY]];
  cx.fillStyle = '#030203'; poly(P); line(P.slice(0, 4), 0.8, 'rgba(246,207,186,0.45)');
}
function flameShape(x, y, h, w) { cx.beginPath(); cx.moveTo(x, y - h * 0.55); cx.bezierCurveTo(x + w * 0.62, y - h * 0.12, x + w * 0.56, y + h * 0.45, x, y + h * 0.45); cx.bezierCurveTo(x - w * 0.56, y + h * 0.45, x - w * 0.62, y - h * 0.12, x, y - h * 0.55); cx.fill(); }
function flameGlow(x, y, k, a) { if (a <= 0.01) return; cx.save(); cx.globalCompositeOperation = 'lighter'; const r = T.scene.flame.glow * Math.max(0.3, k), g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,190,110,${0.5 * a})`); g.addColorStop(1, 'rgba(255,150,80,0)'); cx.fillStyle = g; cx.fillRect(x - r, y - r, 2 * r, 2 * r); cx.restore(); }
function flameDraw(x, y, k, glow) { // k: its size; glow: its light
  const Fl = T.scene.flame, fl = 1 + 0.07 * Math.sin(now * 13.3) + 0.05 * Math.sin(now * 7.1 + 1), h = Fl.h * k * fl, w = Fl.w * k, sx = 0.5 * Math.sin(now * 3.3) * k;
  flameGlow(x, y, k, glow * fl);
  cx.fillStyle = '#ffa444'; flameShape(x + sx, y, h, w); cx.fillStyle = '#fff3d6'; flameShape(x + sx * 0.6, y + h * 0.14, h * 0.55, w * 0.5);
}
const scCutAge = (SC) => SC.t - SC.Q.draw + (SC.done && S.dawn ? S.dawn.t - T.dawn.cam[0] : 0); // seconds since the draw cut the flame (the dawn goes on from where the scene stopped)
function scCandle(SC) { // a thick candle on a flat stone, a tall flame where the draw will end; cut, the top drifts up, the wick goes dark and smokes
  const C = T.scene, Fl = C.flame, f = SC.g.flame, wy = f[1] + Fl.h * 0.42, x = f[0], tc = scCutAge(SC), top = wy + 1.5, cw = Fl.cw / 2;
  cx.fillStyle = '#2a2227'; cx.beginPath(); cx.ellipse(x, GY - 0.5, Fl.stone[0], Fl.stone[1], 0, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = 'rgba(255,190,120,0.25)'; cx.beginPath(); cx.ellipse(x, GY - 1.6, Fl.stone[0] - 2, Fl.stone[1] - 2, 0, Math.PI, Math.PI * 2); cx.fill();
  cx.fillStyle = '#efe4d0'; cx.fillRect(x - cw, top, cw * 2, GY - 2 - top); cx.fillStyle = 'rgba(10,7,9,0.42)'; cx.fillRect(x + cw * 0.35, top, cw * 0.65, GY - 2 - top);
  cx.strokeStyle = BLK; cx.lineWidth = 1.2; cx.strokeRect(x - cw, top, cw * 2, GY - 2 - top); // an outline, against the pale moon
  cx.fillStyle = '#f7eedd'; cx.beginPath(); cx.ellipse(x, top, cw, 1.8, 0, 0, Math.PI * 2); cx.fill(); cx.stroke();
  cx.fillStyle = '#e4d6bd'; cx.fillRect(x - cw * 0.55, top, 1.6, 7); cx.fillRect(x - cw * 0.1, top, 1.4, 4); // two runs of wax
  line([[x, top], [x, wy - Fl.wick]], 0.9, BLK);
  if (tc < 0) { flameDraw(x, f[1], 1, 1); return; }
  const up = clamp(tc / Fl.drift, 0, 1), dn = clamp(tc / Fl.out, 0, 1), W = Fl.w * 2, th = SC.g.th, dx = Math.cos(th) * W, dy = Math.sin(th) * W; // cut along the blade's line as it crossed
  const half = (s) => { cx.beginPath(); cx.moveTo(x - dx, f[1] - dy); cx.lineTo(x + dx, f[1] + dy); cx.lineTo(x + dx, f[1] + dy + s * 3 * W); cx.lineTo(x - dx, f[1] - dy + s * 3 * W); cx.closePath(); cx.clip(); };
  if (up < 1) { cx.save(); cx.globalAlpha = 1 - up; cx.translate(Fl.jump[0] * (1 + 0.5 * up), -Fl.jump[1] - Fl.rise * easeOut(up)); half(-1); flameDraw(x, f[1], 1 - 0.45 * up, 0); cx.restore(); } // the top has leapt along the stroke at once
  if (dn < 1) { cx.save(); half(1); flameDraw(x, f[1] + Fl.h * 0.4 * dn, 1 - dn, 0); cx.restore(); }
  const Sm = Fl.smoke, em = 1 - clamp(tc / Sm.ember, 0, 1); // the wick's tip glows dull orange, then goes dark
  if (em > 0) { cx.fillStyle = `rgba(255,110,40,${0.3 * em})`; cx.beginPath(); cx.arc(x, wy - Fl.wick, 3.4, 0, Math.PI * 2); cx.fill(); cx.fillStyle = `rgba(255,150,70,${0.9 * em})`; cx.beginPath(); cx.arc(x, wy - Fl.wick, 1.3, 0, Math.PI * 2); cx.fill(); }
  scSmoke(x, wy - Fl.wick, tc);
}
function scCandleLight(SC) { // its warm light on the ground and on him (over him); it goes with the flame
  const Fl = T.scene.flame, f = SC.g.flame, tc = scCutAge(SC), k = tc < 0 ? 1 : 1 - clamp(tc / (Fl.out * 2), 0, 1); if (k <= 0.01) return;
  const fl = 1 + 0.07 * Math.sin(now * 13.3) + 0.05 * Math.sin(now * 7.1 + 1), [r, a] = Fl.lit;
  cx.save(); cx.globalCompositeOperation = 'lighter';
  let g = cx.createRadialGradient(f[0], f[1], 0, f[0], f[1], r); g.addColorStop(0, `rgba(255,170,90,${a * k * fl})`); g.addColorStop(1, 'rgba(255,140,70,0)'); cx.fillStyle = g; cx.fillRect(f[0] - r, f[1] - r, 2 * r, 2 * r);
  cx.translate(f[0], GY); cx.scale(1, 0.18); g = cx.createRadialGradient(0, 0, 0, 0, 0, r * 0.9); g.addColorStop(0, `rgba(255,170,90,${1.6 * a * k * fl})`); g.addColorStop(1, 'rgba(255,140,70,0)'); cx.fillStyle = g; cx.fillRect(-r, -r, 2 * r, 2 * r); // the ground
  cx.restore();
}
let SMOKE_SPR = null;
function scSmoke(x, y0, age) { // a pale ribbon of soft puffs: thin at the wick, widening and curling as it climbs, leaning with the air, gone in about four (34 small draws a frame)
  const Sm = T.scene.flame.smoke; if (age <= 0 || age >= Sm.emit + Sm.life) return;
  if (!SMOKE_SPR) { // one soft puff: a pale heart in a darker sheath, so it shows against the dark rock, the red sky and the pale moon
    const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(244,236,232,0.9)'); r.addColorStop(0.3, 'rgba(226,216,214,0.65)'); r.addColorStop(0.6, 'rgba(140,122,130,0.35)'); r.addColorStop(0.85, 'rgba(80,64,72,0.12)'); r.addColorStop(1, 'rgba(70,55,63,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); SMOKE_SPR = c;
  }
  const N = 34, tl = Math.min(age, Sm.emit);
  for (let i = N - 1; i >= 0; i--) { // the oldest (highest) first, so the newest lie over it
    const tb = tl * (1 - i / (N - 1)), a = age - tb; if (a >= Sm.life) continue; // a parcel let go at tb, a seconds old
    const u = a / Sm.life, e = 1 - sstep(Sm.emit * 0.3, Sm.emit, tb), w = (Sm.w[0] + (Sm.w[1] - Sm.w[0]) * Math.sqrt(u)) * (0.45 + 0.55 * e);
    const al = Sm.a * Math.pow(1 - u, 1.2) * sstep(0, 0.12, a) * (0.3 + 0.7 * e); if (al < 0.01) continue;
    const px = x + Sm.drift * a + Sm.curl * Math.pow(a, 0.85) * Math.sin(a * 3.4 + tb * 0.8 + 0.4), py = y0 - Sm.rise * Sm.tau * (1 - Math.exp(-a / Sm.tau));
    cx.globalAlpha = Math.min(1, al * 0.75); cx.drawImage(SMOKE_SPR, px - w, py - w, w * 2, w * 2);
  }
  cx.globalAlpha = 1;
}
function scRagsDraw(SC) {
  const C = T.scene.cloth, R = SC.rags, Q = SC.Q; if (!R) return;
  for (const q of R) {
    const tau = SC.t - Q.unwrap[0] - q.d; if (tau < 0) continue;
    const a = 1 - sstep(C.fall * 0.6, C.fall, tau); if (a <= 0) continue;
    const tl = (-q.vy + Math.sqrt(q.vy * q.vy + 2 * C.g * Math.max(0, GY - 1.5 - q.y))) / C.g, tt = Math.min(tau, tl), x = q.x + q.vx * tt, y = q.y + q.vy * tt + 0.5 * C.g * tt * tt, an = q.a + q.va * tt;
    line([[x - Math.cos(an) * q.l / 2, y - Math.sin(an) * q.l / 2], [x + Math.cos(an) * q.l / 2, y + Math.sin(an) * q.l / 2]], 2.2, `rgba(226,214,190,${a})`);
  }
}
const faceDur = () => { const F = T.scene.full.face; return [F[0], F[1] + F[2] + F[3] + F[4] * 0.6, F[4] * 0.4]; };
function scDark(SC) { // how dark the place is: the cut through the dark; the dark closing round him for the past; the hat's shadow; back to the cleft
  const C = T.scene, Q = SC.Q, t = SC.t, F = Q.fade; if (!Q.dim) return t < F[1] ? sstep(F[0], F[1], t) : 1 - sstep(F[1], F[2], t);
  const f = C.full.face, h0 = Q.face != null ? Q.face + f[0] + f[1] + f[2] + f[3] : Infinity;
  return Math.max(t < F[1] ? sstep(F[0], F[1], t) : 1 - sstep(F[1], F[2], t), Math.max(sstep(Q.dim[0], Q.dim[1], t) * C.panel.veil, sstep(h0, h0 + f[4], t)) * (1 - sstep(Q.up[0], Q.up[1], t)));
}
// ---------- v0.45: a panel and its words. Every line of the story is set here, short or long: brushed in line by line under the painting just after
// it, gone with it, never over it. talkLay fits a run once for the screen: the lettering no smaller than the eye needs, the painting where it has
// always stood, moved up (and only then made smaller) for the run's longest words, all of it inside the safe area
const TALKS = {}; // the words as brushed, by panel, a line made a frame before they are needed; let go with the panel
const talkDrop = (key) => { delete PANELS[key]; delete TALKS[key]; };
Object.assign(CAP, { talk: T.scene.caption.cap });
const inkWide = (str) => { let w = 0; for (const ch of str) w += ((GL[ch] || GL[' ']).w * 0.8 + 0.28); return (w - 0.28); }; // in capitals, as inkWord sets it
function talkWrap(str, cap, width) { // each part on lines of its own, as few as fit, of much the same length, broken by choice where he takes a breath
  const L = [], y = [], W_ = width / cap; // y: where each line stands (leads from the first), a breath between two parts
  str.split('\n').forEach((part, i) => {
    const q = part.split(' '), N = q.length, wide = (a, b) => inkWide(q.slice(a, b).join(' ')); let n = 1;
    for (let a = 0, b = 1; b <= N; b++) if (b - a > 1 && wide(a, b) > W_) { n++; a = b - 1; }
    const mean = wide(0, N) / n, bad = (a, b) => { const w = wide(a, b), e = q[b - 1]; return w > W_ && b - a > 1 ? 1e3 : ((w - mean) / W_) ** 2 + (b === N ? 0 : /[.?:]"?$/.test(e) ? -0.03 : /,$/.test(e) ? -0.012 : e.length < 2 ? 0.03 : 0); };
    let best = Array.from({ length: N + 1 }, (_, b) => (b ? [bad(0, b), [b]] : [1e9, []])); // the best break into k lines up to each word
    for (let k = 2; k <= n; k++) best = best.map((_, b) => { let r = [1e9, []]; for (let a = k - 1; a < b; a++) { const c = best[a][0] + bad(a, b); if (c < r[0]) r = [c, [...best[a][1], b]]; } return r; });
    best[N][1].forEach((b, j, all) => { y.push(L.length ? y[y.length - 1] + 1 + (j || !i ? 0 : T.scene.talk.part) : 0); L.push(q.slice(j ? all[j - 1] : 0, b).join(' ')); });
  });
  return { L, y };
}
function talkLay(E, v, Q, foot = 0) { // foot: screen px kept free under the words (a memory's row of tellings)
  const sf = E.safe, id = [E.w, E.h, sf.left, sf.right, sf.top, sf.bottom, foot].join(); if (Q.lay && Q.lay.id === id) return Q.lay;
  const C = T.scene.caption, K = T.scene.talk, Mk = T.scene.read.mark, Pn = T.scene.panel, s = v.s, cap = Math.max(C.cap, K.px / s), pc = K.poem[0] / s;
  const w = Math.min(K.w, 2 * (MX - VL - 12 - sf.left / s), 2 * (VR - MX - (sf.right + Mk.inset + Mk.r * 2.2 + 4) / s)), lead = K.lead * cap;
  const tall = (p) => (p.poem ? p.poem.length * pc * K.poem[1] : p.cap ? talkWrap(p.cap, cap, w).y.at(-1) * lead + cap : 0) + (p.count ? lead : 0);
  const need = Math.max(...Q.map((p) => (p.f ? tall(p) : 0))), bot = VB - (sf.bottom + foot + K.pad) / s, top = VT + (sf.top + K.top) / s;
  const f = Math.min(Pn.y + Pn.h / 2, bot - need - K.gap), h = Math.min(Pn.h, f - top);
  return (Q.lay = { id, cap, pc, w, lead, h, y: f - h / 2, foot: f, bot });
}
function talkMade(key, str, cap, w, all) { // the words' lines, one made a call until all are wanted at once
  let k = TALKS[key]; const id = `${str}|${cap}|${w}`; if (!k || k.id !== id) k = TALKS[key] = { id, I: [], ...talkWrap(str, cap, w) };
  while (k.I.length < k.L.length) { k.I.push(inkMake('talk', k.L[k.I.length])); if (!all) break; }
  return k;
}
function talkLines(ctx, v, { I: L, y: ys }, y, lead, k, u, dur, al, glow) { // the lines from the first's middle y down, each wiped in after the last is well begun
  const n = L.length, one = dur / (1 + 0.6 * (n - 1));
  L.forEach((I, i) => {
    const e = ease(clamp((u - 0.6 * i * one) / one, 0, 1)); if (e <= 0) return;
    const w = I.W * k, h = I.H * k, yy = y + ys[i] * lead; ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.globalAlpha = al;
    ctx.beginPath(); ctx.rect(MX - w / 2, yy - h, w * e, 2 * h); ctx.clip();
    if (glow) { ctx.shadowColor = 'rgba(10,7,9,0.95)'; ctx.shadowBlur = 6 * DS; for (let j = 0; j < 2; j++) ctx.drawImage(I.c, MX - w / 2, yy - h / 2, w, h); ctx.shadowBlur = 2 * DS; }
    ctx.drawImage(I.c, MX - w / 2, yy - h / 2, w, h); ctx.restore();
  });
}
// one panel at u seconds from its start, d: [in, hold, out]; key: where its picture and words are kept while it shows. The painting is looked for as
// it begins, and not again: one that has not come leaves its words alone in the dark
function talkDraw(ctx, E, v, key, p, u, d, lay, al = 1) {
  const C = T.scene.caption, K = T.scene.talk, end = d[0] + d[1] + d[2]; if (u > end) { talkDrop(key); return; } if (u < -T.scene.panel.prep) return;
  if (p.pic == null && (u >= 0 || (p.f && tellsPainting(p.f)))) p.pic = !!p.f && tellsPainting(p.f);
  if (p.pic) panelShow(ctx, E, v, key, p.f, u, d, { a: al, h: lay.h, y: lay.y });
  const a = al * (1 - sstep(d[0] + d[1], end, u)), bare = !p.pic, cap = lay.cap * (bare ? K.alone[0] : 1), lead = K.lead * cap, uu = u - C.delay, box = p.box = { pic: p.pic ? [MX - lay.h * 0.75, lay.y - lay.h / 2, MX + lay.h * 0.75, lay.y + lay.h / 2] : null, lines: [] }; // box: what the checks read (stage units)
  const mark = (w, y, h) => box.lines.push([MX - w / 2, y - h / 2, MX + w / 2, y + h / 2]);
  let y = lay.foot + K.gap + cap / 2;
  if (p.poem) { // set as his death poems are
    const lh = lay.pc * K.poem[1]; y = bare ? K.alone[2] - lh * (p.poem.length - 1) / 2 : lay.foot + K.gap + lay.pc / 2;
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.font = `italic bold ${lay.pc}px Georgia,serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAPER;
    p.poem.forEach((l, i) => { ctx.globalAlpha = a * sstep(i * POEM.gap, i * POEM.gap + POEM.fade, uu); ctx.fillText(l, MX, y + i * lh); mark(ctx.measureText(l).width, y + i * lh, lay.pc); }); ctx.restore();
    y += (p.poem.length - 1) * lh + lay.pc / 2 + lay.lead - lay.cap / 2;
  } else if (p.cap) {
    const L = talkMade(key, p.cap, cap, bare ? Math.min(lay.w, K.alone[1]) : lay.w, u >= 0); if (bare) y = K.alone[2] - lead * L.y.at(-1) / 2;
    if (uu > 0) talkLines(ctx, v, L, y, lead, cap / CAP.talk, uu, talkIn(p.cap), a);
    if (u >= 0) { L.I.forEach((I, i) => mark(I.w * cap / CAP.talk, y + L.y[i] * lead, cap)); y += (L.y.at(-1) + 1) * lead; }
  }
  if (p.count) { // small, under an ending's last words: how many are still to find
    const c = K.count, I = inkWord('talk', p.count, ['#b39684', '#e6cdbb']), k = c[0] * lay.cap / CAP.talk; ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s);
    ctx.globalAlpha = a * sstep(p.words + c[1], p.words + c[1] + c[2], u); ctx.drawImage(I.c, MX - I.W * k / 2, y - I.H * k / 2, I.W * k, I.H * k); ctx.restore(); mark(I.w * k, y, I.cap * k);
  }
}
function sayDraw(ctx, E, v, key, p, u) { // a line over the living scene, dark-edged as the night's is: brushed in, held, faded
  const out = T.scene.full.panel[1]; if (u > p.hold + out) { talkDrop(key); return; } if (u < -T.scene.panel.prep) return;
  const cap = Math.max(T.scene.caption.cap, T.scene.talk.px / v.s), lead = T.scene.talk.lead * cap, L = talkMade(key, p.cap, cap, T.scene.talk.alone[1], u >= 0), y = T.story.unwrap.y - lead * L.y.at(-1) / 2;
  p.box = { pic: null, lines: L.I.map((I, i) => { const w = I.w * cap / CAP.talk, yy = y + L.y[i] * lead; return [MX - w / 2, yy - cap / 2, MX + w / 2, yy + cap / 2]; }) };
  if (u > 0) talkLines(ctx, v, L, y, lead, cap / CAP.talk, u, talkIn(p.cap), 1 - sstep(p.hold, p.hold + out, u), true);
}
function scWords(ctx, E, v, u) { // TWENTY YEARS AGO, in the game's brushed capitals: wiped in left to right, held, faded
  const d = T.scene.full.words, W_ = T.scene.words; if (u < 0 || u > d[0] + d[1] + d[2]) return;
  const I = inkWord('past', 'TWENTY YEARS AGO'), e = ease(u / d[0]), a = 1 - sstep(d[0] + d[1], d[0] + d[1] + d[2], u), x0 = MX - I.W / 2;
  ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.rect(x0, W_.y - I.H, I.W * e, 2 * I.H); ctx.clip(); ctx.drawImage(I.c, x0, W_.y - I.H / 2, I.W, I.H); ctx.restore();
}
function scDraw(ctx, E, v, D) {
  cx = ctx; DS = v.s * E.dpr; IV = 0; RIMC = '#f6cfba';
  const SC = D.sc, C = T.scene, Q = SC.Q, t = SC.t, A = T.dawn, M = endMoon(0), q = (x) => Math.round(x * 200);
  const lt = sstep(A.light[0], A.light[1], A.cam[0]) * sstep(C.lt, Q.end, t); // first light grows through the scene to where the dawn's stands when it goes on
  const back = layerFor('back', E, v, `0|0|${q(lt)}|${moonKey()}|${!!moonArt()}`, () => endSky(M, 0, 0, lt, 0)), fore = layerFor('fore', E, v, 'fore' + NT.id + hermOn() + !!placeOn(), drawFore);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(back, 0, 0); ctx.drawImage(fore, 0, 0); ctx.restore();
  ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s);
  hermTop(hermCanvas(false), VT - 10); hermFx();
  for (const d of S.decals) blot(d);
  const here = t >= Q.fade[1], R = S.rn, o = R.o;
  if (here) { scCleft(); scCandle(SC); scRonin(SC); scCandleLight(SC); }
  else if (o) { cx.fillStyle = 'rgba(5,5,12,0.42)'; cx.beginPath(); cx.ellipse(RX + R.x + S.rstep, GY + 3, 17 * K, 4.5 * K, 0, 0, Math.PI * 2); cx.fill(); drawRonStanding(R, o); }
  for (const h of S.halves) drawHalf(h);
  if (!here && o) drawRonBlade(R, o);
  drawParts(); drawSlashes(); if (here) scRagsDraw(SC);
  const ha = 1 - sstep(C.hud[0], C.hud[1], t); if (ha > 0) hudFade(ctx, E, v, ha);
  ctx.restore();
  const dk = scDark(SC);
  if (dk > 0.003) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(5,3,6,${dk})`; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
  if (Q.words != null) scWords(ctx, E, v, t - Q.words);
  if (Q.panels) Q.panels.forEach((p, i) => { const d = [C.full.panel[0], p.hold - C.full.panel[0], C.full.panel[1]]; talkDraw(ctx, E, v, 'p' + i, p, t - p.at, d, talkLay(E, v, Q.panels)); });
  if (Q.face != null) scFace(ctx, E, v, t - Q.face);
  if (Q.says) Q.says.forEach((p, i) => sayDraw(ctx, E, v, 's' + i, p, t - p.at)); // v0.45
  readMark(ctx, E, SC);
}

// ---------- a panel of the past, "brushed in" (v0.12 B; the next build's panels use it as it is): any image, revealed by a few broad strokes
// of a soft brush, left to right and top to bottom, over in seconds; held; faded over out. The image and its strokes are made once, at the size
// they are drawn, just before it begins (and let go after); a frame draws the panel, and while it is brushed in, a few slivers of each stroke.
const PANELS = {};
function brushBand(x, w, h, k, n, r) { // one broad stroke across the panel, of bristles: ragged along its edges (v0.15: its ends are panelEdge's)
  const yc = h * (0.06 + 0.88 * (k + 0.5) / n), th = 0.88 * h / n * 0.62, N = 30;
  x.strokeStyle = '#000'; x.lineCap = 'round'; x.lineWidth = th * 2 / N * 2.4;
  for (let i = 0; i < N; i++) {
    const o = i / (N - 1) * 2 - 1, e = Math.abs(o), y = yc + o * th + (r() - 0.5) * 2;
    const x0 = w * (0.004 + 0.01 * r()), x1 = w * (0.996 - 0.01 * r());
    x.globalAlpha = e > 0.85 ? 0.55 + 0.4 * r() : 0.95; x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo((x0 + x1) / 2, y + (r() - 0.5) * th * 0.15, x1, y + (r() - 0.5) * 2); x.stroke();
  }
  x.globalAlpha = 1;
}
function panelEdge(c, seed) { // v0.15: the panel's left and right ends: soft, and in and out along their height as a dry brush leaves them (no straight bands)
  const x = c.getContext('2d'), w = c.width, h = c.height, step = Math.max(1, h / 160);
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out';
  for (let y = 0; y < h; y += step) for (const s of [0, 1]) {
    const n = WINDN(y / h * 9 + seed * 17 + s * 50), d = w * (0.035 + 0.06 * n * n), a = s ? w : 0, b = s ? w - d : d, g = x.createLinearGradient(a, 0, b, 0);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.35, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(s ? w - d : 0, y, d, step + 0.5);
  }
  return c;
}
function panelGet(key, file, w, h, also) { // w, h: stage units; also: a second image made at the same size (the face's old one)
  const W_ = Math.max(1, Math.round(w * DS)), H_ = Math.max(1, Math.round(h * DS)), id = `${file}@${W_}x${H_}`;
  if (PANELS[key] && PANELS[key].id === id) return PANELS[key];
  const mk = (a, b) => Object.assign(document.createElement('canvas'), { width: a, height: b }), at = (f) => { const c = mk(W_, H_); c.getContext('2d').drawImage(ART.im[f].im, 0, 0, W_, H_); return c; };
  const n = T.scene.panel.bands, r = makeRng(7 + key.length * 13), bands = [];
  const edge = panelEdge(mk(Math.ceil(W_ / 2), Math.ceil(H_ / 2)), key.length);
  for (let k = 0; k < n; k++) { const c = mk(Math.ceil(W_ / 2), Math.ceil(H_ / 2)), g = c.getContext('2d'); brushBand(g, c.width, c.height, k, n, r); g.globalCompositeOperation = 'destination-in'; g.drawImage(edge, 0, 0); bands.push(c); }
  const im = at(file), full = mk(W_, H_), xf = full.getContext('2d');
  for (const b of bands) xf.drawImage(b, 0, 0, W_, H_);
  xf.globalCompositeOperation = 'source-in'; xf.drawImage(im, 0, 0);
  return (PANELS[key] = { id, W: W_, H: H_, im, bands, full, tmp: mk(W_, H_), also: also ? at(also) : null, own: also ? mk(W_, H_) : null });
}
function panelMask(x, P, rev) { // each stroke runs left to right, the next starting before the last is done; its leading edge is wet and soft
  const n = P.bands.length, sw = T.scene.panel.soft * P.W, w = P.wet || (P.wet = Object.assign(document.createElement('canvas'), { width: P.W, height: P.H })), g = w.getContext('2d');
  P.bands.forEach((b, k) => {
    const s = n > 1 ? 0.45 * k / (n - 1) : 0, e = (-T.scene.panel.soft + (1 + T.scene.panel.soft) * ease(clamp((rev - s) / 0.55, 0, 1))) * P.W, kx = b.width / P.W, end = Math.min(P.W, e);
    if (end < 1) return;
    if (e - sw >= P.W) { x.drawImage(b, 0, 0, b.width, b.height, 0, 0, P.W, P.H); return; }
    // v0.15: the wet edge is one smooth fade, slanted as a brush's tip (no stepped slivers)
    const sl = k % 2 ? 0.3 : -0.22, L = Math.hypot(1, sl), y0 = P.H / 2, gr = g.createLinearGradient(e - sw, y0, e - sw + sw / L / L, y0 + sl * sw / L / L);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, P.W, P.H); g.drawImage(b, 0, 0, b.width, b.height, 0, 0, P.W, P.H);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(0, 0, P.W, P.H);
    x.drawImage(w, 0, 0);
  });
}
// u: seconds since it began; d: [in, hold, out]; o: w, h, x, y (stage units, its middle), content: a canvas drawn in the image's place, also: a
// second image made with it, a: its strength. Returns the panel, made, or null.
function panelShow(ctx, E, v, key, file, u, d, o = {}) {
  const Pn = T.scene.panel, total = d[0] + d[1] + d[2];
  if (u > total) { delete PANELS[key]; return null; }
  if (u < -Pn.prep) return null;
  const im = ART.im[file].im, h = o.h || Pn.h, w = o.w || h * im.width / im.height, P = panelGet(key, file, w, h, o.also);
  if (u < 0) return P;
  const a = (o.a != null ? o.a : 1) * (1 - sstep(d[0] + d[1], total, u)), rev = clamp(u / d[0], 0, 1), content = o.content ? o.content(P, u) : null;
  const X = Math.round(E.dpr * (v.ox + ((o.x != null ? o.x : MX) - w / 2) * v.s)), Y = Math.round(E.dpr * (v.oy + ((o.y != null ? o.y : Pn.y) - h / 2) * v.s));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
  if (rev >= 1 && !content) ctx.drawImage(P.full, X, Y);
  else {
    const x = fresh(P.tmp);
    if (rev >= 1) { x.drawImage(content, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(P.full, 0, 0); }
    else { panelMask(x, P, rev); x.globalCompositeOperation = 'source-in'; x.drawImage(content || P.im, 0, 0); }
    ctx.drawImage(P.tmp, X, Y);
  }
  ctx.restore();
  return P;
}
// his face: young, in ink; the ink runs down as wet ink does, column by column, and what it leaves is the same face grown old; then the shadow
// of his hat comes down over it
function scFace(ctx, E, v, u, a = 1) { // a (v0.16): its strength, for a memory watched again
  const F = T.scene.full.face, s = T.scene.panel.face, i1 = F[0] + F[1], i2 = i1 + F[2], i3 = i2 + F[3];
  panelShow(ctx, E, v, 'face', 'face-young', u, faceDur(), { w: s, h: s, a, also: 'face-old', content: u < i1 ? null : (P) => {
    const x = fresh(P.own), W_ = P.W, H_ = P.H;
    if (u < i2) {
      const ru = (u - i1) / F[2], N = 96, cw = W_ / N;
      x.fillStyle = '#f0e7d3'; x.fillRect(0, 0, W_, H_); x.globalAlpha = sstep(0.1, 0.8, ru); x.drawImage(P.also, 0, 0);
      x.globalCompositeOperation = 'darken';
      for (let i = 0; i < N; i++) { const h = WINDN(i / 5), d = WINDN(i / 3 + 40); x.globalAlpha = Math.pow(1 - ru, 0.7 + h); x.drawImage(P.im, i * cw, 0, cw + 0.5, H_, i * cw, H_ * ru * ru * (0.15 + 0.7 * h), cw + 0.5, H_ * (1 + ru * (0.1 + 0.5 * d))); } // neighbours run alike, as a wet sheet does, with here and there a longer drip
    } else x.drawImage(P.also, 0, 0);
    if (u > i3) { // v0.15: the shadow of his hat's wide brim: a long shallow curve, soft and a little ragged (straw), coming down until only the mouth and chin show
      const e = ease((u - i3) / (F[4] * 0.6)), ye = lerp(-0.3, 0.4, e) * H_ + 0.04 * H_ * clamp((u - i3 - F[4] * 0.6) / (F[4] * 0.4), 0, 1), soft = 0.08 * H_, N = 28, M = 32;
      const brim = (o) => { x.beginPath(); x.moveTo(-5, -5); x.lineTo(W_ + 5, -5); for (let i = M; i >= 0; i--) { const px = W_ * i / M, q = (px - W_ / 2) / (W_ * 0.72); x.lineTo(px, ye + o + 0.15 * H_ * (1 - q * q) + 0.02 * H_ * WINDN(i * 0.9 + 11)); } x.closePath(); x.fill(); };
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = 'rgba(10,7,9,0.11)';
      for (let k = 0; k < N; k++) brim(soft * (2 * k / (N - 1) - 2));
      x.fillStyle = 'rgba(10,7,9,0.9)'; brim(-2.2 * soft);
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    return P.own;
  } });
}

// =====================================================================================================================================
// v0.15 (prd-v0.15.md): the story across the nights. The first time a night opens, one line is brushed and the night waits for it. v0.45: at a
// won dawn, what he feels on the road he walked, in panels (READ). Both run when a night is
// entered the player's way (the road, the lesson's end, "again"); the checks' bare setScene('play') skips them, as it skips the road.
// =====================================================================================================================================
Object.assign(CAP, { line: T.story.line.cap });
const DROP_W = { katana: 1, nodachi: 1 }; // night 4: a fallen man's sword drops and lies on the road; a club, a halberd or a kunai does not
const seenList = (k) => { const a = EN.save.get(k, []); return Array.isArray(a) ? a.filter((n) => Number.isInteger(n)) : []; };
function lineBegin() { S.line = { t: 0, held: true, str: STORY.lines[NT.id] }; EN.save.set('linesSeen', [...seenList('linesSeen'), NT.id]); }
function lineStep(dt) { // held: he stands, nothing comes, the incense waits; then the night opens as the line fades
  const L = S.line, d = T.story.line.d; L.t += dt;
  if (L.held) { updRonin(dt); fx(dt); if (L.t >= d[0] + d[1]) L.held = false; }
  if (L.t >= d[0] + d[1] + d[2]) S.line = null;
}
function lineCut() { const L = S.line, d = T.story.line.d; L.t = Math.max(L.t, d[0] + d[1]); L.held = false; }
function storyLine(ctx, E, v, str, u, d, y, al = 1) { // a line in the captions' brushed capitals, laid down left to right, held, faded; dark-edged so it reads on the moon
  const I = inkWord('line', str), end = d[0] + d[1] + d[2]; if (u <= 0 || u > end) return;
  const k = Math.min(1, (VR - VL - 24) / I.W), w = I.W * k, h = I.H * k, x0 = MX - w / 2, D_ = v.s * E.dpr;
  ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.globalAlpha = al * (1 - sstep(d[0] + d[1], end, u));
  ctx.beginPath(); ctx.rect(x0, y - h, w * ease(clamp(u / d[0], 0, 1)), 2 * h); ctx.clip();
  ctx.shadowColor = 'rgba(10,7,9,0.95)'; ctx.shadowBlur = 6 * D_; for (let i = 0; i < 2; i++) ctx.drawImage(I.c, x0, y - h / 2, w, h);
  ctx.shadowBlur = 2 * D_; ctx.drawImage(I.c, x0, y - h / 2, w, h); ctx.restore();
}
const lineDraw = (ctx, E, v) => storyLine(ctx, E, v, S.line.str, S.line.t, T.story.line.d, T.story.line.y);
function dropSword(b) { // a fallen man's sword drops from his hand and lies on the roof
  const W_ = weaponOf(b), c = W_.c || [b.x, midY(b)];
  S.parts.push({ k: 'wpn', w: W_.w, pk: W_.pk, fy: W_.fy, len: W_.L, sc: W_.sc, x: c[0], y: c[1], vx: (b.vx || 0) * 0.4 + (Math.random() - 0.5) * 40, vy: -40, rot: W_.a, vr: (Math.random() - 0.5) * 3, life: 0, max: T.disarm.stay, g: 900, sticks: false, sy: GY + 6, stuck: false, fell: true });
}
// v0.45: what he feels, on the road the night was won on: at each stop's won dawn once its character and seal have shown, after the student's
// duel, and at the palace the endings; each the first time it is won, kept in the save as readings.<place>.<road>: 'kept' (open in its memory;
// it still plays the next time it is won) and 'seen' (it has played to its end). S.rd is the run of panels as it stands
const roadOf = (lv) => (lv > 0 ? 'mercy' : lv < 0 ? 'blood' : 'earth');
const ROADS = ['earth', 'mercy', 'blood'];
const rdAll = () => okObj(EN.save.get('readings', {})) || {};
const rdHas = (key, road) => (okObj(rdAll()[key]) || {})[road] || null;
const rdKeep = (key, road, how) => { const a = rdAll(); EN.save.set('readings', { ...a, [key]: { ...okObj(a[key]), [road]: how } }); };
const heard = () => !!rdHas('student', 'mercy'); // the confession: before it the gate's mercy panels would tell what only the student may
const rdOn = () => !!(S && S.rd && S.rd.on);
const rdDue = () => !!(S && S.rd && !S.rd.done); // panels still to come, or showing: no button wakes
const tellsPainting = (f) => { const F = ART.past[f] || ART.tale[f]; return !!(F && F.ok); };
// a panel in the reader's terms: at: its second in the run; hold: when a tap may first turn it; long: how long it shows untouched; one with
// neither painting nor words has nothing to show
function talkPanel([f, say, poem], count) {
  const st = T.scene.read.still, cap = Array.isArray(say) ? say.map((q) => q.toUpperCase()).join('\n') : say ? say.toUpperCase() : null, p = { f, cap, wait: true };
  if (poem) { p.poem = poem; p.words = T.scene.caption.delay + (poem.length - 1) * POEM.gap + POEM.fade; p.hold = p.words + T.scene.read.lock; }
  else if (cap) { p.words = readPoint(cap) - T.scene.read.lock; p.hold = readPoint(cap); } else { p.words = st[0]; p.hold = st[0]; }
  if (count) { const C = T.scene.talk.count; p.count = count; p.hold = Math.max(p.hold, p.words + C[1] + C[2]); }
  p.long = !cap && !poem ? st[1] : readLong(cap || poem.join(' '), p.hold); return p;
}
const talkRows = (key, road) => READ[key][road].filter(([f, say, poem]) => say || poem || tellsPainting(f));
function rdMake(key, road, at) { // the run laid out from the dark's closing; it waits for its moment (at, on the dawn's or the duel's clock)
  const Dn = T.story.dawn, rows = talkRows(key, road), n = rows.length, Q = []; let t = Dn.dark[0];
  const left = key === 'palace' ? ROADS.filter((r) => r !== road && !rdHas(key, r)).length : null;
  rows.forEach((r, i) => { const p = talkPanel(r, left != null && i === n - 1 ? STORY.ends[left] : null); p.at = t; t += p.hold; Q.push(p); });
  S.rd = { key, road, at: at + Dn.at, t: 0, on: false, done: false, Q, end: t + Dn.panel[1] + Dn.dark[1] };
}
function rdDawn(D) { // which panels this dawn has: the road's own, once; at the gate the earth's stand in for mercy's until the confession
  const key = STOPS[NT.id]; if (!key || !S.story || D.lost) return;
  let road = roadOf(D.lv); if (key === 'gate' && road === 'mercy' && !heard()) road = 'earth';
  if (rdHas(key, road) !== 'seen') { rdMake(key, road, D.readyAt); return true; }
}
function rdStep(dt) { // true once it is over
  const R = S.rd;
  if (!R.on) { R.on = true; if (!rdHas(R.key, R.road)) rdKeep(R.key, R.road, 'kept'); } // his from here, whatever happens to the page; watched to its end it does not come again
  R.t = readOn(R, R.Q, R.t, dt); if (R.t < R.end) return false;
  R.done = true; R.on = false; R.Q.forEach((_, i) => talkDrop('q' + i)); rdKeep(R.key, R.road, 'seen');
  const m = MEMS.find((q) => (R.key === 'palace' ? q.end === R.road : q.key === R.key));
  if (m.late) S.memNote = memEarn(m.key, S.duel ? 'duel' : 'dawn'); else if (memGot(m) && !memOwed().includes(m.key)) EN.save.set('memGlow', [...memOwed(), m.key]); // its scroll glows once on the road: something new is in it
  return true;
}
function rdDraw(ctx, E, v) {
  const R = S.rd, Dn = T.story.dawn, t = R.t, a = Dn.veil * sstep(0, Dn.dark[0], t) * (1 - sstep(R.end - Dn.dark[1], R.end, t)), lay = talkLay(E, v, R.Q);
  if (a > 0.003) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(5,3,6,${a})`; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
  DS = v.s * E.dpr;
  R.Q.forEach((p, i) => talkDraw(ctx, E, v, 'q' + i, p, t - p.at, [Dn.panel[0], p.hold - Dn.panel[0], Dn.panel[1]], lay));
  readMark(ctx, E, R);
}

// ---------- B4: the brush. The night's character, brushed on the moon in code. Each stroke is a smoothed path resampled every stage unit, with a
// pressure profile (a wet, pressed start; a body that breathes; a pressed stop, or a sweep that tapers dry). It is drawn as a solid core that
// thins away where the brush runs dry, with seeded bristle streaks over it. On the inside of a bend nothing reaches further from the path than
// the bend's own radius, so the hook stays one stroke and never breaks into hairs. A stroke earned only part-way runs dry where it stops.
// This rooftop's character is 月 (moon), in the standard stroke order: 1 the left side, down and sweeping left; 2 the top and the right side,
// turning down and ending in a hook to the left; 3 and 4 the two inner horizontals, left to right. Points are [x, y] in the character's square.
// TO BE CHECKED BY A READER OF JAPANESE BEFORE A RELEASE: the character, its stroke order and directions, and its proportions.
// end: 'sweep' tapers away dry, 'hook' tapers dry through the flick, 'stop' presses and stops; press: [control point, more ink, spread];
// tail: the control point the taper and the dry brush start from. A point given twice is a corner the smoothing keeps sharp.
const GLYPH_MOON = [
  { pts: [[0.308, 0.05], [0.302, 0.3], [0.262, 0.6], [0.18, 0.84], [0.06, 0.985]], w: 0.097, seed: 21, end: 'sweep', press: [], tail: 2 },
  { pts: [[0.3, 0.07], [0.55, 0.064], [0.79, 0.056], [0.79, 0.056], [0.805, 0.11], [0.805, 0.5], [0.8, 0.83], [0.797, 0.935], [0.797, 0.935], [0.69, 0.852]], w: 0.088, seed: 33, end: 'hook', press: [[2, 0.24, 0.03], [7, 0.14, 0.03]], tail: 8 },
  { pts: [[0.29, 0.33], [0.55, 0.318], [0.8, 0.305]], w: 0.07, seed: 47, end: 'stop', press: [[2, 0.22, 0.05]] },
  { pts: [[0.272, 0.578], [0.55, 0.566], [0.8, 0.553]], w: 0.07, seed: 59, end: 'stop', press: [[2, 0.22, 0.05]] },
];
// v0.6: the other nights' characters, in the same form, written for this game (traced by eye against an open stroke-order reference used only to
// check against; none of its data is here). Each was checked stroke by stroke (count, order, start, end, direction) against that reference;
// GLYPH_OK names those that passed. One that did not brushes GLYPH_CIRCLE instead. TO BE CHECKED BY A READER OF JAPANESE BEFORE A RELEASE.
// v0.10: 嵐 (storm), 12 strokes, 山 over 風: 1 山's middle, down; 2 its left side, down and turning along the foot; 3 its right side, down;
// then 風 under it as before: 4 the left side, down and sweeping left; 5 the top and the right side, bowing out to the foot and flicking up;
// 6 the short left-falling stroke under the top; 7, 8, 9 口; 10 the middle, straight down through it; 11 the foot, rising to the right; 12 the dot.
const GLYPH_STORM = [
  { pts: [[0.478, 0.04], [0.5, 0.08], [0.498, 0.19]], w: 0.05, seed: 101, end: 'stop', press: [[0, 0.2, 0.1]] },
  { pts: [[0.29, 0.11], [0.305, 0.16], [0.3, 0.26], [0.3, 0.26], [0.45, 0.24], [0.66, 0.21]], w: 0.05, seed: 103, end: 'stop', press: [[2, 0.2, 0.04]] },
  { pts: [[0.715, 0.06], [0.735, 0.11], [0.712, 0.18], [0.69, 0.25]], w: 0.05, seed: 105, end: 'stop', press: [] },
  { pts: [[0.235, 0.37], [0.265, 0.41], [0.265, 0.55], [0.24, 0.68], [0.18, 0.81], [0.08, 0.9]], w: 0.056, seed: 107, end: 'sweep', press: [], tail: 3 },
  { pts: [[0.3, 0.38], [0.5, 0.355], [0.69, 0.322], [0.69, 0.322], [0.7, 0.4], [0.685, 0.55], [0.69, 0.7], [0.73, 0.81], [0.8, 0.885], [0.89, 0.912], [0.89, 0.912], [0.928, 0.78]], w: 0.052, seed: 109, end: 'hook', press: [[2, 0.24, 0.03], [9, 0.12, 0.03]], tail: 10 },
  { pts: [[0.565, 0.445], [0.51, 0.445], [0.44, 0.475], [0.35, 0.5]], w: 0.05, seed: 113, end: 'sweep', press: [], tail: 2 },
  { pts: [[0.325, 0.58], [0.345, 0.65], [0.365, 0.72]], w: 0.044, seed: 127, end: 'stop', press: [] },
  { pts: [[0.37, 0.585], [0.48, 0.57], [0.585, 0.56], [0.585, 0.56], [0.57, 0.61], [0.555, 0.645]], w: 0.044, seed: 131, end: 'stop', press: [[2, 0.2, 0.04]] },
  { pts: [[0.39, 0.705], [0.49, 0.69], [0.595, 0.683]], w: 0.042, seed: 137, end: 'stop', press: [[2, 0.2, 0.05]] },
  { pts: [[0.445, 0.495], [0.457, 0.64], [0.45, 0.79]], w: 0.046, seed: 139, end: 'stop', press: [] },
  { pts: [[0.28, 0.855], [0.42, 0.83], [0.56, 0.8]], w: 0.054, seed: 149, end: 'sweep', press: [[0, 0.15, 0.1]], tail: 1 },
  { pts: [[0.55, 0.745], [0.6, 0.8], [0.628, 0.875]], w: 0.05, seed: 151, end: 'stop', press: [[2, 0.25, 0.08]] },
];
// 影 (shadow), 15 strokes: 1 to 4 日 (left side, top and right side, the middle, the foot); 5, 6 亠 (the dot, the long horizontal); 7, 8, 9 口;
// 10, 11, 12 小 (the middle, down and hooking left; the left dot; the right dot); 13, 14, 15 彡, three strokes falling left, each longer.
const GLYPH_SHADOW = [
  { pts: [[0.19, 0.15], [0.21, 0.25], [0.23, 0.34]], w: 0.048, seed: 201, end: 'stop', press: [] },
  { pts: [[0.21, 0.145], [0.33, 0.132], [0.44, 0.135], [0.44, 0.135], [0.425, 0.22], [0.405, 0.315]], w: 0.048, seed: 203, end: 'stop', press: [[2, 0.2, 0.04]] },
  { pts: [[0.245, 0.24], [0.3, 0.23], [0.36, 0.22]], w: 0.042, seed: 207, end: 'stop', press: [[2, 0.18, 0.06]] },
  { pts: [[0.25, 0.33], [0.31, 0.316], [0.37, 0.3]], w: 0.042, seed: 209, end: 'stop', press: [[2, 0.18, 0.06]] },
  { pts: [[0.27, 0.345], [0.305, 0.36], [0.34, 0.38]], w: 0.05, seed: 211, end: 'stop', press: [[2, 0.25, 0.1]] },
  { pts: [[0.07, 0.445], [0.27, 0.42], [0.49, 0.39]], w: 0.046, seed: 223, end: 'stop', press: [[2, 0.2, 0.04]] },
  { pts: [[0.18, 0.5], [0.2, 0.56], [0.23, 0.65]], w: 0.046, seed: 227, end: 'stop', press: [] },
  { pts: [[0.19, 0.49], [0.3, 0.49], [0.43, 0.472], [0.43, 0.472], [0.42, 0.53], [0.395, 0.57]], w: 0.046, seed: 229, end: 'stop', press: [[2, 0.2, 0.04]] },
  { pts: [[0.25, 0.62], [0.34, 0.605], [0.44, 0.595]], w: 0.042, seed: 233, end: 'stop', press: [[2, 0.18, 0.06]] },
  { pts: [[0.32, 0.635], [0.33, 0.7], [0.33, 0.8], [0.32, 0.84], [0.32, 0.84], [0.22, 0.8]], w: 0.052, seed: 239, end: 'hook', press: [], tail: 4 },
  { pts: [[0.18, 0.68], [0.17, 0.75], [0.13, 0.82]], w: 0.054, seed: 241, end: 'sweep', press: [], tail: 1 },
  { pts: [[0.4, 0.67], [0.46, 0.71], [0.49, 0.75]], w: 0.05, seed: 251, end: 'stop', press: [[2, 0.25, 0.1]] },
  { pts: [[0.71, 0.13], [0.7, 0.2], [0.63, 0.29], [0.55, 0.38]], w: 0.06, seed: 257, end: 'sweep', press: [], tail: 2 },
  { pts: [[0.735, 0.33], [0.71, 0.42], [0.62, 0.52], [0.54, 0.59]], w: 0.062, seed: 263, end: 'sweep', press: [], tail: 2 },
  { pts: [[0.755, 0.53], [0.72, 0.64], [0.62, 0.78], [0.43, 0.92]], w: 0.066, seed: 269, end: 'sweep', press: [], tail: 2 },
];
// 道 (the way), 12 strokes: 1, 2 the two dots; 3 the horizontal; 4 the short left-falling stroke; 5 to 9 目 (left side, top and right side
// with its little hook, the three horizontals); 10, 11, 12 辶 (the dot; the turn, down, out and down; the long sweep out to the right).
const GLYPH_WAY = [
  { pts: [[0.41, 0.14], [0.455, 0.175], [0.48, 0.21]], w: 0.05, seed: 301, end: 'stop', press: [[2, 0.25, 0.1]] },
  { pts: [[0.645, 0.085], [0.62, 0.14], [0.56, 0.21]], w: 0.05, seed: 303, end: 'stop', press: [] },
  { pts: [[0.32, 0.3], [0.53, 0.27], [0.77, 0.255]], w: 0.05, seed: 307, end: 'stop', press: [[2, 0.2, 0.04]] },
  { pts: [[0.5, 0.3], [0.495, 0.34], [0.46, 0.385]], w: 0.046, seed: 311, end: 'sweep', press: [], tail: 1 },
  { pts: [[0.405, 0.4], [0.42, 0.55], [0.415, 0.72]], w: 0.048, seed: 313, end: 'stop', press: [] },
  { pts: [[0.43, 0.405], [0.55, 0.385], [0.66, 0.37], [0.66, 0.37], [0.67, 0.52], [0.665, 0.69], [0.665, 0.69], [0.615, 0.675]], w: 0.048, seed: 317, end: 'hook', press: [[2, 0.2, 0.04]], tail: 6 },
  { pts: [[0.44, 0.505], [0.51, 0.49], [0.58, 0.48]], w: 0.042, seed: 331, end: 'stop', press: [[2, 0.18, 0.06]] },
  { pts: [[0.44, 0.59], [0.52, 0.575], [0.59, 0.57]], w: 0.042, seed: 337, end: 'stop', press: [[2, 0.18, 0.06]] },
  { pts: [[0.44, 0.7], [0.52, 0.685], [0.6, 0.67]], w: 0.042, seed: 347, end: 'stop', press: [[2, 0.18, 0.06]] },
  { pts: [[0.15, 0.16], [0.21, 0.205], [0.25, 0.26]], w: 0.054, seed: 349, end: 'stop', press: [[2, 0.25, 0.1]] },
  { pts: [[0.06, 0.44], [0.14, 0.43], [0.225, 0.41], [0.225, 0.41], [0.205, 0.5], [0.2, 0.56], [0.235, 0.64], [0.235, 0.68]], w: 0.05, seed: 353, end: 'stop', press: [[2, 0.2, 0.04]] },
  { pts: [[0.05, 0.75], [0.17, 0.73], [0.27, 0.735], [0.45, 0.8], [0.62, 0.845], [0.83, 0.83]], w: 0.06, seed: 359, end: 'sweep', press: [[4, 0.3, 0.08]], tail: 4 },
];
// v0.31: 門 (gate), 8 strokes, two halves: 1 the left side, straight down; 2 the left half's top, turning down its right side to the box's foot;
// 3, 4 the left box's middle and foot; 5 the right half's left side, down to its box's foot; 6 the right half's top, turning down the long
// right side and hooking left at the foot; 7, 8 the right box's middle and foot.
const GLYPH_GATE = [
  { pts: [[0.16, 0.06], [0.158, 0.5], [0.155, 0.96]], w: 0.085, seed: 81, end: 'stop', press: [[0, 0.2, 0.04]] },
  { pts: [[0.16, 0.075], [0.3, 0.072], [0.415, 0.068], [0.415, 0.068], [0.418, 0.25], [0.418, 0.43]], w: 0.072, seed: 83, end: 'stop', press: [[2, 0.22, 0.03]] },
  { pts: [[0.175, 0.248], [0.3, 0.246], [0.405, 0.243]], w: 0.062, seed: 87, end: 'stop', press: [[2, 0.2, 0.05]] },
  { pts: [[0.175, 0.42], [0.3, 0.418], [0.405, 0.415]], w: 0.062, seed: 89, end: 'stop', press: [[2, 0.2, 0.05]] },
  { pts: [[0.585, 0.065], [0.584, 0.25], [0.582, 0.435]], w: 0.075, seed: 91, end: 'stop', press: [[0, 0.2, 0.04]] },
  { pts: [[0.585, 0.075], [0.72, 0.071], [0.855, 0.066], [0.855, 0.066], [0.862, 0.3], [0.858, 0.7], [0.852, 0.935], [0.852, 0.935], [0.76, 0.865]], w: 0.085, seed: 93, end: 'hook', press: [[2, 0.24, 0.03], [6, 0.14, 0.03]], tail: 7 },
  { pts: [[0.6, 0.248], [0.72, 0.246], [0.84, 0.243]], w: 0.062, seed: 97, end: 'stop', press: [[2, 0.2, 0.05]] },
  { pts: [[0.6, 0.42], [0.72, 0.418], [0.84, 0.415]], w: 0.062, seed: 99, end: 'stop', press: [[2, 0.2, 0.05]] },
];
// v0.36: 殿 (hall, palace), 13 strokes, 尸 over 共 on the left, 殳 on the right. Written from memory of its standard order, with no reference open:
// TO BE CHECKED BY A READER OF JAPANESE (order, directions, proportions). 尸: 1 the box's top, turning down its right side; 2 the box's foot;
// 3 the long left-falling stroke from its top-left corner, sweeping down to the foot. 共 inside it: 4 the short top horizontal; 5, 6 its two
// verticals; 7 the long horizontal; 8 the left dot, falling left; 9 the right dot. 殳: 10 几's left-falling stroke; 11 几's top, turning down
// and bending out to the right with a small flick up; 12 又's top, turning into a long stroke down to the left; 13 又's long stroke down to the right.
const GLYPH_HALL = [
  { pts: [[0.15, 0.075], [0.34, 0.07], [0.52, 0.064], [0.52, 0.064], [0.522, 0.14], [0.52, 0.205]], w: 0.07, seed: 101, end: 'stop', press: [[2, 0.22, 0.03]] },
  { pts: [[0.165, 0.205], [0.34, 0.203], [0.51, 0.2]], w: 0.06, seed: 103, end: 'stop', press: [[2, 0.18, 0.04]] },
  { pts: [[0.15, 0.075], [0.148, 0.35], [0.13, 0.6], [0.09, 0.8], [0.03, 0.96]], w: 0.08, seed: 107, end: 'sweep', press: [], tail: 2 },
  { pts: [[0.22, 0.35], [0.36, 0.346], [0.5, 0.342]], w: 0.055, seed: 109, end: 'stop', press: [[2, 0.18, 0.04]] },
  { pts: [[0.285, 0.27], [0.284, 0.42], [0.283, 0.57]], w: 0.058, seed: 113, end: 'stop', press: [[0, 0.2, 0.04]] },
  { pts: [[0.435, 0.27], [0.434, 0.42], [0.433, 0.57]], w: 0.058, seed: 127, end: 'stop', press: [[0, 0.2, 0.04]] },
  { pts: [[0.19, 0.575], [0.36, 0.571], [0.54, 0.566]], w: 0.062, seed: 131, end: 'stop', press: [[2, 0.2, 0.05]] },
  { pts: [[0.285, 0.67], [0.255, 0.74], [0.205, 0.82]], w: 0.06, seed: 137, end: 'sweep', press: [[0, 0.2, 0.03]], tail: 1 },
  { pts: [[0.405, 0.68], [0.44, 0.73], [0.485, 0.79]], w: 0.062, seed: 139, end: 'stop', press: [[2, 0.24, 0.04]] },
  { pts: [[0.68, 0.075], [0.676, 0.2], [0.65, 0.31], [0.6, 0.39]], w: 0.06, seed: 149, end: 'sweep', press: [[0, 0.2, 0.03]], tail: 2 },
  { pts: [[0.685, 0.085], [0.77, 0.082], [0.84, 0.078], [0.84, 0.078], [0.842, 0.2], [0.85, 0.3], [0.885, 0.355], [0.93, 0.36], [0.93, 0.36], [0.96, 0.315]], w: 0.062, seed: 151, end: 'hook', press: [[2, 0.2, 0.03]], tail: 8 },
  { pts: [[0.62, 0.48], [0.75, 0.476], [0.88, 0.47], [0.88, 0.47], [0.82, 0.62], [0.73, 0.78], [0.6, 0.94]], w: 0.066, seed: 157, end: 'sweep', press: [[2, 0.22, 0.03]], tail: 5 },
  { pts: [[0.67, 0.6], [0.74, 0.72], [0.84, 0.85], [0.97, 0.95]], w: 0.072, seed: 163, end: 'sweep', press: [[2, 0.3, 0.06]], tail: 3 },
];
// v0.42: 座 (seat, a playhouse), 10 strokes, 广 over 坐. Written from memory of its standard order, with no reference open: TO BE CHECKED BY A
// READER OF JAPANESE (order, directions, proportions). 广: 1 the dot; 2 the horizontal; 3 the long left-falling stroke from its left end.
// 坐 inside it: 4, 5 the left 人 (falling left, then its dot); 6, 7 the right 人; 8 土's short horizontal; 9 its vertical, down between the two
// 人; 10 its long foot.
const GLYPH_SEAT = [
  { pts: [[0.5, 0.035], [0.522, 0.08], [0.54, 0.125]], w: 0.07, seed: 401, end: 'stop', press: [[2, 0.25, 0.08]] },
  { pts: [[0.15, 0.2], [0.52, 0.192], [0.9, 0.183]], w: 0.066, seed: 409, end: 'stop', press: [[2, 0.2, 0.04]] },
  { pts: [[0.205, 0.2], [0.203, 0.45], [0.175, 0.68], [0.125, 0.84], [0.05, 0.96]], w: 0.078, seed: 419, end: 'sweep', press: [], tail: 2 },
  { pts: [[0.41, 0.305], [0.395, 0.395], [0.35, 0.465], [0.29, 0.52]], w: 0.056, seed: 421, end: 'sweep', press: [[0, 0.2, 0.03]], tail: 2 },
  { pts: [[0.385, 0.415], [0.425, 0.46], [0.475, 0.5]], w: 0.058, seed: 431, end: 'stop', press: [[2, 0.24, 0.05]] },
  { pts: [[0.745, 0.295], [0.73, 0.385], [0.685, 0.455], [0.625, 0.51]], w: 0.056, seed: 433, end: 'sweep', press: [[0, 0.2, 0.03]], tail: 2 },
  { pts: [[0.72, 0.405], [0.78, 0.455], [0.86, 0.5]], w: 0.06, seed: 439, end: 'stop', press: [[2, 0.26, 0.05]] },
  { pts: [[0.37, 0.665], [0.57, 0.659], [0.78, 0.652]], w: 0.058, seed: 443, end: 'stop', press: [[2, 0.2, 0.05]] },
  { pts: [[0.568, 0.3], [0.569, 0.6], [0.57, 0.9]], w: 0.066, seed: 449, end: 'stop', press: [[0, 0.2, 0.04]] },
  { pts: [[0.25, 0.912], [0.57, 0.902], [0.95, 0.892]], w: 0.074, seed: 457, end: 'stop', press: [[2, 0.22, 0.04]] },
];
const GLYPHS = { moon: GLYPH_MOON, storm: GLYPH_STORM, shadow: GLYPH_SHADOW, way: GLYPH_WAY, gate: GLYPH_GATE, hall: GLYPH_HALL, seat: GLYPH_SEAT };
const GLYPH_OK = { moon: true, storm: true, shadow: true, way: true, gate: true, hall: true, seat: true };
// the circle (ensō): one stroke from the lower left, round over the top and back down, closed as far as the score reaches
const GLYPH_CIRCLE = [{ pts: [[0.2, 0.74], [0.1, 0.5], [0.18, 0.24], [0.43, 0.13], [0.68, 0.22], [0.78, 0.48], [0.7, 0.75], [0.46, 0.88], [0.27, 0.82]], w: 0.085, seed: 71, end: 'sweep', press: [[1, 0.12, 0.08]], tail: 6 }];
const INK_TONES = { lost: ['#4f4a4d', '#837c7f'], ronin: ['#0a0709', '#33262c'], samurai: ['#5e0a13', '#a31b26'], wet: ['#43050c', '#7a111b'], saint: ['#f3d6c4', '#ffffff'] };
const NBR = 26; // bristles
function chaikin(p, n) { for (let k = 0; k < n; k++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; o.push(mix(a, b, 0.25), mix(a, b, 0.75)); } o.push(p[p.length - 1]); p = o; } return p; }
function resample(p) { // a point every stage unit along the path
  const out = [{ x: p[0][0], y: p[0][1], s: 0 }]; let acc = 0, next = 1;
  for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (acc + d >= next) { const u = (next - acc) / d; out.push({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), s: next }); next++; } acc += d; }
  return out;
}
function brushBuild(def, X0, Y0, Z, tone, wk, part) {
  const r = makeRng(def.seed), cps = def.pts.map(([u, v]) => [X0 + u * Z, Y0 + v * Z]), cl = [0];
  for (let i = 1; i < cps.length; i++) cl.push(cl[i - 1] + Math.hypot(cps[i][0] - cps[i - 1][0], cps[i][1] - cps[i - 1][1]));
  const cpT = (i) => cl[i] / cl[cl.length - 1], P = resample(chaikin(cps, 3)), n = P.length, L = P[n - 1].s, th = [];
  for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 3)], b = P[Math.min(n - 1, i + 3)]; th.push(Math.atan2(b.y - a.y, b.x - a.x)); }
  const ku = th.map((_, i) => wrapA(th[Math.min(n - 1, i + 1)] - th[Math.max(0, i - 1)]) / 2);
  const B = { P, part, tone, def, W: def.w * Z * wk, n, cut: 0 };
  P.forEach((p, i) => {
    let k = 0, m = 0; for (let j = Math.max(0, i - 4); j <= Math.min(n - 1, i + 4); j++) { k += ku[j]; m++; } k /= m;
    const t = p.s / L; p.t = t; p.nx = -Math.sin(th[i]); p.ny = Math.cos(th[i]);
    p.lp = k > 0.002 ? 0.92 / k : 1e9; p.ln = k < -0.002 ? 0.92 / -k : 1e9; // the room on each side: a bend's radius on its inside
    let w = (0.62 + 0.38 * sstep(0, 0.06, t)) * (1 + 0.25 * Math.exp(-((t / 0.05) ** 2))) * (1 + 0.06 * Math.sin(t * 6.2 + def.seed) + 0.04 * Math.sin(t * 2.4 + def.seed * 2));
    for (const [c, a, sd] of def.press) w *= 1 + a * Math.exp(-(((t - cpT(c)) / sd) ** 2));
    let dr;
    if (part < 1) { w *= 1 - 0.8 * sstep(part * 0.5, part, t); dr = 1.25 * sstep(part * 0.25, part, t); } // the ink ran out here
    else if (def.end === 'stop') { w *= 1 - 0.12 * sstep(0.9, 1, t); dr = 0.32 * Math.exp(-(((t - 0.55) / 0.17) ** 2)); } // a little flying white mid-stroke
    else { const u = sstep(cpT(def.tail), 1, t), hook = def.end === 'hook'; w *= 1 - 0.96 * Math.pow(u, hook ? 1.3 : 0.85); dr = (hook ? 0.55 : 1.05) * u; } // a flick stays a point; a sweep runs dry
    p.w = B.W * w; p.dr = dr;
  });
  B.br = Array.from({ length: NBR }, (_, i) => { const o = ((i + 0.5) / NBR) * 2 - 1 + (r() - 0.5) * 0.05, thr = 0.35 + 0.75 * r(), m = 0.15 + 0.85 * r(); return { o, thr: thr + Math.abs(o) * 0.45, col: hexLerp(tone[0], tone[1], m * (1 - Math.abs(o) * 0.35)), a: Math.min(1, 0.8 + 0.45 * r()), n1: nzTable(r), n2: nzTable(r) }; });
  return B;
}
const inside = (p, off) => (off > 0 ? Math.min(off, p.lp) : Math.max(off, -p.ln));
function brushDraw(x, B, q) {
  const P = B.P, last = Math.floor(clamp(q, 0, 1) * B.part * (B.n - 1)); if (last < 3) return;
  const [dark] = B.tone, p0 = P[0], w0 = P[2].w, p6 = P[Math.min(6, last)]; // v0.6: small characters (the journey's) have short strokes
  x.fillStyle = dark;
  x.globalAlpha = 0.07; x.beginPath(); x.arc(p0.x, p0.y, w0 * 0.66, 0, 7); x.fill(); // the wet start bleeds a little
  x.globalAlpha = 0.95; x.beginPath(); x.ellipse(p0.x, p0.y, w0 * 0.5, w0 * 0.42, Math.atan2(p6.y - p0.y, p6.x - p0.x), 0, 7); x.fill();
  x.globalAlpha = 1; x.beginPath(); // the core, thinning away where the brush is dry
  for (let k = 0; k <= last; k++) { const p = P[k], o = inside(p, p.w * 0.42 * clamp(1 - 1.7 * p.dr, 0, 1)); k ? x.lineTo(p.x + p.nx * o, p.y + p.ny * o) : x.moveTo(p.x + p.nx * o, p.y + p.ny * o); }
  for (let k = last; k >= 0; k--) { const p = P[k], o = inside(p, -p.w * 0.42 * clamp(1 - 1.7 * p.dr, 0, 1)); x.lineTo(p.x + p.nx * o, p.y + p.ny * o); }
  x.fill();
  if (q >= 1 && B.part >= 1 && B.def.end === 'stop') { const p = P[last]; x.beginPath(); x.arc(p.x, p.y, p.w * 0.44, 0, 7); x.fill(); }
  x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = Math.max(0.8, B.W / NBR * 2.1);
  for (const b of B.br) { // the bristles: streaks of lighter and darker ink, breaking up where the brush runs dry
    x.strokeStyle = b.col; x.globalAlpha = b.a; x.beginPath(); let pen = false;
    for (let k = 0; k <= last; k += k + 2 > last && k < last ? last - k : 2) {
      const p = P[k], vis = p.w > 1.6 && nz(b.n1, p.s / 14) + (p.t < 0.05 ? 0.6 : 0) > p.dr * b.thr * 1.6; // no specks past the tip
      const o = inside(p, b.o * p.w / 2 + (nz(b.n2, p.s / 16) - 0.5) * p.w * 0.05), X = p.x + p.nx * o, Y = p.y + p.ny * o;
      if (vis) { if (pen) x.lineTo(X, Y); else { x.moveTo(X, Y); pen = true; } } else pen = false;
    }
    x.stroke();
  }
  x.globalAlpha = 1;
}
// v0.5, the reveal on the moon, one idea per beat: the whole character as a ghost (a thin pale outline, a guide, never ink); the black ink as
// far as the score reaches; then the way changes it: the samurai's blood (a few big flung drops and one streak, the red running out through
// the ink from where they land), the sword saint's light (stroke by stroke, completing what the score left as ghost, until it glows white),
// the ronin's stillness, or a lost night's grey. Each layer of finished strokes is drawn once and kept; only strokes in motion are redrawn.
function inkSet(D, tone, full) { // the character's strokes, placed on the moon where the view settles: as far as the score reaches, or whole
  const M = endMoon(1), Z = M.r * 1.56, X0 = M.x - 0.4325 * Z, Y0 = M.y - 0.51 * Z; D.box = { X0, Y0, Z };
  const GL = glyphOf(); return (full ? GL.map(() => 1) : D.strokeAt.map((q) => q[2])).map((part, i) => brushBuild(GL[i], X0, Y0, Z, tone, 1, part));
}
const GHOST = '120,94,100'; // the guide's colour
function strokesLayer(slot, E, v, B, done, curs) { // the finished strokes, drawn once; those in motion over them, each frame
  const L = canvasFor(slot, E), key = `${done}|${L.width}|${L.height}|${v.s}`;
  if (CANV[slot + 'K'] !== key || CANV[slot + 'B'] !== B) { CANV[slot + 'K'] = key; CANV[slot + 'B'] = B; const x = fresh(L); stageOn(x, E, v); for (let i = 0; i < done; i++) brushDraw(x, B[i], 1); }
  if (!curs.length) return [L];
  const C = canvasFor(slot + 'Cur', E), x = fresh(C); stageOn(x, E, v); for (const c of curs) brushDraw(x, B[c.i], c.q);
  return [L, C];
}
function ghostDraw(x, B) { // each stroke's outline, thin and pale, with the faintest wash inside
  for (const b of B) {
    const P = b.P, side = (s) => P.map((p) => { const o = inside(p, s * p.w * 0.42 * clamp(1 - 1.7 * p.dr, 0.12, 1)); return [p.x + p.nx * o, p.y + p.ny * o]; });
    const a = side(1), c = side(-1).reverse(); x.beginPath(); [...a, ...c].forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath();
    x.fillStyle = `rgba(${GHOST},0.07)`; x.fill(); x.strokeStyle = `rgba(${GHOST},0.42)`; x.lineWidth = 0.9; x.lineJoin = 'round'; x.stroke();
  }
}
// ---------- v0.41: the dawn's character at BLOOD and FIRE (T.ending.char). FIRE: an ember edge creeps along each stroke in the order it was
// brushed; behind it the ink is left black and cracked like charred wood, the cracks cooling from pale to a slow glow that breathes, a few sparks
// rising. BLOOD: the ink turns wet from the top down, a pale sheen follows with one glint across it, then a few slow heavy runs gather at the lowest
// ends of strokes, hang, fall as the blade's drops fall and splash, each leaving a thin darker streak; then it is still. What is expensive (the cracks,
// the sparks, the runs, the wet and sheen layers) is made once when the change begins (D.ch, the layers by layerFor); a frame draws it.
const dc = (x, X, Y, r) => { x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
function charCracks(B, seed) { // jagged cracks across each stroke where it splits as it burns: sparse, partial; t is how far along its stroke one lies
  const r = makeRng(seed), C = T.ending.char.fire;
  return B.map((b) => {
    const P = b.P, list = []; let j = 4;
    while (j < P.length - 3) {
      const p = P[j], w = p.w;
      if (w > C.minW) {
        const pts = [], n = 3, sd = r() < 0.5 ? -1 : 1, ln = C.len[0] + C.len[1] * r(), a = sd * C.side, c = sd * (C.side - ln), sk = (r() - 0.5) * C.skew;
        for (let k = 0; k <= n; k++) { const o = (a + (c - a) * k / n) * w, al = (r() - 0.5) * C.skew + sk * (k / n); pts.push([p.x + p.nx * o - p.ny * al, p.y + p.ny * o + p.nx * al]); }
        list.push({ t: j / (P.length - 1), pts, ph: r() * 6.28, hot: 0.6 + 0.4 * r() });
        if (r() < C.branch && j + 4 < P.length) { const q = P[j + 4], o = (r() - 0.5) * w * 0.6; list.push({ t: (j + 2) / (P.length - 1), pts: [[p.x + p.nx * o, p.y + p.ny * o], [q.x + q.nx * o + (r() - 0.5) * 2, q.y + q.ny * o + (r() - 0.5) * 2]], ph: r() * 6.28, hot: 0.5 }); }
      }
      j += C.gap[0] + Math.floor(r() * C.gap[1]);
    }
    return list;
  });
}
const creepOf = (D, i) => { const C = T.ending.char.fire.creep, P = D.ch.B[i].P; return [D.changeAt + i * C[0], C[1] + C[2] * P[P.length - 1].s]; }; // when stroke i's edge starts, and how long it takes
function crackLines(x, k, a, hot, wk) { // one crack lit at strength a (hot: its fresh heat), its widths scaled by wk
  const L = T.ending.char.fire.line, path = () => { x.beginPath(); k.pts.forEach((q, j) => (j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); };
  x.strokeStyle = `rgba(190,40,10,${0.3 * Math.min(1, a)})`; x.lineWidth = L[0] * wk; path();
  x.strokeStyle = `rgba(255,95,22,${Math.min(1, a)})`; x.lineWidth = L[1] * wk; path();
  x.strokeStyle = `rgba(255,${200 + 40 * hot | 0},120,${Math.min(1, (a - 0.4) * 1.3 + hot * 0.4)})`; x.lineWidth = L[2] * wk; path();
}
function bloodRuns(B, box, rx, floor = GY) { // up to T.wild.blood.drips runs, at the lowest ends of different strokes, none where he stands in front of the character
  const R = T.ending.char.blood.runs, { Y0, Z } = box, cand = [];
  for (const b of B) { let best = null; for (let j = 3; j < b.P.length - 3; j++) { const p = b.P[j]; if (p.w > R.minW && p.y < floor - R.low && !(p.x > rx + R.x[0] && p.x < rx + R.x[1] && p.y > floor - R.above) && (!best || p.y > best.y)) best = p; } if (best) cand.push({ x: best.x, y: best.y, w: best.w }); }
  cand.sort((a, b) => b.y - a.y); const picks = []; for (const q of cand) if (picks.length < T.wild.blood.drips && picks.every((p) => Math.abs(p.x - q.x) > R.apart)) picks.push(q);
  picks.sort((a, b) => a.x - b.x);
  return picks.map((q, i) => { const grow = R.grow[0] + R.grow[1] * ((i * 5) % 4), len = R.len[0] + R.len[1] * ((i * 7) % 3), drop = q.y + len + 4, fall = Math.sqrt(Math.max(0, floor - drop) / T.wild.blood.fall); return { x: q.x, y: q.y, w: q.w, i, grow, len, fall, ts: clamp((q.y - Y0) / Z, 0, 1) * T.ending.char.blood.wet.secs * 0.9 + R.lag + R.step * i }; });
}
function runsDraw(x, runs, c, dry) { // c: seconds since the change began; dry: no drop in the air or on the floor, the streaks only
  const R = T.ending.char.blood.runs, Bd = T.wild.blood;
  for (const r of runs) {
    const age = c - r.ts; if (age < 0) continue;
    const u = clamp(age / r.grow, 0, 1), L = r.len * easeOut(u), td = r.ts + r.grow, tau = c - td, bw = Math.min(r.w * 0.3, 2.6) + R.wide;
    const g = x.createLinearGradient(0, r.y, 0, r.y + L + 0.01); g.addColorStop(0, 'rgba(80,8,16,0)'); g.addColorStop(0.15, 'rgba(90,8,18,0.9)'); g.addColorStop(1, 'rgba(110,10,22,0.85)');
    x.fillStyle = g; x.beginPath(); x.moveTo(r.x - bw, r.y); x.lineTo(r.x + bw, r.y); x.lineTo(r.x + bw * 0.55, r.y + L); x.lineTo(r.x - bw * 0.55, r.y + L); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,170,160,0.5)'; x.fillRect(r.x - bw * 0.45, r.y + 1, 0.8, Math.max(0, L - 2));
    if (dry) continue;
    if (tau < 0) { const bs = 2.4 + 1.4 * easeOut(u), ey = r.y + L + 1 + (u > 0.8 ? 1.4 * (u - 0.8) * 5 : 0); x.fillStyle = '#7a0b18'; x.beginPath(); x.ellipse(r.x, ey + bs * 0.4, bs, bs * 1.25, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,170,160,0.8)'; dc(x, r.x - bs * 0.35, ey + bs * 0.1, 0.6); continue; }
    const y = r.y + r.len + 4 + Bd.fall * tau * tau;
    if (y < GY + 2) { x.fillStyle = '#8f0c1a'; x.beginPath(); x.ellipse(r.x, y, 2, 2.9 + tau * 2, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,170,160,0.8)'; dc(x, r.x - 0.6, y - 0.8, 0.6); }
    else { const kk = clamp((tau - r.fall) / R.splash, 0, 1); if (kk < 1) { x.globalAlpha = 1 - kk; x.fillStyle = '#8f0c1a'; x.beginPath(); x.ellipse(r.x, GY + 3, 2.4 + kk * 8, 0.9 + kk * 1.4, 0, 0, 7); x.fill(); x.globalAlpha = 1; } }
  }
}
function dawnChar(D) { // once, as the change begins: what the level's character is made of
  const C = T.ending.char;
  if (D.lv === -3) {
    const B = D.ink.full, S2 = C.fire.sparks, r = makeRng(NT.seed + C.fire.seed + 1), sp = [];
    D.ch = { B, cr: charCracks(B, NT.seed + C.fire.seed), sp, cyc: S2.extra * S2.every };
    B.forEach((b, i) => { const [t0, du] = creepOf(D, i), ns = 2 + Math.floor(b.P.length / S2.each); for (let k = 0; k < ns; k++) { const u = r(), p = b.P[Math.floor(u * (b.P.length - 1))]; sp.push({ t0: t0 + u * du, x: p.x, y: p.y, vx: (r() - 0.5) * S2.drift, vy: -(S2.rise[0] + r() * S2.rise[1]), life: S2.life[0] + r() * S2.life[1], r: S2.r[0] + r() * S2.r[1], wrap: false }); } });
    const all = B.flatMap((b) => b.P.filter((_, j) => j % 6 === 3));
    for (let k = 0; k < S2.extra; k++) { const p = all[Math.floor(r() * all.length)]; sp.push({ t0: D.changeAt + S2.from + k * S2.every + r() * 0.5, x: p.x, y: p.y, vx: (r() - 0.5) * S2.drift * 0.7, vy: -(S2.rise[0] * 0.8 + r() * S2.rise[1] * 0.6), life: S2.life[0] + 0.3 + r() * S2.life[1], r: S2.r[0] * 0.9 + r() * 0.6, wrap: true }); }
  } else {
    const W = C.blood, B = inkSet(D, INK_TONES.wet, true), runs = bloodRuns(B, D.box, RX + S.rn.x + S.rstep, GY), land = Math.max(0, ...runs.map((q) => q.ts + q.grow + q.fall + W.runs.splash));
    D.ch = { B, runs, still: Math.max(W.wet.from + W.wet.secs, W.glint.from + W.glint.secs, land) + 0.1 };
  }
}
function wetLayers(E, v, B) { // the character in wet ink and its pale rim, each made once (again when the screen changes)
  const o = T.ending.char.blood.sheen.off * v.s * E.dpr, key = B.length + '|' + B[0].def.seed;
  const red = layerFor('chWet', E, v, 'wet' + key, () => { for (const b of B) brushDraw(cx, b, 1); });
  const rim = layerFor('chRim', E, v, 'rim' + key, () => {
    for (const b of B) brushDraw(cx, { ...b, tone: ['#ffd2c8', '#ffd2c8'], br: b.br.map((q) => ({ ...q, col: '#ffd2c8' })) }, 1);
    cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'destination-out'; cx.drawImage(red, o, o * 1.1); cx.drawImage(red, o * 0.6, o * 1.6); cx.restore();
  });
  return [red, rim];
}
function dawnBlood(out, E, v, D, F) { // the wet running down, the sheen and its glint, the runs; a frame draws layers made once
  const H = D.ch, W = T.ending.char.blood, c = F.c, { X0, Y0, Z } = D.box, [red, rim] = wetLayers(E, v, H.B), k = clamp((c - W.wet.from) / W.wet.secs, 0, 1), yb = Y0 - 6 + (Z + 14) * easeOut(k);
  let wet = red, sheen = rim;
  if (k < 1) { // the ragged front: a few translucent sheets of it stand in for a blur
    const Mk = fresh(canvasFor('chMask', E)); stageOn(Mk, E, v); Mk.fillStyle = 'rgba(255,255,255,0.34)';
    for (let q = 0; q < W.wet.soft; q++) { const dy = (q - (W.wet.soft - 1) / 2) * 7; Mk.beginPath(); Mk.moveTo(X0 - 40, Y0 - 60); for (let xx = X0 - 40; xx <= X0 + Z + 40; xx += 8) Mk.lineTo(xx, yb + dy + W.wet.amp[0] * Math.sin(xx * 0.06 + 1.3) + W.wet.amp[1] * Math.sin(xx * 0.17)); Mk.lineTo(X0 + Z + 40, Y0 - 60); Mk.fill(); }
    Mk.setTransform(1, 0, 0, 1, 0, 0);
    const Wc = fresh(canvasFor('chWc', E)); Wc.drawImage(red, 0, 0); Wc.globalCompositeOperation = 'destination-in'; Wc.drawImage(Mk.canvas, 0, 0); wet = Wc.canvas;
    const Sc = fresh(canvasFor('chSc', E)); Sc.drawImage(rim, 0, 0); Sc.globalCompositeOperation = 'destination-in'; Sc.drawImage(Mk.canvas, 0, 0); sheen = Sc.canvas;
  }
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.drawImage(wet, 0, 0); out.globalAlpha = W.sheen.a; out.drawImage(sheen, 0, 0);
  const gl = clamp((c - W.glint.from) / W.glint.secs, 0, 1);
  if (gl > 0 && gl < 1) {
    const G2 = fresh(canvasFor('chGl', E)); G2.drawImage(sheen, 0, 0); G2.globalCompositeOperation = 'destination-in'; stageOn(G2, E, v);
    const gx = X0 - 20 + (Z + 40) * gl, g = G2.createLinearGradient(gx - 30, 0, gx + 30, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    G2.fillStyle = g; G2.fillRect(X0 - 80, Y0 - 80, Z + 160, Z + 160); G2.setTransform(1, 0, 0, 1, 0, 0); G2.globalCompositeOperation = 'source-over'; out.globalAlpha = W.glint.a; out.drawImage(G2.canvas, 0, 0);
  }
  out.globalAlpha = 1; stageOn(out, E, v); runsDraw(out, H.runs, c, false); out.restore();
}
function dawnFire(out, E, v, D, F) { // the ember edge along each stroke, the cracks behind it, the sparks
  const H = D.ch, C = T.ending.char.fire, t = D.t, G = C.glow, Lk = strokesLayer('ink', E, v, D.ink.black, F.done, F.black)[0], Mk = fresh(canvasFor('chCr', E));
  stageOn(Mk, E, v); Mk.lineCap = 'round'; Mk.lineJoin = 'round';
  H.B.forEach((B, i) => {
    const [t0, du] = creepOf(D, i), u = clamp((t - t0) / du, 0, 1), P = B.P; if (t < t0) return;
    for (const k of H.cr[i]) { if (k.t > u) continue; const since = t - (t0 + k.t * du), hot = Math.exp(-Math.max(0, since) / G.cool) * k.hot, a = clamp(since / G.ramp, 0, 1) * (G.steady + G.breathe * Math.sin(t * 1.7 + k.ph) + hot * G.hot); crackLines(Mk, k, a, hot, 1); }
    if (u < 1 && u * (P.length - 1) > 2) { // the edge: a warm band behind it, a bright line across the stroke at it
      const jf = u * (P.length - 1), f0 = Math.max(0, Math.floor(jf - C.edge.tail)), p = P[Math.floor(jf)], W = C.edge.band;
      Mk.beginPath(); for (let j = f0; j <= Math.floor(jf); j++) (j === f0 ? Mk.moveTo(P[j].x, P[j].y) : Mk.lineTo(P[j].x, P[j].y)); Mk.strokeStyle = 'rgba(255,90,20,0.3)'; Mk.lineWidth = p.w * W[0]; Mk.stroke();
      const ln = (w, col) => { Mk.strokeStyle = col; Mk.lineWidth = w; Mk.beginPath(); Mk.moveTo(p.x - p.nx * p.w * 0.8, p.y - p.ny * p.w * 0.8); Mk.lineTo(p.x + p.nx * p.w * 0.8, p.y + p.ny * p.w * 0.8); Mk.stroke(); };
      ln(W[1], 'rgba(255,120,30,0.3)'); ln(W[2], 'rgba(255,190,70,0.9)'); ln(W[3], 'rgba(255,250,215,1)');
    }
  });
  Mk.setTransform(1, 0, 0, 1, 0, 0); Mk.globalCompositeOperation = 'destination-in'; Mk.drawImage(Lk, 0, 0); Mk.globalCompositeOperation = 'source-over';
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.drawImage(Mk.canvas, 0, 0); stageOn(out, E, v); out.globalCompositeOperation = 'lighter';
  for (const s of H.sp) {
    let age = t - s.t0; if (age < 0) continue; if (s.wrap) age %= H.cyc; if (age > s.life) continue;
    const u = age / s.life, px = s.x + s.vx * age + Math.sin(age * 5 + s.x) * 1.5, py = s.y + s.vy * age - 4 * age * age, al = Math.sin(Math.PI * Math.min(1, u * 1.3)) * (1 - u) * 1.3;
    out.fillStyle = `rgba(255,${150 + 80 * (1 - u) | 0},60,${al * 0.35})`; dc(out, px, py, s.r * 3); out.fillStyle = `rgba(255,${200 + 50 * (1 - u) | 0},120,${Math.min(1, al)})`; dc(out, px, py, s.r);
  }
  out.restore();
}
function charDress(x, side, B, lv, box, seed) { // a small character's settled look on a square canvas x (the title's scrolls): FIRE black and cracked, BLOOD wet with its streaks
  const wk = box.Z / T.ending.char.zref * T.ending.char.small, mk = () => Object.assign(document.createElement('canvas'), { width: side, height: side });
  if (lv === -3) {
    const ink = mk(), ix = ink.getContext('2d'); for (const b of B) brushDraw(ix, b, 1); x.drawImage(ink, 0, 0);
    const cr = mk(), cc = cr.getContext('2d'), G = T.ending.char.fire.glow; cc.lineCap = cc.lineJoin = 'round';
    for (const list of charCracks(B, seed + T.ending.char.fire.seed)) for (const k of list) crackLines(cc, k, G.steady + G.hot * 0.3, 0.6, wk);
    cc.globalCompositeOperation = 'destination-in'; cc.drawImage(ink, 0, 0); x.drawImage(cr, 0, 0);
  } else {
    const red = mk(), rx = red.getContext('2d'); for (const b of B) brushDraw(rx, b, 1); x.drawImage(red, 0, 0); // no pale rim here: on a thin stroke it would cover the red
    runsDraw(x, bloodRuns(B, box, 1e9, 1e9), 99, true);
  }
}
function glowBuild(D, E, v) { // each stroke's pale glow, once: the stroke grown a little and blurred, in the moon's cream
  const H = T.ending.char.halo, { X0, Y0, Z } = D.box, k = H.k, u = v.s * E.dpr / k, side = Math.max(2, Math.ceil((Z + 2 * H.pad) * u)), r = H.grow * u, mk = (n = side) => Object.assign(document.createElement('canvas'), { width: n, height: n });
  const per = (D.ink.full).map((b) => {
    const a = mk(), ax = a.getContext('2d'); ax.setTransform(u, 0, 0, u, -(X0 - H.pad) * u, -(Y0 - H.pad) * u); brushDraw(ax, b, 1);
    const g = mk(), gx = g.getContext('2d'); for (let j = 0; j < 8; j++) gx.drawImage(a, Math.cos(j * Math.PI / 4) * r, Math.sin(j * Math.PI / 4) * r); gx.drawImage(a, 0, 0);
    for (let j = 0; j < H.soft; j++) { const h = mk(Math.max(1, side >> 1)), hx = h.getContext('2d'); hx.drawImage(g, 0, 0, h.width, h.height); const y = g.getContext('2d'); y.clearRect(0, 0, side, side); y.drawImage(h, 0, 0, side, side); }
    const y = g.getContext('2d'); y.globalCompositeOperation = 'source-in'; y.fillStyle = H.col; y.fillRect(0, 0, side, side); return g;
  });
  D.glow = { key: `${E.w}|${E.h}|${E.dpr}|${v.s}`, per, made: ((D.glow && D.glow.made) || 0) + 1 };
}
function glowDraw(out, E, v, D, F) { // behind the ink: stroke by stroke as the brush lays it
  const H = T.ending.char.halo, { X0, Y0, Z } = D.box, d = E.dpr * v.s;
  if (!D.glow || D.glow.key !== `${E.w}|${E.h}|${E.dpr}|${v.s}`) glowBuild(D, E, v);
  const w = (Z + 2 * H.pad) * d, x0 = E.dpr * v.ox + (X0 - H.pad) * d, y0 = E.dpr * v.oy + (Y0 - H.pad) * d, on = (i, q) => { out.globalAlpha = H.a * q; out.drawImage(D.glow.per[i], x0, y0, w, w); };
  for (let i = 0; i < F.done; i++) on(i, 1);
  for (const c of F.black) on(c.i, c.q);
  out.globalAlpha = 1;
}
const inkPhase = (D) => { // what the reveal shows at D.t
  const t = D.t, G = T.ending, c = t - D.changeAt, black = [], light = [];
  let done = 0; D.strokeAt.forEach(([a, d], i) => { if (t >= a + d) done = i + 1; else if (t >= a) black.push({ i, q: 1 - Math.pow(1 - (t - a) / d, 1.8) }); });
  let lit = 0; const s = G.saint;
  if (D.top === 'saint') for (let i = 0; i < D.n; i++) { const a = s.dark + i * s.stagger * D.quick, u = (c - a) / s.per; if (u >= 1) lit = i + 1; else if (u > 0) light.push({ i, q: ease(u) }); }
  return { t, c, done, black, lit, light, ghost: sstep(D.brushAt, D.brushAt + G.ghost, t) };
};
function inkDraw(ctx, E, v, D, dk) {
  if (D.t < D.brushAt) return;
  const I = D.ink || (D.ink = { black: inkSet(D, INK_TONES.ronin), full: inkSet(D, INK_TONES.ronin, true) }), F = inkPhase(D), top = D.top, G = T.ending, hot = top === 'samurai'; // hot: BLOOD and FIRE, v0.41
  if (top === 'red' && !I.red) I.red = inkSet(D, INK_TONES.samurai, true);
  if (top === 'saint' && !I.white) I.white = inkSet(D, INK_TONES.saint, true);
  if (top === 'lost' && !I.grey) I.grey = inkSet(D, INK_TONES.lost);
  if (hot && !D.ch && F.c >= 0) dawnChar(D); // made once, as the change begins
  const settled = F.t >= D.nameAt && (!hot || (D.lv === -2 && !!D.ch && F.c >= D.ch.still)), ck = settled ? `${D.top}|${E.w}|${E.h}|${E.dpr}|${v.s}` : null; // FIRE never settles: its cracks breathe
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (settled && D.allKey === ck && CANV.inkOf === D) { ctx.drawImage(CANV.inkAll, 0, 0); ctx.restore(); cx = ctx; levelExtra(D, I, F.c); return; } // settled: drawn once
  const out = settled ? fresh(canvasFor('inkAll', E)) : ctx;
  const gl = layerFor('ghost', E, v, 'ghost' + NT.id, () => ghostDraw(cx, I.full)); // the guide: this night's character (v0.10.1: it kept night 1's)
  const grey = top === 'lost' ? sstep(0, G.lost.grey, F.c) : 0, lightAll = top === 'saint' ? sstep(G.saint.dark, G.saint.dark + (D.n - 1) * G.saint.stagger * D.quick + G.saint.per, F.c) : 0;
  const red = top === 'red' ? sstep(0, G.red.fade, F.c) : 0;
  out.globalAlpha = F.ghost * (top === 'lost' ? 1 - grey : top === 'saint' ? 1 - lightAll : hot ? 1 - sstep(0, 0.6, F.c) : 1 - red); out.drawImage(gl, 0, 0);
  glowDraw(out, E, v, D, F);
  const black = strokesLayer('ink', E, v, I.black, F.done, F.black);
  out.globalAlpha = 1 - Math.max(grey, lightAll, top === 'red' ? red : 0); for (const l of black) out.drawImage(l, 0, 0);
  if (top === 'red' && red > 0) { out.globalAlpha = red; out.drawImage(strokesLayer('inkRed', E, v, I.red, I.red.length, [])[0], 0, 0); } // sword: the character turns red
  if (grey > 0) { out.globalAlpha = grey; out.drawImage(strokesLayer('inkGrey', E, v, I.grey, I.grey.length, [])[0], 0, 0); }
  out.globalAlpha = 1;
  if (hot && D.ch && F.c >= 0) (D.lv === -3 ? dawnFire : dawnBlood)(out, E, v, D, F); // v0.41: the ink chars, the ink turning wet
  if (top === 'saint' && (F.lit || F.light.length)) { // the light, stroke by stroke, and its glow: the ink at a quarter and an eighth of the size, laid back over itself
    const layers = strokesLayer('inkWhite', E, v, I.white, F.lit, F.light), Lc = layers[0];
    let src = null;
    for (const k of [4, 8]) { const c = canvasFor('glow' + k, E, k), g = fresh(c); if (src) g.drawImage(src, 0, 0, c.width, c.height); else for (const l of layers) g.drawImage(l, 0, 0, c.width, c.height); src = c; }
    const gk = D.lv >= 2 ? dk : 0; // wind: white, with no glow
    out.globalCompositeOperation = 'lighter';
    out.globalAlpha = 0.9 * gk; out.drawImage(src, 0, 0, Lc.width, Lc.height);
    out.globalAlpha = 0.6 * gk; out.drawImage(CANV.glow4, 0, 0, Lc.width, Lc.height);
    out.globalCompositeOperation = 'source-over'; out.globalAlpha = 1;
    for (const l of layers) out.drawImage(l, 0, 0);
    if (!settled) { cx = ctx; ctx.save(); stageOn(ctx, E, v); for (const c of F.light) { const B = I.white[c.i], p = B.P[Math.floor(c.q * (B.n - 1))]; const a = 0.6 * Math.sin(Math.PI * c.q), g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 18); g.addColorStop(0, `rgba(255,252,240,${a})`); g.addColorStop(1, 'rgba(255,240,220,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - 18, p.y - 18, 36, 36); } ctx.restore(); } // the front of the light
  }
  out.globalAlpha = 1;
  if (settled) { D.allKey = ck; CANV.inkOf = D; ctx.drawImage(CANV.inkAll, 0, 0); }
  ctx.restore();
  cx = ctx; levelExtra(D, I, F.c);
}
// v0.10: void's halo ringing the settled character, drawn over it each frame (v0.41: FIRE's and BLOOD's own life is dawnChar's).
function levelExtra(D, I, c) {
  if (D.lv === 3) {
    const S2 = T.ending.saint, k = sstep(S2.dark + (D.n - 1) * S2.stagger * D.quick + S2.per, S2.dark + (D.n - 1) * S2.stagger * D.quick + S2.per + T.ending.fire.rise, c); if (k <= 0) return;
    const { X0, Y0, Z } = D.box, x = X0 + Z / 2, y = Y0 + Z / 2, R = Z * 0.6 * (0.96 + 0.04 * k), pu = 0.85 + 0.15 * Math.sin(now * 1.6);
    cx.save(); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
    for (const [w, a] of [[9, 0.12], [5, 0.22], [2.2, 0.75]]) { cx.strokeStyle = `rgba(255,240,200,${a * k * pu})`; cx.lineWidth = w; cx.beginPath(); cx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * easeOut(k)); cx.stroke(); }
    cx.restore();
  }
}

// ---------- B2: the seals, v0.10: seven, one for each level, each its own colour and mark: fire's side red (sword: a blade; blood: a drop;
// fire: a flame), earth black with the ronin's hat, void's side pale (wind: three streaming lines; light: a sun's rays; void: the open
// circle). One pressed under the character; the journey shows each night's three places, an empty one as a faint outline (v0.6).
const SEAL_WOB = (() => { const r = makeRng(3); return Array.from({ length: 24 }, () => r() - 0.5); })();
function sealPath(s) {
  const h = s / 2, rr = s * 0.18; cx.beginPath(); let i = 0;
  for (const [ox, oy, a0] of [[h - rr, -h + rr, -Math.PI / 2], [h - rr, h - rr, 0], [-h + rr, h - rr, Math.PI / 2], [-h + rr, -h + rr, Math.PI]]) {
    for (let k = 0; k <= 5; k++, i++) { const a = a0 + (k / 5) * Math.PI / 2, j = SEAL_WOB[i % 24] * s * 0.04; const X = ox + Math.cos(a) * rr + j, Y = oy + Math.sin(a) * rr + j * 0.6; i ? cx.lineTo(X, Y) : cx.moveTo(X, Y); }
  }
  cx.closePath();
}
function sealIcon(kind, s, col) { // v0.11: redrawn to say its name at the journey's size: an enso, a sun, gusts, a mountain, a katana, drops, a flame
  const u = s / 38; cx.strokeStyle = col; cx.fillStyle = col; cx.lineWidth = 3 * u; cx.lineCap = 'round'; cx.lineJoin = 'round';
  const shape = (pts) => { cx.beginPath(); pts.forEach(([x, y], i) => (i ? cx.lineTo(x * u, y * u) : cx.moveTo(x * u, y * u))); cx.closePath(); cx.fill(); };
  if (kind === 'earth') { shape([[-14, 10], [-5, -8], [-1, -2], [4, -10], [14, 10]]); cx.fillRect(-15 * u, 10 * u, 30 * u, 2.4 * u); } // a mountain on the ground
  else if (kind === 'sword') { // a katana, point up and right: the curved blade, the guard, the grip
    cx.beginPath(); cx.moveTo(-4 * u, 4 * u); cx.quadraticCurveTo(5 * u, -2 * u, 13 * u, -13 * u); cx.quadraticCurveTo(8 * u, -2 * u, -2 * u, 6 * u); cx.closePath(); cx.fill();
    cx.lineWidth = 3.2 * u; cx.beginPath(); cx.moveTo(-8 * u, 1 * u); cx.lineTo(-1 * u, 8 * u); cx.stroke();
    cx.lineWidth = 3.6 * u; cx.beginPath(); cx.moveTo(-5.5 * u, 6.5 * u); cx.lineTo(-12 * u, 13 * u); cx.stroke();
  }
  else if (kind === 'blood') { // a drop, and a smaller one falling
    cx.beginPath(); cx.moveTo(-3 * u, -12 * u); cx.bezierCurveTo(1 * u, -4 * u, 7 * u, 1 * u, 7 * u, 6 * u); cx.arc(-3 * u, 6 * u, 10 * u, 0, Math.PI); cx.bezierCurveTo(-13 * u, 1 * u, -7 * u, -4 * u, -3 * u, -12 * u); cx.fill();
    cx.beginPath(); cx.moveTo(10 * u, -9 * u); cx.bezierCurveTo(11.5 * u, -6 * u, 13.5 * u, -4 * u, 13.5 * u, -2 * u); cx.arc(10 * u, -2 * u, 3.5 * u, 0, Math.PI); cx.bezierCurveTo(6.5 * u, -4 * u, 8.5 * u, -6 * u, 10 * u, -9 * u); cx.fill();
  }
  else if (kind === 'fire') { // a flame with a second tongue
    cx.beginPath(); cx.moveTo(1 * u, -15 * u); cx.bezierCurveTo(8 * u, -6 * u, 13 * u, 0, 10 * u, 8 * u); cx.quadraticCurveTo(7 * u, 14 * u, 0, 14 * u); cx.quadraticCurveTo(-8 * u, 14 * u, -10 * u, 7 * u); cx.bezierCurveTo(-12 * u, 0, -8 * u, -4 * u, -7 * u, -10 * u); cx.quadraticCurveTo(-3 * u, -4 * u, -2 * u, -6 * u); cx.quadraticCurveTo(-1 * u, -10 * u, 1 * u, -15 * u); cx.fill();
  }
  else if (kind === 'wind') { // three gusts, each curling at its end
    cx.lineWidth = 2.8 * u;
    for (const [y, x0, x1, up] of [[-7, -13, 6, 1], [0, -14, 11, 0], [7, -11, 3, -1]]) {
      cx.beginPath(); cx.moveTo(x0 * u, y * u); cx.lineTo(x1 * u, y * u);
      if (up) cx.arc(x1 * u, (y - up * 3.6) * u, 3.6 * u, up > 0 ? Math.PI / 2 : -Math.PI / 2, up > 0 ? -Math.PI * 0.75 : Math.PI * 0.75, up > 0);
      cx.stroke();
    }
  }
  else if (kind === 'light') { // a sun: a disc and eight pointed rays
    cx.beginPath(); cx.arc(0, 0, 5.5 * u, 0, 7); cx.fill();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, c = Math.cos(a), n = Math.sin(a); shape([[c * 8 - n * 2.2, n * 8 + c * 2.2], [c * 14.5, n * 14.5], [c * 8 + n * 2.2, n * 8 - c * 2.2]]); }
  }
  else { // void: the enso, one brushed circle, thick where it starts, thinning to its open end
    const a0 = -0.55, a1 = a0 + Math.PI * 1.82, N = 40, R = 11.5; cx.beginPath();
    for (let i = 0; i <= N; i++) { const a = lerp(a0, a1, i / N), r = R + 0.4 * Math.sin(i); cx.lineTo(Math.cos(a) * r * u, Math.sin(a) * r * u); }
    for (let i = N; i >= 0; i--) { const a = lerp(a0, a1, i / N), r = R - lerp(5.2, 1, i / N); cx.lineTo(Math.cos(a) * r * u, Math.sin(a) * r * u); }
    cx.closePath(); cx.fill();
  }
}
const SEAL_COL = { // fill, edge, mark, and its name's ink at dawn
  fire: ['#e2471f', '#8c1a08', '#ffe2a8', '#ff7a3c'], blood: ['#7a0812', '#3e0207', '#ff8f8f', '#e0303a'], sword: ['#c42630', '#7e0f18', PAPER, '#ff5a52'],
  earth: ['#151012', '#d9c3b2', PAPER, PAPER],
  wind: ['#bdb7b4', '#7e7774', '#2a2224', '#d9d3d0'], light: ['#f4e6d6', '#c9b2a0', '#b5821f', '#fff4dc'], void: ['#fffdf8', '#e8d49a', '#151012', '#ffffff'],
};
// v0.12.1: the painted seals (208 px files). Each is made once at the pixels it is drawn at (its size times the view's scale and the device's ratio,
// halved down in steps), kept by name and size, and a frame only lays that canvas down: nothing is scaled from the file every frame.
const SEALPX = new Map(), SEALN = { art: 0, icon: 0 }; // SEALN: seals drawn painted and as icons, for the checks
const sealArt = (kind) => ART.seals.ok && ART.im[`seal-${kind}`];
function sealSized(kind, px) {
  const key = `${kind}|${px}`; let c = SEALPX.get(key); if (c) return c;
  let src = ART.im[`seal-${kind}`].im, w = src.width;
  while (w / 2 >= px) { w = Math.ceil(w / 2); const t = document.createElement('canvas'); t.width = t.height = w; t.getContext('2d').drawImage(src, 0, 0, w, w); src = t; }
  c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(src, 0, 0, px, px); SEALPX.set(key, c); return c;
}
function seal(kind, x, y, s, u, i, ghost) { // u: how far it has been pressed (0 not yet, 1 down)
  if (u <= 0) return;
  const sc = 1 + 0.5 * (1 - u) ** 2, a0 = cx.globalAlpha, C = SEAL_COL[kind] || SEAL_COL.earth, tilt = (i % 2 ? 1 : -1) * 0.05;
  if (sealArt(kind)) { SEALN.art++; // painted: not recoloured; one not yet earned is the same painting, faint
    const m = cx.getTransform(), c = sealSized(kind, Math.max(8, Math.round(s * Math.hypot(m.a, m.b))));
    cx.save(); cx.translate(x, y); cx.rotate(tilt * (1 - u)); cx.scale(sc, sc); cx.globalAlpha = a0 * Math.min(1, u * 1.6) * (ghost ? T.card.faint : 1);
    cx.drawImage(c, -s / 2, -s / 2, s, s); cx.restore(); return;
  }
  SEALN.icon++; cx.save(); cx.translate(x, y); cx.rotate(tilt); cx.scale(sc, sc); cx.globalAlpha = a0 * Math.min(1, u * 1.6);
  sealPath(s);
  if (ghost) { cx.lineWidth = 1.4; cx.strokeStyle = 'rgba(251,238,221,0.4)'; cx.stroke(); sealIcon(kind, s, 'rgba(251,238,221,0.3)'); cx.restore(); return; }
  cx.fillStyle = C[0]; cx.fill(); cx.lineWidth = 1.2; cx.strokeStyle = C[1]; cx.stroke();
  sealIcon(kind, s, C[2]);
  cx.restore();
}
const okObj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : null); // a hand-edited save reads as nothing kept
const nightSave = (id) => { const o = okObj((okObj(EN.save.get('nights', {})) || {})[id]); return { best: o && +o.best > 0 ? +o.best : 0, seals: (o && okObj(o.seals)) || {}, ...(o && okObj(o.marks) ? { marks: o.marks } : {}) }; }; // v0.19: marks only once one is earned
function nightStore(id, patch) { const all = Object.assign({}, okObj(EN.save.get('nights', {}))); all[id] = Object.assign(nightSave(id), patch); EN.save.set('nights', all); }
const sealsGot = (id = NT.id) => nightSave(id).seals; // v0.6: kept per night
// v0.29, the smith: what the save holds toward the swords. all: every seal held, of any kind, over all nights; per seal: on how many nights a seal
// of its side at least that deep is held (a deeper seal counts as the shallower ones of its side). Nothing is spent.
function smithHeld() {
  const h = { all: 0, wind: 0, light: 0, void: 0, sword: 0, blood: 0, fire: 0 };
  for (const N of NIGHTS) for (const k of Object.values(sealsGot(N.id))) {
    if (!(k in SEAL_LV)) continue; h.all++; const lv = SEAL_LV[k];
    for (const q in h) if (q !== 'all' && Math.sign(SEAL_LV[q]) === Math.sign(lv) && Math.abs(SEAL_LV[q]) <= Math.abs(lv)) h[q]++;
  }
  return h;
}
const rungOf = (id) => { for (const L of SMITH) { const i = L.rungs.findIndex((r) => r[0] === id); if (i >= 0) return { L, i, need: L.rungs[i][1] }; } return null; };
const needHeld = (need, h) => (typeof need === 'number' ? h.all : h[need[0]]); // how much of what a rung asks is held
const swordOpen = (id, h = smithHeld()) => { const r = rungOf(id); return !!r && needHeld(r.need, h) >= (typeof r.need === 'number' ? r.need : r.need[1]); };
// v0.29.1: a real sword (its own name, not one every object has) whose rung is open, else his katana; the save itself is left as it is
const wornId = () => { const w = okObj(EN && EN.save.get('wear', null)), id = w && w.sword; return typeof id === 'string' && Object.hasOwn(SWORDS, id) && swordOpen(id) ? id : 'e1'; };
// a sword's paintings load when first wanted (the worn one with the road, every one at the smith); one that fails leaves him his katana
const SWA = {};
function swordLoad(id) {
  const D = SWORDS[id]; if (!D || D.kat || SWA[id]) return;
  const F = SWA[id] = { ok: false, bad: false }, files = [D.file, ...(D.sheathed ? [D.file + '-sheathed'] : [])]; let left = files.length;
  for (const f of files) { const im = new Image(); im.onload = () => { if (F.bad) return; const c = CROP[f]; ART.im[f] = { im, x0: c[0], y0: c[1], k: c[2] }; if (--left === 0) F.ok = true; }; im.onerror = () => { F.bad = true; }; im.src = `assets/${f}.webp`; }
}
const swordReady = (id) => !!(SWORDS[id] && (SWORDS[id].kat || (SWA[id] && SWA[id].ok)));
// the sword in his hands: the one he wears from night 2 on (night 1 is the brush's; the first dawn's scene keeps his katana), loaded, else his katana
// v0.32: a blunt sword worn (the practice sword), from night 2 on: a body, a head or a graze takes nothing (a clack); at VOID a body goes home as with any sword
const bluntWorn = () => !!NT && NT.id !== 1 && !!S && !S.lesson && !!SWORDS[wornId()].blunt, bluntOn = () => bluntWorn() && !powerOn('void');
function clack(e, x, y) { if (e.clackId === S.strokeId) return; e.clackId = S.strokeId; snd.clack(); buzz(8); S.floats.push({ x, y, age: 0, max: 0.25, ring: true, pale: true }); for (let i = 0; i < 5; i++) S.parts.push({ k: 'spark', x, y, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 160, life: 0, max: 0.22, col: '#d8c8a8', r: 1.6, g: 500 }); }
const wornDef = () => { if (!NT || NT.id === 1) return KAT; const id = wornId(); swordLoad(id); return swordReady(id) && !SWORDS[id].kat ? SWORDS[id] : KAT; };
function endWords(ctx, E, v, D) { // beside the character: the way, then the seal's name, who fell and who went home; the seal and (v0.11) its name under it
  const a = sstep(D.nameAt, D.nameAt + T.ending.text, D.t), b = sstep(D.textAt, D.textAt + T.ending.text, D.t); if (a <= 0) return;
  const M = endMoon(1), hud = v.hud, C = dawnCols(v), lx = C.words, rx = C.seal, y = 188;
  const say = (txt, x, yy, font, col, al, boxes) => {
    cx.font = font; cx.globalAlpha = al; cx.lineWidth = 5; cx.lineJoin = 'round'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.strokeStyle = 'rgba(8,6,8,0.85)'; cx.strokeText(txt, x, yy); cx.fillStyle = col; cx.fillText(txt, x, yy);
    const w = cx.measureText(txt).width, h = parseFloat(font.match(/(\d+)px/)[1]); boxes.push([x - w / 2, yy - h / 2, x + w / 2, yy + h / 2]);
  };
  const words = (al, bl) => {
    const boxes = []; cx.save();
    const sl = D.lost ? null : D.seal; D.said = D.poem || [wayLine(sl)];
    if (D.poem) { // v0.23: his poem, the longest line as large as the room left of the moon allows; no count line
      cx.font = `italic bold ${POEM.size}px Georgia,serif`;
      const room = dawnRoom(v, lx) + 8 - 2 * POEM.pad, wmax = Math.max(...D.poem.map((l) => cx.measureText(l).width)), sz = Math.max(15, Math.min(POEM.size, Math.floor(POEM.size * room / wmax))), lh = sz * POEM.lead;
      D.poem.forEach((l, i) => say(l, lx, y + 30 + (i - 1) * lh, `italic bold ${sz}px Georgia,serif`, PAPER, sstep(D.textAt + i * POEM.gap, D.textAt + i * POEM.gap + POEM.fade, D.t), boxes));
    } else if (sl) say(D.said[0], lx, y + 16, 'italic bold 22px Georgia,serif', SEAL_COL[sl][3], al, boxes); // the seal's way, in its colour; no score
    else say(D.said[0], lx, y + 16, 'bold 15px system-ui,sans-serif', PAPER, al, boxes);
    if (!D.poem) say(`${inkNight() ? 'marked' : 'fell'} ${D.cas} · went home ${D.dis}`, lx, y + 50, 'bold 12px system-ui,sans-serif', PAPER, 0.8 * bl, boxes);
    cx.globalAlpha = 1;
    D.ways.forEach((w, i) => { const sy = y - 14 + i * 46, u = sstep(D.sealAt[i], D.sealAt[i] + 0.14, D.t), R = T.card.dawn / 2; seal(w, rx, sy, T.card.dawn, u, i); boxes.push([rx - R - 4, sy - R - 4, rx + R + 4, sy + R + 4]);
      if (u > 0) { const col = SEAL_COL[w][3], I = inkWord('seal', w.toUpperCase(), [hexLerp(col, BLK, 0.25), col]); cx.globalAlpha = u; cx.shadowColor = 'rgba(8,6,8,0.9)'; cx.shadowBlur = 4 * DS; const ny = sy + T.card.dawnName; cx.drawImage(I.c, rx - I.W / 2, ny - I.H / 2, I.W, I.H); cx.shadowBlur = 0; cx.globalAlpha = 1; boxes.push([rx - I.w / 2, ny - I.cap / 2, rx + I.w / 2, ny + I.cap / 2]); } }); // v0.11: its name under it (v0.12 B: the seal drawn larger, a painting)
    cx.restore(); return boxes;
  };
  let boxes;
  if (D.t >= D.readyAt) { // all pressed: drawn once
    const c = layerFor('words', E, v, `${NT.id}|${D.top}|${D.seal}|${D.cas}|${D.dis}|${D.ways}|${D.poem ? 1 : 0}`, () => { CANV.wordBoxes = words(1, 1); });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore(); boxes = CANV.wordBoxes.slice();
  } else boxes = words(a, b);
  D.boxes = boxes;
}

// ---------- B5: the impact frame. On a kill the whole screen snaps, for a frame or two, to a stark still: black sky, white figures, a red slash.
// Never more than TUNING.impact.perSec a second: a kill while one shows joins it, a kill soon after gets none. A bullet time's kills share one.
// A disarm gets none. The menu's switch turns them off (saved).
const impactOn = () => EN.save.get('impact', true);
const impactRect = (E) => ({ x: 10 + E.safe.left, y: E.h - 52 - E.safe.bottom, w: 120, h: 44 });
function impactButton(E) { const r = impactRect(E); E.roundRect(r.x, r.y, r.w, r.h, 10, 'rgba(10,7,9,0.55)', 'rgba(251,238,221,0.35)'); E.text(impactOn() ? 'Flashes on' : 'Flashes off', r.x + r.w / 2, r.y + r.h / 2, { size: 14, color: PAPER }); }
function impactAt(px, py, dx, dy) { if (!S.pk) impact([[px, py, dx, dy]]); } // in bullet time the whole group shares one, at the fall
function impact(cuts) {
  if (!impactOn() || !cuts.length || inkNight()) return; // v0.12: no red frame for a man put down in ink
  const I = S.imp;
  if (I && I.left > 0) { I.cuts.push(...cuts); return; }
  if (I && now - I.at < 1 / T.impact.perSec) return;
  S.imp = { at: now, left: T.impact.frames, cuts }; (S.impLog || (S.impLog = [])).push(now);
}
function impactDraw(ctx, E, v) {
  const I = S.imp; if (!I || I.left <= 0) return; I.left--;
  const c = canvasFor('imp', E), x = fresh(c); stageOn(x, E, v);
  const keep = cx; cx = x; const o = S.rn.o;
  if (o && ART.ron.ok) { drawRonStanding(S.rn, o); drawRonBlade(S.rn, o); } else if (o) drawRonin(RX + S.rn.x + S.rstep, GY, o);
  for (const e of S.fighters) if (!e.dead) drawFighter(e);
  for (const h of S.halves) drawHalf(h);
  cx = keep;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = BLK; ctx.fillRect(0, 0, c.width, c.height);
  stageOn(ctx, E, v); ctx.fillStyle = '#fff'; ctx.fillRect(VL - 10, GY - 1, VR - VL + 20, 2.2);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); stageOn(ctx, E, v);
  ctx.fillStyle = RED;
  for (const [px, py, dx, dy] of I.cuts) { const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, L = 900; ctx.beginPath(); ctx.moveTo(px - ux * L, py - uy * L); ctx.quadraticCurveTo(px - uy * 24, py + ux * 24, px + ux * L, py + uy * L); ctx.quadraticCurveTo(px + uy * 24, py - ux * 24, px - ux * L, py - uy * L); ctx.fill(); }
  ctx.restore();
}

// =====================================================================================================================================
// v0.6, the journey (prd-v0.6.md): each night's rooftop, its rule (風: the wind; 影: the shadow), the journey screen and the save per night.
// Nothing here changes how a stroke is judged. The rest of the file reaches it through one-line hooks marked "v0.6".
// =====================================================================================================================================
const nightT = () => (S ? NT.secs - S.clock : 0); // the night's own clock: it waits in bullet time, as the incense does

// ---------- 風, the wind. Gusts come in the night's seeded order (setup only); each blows left or right, shows at once (streaks, the banners
// and lanterns leaning, the sash streaming) and bends a kunai only once it has shown for `show` seconds. A kunai's path is fixed when it is
// thrown: it rises into a headwind and drops with a tailwind, by at most `bend` at mid-flight, and arrives `shift` of that higher or lower.
function twistSetup() {
  S.gusts = []; S.lanternsOut = [];
  if (NT.twist === 'wind') {
    const r = makeRng(NT.seed * 7 + 1), Wd = T.wind; let t = Wd.first, d = r() < 0.5 ? -1 : 1;
    while (t < NT.secs) { const len = lerp(Wd.len[0], Wd.len[1], r()); S.gusts.push({ t0: t, t1: t + len, d }); t += len + lerp(Wd.gap[0], Wd.gap[1], r()); d = r() < 0.65 ? -d : d; }
  }
  if (NT.twist === 'shadow') S.lanternsOut = T.shadow.out.slice();
}
function gustAt(tau, late) { // the gust blowing at night time tau, -1 (left) to 1 (right); late: only once it has shown for T.wind.show
  if (!S || !S.gusts) return 0;
  const Wd = T.wind;
  for (const g of S.gusts) if (tau >= g.t0 && tau < g.t1) return g.d * sstep(g.t0 + (late ? Wd.show : 0), g.t0 + (late ? Wd.show + 0.3 : Wd.ramp), tau) * (1 - sstep(g.t1 - Wd.ramp, g.t1, tau));
  return 0;
}
const gustNow = () => (NT.twist === 'wind' && S && !S.dawn ? gustAt(nightT(), false) : 0);
function windPath(p0, p1) { // the kunai's whole flight, decided now: null in still air
  if (NT.twist !== 'wind' || !T.wind.bend) return null; // v0.37: off, the kunai flies as in still air
  const w = gustAt(nightT(), true); if (Math.abs(w) < 0.02) return null;
  const Wd = T.wind, sx = Math.sign(p1[0] - p0[0]) || 1, head = Math.sign(w) !== sx, A = Wd.bend * Math.abs(w) * (head ? -1 : 1); // up (negative) into the wind
  const end = [p1[0], p1[1] + A * Wd.shift], L = Math.hypot(end[0] - p0[0], end[1] - p0[1]), v = T.move.kunai * (1 + Wd.speed * w * sx);
  return { p0: p0.slice(), p1: end, A, dur: L / v, w };
}
function shotOnPath(k, dt) { // along its fixed curve; past its end it flies on straight
  const P = k.path, u = (k.age + dt) / P.dur;
  if (u >= 1) { k.x += k.vx * dt; k.y += k.vy * dt; return; }
  k.x = lerp(P.p0[0], P.p1[0], u); k.y = lerp(P.p0[1], P.p1[1], u) + 4 * P.A * u * (1 - u);
  k.vx = (P.p1[0] - P.p0[0]) / P.dur; k.vy = (P.p1[1] - P.p0[1] + 4 * P.A * (1 - 2 * u)) / P.dur;
}
function windTrail(k) { // the streak behind a bent kunai: the last 42 stage units of its own path, oldest first
  const P = k.path, du = 42 / Math.hypot(P.p1[0] - P.p0[0], P.p1[1] - P.p0[1]), u1 = k.age / P.dur - 6 / 42 * du, out = [];
  for (let i = 0; i <= 8; i++) { const u = Math.max(0, u1 - du * (1 - i / 8)); out.push([lerp(P.p0[0], P.p1[0], u), lerp(P.p0[1], P.p1[1], u) + 4 * P.A * u * (1 - u)]); }
  return out;
}
// where a kunai thrown now would fly, for the checks: its points every 1/60 s until it reaches the ronin
function windPts(P) { const out = []; for (let t = 0; t <= P.dur + 1e-9; t += 1 / 60) { const u = t / P.dur; out.push([lerp(P.p0[0], P.p1[0], u), lerp(P.p0[1], P.p1[1], u) + 4 * P.A * u * (1 - u)]); } return out; }
const BANNERS = [[PLX - 64, PY, 1.0], [PLX - 22, PY, 0.82], [W - PLX + 22, PY, 0.82], [W - PLX + 64, PY, 1.0], [214, GY - 30, 0.5], [662, GY - 30, 0.5]]; // [x, foot, size]
function banner(x, foot, k, g) { // a tall pole and its long streamer: hanging and stirring in still air, streaming out the way a gust blows
  const ht = 150 * k, top = foot - ht, a = Math.abs(g), dir = g ? Math.sign(g) : (x < RX ? -1 : 1), n = 9, len = 92 * k, th0 = Math.PI / 2 - dir * Math.PI / 2 * 0.9 * ease(a);
  cx.fillStyle = BLK; cx.fillRect(x - 1.3 * k, top - 4 * k, 2.6 * k, ht + 4 * k); disc(x, top - 4 * k, 2.4 * k);
  const L = [], R = []; let p = [x, top + 2 * k];
  for (let i = 0; i <= n; i++) {
    const u = i / n, th = th0 + Math.sin(now * (3 + 7 * a) - i * 0.9 + x) * (0.06 + 0.16 * a) * u + (1 - a) * 0.12 * u * dir, w = (9 - 6.5 * u) * k, nx = -Math.sin(th) * w / 2, ny = Math.cos(th) * w / 2;
    L.push([p[0] + nx, p[1] + ny]); R.push([p[0] - nx, p[1] - ny]); p = [p[0] + Math.cos(th) * len / n, p[1] + Math.sin(th) * len / n];
  }
  cx.fillStyle = lc('#7a1420', '#2a0610', IV); poly([...L, ...R.reverse()]);
  cx.globalAlpha = 0.7; line(L.slice(0, -1), 0.9, lc('#f6bba5', BTL.ridge, IV)); cx.globalAlpha = 1; // the moon on its upper edge
}
function windStreaks(g) { // pale wisps riding the gust across the sky and the roof
  const a = Math.abs(g); if (a < 0.02) return;
  const span = VR - VL + 400;
  for (let i = 0; i < T.wind.streaks; i++) {
    const h = hsh(i + 3), y = VT + 30 + hsh(i + 50) * (GY - VT - 10), sp = 380 + 260 * h, len = 30 + 60 * hsh(i + 90);
    const x = VL - 200 + ((((g > 0 ? 1 : -1) * now * sp + hsh(i + 20) * span) % span) + span) % span;
    cx.globalAlpha = a * (0.18 + 0.3 * hsh(i + 7)); line([[x, y], [x - Math.sign(g) * len, y + Math.sin(now * 3 + i) * 2]], 1 + hsh(i + 11) * 1.4, '#fbeedd');
  }
  cx.globalAlpha = 1;
}
// ---------- the place's own lights and cloth, over the cached world: the lanterns (night 3: more of them, going out), the banners, the gust
const LANTERNS3 = [[PLX - 30, PY + 14], [228, PY + 14], [322, PY + 14], [552, PY + 14], [646, PY + 14], [W - PLX + 30, PY + 14]];
const placeLanterns = () => { // v0.12: the hermitage hangs none (his own lantern is painted); v0.14: the forest none, the pass's stand on its posts
  if (hermOn()) return []; const P = placeOn(); if (P) return P.key === 'pass' ? T.place.pass.posts.map(([x, top]) => [x, top - 34]) : [];
  return NT.place === 'shadow' ? LANTERNS3 : LANTERNS;
};
const lanternOrder = () => (placeOn() ? T.place.pass.order : T.shadow.order); // which of shadow.out each lantern takes
function lanternLevel(i) { // how much light it gives, in steps of a quarter as it dies (the dark is redrawn only at each step)
  const out = S && S.lanternsOut && S.lanternsOut[lanternOrder()[i]]; if (out == null) return 1;
  return Math.round(4 * (1 - sstep(out, out + T.shadow.die, nightT()))) / 4;
}
function lanternLit(i) { // its flame: 1 lit, 0 out; it gutters for a moment before it dies
  const out = S && S.lanternsOut && S.lanternsOut[lanternOrder()[i]]; if (out == null) return 1;
  const t = nightT(), Sh = T.shadow, u = sstep(out, out + Sh.die, t);
  return t > out - Sh.gutter && t < out + Sh.die ? (1 - u) * (0.55 + 0.45 * Math.abs(Math.sin(now * 23 + i * 3))) : 1 - u;
}
function drawPlace() {
  if (hermOn()) { hermFx(); return; } // v0.12: the falls, the mist, his lamp
  if (placeOn()) { placeFx(); return; } // v0.14: the forest in the storm, the pass in the snow
  const g = gustNow(), lean = -g * T.wind.lantern;
  if (NT.place === 'wind') for (const [x, f, k] of BANNERS) banner(x, f, k, g);
  if (NT.place !== 'shadow') placeLanterns().forEach(([x, y], i) => lantern(x, y, lanternLit(i), lean));
  if (NT.place === 'wind') windStreaks(g);
}
// =====================================================================================================================================
// v0.12 A (prd-v0.12.md 5b): night 1 at his hermitage, and the brush. Night 1 is drawn from three registered layers (back, home, ground;
// Art Pack 38) set on the stage's ground line, the game's sky and moon behind (v0.12.2: no flat mountain). All three lie under the fighters, so they are
// laid once into the world's cached picture (each pixel size: one copy for the night, one tinted for bullet time); a frame adds only the
// falls' shimmer (a prepared strip, scrolled), a few mist puffs and his lamp. Should a layer fail, night 1 is the rooftop it was. The brush
// is night 1's whatever the place: a stroke across a man marks him in ink and puts him down whole; BEHEADED and BUTCHERED cannot happen.
// =====================================================================================================================================
const hermOn = () => NT.id === 1 && ART.herm.ok;
const inkNight = () => NT.id === 1;
const SUMI = '#0a0709', INK_HI = 'rgba(251,238,221,', INK_CALL = ['#0a0709', '#2a2226'];
// the arrivals the painting shows: along the path from the left and the shelf from the right; up over the shelf's front edge (on the right
// only where the shelf is open); down from the far-left rock, and from the ledge above his home (stepping out from behind the cliff). It has
// no beam: a runner along it comes down from the rocks instead.
function hermArrive(b, it, vl, vr) {
  const Hm = T.herm, s = it.s, j = it.j, arr = it.arr === 'beam' ? 'drop' : it.arr;
  if (arr === 'climb') { b.state = 'climb'; b.x = s < 0 ? lerp(RX - 120, Hm.open[0] + 6, j) : lerp(Hm.climbR[0], Hm.climbR[1], j); }
  else if (arr === 'drop') {
    b.state = 'walkh'; b.land = s < 0 ? RX - (100 + j * 130) : lerp(Hm.landR[0], Hm.landR[1], j);
    if (s < 0) { b.x = vl - 40; b.y = b.gy = Hm.rock[1]; b.tx = Hm.rock[0]; }
    else { b.x = Hm.hide + 30; b.y = b.gy = Hm.ledge[1]; b.tx = Hm.ledge[0]; b.hideX = Hm.hide; }
  } else b.x = s < 0 ? vl - 40 : vr + 40;
}
// the place, painted: its three layers made into one copy at the screen's size (no larger than the painting's own), and one tinted for
// bullet time; each laid down with its edge rows and columns stretched out to the screen's edges (the cliff and the falls run on up)
const HC = { d: 0, p: false, night: null, blood: null };
function hermCanvas(blood) {
  const d = Math.min(1, T.herm.k * DS);
  const pa = ART.paint.ok; // v0.14.2: his paintings, once they are in
  if (HC.d !== d || HC.p !== pa) { HC.d = d; HC.p = pa; HC.night = HC.blood = null; }
  const mk = () => Object.assign(document.createElement('canvas'), { width: Math.round(HERM.w * d), height: Math.round(HERM.h * d) });
  if (!HC.night) { const c = mk(), x = c.getContext('2d'); for (const f of HERM.files) x.drawImage(ART.im[f].im, 0, 0, c.width, c.height); if (pa) hermPaint(x, c.width / (HERM.w * T.herm.k)); HC.night = c; }
  if (blood && !HC.blood) {
    const c = mk(), x = c.getContext('2d'); x.drawImage(HC.night, 0, 0);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = T.herm.tint; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(HC.night, 0, 0); HC.blood = c;
  }
  return topTag(blood ? HC.blood : HC.night, 'herm', blood);
}
function hermPaint(x, f) { // his paintings on the place (paper, warm and dim as painted, behind every fighter), stage units scaled by f; the post is a dark stake with the place's pale rim
  const Pt = T.herm.paint, y0 = hermY0(), [px, pt, pf, pw] = Pt.post;
  x.save(); x.setTransform(f, 0, 0, f, 0, -y0 * f);
  x.fillStyle = Pt.rim; x.fillRect(px - pw / 2 - 0.5, pt, pw + 1, pf - pt); x.fillStyle = '#120a0c'; x.fillRect(px - pw / 2, pt, pw, pf - pt);
  for (const [file, X, Y, w, h] of Pt.pieces) x.drawImage(ART.im[file].im, X, Y, w, h);
  x.restore();
}
const hermY0 = () => GY - T.herm.row * T.herm.k;
// v0.14.3: above the painting's top row the view shows no edge of it, however far the dawn raises the view (92 stage units; the painting
// stands 26 below the top of a 874 x 402 screen). The rows above are the painting's top few rows averaged, carried straight up (these
// places' trunks, bamboo, cliff and falls run up off the page), and the painting's own top rows are eased into that same average once, in
// the kept copy, so no line is drawn where the painting stops.
const TOPR = new WeakMap(), TOP_ROWS = 0.025, TOP_FADE = 0.09;
function topRow(c) { // the 1-pixel row carried up: premultiplied average of the top rows, so a trunk's dark and the sky between keep their weights
  let row = TOPR.get(c); if (row) return row;
  const w = c.width, R = Math.max(2, Math.round(c.height * TOP_ROWS)), F = Math.max(R + 2, Math.round(c.height * TOP_FADE)), x = c.getContext('2d'), im = x.getImageData(0, 0, w, F), d = im.data;
  const avg = new Float32Array(w * 4);
  for (let i = 0; i < w; i++) for (let y = 0; y < R; y++) { const o = (y * w + i) * 4, k = d[o + 3] / 255; avg[i * 4] += d[o] * k / R; avg[i * 4 + 1] += d[o + 1] * k / R; avg[i * 4 + 2] += d[o + 2] * k / R; avg[i * 4 + 3] += k / R; }
  for (let y = 0; y < F; y++) { // each row eased from the average (at the top) to itself (F rows down)
    const u = sstep(0, 1, y / F);
    for (let i = 0; i < w; i++) {
      const o = (y * w + i) * 4, k = d[o + 3] / 255, j = i * 4, al = avg[j + 3] * (1 - u) + k * u;
      const r = avg[j] * (1 - u) + d[o] * k * u, g = avg[j + 1] * (1 - u) + d[o + 1] * k * u, b = avg[j + 2] * (1 - u) + d[o + 2] * k * u;
      d[o] = al > 0 ? r / al : 0; d[o + 1] = al > 0 ? g / al : 0; d[o + 2] = al > 0 ? b / al : 0; d[o + 3] = Math.round(al * 255);
    }
  }
  x.putImageData(im, 0, 0);
  row = Object.assign(document.createElement('canvas'), { width: w, height: 1 }); row.getContext('2d').putImageData(new ImageData(Uint8ClampedArray.from({ length: w * 4 }, (_, n) => { const j = n - (n % 4), al = avg[j + 3]; return n % 4 === 3 ? Math.round(al * 255) : al > 0 ? avg[n] / al : 0; }), w, 1), 0, 0);
  TOPR.set(c, row); return row;
}
function hermTop(c, top, to = hermY0()) { // to: where the carried band ends (the dawn's stops where the kept layer, lowered with the view, begins)
  if (topPiece(c, top, to)) return;
  const row = topRow(c);
  if (top < to) cx.drawImage(row, 0, 0, row.width, 1, 0, top, HERM.w * T.herm.k, to - top);
}
// v0.33 (prd-v0.33.md, Art Pack 54): above each place's top edge, its top piece (TOP_N canvas rows, sitting on the place's row 0, drawn at the
// depth and in the transform of the layer it continues) in place of the repeated row; the piece's own top row is carried up past it, and a place
// whose piece failed to load keeps the repeated row. The forest's two pieces are laid back then mid, the far trunks' strips swaying on up.
const TOPS = { herm: ['hermitage-top'], forest: ['forest-top-back', 'forest-top-mid'], pass: ['pass-top'], down: ['road-top'], gate: ['gate-top'], palace: ['palace-top'], theatre: ['theatre-top'] }, TOP_N = 300;
const TOPK = new WeakMap(), TCV = {}; // a kept copy -> its place and whether it is the tinted one; each place's kept top copies
function topTag(c, key, blood) { TOPK.set(c, { key, blood }); return c; }
function topCanvas(key, blood) { // the piece at the kept copies' pixel size, the forest's far-trunk strips cut out of it as out of the layer
  const d = Math.min(1, T.herm.k * DS); let C = TCV[key];
  if (!C || C.d !== d) C = TCV[key] = { d, night: null, blood: null };
  if (!C.night) {
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(HERM.w * d), height: Math.round(TOP_N * d) }), x = c.getContext('2d'), Sw = key === 'forest' && T.place.forest.sway;
    TOPS[key].forEach((f, i) => { x.drawImage(ART.im[f].im, 0, 0, c.width, c.height); if (!i && Sw) for (const [a, b] of Sw.strips) x.clearRect(Math.round(a * d), 0, Math.round(b * d) - Math.round(a * d), c.height); });
    C.night = c;
  }
  if (blood && !C.blood) C.blood = tinted(C.night);
  return blood ? C.blood : C.night;
}
function topPiece(c, top, to) { // false: no piece for this copy (not loaded, or not a place's), so the repeated row is used
  const K = TOPK.get(c); if (!K || !ART.tops[K.key].ok) return false;
  const k = T.herm.k, y0 = hermY0(), h = TOP_N * k, yt = y0 - h, e = Math.min(to, y0), tc = topCanvas(K.key, K.blood);
  if (top < yt) cx.drawImage(tc, 0, 0, tc.width, 1, 0, top, HERM.w * k, Math.min(e, yt) - top + 0.5); // above the piece: its top row, as before
  const a = Math.max(top, yt);
  if (a < e) { const u = h / tc.height, sy = Math.floor((a - yt) / u), sh = Math.ceil((e - yt) / u) - sy; cx.drawImage(tc, 0, sy, tc.width, sh, 0, yt + sy * u, HERM.w * k, sh * u); } // whole source rows, so the copy is not resampled
  return true;
}
function topStrip(q, i, blood) { // the far trunk i's top piece, cut as its strip is, to sway on up with it (made once; the forest only)
  const Sw = T.place.forest.sway, d = Math.min(1, T.herm.k * DS), [a, b] = Sw.strips[i], X = Math.round(a * d), w = Math.round(b * d) - X, hh = Math.round(TOP_N * d), key = blood ? 'tb' : 't';
  if (q[key] && q.td === d) return q[key];
  const c = Object.assign(document.createElement('canvas'), { width: w, height: hh });
  c.getContext('2d').drawImage(ART.im[TOPS.forest[0]].im, X / d, 0, w / d, TOP_N, 0, 0, w, hh);
  q.td = d; q.t = c; q.tb = tinted(c); return q[key];
}
function hermPlace() { placePut(hermCanvas); }
function placePut(cv, foot) { // a place's kept copies (cv(blood)) laid on the stage, the tinted one over it in bullet time (v0.14: for every painted
  // place; foot: below the painting a flat dark of this colour, where the hermitage's last row runs on down)
  const k = T.herm.k, y0 = hermY0(), w = HERM.w * k, h = HERM.h * k, iv = IV;
  const put = (c, a) => {
    cx.globalAlpha = a; hermTop(c, VT - 10); cx.drawImage(c, 0, y0, w, h);
    if (VL < 0) cx.drawImage(c, 0, 0, 1, c.height, VL - 10, y0, 10.5 - VL, h);
    if (VR > w) cx.drawImage(c, c.width - 1, 0, 1, c.height, w - 0.5, y0, VR + 10 - w, h);
    if (VB > y0 + h) { if (foot) { cx.fillStyle = foot; cx.fillRect(VL - 10, y0 + h - 0.5, VR - VL + 20, VB + 10 - y0 - h); } else cx.drawImage(c, 0, c.height - 1, c.width, 1, 0, y0 + h - 0.5, w, VB + 10 - y0 - h); }
  };
  if (iv < 1) put(cv(false), 1);
  if (iv > 0) put(cv(true), iv);
  cx.globalAlpha = 1;
}
// what moves, made once per pixel size: the falls' streaks (a tile that repeats down), a mist puff, the lamp's warm glow
const HFX = { d: 0, fall: null, puff: null, glow: null, n: 0 }, FALL_TILE = [48, 200];
function hermSprites() {
  if (HFX.d === DS) return; HFX.d = DS;
  const mk = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: Math.ceil(w * DS), height: Math.ceil(h * DS) }), x = c.getContext('2d'); x.scale(DS, DS); return [c, x]; };
  const [fw, fh] = FALL_TILE, [c, x] = mk(fw, fh), r = makeRng(77);
  x.fillStyle = '#fff6ec';
  for (let i = 0; i < 46; i++) { const sx = 6 + r() * (fw - 12), y = r() * fh, L = 12 + r() * 46, wd = 0.6 + r() * 1.6; x.globalAlpha = 0.25 + 0.75 * r(); for (const o of [0, -fh, fh]) x.fillRect(sx, y + o, wd, L); }
  x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in';
  const g = x.createLinearGradient(0, 0, fw, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, 'rgba(0,0,0,1)'); g.addColorStop(0.7, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, fw, fh); HFX.fall = c;
  const blob = (rr, col) => { const [b, y] = mk(2 * rr, 2 * rr), q = y.createRadialGradient(rr, rr, 0, rr, rr, rr); q.addColorStop(0, `rgba(${col},1)`); q.addColorStop(1, `rgba(${col},0)`); y.fillStyle = q; y.fillRect(0, 0, 2 * rr, 2 * rr); return b; };
  HFX.puff = blob(32, '246,236,228'); HFX.glow = blob(32, '255,176,92');
}
function hermFx() {
  hermSprites();
  const Hm = T.herm, dim = 1 - 0.65 * IV, [fw, fh] = FALL_TILE, M = Hm.mist; let n = 0;
  cx.save(); cx.globalAlpha = Hm.fallA * dim;
  for (const [x0, y0, x1, y1] of Hm.falls) { // the water runs down: the strip drawn down each leg, moving
    const top = Math.max(y0, VT - 10), xc = (x0 + x1) / 2, sx = (x1 - x0 + 6) / fw * fw;
    cx.save(); cx.beginPath(); cx.rect(xc - sx / 2, top, sx, y1 - top); cx.clip();
    for (let y = top - fh + ((now * Hm.fallV) % fh); y < y1; y += fh) { cx.drawImage(HFX.fall, xc - sx / 2, y, sx, fh); n++; }
    cx.restore();
  }
  for (let i = 0; i < M.n; i++) { // the mist at its foot, drifting
    const span = M.x[1] - M.x[0], x = M.x[0] + ((hsh(i + 3) * span + now * M.v * (i % 2 ? 1 : -0.7)) % span + span) % span, y = M.y - hsh(i + 9) * 16, r = M.r * (0.7 + 0.6 * hsh(i + 5));
    cx.globalAlpha = M.a * dim * (0.6 + 0.4 * Math.sin(now * 0.6 + i * 1.7)); cx.drawImage(HFX.puff, x - r, y - r, 2 * r, 2 * r); n++;
  }
  cx.globalCompositeOperation = 'lighter'; // his lamp and his lantern, warm, a little unsteady
  Hm.lamp.forEach(([x, y, r, a], i) => { const fl = 1 - Hm.flick * (0.5 + 0.5 * Math.sin(now * 9.1 + i * 2) * Math.sin(now * 3.7 + i)); cx.globalAlpha = a * fl * dim; cx.drawImage(HFX.glow, x - r, y - r, 2 * r, 2 * r); n++; });
  cx.restore(); HFX.n = n;
}
// v0.12.1 (prd-v0.12 5c): a man before the cliff or his home is lit by his lamp: a warm rim all round his outline (his kunai too), wider on
// the lamp's side, made in the shadow night's rim layer (rimBatch) and laid at a strength that grows toward the lamp; never below rim.a[0]
const hermLit = (e) => !e.dead && e.state !== 'climb' && !(e.hideX && e.state === 'walkh' && e.x > e.hideX - 40) && e.x > T.herm.rim.x[0] && e.x < VR + 60;
function hermRim(e, sil) {
  const R = T.herm.rim, [lx, ly] = T.herm.lamp[0], my = midY(e), d = Math.hypot(lx - e.x, ly - my) || 1, ux = (lx - e.x) / d, uy = (ly - my) / d, w = R.w;
  sil(ux * R.lamp, uy * R.lamp, R.col); sil(-ux * w, -uy * w, R.col); sil(-uy * w, ux * w, R.col); sil(uy * w, -ux * w, R.col);
}
function hermRims() {
  const R = T.herm.rim, ms = S.fighters.filter(hermLit); if (!ms.length) return;
  for (let i = 0; i < ms.length;) {
    const n = rimBatch(ms, i, hermRim);
    for (let k = i; k < i + n; k++) { const e = ms[k], near = Math.min(...T.herm.lamp.map(([x, y]) => Math.hypot(x - e.x, y - midY(e)))); rimLay(e, (1 - 0.5 * IV) * sstep(R.x[0], R.x[1], e.x) * lerp(R.a[1], R.a[0], clamp(near / R.near, 0, 1))); }
    i += n;
  }
}
// =====================================================================================================================================
// v0.14 (prd-v0.14.md): night 2 in the forest and night 3 on the pass (Art Pack 41), drawn as the hermitage is: the game's sky and moon
// (under the far layer: the forest's pale trunks cross it as faint stripes, the pass's far ranges haze its foot), then the place's three
// layers, kept in the world's cached picture. A frame adds only what moves: in the forest three far trunks cut out of the kept picture and
// swaying out of step, a few leaves riding the storm's gusts, the stone lantern's glow, the storm's streaks; on the pass the night's
// lanterns on its posts and the snow. v0.17 (prd-v0.17.md): night 4 on the road down (Art Pack 42), the same way: a frame adds only the
// far village's lit windows (cut out of the kept picture), which go out when he falls. The men come from the place at the rooftop's distances; a man before a dark mass is rimmed. Should a
// place's layers fail, that night is the rooftop it was. Same men, same rules, same seals.
// =====================================================================================================================================
const placeOn = () => { const P = PLC[NT.id]; return P && ART[P.key].ok && (!P.need || ART[P.need].ok) ? P : null; };
function placeArrive(b, it, vl, vr) { // the roof's drop: out along a bough or ledge, a crouch, the drop; the roof's beam: a run out along the
  // far side's bough or ledge and a drop to where the beam would have put him (the side he fights from, as close); walk and climb are the roof's
  // v0.17.1: only the thrower waits up there; the other five, too tall for the screen above a perch in any pose, come up over the front
  // edge instead, on the side the drop would have put him
  const Pp = T.place[placeOn().key], beam = it.arr === 'beam', s = it.s, j = it.j, side = beam ? -s : s, [px, py] = Pp.perch[side < 0 ? 0 : 1];
  if (b.kit !== 'throw') { b.state = 'climb'; b.s = side; b.f = -side; b.x = RX + side * (120 + j * 230); return; }
  b.x = side < 0 ? vl - 40 : vr + 40; b.y = b.gy = py; b.tx = px; b.state = beam ? 'run' : 'walkh';
  b.land = beam ? RX - s * (80 + j * 70) : RX + s * (100 + j * 130);
}
// =====================================================================================================================================
// v0.31 (prd-v0.31.md): night 5 at the city gate (Art Pack 52), drawn as the road down is. One way in: every man comes from the right, out of
// the lit doorway (from behind its right leaf, untouchable until his whole figure is in front of the light), along the eave and down (only a
// thrower), or up the moat's stepped bank. He stands a third in from the left, the blank wall at his back (T.place.gate.rx). The doorway's
// light is laid in the kept picture; a frame adds only the fire-basket's flame. Should the paintings fail, the rooftop, the same men from the right.
// =====================================================================================================================================
function gateArrive(b, it, vl, vr) {
  const G = T.place.gate, j = it.j, a = it.arr; b.s = 1; b.f = -1;
  if (!placeOn()) { // the rooftop: from the right's roof or edge; a beam would land him behind the ronin, so he drops instead
    if (a === 'climb') { b.state = 'climb'; b.x = RX + 120 + j * 230; }
    else if (a === 'drop' || a === 'beam') { b.x = vr + 40; b.y = b.gy = PY; b.state = 'walkh'; b.tx = W - PLX + 24; b.land = RX + 100 + j * 130; }
    else b.x = vr + 40;
    return;
  }
  if (b.kit === 'throw' && (a === 'drop' || a === 'beam')) { b.eave = 1; b.state = 'walkh'; b.x = G.eave.from; b.y = b.gy = eaveY(b.x); b.tx = G.eave.perch; b.land = RX + 100 + j * 130; }
  else if (a === 'climb' || a === 'drop') { b.state = 'climb'; b.x = lerp(G.bank[0], G.bank[1], j); }
  else { b.door = 1; b.x = G.from; }
}
function eaveY(x) { const P = T.place.gate.eave.tiles; let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const [a, b] = [P[i - 1], P[i]]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); }
// what of a man the gatehouse hides: on the paving, everything right of the doorway's right leaf; on the eave, everything inside the gatehouse
const gateCut = (e) => (!NT.gate || !placeOn() ? Infinity : e.eave && e.state === 'walkh' ? T.place.gate.eave.hide : e.gy >= GY - 1 && e.state !== 'climb' && e.x > T.place.gate.door[1] - T.place.gate.reach ? T.place.gate.door[1] : Infinity); // only a man near enough to reach behind the leaf (a clip costs a frame dearly)
function gateClip(e) { const c = gateCut(e); if (c === Infinity) return; cx.beginPath(); cx.rect(VL - 400, VT - 400, c - VL + 400, VB - VT + 800); cx.clip(); }
function gateFx() { // the fire-basket's flame, wavering; returns the draws made (the doorway's light is laid once in the kept picture, gateBake)
  const G = T.place.gate, dim = 1 - 0.65 * IV, fl = (k) => 1 - G.flick * (0.5 + 0.5 * Math.sin(now * (7.3 + k) + k) * Math.sin(now * (2.9 + k * 0.4) + 2 * k)), [fx, fy, fr, fa] = G.flame;
  hermSprites(); cx.save(); cx.globalCompositeOperation = 'lighter';
  cx.globalAlpha = fa * fl(0) * dim; cx.drawImage(HFX.glow, fx - fr, fy - fr, 2 * fr, 2 * fr); cx.globalAlpha = 0.9 * fa * fl(1) * dim; cx.drawImage(HFX.glow, fx - 7, fy - 9, 14, 18);
  cx.restore(); return 2;
}
function gateBake(x, d) { // the doorway's light from within and on the paving before it, laid on the kept picture (d: its pixels per painting pixel)
  const G = T.place.gate, q = d / T.herm.k, [gx, gy, gr, ga] = G.glow, [sx, sy, sw, sh, sa] = G.spill; hermSprites();
  x.save(); x.setTransform(q, 0, 0, q, 0, -hermY0() * q); x.globalCompositeOperation = 'lighter';
  x.globalAlpha = ga; x.drawImage(HFX.glow, gx - gr, gy - gr * 1.3, 2 * gr, 2.6 * gr); x.globalAlpha = sa; x.drawImage(HFX.glow, sx - sw, sy - sh, 2 * sw, 2 * sh);
  x.restore();
}
// =====================================================================================================================================
// v0.36 (prd-v0.36.md): night 6 in the palace's great hall (Art Pack 55), drawn as the gate is. The lord sits on the gallery's dais in front
// of the moon and watches. Before each part of a wave he signals its way with his fan (palaceSig, a wave's sig item): held out left or right,
// the lantern on that side flares and the men come down that stair; raised over his head, a rope drops from the beam at each of the part's
// marks and the men slide down them, let go and land. He is no man of the night: nothing strikes, marks or counts him; at a won dawn his seat
// empties with the first light. Should the paintings fail, the rooftop: a stair's men walk in from that side, a rope's drop from its roof.
// =====================================================================================================================================
const palOn = () => !!NT.palace && !!placeOn() && placeOn().key === 'palace';
function palTop(e) { // the top of his figure as drawn (stage y)
  if (painted(e)) { const P = NP[npose(e)]; return e.y + ndy(e) + (P.top - P.by) * nsc(e); }
  if (figP(e)) { const P = fpz(e); return e.y + fdy(e) + (P.top - P.by) * fsc(e); }
  return e.y - 150 * e.sc / K;
}
const palHang = (e) => (!!e.stair && e.state === 'walkh') || (!!e.rope && e.state === 'rope'); // on a stair or a rope: drawn and rimmed, touchable once whole (hid)
function ropeX(it) { // a rope's place: his side's mark, moved outward as arriveClear moves a landing (his range at the largest a man of his kind is drawn, plus clear), kept in view
  const F = T.fighters[it.kit], A = T.arrive, x = T.place.palace.marks[it.s < 0 ? 0 : 1];
  const need = (T.attacks[F.atk] || T.attacks.punch).range * K * (F.reach || F.size) * (1 + T.fighters.vary) + A.clear;
  return Math.abs(x - RX) >= need ? x : clamp(RX + it.s * need, VL + A.keep, VR - A.keep);
}
function ropeOff(it) { // his raised fist's x from his feet, down a rope in his climbing pose (the size his kind is drawn at), facing the ronin
  const f = -it.s, F = T.fighters[it.kit];
  if (it.kit === 'throw') { const P = NP.tell; return f * (P.kn[0] - P.cx) * T.paint.ninja * F.size; }
  const P = FPOSE[it.kit].p.tell; return f * (P.kn[0] - P.ox) * T.paint.five[it.kit] / FPOSE[it.kit].h;
}
function palaceSig(it) { // the lord signals a part of a wave: its way, its ropes (one per place, shared by the men who take it), a fan's snap
  const Q = S.pal || (S.pal = { sigs: [], ropes: [] }), g = { way: it.sig, at: now, first: null, n: it.men.length };
  if (it.sig === 'rope' && palOn()) for (const m of it.men) {
    const x = Math.round(ropeX(m) + ropeOff(m)); let rp = Q.ropes.find((q) => q.at === now && q.x === x);
    if (!rp) Q.ropes.push(rp = { x, at: now, men: [], end: null });
    rp.men.push(m); m.rp = rp;
  }
  for (const m of it.men) m.sg = g;
  Q.sigs.push(g); snd.fan();
}
function palaceArrive(b, it, vl, vr) {
  const s = it.s, Pp = T.place.palace; b.s = s; b.f = -s; b.way = it.arr === 'rope' ? 'rope' : s < 0 ? 'L' : 'R'; b.sg = it.sg; it.b = b;
  if (it.sg && it.sg.first == null) it.sg.first = now; // his signal holds a breath more from here (T.palace.hold)
  if (!placeOn()) { // the rooftop
    if (it.arr === 'rope') { b.x = s < 0 ? vl - 40 : vr + 40; b.y = b.gy = PY; b.state = 'walkh'; b.tx = s < 0 ? PLX - 24 : W - PLX + 24; b.land = RX + s * (100 + it.j * 130); }
    else b.x = s < 0 ? vl - 40 : vr + 40;
    return;
  }
  b.pal = 1; b.gy = GY; // a man knocked off a stair or a rope falls to the floor
  if (it.arr === 'rope') { b.rope = it.rp || { x: ropeX(it) + ropeOff(it), at: now, men: [it], end: null }; b.x = b.rope.x - ropeOff(it); b.f = -s; b.y = Math.min(VT, Pp.beam[0]) - 6; b.state = 'rope'; } // his feet just above the view
  else { const [tx, ty, fx] = Pp.stairs[s < 0 ? 0 : 1]; b.stair = 1; b.x = tx; b.y = ty; b.tx = fx; b.f = Math.sign(fx - tx); b.state = 'walkh'; }
}
function palaceMove(b, st, dt) { // down a rope until he lets go (then he falls as a drop does), or down a stair to its foot (then he walks in)
  const P = T.palace;
  if (st === 'rope') { b.y += P.rope.v * dt; if (b.y >= GY - P.rope.let) { b.state = 'leap'; b.st = 0; b.vx = 0; b.vy = P.rope.v; b.land = b.x; } return; }
  const [tx, ty, fx, fy] = T.place.palace.stairs[b.s < 0 ? 0 : 1], mv = P.run * dt, dx = fx - b.x;
  if (Math.abs(dx) <= mv) { b.x = fx; b.y = GY; b.state = 'adv'; b.st = 0; b.gt = 0.15; b.f = -b.s; return; }
  b.x += Math.sign(dx) * mv; b.y = lerp(ty, fy, (b.x - tx) / (fx - tx));
}
function palSigs() { // each signal with the time it ends: a breath after its first man is seen, or when the next begins, or never while its men are still to come
  const Q = S && S.pal; if (!Q) return [];
  return Q.sigs.map((g, i) => { const nx = Q.sigs[i + 1], e = g.first == null ? (S.clock > 0 ? Infinity : now) : g.first + T.palace.hold; return { g, end: nx ? Math.min(e, nx.at) : e }; });
}
function palSig() { const L = palSigs(), l = L[L.length - 1]; return l && now < l.end ? l.g : null; } // the signal the lord is giving now
function palLamp(way) { // how lit the lantern on that side is: up quickly as he points its way, down as he sits
  let u = 0; for (const { g, end } of palSigs().slice(-2)) if (g.way === way && now >= g.at) u = Math.max(u, ease((now - g.at) / 0.12) * (1 - ease((now - end) / 0.25)));
  return u;
}
function palLord(way, a) { // the lord on his seat: sitting, pointing his way, or the fan raised; the fan's tip glints as it moves
  if (!ART.lord.ok || a <= 0.01) return 0;
  const Pp = T.place.palace, L = Pp.lord, [x, y] = Pp.seat, f = way === 'R' ? -1 : 1, a0 = cx.globalAlpha;
  cx.globalAlpha = a0 * a; const pz = way === 'rope' ? 'raise' : way ? 'point' : 'seated', dm = ART.oniLord.ok ? clamp(demonLv() - 1, 0, 1) : 0; // v0.46: from BLOOD the demon sits in his place
  DEMON.lord = (dm > 0.5 ? LORD_ONI : LORD)[pz];
  if (dm < 1) { cx.globalAlpha = a0 * a * (1 - dm); blit(LORD[pz], x, y, L.base[0], L.base[1], L.k, f); }
  if (dm > 0) { const [w, wa, col] = T.demon.lord; cx.globalAlpha = a0 * a * dm * wa; for (const [i, j] of [[-w, 0], [w, 0], [0, -w]]) blit(LORD_ONI[pz], x + i, y + j, L.base[0], L.base[1], L.k, f, 1, col); cx.globalAlpha = a0 * a * dm; blit(LORD_ONI[pz], x, y, L.base[0], L.base[1], L.k, f); } // a lit edge, so his horns and his fan stand off the beam
  cx.globalAlpha = a0 * a;
  const g = palSig(), k = g && g.way === way ? 1 - (now - g.at) / Pp.glint : 0;
  if (k > 0) { const q = (dm > 0.5 ? T.demon.fan : L)[way === 'rope' ? 'raise' : 'point'], gx = x + f * (q[0] - L.base[0]) * L.k, gy = y + (q[1] - L.base[1]) * L.k; glow(gx, gy, 10, 0.9 * k); cx.fillStyle = '#fff'; star(gx, gy, 3 + 4 * k); }
  cx.globalAlpha = a0; return 1;
}
function palFlare() { // the lantern on the side he points to flares, warm, as long as his arm is out
  const [r, a, fk] = T.place.palace.flare; let n = 0; hermSprites();
  T.place.palace.lamps.forEach(([x, y], i) => {
    const u = palLamp(i ? 'R' : 'L') * (1 - 0.5 * IV); if (u <= 0.01) return;
    const fl = 1 - fk * (0.5 + 0.5 * Math.sin(now * 23 + i * 3));
    cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = a * u * fl; cx.drawImage(HFX.glow, x - r, y - r, 2 * r, 2 * r);
    cx.globalAlpha = u; cx.drawImage(HFX.glow, x - 11, y - 25, 22, 50); cx.drawImage(HFX.glow, x - 6, y - 15, 12, 30); cx.restore(); n += 3;
  });
  return n;
}
function palRopes(Q) { // each rope unrolling down from the beam, swaying a little; gone a breath after its last man has left it
  const P = T.palace, [col, w, sway] = T.place.palace.rope, top = VT - 10, bot = GY - P.rope.let; let n = 0;
  Q.ropes = Q.ropes.filter((rp) => {
    if (rp.end == null && !rp.men.some((m) => (m.b ? m.b.state === 'rope' && !m.b.dead : S.clock > 0))) rp.end = now;
    const a = rp.end == null ? 1 : 1 - (now - rp.end) / 0.3; if (a <= 0) return false;
    const u = easeOut((now - rp.at) / P.rope.drop), yb = top + (bot - top) * u, sw = sway * Math.sin(now * 1.7 + rp.x) * u;
    cx.globalAlpha = a * (1 - 0.4 * IV); cx.strokeStyle = 'rgba(10,7,9,0.7)'; cx.lineWidth = w + 1.6; cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(rp.x, top); cx.quadraticCurveTo(rp.x, (top + yb) / 2, rp.x + sw, yb); cx.stroke();
    cx.strokeStyle = col; cx.lineWidth = w; cx.stroke(); cx.fillStyle = col; disc(rp.x + sw, yb, w * 1.3); cx.globalAlpha = 1; n++;
    return true;
  });
  return n;
}
function palaceFx() { // what moves in the hall: the lord, his lantern's flare, the ropes (the men are drawn over them)
  const g = palSig(); let n = palLord(g ? g.way : null, 1) + palFlare();
  if (S.pal) n += palRopes(S.pal);
  return n;
}
// =====================================================================================================================================
// v0.42 (prd-v0.42.md): night 7 on the stage of a town theatre (Art Pack 59), drawn as the palace is. Six tall doorways across the back,
// three in each wing, a lit paper screen in each (laid each frame: it slides). Shadows first: every man is first his shadow on his wing's
// paper (S.th.shades: his own walking painting as a flat dark shape, from soft copies made once: large and faint, then his size, dark and
// sharp), then his screen slides aside behind its neighbour and he walks out of the dark doorway (state 'door'): what the doorway shows of
// him is a man, the rest still his shadow on the paper, and he cannot be struck until no edge is across him. A stroke that meets a shadow
// slits the paper; with T.theatre.cut on, across a sharp shadow it fells the man behind the paper (a kill only: no hand shows through paper).
// Should the paintings fail, the rooftop: the same men, arriving as on night 4, no shadows.
// =====================================================================================================================================
const thOn = () => !!NT.theatre && !!placeOn() && placeOn().key === 'theatre';
const thNew = () => ({ shades: [], open: [0, 0, 0, 0, 0, 0], slits: [], blots: [], falls: [], sid: -1, buf: [], hit: {} });
const thDoor = (i) => { const k = T.herm.k, [l, t, r] = T.place.theatre.doors[i]; return [l * k, hermY0() + t * k, r * k, GY]; }; // a doorway's opening on the stage [left, top, right, foot]
const thWing = (s) => (s < 0 ? [0, 1, 2] : [3, 4, 5]);
const thDoorOf = (s, d) => (s < 0 ? 2 - d : 3 + d); // a side's screen (0 nearest the ronin) to its doorway
const thDir = (i) => (i === 0 ? 1 : i === 5 ? -1 : i < 3 ? -1 : 1); // which way its screen slides: behind its neighbour away from the ronin (a far one, toward him: its only neighbour)
function thPaper(i) { const [l, t, r, b] = thDoor(i), w = (r - l) * S.th.open[i]; return thDir(i) < 0 ? [l, t, r - w, b] : [l + w, t, r, b]; } // what of doorway i its screen still covers
function thGap(i) { const [l, t, r, b] = thDoor(i), w = (r - l) * S.th.open[i]; return thDir(i) < 0 ? [r - w, t, r, b] : [l, t, l + w, b]; } // and what it has uncovered
const thPose = (b) => (FPOSE[b.kit] ? (ART.steps[b.kit] && ART.steps[b.kit].ok ? WALK4[Math.floor((b.wd || 0) / wHalf(b)) % 4] : 'walk') : null); // his walking painting (a thrower runs by his own clock)
function theatreArrive(b, it) { // he begins as a shadow on his screen, at its doorway's middle
  const i = thDoorOf(it.s, it.door), D = thDoor(i);
  b.s = it.s; b.f = -it.s; b.di = i; b.x = (D[0] + D[2]) / 2; b.y = b.gy = GY; b.state = 'shade'; b.st = 0; b.wd = 0; b.pose = thPose(b);
}
function thStep(dt) { // the shadows come up to the paper; at lead's end the man is in his doorway (a fighter, state 'door'); each screen slides open for a man in its doorway and shut behind him
  const Q = S.th, P = T.theatre;
  for (const b of Q.shades) {
    b.st += dt; b.ph += dt * 9; b.wd += b.speed * dt; b.pose = thPose(b);
    if (b.st >= P.lead) { b.state = 'door'; b.st = 0; b.go = 0; S.fighters.push(b); if (Q.open[b.di] < 0.1) snd.rasp(); }
  }
  Q.shades = Q.shades.filter((b) => b.state === 'shade');
  thSlide(dt);
}
function thSlide(dt) { // each screen toward open while a man stands in its doorway, shut behind him; a felled shadow sinks (at dawn too)
  const Q = S.th, P = T.theatre;
  Q.open = Q.open.map((o, i) => clamp(o + (S.fighters.some((e) => e.state === 'door' && e.di === i && !e.dead) ? 1 : -1) * dt / P.slide, 0, 1));
  for (const f of Q.falls) f.t += dt;
  Q.falls = Q.falls.filter((f) => f.t < P.drop);
}
function thBox(e) { // the span of all that is drawn of him, his weapon too [left, right]
  let pts = [[e.x - 40 * e.sc / K, 0], [e.x + 40 * e.sc / K, 0]];
  if (painted(e)) { const P = NP[npose(e)], m = MASK[P.file].box, k = nKunai(e); pts = [nW(e, P, [m[0], m[1]]), nW(e, P, [m[2], m[3]])]; if (k) pts.push([k.s[0], 0], [k.s[2], 0]); }
  else if (figP(e)) { const P = fpz(e), m = MASK[P.file].box, Wp = fWeapon(e); pts = [fW(e, P, [m[0], m[1]]), fW(e, P, [m[2], m[3]])]; if (Wp) pts.push(Wp.W([Wp.Wd.butt, Wp.Wd.grip[1]]), Wp.W(Wp.Wd.tip)); }
  return [Math.min(...pts.map((q) => q[0])) - 3, Math.max(...pts.map((q) => q[0])) + 3];
}
const thOut = (b) => { const P = T.theatre, u = b.go ? b.st / P.step : 0; return [P.front * clamp(u / P.frontT, 0, 1), P.back * clamp(u, 0, 1)]; }; // as he steps through: how far past his doorway's jambs he shows, on the ronin's side (his front, quickly) and behind him
const thOutside = (b) => thOut(b)[0] > 0; // any of him drawn past his doorway's jambs
function thReveal(b) { // what of a man in his doorway is seen as a man, as spans of x: his doorway's uncovered part, and as he steps through it, what has come past its jambs
  const D = thDoor(b.di), G = thGap(b.di), [gf, gb] = thOut(b), out = [];
  if (G[2] > G[0]) out.push([G[0], G[2]]);
  if (gf > 0) out.push(b.s > 0 ? [D[0] - gf, D[0]] : [D[2], D[2] + gf], b.s > 0 ? [D[2], D[2] + gb] : [D[0] - gb, D[0]]);
  return out;
}
function thWhole(b) { // no edge is across him: his doorway stands open and all of him is inside what shows
  const D = thDoor(b.di), B = thBox(b), [gf, gb] = thOut(b);
  return S.th.open[b.di] >= 1 && (b.s > 0 ? B[0] >= D[0] - gf && B[1] <= D[2] + gb : B[1] <= D[2] + gf && B[0] >= D[0] - gb);
}
function thDoorStep(b, dt) { // his screen slides; then he steps through the doorway where he stands (his feet walking, his place kept: he is no nearer the ronin for it); a man once no edge is across him, step at the latest
  const P = T.theatre;
  if (!b.go) { if (S.th.open[b.di] < 1) { b.st = 0; return; } b.go = 1; b.st = 0; }
  b.wd += b.speed * dt; b.pose = thPose(b);
  if (b.st >= P.step || thWhole(b)) { b.state = 'adv'; b.st = 0; b.gt = 0.15; b.pose = null; b.go = 0; }
}
const thCut = (b) => (b.state === 'door' ? thReveal(b) : thOn() && Math.abs(b.x - MX) > T.place.theatre.wide ? [T.place.theatre.post] : null); // what of him may be drawn, as spans of x: in his doorway, what it shows; near the stage's ends, what is between its corner posts (he leaves behind one); else all of him (null)
function thDarkAt(e) { // how much of a rim a man needs here: he stands before a doorway whose screen has slid open
  const [a, b] = T.place.theatre.rim.door; let z = 0;
  for (let i = 0; i < 6; i++) { const o = S.th.open[i]; if (o > 0) { const D = thDoor(i); z = Math.max(z, o * (1 - sstep(a, b, Math.max(D[0] - e.x, e.x - D[2])))); } }
  return z;
}
function thClip(b) { cx.beginPath(); for (const [x0, x1] of thCut(b)) cx.rect(x0, VT - 400, x1 - x0, VB - VT + 800); cx.clip(); }
function thSide() { let m = null; for (const b of S.fighters) if (b.state === 'door' && !b.dead) m = m || b; for (const b of S.th.shades) if (!m || (m.state === 'shade' && b.st > m.st)) m = b; return m ? m.s : 0; } // the side of the man nearest to stepping out
// a shadow's copies: his walking painting, weapon and all, as a flat dark shape at his kind's plain size, a soft one and a nearly sharp one,
// made once a pose (again only if the screen's size changes): the shape laid round a ring and summed, twice over; never a blur a frame
const THS = { d: 0, c: {} };
function thSoft(src, r) {
  let a = src;
  for (const rr of [r, r * 0.5]) {
    const c = Object.assign(document.createElement('canvas'), { width: a.width, height: a.height }), x = c.getContext('2d');
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 / 9; x.drawImage(a, 0, 0);
    for (let k = 0; k < 8; k++) x.drawImage(a, Math.cos(k * Math.PI / 4) * rr, Math.sin(k * Math.PI / 4) * rr);
    a = c;
  }
  return a;
}
function thSprite(b) {
  const C = T.place.theatre.shade, d = Math.min(DS, C.px); if (THS.d !== d) { THS.d = d; THS.c = {}; }
  const pn = painted(b) ? npose(b) : figP(b) ? fpn(b) : 'code', key = b.kit + pn; if (THS.c[key]) return THS.c[key];
  const e = { ...b, x: 0, y: 0, gy: 0, f: 1, sc: K * T.fighters[b.kit].size, state: 'shade', pose: FPOSE[b.kit] ? pn : null, ph: pn === 'run-2' ? -1 : 1, disarmed: false, dead: false, dropW: false, dka: 0 };
  const B = thBox(e), x0 = B[0] - C.room, w = B[1] - B[0] + 2 * C.room, y0 = -250, h = 262, keep = cx, ds = DS;
  const c = Object.assign(document.createElement('canvas'), { width: Math.ceil(w * d), height: Math.ceil(h * d) });
  cx = c.getContext('2d'); cx.setTransform(d, 0, 0, d, -x0 * d, -y0 * d); silOf(e, true)(0, 0, C.col); cx = keep; DS = ds; GC = BLK;
  return (THS.c[key] = { soft: thSoft(c, C.soft * d), sharp: thSoft(c, C.sharp * d), x0, y0, w, h, sc: e.sc });
}
function thShade(b, u, a, less, dy = 0) { // his shadow on his wing's paper (less: spans of x where he shows as a man; dy: sunk this far): u 0 as it first shows, 1 at the paper
  const F = T.theatre.far, sp = thSprite(b), q = lerp(F[0], 1, ease(u)) * b.sc / sp.sc, k = sstep(0.3, 1, u); let n = 0;
  cx.save(); cx.beginPath();
  for (const i of thWing(b.s)) {
    const R = thPaper(i); let spans = [[R[0], R[2]]];
    for (const [l0, l1] of less) spans = spans.flatMap(([p, r]) => (l1 <= p || l0 >= r ? [[p, r]] : [[p, Math.min(r, l0)], [Math.max(p, l1), r]])).filter(([p, r]) => r - p > 0.01);
    for (const [p, r] of spans) cx.rect(p, R[1], r - p, R[3] - R[1]);
  }
  cx.clip(); cx.globalCompositeOperation = 'multiply'; cx.translate(b.x, GY + dy); cx.scale(b.f * q, q);
  if (k < 0.99) { cx.globalAlpha = a * (1 - k); cx.drawImage(sp.soft, sp.x0, sp.y0, sp.w, sp.h); n++; }
  if (k > 0.01) { cx.globalAlpha = a * k; cx.drawImage(sp.sharp, sp.x0, sp.y0, sp.w, sp.h); n++; }
  cx.restore(); return n;
}
const thNear = (b) => clamp(b.st / (T.theatre.lead - T.theatre.ripe), 0, 1); // how near the paper a shadow has come: 1 through its last ripe seconds
const thRipe = (b) => b.state === 'door' || b.st >= T.theatre.lead - T.theatre.ripe; // at his size, dark and sharp
const THC = { d: 0 }; // the screen's copies at the size drawn: lit, bullet time's tint, the lamps out
function thArt() {
  const A = ART.im[TH_SCREEN].im, d = Math.min(1, T.herm.k * DS); if (THC.d === d) return THC;
  const mk = () => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(A.width * d)), height: Math.max(1, Math.round(A.height * d)) });
  const lit = mk(), dark = mk(), x = dark.getContext('2d'); lit.getContext('2d').drawImage(A, 0, 0, lit.width, lit.height);
  x.drawImage(lit, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = T.place.theatre.dark; x.fillRect(0, 0, dark.width, dark.height);
  return Object.assign(THC, { d, lit, blood: tinted(lit), dark });
}
function thFx(dark) { // a frame of the theatre: each screen where it has slid to, the shadows on the paper, the blood and the slashes in it (dark: the lamps going out, at dawn); returns the draws made
  const Q = S.th, P = T.theatre, Pp = T.place.theatre, C = thArt(), lit = 1 - dark; let n = 0;
  if (!Q) return 0;
  for (let i = 0; i < 6; i++) {
    const o = Q.open[i]; if (o >= 1) continue;
    const D = thDoor(i), w = D[2] - D[0], h = D[3] - D[1], x = D[0] + thDir(i) * o * w;
    cx.save(); if (o > 0) { cx.beginPath(); cx.rect(D[0], D[1] - 1, w, h + 2); cx.clip(); }
    if (dark < 1 && IV < 1) { cx.drawImage(C.lit, x, D[1], w, h); n++; }
    if (IV > 0) { cx.globalAlpha = IV; cx.drawImage(C.blood, x, D[1], w, h); n++; }
    if (dark > 0) { cx.globalAlpha = dark; cx.drawImage(C.dark, x, D[1], w, h); n++; }
    cx.restore();
  }
  if (lit > 0.01) {
    for (const b of Q.shades) n += thShade(b, thNear(b), lit * P.dark * lerp(P.far[1], 1, ease(thNear(b))) * sstep(0, P.in, b.st), []);
    for (const b of S.fighters) if (b.state === 'door' && !b.dead) n += thShade(b, 1, lit * P.dark, thReveal(b));
    for (const f of Q.falls) { const u = f.t / P.drop; n += thShade(f.b, 1, lit * P.dark * (1 - u), [], P.sink * u * u); } // a felled shadow sinks down the paper, fading, and is gone
  }
  for (let i = 0; i < 6; i++) { // what the paper keeps, sliding with its screen
    const bl = Q.blots.filter((q) => q.i === i), sl = Q.slits.filter((q) => q.i === i); if ((!bl.length && !sl.length) || Q.open[i] >= 1) continue;
    const D = thDoor(i), R = thPaper(i), ox = D[0] + thDir(i) * Q.open[i] * (D[2] - D[0]), oy = D[1], [col, cw, gc, gw, ec, eo] = Pp.slit;
    cx.save(); cx.beginPath(); cx.rect(R[0], R[1], R[2] - R[0], R[3] - R[1]); cx.clip(); cx.translate(ox, oy);
    if (bl.length) { // soaked through from behind: it darkens the paper, the lattice still over it
      cx.globalCompositeOperation = 'multiply'; cx.globalAlpha = 0.9; cx.fillStyle = Pp.blot[0]; cx.beginPath();
      for (const q of bl) { const g = easeOut((now - q.at) / 0.18), u = ease((now - q.at) / 1.6); for (const [dx, dy, r] of q.drops) { cx.moveTo(q.x + dx * g + r, q.y + dy * g); cx.arc(q.x + dx * g, q.y + dy * g, r * (0.4 + 0.6 * g), 0, 7); } for (const [dx, len, w] of q.runs) cx.rect(q.x + dx - w / 2, q.y, w, len * u); }
      cx.fill(); cx.globalCompositeOperation = 'source-over'; n++;
    }
    if (sl.length) { // the lamps' light through the slit, between its torn edges
      cx.beginPath(); for (const q of sl) q.pts.forEach((p, k) => (k ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])));
      cx.lineCap = 'round'; cx.lineJoin = 'round';
      if (lit > 0.01) { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = lit * (1 - 0.5 * IV); cx.strokeStyle = gc; cx.lineWidth = gw; cx.stroke(); cx.globalCompositeOperation = 'source-over'; n++; }
      cx.globalAlpha = 1; cx.strokeStyle = ec; cx.lineWidth = eo; cx.stroke(); n++;
      if (lit > 0.01) { cx.globalAlpha = lit * (1 - 0.5 * IV); cx.strokeStyle = col; cx.lineWidth = cw; cx.stroke(); n++; }
    }
    cx.restore();
  }
  return n;
}
function segRect(ax, ay, bx, by, R) { // the part of a segment inside a box [left, top, right, foot], or null
  let t0 = 0, t1 = 1; const dx = bx - ax, dy = by - ay;
  for (const [p, q] of [[-dx, ax - R[0]], [dx, R[2] - ax], [-dy, ay - R[1]], [dy, R[3] - ay]]) { if (p === 0) { if (q < 0) return null; continue; } const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } }
  return [ax + dx * t0, ay + dy * t0, ax + dx * t1, ay + dy * t1];
}
function thSlit(ax, ay, bx, by, s) { // a piece of a stroke, where it crosses side s's paper: kept in its screen's own place, joined to the piece before it
  const Q = S.th; let made = false;
  for (const i of thWing(s)) {
    const c = segRect(ax, ay, bx, by, thPaper(i)); if (!c || Math.hypot(c[2] - c[0], c[3] - c[1]) < 0.5) continue;
    const D = thDoor(i), ox = D[0] + thDir(i) * Q.open[i] * (D[2] - D[0]), a = [c[0] - ox, c[1] - D[1]], b = [c[2] - ox, c[3] - D[1]], l = Q.slits[Q.slits.length - 1], e = l && l.i === i && l.sid === S.strokeId && l.pts[l.pts.length - 1];
    if (e && Math.hypot(e[0] - a[0], e[1] - a[1]) < 1) l.pts.push(b); else Q.slits.push({ i, sid: S.strokeId, pts: [a, b] });
    made = true;
  }
  if (Q.slits.length > T.theatre.keep[0]) Q.slits.splice(0, Q.slits.length - T.theatre.keep[0]);
  return made;
}
function thMeets(b, ax, ay, bx, by) { // where a piece of a stroke first lies on his shadow where it is on the paper (a man in his doorway: on him anywhere, shadow or not), or null
  const F = T.theatre.far, door = b.state === 'door', q = door ? 1 : lerp(F[0], 1, ease(thNear(b))) * b.sc / thSprite(b).sc, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2)), W_ = thWing(b.s).map(thPaper);
  const e = door ? b : { ...b, sc: thSprite(b).sc }, R_ = door ? thReveal(b) : [], sd = painted(e) || figP(e) ? pframe(e) : (x, y) => { const g = bodySeg(e); return ptSeg(x, y, g[0], g[1], g[2], g[3]) - T.kill.w * e.sc; };
  for (let i = 0; i <= n; i++) {
    const x = lerp(ax, bx, i / n), y = lerp(ay, by, i / n), paper = W_.some((R) => x >= R[0] && x <= R[2] && y >= R[1] && y <= R[3]) && !R_.some(([p, r]) => x >= p && x <= r);
    if ((paper || door) && sd(b.x + (x - b.x) / q, GY + (y - GY) / q) <= T.theatre.reach) return [x, y, paper];
  }
  return null;
}
function thStroke(ax, ay, bx, by) { // a piece of a stroke against the shadows: one that meets a shadow slits its wing's paper along the whole stroke; with theatre.cut, across a sharp shadow it fells the man behind the paper
  const Q = S.th, P = T.theatre; if (!thOn() || S.pk) return;
  if (Q.sid !== S.strokeId) { Q.sid = S.strokeId; Q.buf = []; Q.hit = {}; }
  const can = P.cut > 0 && !powerOn('void') && !bluntOn(); // at VOID he cannot cut, nor with the practice sword: the paper only
  for (const b of [...Q.shades, ...S.fighters.filter((e) => e.state === 'door')]) {
    if (b.dead) continue; const at = thMeets(b, ax, ay, bx, by); if (!at) continue;
    if (at[2] && !Q.hit[b.s]) { Q.hit[b.s] = true; snd.paper(); }
    if (can && thRipe(b)) thFell(b, at[0], at[1], bx - ax, by - ay);
  }
  Q.buf.push([ax, ay, bx, by]);
  for (const s of [-1, 1]) if (Q.hit[s]) for (const g of Q.buf) if (thSlit(g[0], g[1], g[2], g[3], s)) S.strokeHit = true;
  if (Q.hit[-1] || Q.hit[1]) Q.buf = [];
}
function thFell(b, px, py, dx, dy) { // cut down through the paper: counted fallen, a CUT's number, points and focus; blood on the paper from behind; his shadow sinks; nobody steps out
  const Q = S.th, L = Math.hypot(dx, dy) || 1, Bl = T.place.theatre.blot, i = thWing(b.s).reduce((m, k) => { const D = thDoor(k), d = Math.abs((D[0] + D[2]) / 2 - px); return d < m[1] ? [k, d] : m; }, [b.di, 1e9])[0], D = thDoor(i);
  b.dead = true; S.kills++; S.strokeHit = true; S.legHit = S.cutId; S.legHitL = S.strokeLen;
  S.hs = T.hitstop.kill; S.shake = Math.max(S.shake, 5); snd.cut(S.chain); buzz(14);
  const F = flav(); if (F.r > 0) snd.blood(F.r);
  award('cut', px, py - 40, 1, 0, b); gainFocus(T.focus.perKill);
  Q.shades = Q.shades.filter((e) => e !== b); Q.falls.push({ b: { ...b, state: 'shade' }, t: 0 });
  const drops = [], runs = [], ux = dx / L, uy = dy / L; // a ragged blot where the blade went through, thrown on along the stroke, a few runs down from it
  for (let k = 0; k < 6; k++) { const a = Math.random() * 6.283, r = Math.random() * Bl[2]; drops.push([Math.cos(a) * r, Math.sin(a) * r, lerp(Bl[1], Bl[2], Math.random())]); }
  for (let k = 0; k < Bl[3]; k++) { const r = (0.25 + 0.75 * Math.random()) * Bl[4], w = (Math.random() - 0.5) * 1.5; drops.push([(ux * Math.cos(w) - uy * Math.sin(w)) * r, (ux * Math.sin(w) + uy * Math.cos(w)) * r, 0.7 + 2.2 * Math.random() * (1 - 0.7 * r / Bl[4])]); }
  for (let k = 0; k < Bl[5]; k++) runs.push([(Math.random() - 0.5) * Bl[2] * 2, lerp(Bl[6], Bl[7], Math.random()), 0.8 + 0.9 * Math.random()]);
  Q.blots.push({ i, x: clamp(px, D[0] + 4, D[2] - 4) - D[0] - thDir(i) * Q.open[i] * (D[2] - D[0]), y: clamp(py, D[1] + 6, D[3] - 8) - D[1], at: now, drops, runs });
  if (Q.blots.length > T.theatre.keep[1]) Q.blots.shift();
  S.slashes.push({ x: px, y: py, dx: dx / L, dy: dy / L, age: 0, max: 0.18, len: 80, red: false });
  impactAt(px, py, dx, dy);
}
const PCV = {}; // each place's kept copies at the screen's pixel size: night, bullet time's tint, and the swaying strips cut out of them
function tinted(c0) { const c = Object.assign(document.createElement('canvas'), { width: c0.width, height: c0.height }), x = c.getContext('2d'); x.drawImage(c0, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = T.herm.tint; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(c0, 0, 0); return c; }
function placeCanvas(P, blood) {
  const d = Math.min(1, T.herm.k * DS), Sw = T.place[P.key].sway; let C = PCV[P.key];
  if (!C || C.d !== d) C = PCV[P.key] = { d, night: null, blood: null, strips: null };
  const cut = Sw ? Sw.strips.map(([a, b]) => [Math.round(a * d), Math.round(b * d) - Math.round(a * d), Math.round(Sw.rows * d)]) : [];
  if (!C.night) {
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(HERM.w * d), height: Math.round(HERM.h * d) }), x = c.getContext('2d');
    P.files.forEach((f, i) => { x.drawImage(ART.im[f].im, 0, 0, c.width, c.height); if (!i) for (const [X, w, h] of cut) x.clearRect(X, 0, w, h); if (!i && T.place[P.key].lights) C.win = villageCut(c, x, d); });
    if (P.key === 'gate') gateBake(x, d); // v0.31 // the swaying trunks are laid each frame
    C.night = c;
    C.strips = cut.map(([X, w, h]) => { const q = Object.assign(document.createElement('canvas'), { width: w, height: h }); q.getContext('2d').drawImage(ART.im[P.files[0]].im, X / d, 0, w / d, h / d, 0, 0, w, h); return { c: q, b: tinted(q), x: X * T.herm.k / d, w: w * T.herm.k / d, h: h * T.herm.k / d }; });
  }
  if (blood && !C.blood) C.blood = tinted(C.night);
  return topTag(blood ? C.blood : C.night, P.key, blood);
}
function villageCut(c, x, d) { // v0.17: each lit window lifted out of the back layer (its amber pixels only) and its wall laid over it from beside it
  const q = d / T.herm.k;
  return T.place.down.lights.map(([sx, sy, sw, sh]) => {
    const X = Math.floor(sx * q), Y = Math.floor(sy * q), w = Math.max(1, Math.ceil((sx + sw) * q) - X), h = Math.max(1, Math.ceil((sy + sh) * q) - Y);
    const o = Object.assign(document.createElement('canvas'), { width: w, height: h }), y = o.getContext('2d'); y.drawImage(c, X, Y, w, h, 0, 0, w, h);
    const im = y.getImageData(0, 0, w, h), p = im.data;
    for (let i = 0; i < p.length; i += 4) if (!(p[i] > 170 && p[i] - p[i + 2] > 45 && p[i + 3] > 160)) p[i + 3] = 0;
    y.putImageData(im, 0, 0);
    x.clearRect(X, Y, w, h); x.drawImage(c, X + w + 1, Y, w, h, X, Y, w, h);
    return { c: o, x: X / q, y: Y / q, w: w / q, h: h / q };
  });
}
function villageLights(lit) { // the far village's windows, lit as much as lit(i) says, a little warm glow about each; returns the draws made
  const C = PCV.down, Lt = T.place.down, [gr, ga] = Lt.glow, dim = 1 - 0.65 * IV; let n = 0;
  if (!C || !C.win) return 0;
  hermSprites(); cx.save();
  C.win.forEach((w, i) => {
    const a = lit(i) * dim; if (a <= 0.01) return;
    cx.globalAlpha = a; cx.drawImage(w.c, w.x, w.y, w.w, w.h); n++;
    cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = ga * a; cx.drawImage(HFX.glow, w.x + w.w / 2 - gr, w.y + w.h / 2 - gr, 2 * gr, 2 * gr); cx.globalCompositeOperation = 'source-over'; n++;
  });
  cx.restore(); return n;
}
const villageFlick = (i) => 1 - T.place.down.flick * (0.5 + 0.5 * Math.sin(now * (1.3 + 0.37 * (i % 5)) + i * 2.1) * Math.sin(now * (0.7 + 0.21 * (i % 3)) + i)); // a lamp behind paper, wavering
function swayStrips(g, lift) { // the forest's far trunks, swaying a little, out of step, leaning with the gust (lift: at dawn, how far the view has risen, and they stand upright); returns the draws made
  const P = placeOn(), Sw = T.place.forest.sway, C = PCV.forest, y0 = hermY0(), top = VT - 10 - (lift || 0), a0 = cx.globalAlpha; let n = 0; // a0: v0.46, they fade as the haze comes
  if (!P || !C || !C.strips) return 0;
  C.strips.forEach((q, i) => {
    const lean = lift != null ? 0 : Sw.amp * Math.sin(now * Sw.rate[i] + i * 2.3) + Sw.gust * g * (0.85 + 0.15 * Math.sin(now * 2.6 + i)), yb = y0 + q.h;
    for (const [c, a] of [[q.c, IV < 1 ? 1 : 0], [q.b, IV]]) {
      if (a <= 0) continue;
      cx.save(); cx.globalAlpha = a * a0; cx.translate(q.x, yb); cx.transform(1, 0, -lean / q.h, 1, 0, 0); cx.drawImage(c, 0, -q.h, q.w, q.h); n++;
      if (top < y0 && ART.tops.forest.ok) { // v0.33: its top piece sways on above it
        const th = TOP_N * T.herm.k, tc = topStrip(q, i, c === q.b); cx.drawImage(tc, 0, -q.h - th, q.w, th); n++;
        if (top < y0 - th) { cx.drawImage(tc, 0, 0, tc.width, 1, 0, top - yb, q.w, y0 - th - top + 0.5); n++; }
      } else if (top < y0) { cx.drawImage(c, 0, 0, c.width, 1, 0, top - yb, q.w, y0 - top + 0.5); n++; } // its top row, stretched up as the place's is
      cx.restore();
    }
  });
  return n;
}
function placeLay() { const P = placeOn(); placePut((b) => placeCanvas(P, b), lc('#08060a', BTL.band, IV)); }
const PFX = { t: -1, key: '', ps: null, n: 0, leaf: null, ds: 0 };
function leafSprite(sz) { // a dark leaf, its edge caught by the moon
  if (PFX.leaf && PFX.ds === DS) return PFX.leaf;
  const c = Object.assign(document.createElement('canvas'), { width: Math.ceil(2.4 * sz * DS), height: Math.ceil(1.4 * sz * DS) }), x = c.getContext('2d');
  x.scale(DS, DS); x.translate(1.2 * sz, 0.7 * sz); x.beginPath(); x.moveTo(-sz, 0); x.quadraticCurveTo(0, -0.62 * sz, sz, 0); x.quadraticCurveTo(0, 0.62 * sz, -sz, 0); x.fillStyle = '#140a0c'; x.fill();
  x.globalAlpha = 0.55; x.strokeStyle = '#f6cfba'; x.lineWidth = 0.5; x.beginPath(); x.moveTo(-sz, 0); x.quadraticCurveTo(0, -0.62 * sz, sz, 0); x.stroke();
  PFX.leaf = c; PFX.ds = DS; return c;
}
function placeFx() {
  const P = placeOn(), Pp = T.place[P.key], dim = 1 - 0.65 * IV, dt = PFX.t < 0 ? 0 : clamp(now - PFX.t, 0, 0.1); let n = 0;
  PFX.t = now; if (PFX.key !== P.key) { PFX.key = P.key; PFX.ps = null; }
  const span = VR - VL + 40, wrap = (p) => { if (p.x > VR + 20) p.x -= span; if (p.x < VL - 20) p.x += span; };
  cx.save();
  if (P.key === 'forest') {
    const g = gustNow(), L = Pp.leaves;
    const hz = demonHazeK(); if (hz > 0) cx.globalAlpha = 1 - T.demon.haze.trunks * hz; n += swayStrips(g); cx.globalAlpha = 1; // v0.46: the far trunks melt with the rest
    if (!PFX.ps) PFX.ps = Array.from({ length: L.n }, (_, i) => ({ x: lerp(VL, VR, hsh(i + 1)), y: lerp(L.y[0], L.y[1], hsh(i + 7)), a: hsh(i + 3) * 6, v: L.drift }));
    const sp = leafSprite(L.size), lw = sp.width / DS, lh = sp.height / DS;
    PFX.ps.forEach((p, i) => { // loose leaves: drifting in still air, flung across by a gust (which way the storm blows)
      const want = L.drift * (i % 3 ? 1 : -0.6) + L.gust * g * (0.7 + 0.6 * hsh(i + 11)); p.v += (want - p.v) * Math.min(1, dt * 2.5);
      p.x += p.v * dt; p.y += (7 + 9 * Math.sin(now * 1.3 + i * 2)) * dt; p.a += dt * (1.2 + Math.abs(p.v) / 45) * (i % 2 ? 1 : -1); wrap(p);
      if (p.y > L.y[1]) p.y = L.y[0];
      cx.save(); cx.globalAlpha = L.a * dim; cx.translate(p.x, p.y); cx.rotate(p.a); cx.drawImage(sp, -lw / 2, -lh / 2, lw, lh); cx.restore(); n++;
    });
    hermSprites(); const [x, y, r, a] = Pp.lamp, fl = 1 - 0.15 * (0.5 + 0.5 * Math.sin(now * 8.3) * Math.sin(now * 3.1)); // the stone lantern, lit: small and warm
    cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = a * fl * dim; cx.drawImage(HFX.glow, x - r, y - r, 2 * r, 2 * r); cx.globalAlpha = 0.8 * a * fl * dim; cx.drawImage(HFX.glow, x - 6, y - 6, 12, 12); n += 2;
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
    windStreaks(g); // the storm's air, as on the roof
  } else if (P.key === 'down') {
    n += villageLights(villageFlick); // v0.17: the village's lights far below; nothing else moves
  } else if (P.key === 'palace') {
    n += palaceFx(); // v0.36: the ropes, the lord, the lanterns' flare
  } else if (P.key === 'theatre') {
    n += thFx(0); // v0.42: the screens, the shadows on them, the slashes in the paper
  } else if (P.key === 'gate') {
    n += gateFx(); // v0.31: the flame and the doorway's light
  } else {
    placeLanterns().forEach(([x, y], i) => { lantern(x, y, lanternLit(i)); n++; }); // the night's lanterns on the posts and cairns, behind the men
    const Sn = Pp.snow;
    if (!PFX.ps) PFX.ps = Array.from({ length: Sn.n }, (_, i) => ({ x: lerp(VL, VR, hsh(i + 21)), y: lerp(Sn.y[0], Sn.y[1], hsh(i + 33)), v: 0.6 + 0.8 * hsh(i + 5) }));
    cx.fillStyle = '#eef3f8';
    for (let i = 0; i < PFX.ps.length; i++) { // snow on the wind; in the dark it is dark too
      const p = PFX.ps[i]; p.x += (Sn.drift * p.v + 6 * Math.sin(now * 0.9 + i)) * dt; p.y += Sn.fall * p.v * dt; wrap(p); if (p.y > Sn.y[1]) p.y = Sn.y[0];
      const a = Sn.a * dim * (0.45 + 0.55 * p.v / 1.4) * (1 - Sn.dark * shadeAt(p.x, p.y) / T.shadow.max); if (a < 0.03) continue;
      cx.globalAlpha = a; cx.fillRect(p.x, p.y, Sn.size * p.v, Sn.size * p.v); n++;
    }
  }
  cx.restore(); PFX.n = n;
}
// a man before a dark mass of the place: rimmed on the light's side and round both flanks of it, wider toward the light (the moon; in the
// forest, near the stone lantern, it)
function placeZone(e) { // v0.17: up: off the road, before the bough or the eave; v0.31: climb: a climber anywhere; out: where the light behind him ends the right's dark
  const R = T.place[placeOn().key].rim; if ((R.up && e.gy < GY - R.up) || (R.climb && e.state === 'climb') || (R.hang && palHang(e))) return 1; // v0.36: hang: on a stair or a rope
  const z = Math.max(1 - sstep(R.L[0], R.L[1], e.x), sstep(R.R[0], R.R[1], e.x) * (R.out ? 1 - sstep(R.out[0], R.out[1], e.x) : 1));
  return R.door && S.th ? Math.max(z, thDarkAt(e)) : z; // v0.42: door: before an open doorway of the theatre
}
const climbClip = (e, f) => { // a climber's rim only above the edge; v0.31: none where the gatehouse hides him; v0.42: nor where his doorway does
  const g = gateCut(e), th = thCut(e); if (e.state !== 'climb' && g === Infinity && !th) { f(); return; }
  cx.save(); if (th) thClip(e); else { cx.beginPath(); cx.rect(e.x - 300, VT - 400, Math.min(600, g - e.x + 300), (e.state === 'climb' ? climbAt(e).clipB : VB + 400) - VT + 400); cx.clip(); } f(); cx.restore();
};
function placeRim(e, sil) {
  const R = T.place[placeOn().key].rim, my = midY(e); let lx = MCX, ly = MCY, col = R.col;
  if (R.warm) { const [wx, wy] = T.place.forest.lamp, u = 1 - clamp(Math.hypot(wx - e.x, wy - my) / R.near, 0, 1); col = lc(R.col, R.warm, u); lx = lerp(lx, wx, Math.min(1, 2 * u)); ly = lerp(ly, wy, Math.min(1, 2 * u)); }
  const d = Math.hypot(lx - e.x, ly - my) || 1, ux = (lx - e.x) / d, uy = (ly - my) / d, w = R.w;
  climbClip(e, () => { sil(ux * R.lit, uy * R.lit, col); sil(-uy * w, ux * w, col); sil(uy * w, -ux * w, col); }); // the light's side and both flanks of it (three, not four: night 3's frame)
}
const placeClimb = (e) => e.state === 'climb' && !!placeOn(); // v0.15.1: drawn from his first frame, though he cannot be cut yet
const placeLit = (e) => !e.dead && (!hid(e) || placeClimb(e) || eaveDown(e) || palHang(e) || shuHid(e) || e.state === 'door') && e.x > VL - 60 && e.x < VR + 60 && placeZone(e) > 0.02;
const onPaving = (e) => e.gy >= GY - 1 && e.state !== 'climb' && e.state !== 'leap';
function rimBuried(e, ms, near) { // another man on the paving stands on his spot (within near), as big or bigger and drawn over him: his rim is under that man's
  if (!onPaving(e)) return false; const fs = S.fighters, i = fs.indexOf(e);
  return ms.some((o) => o !== e && onPaving(o) && Math.abs(o.x - e.x) < near && (o.sc > e.sc + 0.01 || (Math.abs(o.sc - e.sc) <= 0.01 && (o.y > e.y || (o.y === e.y && fs.indexOf(o) > i)))));
}
function placeRims() { // night 2 (night 3's are made with the dark's, drawShadow)
  const R = T.place[placeOn().key].rim; let ms = S.fighters.filter(placeLit); if (!ms.length) return;
  if (R.near) ms = ms.filter((e) => !rimBuried(e, ms, R.near)); // v0.31.1: in a backed-up column one rim stands for men stacked on one spot
  for (let i = 0; i < ms.length;) { const n = rimBatch(ms, i, placeRim); for (let k = i; k < i + n; k++) rimLay(ms[k], (1 - 0.5 * IV) * R.a * placeZone(ms[k])); i += n; }
}
// ---------- the brush in his hands: the piece at the katana's grip and scale, its tip where the blade's was; the tassel hangs from its knot
// and swings as his hand moves (cosmetic: nothing reads it). Drawn in code (a dark handle, a pale tuft with a black tip) if it will not load.
let TAS = null;
function brushAt(G, cut = Infinity, live = false, grip = BRUSH.grip) { // grip: the brush's point in his fist (kneeling, he holds it by its end)
  const B = BRUSH, sc = (T.paint.blade - 6.5) / KLEN, u = [Math.cos(G.al), Math.sin(G.al)], f = G.f < 0 ? -1 : 1;
  const at = (q) => { const x = (q[0] - grip[0]) * sc, y = (q[1] - grip[1]) * sc * f; return [G.H[0] + x * u[0] - y * u[1], G.H[1] + x * u[1] + y * u[0]]; };
  if (ART.brush.ok) {
    const A = ART.im[B.file], c = pre(A, sc * DS);
    cx.save(); cx.translate(G.H[0], G.H[1]); cx.rotate(G.al);
    if (cut < Infinity) { cx.beginPath(); cx.rect(-60, -30, cut + 60, 60); cx.clip(); }
    cx.scale(1, f); cx.drawImage(c, (A.x0 - grip[0]) * sc, (A.y0 - grip[1]) * sc, c.width / DS, c.height / DS); cx.restore();
    if (grip === B.grip) tassel(at(B.knot), sc, live);
  } else {
    const tip = at(B.tip), fe = at([961, 256]), butt = at([40, 256]);
    line([butt, fe], 3.2, SUMI); line([fe, mix(fe, tip, 0.62)], 6, '#efe4d2'); line([mix(fe, tip, 0.62), tip], 3.6, SUMI);
  }
  KD = { painted: true, brush: true, al: G.al, es: f, gd: G.H, tip: at(B.tip), cut, t: now };
}
function tassel(p, sc, live) {
  const C = T.brush.tas;
  if (!TAS || now < TAS.t || now - TAS.t > 0.25) TAS = { a: 0, v: 0, p, t: now };
  if (live && now > TAS.t) {
    const dt = now - TAS.t, want = clamp(-(p[0] - TAS.p[0]) / dt * C.swing, -C.max, C.max);
    TAS.v += (C.k * (want - TAS.a) - C.damp * TAS.v) * dt; TAS.a = clamp(TAS.a + TAS.v * dt, -1.6, 1.6); TAS.p = p; TAS.t = now;
  }
  const A = ART.im[BRUSH.tas], c = pre(A, sc * DS);
  cx.save(); cx.translate(p[0], p[1] - 0.6); cx.rotate(-TAS.a); cx.drawImage(c, (A.x0 - BRUSH.piv[0]) * sc, (A.y0 - BRUSH.piv[1]) * sc, c.width / DS, c.height / DS); cx.restore();
}
function drawBrush(G, exp) { // in the place of drawRonKatana: the brush, and his fists closed over its handle
  brushAt(G, G.P.M ? Math.max(0, G.bl) + 6.5 : Infinity, true);
  if (exp > 0) { const on = Math.sin(now * 46) > 0; cx.globalAlpha = on ? 0.55 : 0.3; line([G.H, KD.tip], 3, '#f01e28'); cx.globalAlpha = 1; } // exposed: it flickers red, as the blade does
  const u = [Math.cos(G.al), Math.sin(G.al)]; fist(G.H); if (!G.P.one) fist([G.H[0] - u[0] * 9, G.H[1] - u[1] * 9]);
}
// ---------- he begins night 1 kneeling at his painting (a sheet of paper and an ink stone before him, the brush in his hand), and stands as
// the first man shows. Only the picture waits: a stroke is a stroke from the first frame, and one made while he kneels stands him at once.
const kneelA = () => { const k = S.kneel; if (!k || !ART.fall.ok || !ART.ron.ok) return 1; return k.up < 0 ? 0 : clamp((now - k.up) / T.brush.rise, 0, 1); };
function kneelCheck() { const k = S.kneel; if (k && k.up < 0 && (S.down || S.fighters.some((e) => e.x > VL && e.x < VR && !hidWait(e)))) k.up = now; }
function drawKneel(a) {
  const B = T.brush, G = ronGeom('kneel', -1, RX + S.rn.x + S.rstep, GY + T.paint.sink, 1), hand = G.W(B.kneel), a0 = cx.globalAlpha;
  cx.globalAlpha = a0 * a;
  cx.fillStyle = 'rgba(5,5,12,0.42)'; cx.beginPath(); cx.ellipse(RX + 20, GY + 3, 30 * K, 4.5 * K, 0, 0, Math.PI * 2); cx.fill();
  const px0 = hand[0] - B.paper[1], px1 = hand[0] - B.paper[0]; // the paper, flat on the ground, a few strokes on it; the ink stone by his hand
  cx.fillStyle = PAPER; cx.fillRect(px0, GY - 3, px1 - px0, 3.4); cx.fillStyle = SUMI; for (const q of [0.14, 0.4, 0.66]) cx.fillRect(lerp(px0, px1, q), GY - 3, 9, 1.6);
  cx.fillStyle = SUMI; rrect(hand[0] - B.stone[1], GY - 4.5, B.stone[1] - B.stone[0], 4.8, 1.5); cx.fill(); cx.fillStyle = '#5e585b'; cx.fillRect(hand[0] - B.stone[1] + 2, GY - 4.6, B.stone[1] - B.stone[0] - 4, 0.9);
  drawRonPaint(G);
  brushAt({ H: hand, al: Math.PI - rad(B.ka), f: -1 }, Infinity, false, B.end); fist(hand);
  cx.globalAlpha = a0;
}
function courtWall(iv) { // night 3's courtyard: a long tiled wall below the far roofs, a gate in it
  const y = GY - 34, c = lc('#3a0914', BTL.roofF, iv);
  cx.fillStyle = c; cx.fillRect(VL - 10, y, VR - VL + 20, 34); cx.fillStyle = lc('#1e050b', BTL.roofB, iv); cx.fillRect(VL - 10, y - 7, VR - VL + 20, 7);
  cx.fillStyle = lc('#f6bba5', BTL.ridge, iv); cx.globalAlpha = 0.5; cx.fillRect(VL - 10, y - 7.6, VR - VL + 20, 1.2); cx.globalAlpha = 1;
  cx.fillStyle = lc('#1e050b', BTL.roofB, iv); poly([[RX - 70, y - 4], [RX - 50, y - 26], [RX + 50, y - 26], [RX + 70, y - 4]]); cx.fillRect(RX - 40, y - 4, 8, 38); cx.fillRect(RX + 32, y - 4, 8, 38);
}

// ---------- 影, the shadow. The lanterns go out one by one (TUNING.shadow.out, in `order`). Beyond the moonlit middle of the roof, the moon's
// face and a lit lantern's pool, the dark closes over everything: a fighter there is only his moonlit rim, his eyes and his blade's glint (and
// a blow's wind-up ring), until he steps into the light. Bullet time lights the whole roof. nightDim(e) is how lit a fighter is (1 lit, 0
// dark): the one place a fighter's drawing asks about the dark (a painted fighter draws his own lights at 1 - nightDim(e)).
function shadeAt(x, y) { // how dark it is here (0 to TUNING.shadow.max)
  if (NT.twist !== 'shadow' || !S) return 0;
  const Sh = T.shadow; let k = 1;
  k *= sstep(Sh.mid[0], Sh.mid[1], Math.hypot(x - RX, (y - (GY - Sh.midUp)) * Sh.midY));
  k *= sstep(MR - 10, MR + 26, Math.hypot(x - MCX, y - MCY));
  placeLanterns().forEach(([lx], i) => { const l = lanternLevel(i); if (l > 0) k *= 1 - l * (1 - sstep(Sh.pool[0], Sh.pool[1], Math.hypot(x - lx, (y - (GY - 50)) * 0.8))); });
  return Sh.max * k * (1 - IV);
}
const nightDim = (e) => 1 - shadeAt(e.x, midY(e)) / T.shadow.max;
const SHADE = { c: null, base: '', lv: null };
const shadeBase = (E, v, iv = IV) => `${E.w}|${E.h}|${E.dpr}|${v.s}|${Math.round(iv * 50)}`;
const lanternLevels = () => placeLanterns().map((_, i) => lanternLevel(i));
function dirtyRect(was, lv, E, v) { // v0.11.1: the device-pixel box the dark can have changed in, from lantern levels `was` to `lv`: null for all of it, w 0 for none
  if (!was || was.length !== lv.length) return null;
  const Sh = T.shadow, mg = 2 * Sh.cell, k = E.dpr * v.s; let a = null;
  placeLanterns().forEach(([lx], i) => { if (was[i] === lv[i]) return; const b = [lx - Sh.pool[1] - mg, GY - 50 - Sh.pool[1] / 0.8 - mg, lx + Sh.pool[1] + mg, GY - 50 + Sh.pool[1] / 0.8 + mg]; a = a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b; });
  if (!a) return [0, 0, 0, 0];
  const W_ = Math.round(E.w * E.dpr), H_ = Math.round(E.h * E.dpr), x0 = clamp(Math.floor(a[0] * k + E.dpr * v.ox), 0, W_), y0 = clamp(Math.floor(a[1] * k + E.dpr * v.oy), 0, H_);
  const r = [x0, y0, clamp(Math.ceil(a[2] * k + E.dpr * v.ox), 0, W_) - x0, clamp(Math.ceil(a[3] * k + E.dpr * v.oy), 0, H_) - y0];
  return r[2] > 0 && r[3] > 0 ? r : [0, 0, 0, 0];
}
function shadeLayer(E, v) { // the dark at the screen's size: a coarse grid of shadeAt, smoothed once; redrawn only when a lantern or bullet time changes it (v0.11.1: a lantern's step, only its pool)
  const base = shadeBase(E, v), lv = lanternLevels(), F = canvasFor('shade', E);
  const part = SHADE.base === base && SHADE.F === F ? dirtyRect(SHADE.lv, lv, E, v) : null; if (part && !part[2]) return F;
  const Sh = T.shadow, cs = Sh.cell, x0 = Math.floor((VL - 20) / cs) * cs, y0 = Math.floor((VT - 20) / cs) * cs, nx = Math.ceil((VR + 20 - x0) / cs) + 1, ny = Math.ceil((VB + 20 - y0) / cs) + 1;
  SHADE.base = base; SHADE.lv = lv; SHADE.F = F; let c = SHADE.c; if (!c || c.width !== nx || c.height !== ny) { c = SHADE.c = document.createElement('canvas'); c.width = nx; c.height = ny; }
  const x = c.getContext('2d'), im = x.createImageData(nx, ny), d = im.data;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = (j * nx + i) * 4, a = shadeAt(x0 + i * cs, y0 + j * cs); d[o] = 5; d[o + 1] = 3; d[o + 2] = 8; d[o + 3] = Math.round(255 * a); }
  x.putImageData(im, 0, 0);
  let fx; if (part) { fx = F.getContext('2d'); fx.save(); fx.setTransform(1, 0, 0, 1, 0, 0); fx.globalAlpha = 1; fx.globalCompositeOperation = 'source-over'; fx.clearRect(...part); fx.beginPath(); fx.rect(...part); fx.clip(); } else fx = fresh(F);
  stageOn(fx, E, v); fx.imageSmoothingEnabled = true; fx.drawImage(c, x0 - cs / 2, y0 - cs / 2, nx * cs, ny * cs); if (part) fx.restore();
  return F;
}
// The roof and the sky are darkened once, in the world's own cached picture (worldLayer, or over the live world while bullet time comes and
// goes); a fighter standing in the dark is drawn as he always is, into a scratch layer, darkened there by the same dark, and laid down
// (darkRun, from the fighter loop); then what the dark leaves of him (his rim, nightLights) and the lanterns.
// v0.11.1, for the phone: every man in a run of them in the dark goes into the one layer, darkened and laid down together (one change of
// drawing target each way per run, not two per man), and the rims are all made before any is laid down (rimBatch).
function regionOf(e, c) { // a fighter's box on the screen, in device pixels: [x, y, w, h]
  const m = cx.getTransform(), r = 150 * e.sc / K, q0 = m.transformPoint({ x: e.x - r, y: e.y - 1.9 * r }), q1 = m.transformPoint({ x: e.x + r, y: e.y + 0.35 * r });
  const x = clamp(Math.floor(Math.min(q0.x, q1.x)), 0, c.width), y = clamp(Math.floor(Math.min(q0.y, q1.y)), 0, c.height);
  return [x, y, clamp(Math.ceil(Math.abs(q1.x - q0.x)), 0, c.width - x), clamp(Math.ceil(Math.abs(q1.y - q0.y)), 0, c.height - y)];
}
const inDark = (e) => NT.twist === 'shadow' && !e.dead && shadeAt(e.x, midY(e)) >= 0.01;
function darkRun(fs, i, E, v) { // how many men from fs[i] on are drawn here, in the dark; 0: fs[i] is in the light, draw him as usual. A run ends
  // after a man winding up, so his ring is drawn over him before the next man is, as it always was
  let j = i; while (j < fs.length && inDark(fs[j])) if (fs[j++].state === 'tell') break;
  if (j === i) return 0;
  const c = canvasFor('darkF', E), x = c.getContext('2d'), m = cx.getTransform(), R = [];
  const U = []; // the run's boxes, merged until none overlaps another: each pixel is cleared, darkened and laid down once
  for (let k = i; k < j; k++) {
    const e = fs[k], r = regionOf(e, c);
    if (r[2] < 1 || r[3] < 1) continue;
    R.push([e, r]); let b = [r[0], r[1], r[0] + r[2], r[1] + r[3]];
    for (let q = U.length - 1; q >= 0; q--) { const o = U[q]; if (o[0] < b[2] && b[0] < o[2] && o[1] < b[3] && b[1] < o[3]) { b = [Math.min(o[0], b[0]), Math.min(o[1], b[1]), Math.max(o[2], b[2]), Math.max(o[3], b[3])]; U.splice(q, 1); q = U.length; } }
    U.push(b);
  }
  if (!R.length) return j - i;
  const box = U.map((b) => [b[0], b[1], b[2] - b[0], b[3] - b[1]]); WORK.dark += R.length; WORK.runs++;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; for (const u of box) x.clearRect(...u);
  const keep = cx; cx = x;
  for (const [e, r] of R) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath(); x.rect(...r); x.clip(); x.setTransform(m); drawFighter(e); x.restore(); } // each in his own box, as before
  cx = keep;
  const L = shadeLayer(E, v); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; for (const u of box) x.drawImage(L, ...u, ...u); x.globalCompositeOperation = 'source-over';
  cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; for (const u of box) cx.drawImage(c, ...u, ...u); cx.restore();
  return j - i;
}
function drawShadow() { // each man's rim, then his lights, over every man drawn. The rims are made first, side by side in one scratch layer
  // (as many as fit; then the next ones), so the screen is drawn to without a change of target between them (v0.11.1)
  // v0.14: on the pass a man before its dark masses is rimmed in the snow's colour too, at the stronger of the two, a climber once he shows
  const P = placeOn(), z = P ? placeZone : () => 0, A = P ? T.place[P.key].rim.a * (1 - 0.5 * IV) : 0, lit = (e) => Math.max(1 - nightDim(e), z(e) * A);
  const ms = S.fighters.filter((e) => lit(e) > 0.04 && !e.dead && (e.state !== 'climb' || P) && e.x > VL - 60 && e.x < VR + 60);
  const paint = P ? (e, sil) => (z(e) > 0.02 ? placeRim(e, sil) : climbClip(e, () => moonRim(e, sil))) : moonRim; // before the masses, the snow's colour
  for (let i = 0; i < ms.length;) { const n = rimBatch(ms, i, paint); for (let k = i; k < i + n; k++) { rimLay(ms[k], lit(ms[k])); climbClip(ms[k], () => nightLights(ms[k], 1 - nightDim(ms[k]))); } i += n; }
  if (!P) placeLanterns().forEach(([x, y], i) => lantern(x, y, lanternLit(i))); // on the pass they stand behind the men (placeFx)
}
function rimBox(e, m) { // his rim's box on the screen, in device pixels (m: the screen's transform)
  const c = canvasFor('rim', EN), q0 = m.transformPoint({ x: e.x - 150, y: e.y - 240 }), q1 = m.transformPoint({ x: e.x + 150, y: e.y + 40 });
  const rx = clamp(Math.floor(Math.min(q0.x, q1.x)), 0, c.width), ry = clamp(Math.floor(Math.min(q0.y, q1.y)), 0, c.height);
  return [rx, ry, clamp(Math.ceil(Math.abs(q1.x - q0.x)), 0, c.width - rx), clamp(Math.ceil(Math.abs(q1.y - q0.y)), 0, c.height - ry)];
}
const RIMAT = new WeakMap(); // where each man's rim is in the layer this frame
function rimBatch(ms, i, paint = moonRim) { // makes the rims of ms[i] on, each in its own place in the layer (paint: his shape moved toward the light, less his shape), as many as fit: how many
  const c = canvasFor('rim', EN), x = c.getContext('2d'), m = cx.getTransform(), keep = cx; let px = 0, py = 0, row = 0, k = i;
  cx = x;
  for (; k < ms.length; k++) {
    const e = ms[k], r = rimBox(e, m); RIMAT.delete(e); if (r[2] < 1 || r[3] < 1) continue;
    if (px + r[2] > c.width) { px = 0; py += row; row = 0; }
    if (py + r[3] > c.height) { if (k > i) break; px = py = 0; }
    const sx = px - r[0], sy = py - r[1], sil = silOf(e, paint !== moonRim); RIMAT.set(e, [px, py, r]);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(px, py, r[2], r[3]);
    x.save(); x.beginPath(); x.rect(px, py, r[2], r[3]); x.clip(); x.setTransform(m.a, m.b, m.c, m.d, m.e + sx, m.f + sy);
    paint(e, sil); x.globalCompositeOperation = 'destination-out'; sil(0, 0, BLK); x.restore();
    px += r[2]; row = Math.max(row, r[3]);
  }
  cx = keep; GC = BLK; WORK.rims += k - i;
  return Math.max(1, k - i);
}
const moonRim = (e, sil) => { const ro = rimOff(e.x); sil(ro[0], ro[1], RIMC); };
function rimLay(e, a = 1 - nightDim(e)) { // his rim, from the layer, at his lit share
  const q = RIMAT.get(e); if (!q) return; const [px, py, r] = q;
  cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = a; cx.drawImage(canvasFor('rim', EN), px, py, r[2], r[3], r[0], r[1], r[2], r[3]); cx.restore();
}
const demonCut = (b, tint) => { if (tint === BLK || tint === '#000000') demonOn(b, demonOf(b)); }; // v0.46: where a rim is cut to his shape, to his mask's too, so no line crosses it
function silOf(b, kn = false) { // his shape, as sil(dx, dy, tint): moved by (dx, dy) and filled with tint (kn: a painted thrower's kunai in his fist too)
  if (painted(b)) {
    const P = NP[npose(b)], pv = npiv(b, P), k = kn && nKunai(b), ks = (T.paint.kunai * b.sc / K) / (KUNAI.tip[0] - KUNAI.grip[0]);
    return (dx, dy, tint) => { blit(P.file, pv[0] + dx, pv[1] + dy, P.cx, P.cy, nsc(b), b.f, 1, tint); demonCut(b, tint); if (k) { cx.save(); cx.translate(k.g[0] + dx, k.g[1] + dy); cx.rotate(k.a); blit(KUNAI.file, 0, 0, KUNAI.grip[0], KUNAI.grip[1], ks, 1, 1, tint); cx.restore(); } };
  }
  if (figP(b)) { const P = fpz(b), Wp = fWeapon(b), bob = wBob(b); return (dx, dy, tint) => { cx.save(); cx.translate(dx, dy - bob); if (Wp) pieceAt(Wp, tint); blit(P.file, b.x, b.y + fdy(b), P.ox, P.by, fsc(b), b.f, 1, tint); demonCut(b, tint); cx.restore(); }; } // v0.8 joined: a painted man's rim
  const P = pose(b); return (dx, dy, tint) => { cx.save(); cx.translate(b.x + dx, b.y + dy); cx.scale(b.f * b.sc, b.sc); GC = tint; fighterShapes(b, P); cx.restore(); };
}
const swingGlint = (e) => !e.dead && !S.pk && ((e.state === 'tell' && e.wt > 0 && e.st >= e.wt * leadOf(e)) || (e.state === 'strike' && !e.done));
function nightLights(b, a) { // what else the dark leaves of him (his rim is laid just before, drawShadow): his eyes, his steel's glint, a blow's ring, at a
  const st = b.state, tp = st === 'tell' ? clamp(b.st / b.wt, 0, 1) : (st === 'strike' || st === 'cr' ? 1 : 0), fl = 0.6 + 0.4 * Math.sin(now * 50);
  cx.save(); cx.globalAlpha = a;
  if (painted(b)) {
    const P = NP[npose(b)];
    const e = nW(b, P, P.eye), hot = tp > 0.3, kn = nKunai(b), dl = demonOf(b);
    if (dl > 0) { demonLit(b, dl, a); demonHand(b, kn && kn.g, dl); demonEyes(b, dl, tp, hot); } else {
      if (hot) glow(e[0], e[1], 9, 0.5 * tp);
      cx.fillStyle = '#ff3a3a'; cx.fillRect(b.f > 0 ? e[0] - 4.2 : e[0], e[1] - 0.8, 4.2, 1.7); cx.fillRect(b.f > 0 ? e[0] - 8 : e[0] + 5.6, e[1] - 0.6, 2.4, 1.3);
    }
    if (kn) {
      const q = mix([kn.s[0], kn.s[1]], [kn.s[2], kn.s[3]], 0.5 + 0.4 * Math.sin(now * 2.3 + b.id)); line([[kn.s[0], kn.s[1]], [kn.s[2], kn.s[3]]], 1, 'rgba(255,240,230,0.55)'); cx.fillStyle = '#fff'; star(q[0], q[1], 2.2);
      if (b.kit === 'throw' && tp > 0) { cx.globalAlpha = a * (0.5 + 0.5 * fl); star(kn.s[2], kn.s[3], 3 + 6 * tp); cx.globalAlpha = a; }
      if (swingGlint(b)) { const g = mix([kn.s[0], kn.s[1]], [kn.s[2], kn.s[3]], 0.6); glow(g[0], g[1], 17, 0.8 * fl); cx.fillStyle = '#fff'; star(g[0], g[1], 8 * fl + 2); }
    }
  } else if (figP(b)) { // v0.8 joined: a painted man's lit slit and the glint running down his steel
    const P = fpz(b), Wp = fWeapon(b), e = fW(b, P, P.eye);
    const dl = demonOf(b);
    if (dl > 0) { demonLit(b, dl, a); demonHand(b, Wp && Wp.g, dl); demonEyes(b, dl, tp, tp > 0.3); } else {
      if (tp > 0.3) glow(e[0], e[1], 9, 0.5 * tp);
      cx.fillStyle = '#ff3a3a'; const big = tp > 0.3 ? 1.3 : 1; cx.fillRect(b.f > 0 ? e[0] - 4.6 * big : e[0], e[1] - 0.9, 4.6 * big, 1.8);
    }
    if (Wp) {
      const sp = steelPts(Wp), t0 = sp[0], t1 = sp[sp.length - 1], q = mix(t0, t1, 0.55 + 0.4 * Math.sin(now * 2.3 + b.id));
      line(sp, 1.2, 'rgba(255,240,230,0.55)'); cx.fillStyle = '#fff'; star(q[0], q[1], 2.4);
      if (swingGlint(b)) { const g = sp[Math.round((sp.length - 1) * 0.6)]; glow(g[0], g[1], 17, 0.8 * fl); cx.fillStyle = '#fff'; star(g[0], g[1], 8 * fl + 2); }
    }
  } else {
    const P = pose(b);
    cx.save(); cx.translate(b.x, b.y); cx.scale(b.f * b.sc, b.sc);
    cx.save(); cx.translate(P.hip[0], P.hip[1]); cx.rotate(P.lean); cx.fillStyle = '#ff3a3a'; const big = tp > 0.3 || P.eyes; cx.fillRect(3.4, -33.5, big ? 6 : 4.4, big ? 2.3 : 1.7); cx.restore();
    if (P.sword) { const s = P.sword, q = mix(s[0], s[1], 0.55 + 0.4 * Math.sin(now * 2.3 + b.id)); line([mix(s[0], s[1], 0.22), s[1]], 1 / b.sc * 1.2, 'rgba(255,240,230,0.55)'); cx.fillStyle = '#fff'; star(q[0], q[1], 2.4 / b.sc * K); }
    if (swingGlint(b)) { const q = P.sword ? P.sword[1] : P.kn ? P.kn.p : null; if (q) { glow(q[0], q[1], 17, 0.8 * fl); cx.fillStyle = '#fff'; star(q[0], q[1], 8 * fl + 2); } }
    cx.restore();
  }
  if (st === 'tell') { cx.strokeStyle = `rgba(255,226,210,${0.3 + 0.5 * tp})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(b.x, midY(b), (34 * (1 - tp) + 14) * b.sc / K * 1.1, 0, Math.PI * 2); cx.stroke(); }
  cx.restore();
}

// ---------- v0.7, the first lesson (prd-v0.7.md). Six short steps on night 1's rooftop, before night 1: the real fight, with real ninjas
// spawned and held here (a held fighter is not updated: he waits in his pose, time all but stopped for him), and every stroke judged by
// strokeTest exactly as in a night. This controller only watches what the fight did (the run's counts of kills, disarms, parries, clanks, and
// blows that landed) and says the next line. S.lesson set: hurt, award, gainFocus, the clock and the HUD look at it, so nothing costs a
// heart, scores, burns the incense or writes to the export.
const LW = { // the lesson's words: one line on screen at a time, at most about eight words
  body: 'DRAW THROUGH HIM.',
  steel: 'HIS BLADE STOPS YOURS.', open: 'STEEL BLOCKS. YOU ARE OPEN.', round: 'GO ROUND IT.', hitIt: 'NOW STRIKE HIS BLADE.',
  hand: 'STRIKE HIS HAND, AND HE RUNS.', only: 'ONLY THE HAND.', dis: 'DISARMED. NO BLOOD.',
  air: 'CUT HIS KUNAI FROM THE AIR.', notMan: 'THE KUNAI, NOT THE MAN.', full: 'AGAIN, IN TIME.', late: 'CUT IT AS IT COMES.', on: 'IT WILL COME. ON WE GO.',
  mercy: 'MERCY OR REVENGE, THAT IS YOUR CHOICE.', weight: 'YOU BEAR THE WEIGHT OF ITS CONSEQUENCES.',
  star: 'SIX MARKS FILL THE STAR. NOW TAP IT.', spare: 'A HAND, AND HE IS SPARED.', hands: 'TRY FOR THE HANDS.', // v0.12: marks, with the brush
  night: 'NOW THE NIGHT.', shu: 'THE SHURIKEN, TOP LEFT.', // v0.37.2: lesson 5's line once a player has not found it
};
// the letters the call-outs never needed
[['B', 0.8, 'M0,1 L0,0 L.55,0 L.75,.15 L.75,.35 L.55,.5 L0,.5 M.55,.5 L.8,.65 L.8,.85 L.6,1 L0,1'], ['G', 0.8, 'M.8,.2 L.62,0 L.2,0 L0,.2 L0,.8 L.2,1 L.62,1 L.8,.8 L.8,.55 L.45,.55'],
  ['O', 0.8, 'M.2,0 L.6,0 L.8,.2 L.8,.8 L.6,1 L.2,1 L0,.8 L0,.2 Z'], ['U', 0.8, 'M0,0 L0,.8 L.2,1 L.6,1 L.8,.8 L.8,0'], ['W', 1.05, 'M0,0 L.26,1 L.525,.35 L.79,1 L1.05,0'],
  ['X', 0.8, 'M0,0 L.8,1 M.8,0 L0,1'], ['Q', 0.8, 'M.2,0 L.6,0 L.8,.2 L.8,.8 L.6,1 L.2,1 L0,.8 L0,.2 Z M.5,.7 L.85,1.12'], [',', 0.16, 'M.12,.84 L.02,1.12'], ["'", 0.12, 'M.08,0 L.03,.3'], // v0.12 B: the apostrophe, for a caption
  ['"', 0.34, 'M.1,0 L.05,.3 M.3,0 L.25,.3'], [':', 0.2, 'M.1,.3 L.1,.42 M.1,.86 L.1,.98'], ['?', 0.66, 'M0,.16 L.16,0 L.5,0 L.66,.16 L.66,.34 L.34,.54 L.34,.68 M.34,.9 L.34,1.01'], ['-', 0.42, 'M0,.55 L.42,.55'], [';', 0.2, 'M.1,.3 L.1,.42 M.12,.84 L.02,1.12'], ['Z', 0.76, 'M0,0 L.76,0 L0,1 L.76,1']].forEach((g) => defG(...g)); // v0.45: for the story's words
CAP.lesson = T.lesson.cap;
const lessonDone = () => !!EN.save.get('lessonDone', false);
const lessonSkip = (E) => ({ x: E.w - 82 - E.safe.right, y: E.safe.top + 6, w: 72, h: 44 }); // top right: the lesson shows no score there
const jLesson = (E) => ({ x: E.w - 102 - E.safe.right, y: E.safe.top + 6, w: 92, h: 44 }); // the journey's way back into it, top right
const jSmith = (E) => { const l = jLesson(E); return { x: l.x, y: l.y + l.h + 8, w: l.w, h: l.h }; }; // v0.29: the smith, just under it (beside it, it hid the palace at the road's end)
function lessonBegin() { return { lean: 0, i: -1, line: null, old: null, next: null, wait: null, cur: null, busy: false, slow: false, miss: 0, tries: 0, f: {}, e: null, hurts: 0, c: null, skipId: null }; }
const lessonCounts = () => ({ k: S.kills, d: S.disarms, p: S.parries + S.kunaiCut, x: S.exposures || 0, h: S.lesson.hurts });
function lessonHurt() { S.lesson.hurts++; S.redFlash = Math.max(S.redFlash, 0.3); S.shake = Math.max(S.shake, 7); snd.nope(); } // his blow lands, and does nothing
function lessonEnd() { EN.save.set('lessonDone', true); NT = NIGHTS[0]; EN.setScene('play', { story: true }); } // skipping counts as done
function lessonSay(L, str, now_) {
  if (L.line && L.line.str === str) { L.next = null; return; }
  if (L.line && !now_ && now - L.line.t < T.lesson.read) { L.next = str; return; } // a new line only once the last has been read
  L.old = L.line ? { str: L.line.str, t: now } : null; L.line = { str, t: now }; L.next = null;
}
const lessonAfter = (L, secs, fn) => { L.busy = true; L.wait = { at: now + secs, fn }; };
const lessonDim = (L, fn) => { L.cur = { t: now, fn, done: false }; }; // the roof dims, the step changes under it, and it clears
// a man for the lesson (a ninja, or lesson 2's swordsman): crouch (lesson 1: his kunai raised behind him, his body open), guard (2: the swordsman's blade up; 3: the ninja's kunai held out at you), throw (4: a
// few steps off, he winds up and throws at once; v0.10.1, in place of the leaper), walk (5: in from the edge)
function lessonMan(dx, how, kit = 'throw') {
  const s = Math.sign(dx) || 1, e = spawn({ kit, s, arr: 'walk', j: 0.5, seed: 31 + S.idc, d: 0 }, VL, VR);
  e.f = -s; if (kit === 'throw') e.speed = 0; e.gt = 99; if (how !== 'walk') e.x = RX + dx;
  if (how === 'crouch') { e.state = 'recover'; e.rec = 1e9; e.held = true; }
  else if (how === 'guard') { e.state = 'adv'; e.ph = T.lesson.ph; e.held = true; }
  else if (how === 'throw') lessonThrow(e);
  else if (how === 'walk') { e.speed = T.lesson.run; e.stop = Math.abs(dx); } // v0.11: a thrower, who walks to his mark (not his throwing range) and is caught winding up there
  return e;
}
const lessonAlive = (e) => e && !e.dead && !e.disarmed && S.fighters.includes(e);
// lesson 5's tap: only once every man still standing is on the roof and held
function lessonReady() { const L = S.lesson, m = S.fighters.filter((f) => !f.dead && !f.disarmed && !f.gone); return L.i === 4 && !L.busy && !L.cur && m.length > 0 && m.every((f) => f.held); }
function lessonClear() { S.fighters = []; S.halves = []; S.calls = []; S.shots = []; S.decals = []; S.parts = []; S.slashes = []; S.rn.exp = 0; }
function lessonThrow(e) { e.state = 'tell'; e.wt = atkOf(e).wind; e.st = e.wt * T.lesson.glint; e.done = false; e.thrown = 0; e.held = false; }
function lessonReset(L, how, dx = how === 'guard' ? (L.i === 1 ? T.lesson.sword : T.lesson.guard) : how === 'throw' ? T.lesson.throw : T.lesson.dx) { lessonDim(L, () => { lessonClear(); L.e = lessonMan(dx, how, L.i === 1 ? 'slash' : 'throw'); L.busy = false; L.f.held = false; }); }
function lessonStar(L) { // lesson 5: the shuriken full, three ninjas coming at once
  lessonClear(); S.focus = 1; S.readyAt = now; L.f.bt = false; L.d0 = S.disarms;
  const [a, b, c] = T.lesson.star; L.men = [lessonMan(a, 'walk'), lessonMan(-b, 'walk'), lessonMan(c, 'walk')]; L.men[2].x += 70;
}
function lessonGo(L, i, dim = true) {
  const set = () => {
    lessonClear(); L.i = i; L.busy = false; L.f = {}; L.miss = 0; L.tries = 0; L.slow = false; L.e = null; L.lean = 0;
    if (i === 0) { L.e = lessonMan(T.lesson.dx, 'crouch'); lessonSay(L, LW.body, true); }
    if (i === 1) { L.e = lessonMan(T.lesson.sword, 'guard', 'slash'); lessonSay(L, LW.steel, true); }
    if (i === 2) { L.e = lessonMan(T.lesson.guard, 'guard'); lessonSay(L, LW.hand, true); }
    if (i === 3) { L.e = lessonMan(T.lesson.throw, 'throw'); L.sub = 'held'; L.f.wrong = 0; lessonSay(L, LW.air, true); }
    if (i === 4) { lessonStar(L); lessonSay(L, LW.star, true); }
    if (i === 5) { lessonSay(L, LW.mercy, true); lessonAfter(L, 2.2, () => { lessonSay(L, LW.weight, true); lessonAfter(L, 2.6, () => { lessonSay(L, LW.night, true); lessonAfter(L, T.lesson.end, lessonEnd); }); }); }
  };
  if (dim) lessonDim(L, set); else set();
}
function lessonMiss(L) { // v0.10.1: the kunai got through at the easy speed; after three the lesson says so kindly and moves on
  L.miss++;
  if (L.miss >= T.lesson.misses) { lessonSay(L, LW.on, true); lessonAfter(L, 1.6, () => lessonGo(L, 4)); }
  else { lessonSay(L, LW.late); lessonAfter(L, 0.9, () => { S.shots = []; if (lessonAlive(L.e)) lessonThrow(L.e); else L.e = lessonMan(T.lesson.throw, 'throw'); L.busy = false; }); }
}
const lessonLean = (L, lv, secs, fn) => { L.lean = lv * T.lesson.lean; lessonAfter(L, secs, () => { L.lean = 0; fn(); }); }; // he leans a little, unspoken, as the act lands
function lessonStep() {
  const L = S.lesson; if (!L.c) L.c = lessonCounts();
  const c = lessonCounts(), o = L.c; L.c = c;
  const ev = { kill: c.k > o.k, dis: c.d > o.d, parry: c.p > o.p, clank: c.x > o.x, hurt: c.h > o.h }, e = L.e;
  for (const f of S.fighters) if (f.held && (f.dead || f.disarmed)) f.held = false;
  if (L.next && now - L.line.t >= T.lesson.read) lessonSay(L, L.next, true);
  if (L.cur && !L.cur.done && now - L.cur.t >= T.lesson.fade / 2) { L.cur.done = true; L.cur.fn(); }
  if (L.cur && now - L.cur.t >= T.lesson.fade) L.cur = null;
  if (L.wait && now >= L.wait.at) { const fn = L.wait.fn; L.wait = null; fn(); if (EN.scene !== play || S.lesson !== L) return true; }
  if (L.i < 0) { lessonGo(L, 0, false); return false; }
  if (L.busy || L.cur) return false;
  if (L.i === 0) { // 1. draw through him: only a kill passes
    if (ev.kill) { if (L.f.fire) lessonAfter(L, T.lesson.next, () => lessonGo(L, 1)); else { L.f.fire = true; lessonLean(L, inkNight() ? 0 : -1, T.lesson.next, () => lessonGo(L, 1)); } } // v0.12: a mark in ink leans him nowhere
    else if (ev.dis || ev.clank) lessonAfter(L, 0.9, () => lessonReset(L, 'crouch'));
  } else if (L.i === 1) { // 2. his blade stops yours: a clank, shown, then a cut that goes round it (or, if they went round it first, a clank asked for)
    if (ev.clank) {
      const again = L.f.clank; e.held = false; lessonSay(L, LW.open, true); L.f.clank = true; // he sees you open, and comes (his blow does nothing)
      lessonAfter(L, 1.5, () => { if (L.f.kill || (again && ++L.tries >= T.lesson.tries)) lessonGo(L, 2); else { lessonReset(L, 'guard'); lessonSay(L, LW.round); } }); // v0.37.2: a clank again and again counts as a try
    } else if (ev.kill || ev.dis) { // v0.37.2: once the blade has been seen to stop a stroke, a cut round it or a strike on his hand (which disarms him, as in a night) passes
      if (L.f.clank) lessonAfter(L, T.lesson.next, () => lessonGo(L, 2));
      else if (++L.tries >= T.lesson.tries) lessonAfter(L, T.lesson.next, () => lessonGo(L, 2)); // before it, each is a try, and a few move on: nothing holds a player here
      else { if (ev.kill) L.f.kill = true; lessonSay(L, LW.hitIt); lessonAfter(L, 0.9, () => lessonReset(L, 'guard')); }
    }
  } else if (L.i === 2) { // 3. strike his hand: only a disarm passes
    if (ev.dis) { lessonSay(L, LW.dis, true); lessonLean(L, 1, 1.8, () => lessonGo(L, 3)); }
    else if (ev.kill) { lessonSay(L, LW.only); lessonAfter(L, 0.9, () => lessonReset(L, 'guard')); }
  } else if (L.i === 3) { // 4. the parry (v0.10.1): he throws; the first kunai is held in the air, then he throws again, slower than a night
    if (lessonAlive(e) && e.thrown && e.state !== 'tell' && e.state !== 'strike') e.held = true; // he stays where he threw from
    const k = S.shots.find((q) => !q.dead);
    if (L.sub === 'held' && !L.f.held && k && Math.abs(k.x - RX) <= T.lesson.hold) { k.held = true; L.f.held = true; if (L.f.t0 == null) L.f.t0 = now; }
    const letGo = () => { for (const q of S.shots) q.held = false; L.sub = 'full'; L.slow = true; lessonSay(L, LW.full, true); if (!lessonAlive(L.e)) lessonAfter(L, 4, () => lessonReset(L, 'throw')); }; // v0.10.2: the lesson never holds a player: the kunai goes, and the miss rules take over
    if (L.sub === 'held' && L.f.t0 != null && now - L.f.t0 >= T.lesson.let) letGo();
    if (ev.parry) {
      if (L.sub === 'held') { L.sub = 'full'; L.slow = true; lessonSay(L, LW.full, true); lessonAfter(L, 1.2, () => { if (lessonAlive(L.e)) lessonThrow(L.e); L.busy = false; }); }
      else { L.slow = false; if (lessonAlive(L.e)) { L.e.held = false; goHome(L.e); } lessonLean(L, 0.5, T.lesson.next, () => lessonGo(L, 4)); } // v0.11.3: passed, he runs off like the others
    } else if (ev.kill || ev.dis) {
      if (L.sub === 'held') { if (++L.f.wrong >= T.lesson.wrong) letGo(); else { lessonSay(L, LW.notMan); lessonAfter(L, 0.9, () => lessonReset(L, 'throw')); } }
      else { S.shots = []; lessonMiss(L); }
    } else if (ev.hurt && L.sub === 'full') lessonMiss(L);
  } else if (L.i === 4) { // 5. bullet time: they stop mid-attack where they stand; the tap freezes them; any result passes, a bloodless try is offered once more
    if (lessonReady() && L.f.rt == null) L.f.rt = now; // v0.37.2: from when the tap is asked for, a few seconds or a few taps elsewhere and the shuriken is named and ringed larger
    if (!L.f.hint && !S.pk && !L.f.bt && L.f.rt != null && (now - L.f.rt >= T.lesson.hint[0] || (L.f.taps || 0) >= T.lesson.hint[1])) { L.f.hint = true; lessonSay(L, LW.shu, true); }
    for (const f of S.fighters) if (!f.held && f.stop && f.state === 'adv' && !f.disarmed && Math.abs(f.x - RX) <= f.stop) { f.state = 'tell'; f.wt = atkOf(f).wind; f.st = f.wt * T.lesson.stand; f.held = true; }
    if (S.pk && !L.f.bt) { L.f.bt = true; for (const f of S.fighters) f.held = true; lessonSay(L, LW.spare, true); }
    else if (!S.pk && L.f.bt) {
      if (S.disarms === L.d0 && !L.f.again) { L.f.again = true; lessonSay(L, LW.hands); lessonAfter(L, 1.6, () => lessonDim(L, () => { lessonStar(L); L.busy = false; })); }
      else lessonAfter(L, 1.8, () => lessonGo(L, 5));
    } else if (!S.pk && !S.fighters.some((f) => !f.dead && !f.disarmed)) lessonAfter(L, 0.9, () => lessonDim(L, () => { lessonStar(L); L.busy = false; })); // all cut by hand before the tap: again
  }
  // no step is left with nobody to act on: a step's man dead, disarmed or gone with nothing pending (one stroke that parried and cut him) comes back
  if (L.i >= 0 && L.i <= 3 && !L.busy && !L.cur && !lessonAlive(L.e)) {
    if (L.i === 3) lessonReset(L, 'throw'); else lessonReset(L, L.i === 0 ? 'crouch' : 'guard');
  }
  return false;
}
function lessonLine(str, y, age, al) { // one line in the call-outs' brushed capitals, laid down left to right, dark-edged so it reads on the moon
  const I = inkWord('lesson', str), u = clamp(age / T.lesson.brush, 0, 1); if (al <= 0 || u <= 0) return;
  cx.save(); cx.translate(RX, y); cx.globalAlpha = al; cx.beginPath(); cx.rect(-I.W / 2, -I.H / 2, I.W * u, I.H); cx.clip();
  cx.shadowColor = 'rgba(10,7,9,0.95)'; cx.shadowBlur = 6 * DS; for (let k = 0; k < 2; k++) cx.drawImage(I.c, -I.W / 2, -I.H / 2, I.W, I.H);
  cx.shadowBlur = 2 * DS; cx.drawImage(I.c, -I.W / 2, -I.H / 2, I.W, I.H); cx.restore();
}
// v0.37: lesson 5's ghost tap on the shuriken: a pale fingertip comes down on it, presses, and a ring opens from it, again every T.lesson.ghost[0] s
function lessonGhostTap(x, y) {
  const [per, down] = T.lesson.ghost, u = (now % per) / per, k = u * per / down, a0 = cx.globalAlpha;
  if (k <= 1) { const r = lerp(19, 13, easeOut(k)); cx.globalAlpha = a0 * 0.55 * Math.sin(Math.PI * Math.min(1, k * 1.4)); cx.fillStyle = PAPER; disc(x, y, r); cx.strokeStyle = 'rgba(10,7,9,0.7)'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.stroke(); }
  const q = (u * per - down * 0.7) / 0.5; if (q > 0 && q < 1) { cx.globalAlpha = a0 * (1 - q); cx.strokeStyle = PAPER; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, 14 + 26 * easeOut(q), 0, Math.PI * 2); cx.stroke(); }
  cx.globalAlpha = a0;
}
function lessonDraw(ctx, E, v) {
  const L = S.lesson, Y = T.lesson.y;
  ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); cx = ctx;
  if (L.i === 2 && lessonAlive(L.e) && !S.pk) { const h = handW(L.e); if (h) { const pu = 0.5 + 0.5 * Math.sin(now * 4), r = T.hand.r + 2 * pu; cx.strokeStyle = 'rgba(10,7,9,0.7)'; cx.lineWidth = 3.6; cx.beginPath(); cx.arc(h[0], h[1], r, 0, Math.PI * 2); cx.stroke(); cx.strokeStyle = `rgba(255,244,232,${0.7 + 0.3 * pu})`; cx.lineWidth = 1.6; cx.stroke(); } } // lesson 3's ring on his fist: the only one outside bullet time
  if (L.i === 3 && L.sub === 'held' && L.f.held && !L.cur && (L.f.wrong > 0 || now - L.f.t0 >= T.lesson.ring)) { const q = S.shots.find((z) => !z.dead && z.held); if (q) { const pu = 0.5 + 0.5 * Math.sin(now * 4), r = T.lesson.kr + 2 * pu; cx.strokeStyle = 'rgba(10,7,9,0.7)'; cx.lineWidth = 3.6; cx.beginPath(); cx.arc(q.x, q.y, r, 0, Math.PI * 2); cx.stroke(); cx.strokeStyle = `rgba(255,244,232,${0.7 + 0.3 * pu})`; cx.lineWidth = 1.6; cx.stroke(); } } // v0.10.2: lesson 3's ring on the held kunai
  if (L.cur) { const k = clamp((now - L.cur.t) / T.lesson.fade, 0, 1); cx.fillStyle = `rgba(6,2,8,${0.8 * (k < 0.5 ? k * 2 : 2 - 2 * k)})`; cx.fillRect(VL - 10, VT - 10, VR - VL + 20, VB - VT + 20); }
  if (L.i === 4) { const { l, t } = v.hud, sx = l + 28, sy = t + 66, on = !S.pk && S.focus >= 1 && lessonReady(), pu = 0.5 + 0.5 * Math.sin(now * 3.5); shuriken(sx, sy, 24 * (on ? 1 + 0.07 * pu : 1));
    if (on) { const hi = !!L.f.hint; cx.strokeStyle = `rgba(255,255,255,${hi ? 0.7 + 0.3 * pu : 0.35 + 0.4 * pu})`; cx.lineWidth = hi ? 3.2 : 2; cx.beginPath(); cx.arc(sx, sy, 24 * (hi ? 1.9 + 0.3 * pu : 1.35 + 0.25 * pu), 0, Math.PI * 2); cx.stroke(); if (hi) { cx.strokeStyle = `rgba(255,244,232,${0.35 + 0.3 * pu})`; cx.lineWidth = 1.6; cx.beginPath(); cx.arc(sx, sy, 24 * (1.45 + 0.2 * pu), 0, Math.PI * 2); cx.stroke(); } lessonGhostTap(sx, sy); } }
  if (L.old) { const a = 1 - (now - L.old.t) / 0.25; if (a > 0) lessonLine(L.old.str, Y, 9, a); else L.old = null; }
  if (L.line && !L.old) lessonLine(L.line.str, Y, now - L.line.t - 0.05, 1);
  for (let k = 0; k < 5; k++) { cx.fillStyle = 'rgba(10,7,9,0.8)'; disc(RX + (k - 2) * 13, Y + 20, 4); cx.fillStyle = k <= L.i ? PAPER : 'rgba(251,238,221,0.3)'; disc(RX + (k - 2) * 13, Y + 20, 2.6); } // how far along
  ctx.restore();
  const r = lessonSkip(E); E.roundRect(r.x, r.y, r.w, r.h, 10, 'rgba(10,7,9,0.55)', 'rgba(251,238,221,0.35)'); E.text('skip', r.x + r.w / 2, r.y + r.h / 2, { size: 15, weight: '700', color: PAPER });
}
// =====================================================================================================================================
// v0.27 (prd-v0.27.md): the levels are the powers. The first time on a night the number reaches BLOOD, LIGHT, FIRE or VOID, that level's
// power is his until dawn, whatever the number does after; no seal is needed and nothing in the save is read. BLOOD: every heart he has lost
// comes back at once, dark red sparks flying from where the act was to the hearts. LIGHT: a pale gold circle on the weapon hand of every man
// who can be sent home, and the circle is the hand (T.power.circle.r). FIRE: he can no longer send a man home: a stroke on a hand or a pole
// fells the man (fell), a parry moves nothing. VOID: he can no longer cut: a stroke through a body, a graze or a mark sends the man home.
// The dawn's first-time line (POWER_LINE) still marks the first dawn that ever earns each seal (powerHeld reads the seals for it alone).
// =====================================================================================================================================
const POWER_OF = { blood: ['fire', 2], fire: ['fire', 3], light: ['void', 2], void: ['void', 3] }; // each power's way, and its level's depth there
const POWER_LINE = { blood: 'THE BLADE DRINKS.', light: 'THE LIGHT GOES BEFORE YOU.', fire: 'IT IS NEVER FULL.', void: 'NOTHING STANDS AGAINST NOTHING.' }; // the dawn's four lines
Object.assign(CAP, { gift: T.power.line.cap });
const powerHeld = (pw, but = null) => { const [way, d] = POWER_OF[pw]; return NIGHTS.some((N) => { const s = N.id !== but && nightSave(N.id).seals[way]; return !!s && Math.abs(SEAL_LV[s]) >= d; }); }; // a seal that deep earned before (the dawn's line, the card's glint)
const powersNew = () => ({ at: {}, fly: [], fill: [-9, -9, -9], given: 0 });
const powerOn = (pw) => !!(S && S.pw && S.pw.at[pw] != null); // reached this night: his until dawn
const powerWait = () => !!(S.pk || S.lesson || S.over || (S.line && S.line.held)); // a spark in flight waits out bullet time, a line
function powerCheck(x, y) { // after the number moves: a level reached for the first time tonight gives its power now
  const P = S.pw; if (!P || S.lesson) return;
  const L = levelOf(S.bal);
  for (const k of Object.keys(POWER_OF)) { const [way, d] = POWER_OF[k]; if (P.at[k] == null && (way === 'fire' ? L <= -d : L >= d)) { P.at[k] = now; powerArrive(k, x, y); } }
  p2Path(); // v0.38: a side's first level gives its path, kept to dawn
}
function powerArrive(k, x, y) { // the moment a power comes: shown, never told
  const P = S.pw;
  if (k === 'blood') { // every heart lost comes back at once; the count is his now, the heart he eats is its picture (v0.38, eat*)
    const lost = S.lives > 0 ? T.run.hearts - S.lives : 0;
    for (let i = 0; i < lost; i++) P.fly.push({ slot: S.lives + i });
    S.lives += lost; P.given += lost; P.eat = { x, y, t: 0, fed: false };
    S.redFlash = Math.max(S.redFlash, 0.3); buzz(40);
  } else if (k === 'fire') { S.redFlash = Math.max(S.redFlash, 0.6); S.shake = Math.max(S.shake, 9); snd.blood(1); buzz(60); }
  else { S.flash = Math.max(S.flash, k === 'void' ? 0.6 : 0.3); snd.wave(); buzz(40); } // light: the circles grow onto the hands (circlesDraw)
}
// LIGHT's circle: on a man who can be sent home now (armed, his hand showing, not in the air), until FIRE takes the sending home away
const circled = (e) => powerOn('light') && !powerOn('fire') && e.state !== 'leap' && e.state !== 'knock' && !!handW(e);
const bigHand = (e) => T.hand.bigOn.includes(e.kit); // v0.32: the armoured samurai and the heavy
const handR = (e) => (circled(e) ? T.power.circle.r : T.hand.r) + (bigHand(e) ? T.hand.big - T.hand.r : 0); // the hand's target: the circle, where there is one (v0.32: four more on the two)
const btPlated = (e) => { const on = figArmed(e) || (!!e.pl && !e.cracked && !figP(e)); return { head: on && !!(e.pl.helm || e.pl.mask), chest: on && !!e.pl.chest }; }; // v0.32: a whole helm or mask is no head to mark
function powerStep() {
  const P = S.pw; if (!P || powerWait()) return;
  P.fly = P.fly.filter((f) => !f.landed && f.slot < S.lives); // v0.38: a heart counted fills its place as he eats (eatFeed), unless a blow emptied it before
}
function circlesDraw() { // a pale gold circle round each hand, a broken rim turning slowly; it grows in from wide where it first shows
  if (!powerOn('light') || powerOn('fire')) return;
  const C = T.power.circle;
  cx.save(); cx.lineCap = 'round';
  for (const e of S.fighters) {
    if (e.dead || !circled(e)) continue;
    const h = handW(e); if (e.circAt == null) e.circAt = now;
    const u = ease(clamp((now - e.circAt) / C.grow, 0, 1)), r = handR(e) * (1 + 1.4 * (1 - u)), al = C.a * u, sp = now * C.spin + e.id;
    const g = cx.createRadialGradient(h[0], h[1], 0, h[0], h[1], r);
    g.addColorStop(0, `rgba(255,236,170,${0.22 * al})`); g.addColorStop(0.7, `rgba(255,226,150,${0.1 * al})`); g.addColorStop(1, 'rgba(255,226,150,0)');
    cx.fillStyle = g; cx.beginPath(); cx.arc(h[0], h[1], r, 0, Math.PI * 2); cx.fill();
    for (const [w, col] of [[3.6, `rgba(10,7,9,${0.55 * al})`], [1.7, `rgba(255,232,160,${al})`]]) { // dark under the gold, so it reads on the moon
      cx.strokeStyle = col; cx.lineWidth = w; cx.beginPath();
      for (let i = 0; i < 3; i++) { const a0 = sp + i * Math.PI * 2 / 3; cx.moveTo(h[0] + Math.cos(a0) * r, h[1] + Math.sin(a0) * r); cx.arc(h[0], h[1], r, a0, a0 + Math.PI * 2 / 3 - 0.45); }
      cx.stroke();
    }
    if (u < 1) { cx.strokeStyle = `rgba(255,250,228,${0.8 * (1 - u)})`; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(h[0], h[1], r, 0, Math.PI * 2); cx.stroke(); } // the moment it lands, whole
  }
  cx.restore();
}
// =====================================================================================================================================
// v0.38 (prd-v0.38.md): BLOOD's hearts come from a heart he eats; and a second button beside the shuriken. The first time on a night the
// number reaches WIND (or SWORD), that side's path is his until dawn with its filling, whatever the number does after; once both are his, the
// button shows the side the number is on, each filling waiting while the other shows. It fills only from its own side's acts (T.power2.fill)
// and only a tap on it (or E) spends it. Mercy, stasis: every man on screen stops where he is, a kunai in the air hangs, the next wave is
// called at once; its clock waits while bullet time is open; at its end, the breath after bullet time (bt.grace). Blood, corrosion: every
// plate and helm on every man on screen, and on every man who arrives while it lasts, runs off him for good; his blade does not.
// =====================================================================================================================================
const EAT = { file: 'ronin-eat', fx: 509, by: 981, mouth: [518, 102], fist: [545, 100], low: [397, 525] }; // Art Pack 58: his feet as ready's; his fist at his mouth, the lips; the hanging fist that holds his sword
const eatOn = () => !!(S && S.pw && S.pw.eat && !powerWait());
function eatStep(dt) { // real time: the world at a crawl while he eats; the hearts fill at feed; nothing hurts him meanwhile (graceOn)
  const P = S.pw, H_ = P.eat, A = T.power.eat; if (!H_ || powerWait()) return S.ts;
  H_.t += dt;
  if (!H_.fed && H_.t >= A.feed) eatFeed(P);
  if (H_.t >= A.secs) { P.eat = null; return S.ts; }
  return Math.min(S.ts, A.crawl);
}
function eatFeed(P) { // the heart goes in: each heart counted fills its place (none lost: the three swell), with a low beat and a red edge
  P.eat.fed = true;
  const fl = P.fly.filter((f) => !f.landed && f.slot < S.lives);
  if (fl.length) for (const f of fl) { f.landed = true; P.fill[f.slot] = now; }
  else P.fill = P.fill.map(() => now);
  snd.beat(); buzz(30); S.redFlash = Math.max(S.redFlash, 0.45);
}
function eatGeo(R) { const f = R.face, ax = RX + R.x + S.rstep, ay = GY + T.paint.sink, sc = T.paint.ronin; return { f, ax, ay, W: (q) => [ax + f * (q[0] - EAT.fx) * sc, ay - (EAT.by - q[1]) * sc] }; }
function eatPose(R) { // his painted pose while he eats (true); false leaves his standing pose (the painting missing, or no heart being eaten)
  if (!eatOn() || !ART.eat.ok) return false;
  const G = eatGeo(R), sc = T.paint.ronin, rb = looksNow().rb, a0 = cx.globalAlpha;
  if (rb > 0) { cx.globalAlpha = a0 * Math.min(1, rb); for (let i = 0; i < 8; i++) blit(EAT.file, G.ax + Math.cos(i * Math.PI / 4) * 1.6, G.ay + Math.sin(i * Math.PI / 4) * 1.6, EAT.fx, EAT.by, sc, G.f, 1, '#a3101e'); cx.globalAlpha = a0; } // BLOOD's red rim
  blit(EAT.file, G.ax, G.ay, EAT.fx, EAT.by, sc, G.f);
  return true;
}
function eatSword(R) { // the painting holds no sword: his own, lowered in the hanging fist
  if (!ART.kat.ok) return;
  const G = eatGeo(R); katPainted({ H: G.W(EAT.low), al: G.f > 0 ? rad(62) : Math.PI - rad(62), es: 1, bl: T.paint.blade, P: { one: 1 } }, 0, false, wornDef());
}
function eatHeart(R) { // the heart: up off the fallen man, to his fist at his mouth (without the painting, to his head), two beats, then its glow goes in
  if (!eatOn()) return;
  const H_ = S.pw.eat, A = T.power.eat, t = H_.t, G = eatGeo(R), up = [H_.x, H_.y - 24];
  const to = ART.eat.ok ? G.W(EAT.fist) : R.g && R.g.P.eye ? R.g.W(R.g.P.eye) : [RX, GY - 125], mo = ART.eat.ok ? G.W(EAT.mouth) : to;
  let p, s = 1, a = 1;
  if (t < A.lift) { const u = easeOut(t / A.lift); p = [H_.x, lerp(H_.y, up[1], u)]; s = 0.5 + 0.5 * u; }
  else if (t < A.fly) { const u = ease((t - A.lift) / (A.fly - A.lift)), m = [(up[0] + to[0]) / 2, Math.min(up[1], to[1]) - 40]; p = [(1 - u) * (1 - u) * up[0] + 2 * u * (1 - u) * m[0] + u * u * to[0], (1 - u) * (1 - u) * up[1] + 2 * u * (1 - u) * m[1] + u * u * to[1]]; }
  else if (t < A.feed) p = to;
  else { const u = clamp((t - A.feed) / (A.secs - A.feed), 0, 1); p = [lerp(to[0], mo[0], u), lerp(to[1], mo[1], u)]; s = 1 - 0.7 * u; a = 1 - u; }
  s *= 1 + 0.4 * A.beats.reduce((m, at) => m + Math.exp(-(((t - at) / 0.05) ** 2)), 0); // it beats twice
  const r = A.r * s, g = cx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 3.2);
  g.addColorStop(0, `rgba(255,120,110,${0.85 * a})`); g.addColorStop(0.35, `rgba(200,16,30,${0.5 * a})`); g.addColorStop(1, 'rgba(120,0,12,0)');
  cx.save(); cx.globalAlpha = 1; cx.fillStyle = g; cx.fillRect(p[0] - r * 3.2, p[1] - r * 3.2, r * 6.4, r * 6.4);
  cx.globalAlpha = a; cx.fillStyle = '#8a0614'; heartPath(p[0], p[1], r); cx.fill();
  cx.fillStyle = '#ffc2b4'; disc(p[0] - r * 0.25, p[1] - r * 0.2, r * 0.28); // its bright core
  cx.restore();
}
const p2New = () => ({ mercy: null, blood: null, show: null, stz: 0, cor: 0, rings: [], n: { stz: 0, stzMen: 0, cor: 0, corMen: 0 } });
const p2Result = () => { const n = S.p2 && S.p2.n; return n ? { stasis: n.stz, stasisMen: n.stzMen, corrode: n.cor, corrodeMen: n.corMen } : null; }; // the export: each power's uses tonight and the men in them
let p2Taught = false; // its TAP shows until it is first used on this page (the save is not changed)
const p2Shown = () => !!(S && S.p2 && S.p2.show && !S.lesson && !S.duel);
const p2Full = () => p2Shown() && S.p2[S.p2.show].f >= 1;
const stzHeld = (b) => !!b.stz && !b.disarmed && !!S.p2 && S.p2.stz > 0; // a man, or a kunai, the stasis holds
function p2Rect(E, v) { const b = shuRect(E, v); return { x: b.x + b.w + T.power2.gap, y: b.y, w: b.w, h: b.h }; } // screen px: the shuriken's square, beside it
function p2Side() { // which icon shows: the one path; with both, the side the number is on (at 0, the last one shown)
  const Q = S.p2;
  if (Q.mercy && Q.blood) { if (S.bal > 0) Q.show = 'mercy'; else if (S.bal < 0) Q.show = 'blood'; }
  else Q.show = Q.mercy ? 'mercy' : Q.blood ? 'blood' : null;
}
function p2Path() { // after the number moves: a side's first level reached tonight makes that side's path his
  const Q = S.p2; if (!Q || S.lesson || S.duel) return;
  const L = levelOf(S.bal);
  if (L >= 1 && !Q.mercy) Q.mercy = { f: 0, at: now };
  if (L <= -1 && !Q.blood) Q.blood = { f: 0, at: now };
  p2Side();
}
function p2Fill(kind) { // only its own side's acts fill it, once that side's path is his; nothing drains it but its use
  const Q = S.p2, side = kind === 'disarm' ? 'mercy' : kind === 'behead' || kind === 'butcher' ? 'blood' : null, P = Q && side && Q[side];
  if (!P || S.lesson || P.f >= 1) return;
  P.f = Math.min(1, P.f + T.power2.fill[kind]);
  if (P.f > 0.999) { P.f = 1; P.fullAt = now; if (Q.show === side) { snd.ready(); buzz(20); } }
}
function p2Use() { // full, a tap on it (or E) spends it; while he eats a heart the tap is kept and spends it the moment the eating ends
  if (!p2Full() || (S.pk && S.pk.ph !== 'in' && S.pk.ph !== 'draw') || S.over || S.pause || (S.line && S.line.held)) return false; // v0.41: in bullet time too, while it is open for strokes
  if (eatOn()) { S.p2.want = true; return false; }
  const Q = S.p2, k = Q.show; Q[k].f = 0; p2Taught = true;
  if (k === 'mercy') stasisOn(); else corrodeOn();
  Q.rings.push({ k, t: now }); if (!S.pk) S.hs = Math.max(S.hs, T.power2.hs); buzz(40); // v0.41: no hit-stop in bullet time: its clock is untouched
  return true;
}
function stasisOn() {
  const Q = S.p2, men = S.fighters.filter((e) => !e.dead && !e.gone && !e.disarmed && e.x > VL && e.x < VR && e.state !== 'door'); // v0.42: a man still in his doorway is not on the stage
  for (const e of men) e.stz = true;
  for (const k of S.shots) if (!k.dead) k.stz = true;
  Q.stz = T.power2.stasis.secs; Q.n.stz++; Q.n.stzMen += men.length;
  if (S.clock > 0 && S.wi < S.waves.length) S.wtimer = 0; // the next wave is called at once
  S.flash = Math.max(S.flash, 0.3); snd.stasis();
}
function stasisOff() { // each man goes on from where he was; nobody's blow lands for the breath after
  S.p2.stz = 0;
  for (const e of S.fighters) { e.stz = false; e.stzL = null; }
  for (const k of S.shots) k.stz = false;
  S.graceTo = Math.max(S.graceTo || 0, now + T.bt.grace);
}
function corrodeOn() { const Q = S.p2; Q.cor = T.power2.corrode.secs; Q.n.cor++; S.redFlash = Math.max(S.redFlash, 0.35); snd.corrode(); corrodeAll(); }
function corrodeAll() { for (const e of S.fighters) if (!e.dead && !e.gone && e.corr == null && e.pl && Object.keys(e.pl).length && e.state !== 'door') corrode(e); } // v0.42: a man in his doorway as he steps out
function corrode(e) { // his armour runs off him for good: no plate stops a stroke or is a plate in bullet time; his blade is untouched
  e.corr = now; e.corrIds = Object.keys(e.pl); S.p2.n.corMen++;
  for (const id of e.corrIds) {
    const c = plateAt(e, id); delete e.pl[id]; if (!c) continue;
    const m = mix([c.s[0], c.s[1]], [c.s[2], c.s[3]], 0.5);
    for (let i = 0; i < 2; i++) S.parts.push({ k: 'spark', x: m[0] + (Math.random() - 0.5) * c.r * 2, y: m[1] + c.r * 0.6, vx: (Math.random() - 0.5) * 30, vy: 10 + Math.random() * 40, life: 0, max: 0.5 + Math.random() * 0.5, col: Math.random() < 0.5 ? '#7a0a14' : '#c0182a', r: 1.8, g: 500 });
  }
  e.cracked = true;
  if (figP(e)) { const P = fpz(e), A = ART.im[P.file]; if (A) for (const col of CORR) corrCanvas(A, P, e.corrIds, col, fsc(e) * DS); } // made now, in the moment's hit-stop
}
function plateAt(e, id) { // where a plate sits on him now (stage units), or null in a pose that has none
  if (figP(e)) { const P = fpz(e), c = P.pl && P.pl[id]; if (!c) return null; const a = fW(e, P, [c[0], c[1]]), b = fW(e, P, [c[2], c[3]]); return { s: [a[0], a[1], b[0], b[1]], r: c[4] * fsc(e) }; }
  const c = PLATES[e.kit] && PLATES[e.kit][id]; if (!c || painted(e)) return null;
  const P = pose(e), a = hipW(e, P, [c[0], c[1]]), b = hipW(e, P, [c[2], c[3]]); return { s: [a[0], a[1], b[0], b[1]], r: c[4] * e.sc };
}
function p2Step(dt) { // real time: the stasis's clock waits while bullet time is open and while he eats; arrivals melt while corrosion lasts
  const Q = S.p2; if (!Q || S.lesson || S.duel) return;
  p2Side();
  if (Q.want && (S.over || !eatOn())) { Q.want = false; if (!S.over) p2Use(); } // the tap kept while he ate
  if (Q.stz > 0 && !S.pk && !eatOn()) { Q.stz -= dt; if (Q.stz <= 0) stasisOff(); }
  if (Q.cor > 0) { corrodeAll(); if (!S.pk) Q.cor = Math.max(0, Q.cor - dt); } // v0.41: its clock waits while bullet time is open, as the stasis's does
  Q.rings = Q.rings.filter((r) => now - r.t < T.power2.ring[0]);
}
function p2Front() { // after the men: the armour running off them, a pale stillness on each hanging kunai, the ring going out from him
  const Q = S.p2; if (!Q) return;
  if (Q.stz > 0) for (const e of S.fighters) { // each stopped man: a pale rim round him and a pale frost over him, so he reads as still against the moon too
    if (!stzHeld(e) || e.dead || e.state === 'climb' || hid(e)) continue;
    const L = heldLayer(e); if (!L.w) continue; cx.globalAlpha = 0.85 + 0.15 * Math.sin(now * 3 + e.id); cx.drawImage(L.c, L.x0, L.y0, L.w, L.h); cx.globalAlpha = 1;
  }
  for (const e of S.fighters) {
    if (e.corr == null || e.dead || e.gone) continue;
    const u = clamp((now - e.corr) / T.power2.corrode.melt, 0, 1), cs = e.corrIds.map((id) => plateAt(e, id)).filter(Boolean);
    if (cs.length) corrDraw(e, cs, u);
  }
  if (Q.stz > 0) for (const k of S.shots) if (stzHeld(k) && !k.dead) { cx.strokeStyle = 'rgba(220,238,255,0.8)'; cx.lineWidth = 1.4; cx.beginPath(); cx.arc(k.x, k.y, 11 + Math.sin(now * 3) * 1.5, 0, Math.PI * 2); cx.stroke(); }
  for (const r of Q.rings) {
    const u = clamp((now - r.t) / T.power2.ring[0], 0, 1);
    cx.save(); cx.globalAlpha = 1 - u; cx.strokeStyle = r.k === 'mercy' ? '#e6f2ff' : '#a80f1d'; cx.lineWidth = 2 + 7 * (1 - u);
    cx.beginPath(); cx.arc(RX + S.rn.x, GY - 60, 24 + T.power2.ring[1] * easeOut(u), 0, Math.PI * 2); cx.stroke(); cx.restore();
  }
}
function heldLayer(e) { // drawn once into his own small canvas (he does not move while it holds him), at most 1.5 px a unit: the rim, his shape cut out of it, the frost
  const k = Math.min(DS, 1.5), key = k.toFixed(3) + e.state + (demonOf(e) > 0 ? '|' + Math.ceil(demonOf(e)) : ''); if (e.stzL && e.stzL.key === key) return e.stzL;
  const x0 = e.x - 150, y0 = e.y - 320, w = 300, h = 340, c = document.createElement('canvas'), keep = cx, sil = silOf(e, true), o = 2.2;
  c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); cx = c.getContext('2d'); cx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  for (const [dx, dy] of [[o, 0], [-o, 0], [0, o], [0, -o]]) sil(dx, dy, '#d4ecff');
  cx.globalCompositeOperation = 'destination-out'; sil(0, 0, '#000000');
  cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 0.3; sil(0, 0, '#9fc8ee');
  const D = cx.getImageData(0, 0, c.width, c.height).data; let a = c.width, b = c.height, r = -1, t = -1; cx = keep; GC = BLK; // cropped to what was drawn, so each frame draws little
  for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) if (D[(j * c.width + i) * 4 + 3] > 8) { if (i < a) a = i; if (i > r) r = i; if (j < b) b = j; if (j > t) t = j; }
  if (r < 0) return (e.stzL = { key, x0, y0, w: 0, h: 0, c });
  a = Math.max(0, a - 2); b = Math.max(0, b - 2); r = Math.min(c.width, r + 3); t = Math.min(c.height, t + 3);
  const q = document.createElement('canvas'); q.width = r - a; q.height = t - b; q.getContext('2d').drawImage(c, -a, -b);
  return (e.stzL = { key, x0: x0 + a / k, y0: y0 + b / k, w: q.width / k, h: q.height / k, c: q });
}
const CORR = ['#d8202e', '#8a101c']; // corrosion's two reds: running, and the dark wet it leaves
function corrCanvas(A, P, ids, col, d) { // his painting in col where these plates sat on it, at the size his painting is drawn: made once a pose, a colour and a size
  const key = 'corr' + ids.join() + col + '@' + d.toFixed(4); if (A[key]) return A[key];
  const src = pre(A, d, col), qs = ids.map((id) => P.pl[id]).filter(Boolean).map((q) => [(q[0] - A.x0) * d, (q[1] - A.y0) * d, (q[2] - A.x0) * d, (q[3] - A.y0) * d, (q[4] + 3) * d]);
  const bx = Math.max(0, Math.floor(Math.min(...qs.map((q) => Math.min(q[0], q[2]) - q[4])))), by = Math.max(0, Math.floor(Math.min(...qs.map((q) => Math.min(q[1], q[3]) - q[4])))); // only the plates' box, so it is cheap to draw
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = Math.max(1, Math.min(src.width, Math.ceil(Math.max(...qs.map((q) => Math.max(q[0], q[2]) + q[4])))) - bx); c.height = Math.max(1, Math.min(src.height, Math.ceil(Math.max(...qs.map((q) => Math.max(q[1], q[3]) + q[4])))) - by);
  x.lineCap = 'round'; x.strokeStyle = '#000';
  for (const q of qs) { x.lineWidth = 2 * q[4]; x.beginPath(); x.moveTo(q[0] - bx, q[1] - by); x.lineTo(q[2] - bx + 0.01, q[3] - by); x.stroke(); } // the capsules (the nudge: a line of no length draws nothing)
  x.globalCompositeOperation = 'source-in'; x.drawImage(src, -bx, -by); // his tinted painting, kept only inside them
  return (A[key] = { c, bx, by });
}
function corrDraw(e, cs, u) { // where his plates were, his own painting runs wet red as they melt, drips running off below each, then stays a dark wet
  if (figP(e)) { // his painting, tinted where the plates were (corrCanvas), placed as his painting is: bright red running dark
    const P = fpz(e), A = ART.im[P.file], d = fsc(e) * DS, put = (c, dy, a) => { cx.save(); cx.globalAlpha = a; cx.translate(e.x, e.y + fdy(e) + dy); cx.scale(e.f / DS, 1 / DS); cx.drawImage(c.c, (A.x0 - P.ox) * d + c.bx, (A.y0 - P.by) * d + c.by); cx.restore(); };
    put(corrCanvas(A, P, e.corrIds, CORR[1], d), 0, 0.85 * u);
    if (u < 1) { const hot = corrCanvas(A, P, e.corrIds, CORR[0], d); put(hot, 0, 0.85 * (1 - u)); put(hot, 4 + 8 * ease(u), 0.6 * (1 - u)); } // the plate's last of it sagging off
    const dl = demonOf(e), st = e.state, tp = st === 'tell' ? clamp(e.st / e.wt, 0, 1) : st === 'strike' ? 1 : 0; // v0.46: the red shows through his mask, never over it
    if (dl > 0) { cx.save(); cx.translate(0, -wBob(e)); cx.globalAlpha = T.demon.wet; demonOn(e, dl); cx.globalAlpha = 1; demonEyes(e, dl, tp, tp > 0.3); cx.restore(); }
  } else { // the code-drawn fallback: his shape, clipped to where the plates were
    cx.save(); cx.beginPath();
    for (const c of cs) { const [x1, y1, x2, y2] = c.s, t = Math.atan2(y2 - y1, x2 - x1), r = c.r + 1; cx.moveTo(x2 + Math.cos(t + Math.PI / 2) * r, y2 + Math.sin(t + Math.PI / 2) * r); cx.arc(x2, y2, r, t + Math.PI / 2, t - Math.PI / 2, true); cx.arc(x1, y1, r, t - Math.PI / 2, t + Math.PI / 2, true); cx.closePath(); }
    cx.clip(); cx.globalAlpha = 0.85; silOf(e)(0, 0, CORR[u < 1 ? 0 : 1]); cx.restore(); GC = BLK;
  }
  if (u >= 1) return; // the drips run while it melts; after, the dark wet alone (one draw a man)
  cx.save(); cx.fillStyle = '#5a0810';
  const dr = new Path2D(), dt = new Path2D(); // one stroke and one fill for all of them
  cs.forEach((c, j) => { const mx = (c.s[0] + c.s[2]) / 2, my = Math.max(c.s[1], c.s[3]) + c.r * 0.7; for (let i = 0; i < 2; i++) { const k = e.id * 7 + j * 3 + i, dx = (hsh(k) - 0.5) * 1.4 * c.r, L = (3 + 8 * hsh(k + 5)) * Math.min(1, u * 1.6); dr.moveTo(mx + dx, my); dr.lineTo(mx + dx, my + L); dt.moveTo(mx + dx + 1.2, my + L); dt.arc(mx + dx, my + L, 1.2, 0, 7); } });
  cx.strokeStyle = '#5a0810'; cx.lineWidth = 1.3; cx.lineCap = 'round'; cx.stroke(dr); cx.fill(dt);
  cx.restore();
}
function p2Hud(hud) { // beside the shuriken: the merciful icon (pale) or the bloodlusty one (red), its filling, and a power in use's time left
  if (!p2Shown()) return;
  const Q = S.p2, k = Q.show, P = Q[k], v = play.view, b = p2Rect(EN, v), x = (b.x + b.w / 2 - v.ox) / v.s, y = hud.t + 66, mercy = k === 'mercy';
  const full = P.f >= 1 && !S.pk, pu = 0.5 + 0.5 * Math.sin(now * 3.5), R = 22 * (full ? 1 + 0.07 * pu : 1), col = mercy ? '232,244,255' : '226,40,54';
  if (full) { const g = cx.createRadialGradient(x, y, 2, x, y, R * 2.1); g.addColorStop(0, `rgba(${col},${0.3 + 0.25 * pu})`); g.addColorStop(1, `rgba(${col},0)`); cx.fillStyle = g; cx.fillRect(x - R * 2.1, y - R * 2.1, R * 4.2, R * 4.2); }
  cx.fillStyle = mercy ? 'rgba(52,62,90,0.55)' : 'rgba(74,14,24,0.6)'; disc(x, y, R * 1.08);
  cx.strokeStyle = `rgba(${col},0.35)`; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(x, y, R * 1.08, 0, Math.PI * 2); cx.stroke();
  if (mercy) lotusIcon(x, y, R, P.f, full, pu); else dropIcon(x, y, R, P.f, full, pu);
  const left = mercy ? Q.stz / T.power2.stasis.secs : Q.cor / T.power2.corrode.secs; // a power of this side in use: what is left of it
  if (left > 0) { cx.strokeStyle = `rgba(${col},0.95)`; cx.lineWidth = 2.6; cx.beginPath(); cx.arc(x, y, R * 1.24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); cx.stroke(); }
  if (full) {
    const g = clamp((now - (P.fullAt || 0)) / 0.25, 0, 1);
    cx.strokeStyle = `rgba(${col},${(0.35 + 0.4 * pu) * g})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, R * (1.35 + 0.25 * pu), 0, Math.PI * 2); cx.stroke();
    if (!p2Taught) { cx.fillStyle = `rgba(255,250,235,${0.7 + 0.3 * pu})`; cx.font = 'bold 11px system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(T.bt.shu.word, x, y + T.bt.shu.below); }
  }
}
function lotusIcon(x, y, R, f, full, pu) { // mercy: six pale petals, one lit for each sixth (each disarm)
  const n = Math.floor(f * 6 + 1e-6);
  cx.save(); cx.translate(x, y);
  for (let i = 0; i < 6; i++) {
    cx.save(); cx.rotate(-Math.PI / 2 + i * Math.PI / 3);
    cx.beginPath(); cx.moveTo(R * 0.16, 0); cx.quadraticCurveTo(R * 0.55, -R * 0.38, R * 0.96, 0); cx.quadraticCurveTo(R * 0.55, R * 0.38, R * 0.16, 0); cx.closePath();
    const on = i < n; cx.fillStyle = on ? `rgba(244,250,255,${full ? 0.85 + 0.15 * pu : 0.9})` : 'rgba(232,240,255,0.1)'; cx.fill();
    cx.strokeStyle = on ? '#8ea4c8' : 'rgba(232,240,255,0.45)'; cx.lineWidth = 1.2; cx.stroke();
    cx.restore();
  }
  cx.fillStyle = n >= 6 ? '#ffffff' : 'rgba(232,240,255,0.6)'; disc(0, 0, R * 0.16);
  cx.restore();
}
function dropIcon(x, y, R, f, full, pu) { // blood: a drop that fills from the bottom
  const path = () => { cx.beginPath(); cx.moveTo(0, -R * 0.95); cx.bezierCurveTo(R * 0.2, -R * 0.55, R * 0.68, -R * 0.1, R * 0.68, R * 0.3); cx.arc(0, R * 0.3, R * 0.68, 0, Math.PI); cx.bezierCurveTo(-R * 0.68, -R * 0.1, -R * 0.2, -R * 0.55, 0, -R * 0.95); cx.closePath(); };
  cx.save(); cx.translate(x, y);
  path(); cx.fillStyle = 'rgba(255,200,192,0.1)'; cx.fill();
  if (f > 0) { const top = R * 0.98 - f * R * 1.93; cx.save(); path(); cx.clip(); cx.fillStyle = full ? `rgb(${190 + 40 * pu | 0},20,36)` : '#a3101e'; cx.fillRect(-R, top, 2 * R, 2 * R); line([[-R, top], [R, top]], 1.2, 'rgba(255,150,140,0.8)'); cx.restore(); }
  path(); cx.strokeStyle = '#ffc8c0'; cx.lineWidth = 1.4; cx.stroke();
  if (f > 0.4) { cx.fillStyle = 'rgba(255,220,214,0.75)'; cx.beginPath(); cx.ellipse(-R * 0.3, R * 0.25, R * 0.1, R * 0.2, 0.3, 0, Math.PI * 2); cx.fill(); } // a wet shine
  cx.restore();
}
function giftBegin(D, had) { // the dawn at which a seal opens a power for the first time: one line under the seal (the deepest, if two open at once)
  if (!D.seal || !D.way) return;
  const pw = ['fire', 'blood', 'void', 'light'].find((k) => POWER_OF[k][0] === D.way && Math.abs(SEAL_LV[D.seal]) >= POWER_OF[k][1] && !powerHeld(k, NT.id) && !(had && Math.abs(SEAL_LV[had]) >= POWER_OF[k][1]));
  if (!pw) return;
  const L = T.power.line; D.gift = pw; D.giftAt = D.sealAt[0] + L.at[0]; D.readyAt = Math.max(D.readyAt, D.giftAt + L.at[1] + 0.3); S.overAt = now + D.readyAt - T.over.wait;
}
function giftDraw(ctx, E, v, D) { // the line, brushed in the seal's colour under its name, broken in two where it would not fit
  if (!D.gift || D.t < D.giftAt) return;
  const L = T.power.line, x = dawnCols(v).seal, room = dawnRoom(v, x), col = SEAL_COL[D.seal][3], tone = [col, hexLerp(col, PAPER, 0.3)]; // a shade paler than the seal's name: blood's red must read on the dark
  const str = POWER_LINE[D.gift], one = inkWord('gift', str, tone), ws = str.split(' '), half = Math.ceil(ws.length / 2);
  const rows = one.w <= room ? [str] : [ws.slice(0, half).join(' '), ws.slice(half).join(' ')], y0 = 174 + T.card.dawnName + L.below, u = clamp((D.t - D.giftAt) / L.at[1], 0, 1);
  cx = ctx; ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); DS = v.s * E.dpr;
  rows.forEach((r, i) => {
    const I = inkWord('gift', r, tone), k = Math.min(1, room / I.w), y = y0 + i * L.gap, p = clamp(u * rows.length - i, 0, 1); if (p <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x - I.W * k / 2, y - I.H, I.W * k * ease(p), 2 * I.H); ctx.clip();
    ctx.shadowColor = 'rgba(8,6,8,0.95)'; ctx.shadowBlur = 5 * DS; ctx.drawImage(I.c, x - I.W * k / 2, y - I.H * k / 2, I.W * k, I.H * k); ctx.shadowBlur = 0; ctx.drawImage(I.c, x - I.W * k / 2, y - I.H * k / 2, I.W * k, I.H * k); ctx.restore();
    if (D.boxes) D.boxes.push([x - I.w * k / 2, y - I.cap * k / 2, x + I.w * k / 2, y + I.cap * k / 2]);
  });
  ctx.restore();
}
function powerMark(k, x, y) { // on the card of the seven, beside a seal whose power is held: a small four-pointed glint in its colour
  if (!POWER_OF[k] || !powerHeld(k)) return;
  const col = SEAL_COL[k][3], r = 6, star4 = () => { cx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * 0.32 : r; cx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } cx.closePath(); };
  cx.save(); cx.globalAlpha = 1; cx.lineJoin = 'round'; star4(); cx.strokeStyle = 'rgba(8,6,8,0.9)'; cx.lineWidth = 2.5; cx.stroke(); cx.fillStyle = col; cx.fill(); cx.restore();
}

// ---------- v0.19 (prd-v0.19.md): two marks beside the seal. UNTOUCHED: cleared with no heart lost at any point (a heart the blood power gives
// back does not undo it: S.struck is set by the blow). BLOODLESS: cleared with nobody fallen and at least one man sent home; never on night 1,
// where the brush lets nobody fall. Kept per night once earned (nights[n].marks); the first time ever each is earned, one brushed line.
const MARK_LINE = { untouched: 'NOT ONE OF THEM REACHED YOU.', bloodless: 'NOT ONE OF THEM FELL.' };
const marksGot = (id = NT.id) => nightSave(id).marks || {};
Object.assign(CAP, { mk: T.mark.cap });
function marksBegin(D) {
  D.marks = []; D.markAt = []; D.markNew = []; D.flowerAt = null;
  if (D.lost || S.lesson) return;
  const Mk = T.mark, got = D.marks = MARKS.filter((k) => (k === 'untouched' ? !S.struck : !inkNight() && !bluntWorn() && S.kills === 0 && S.disarms > 0)); if (!got.length) return;
  nightStore(NT.id, { marks: Object.assign({}, marksGot(), ...got.map((k) => ({ [k]: true }))) });
  D.markAt = got.map((_, i) => D.sealAt[0] + Mk.at + i * Mk.step);
  let end = D.markAt[got.length - 1] + Mk.stamp;
  D.markNew = got.filter((k) => !EN.save.get(`${k}Seen`, false));
  if (D.markNew.length) {
    for (const k of D.markNew) EN.save.set(`${k}Seen`, true);
    D.markLineAt = Math.max(end + Mk.line, D.gift ? D.giftAt + T.power.line.at[1] + 0.2 : 0); end = D.markLineAt + T.power.line.at[1] * D.markNew.length;
  }
  const bi = got.indexOf('bloodless'); // v0.26: the flowers open from when BLOODLESS is named, after the light (which grows with the night's name)
  if (bi >= 0) { const Q = T.secret.dawn; D.flowerAt = D.markAt[bi]; end = Math.max(end, D.flowerAt + (Q.n - 1) * Q.gap + Q.open); }
  D.readyAt = Math.max(D.readyAt, end + 0.3); S.overAt = now + D.readyAt - T.over.wait;
}
// v0.26 (prd-v0.26.md): the marks are secrets. Nothing shows for one until it is earned; then it decorates the night's stop on the road (UNTOUCHED:
// the moon lit from behind, the light falling on the land; BLOODLESS: a wreath of small flowers on the moon's rim, always on top of any light),
// and at the dawn that earns it the dawn's own moon takes it. The names and the first-time lines stay where they were.
const MARKPX = new Map();
function flowerBrushed() { // if the paintings will not come: one pale four-petal flower in code
  const Z = 128, c = Object.assign(document.createElement('canvas'), { width: Z, height: Z }), g = c.getContext('2d');
  g.translate(Z / 2, Z / 2); g.fillStyle = '#efe4cf';
  for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.ellipse(0, -Z * 0.24, Z * 0.15, Z * 0.22, 0, 0, 7); g.fill(); g.restore(); }
  return c;
}
function wreathBrushed() { // likewise the ring: a pale cord and twelve flowers on it, laid out as the painting is
  const Z = 512, c = Object.assign(document.createElement('canvas'), { width: Z, height: Z }), g = c.getContext('2d'), f = flowerBrushed(), r = Z * WREATH_RING / 2;
  g.translate(Z / 2, Z / 2); g.strokeStyle = '#efe4cf'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.drawImage(f, Math.cos(a) * r - 37, Math.sin(a) * r - 37, 74, 74); }
  return c;
}
const WREATH_RING = 0.85; // the painted ring's cord, as a share of the painting's half-width
function secretSized(file, px) { // made once at the pixels drawn, halved down in steps, as the seals are
  const key = `${file}|${px}|${ART.mark.ok}`; let c = MARKPX.get(key); if (c) return c;
  let src = ART.mark.ok ? ART.im[file].im : file === 'secret-wreath' ? wreathBrushed() : flowerBrushed(), w = src.width;
  while (w / 2 >= px) { w = Math.ceil(w / 2); const t = document.createElement('canvas'); t.width = t.height = w; t.getContext('2d').drawImage(src, 0, 0, w, w); src = t; }
  c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(src, 0, 0, px, px); MARKPX.set(key, c); return c;
}
const secretReach = () => T.secret.wreath.r * (1 + 0.17 / WREATH_RING); // the wreath's flowers' outer edge, in moon radii
const pxOf = (s) => { const m = cx.getTransform(); return Math.max(8, Math.round(s * Math.hypot(m.a, m.b))); };
function wreathDraw(x, y, r) { // on the road: the painted ring set on the moon's rim, over a dark shadow so its white holds on light and on dark
  const W = T.secret.wreath, s = 2 * r * W.r / WREATH_RING, c = secretSized('secret-wreath', pxOf(s)), m = cx.getTransform();
  cx.save(); cx.shadowColor = 'rgba(8,6,8,0.95)'; cx.shadowBlur = W.shadow * Math.hypot(m.a, m.b); cx.drawImage(c, x - s / 2, y - s / 2, s, s); cx.shadowBlur = 0; cx.drawImage(c, x - s / 2, y - s / 2, s, s); cx.restore();
}
function flowerDraw(x, y, s, u, a) { // at dawn: one flower opening (u 0 to 1), turning a little as it opens
  if (u <= 0) return;
  const c = secretSized('secret-flower', pxOf(s)), k = 0.25 + 0.75 * ease(u);
  cx.save(); cx.translate(x, y); cx.rotate(a + (1 - ease(u)) * 0.9); cx.scale(k, k); cx.globalAlpha *= Math.min(1, u * 2.5); cx.drawImage(c, -s / 2, -s / 2, s, s); cx.restore();
}
function lightDraw(g, x, y, r, a, k, o = {}) { // UNTOUCHED: light from behind a disc of radius r at (x, y), laid on what is already drawn there (a: how much; k: device px per unit; o: the dawn's own numbers)
  const L = { ...T.secret, ...o };
  g.save();
  g.globalCompositeOperation = 'color-dodge'; // brightens the painting as it is painted: its ridges and path come up, its darks stay dark
  let gr = g.createRadialGradient(x, y, r * 0.9, x, y, r * L.reach); gr.addColorStop(0, `rgba(255,228,200,${L.dodge * a})`); gr.addColorStop(0.35, `rgba(255,222,192,${L.dodge * 0.55 * a})`); gr.addColorStop(1, 'rgba(255,222,192,0)');
  g.fillStyle = gr; g.fillRect(x - r * L.reach, y - r * L.reach, 2 * r * L.reach, 2 * r * L.reach);
  g.globalCompositeOperation = 'screen'; // and a pale bloom, brightest at the rim
  gr = g.createRadialGradient(x, y, r, x, y, r * L.bloomR); gr.addColorStop(0, `rgba(255,240,224,${L.bloom * a})`); gr.addColorStop(0.4, `rgba(255,236,218,${L.bloom * 0.35 * a})`); gr.addColorStop(1, 'rgba(255,236,218,0)');
  g.fillStyle = gr; g.fillRect(x - r * L.bloomR, y - r * L.bloomR, 2 * r * L.bloomR, 2 * r * L.bloomR);
  g.globalCompositeOperation = 'source-over'; // the thin bright line hugging the rim, outside the moon's dark edge
  const [gap, lw, al] = L.rim; g.strokeStyle = `rgba(255,250,240,${al * a})`; g.lineWidth = lw; g.shadowColor = `rgba(255,236,214,${a})`; g.shadowBlur = 4 * k;
  g.beginPath(); g.arc(x, y, r + gap, 0, 7); g.stroke();
  g.restore();
}
const markName = (k) => inkWord('mk', k.toUpperCase(), ['#9d9184', '#f4ece2']);
function dawnSecrets(ctx, v, D, M) { // at dawn, on the dawn's moon: UNTOUCHED's light grows from behind it as its name is brushed (the face left as it
  // is); BLOODLESS's flowers open one after another round its rim. Both behind the land and him, as the moon is.
  D.flowerBoxes = [];
  if (!D.marks || !D.marks.length) return;
  const Q = T.secret.dawn, a = D.marks.includes('untouched') ? sstep(D.nameAt, D.nameAt + Q.light, D.t) : 0;
  cx = ctx; ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s);
  if (a > 0) { ctx.save(); ctx.beginPath(); ctx.rect(VL - 10, VT - 10, VR - VL + 20, VB - VT + 20); ctx.arc(M.x, M.y, M.r, 0, 7); ctx.clip('evenodd'); lightDraw(ctx, M.x, M.y, M.r, a, DS, Q.lit); ctx.restore(); }
  if (D.flowerAt != null && D.t >= D.flowerAt) {
    const R = M.r + Q.out; ctx.shadowColor = 'rgba(8,6,8,0.95)'; ctx.shadowBlur = 5 * DS;
    for (let i = 0; i < Q.n; i++) { const an = -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / Q.n, fx = M.x + Math.cos(an) * R, fy = M.y + Math.sin(an) * R, u = clamp((D.t - D.flowerAt - i * Q.gap) / Q.open, 0, 1); flowerDraw(fx, fy, Q.size, u, an);
      if (u > 0 && fy - Q.size / 2 > 0) D.flowerBoxes.push([fx - Q.size * 0.4, fy - Q.size * 0.4, fx + Q.size * 0.4, fy + Q.size * 0.4]); } // a flower's petals, for the checks (one cut by the top edge is left out)
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}
function marksDraw(ctx, E, v, D) { // at dawn: each secret's name beside the seal, where its stamp was; then the first-time lines (the flowers' boxes first)
  if (!D.marks || !D.marks.length) return;
  const Mk = T.mark, x = dawnCols(v).seal, y = 170, dx = T.card.dawn / 2 + Mk.side + Mk.dawn / 2, xs = D.marks.length > 1 ? [x - dx, x + dx] : [x + dx];
  const B = D.markBoxes = [...(D.flowerBoxes || [])]; // apart from D.boxes (the words' and the power line's), so each check reads its own
  cx = ctx; ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); DS = v.s * E.dpr;
  D.marks.forEach((k, i) => {
    if (D.t < D.markAt[i]) return;
    const u = sstep(D.markAt[i], D.markAt[i] + Mk.stamp, D.t), I = markName(k), ny = y + Mk.name;
    ctx.globalAlpha = u; ctx.shadowColor = 'rgba(8,6,8,0.9)'; ctx.shadowBlur = 4 * DS; ctx.drawImage(I.c, xs[i] - I.W / 2, ny - I.H / 2, I.W, I.H); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    B.push([xs[i] - I.w / 2, ny - I.cap / 2, xs[i] + I.w / 2, ny + I.cap / 2]);
  });
  if (D.markNew.length && D.t >= D.markLineAt) { // brushed left to right, under the seal's name (and the power's line, if one opened)
    const L = T.power.line, room = dawnRoom(v, x), tone = ['#b3a596', '#fbf3e6'], y0 = 174 + T.card.dawnName + L.below + (D.gift ? 3 * L.gap : 0);
    D.markNew.forEach((k, i) => {
      const I = inkWord('gift', MARK_LINE[k], tone), kk = Math.min(1, room / I.w), yy = y0 + i * L.gap * 1.2, p = clamp((D.t - D.markLineAt - i * L.at[1]) / L.at[1], 0, 1); if (p <= 0) return;
      ctx.save(); ctx.beginPath(); ctx.rect(x - I.W * kk / 2, yy - I.H, I.W * kk * ease(p), 2 * I.H); ctx.clip();
      ctx.shadowColor = 'rgba(8,6,8,0.95)'; ctx.shadowBlur = 5 * DS; ctx.drawImage(I.c, x - I.W * kk / 2, yy - I.H * kk / 2, I.W * kk, I.H * kk); ctx.shadowBlur = 0; ctx.drawImage(I.c, x - I.W * kk / 2, yy - I.H * kk / 2, I.W * kk, I.H * kk); ctx.restore();
      B.push([x - I.w * kk / 2, yy - I.cap * kk / 2, x + I.w * kk / 2, yy + I.cap * kk / 2]);
    });
  }
  ctx.restore();
}

// ---------- v0.11 (prd-v0.11.md, B1 and B2): the pause, the dawn's two buttons and the card of the seven seals. Their words are brushed in the
// call-outs' capitals; each button is a dark box like the others, 44 px or more.
defG('J', 0.66, 'M.66,0 L.66,.78 L.46,1 L.18,1 L0,.82');
Object.assign(CAP, { menu: T.pause.cap, pbtn: 18, seal: T.card.cap });
const LADDER = ['void', 'light', 'wind', 'earth', 'sword', 'blood', 'fire']; // the card's order, top to bottom
// v0.37: the shuriken is bullet time's button: a square of bt.shu.size screen px round it, inside the safe area and below the hearts
function shuRect(E, v) {
  const B = T.bt.shu, { l, t } = v.hud, s = v.s, mx = (l + 28) * s + v.ox, my = (t + 66) * s + v.oy, top = (t + 26) * s + v.oy + B.gap, y = Math.max(top, my - B.size / 2);
  return { x: Math.max(E.safe.left, mx - B.size / 2), y, w: B.size, h: Math.max(B.size, (t + 66 + B.below + B.low) * s + v.oy - y) };
}
const pauseRect = (E) => { const P = T.pause; return { x: E.w - P.w - P.pad - E.safe.right, y: E.safe.top + P.top, w: P.w, h: P.h }; };
const pauseRows = (E) => { const P = T.pause; return ['resume', 'again', 'journey'].map((k, i) => ({ k, x: E.w / 2 - P.bw / 2, y: E.h / 2 + (i - 1) * P.row - P.bh / 2, w: P.bw, h: P.bh })); };
const dawnRects = (E) => { const o = T.over, y = E.h - o.menuH - o.menuPad - E.safe.bottom; return { journey: { x: o.menuPad + E.safe.left, y, w: o.menuW, h: o.menuH }, again: { x: E.w - o.menuW - o.menuPad - E.safe.right, y, w: o.menuW, h: o.menuH } }; };
const sealRect = (E, v) => { const D = S.dawn; if (!D || D.lost || !D.ways.length) return null; const x = dawnCols(v).seal, y = 174, r = T.card.dawn / 2 + 6; return { x: (x - r) * v.s + v.ox, y: (y - r) * v.s + v.oy, w: 2 * r * v.s, h: 2 * r * v.s }; }; // the dawn's seal (endWords), screen pixels
const dawnReady = () => S.over && now - S.overAt > T.over.wait;
const canPause = (E) => !S.lesson && !(S.duel && S.duel.over) && !S.pause && !portrait(E) && !dawnReady() && !scOn() && !rdOn(); // v0.12 B: none during the scene; v0.45: nor a dawn's panels
const heldOn = (id) => { const o = {}; for (const k of Object.values(sealsGot(id))) o[k] = true; return o; };
function inkButton(ctx, E, r, word, al = 1) {
  ctx.save(); ctx.globalAlpha = al; E.roundRect(r.x, r.y, r.w, r.h, 10, 'rgba(10,7,9,0.62)', 'rgba(251,238,221,0.42)');
  const I = inkWord(word === 'I I' ? 'pbtn' : 'menu', word.toUpperCase()), k = Math.min(1, (r.w - 14) / I.w);
  ctx.drawImage(I.c, r.x + r.w / 2 - I.W * k / 2, r.y + r.h / 2 - I.H * k / 2, I.W * k, I.H * k); ctx.restore();
}
function pauseDraw(ctx, E) {
  ctx.save(); ctx.fillStyle = `rgba(6,2,8,${T.pause.veil})`; ctx.fillRect(0, 0, E.w, E.h); ctx.restore();
  for (const r of pauseRows(E)) inkButton(ctx, E, r, r.k);
}
function sealCard(ctx, E, v, held) { // the ladder, top to bottom, each icon with its name; those held on that night in full ink, the rest faint
  const C = T.card, hh = LADDER.length * C.row + 20, x0 = MX - C.w / 2, y0 = H / 2 - hh / 2, ix = x0 + 26 + C.icon / 2;
  ctx.save(); ctx.fillStyle = 'rgba(6,2,8,0.7)'; ctx.fillRect(0, 0, E.w, E.h);
  ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); cx = ctx;
  cx.fillStyle = '#150b10'; rrect(x0, y0, C.w, hh, 12); cx.fill(); cx.strokeStyle = 'rgba(251,238,221,0.4)'; cx.lineWidth = 1.2; cx.stroke();
  LADDER.forEach((k, i) => {
    const y = y0 + 10 + C.row * (i + 0.5), col = SEAL_COL[k][3], I = inkWord('seal', k.toUpperCase(), [hexLerp(col, BLK, 0.25), col]);
    cx.globalAlpha = held[k] ? 1 : C.faint; seal(k, ix, y, C.icon, 1, i);
    cx.drawImage(I.c, ix + C.icon / 2 + 22 - I.cap / 2, y - I.H / 2, I.W, I.H); cx.globalAlpha = 1;
    powerMark(k, ix + C.icon / 2 + 22 - I.cap / 2 + I.W / 2 + I.w / 2 + 12, y); // v0.18
  });
  ctx.restore();
}
// =====================================================================================================================================
// v0.30 (prd-v0.30.md): a student's duel. The halberdier at the road down, fought alone on its ground, from the sketch the designer judged
// (sketches/duel3.html). v0.35 (prd-v0.35.md), the duel is a fight: every blow is a rush from his far ground; a parry across his weapon in
// the last part of his wind-up knocks it away and throws him back, and takes a mark of his guard; the parry that takes the last breaks him
// open for a few strokes: his front hand (2) or his weapon (1) fill the white bar (mercy: full, he drops the pole and kneels), a stroke on a
// plate cracks it until it flies, then the body where it was fills the red bar (full, he staggers; one stroke through him and he falls). Then
// his guard is whole again and he crosses to the ronin's other side. His blows come in strings drawn from a seeded generator, faster each of
// three stages. The first blows teach, in the fight; what was learnt is kept (duelSeen).
// The duel is the play scene with S.duel set: the place, the ronin, the strokes, the hearts and the hurt, pause and the tap are the night's;
// the man is a spear fighter (spawn) kept out of S.fighters, his pose and weapon angle set by the duel (e.pose, e.dka), judged against his
// painting, fist, pole and blade here (duelTest), never by the night's rules. Plates are drawn in code (DPL: capsules in his painting's pixels).
// =====================================================================================================================================
const DZN = ['shoulder', 'chest', 'thigh'];
// his three plates in each painting, [x1, y1, x2, y2, r] in its own pixels facing right: a shoulder guard, a breastplate, a thigh guard
const DPL = {
  guard: [[618, 262, 626, 346, 52], [506, 320, 512, 444, 78], [608, 540, 684, 632, 42]],
  walk: [[512, 296, 522, 368, 48], [422, 322, 426, 448, 74], [462, 560, 520, 652, 40]],
  tell: [[448, 262, 452, 338, 48], [384, 302, 392, 426, 74], [522, 540, 614, 626, 40]],
  strike: [[652, 404, 682, 466, 46], [592, 438, 476, 520, 66], [536, 590, 628, 642, 38]],
  reel: [[480, 268, 496, 344, 44], [392, 290, 428, 418, 70], [528, 470, 672, 522, 38]],
  // v0.39: walk2 has his legs together under him; rush, lunge and slide (Art Pack 56) measured on their own canvases, then scaled by their z
  walk2: [[512, 296, 522, 368, 48], [422, 322, 426, 448, 74], [436, 560, 476, 652, 40]], walk3: [[512, 296, 522, 368, 48], [422, 322, 426, 448, 74], [462, 560, 520, 652, 40]],
  rush: [[580, 215, 590, 285, 44], [628, 305, 575, 455, 72], [650, 480, 790, 500, 40]],
  lunge: [[570, 445, 575, 510, 44], [540, 440, 500, 600, 70], [560, 610, 690, 630, 40]],
  slide: [[420, 250, 440, 315, 42], [370, 270, 440, 420, 70], [490, 480, 610, 580, 40]],
};
for (const pn of DPX) DPL[pn] = DPL[pn].map((c) => c.map((v) => v * FPOSE.spear.p[pn].z));
// v0.35: which of his paintings each moment of the fight shows: one painting, paintings stepped in turn (move.step), or one per blow; each
// with its plates in DPL. v0.39: he walks in his three walking paintings, runs in for the overhead (rush), lunges in for the thrust and is
// thrown back in a slide; a painting that did not load is the one it replaced (DSUB: walk, guard, walk, guard is v0.35's pair)
const DPOSE = {
  pace: WALK4, back: WALK4, leave: WALK4, knife: WALK4,
  rush: { chop: 'rush', chopQ: 'rush', chopF: 'rush', lesson: 'rush', sweep: 'strike', thrust: 'lunge' },
  wind: { chop: 'tell', chopQ: 'tell', chopF: 'tell', lesson: 'tell', sweep: 'strike', thrust: 'guard' },
  strike: 'strike', thrown: 'slide', open: 'guard', stagger: 'guard', feint: 'tell', hitch: 'guard', crouch: 'strike', leap: 'walk', stage: 'guard',
};
const DSUB = { walk2: 'guard', walk3: 'walk', rush: 'walk', lunge: 'guard', slide: 'reel' };
const dPose = (D, k, blow) => {
  const p = DPOSE[k], n = typeof p === 'string' ? p : Array.isArray(p) ? p[Math.floor(D.stepT / T.duel.move.step) % p.length] : p[blow] || 'guard';
  return !DSUB[n] || (WALKX.includes(n) ? ART.steps.spear : ART.dpose).ok ? n : DSUB[n];
};
// the strings he chains, by stage (data: each a list of moves; makeRng picks one each string, never the same twice running); v0.35: he crosses
// after every break, and in the third stage also in the middle of a string
const DPLANS = [
  [['chop', 'chop'], ['sweep', 'chop', 'sweep'], ['chop', 'sweep', 'chop'], ['sweep', 'sweep', 'chop'], ['chop', 'chop', 'sweep']],
  [['chop', 'thrust', 'sweep'], ['sweep', 'feint', 'chop'], ['thrust', 'sweep', 'chop', 'thrust'], ['knife', 'chop', 'sweep'], ['feint', 'chop', 'thrust'], ['chop', 'sweep', 'thrust'], ['sweep', 'knife', 'thrust', 'chop'], ['thrust', 'thrust', 'sweep'], ['chop', 'feint', 'sweep', 'chop'], ['knife', 'sweep', 'feint']],
  [['chop', 'thrust', 'sweep', 'chop', 'thrust'], ['knife2', 'sweep', 'chop', 'feint'], ['leap', 'thrust', 'sweep', 'chop'], ['feint', 'thrust', 'chop', 'sweep'], ['thrust', 'sweep', 'feint', 'chop', 'thrust'], ['knife', 'leap', 'sweep', 'thrust'], ['sweep', 'chop', 'knife2', 'thrust', 'chop'], ['chop', 'cross', 'feint', 'thrust', 'sweep'], ['leap', 'feint', 'chop', 'knife'], ['sweep', 'thrust', 'cross', 'chop']],
];
const DNEW = ['sweep', 'thrust', 'feint', 'knife', 'knife2', 'leap']; // each shown once alone, slower, its name large, before it joins the strings
const DNAME = { lesson: 'THE BLOW', chop: 'OVERHEAD', sweep: 'LOW SWEEP', thrust: 'THRUST', feint: 'FEINT', knife: 'KNIFE', knife2: 'TWO KNIVES', cross: 'HE CROSSES', leap: 'HE LEAPS', chopQ: 'HE LEAPS', chopF: 'FEINT' };
const DWHITE = '#fff4dc', DRED = '#ff4a3a', DBLUE = '#bfe6ff';
const DTONE = { w: ['#d9cfc0', '#fff6ea'], r: ['#b8121e', '#ff5a4c'], a: ['#b06a20', '#ffc070'], b: ['#6a9cc4', '#dff2ff'], g: ['#77707a', '#c9c2cc'] };
Object.assign(CAP, { duel: 24, duelS: 13, duelC: 30 });
const duelSeen = () => { const a = EN.save.get('duelSeen', []); return Array.isArray(a) ? a.filter((k) => typeof k === 'string') : []; };
const duelsOf = () => { const d = EN.save.get('duels', {}); return d && typeof d === 'object' && !Array.isArray(d) ? d : {}; };
const duelRec = (id) => { const r = duelsOf()[id]; return { spared: !!(r && r.spared), fell: !!(r && r.fell), tries: (r && +r.tries) || 0, best: (r && +r.best) || 0 }; };
const duelStore = (id, o) => EN.save.set('duels', { ...duelsOf(), [id]: { ...duelRec(id), ...o } });

function duelBegin() {
  const Q = T.duel, id = String(Q.stop), rec = duelRec(id), tries = rec.tries + 1;
  duelStore(id, { tries });
  const e = spawn({ kit: 'spear', s: 1, seed: Q.seed, j: 0.5, d: 0, arr: 'walk' }, VL, VR); S.fighters.pop();
  Object.assign(e, { duel: true, x: RX + Q.far, y: GY, state: 'recover', st: 0, speed: 0, pose: 'guard', dka: 0, f: -1, s: 1 });
  const seen = {}; for (const k of duelSeen()) seen[k] = true;
  const D = {
    e, id, tries, seen, rng: makeRng(Q.seed * 1000 + tries), t0: now, fightT: 0, white: 0, red: 0, stage: 1, stageUp: 0, over: null, overT: 0, finalT: 0,
    ph: 'idle', t: 0, gap: Q.gap.first, plan: [], tk: '', bn: '', cfg: null, wdur: 1, hitT: 0.12, lead: 0.7, resolved: false, ringOn: false, early: false, logName: '', feint: false,
    open: 0, openT: 0, openDur: 1, openKind: '', ol: null, fs: 0, tdur: 0.6, thrown: 0, k2: 0, stageStep: 0, from: 0, to: 0, lk: '', flipped: false,
    gd: Q.far, bx: RX + Q.far, pt: Q.far - Q.move.paceW, stepT: 0, rushT: 0, rf: 0, rt: 0, wf: 0, sf: 0, hf: 0, vx: 0, lx: RX + Q.far, puff: 0,
    guard: 0, rp: 0, r0: 0, nb: 0, br: [], cur: null, bs: 0, gfx: [],
    lunge: 0, offx: 0, dy: 0, sy: 1, lean: 0, fade: 1, kn: [], fp: [], fly: [], word: null, words: {}, intro: null, waitTap: false, slow: null,
    plates: Q.plates.map((hp) => ({ on: true, hp, max: hp, cr: duelCracks() })), done: -1, parried: -1, lastPlan: -1, strings: 0, hush: 0, stageK: 0,
    lesN: 0, fightUp: false, kcut: -1, pin: 1,
    log: [], n: { parries: 0, perfects: 0, breaks: 0, hand: 0, pole: 0, plate: 0, off: 0, body: 0, clang: 0, unused: 0, misses: 0, hits: 0, early: 0, fooled: 0, cuts: 0, thrown: 0, bounce: 0, spent: 0 },
  };
  D.guard = dGmax(D);
  if (!dLessonOn(D) && !D.seen.guard) { dSay(D, 'KNOCK HIS BLADE BACK UNTIL HE BREAKS', 'w', 3.2, 9); dPass(D, 'guard', 'the lessons were passed under the old rule'); } // v0.35: one line, once
  S.lives = Q.hearts; S.focus = 0;
  return D;
}
function duelCracks() { const r = makeRng(T.duel.seed + 17), out = []; for (let i = 0; i < 3; i++) { let x = (r() - 0.5) * 0.5, y = (r() - 0.5) * 0.5; const p = [[x, y]], a = r() * 6.28; for (let j = 0; j < 4; j++) { x += Math.cos(a + (r() - 0.5) * 1.6) * 0.3; y += Math.sin(a + (r() - 0.5) * 1.6) * 0.3; p.push([x, y]); } out.push(p); } return out; }
const dHas = (D, k) => D.seen[k] || ((k === 'plate' || k === 'body') && bluntWorn()); // v0.32.1: with the practice sword the plates and the body are passed over (seen only when learned with a sword that cuts)
const dLessonOn = (D) => !(dHas(D, 'white') && dHas(D, 'plate') && dHas(D, 'body'));
const dSoft = (D) => dLessonOn(D) || !!D.intro;
const dGmax = (D) => (dLessonOn(D) ? T.duel.lesson.guard : T.duel.guard[D.stage - 1]); // v0.35: his guard's marks
const DLES = ['parry', 'white', 'plate', 'body'];
function dPass(D, k, why) {
  if (D.seen[k]) return; D.seen[k] = true; dEv(D, 'lesson passed: ' + k + (why ? ' (' + why + ')' : ''));
  EN.save.set('duelSeen', [...duelSeen().filter((q) => q !== k), k]);
  if (DLES.includes(k)) D.lesN = 0;
  if (k !== 'parry' && !dLessonOn(D) && DLES.includes(k)) { D.fightUp = true; dSay(D, 'FIGHT', 'w', 1.3); dPass(D, 'guard'); } // v0.30.1: the lessons end; the fight begins from empty bars (the beat in dTurn); v0.35: they taught the guard
}
// v0.30.1: what a lesson's opening asks for now (the line says it); a stroke on anything else gives nothing and the line says it again
function dAsk(D) {
  const cr = D.plates.find((q) => q.on && q.hp < q.max);
  if (cr && !dHas(D, 'plate')) return ['AGAIN', 'r'];
  if (dHas(D, 'plate') && !dHas(D, 'body')) return ['THE BODY', 'r'];
  if (D.seen.white && !dHas(D, 'plate')) return ['ARMOUR', 'r'];
  if (dHas(D, 'plate') && !D.seen.white) return ['HAND OR POLE', 'w'];
  return ['OPEN', 'w'];
}
function dMoveOn(D) { // v0.30.1: a lesson not done after its blows (lesson.tries) moves on and counts as seen, so nobody stays in the lessons
  const k = !D.seen.parry ? 'parry' : !dHas(D, 'plate') && D.plates.some((q) => q.on) ? 'plate' : !dHas(D, 'body') ? 'body' : 'white';
  dPass(D, k, 'moved on');
  if (k === 'plate' && D.plates.every((q) => q.on)) dPass(D, 'body', 'moved on: no plate is off'); // nothing to strike under
}
function dSay(D, s, tone, life = 0.9, max = 9) { D.words[s] = (D.words[s] || 0) + 1; if (D.words[s] > max) return; D.word = { s, tone, t: 0, life }; }
const dEv = (D, s) => { D.log.push(D.fightT.toFixed(1).padStart(5) + 's  ' + s); };
const dSpeed = (D) => T.duel.stage[D.stage - 1] * (D.intro ? T.duel.intro : 1);
const dFeintT = (D) => Math.max(T.duel.minWind, T.duel.swing.feint * dSpeed(D)); // a feint's swing that stops short (real seconds), never under minWind
const dSwingOn = (D) => (D.ph === 'swing' && !D.resolved) || (D.ph === 'feint' && D.fs === 0); // v0.35 (amended): his blade swings in slowed time
const dLive = (D) => !D.over && D.ph !== 'fall' && D.ph !== 'drop' && D.ph !== 'leave';
const dInWindow = (D) => D.ph === 'swing' && !D.resolved; // the whole slowed swing is the window
const dToBlow = (D) => (D.ph === 'swing' && !D.resolved ? Math.max(0, D.swR - D.sr) : 9); // real seconds until the blow lands
const dHandR = (D) => (D.open > 0 ? Math.max(T.duel.hand[1], lerp(T.duel.hand[0], T.duel.hand[1], D.openT / D.openDur)) : T.hand.r);
function dPlates(e) { // each plate as a capsule on the stage: s, r, and its pose's numbers
  const pn = fpn(e), P = FPOSE.spear.p[pn], s = fsc(e);
  return DPL[pn].map((c) => { const a = fW(e, P, [c[0], c[1]]), b = fW(e, P, [c[2], c[3]]); return { s: [a[0], a[1], b[0], b[1]], r: c[4] * s }; });
}
function dPlace(D) { // where he stands this frame: his distance from the ronin on his side (a leap carries him across by x)
  const e = D.e; if (D.ph !== 'leap') D.bx = RX + e.s * D.gd;
  e.x = D.bx + e.s * (D.offx - D.lunge); e.y = GY - D.dy;
}
// ---------- what a stroke meets on him, first along the piece: a plate, his blade, his fist, his pole, his body (his painting)
function dFirst(D, ax, ay, bx, by, through) { // through: his body under a plate still on does not stop the piece (it is noted, armour), so a thumb that enters him on the way to a plate still reaches it
  const e = D.e, Wp = fWeapon(e), hand = handW(e), hr = dHandR(D), po = Wp && fPole(Wp), caps = Wp ? fCaps(Wp, T.cut.steel) : [], sdf = pframe(e);
  const pl = dPlates(e), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay))); let armour = null;
  for (let i = 0; i <= n; i++) {
    const x = lerp(ax, bx, i / n), y = lerp(ay, by, i / n);
    for (let z = 0; z < 3; z++) if (D.plates[z].on && ptSeg(x, y, ...pl[z].s) <= pl[z].r + T.duel.platePad) return { k: 'plate', z, x, y, i, n, armour };
    for (const c of caps) if (ptSeg(x, y, c.s[0], c.s[1], c.s[2], c.s[3]) <= c.r) return { k: 'blade', x, y, i, n };
    if (hand && Math.hypot(x - hand[0], y - hand[1]) <= hr) return { k: 'hand', x, y, i, n };
    if (po && ptSeg(x, y, po.s[0], po.s[1], po.s[2], po.s[3]) <= po.r) return { k: 'pole', x, y, i, n };
    if (sdf(x, y) <= 0) { let z = 0, best = 1e9; for (let q = 0; q < 3; q++) { const d = ptSeg(x, y, ...pl[q].s) - pl[q].r; if (d < best) { best = d; z = q; } } // under the nearest plate's edge
      if (!through || !D.plates[z].on) return { k: 'body', z, x, y, i, n, armour };
      if (!armour) armour = { z, x, y }; }
  }
  return armour ? { k: 'armour', z: armour.z, x: armour.x, y: armour.y, i: n, n } : null;
}
// one piece of a stroke, a to b: the knives it crosses are cut; then what it meets on him. Returns where it stopped, or null.
function duelTest(ax, ay, bx, by) {
  const D = S.duel, dx = bx - ax, dy = by - ay;
  if (D.over || (D.done === S.strokeId && D.kcut !== S.strokeId)) return null;
  for (const k of D.kn) { if (k.cut) continue; const L = Math.hypot(k.vx, k.vy) || 1, ux = k.vx / L, uy = k.vy / L; if (segDist(ax, ay, bx, by, k.x - ux * 12, k.y - uy * 12, k.x + ux * 12, k.y + uy * 12) <= T.duel.knife.r) { dKnifeCut(D, k); D.kcut = S.strokeId; S.strokeHit = true; } }
  if (D.kcut === S.strokeId) return null; // v0.30.1: the stroke that cuts a knife reaches nothing else
  if (!dLive(D) || D.ph === 'stage' || D.ph === 'leap' || D.ph === 'crouch') return null;
  const h = dFirst(D, ax, ay, bx, by, D.open > 0 && D.ph !== 'stagger'); if (!h) return null;
  const at = { x: h.x, y: h.y }, stop = { x: lerp(ax, bx, Math.max(0, h.i - 1) / h.n), y: lerp(ay, by, Math.max(0, h.i - 1) / h.n) }, weapon = h.k === 'blade' || h.k === 'pole' || h.k === 'hand';
  if (D.ph === 'stagger') { if (!weapon) { D.done = S.strokeId; S.strokeHit = true; dKill(D, at, dx, dy); } return null; }
  if (D.open > 0) {
    if (D.parried === S.strokeId && h.k !== 'hand') return null; // the stroke that broke his guard goes on only to his hand
    if (D.bs >= T.duel.open.strokes) { D.done = S.strokeId; S.strokeHit = true; dEv(D, 'a stroke after the break\'s last: nothing'); return null; } // v0.35: the break's strokes are counted; one more does nothing
    if (!weapon && bluntOn()) { D.done = S.strokeId; S.strokeHit = true; clack(D.e, h.x, h.y); dEv(D, 'the practice sword on his ' + (h.k === 'body' ? 'body' : 'plate') + ': nothing'); return null; } // v0.32
    if (h.k === 'armour') { if (!D.armP) D.armP = { id: S.strokeId, z: h.z, x: h.x, y: h.y }; return null; } // armour first: it rings once the stroke is over, only if it met nothing (v0.30.1: a stroke on its way to a plate does not ring)
    D.done = S.strokeId; S.strokeHit = true;
    if (weapon) { dWhite(D, at, h.k === 'hand' ? 'hand' : 'pole', dx, dy); return null; }
    if (h.k === 'plate') { dPlateHit(D, h.z, at, dx, dy); return null; }
    dRed(D, at, dx, dy); return null;
  }
  if (weapon) {
    if (dInWindow(D)) { S.strokeHit = true; dParry(D, at); return null; }
    if (D.ph === 'feint' && D.fs === 0) { D.done = S.strokeId; S.strokeHit = true; dBounce(D, at, 'fool'); return stop; }
    return null; // his weapon before the slowing, or at rest: nothing (v0.35, amended: no TOO EARLY)
  }
  if (['rush', 'swing', 'feint', 'strike', 'tellK', 'open'].includes(D.ph)) return null; // a sloppy thumb across him in his blow spoils nothing
  D.done = S.strokeId; S.strokeHit = true; dBounce(D, at, 'body'); return stop;
}
function dSparks(x, y, n, col, sp = 300, life = 0.35) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.35 + Math.random() * 0.8); S.parts.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0, max: life * (0.6 + Math.random() * 0.6), col, r: 2.2, g: 500 }); } }
function dRing(x, y, r0, r1, life, col, w = 4) { (S.duel.rings || (S.duel.rings = [])).push({ x, y, r0, r1, life, t: 0, col, w }); }
function dExpose(D, secs, at) { // the night's exposure: the blade flung wide, any stroke begun now is ignored; he does not step in (his blows keep their time)
  const rn = S.rn, e = D.e; rn.exp = rn.expMax = secs; rn.bnc = 0; rn.brace = 0; rn.rel = -1; setFace(e.s); S.exposures = (S.exposures || 0) + 1;
  S.rstep = -e.s * (secs >= 0.7 ? 30 : 16); S.rlean = -e.s * 0.25; snd.clank(); buzz(60); S.hs = T.hitstop.clank; S.shake = Math.max(S.shake, 9);
  dSparks(at.x, at.y, 8, '#a89a92', 240); S.floats.push({ x: at.x, y: at.y, age: 0, max: 0.4, ring: true });
}
function dBounce(D, at, why) {
  const Q = T.duel.expose; D.n.bounce++;
  if (why === 'fool') { D.n.fooled++; dEv(D, 'FOOLED by the feint'); dSay(D, 'FOOLED', 'a'); dExpose(D, Q.fool, at); snd.dfool(); dGuardBack(D); }
  else { dEv(D, 'stroke on his body while he was not open: bounced'); dSay(D, 'NOT OPEN', 'a', 0.9, 4); dExpose(D, Q.body, at); }
}
// ---------- his guard (v0.35): marks over his head; a parry takes one (a PERFECT two), a knife cut one, a blow landed gives one back
function dMarkAt(D, i, n = dGmax(D)) { const M = T.duel.gmark, h = headW(D.e) || [D.e.x, GY - 200]; return [h[0] + (i - (n - 1) / 2) * M.gap, Math.max(VT + M.top, h[1] - headR(D.e) - M.up)]; }
function dMarkOut(D, k) { // k marks go out, the last lit first
  for (let j = 0; j < k && D.guard > 0; j++) { D.guard--; const p = dMarkAt(D, D.guard); dSparks(p[0], p[1], 7, '#ffe9a0', 200, 0.3); D.gfx.push({ i: D.guard, t: 0, out: true }); }
}
function dGuardBack(D) { const m = dGmax(D); if (D.guard > 0 && D.guard < m && !(D.open > 0)) { D.guard++; D.gfx.push({ i: D.guard - 1, t: 0, out: false }); dEv(D, 'his guard: one mark back (' + D.guard + ' of ' + m + ')'); } }
function dParry(D, at) {
  const Q = T.duel, tt = dToBlow(D), perfect = tt <= Q.perfect, les = D.tk === 'lesson', rn = S.rn, e = D.e;
  dEv(D, 'blow ' + D.logName + ': ' + (perfect ? 'PERFECT' : 'PARRIED') + ' ' + Math.round(tt * 1000) + ' ms before it landed');
  if (les) dPass(D, 'parry');
  D.n.parries++; if (perfect) D.n.perfects++; D.rp++;
  dMarkOut(D, perfect ? 2 : 1); const brk = D.guard <= 0;
  if (!D.slow) snd.quiet(0); snd.clang(); if (perfect) snd.ring2(); buzz(25);
  S.hs = brk ? Q.hold.brk : perfect ? Q.hold.perfect : T.hitstop.parry; S.shake = Math.max(S.shake, brk ? 16 : perfect ? 12 : 8); S.flash = Math.max(S.flash, brk ? 0.6 : perfect ? 0.55 : 0.32);
  dSparks(at.x, at.y, brk ? 34 : perfect ? 26 : 16, perfect || brk ? '#ffe9a0' : '#fff4c8', brk ? 560 : 460); dRing(at.x, at.y, 8, brk ? 130 : perfect ? 100 : 70, 0.3, perfect || brk ? '#ffd24a' : '#ffffff', 5);
  S.floats.push({ x: at.x, y: at.y - 14, age: 0, max: 0.25, star: true });
  rn.brace = 0.32; rn.bx = at.x; rn.by = at.y; setFace(e.s); S.rstep = -e.s * 13;
  dCharge(D, perfect ? Q.charge.perfect : Q.charge.parry);
  D.resolved = true;
  if (brk) { D.parried = S.strokeId; dBreak(D, perfect, perfect ? 'a PERFECT parry' : 'a parry'); }
  else { D.done = S.strokeId; if (les) dSay(D, 'AGAIN', 'w', 1.1, 99); else dSay(D, perfect ? 'PERFECT' : 'PARRY', 'w', 0.6, 3); dThrow(D); }
}
function dThrow(D) { // v0.35: his blade knocked away, he is thrown back a long way and slides, then comes again
  const Q = T.duel, e = D.e, cur = D.gd - D.lunge;
  D.gd = cur; D.lunge = 0; D.rf = cur; D.rt = Math.min(Q.edge, cur + Q.throw); D.ph = 'thrown'; D.t = 0; D.puff = 0;
  e.pose = dPose(D, 'thrown'); e.state = 'recover'; e.dka = 0; D.lean = -0.12; dust(e.x, 8, 160, 0.5, 3);
}
function dBreak(D, perfect, why) { // v0.35: his last mark gone: his weapon flung wide, he reels back and is open (open.break, half again for a PERFECT)
  const Q = T.duel, e = D.e, les = dLessonOn(D), cur = D.gd - D.lunge;
  D.nb++; D.n.breaks++; D.cur = { n: D.nb, p: D.rp, secs: Math.round((D.fightT - D.r0) * 10) / 10, side: e.s > 0 ? 'right' : 'left', st: [] }; D.br.push(D.cur);
  dEv(D, 'BREAK ' + D.nb + ': his guard broken by ' + why + ' after ' + D.rp + ' parries, the round ' + D.cur.secs + ' s, he was on the ' + D.cur.side);
  D.guard = 0; D.bs = 0; D.plan = []; buzz(45);
  for (const k of D.kn) if (!k.cut) { k.cut = true; k.t = 0; S.parts.push({ k: 'kn', x: k.x, y: k.y, vx: k.vx * 0.1, vy: -40, life: 0, max: 0.8, g: 900, rot: Math.atan2(k.vy, k.vx), vr: 6, sd: 1 }); } // v0.35.1: a knife still in the air when he breaks falls harmless: it opens and counts nothing
  D.open = 1; D.openT = 0; D.openDur = les ? Q.open.lesson : Q.open.break * (perfect ? Q.perfectK : 1); D.openKind = les ? 'lesson' : 'break'; D.ol = { t: D.fightT, kind: D.openKind };
  D.ph = 'open'; D.t = 0; D.gd = cur; D.rf = cur; D.rt = Math.min(Q.edge, cur + Q.move.reel); D.lunge = 0; D.resolved = true;
  e.pose = dPose(D, 'open'); e.state = 'recover'; e.dka = Q.openKa; D.lean = -0.1;
  S.hs = Math.max(S.hs, Q.hold.brk); S.shake = Math.max(S.shake, 16); dRing(e.x, e.y - 175, 14, 70, 0.9, '#ffd24a', 3); dSay(D, 'WIDE OPEN', 'w', 0.8, 9); dust(e.x, 10, 180, 0.55, 3);
}
function dBreakEnd(D) { // he finds his guard again, full, and crosses to the ronin's other side
  const b = D.cur; dEv(D, 'break ' + D.nb + ' over: ' + (b && b.st.length ? 'struck ' + b.st.join(', ') : 'nothing struck')); if (b && !b.st.length) D.n.unused++;
  D.ol = null; D.open = 0; D.cur = null; D.rp = 0; D.r0 = D.fightT;
  if (D.slow) D.slow.t = Math.max(D.slow.t, T.duel.slow.secs - T.duel.slow.out);
  D.guard = dGmax(D); for (let i = 0; i < D.guard; i++) D.gfx.push({ i, t: -0.08 * i, out: false });
  D.fresh = true; dLeap(D, 'cross');
}
function dCharge(D, v) { if (S.focus >= 1) return; S.focus = Math.min(1, S.focus + v); if (S.focus > 0.999) { S.focus = 1; S.readyAt = now; snd.ready(); buzz(20); } }
function dFly(D, kind, from, v) {
  const n = T.duel.need, before = kind === 'w' ? D.white : D.red, after = Math.min(n, before + v);
  if (kind === 'w') D.white = after; else D.red = after;
  for (let i = 0; i < after - before; i++) D.fly.push({ kind, slot: Math.floor((before + i) / T.duel.bar.per), x: from.x, y: from.y, t: 0, delay: i * 0.12, dur: T.duel.flyDur });
  const prog = Math.max(D.white, D.red), want = prog >= Math.floor(2 * n / 3) ? 3 : prog >= Math.floor(n / 3) ? 2 : 1;
  if (want > D.stage && !D.stageUp && !D.fightUp && !dLessonOn(D)) D.stageUp = want;
}
function dAfter(D, what) { // v0.35: a stroke counted in the break; its last (open.strokes) cuts the break short (a lesson's break as the fight's)
  const Q = T.duel; if (D.cur) D.cur.st.push(what); D.bs++;
  if (D.bs >= Q.open.strokes) { D.openDur = Math.min(D.openDur, D.openT + Q.open.tail); if (D.slow) D.slow.t = Math.max(D.slow.t, Q.slow.secs - Q.slow.out); }
}
function dWhite(D, at, kind, dx, dy) {
  const hand = kind === 'hand', v = hand ? 2 : 1; if (hand) D.n.hand++; else D.n.pole++;
  dEv(D, 'struck ' + (hand ? 'HAND' : 'POLE')); dPass(D, 'white');
  dFly(D, 'w', at, v); snd.ping(); buzz(18); S.hs = T.hitstop.disarm; S.shake = Math.max(S.shake, 4); S.flash = Math.max(S.flash, 0.2);
  const L = Math.hypot(dx, dy) || 1; S.slashes.push({ x: at.x, y: at.y, dx: dx / L, dy: dy / L, age: 0, max: 0.3, len: 50, pale: true });
  dSparks(at.x, at.y, v > 1 ? 14 : 9, '#fff4dc', 260); dRing(at.x, at.y, 6, v > 1 ? 90 : 60, 0.4, DWHITE, 4);
  if (D.openKind === 'lesson') dSay(D, 'MERCY', 'w', 1, 99); else dSay(D, hand ? 'HAND' : 'WEAPON', 'w', 0.6, 3); // v0.35 (amended): the lesson names what the stroke does
  dAfter(D, hand ? 'HAND' : 'POLE'); if (D.white >= T.duel.need) dSpared(D);
}
function dPlateHit(D, z, at, dx, dy) {
  const pl = D.plates[z], les = D.openKind === 'lesson'; D.n.plate++;
  pl.hp = Math.max(0, pl.hp - 1); dPass(D, 'plate');
  if (pl.hp > 0) {
    const k = pl.max - pl.hp;
    dEv(D, 'struck PLATE (' + DZN[z] + '): cracked, ' + pl.hp + ' left');
    snd.dcrack(k); buzz(20 + 10 * k); S.hs = T.duel.hold.crack; S.shake = Math.max(S.shake, 5 + 3 * k); S.flash = Math.max(S.flash, 0.15 + 0.08 * k);
    dSparks(at.x, at.y, 10 + 6 * k, '#ffb090', 320); dRing(at.x, at.y, 4, 46 + 12 * k, 0.3, DRED, 5);
    dSay(D, les ? 'ARMOUR FIRST' : 'CRACK', 'r', les ? 1 : 0.7, les ? 99 : 4);
    dAfter(D, 'PLATE (' + DZN[z] + ') cracked');
    return;
  }
  dEv(D, 'struck PLATE (' + DZN[z] + '): it flies off');
  pl.on = false; D.n.off++;
  const c = dPlates(D.e)[z], m = mix([c.s[0], c.s[1]], [c.s[2], c.s[3]], 0.5), L = Math.hypot(dx, dy) || 1;
  D.fp.push({ z, x: m[0], y: m[1], vx: -D.e.f * (160 + 60 * D.rng()) + dx / L * 120, vy: -420 - 100 * D.rng(), rot: Math.atan2(c.s[3] - c.s[1], c.s[2] - c.s[0]) - Math.PI / 2, vr: (D.rng() < 0.5 ? -1 : 1) * (9 + 5 * D.rng()), t: 0, len: Math.hypot(c.s[2] - c.s[0], c.s[3] - c.s[1]), r: c.r, k: pl.max });
  snd.doff(); buzz(50); S.hs = T.duel.hold.off; S.shake = Math.max(S.shake, 14); S.flash = Math.max(S.flash, 0.45);
  dSparks(at.x, at.y, 34, '#ff6a50', 520); dSparks(at.x, at.y, 16, '#dde3ee', 420); dRing(at.x, at.y, 6, 110, 0.4, DRED, 7); dRing(at.x, at.y, 4, 56, 0.25, '#ffffff', 4);
  dSay(D, les ? 'ARMOUR FIRST' : 'PLATE OFF', 'r', les ? 1 : 0.8, les ? 99 : 4); dAfter(D, 'PLATE (' + DZN[z] + ') off');
}
function dClang(D, z, at) { D.n.clang++; dEv(D, 'stroke on his body under the ' + DZN[z] + ' plate: clang'); snd.tink(); S.shake = Math.max(S.shake, 4); dSparks(at.x, at.y, 8, '#9aa2ad', 240); dRing(at.x, at.y, 4, 34, 0.25, '#9aa2ad', 4); dSay(D, 'ARMOUR FIRST', 'a', 0.9, 4); }
function dRed(D, at, dx, dy) {
  D.n.body++; dEv(D, 'struck BODY (armour was off there)'); dPass(D, 'body');
  const v = 2, L = Math.hypot(dx, dy) || 1; dFly(D, 'r', at, v);
  snd.cut(2); snd.blood(1); buzz(30); S.hs = T.hitstop.kill; S.shake = Math.max(S.shake, 7); S.flash = Math.max(S.flash, 0.25);
  S.slashes.push({ x: at.x, y: at.y, dx: dx / L, dy: dy / L, age: 0, max: 0.3, len: 70, red: true }); splash(at.x, at.y, -dy / L, dx / L, 8, false);
  dSparks(at.x, at.y, 14, '#ff6a50', 330); dRing(at.x, at.y, 6, 62, 0.34, '#ff5a45', 5);
  if (D.openKind === 'lesson') dSay(D, 'THE END', 'r', 1, 99); else dSay(D, 'BODY', 'r', 0.6, 3);
  dAfter(D, 'BODY');
  if (D.red >= T.duel.need) { dEv(D, 'red full: he staggers'); if (D.cur) dEv(D, 'break ' + D.nb + ': struck ' + D.cur.st.join(', ')); D.ph = 'stagger'; D.t = 0; D.plan = []; D.open = 0; D.ol = null; D.cur = null; D.lunge = 0; D.e.pose = dPose(D, 'stagger'); D.e.state = 'recover'; D.lean = 0.06; snd.drum(); dSay(D, 'ONE CUT', 'r', 1.4, 9); }
}
function dKill(D, at, dx, dy) {
  const e = D.e; dEv(D, 'stroke through his body: he FELL');
  D.ph = 'fall'; D.t = 0; D.open = 0; D.kn = []; D.slow = null; S.ts = 1; snd.quiet(0);
  for (let z = 0; z < 3; z++) if (D.plates[z].on) { const c = dPlates(e)[z], m = mix([c.s[0], c.s[1]], [c.s[2], c.s[3]], 0.5); D.plates[z].on = false; D.fp.push({ z, x: m[0], y: m[1], vx: -e.f * 90, vy: -200, rot: 0, vr: 5, t: 0, len: Math.hypot(c.s[2] - c.s[0], c.s[3] - c.s[1]), r: c.r, k: 0 }); }
  e.pose = null; e.state = 'recover'; killFighter(e, at.x, at.y, dx, dy, true, 'cut'); snd.cut(6); buzz(60);
  dEnd(D, 'fell');
}
function dSpared(D) {
  const e = D.e, W_ = weaponOf(e); dEv(D, 'white full: he dropped the pole'); if (D.cur) dEv(D, 'break ' + D.nb + ': struck ' + D.cur.st.join(', '));
  D.ph = 'drop'; D.t = 0; D.open = 0; D.ol = null; D.cur = null; D.kn = []; D.slow = null; S.ts = 1; snd.quiet(0);
  S.parts.push({ k: 'wpn', w: W_.w, pk: W_.pk, fy: W_.fy, len: W_.L, sc: W_.sc, x: W_.c[0], y: W_.c[1], vx: e.f * 40, vy: -140, rot: W_.a, vr: -e.f * 2.5, life: 0, max: 99, g: 900, sticks: false, sy: GY + 6, stuck: false });
  e.dropW = true; snd.mercy(1); snd.clang(); S.flash = Math.max(S.flash, 0.3);
  dEnd(D, 'spared');
}
function dEnd(D, how) {
  D.over = how; D.overT = 0; D.finalT = D.fightT;
  if (how !== 'lost') { const r = duelRec(D.id), won = Math.round(D.fightT * 10) / 10; duelStore(D.id, { [how]: true, best: r.best > 0 ? Math.min(r.best, won) : won }); }
  if (S.story && how !== 'lost') { const road = how === 'spared' ? 'mercy' : 'blood'; if (rdHas('student', road) !== 'seen') rdMake('student', road, (how === 'fell' ? T.duel.end.fellCard : T.duel.end.sparedCard) + T.duel.end.wake); } // v0.45: his confession, or the man who stepped over him
  duelLedger(D, how === 'spared' ? 'spared (he dropped the pole)' : how === 'fell' ? 'fell (he was cut down)' : 'lost (hearts gone)');
}
function duelLost() { // the last heart: the ronin falls as in a night, from the night's own fall
  const D = S.duel; if (D.over) return;
  dEv(D, 'hit: no hearts left'); D.kn = []; D.slow = null; S.ts = 1;
  D.fd = { t: 0, fall: { x: RX + S.rn.x + S.rstep, f: S.rn.face || 1 } }; S.hs = T.dawn.lost.stop; snd.quiet(0);
  dEnd(D, 'lost');
}
function dKnifeCut(D, k) {
  dEv(D, 'knife cut'); k.cut = true; k.t = 0; D.n.cuts++; snd.tink(); buzz(14); S.hs = T.hitstop.kunai; S.shake = Math.max(S.shake, 3);
  const a = Math.atan2(k.vy, k.vx); for (const sd of [-1, 1]) S.parts.push({ k: 'kn', x: k.x, y: k.y, vx: k.vx * 0.15 + sd * 60, vy: -90 + sd * 70, life: 0, max: 0.8, g: 900, rot: a, vr: sd * 14, sd });
  dSparks(k.x, k.y, 10, '#fff4c8', 300); S.floats.push({ x: k.x, y: k.y, age: 0, max: 0.3, star: true });
  dCharge(D, T.duel.charge.knife); if (D.intro === 'knife' || D.intro === 'knife2') dPass(D, 'knifecut');
  if (!['open', 'stagger', 'stage', 'leap', 'crouch'].includes(D.ph) && dLive(D) && D.guard > 0) { // v0.35: a knife cut takes a mark; the last breaks him
    dMarkOut(D, 1); if (D.guard <= 0) { snd.clang(); D.resolved = true; dBreak(D, false, 'a knife cut'); } }
}
function duelSlow(x, y) { // the tap with the shuriken full: time slows and his guard breaks at once (the game's bullet time in look and sound; it marks nobody)
  const D = S.duel;
  if (S.focus < 1 || !dLive(D) || D.slow || !['idle', 'rush', 'swing', 'tellK', 'feint', 'thrown', 'back'].includes(D.ph)) return false;
  S.focus = 0; D.n.spent++; dPass(D, 'tap'); dEv(D, 'charge spent: time slowed'); D.waitTap = false;
  D.slow = { t: 0 }; S.tapFx = { x, y, t: now }; snd.btIn(); snd.quiet(0.6); buzz(30); S.flash = Math.max(S.flash, 0.3);
  dMarkOut(D, D.guard); D.resolved = true; snd.quiet(0.6); dBreak(D, false, 'the shuriken');
  return true;
}
// ---------- his turn
function dPlan(D) {
  const pool = DPLANS[D.stage - 1]; let i = Math.floor(D.rng() * pool.length);
  if (D.strings === 0 && D.stage === 1) i = 0; else if (i === D.lastPlan) i = (i + 1) % pool.length;
  D.lastPlan = i; return pool[i].slice();
}
function dBegin(D, tk) {
  const e = D.e; D.tk = tk; if (!T.duel.blows[tk]) D.logName = tk;
  if (T.duel.blows[tk]) dBlow(D, tk);
  else if (tk === 'feint') dBlow(D, 'chop', true);
  else if (tk === 'knife' || tk === 'knife2') { D.ph = 'tellK'; D.t = 0; D.tdur = Math.max(T.duel.minWind, T.duel.knife.tell * dSpeed(D)); D.thrown = 0; e.pose = dPose(D, 'knife'); e.state = 'recover'; D.lean = 0.03; snd.tell('hop'); }
  else if (tk === 'cross') dLeap(D, 'cross');
  else if (tk === 'leap') { D.ph = 'crouch'; D.t = 0; e.pose = dPose(D, 'crouch'); e.state = 'recover'; snd.tell('hop'); }
}
const dNear = (D, s = D.e.s) => T.duel.near - (s < 0 ? T.duel.nearL : T.duel.nearR), dDist = (D, s = D.e.s) => T.duel.dist - (s < 0 ? T.duel.nearL : T.duel.nearR); // where his swing begins and lands: nearer the ronin on his left, clear of the shuriken
function dBlow(D, name, feint = false) { // v0.35 (amended): every blow a rush at full speed to near, then a swing in slowed time (the window), landing at dist
  const Q = T.duel, c = Q.blows[name], e = D.e, les = name === 'lesson', M = dSpeed(D);
  D.logName = feint ? 'feint' : les ? 'chop' : name; D.bn = name; D.cfg = c; D.feint = feint;
  D.swR = feint ? dFeintT(D) : Math.max(Q.minWind, (les ? Q.lesson.swing[D.seen.parry ? 1 : 0] : Q.swing.real * c.k) * M); D.sr = 0; // the swing's real seconds
  D.wdur = D.swR; D.lead = D.swR; D.hitT = 0;
  const v = Q.move[c.run] / M * (les ? Q.lesson.run : 1);
  D.rf = D.gd; D.rushT = Math.max(0, D.gd - dNear(D)) / v; D.t = 0; D.ringOn = false; D.resolved = false; D.lean = c.lean; D.wf = D.gd; D.fs = 0; D.puff = 0;
  e.state = 'tell'; e.st = 0; e.wt = 1; e.lead = 2; e.dka = 0;
  if (D.rushT > 0) { D.ph = 'rush'; e.pose = dPose(D, 'rush', name); dust(e.x, 5, 110, 0.4, 3); } else dSwing(D);
  if (S.rn.face !== e.s && !S.down && S.rn.exp <= 0) setFace(e.s);
  snd.tell(c.snd);
}
function dSwing(D) { // his blade begins its swing inside reach: the world slows (duelStep) for swR real seconds
  const e = D.e, c = D.cfg; D.ph = D.feint ? 'feint' : 'swing'; D.t = 0; D.sr = 0; D.fs = 0; D.wf = D.gd; D.resolved = false;
  e.pose = dPose(D, D.feint ? 'feint' : 'wind', D.bn); e.state = 'tell'; e.st = 0; e.wt = 1; e.lead = D.feint ? 2 : 0; e.dka = c.ka || 0;
  snd.btIn(); snd.quiet(0.6);
}
function dLeap(D, kind) { // over the ronin to his other side: a cross lands far off, the leap strike lands in reach
  const Q = T.duel, e = D.e; D.ph = 'leap'; D.lk = kind; D.t = 0; D.flipped = false; D.from = RX + e.s * (D.gd - D.lunge); D.bx = D.from; D.lunge = 0;
  D.to = RX - e.s * (kind === 'leap' ? dDist(D, -e.s) : Q.far); e.pose = dPose(D, 'leap'); e.state = 'recover'; e.dka = 0; D.lean = 0.2; snd.whiff(); dust(e.x, 6, 120, 0.4, 3);
}
function dKnife(D, hi) { // a blade leaves his fist toward the ronin
  const e = D.e, F = handW(e) || [e.x, e.y - 100], ty = GY - [62, 118, 22][hi], dx = RX - F[0], dy = ty - F[1], n = Math.hypot(dx, dy) || 1, v = T.duel.knife.v[D.stage - 1] / (D.intro ? T.duel.knife.intro : 1);
  D.n.thrown++; D.kn.push({ x: F[0], y: F[1], vx: dx / n * v, vy: dy / n * v, cut: false, t: 0 }); snd.throw(); dRing(F[0], F[1], 4, 30, 0.2, '#ffffff', 3);
}
function dHit(D, why) { // a blow or a knife lands
  if (D.over) return;
  const nm = why === 'knife' ? 'knife' : 'blow ' + D.logName, e = D.e;
  if (dSoft(D)) { dEv(D, nm + ': HIT (practice, no heart lost)'); dSay(D, why === 'knife' ? 'CUT IT' : 'TOO LATE', 'a');
    S.hurtT = 0.35; S.shake = Math.max(S.shake, 8); S.hs = 0.06; S.redFlash = 0.3; snd.thud(0.4); S.rn.stag = 0.42; setFace(e.s); return; }
  if (S.inv > 0) return;
  D.n.hits++; dEv(D, nm + ': HIT, hearts left ' + (S.lives - 1));
  hurt(e.s);
}
function duelStep(dtR) {
  const D = S.duel, Q = T.duel, e = D.e;
  if (rdDue() && D.overT >= S.rd.at) { D.overT = S.rd.at; rdStep(dtR); return; } // v0.45: after the card, before its buttons
  if (D.slow) { const sl = Q.slow; D.slow.t += dtR; if (D.slow.t >= sl.secs) { D.slow = null; snd.quiet(0); S.ts = 1; } else S.ts = lerp(1, sl.speed, clamp(D.slow.t / sl.ramp, 0, 1)) * (D.slow.t > sl.secs - sl.out ? lerp(1, 1 / sl.speed, 1 - (sl.secs - D.slow.t) / sl.out) : 1); }
  else S.ts = 1;
  if (dSwingOn(D) || D.kn.some((k) => !k.cut && Math.abs(k.x - RX) < Q.knife.near)) S.ts = Math.min(S.ts, Q.swing.slow); // v0.35 (amended): his swing and a knife nearing him in slowed time
  const dt = dtR * S.ts;
  if (D.over) D.overT += dtR; else D.fightT += dtR; // v0.35 (amended): the fight's clock is real time (slowed swings count as the player lives them)
  if (D.fd) { D.fd.t += dtR; fallPose(D.fd); fx(dt); dFx(D, dt); return; }
  if (D.over === 'spared' || D.over === 'fell') { const u = D.overT - Q.end.sheathe; if (u > 0) { dawnSheathe(u * T.dawn.sheRate); if (u * T.dawn.sheRate >= SHEATHE_CLICK && !D.click) { D.click = true; snd.sheath(); } } else updRonin(dtR); }
  else updRonin(dtR);
  if (S.inv > 0) S.inv -= dtR; if (S.hurtT > 0) S.hurtT -= dtR;
  if (D.open > 0) { D.openT += dt; if (D.openT >= D.openDur) D.open = 0; }
  if (D.armP && (D.armP.id !== S.strokeId || !S.down)) { const q = D.armP; D.armP = null; if (D.done !== q.id && !D.over) dClang(D, q.z, q); } // the armour's ring, once the stroke that crossed it met nothing else
  for (const k of D.kn) { // the knives in the air
    if (k.cut) { k.t += dt; continue; }
    k.x += k.vx * dt; k.y += k.vy * dt; k.t += dt;
    if (dLive(D) && Math.abs(k.x - RX) < Q.knife.reach) { k.cut = true; k.t = 9; dHit(D, 'knife'); }
    else if (k.x < VL - 60 || k.x > VR + 60) { k.cut = true; k.t = 9; }
  }
  D.kn = D.kn.filter((k) => !(k.cut && k.t > 0.6));
  dTurn(D, dt, dtR);
  if (dSwingOn(D)) S.ts = Math.min(S.ts, Q.swing.slow); // a swing begun this frame is slowed from this frame on
  dPlace(D);
  if (dt > 1e-4) { D.vx = (e.x - D.lx) / dt; D.lx = e.x; }
  if (D.xf && S.rn.face === e.s) D.xf = false;
  if (!D.over && (!S.down || D.xf) && S.rn.face !== e.s && S.rn.fcool <= 0 && S.rn.exp <= 0) { setFace(e.s); S.rn.fcool = 0.3; D.xf = false; } // he faces the man (after a cross, a held thumb does not stop it)
  fx(dt); dFx(D, dt);
}
function dFx(D, dt) {
  for (const f of D.fp) { f.t += dt; f.vy += 1100 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; if (f.y > GY + 4) { f.y = GY + 4; f.vy *= -0.35; f.vx *= 0.6; f.vr *= 0.5; } }
  D.fp = D.fp.filter((f) => f.t < 2.4);
  if (D.rings) { for (const r of D.rings) r.t += dt; D.rings = D.rings.filter((r) => r.t < r.life); }
  for (const g of D.gfx) g.t += dt; D.gfx = D.gfx.filter((g) => g.t < 0.45);
  if (D.word) { D.word.t += dt; if (D.word.t > D.word.life) D.word = null; }
  for (const f of D.fly) { f.t += dt; if (!f.done && f.t >= f.delay + f.dur) { f.done = true; const q = dSlot(f.kind, f.slot); dRing(q[0], q[1], 4, 22, 0.35, f.kind === 'w' ? DWHITE : DRED, 3); snd.tink(); } }
  D.fly = D.fly.filter((f) => !f.done);
  D.stageK += (D.stage - 1 - D.stageK) * Math.min(1, dt * 1.4); D.pin = Math.min(1, D.pin + dt * 1.6); D.hush = Math.max(0, D.hush - dt);
}
function dPace(D, dt) { // between blows he never stands: he paces his ground, a few steps in and out
  const Q = T.duel, M = Q.move, d = D.pt - D.gd, v = M.pace * dt;
  if (Math.abs(d) <= v) { D.gd = D.pt; D.pt = D.pt >= Q.far ? Q.far - M.paceW : Q.far + M.paceW / 2; } else D.gd += Math.sign(d) * v;
  D.e.pose = dPose(D, 'pace');
}
function dTurn(D, dt, dtR = dt) { // his phases, the pose each gives his painting, his weapon's angle, his distance from the ronin (gd)
  const Q = T.duel, e = D.e, G = Q.gap, M = Q.move; e.st += dt; D.t += dt; D.stepT += dt;
  D.sy += (1 - D.sy) * Math.min(1, dt * 12); if (D.ph !== 'leap' && D.ph !== 'stage') D.dy += (0 - D.dy) * Math.min(1, dt * 14);
  const back = () => { D.lunge += (0 - D.lunge) * Math.min(1, dt * 10); }, ka = (to, r) => { e.dka += (to - e.dka) * Math.min(1, dt * r); };
  switch (D.ph) {
    case 'idle': back(); ka(0, 9); D.lean = 0; e.state = 'recover';
      if (D.gd > Q.far) { D.gd = Math.max(Q.far, D.gd - Math.max(M.pace, (D.gd - Q.far) / Math.max(0.05, D.gap)) * dt); e.pose = dPose(D, 'pace'); } else dPace(D, dt); // thrown past his ground, he steps back in to it before his next rush (so it begins inside the view, clear of the pause button and the shuriken)
      D.waitTap = !D.seen.tap && S.focus >= 1 && !D.slow && !D.over; if (D.waitTap) break;
      D.gap -= dt;
      if (D.gap <= 0 && !D.over) {
        if (D.plan.length === 0 && dLessonOn(D) && D.lesN >= Q.lesson.tries) dMoveOn(D);
        if (D.plan.length === 0 && (D.stageUp || D.fightUp)) { D.ph = 'stage'; D.t = 0; D.stageStep = 0; D.sf = D.gd; e.pose = dPose(D, 'stage'); break; }
        if (D.plan.length === 0) { D.intro = null; if (dLessonOn(D)) { D.plan = ['lesson']; D.lesN++; } else { D.plan = dPlan(D); D.strings++; } }
        let tk = D.plan.shift();
        if (D.fresh && (tk === 'cross' || tk === 'leap')) { if (tk === 'leap' && D.plan.length) D.plan.splice(1, 0, 'leap'); tk = D.plan.shift() || 'chop'; } // after a break his first blow comes from the side he crossed to
        D.fresh = false;
        if (DNEW.includes(tk) && !D.seen[tk]) { dPass(D, tk); D.intro = tk; D.plan = []; dEv(D, 'new move, shown alone and slower: ' + tk); dSay(D, DNAME[tk], 'w', 1.4, 9); }
        dBegin(D, tk);
      } break;
    case 'rush': { const c = D.cfg, k = D.rushT > 0 ? clamp(D.t / D.rushT, 0, 1) : 1; D.gd = lerp(D.rf, dNear(D), k); back(); ka(0, 6); e.pose = dPose(D, 'rush', D.bn);
      if (c.run === 'run') D.dy = M.bob * Math.abs(Math.sin(D.t * 15));
      if ((D.puff -= dt) <= 0) { D.puff = c.run === 'slide' ? 0.06 : 0.12; dust(e.x - e.f * 10, 2, 70, 0.35, 2.5); }
      if (k >= 1) dSwing(D); break; }
    case 'swing': { const c = D.cfg; D.sr += dtR; const k = clamp(D.sr / D.swR, 0, 1); // real time: the swing lasts swR whatever the slowing
      D.gd = lerp(D.wf, dDist(D), k); D.lunge = lerp(0, c.lunge * 0.5, ease(k)); e.dka = lerp(c.ka || 0, c.kaS || 0, ease(clamp((k - 0.15) / 0.85, 0, 1))); e.st = k;
      if (k >= 1) { D.resolved = true; snd.quiet(0); D.ph = 'strike'; D.t = 0; e.pose = dPose(D, 'strike'); e.state = 'strike'; e.st = 0; e.done = true; e.dka = c.kaS || 0; snd.whiff(); dHit(D, 'blow'); } break; }
    case 'strike': { const c = D.cfg; D.lunge = lerp(D.lunge, c.lunge, easeOut(D.t / 0.08));
      if (D.t >= Q.strikeRest) { D.ph = 'back'; D.t = 0; D.gd -= D.lunge; D.lunge = 0; D.rf = D.gd; e.state = 'recover'; D.lean = 0; } break; }
    case 'back': D.gd = lerp(D.rf, Q.far, ease(D.t / M.back)); ka(0, 9); e.pose = dPose(D, 'back'); if (D.t >= M.back) { D.ph = 'idle'; D.gap = Q.again; D.pt = Q.far - M.paceW; } break;
    case 'thrown': D.gd = lerp(D.rf, D.rt, easeOut(D.t / M.throwT)); ka(0, 9); if ((D.puff -= dt) <= 0) { D.puff = 0.05; dust(e.x, 2, 90, 0.4, 3); }
      if (D.t >= M.throwT) { D.ph = 'idle'; D.gap = Q.again; D.lean = 0; D.pt = Q.far - M.paceW; } break;
    case 'open': D.gd = lerp(D.rf, D.rt, easeOut(D.t / M.reelT)); back(); ka(Q.openKa, 14); if (!(D.open > 0)) { D.lean = 0; dBreakEnd(D); } break;
    case 'stagger': back(); ka(Q.staggerKa, 6); D.sy = 0.95; break;
    case 'feint': { const F = Q.feint, Sp = dSpeed(D);
      if (D.fs === 0) { D.sr += dtR; const k = clamp(D.sr / D.swR, 0, 1), c = D.cfg; D.gd = lerp(D.wf, dDist(D), k * 0.6); e.dka = lerp(c.ka || 0, c.kaS || 0, F[3] * ease(k)); e.st = k; // a swing that stops short
        if (k >= 1) { D.fs = 1; D.t = 0; D.hf = D.gd; snd.quiet(0); e.pose = dPose(D, 'hitch'); e.state = 'recover'; D.lean = -0.05; snd.tell('hop'); } }
      else { D.gd = lerp(D.hf, D.hf + F[2], easeOut(D.t / (F[1] * Sp))); if (D.t >= F[1] * Sp) dBlow(D, 'chopF'); } break; }
    case 'tellK': back(); dPace(D, dt); if (D.thrown === 0 && D.t >= D.tdur) { D.thrown = 1; dKnife(D, D.tk === 'knife2' ? 1 : 0); D.k2 = Q.knife.second; }
      if (D.thrown === 1 && D.tk === 'knife2' && D.t >= D.tdur + D.k2) { D.thrown = 2; dKnife(D, 2); }
      if (D.t >= D.tdur + (D.tk === 'knife2' ? Q.knife.after2 : Q.knife.after)) { D.ph = 'idle'; D.t = 0; D.gap = Q.again; D.lean = 0; } break;
    case 'crouch': D.sy = 0.88; D.lean = 0.02; D.gd += M.pace * 0.5 * dt; if (D.t >= Q.leap.crouch * dSpeed(D)) dLeap(D, 'leap'); break;
    case 'leap': { const L = Q.leap, secs = D.lk === 'cross' ? L.cross : L.secs, k = clamp(D.t / secs, 0, 1); D.bx = lerp(D.from, D.to, ease(k)); D.dy = L.h * 4 * k * (1 - k);
      if (k >= 0.5 && !D.flipped) { D.flipped = true; e.s = -e.s; e.f = -e.s; }
      if (k >= 1) { D.gd = Math.abs(D.to - RX); D.dy = 0; D.ph = 'idle'; D.gap = D.lk === 'leap' ? 0 : G.land; D.pt = Q.far - M.paceW; e.pose = dPose(D, 'pace'); D.lean = 0; D.sy = 0.9; dust(D.to, 8, 100, 0.5, 3); S.shake = Math.max(S.shake, 4); snd.step();
        D.xf = true; if (S.rn.exp <= 0) { setFace(e.s); S.rn.fcool = 0.3; D.xf = false; } // the ronin turns to him as he lands, a thumb down or not
        if (D.lk === 'leap') D.plan.unshift('chopQ'); } break; }
    case 'stage': { const t = D.t, st = Q.stageBeat; // he steps back to his far ground, a beat of stillness, the moon's strokes, he comes again
      if (D.stageStep === 0) { D.gd = lerp(D.sf, Q.far, ease(t / st[0])); if (t >= st[0]) { D.stageStep = 1; D.t = 0; D.hush = st[1];
        if (D.fightUp) { D.fightUp = false; D.white = 0; D.red = 0; D.fly = []; D.stage = 1; D.stageUp = 0; D.strings = 0; D.lastPlan = -1; D.pin = 0; D.nb = 0; D.br = []; D.r0 = D.fightT; // v0.30.1: the lessons end; the fight starts from empty bars, his plates on again
          D.plates = T.duel.plates.map((hp) => ({ on: true, hp, max: hp, cr: duelCracks() })); dEv(D, 'the lessons end: the fight begins, the bars emptied'); }
        else { D.stage = D.stageUp; D.stageUp = 0; dEv(D, 'stage ' + D.stage + ' reached (he speeds up)'); }
        D.guard = dGmax(D); for (let i = 0; i < D.guard; i++) D.gfx.push({ i, t: -0.08 * i, out: false });
        snd.dstage(); S.flash = Math.max(S.flash, 0.3); dRing(RX, T.duel.mark[1] + 14, 10, 260, 1, '#ffb09a', 4); } }
      else if (t >= st[1]) { D.ph = 'idle'; D.gap = G.land; D.plan = []; D.pt = Q.far - M.paceW; } break; }
    case 'drop': { const u = ease(D.t / Q.end.kneel); D.sy = lerp(1, Q.end.bow[0], u); D.lean = lerp(0, Q.end.bow[1], u); if (D.t > Q.end.kneel + Q.end.hold) { D.ph = 'leave'; D.t = 0; e.pose = dPose(D, 'leave'); e.f = e.s; } break; }
    case 'leave': D.sy = 1; D.lean = 0; D.gd += Q.end.walk * dt; e.pose = dPose(D, 'leave'); D.fade = Math.max(0, 1 - D.t / Q.end.fade); break;
  }
}
// ---------- the export (v0.30.1): every try two lines (its header, its totals); only the latest keeps its blow-by-blow lines, at most ledger[1],
// in the room the ledger has left; the duel's lines never more than ledger[0]; no line that is not the duel's is removed, moved or rewritten
function dPick(log, k) { // k lines of the try's log: all if they fit; else what was struck, the hits, the stages and the end first, spread over the fight
  if (log.length <= k) return log; if (k <= 1) return [];
  const want = k - 1, idx = log.map((_, i) => i), key = idx.filter((i) => /struck|HIT|stage|full|FELL|lessons end|FOOLED|BREAK/.test(log[i])), rest = idx.filter((i) => !key.includes(i));
  const spread = (a, m) => (m <= 0 ? [] : m === 1 ? [a[a.length - 1]] : Array.from({ length: m }, (_, j) => a[Math.round(j * (a.length - 1) / (m - 1))]));
  const got = key.length >= want ? spread(key, want) : [...key, ...spread(rest, want - key.length)];
  return [`(${log.length - want} of ${log.length} lines left out)`, ...got.sort((a, b) => a - b).map((i) => log[i])];
}
function duelLedger(D, res) {
  const n = D.n, L = EN.ledger, [all, most] = T.duel.ledger, isD = (x) => /^duel/.test(x.k);
  let es = L.entries.filter((x) => x.k !== 'duel_line'); // the tries before keep their two lines
  const lines = () => Math.min(most, D.log.length, Math.max(0, L.cap - es.length - 2)), held = () => es.filter(isD).length;
  while (held() + 2 + lines() > all || es.length + 2 > L.cap) { // the oldest try's two lines give way first
    const i = es.findIndex((x) => x.k === 'duel'); if (i < 0) break; const j = es.findIndex((x, q) => q > i && x.k === 'duel_totals'); es = es.filter((_, q) => q !== i && q !== j); }
  if (es.length !== L.entries.length) EN.save.set('__ledger', { entries: es });
  const ev = dPick(D.log, lines());
  L.add('duel', { try: D.tries, end: res, stage: D.stage, secs: Math.round(D.fightT * 10) / 10, hearts: Math.max(0, S.lives), white: D.white, red: D.red, view: `${EN.w}x${EN.h}`,
    breaks: D.br.length }); // v0.35.1: a count only; each break's side, parries, length and strokes are in the duel_lines (the engine cuts a long field at 80 characters)
  for (const l of ev) L.add('duel_line', l[0] === '(' ? { at: '', what: l } : { at: l.slice(0, 7).trim(), what: l.slice(8) });
  L.add('duel_totals', { parries: n.parries, perfect: n.perfects, breaks: n.breaks, hand: n.hand, pole: n.pole, plates: n.plate, off: n.off, body: n.body, clangs: n.clang, unused: n.unused, missed: n.misses, hits: n.hits, early: n.early, fooled: n.fooled, knives: n.cuts, thrown: n.thrown, bounced: n.bounce, spent: n.spent });
}
// ---------- the picture
const dSlot = (kind, i) => { const M = T.duel.bar; return [kind === 'w' ? RX - M.mid - i * M.gap : RX + M.mid + i * M.gap, M.y]; };
const PLB = [[134, 89, 759, 834], [179, 67, 656, 887], [152, 65, 718, 907]]; // v0.39: each plate painting's box on its canvas (x, y, w, h; Art Pack 56)
const dPlateSc = (c, d, len) => { const Q = T.duel.plateArt, B = PLB[d]; return Math.min(2 * c.r * Q.w / B[2], (len + 2 * c.r) * Q.h / B[3]); }; // stage units per plate canvas pixel
function dPlatePaint(c, d, len) { // v0.39: his plate's painting, its middle on the capsule's, hanging along it, as large as fits the capsule (plateArt)
  const Q = T.duel.plateArt, B = PLB[d], A = ART.im['plate-' + DZN[d]], dd = dPlateSc(c, d, len) * DS;
  const x = (A.x0 - B[0] - B[2] / 2) * dd, y = (A.y0 - B[1] - B[3] / 2) * dd;
  cx.save(); cx.scale((S.duel ? S.duel.e.f : 1) / DS, 1 / DS);
  if (Q.rim) { const rc = pre(A, dd, Q.rimCol), o = Q.rim * DS; for (const [ox, oy] of [[o, 0], [-o, 0], [0, o], [0, -o]]) cx.drawImage(rc, x + ox, y + oy); }
  cx.drawImage(pre(A, dd), x, y); cx.restore();
}
function dPlateDraw(c, a, d, k, ghost) { // a lacquered plate along its capsule (a at its top): a shoulder guard of lames, a breastplate, a thigh guard; v0.39: painted
  const ang = Math.atan2(c.s[3] - c.s[1], c.s[2] - c.s[0]) - Math.PI / 2, len = Math.hypot(c.s[2] - c.s[0], c.s[3] - c.s[1]), w = c.r, h = len / 2 + c.r * 0.55;
  cx.save(); cx.translate((c.s[0] + c.s[2]) / 2, (c.s[1] + c.s[3]) / 2); cx.rotate(ang); cx.globalAlpha *= a;
  if (ART.plates.ok) dPlatePaint(c, d, len);
  else dPlateCode(w, h, d);
  if (k > 0 && !ghost) { cx.save(); cx.shadowColor = '#ff5a40'; cx.shadowBlur = 6 * DS; cx.lineCap = 'round'; cx.lineJoin = 'round';
    const cr = S.duel ? S.duel.plates[d].cr : duelCracks();
    for (let i = 0; i < Math.min(3, k + (k > 1 ? 1 : 0)); i++) { const sc = 0.7 + 0.35 * k; cx.strokeStyle = '#ffe2cc'; cx.lineWidth = Math.max(1, w * (0.06 + 0.03 * k)); cx.beginPath(); cr[i].forEach((q, j) => { const x = q[0] * w * sc * 1.3, y = q[1] * h * sc * 1.3; if (j) cx.lineTo(x, y); else cx.moveTo(x, y); }); cx.stroke(); }
    cx.restore(); }
  cx.restore();
}
function dPlateCode(w, h, d) { // v0.35's drawn plate (the painting's fallback)
  const lac = '#1c1a26', rim = '#e2d6c0', lace = '#9b2a2e', mt = d === 1 ? 0.92 : 0.86;
  cx.fillStyle = lac; cx.beginPath();
  if (d === 0) { cx.moveTo(-w * 0.8, -h); cx.quadraticCurveTo(0, -h - w * 0.3, w * 0.8, -h); cx.lineTo(w, h); cx.quadraticCurveTo(0, h + w * 0.25, -w, h); }
  else if (d === 1) { cx.moveTo(-w * 0.95, -h * 0.85); cx.quadraticCurveTo(0, -h * 1.08, w * 0.95, -h * 0.85); cx.quadraticCurveTo(w * 1.05, h * 0.2, w * 0.82, h); cx.quadraticCurveTo(0, h * 1.1, -w * 0.82, h); cx.quadraticCurveTo(-w * 1.05, h * 0.2, -w * 0.95, -h * 0.85); }
  else { cx.moveTo(-w * 0.75, -h); cx.lineTo(w * 0.75, -h); cx.lineTo(w, h); cx.quadraticCurveTo(0, h + w * 0.2, -w, h); }
  cx.closePath(); cx.fill(); cx.strokeStyle = rim; cx.lineWidth = Math.max(1.2, w * 0.1); cx.stroke();
  const rows = d === 1 ? 4 : 3; cx.lineWidth = Math.max(0.8, w * 0.05);
  for (let i = 1; i <= rows; i++) { const y = -h + 2 * h * i / (rows + 1), ww = w * (d === 1 ? mt : 0.75 + 0.2 * i / rows); cx.strokeStyle = 'rgba(226,214,192,0.35)'; cx.beginPath(); cx.moveTo(-ww, y); cx.lineTo(ww, y); cx.stroke();
    cx.fillStyle = lace; for (let j = -2; j <= 2; j++) disc(j * ww * 0.38, y + 1.2, Math.max(0.9, w * 0.06)); }
}
function duelWorld() { // the man, his plates, the tells, the knives, the teaching marks: drawn among the men
  const D = S.duel, e = D.e, Q = T.duel;
  if (!(D.ph === 'leave' && D.fade <= 0) && !e.dead) {
    cx.save(); cx.globalAlpha = D.fade;
    let ox = 0; if (D.ph === 'swing' && D.swR - D.sr < 0.2) ox = Math.sin(now * 90) * 1.2; if (D.ph === 'feint' && D.fs === 0) ox = Math.sin(now * 50) * 1;
    cx.fillStyle = `rgba(5,5,12,${0.42 * (1 - D.dy / 300)})`; cx.beginPath(); cx.ellipse(e.x, GY + 3, 30 * K, 5 * K, 0, 0, 7); cx.fill();
    dStreaks(D);
    cx.translate(e.x + ox, e.y); cx.rotate(D.lean * -e.f); cx.scale(1, D.sy); cx.translate(-e.x, -e.y);
    if (D.ph === 'stagger') { cx.shadowColor = `rgba(255,50,40,${0.6 + 0.4 * Math.sin(now * 9)})`; cx.shadowBlur = 16 * DS; } else if (D.open > 0) { cx.shadowColor = 'rgba(255,240,220,0.7)'; cx.shadowBlur = 12 * DS; }
    drawFig(e); cx.shadowBlur = 0;
    const pl = dPlates(e); for (let z = 0; z < 3; z++) if (D.plates[z].on) dPlateDraw(pl[z], D.pin, z, D.plates[z].max - D.plates[z].hp);
    cx.restore();
  }
  if (dLive(D) && D.ph !== 'stagger' && !e.dead) dGuardDraw(D);
  for (const f of D.fp) { cx.save(); cx.globalAlpha = clamp((2.4 - f.t) / 0.6, 0, 1); cx.translate(f.x, f.y); cx.rotate(f.rot); dPlateDraw({ s: [0, -f.len / 2, 0, f.len / 2], r: f.r }, 1, f.z, f.k, true); cx.restore(); }
  if (dLive(D)) dTells(D);
  for (const k of D.kn) dKnifeDraw(k);
  dTeach(D);
  if (D.rings) for (const r of D.rings) { const k = r.t / r.life; cx.strokeStyle = r.col; cx.globalAlpha = 1 - k; cx.lineWidth = r.w * (1 - k) + 1; cx.beginPath(); cx.arc(r.x, r.y, lerp(r.r0, r.r1, easeOut(k)), 0, 7); cx.stroke(); cx.globalAlpha = 1; }
  if (D.fd) drawFallSword(D.fd);
}
function dStreaks(D) { // v0.35: his speed drawn behind him: a few pale streaks when he rushes, is thrown or leaps
  const e = D.e, v = Math.abs(D.vx); if (v < 150) return;
  const k = clamp((v - 150) / 500, 0, 1), dir = Math.sign(D.vx), L = 30 + 90 * k;
  cx.save(); cx.lineCap = 'round';
  for (const [a, f] of [[0.3, 0.5], [0.14, 1]]) { cx.strokeStyle = `rgba(246,226,205,${a * k})`; cx.lineWidth = 1.6; cx.beginPath(); // two passes, the near half brighter: one path each
    for (const [h, o] of [[40, 34], [105, 46], [160, 30], [72, 58]]) { const x0 = e.x - dir * o, y = e.y - h * K; cx.moveTo(x0 - dir * L * (f - 0.5), y); cx.lineTo(x0 - dir * L * f, y); }
    cx.stroke(); }
  cx.restore();
}
function dGuardDraw(D) { // v0.35: his guard over his head: a lit mark for each left, each going out with a flash
  const Q = T.duel, M = Q.gmark, n = dGmax(D);
  cx.save();
  for (let i = 0; i < n; i++) {
    const [x, y] = dMarkAt(D, i, n), on = i < D.guard, r = M.r, fl = D.gfx.find((g) => g.i === i && g.t >= 0);
    cx.beginPath(); cx.moveTo(x, y - r * 1.3); cx.lineTo(x + r, y); cx.lineTo(x, y + r * 1.3); cx.lineTo(x - r, y); cx.closePath();
    cx.fillStyle = 'rgba(10,7,9,0.75)'; cx.lineWidth = 3.4; cx.strokeStyle = 'rgba(10,7,9,0.75)'; cx.stroke();
    if (on) { cx.fillStyle = '#ffe2a8'; cx.fill(); }
    else { cx.fill(); cx.strokeStyle = 'rgba(255,226,168,0.4)'; cx.lineWidth = 1.2; cx.stroke(); }
    if (fl) { const u = fl.t / 0.45; cx.strokeStyle = fl.out ? `rgba(255,240,200,${1 - u})` : `rgba(255,214,140,${1 - u})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, r + 2 + (fl.out ? 14 : 8) * easeOut(u), 0, 7); cx.stroke(); }
  }
  cx.restore();
}
function dKnifeDraw(k) {
  const a = Math.atan2(k.vy, k.vx), L = Math.hypot(k.vx, k.vy) || 1, ux = k.vx / L, uy = k.vy / L;
  if (k.cut) return;
  line([[k.x - ux * 42, k.y - uy * 42], [k.x - ux * 6, k.y - uy * 6]], 5, 'rgba(255,255,255,0.22)'); line([[k.x - ux * 34, k.y - uy * 34], [k.x - ux * 6, k.y - uy * 6]], 1.4, 'rgba(255,255,255,0.8)');
  glow(k.x + ux * 6, k.y + uy * 6, 14, 0.55 + 0.3 * Math.sin(now * 30));
  cx.save(); cx.translate(k.x, k.y); cx.rotate(a); cx.strokeStyle = BLK; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-11, 0); cx.lineTo(0, 0); cx.stroke(); cx.beginPath(); cx.arc(-13.6, 0, 3.2, 0, 7); cx.lineWidth = 1.8; cx.stroke(); cx.restore();
  kunaiLit(k.x, k.y, a, 1.6, 0.6, 0.5 + 0.5 * Math.sin(now * 40));
}
function dTells(D) { // the window ring closing on his blade, gold when it is nearly closed; the low sweep's line; the thrust's aim; the knife's glint
  const e = D.e, Wp = fWeapon(e); if (!Wp) return;
  const sp = steelPts(Wp), tip = sp[sp.length - 1], c = D.cfg;
  if ((D.ph === 'swing' || D.ph === 'rush') && c) { const k = D.ph === 'rush' ? 0.3 * clamp(D.t / (D.rushT || 1), 0, 1) : 0.3 + 0.7 * clamp(D.sr / D.swR, 0, 1); // v0.35: from the rush's start
    if (c.tell === 'aim') { cx.save(); cx.setLineDash([10, 8]); cx.strokeStyle = `rgba(255,70,60,${0.25 + 0.55 * k})`; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(tip[0], tip[1]); cx.lineTo(RX, GY - 60); cx.stroke(); cx.restore(); }
    if (c.tell === 'low') { const g = cx.createLinearGradient(e.x, 0, RX, 0); g.addColorStop(0, `rgba(255,170,90,${0.15 + 0.5 * k})`); g.addColorStop(1, 'rgba(255,170,90,0)'); cx.strokeStyle = g; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(e.x, GY - 2); cx.lineTo(RX, GY - 2); cx.stroke(); }
  }
  if (dInWindow(D)) {
    const tt = dToBlow(D), tot = D.lead + D.hitT, kk = clamp(tt / tot, 0, 1), big = dSoft(D), r = big ? 16 + 74 * kk : 12 + 44 * easeOut(kk), perfect = tt <= T.duel.perfect;
    cx.save(); cx.globalCompositeOperation = 'lighter';
    if (big) { line([mix(Wp.g, tip, 0.15), tip], 11, `rgba(255,255,255,${0.35 + 0.25 * Math.sin(now * 24)})`); }
    cx.lineWidth = perfect ? 7 : big ? 5 : 3.5; cx.strokeStyle = perfect ? 'rgba(255,214,90,0.95)' : `rgba(255,255,255,${0.45 + 0.4 * (1 - kk)})`; cx.beginPath(); cx.arc(tip[0], tip[1], r, 0, 7); cx.stroke();
    if (perfect) { cx.fillStyle = 'rgba(255,214,90,0.35)'; disc(tip[0], tip[1], 14); }
    cx.restore();
  }
  if (D.ph === 'tellK') { const F = Wp.g, k = clamp(D.t / D.tdur, 0, 1); cx.save(); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = `rgba(255,255,255,${0.25 + 0.6 * k})`; disc(F[0], F[1], (10 + 8 * Math.sin(now * 30)) * (0.5 + k)); line([[F[0] - 22, F[1]], [F[0] + 22, F[1]]], 2, `rgba(255,255,255,${0.5 * k})`); line([[F[0], F[1] - 22], [F[0], F[1] + 22]], 2, `rgba(255,255,255,${0.5 * k})`); cx.restore(); }
  if (D.ph === 'crouch') { const k = clamp(D.t / 0.4, 0, 1); cx.strokeStyle = `rgba(190,225,255,${0.3 + 0.5 * k})`; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(e.x, GY + 2, 40 + 30 * k, 7, 0, 0, 7); cx.stroke(); }
}
function dGhost(a, b, col, al) { // a ghost stroke drawn over and over: where the thumb should go
  const k = (now * 1.3) % 1, u = ease(clamp(k * 1.3, 0, 1)), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), fade = k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1;
  cx.save(); cx.globalAlpha = al * fade; cx.setLineDash([8, 7]); cx.strokeStyle = col; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(x, y); cx.stroke(); cx.setLineDash([]);
  cx.fillStyle = col; cx.shadowColor = col; cx.shadowBlur = 10 * DS; disc(x, y, 8); cx.restore();
}
const dAcross = (p, q, along, half) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], m = [p[0] + u[0] * along, p[1] + u[1] * along]; return [[m[0] + u[1] * half, m[1] - u[0] * half], [m[0] - u[1] * half, m[1] + u[0] * half]]; };
function dTeach(D) { // the lessons' marks: white on his hand and weapon, red on his plates and where one is gone; ghost strokes; the pips flying to the bars
  const e = D.e, les = dLessonOn(D), pu = 0.7 + 0.3 * Math.sin(now * 9);
  if (dLive(D) && D.open > 0 && (les || D.slow || D.openKind === 'break')) {
    const Wp = fWeapon(e), h = handW(e), pl = dPlates(e), anyOn = D.plates.some((q) => q.on);
    const needW = !(D.seen.white && les), needP = !(dHas(D, 'plate') && les) && anyOn && !bluntWorn(), needB = (dHas(D, 'plate') || !anyOn) && !(dHas(D, 'body') && les) && !bluntWorn();
    if (Wp && h) { cx.save(); cx.globalAlpha = needW ? 1 : 0.35; cx.strokeStyle = DWHITE; cx.lineWidth = 3; cx.setLineDash([6, 6]); cx.beginPath(); cx.arc(h[0], h[1], dHandR(D) + 8 + 3 * pu, 0, 7); cx.stroke(); cx.setLineDash([]);
      const po = fPole(Wp); if (po) { cx.shadowColor = DWHITE; cx.shadowBlur = 10 * DS; line([[po.s[0], po.s[1]], [po.s[2], po.s[3]]], 7, `rgba(255,244,220,${0.3 + 0.25 * pu})`); } cx.restore(); }
    for (let z = 0; z < 3; z++) { const c = pl[z], on = D.plates[z].on; cx.save(); cx.globalAlpha = on ? (needP ? 1 : 0.35) : (needB ? 1 : 0.3); cx.strokeStyle = DRED; cx.lineWidth = 3; cx.shadowColor = DRED; cx.shadowBlur = 10 * DS; cx.setLineDash(on ? [7, 6] : [3, 7]);
      cx.beginPath(); const m = mix([c.s[0], c.s[1]], [c.s[2], c.s[3]], 0.5), L = Math.hypot(c.s[2] - c.s[0], c.s[3] - c.s[1]); cx.ellipse(m[0], m[1], c.r + 6 + 2 * pu, L / 2 + c.r * 0.6 + 6 + 2 * pu, Math.atan2(c.s[3] - c.s[1], c.s[2] - c.s[0]) - Math.PI / 2, 0, 7); cx.stroke(); cx.restore(); }
    if (les) {
      const ph = now % 6;
      if (needW && h && (ph < 2 || (!needP && !needB))) { dGhost([h[0] - 46 * e.f, h[1] - 40], [h[0] + 30 * e.f, h[1] + 42], DWHITE, 0.85); }
      else if (needP) { const z = Math.max(0, D.plates.findIndex((q) => q.on && q.hp < q.max)) || 0, zz = D.plates[z].on ? z : D.plates.findIndex((q) => q.on), c = pl[zz], m = mix([c.s[0], c.s[1]], [c.s[2], c.s[3]], 0.5); dGhost([m[0] - e.f * 50, m[1] - 26], [m[0] + e.f * 30, m[1] + 26], '#ff6a58', 0.85); }
      else if (needB) { const z = D.plates.findIndex((q) => !q.on); if (z >= 0) { const c = pl[z], m = mix([c.s[0], c.s[1]], [c.s[2], c.s[3]], 0.5); dGhost([m[0] - e.f * 50, m[1] - 26], [m[0] + e.f * 30, m[1] + 26], '#ff6a58', 0.85); } }
    }
  }
  if (D.ph === 'stagger') { const b = bodySeg(e), m = mix([b[0], b[1]], [b[2], b[3]], 0.5); cx.save(); cx.strokeStyle = DRED; cx.lineWidth = 4; cx.shadowColor = DRED; cx.shadowBlur = 14 * DS; cx.setLineDash([10, 7]); cx.beginPath(); cx.ellipse(m[0], m[1] - 10, 44 + 6 * pu, 80 + 6 * pu, 0, 0, 7); cx.stroke(); cx.restore(); dGhost([m[0] - e.f * 70, m[1] - 60], [m[0] + e.f * 10, m[1] + 50], '#ff6a58', 0.9); }
  if (!D.seen.parry && dInWindow(D)) { const Wp = fWeapon(e); if (Wp) { const sp = steelPts(Wp), g = dAcross(Wp.g, sp[sp.length - 1], Math.hypot(sp[sp.length - 1][0] - Wp.g[0], sp[sp.length - 1][1] - Wp.g[1]) * 0.55, 46); dGhost(g[0], g[1], '#ffffff', 0.7); } }
  if (D.intro === 'knife' || D.intro === 'knife2') for (const k of D.kn) if (!k.cut) { const n = Math.hypot(k.vx, k.vy), dx = k.vx / n, dy = k.vy / n, px = k.x + dx * 50, py = k.y + dy * 50; dGhost([px + dy * 40, py - dx * 40], [px - dy * 40, py + dx * 40], '#ffffff', 0.6); }
  if (D.waitTap) { const h = play.view.hud, x = h.l + 28, y = h.t + 66, k = (now * 1.2) % 1; cx.save(); cx.strokeStyle = DBLUE; cx.globalAlpha = 1 - k; cx.lineWidth = 5; cx.beginPath(); cx.arc(x, y, 30 + 40 * k, 0, 7); cx.stroke(); cx.restore(); } // v0.38: the ripple on the shuriken, the one place a tap slows time
  for (const f of D.fly) { const u = clamp((f.t - f.delay) / f.dur, 0, 1); if (u <= 0) continue; const q = dSlot(f.kind, f.slot), col = f.kind === 'w' ? DWHITE : DRED, c = [(f.x + q[0]) / 2, Math.min(f.y, q[1]) - 90], at = (s) => [(1 - s) * (1 - s) * f.x + 2 * (1 - s) * s * c[0] + s * s * q[0], (1 - s) * (1 - s) * f.y + 2 * (1 - s) * s * c[1] + s * s * q[1]], s = ease(u);
    cx.save(); cx.fillStyle = col; cx.shadowColor = col; cx.shadowBlur = 14 * DS; for (let j = 4; j >= 1; j--) { const p = at(Math.max(0, s - j * 0.05)); cx.globalAlpha = 0.18 * (5 - j); disc(p[0], p[1], 6 - j); } cx.globalAlpha = 1; const p = at(s); disc(p[0], p[1], 7); cx.restore(); }
}
function dWord(str, tone, x, y, k = 'duel', al = 1) { // a word in the game's brushed capitals, dark-edged
  const I = inkWord(k, str, DTONE[tone] || DTONE.w); if (al <= 0) return I;
  cx.save(); cx.globalAlpha = al; cx.shadowColor = 'rgba(10,7,9,0.95)'; cx.shadowBlur = 6 * DS; for (let i = 0; i < 2; i++) cx.drawImage(I.c, x - I.W / 2, y - I.H / 2, I.W, I.H); cx.shadowBlur = 0; cx.drawImage(I.c, x - I.W / 2, y - I.H / 2, I.W, I.H); cx.restore();
  return I;
}
function dLine(D) { // the one line the fight says now, or nothing
  if (D.over) return null;
  if (D.word) return [D.word.s, D.word.tone, 1 - clamp((D.word.t - D.word.life + 0.2) / 0.2, 0, 1)];
  const les = dLessonOn(D);
  if (D.waitTap || (S.focus >= 1 && !D.seen.tap)) return ['TAP', 'b', 1];
  if (D.ph === 'stagger') return ['ONE CUT', 'r', 1];
  if (D.open > 0 && (les || D.slow)) return [...dAsk(D), 1];
  const act = les || D.intro;
  if (act && dLive(D) && (D.ph === 'rush' || D.ph === 'swing' || D.ph === 'feint')) {
    if ((D.ph === 'feint' && D.fs === 0) || (D.ph === 'rush' && D.feint)) return ['FEINT', 'a', 1];
    return dInWindow(D) ? ['NOW', 'w', 1] : ['WAIT', 'a', 1];
  }
  if (act && dLive(D) && (D.ph === 'tellK' || D.kn.some((k) => !k.cut))) return [DNAME[D.tk] || 'KNIFE', 'w', 1];
  if (act && dLive(D) && (D.ph === 'crouch' || D.ph === 'leap')) return [DNAME[D.tk], 'w', 1];
  return null;
}
function duelHud() { // the two bars at the foot, the stage's strokes, the line of the moment
  const D = S.duel, Q = T.duel, M = Q.bar; if (D.over) return;
  {
    const pend = (k) => D.fly.filter((f) => f.kind === k).length, dW = D.white - pend('w'), dR = D.red - pend('r'), lean = dW - dR, NM = Math.ceil(Q.need / M.per), blunt = bluntWorn();
    const cut = [Math.floor(Q.need / 3), Math.floor(2 * Q.need / 3)].map((p) => p / M.per); // v0.35: two points to a mark
    const part = (pts, i) => clamp((pts - i * M.per) / M.per, 0, 1), half = (x, y, sd) => { cx.save(); cx.beginPath(); cx.rect(sd > 0 ? x : x - 20, y - 20, 20, 40); cx.clip(); cx.fill(); cx.restore(); };
    cx.save();
    for (let i = 0; i < NM; i++) {
      const [wx, y] = dSlot('w', i), [rx] = dSlot('r', i), c = M.r, pw = part(dW, i), pr = part(dR, i);
      cx.beginPath(); cx.arc(wx, y, c, 0, 7);
      cx.fillStyle = 'rgba(255,244,220,0.07)'; cx.fill(); cx.strokeStyle = 'rgba(255,244,220,0.5)'; cx.lineWidth = 1.6; cx.stroke();
      if (pw > 0) { cx.fillStyle = DWHITE; cx.shadowColor = 'rgba(255,244,220,0.9)'; cx.shadowBlur = (lean > 0 ? 10 : 4) * DS; if (pw >= 1) cx.fill(); else half(wx, y, 1); cx.shadowBlur = 0; }
      const h = c + 1.5; cx.beginPath(); cx.moveTo(rx, y - h); cx.lineTo(rx + h * 0.9, y); cx.lineTo(rx, y + h); cx.lineTo(rx - h * 0.9, y); cx.closePath();
      cx.globalAlpha = blunt ? Q.blunt.dim : 1;
      cx.fillStyle = 'rgba(224,36,44,0.1)'; cx.fill(); cx.strokeStyle = 'rgba(255,90,80,0.5)'; cx.lineWidth = 1.6; cx.stroke();
      if (pr > 0) { cx.fillStyle = '#e0242c'; cx.shadowColor = 'rgba(255,50,50,0.9)'; cx.shadowBlur = (lean < 0 ? 10 : 4) * DS; if (pr >= 1) cx.fill(); else half(rx, y, -1); cx.shadowBlur = 0; }
      cx.globalAlpha = 1;
    }
    cx.fillStyle = 'rgba(255,230,200,0.5)'; for (const ci of cut) { cx.fillRect(dSlot('w', ci)[0] + M.gap / 2 - 1, M.y - 9, 2, 18); cx.globalAlpha = blunt ? Q.blunt.dim : 1; cx.fillRect(dSlot('r', ci)[0] - M.gap / 2 - 1, M.y - 9, 2, 18); cx.globalAlpha = 1; }
    const [ex] = dSlot('w', NM), [fx_] = dSlot('r', NM); // the ends: a dropped pole; a fallen man
    line([[ex - 4, M.y + 6], [ex + 12, M.y - 8]], 2.2, DWHITE); line([[ex + 9, M.y - 10], [ex + 15, M.y - 6]], 3.4, DWHITE);
    cx.globalAlpha = blunt ? Q.blunt.dim : 1; cx.fillStyle = '#ff5a4c'; disc(fx_ + 12, M.y + 2, 3); line([[fx_ - 6, M.y + 4], [fx_ + 8, M.y + 3]], 3.4, '#ff5a4c'); line([[fx_ - 6, M.y + 4], [fx_ - 12, M.y + 1]], 2, '#ff5a4c');
    if (blunt) { // v0.32.1: the practice sword cannot fill red: its bar is put out and struck through
      const [r0] = dSlot('r', 0), r1 = fx_ + 16, B = Q.blunt; cx.globalAlpha = 1;
      line([[r0 - M.gap * 0.6, M.y + B.tilt], [r1, M.y - B.tilt]], B.w + 2, 'rgba(12,8,10,0.85)'); line([[r0 - M.gap * 0.6, M.y + B.tilt], [r1, M.y - B.tilt]], B.w, '#d8c8a8');
    }
    cx.restore();
  }
  for (let i = 0; i < 3; i++) { cx.save(); cx.translate(RX - 16 + i * 16, Q.mark[1]); cx.rotate(0.15); cx.fillStyle = i < D.stage ? (i === 2 ? '#ff4a3a' : '#ffd6b0') : 'rgba(255,230,200,0.16)'; cx.fillRect(-2.5, -9, 5, 18); cx.restore(); }
  const L = dLine(D); if (L) { const big = dSoft(D) || L[0] === 'TAP' || L[0] === 'ONE CUT' || (D.intro && DNAME[D.intro] === L[0]); dWord(L[0], L[1], RX, Q.word, big ? 'duelC' : 'duel', L[2]); }
}
function duelCard(ctx, E, v) { // the end: SPARED, HE FELL or LOST, the time and the hearts; AGAIN and ROAD
  const D = S.duel, Q = T.duel.end, at = D.over === 'lost' ? Q.lostCard : D.over === 'fell' ? Q.fellCard : Q.sparedCard, u = D.overT - at; if (u <= 0) return;
  const a = ease(u / 0.4);
  ctx.save(); ctx.fillStyle = `rgba(8,3,6,${0.55 * a})`; ctx.fillRect(0, 0, E.w, E.h); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); cx = ctx; DS = v.s * E.dpr;
  const word = D.over === 'spared' ? 'SPARED' : D.over === 'fell' ? 'HE FELL' : 'LOST', tone = D.over === 'spared' ? 'w' : D.over === 'fell' ? 'r' : 'g';
  dWord(word, tone, RX, 84, 'duelC', a); // v0.30.1: the card above the ronin, clear of him
  for (let i = 0; i < 3; i++) { const x = RX - 34 + i * 34, y = 128; cx.globalAlpha = a; if (i < S.lives) { cx.fillStyle = RED; cx.strokeStyle = PAPER; cx.lineWidth = 1.8; heartPath(x, y, 11); cx.fill(); cx.stroke(); } else { cx.fillStyle = 'rgba(241,232,212,0.14)'; heartPath(x, y, 11); cx.fill(); } }
  cx.globalAlpha = 1; dWord(D.finalT.toFixed(1) + ' S', 'w', RX, 162, 'duelS', a);
  ctx.restore();
  if (duelReady()) { const R = dawnRects(E), al = clamp((u - (S.rd ? S.rd.at - at : Q.wake)) / 0.25, 0, 1); inkButton(ctx, E, R.journey, 'road', al); inkButton(ctx, E, R.again, 'again', al); }
}
const duelIV = () => { const D = S.duel, sl = D.slow, Q = T.duel.slow, sw = dSwingOn(D) || D.kn.some((k) => !k.cut && Math.abs(k.x - RX) < T.duel.knife.near) ? 1 : 0; return sl ? Math.max(sw, Math.min(ease(sl.t / 0.35), 1 - ease((sl.t - (Q.secs - Q.out)) / Q.out))) : sw; }; // v0.35: his swing looks as bullet time does
const duelReady = () => { const D = S && S.duel; if (!D || !D.over || rdDue()) return false; const Q = T.duel.end, at = D.over === 'lost' ? Q.lostCard : D.over === 'fell' ? Q.fellCard : Q.sparedCard; return D.overT - at > Q.wake; };
// ---------- on the road: the student at his stop, and how he has been answered
const dRoadAt = () => { const [x, y] = RS()[T.duel.stop - 1].at, o = T.duel.road; return [x + o[0], y + o[1]]; };
const dRoadRect = (E, off) => { const k = roadK(E), [x, y] = dRoadAt(), H_ = T.duel.road; return { x: (x - H_[2] / 2 - off) * k, y: (y - H_[3]) * k, w: H_[2] * k, h: (H_[3] + 6) * k }; }; // screen pixels
const duelOpen = () => nightOpen(T.duel.stop);
function duelRoadDraw(J) { // in road units (the road's transform is on): the halberdier small, black with the road's rim, and his marks
  if (!duelOpen() || !ART.five.spear.ok) return;
  const [x, y] = dRoadAt(), s = T.duel.road[4], P = FPOSE.spear.p.guard, Wd = FWPN['spearman-halberd'], ws = s * 0.832, f = 1; // he faces the stop
  for (const [dx, dy, t] of [[0.5, -0.9, '#f6cfba'], [0, 0, BLK]]) {
    const g = [x + dx + f * (P.kn[0] - P.ox) * s, y + dy + (P.kn[1] - P.by) * s], a = rad(P.ka - 18);
    pieceAt({ g, f, a, file: 'spearman-halberd', Wd, ws }, t); blit(P.file, x + dx, y + dy, P.ox, P.by, s, f, 1, t);
  }
  const r = duelRec(String(T.duel.stop)), top = y - (P.by - P.top) * s - 8, pu = 0.5 + 0.5 * Math.sin(J.t * 2.4);
  if (r.spared) { cx.fillStyle = 'rgba(10,7,9,0.8)'; disc(x - 7, top, 5.4); cx.fillStyle = DWHITE; disc(x - 7, top, 3.8); }
  if (r.fell) { cx.fillStyle = 'rgba(10,7,9,0.8)'; disc(x + 7, top, 5.6); cx.fillStyle = '#e0242c'; cx.beginPath(); cx.moveTo(x + 7, top - 4.6); cx.lineTo(x + 11, top); cx.lineTo(x + 7, top + 4.6); cx.lineTo(x + 3, top); cx.closePath(); cx.fill(); }
  if (!r.spared && !r.fell) { cx.strokeStyle = `rgba(251,238,221,${0.2 + 0.3 * pu})`; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(x - 2, y - 16, 20 + 2 * pu, 0, 7); cx.stroke(); }
}
const play = {
  state: null,
  enter(E, o = {}) {
    EN = E; if (o.lesson) NT = NIGHTS[0]; // v0.7: the lesson is on night 1's rooftop
    if (o.duel) NT = NIGHTS[T.duel.stop - 1]; // v0.30: the duel is fought on its stop's ground
    artLoad(); FR = null; this.view = fit(E); this.again = null; this.menuId = null; this.pickId = null; this.cardId = null; this.strip = null; this.state = newRun(!o.duel && !o.lesson); snd.init(); snd.hold(false); snd.setPlaying(true); updRonin(0); E.save.set('last', NT.id);
    INC.flakes = []; INC.burnt = 0; INC.at = 0; // v0.11: nothing of the night left by "again" falls into this one
    if (o.duel) { S.waves = []; S.pending = []; S.clock = 1e9; S.duel = duelBegin(); } // v0.30: one man, no incense, no waves
    else if (o.lesson) S.lesson = lessonBegin();
    else if (NT.id === 1) S.kneel = { up: -1 }; // v0.12: night 1 begins with him kneeling at his painting
    S.story = !!o.story && !o.lesson; // v0.15: entered the player's way (the road, the lesson's end, again): the story's beats run
    if (S.story) { const key = o.duel ? 'student' : STOPS[NT.id]; if (key) taleLoad(key, ROADS.filter((r) => READ[key][r] && rdHas(key, r) !== 'seen')); } // v0.45
    if (S.story && !o.duel && STORY.lines[NT.id] && !seenList('linesSeen').includes(NT.id)) lineBegin();
  },
  exit() { FR = null; snd.hold(false); snd.setPlaying(false); RX = MX; },
  update(dt, E) { EN = E; artTick(dt); this.view = fit(E); if (this.space && !E.keys.has(' ') && !E.keys.has('Spacebar')) this.space = false; if (portrait(E)) this.onPause(); else if (!S.pause) { step(dt); clothStep(dt * (S.hs > 0 ? 0.2 : clothRate())); } // held upright, the night waits; v0.11: paused, nothing moves
    frStep(); this.stripOffer(); this.stripRead(dt, E); },
  stripOffer() { // v0.44: at a won dawn, once its buttons are up, the card may offer itself; decided once for that dawn
    const D = S.dawn; if (!D || D.lost || D.strip != null || S.duel || S.lesson || FR || !dawnReady() || S.memNote || (D.tells && D.tells.length)) return; // a memory's notice has the same ground: after it
    D.strip = frOffer(); D.read = 0;
  },
  stripRead(dt, E) { // an offer counts once the card has been fully drawn (its fade over) for T.friends.read; a dawn left before that counts nothing
    const D = S.dawn; if (!D || !D.strip || D.counted || FR || S.card || portrait(E) || !dawnReady() || now - S.overAt - T.over.wait < 0.3) return;
    D.read += dt; if (D.read >= T.friends.read) this.stripCount();
  },
  stripCount() { if (!S.dawn.counted) { S.dawn.counted = true; frKeep({ offers: frKept().offers + 1 }); } },
  stripRects(E) { return S.dawn && S.dawn.strip && dawnReady() ? frStripRects(E) : null; }, // the checks' names for the strip and the card over a dawn
  cardRects(E) { return FR ? frRects(E) : null; }, card: () => FR && { ...FR },
  onPause() { if (S) closeHeld(); if (FR) FR.down = null; this.pauseId = this.again = this.menuId = this.sealId = this.strip = null; if (S && !S.lesson && !S.pause && !(S.duel && S.duel.over) && !dawnReady() && !scOn() && !rdOn()) this.pauseNow(); }, // v0.12 B: hidden mid-scene, it waits where it was // v0.11: the page hidden or the phone locked (held upright too: turned back, the pause shows)
  pauseNow() { closeHeld(); S.pause = { at: now }; this.pickId = null; snd.hold(true); }, // a stroke in hand ends as if the thumb had been lifted by the phone: what it cut stays cut
  render(ctx, E) {
    this.view = fit(E); if (portrait(E)) { turnCard(ctx, E); return; }
    if (FR) { frDraw(ctx, E); return; } // v0.44: the card over the dawn
    const P = S.pause, sk = S.shake; if (P) S.shake = 0; // paused: the picture holds still
    if (T.perfLog.on && !S.over && !P) perfTick(S.fighters.length);
    WORK.dark = WORK.runs = WORK.re = WORK.rims = WORK.md = 0;
    (S.dawn ? drawEnd : drawScene)(ctx, E, this.view); // v0.4 B: the dawn and the ending
    if (!P) impactDraw(ctx, E, this.view); // v0.4 B5
    if (S.line && !S.dawn) lineDraw(ctx, E, this.view); // v0.15
    if (S.memNote && !S.duel) memNotePlay(ctx, E, this.view); // v0.16
    S.shake = sk;
    if (S.lesson) lessonDraw(ctx, E, this.view); // v0.7
    if (S.duel) { duelCard(ctx, E, this.view); if (rdOn()) rdDraw(ctx, E, this.view); if (S.memNote) memNotePlay(ctx, E, this.view); } // v0.30; v0.45: the panels, and the notice, over the card
    if (dawnReady()) { // v0.11: again and journey, bottom right and left, inside the safe area
      const R = dawnRects(E), al = clamp((now - S.overAt - T.over.wait) / 0.3, 0, 1);
      inkButton(ctx, E, R.journey, 'journey', al); inkButton(ctx, E, R.again, 'again', al);
      if (S.dawn && S.dawn.strip) frStripDraw(ctx, E, al);
    }
    if (P) pauseDraw(ctx, E); else if (canPause(E)) inkButton(ctx, E, pauseRect(E), 'I I', 0.9);
    if (S.card) sealCard(ctx, E, this.view, heldOn(NT.id));
  },
  onKey(k, E) { // v0.25: on a keyboard Space starts bullet time when a tap would; held down, it does not start it again
    if ((k === 'e' || k === 'E') && !portrait(E) && !S.card && !S.down) { p2Use(); return; } // v0.38: E does what a tap on the second button does
    if (k !== ' ' && k !== 'Spacebar') return;
    if (this.space) return; this.space = true;
    if (portrait(E) || S.pause || S.card || S.over || S.down || (S.line && S.line.held)) return;
    if (S.pk) { if (S.pk.ph === 'draw' && S.pk.marks.length) execute(); return; } // in bullet time Space does what a tap does there: sheathe, once something is marked
    tryTrigger(RX, GY - 52);
  },
  menuRect(E) { return dawnRects(E).journey; }, // the checks' name for the dawn's journey button
  againRect(E) { return dawnRects(E).again; },
  onPointerDown(p, E) {
    snd.init();
    if (portrait(E)) return;
    if (FR) { frDown(p, E); return; } // v0.44
    if (S.card) { this.cardId = p.id; return; } // v0.11: a touch closes the seven seals, and does nothing else
    if (S.pause) { this.pickId = p.id; return; } // v0.11: a choice is made where the touch lifts
    if (this.pauseId == null) { this.pauseId = canPause(E) && E.hit(pauseRect(E), p) ? p.id : null; this.pauseT = now; } // v0.17.1: the pause answers a tap (on the lift); a touch that moves on from it is a stroke
    if (this.pauseId != null && ((S.down && S.heldAt < 0) || (S.line && S.line.held) || S.over)) return; // a second thumb, or no stroke to be had: only its tap counts
    if (S.duel && S.duel.over) { if (this.again != null || this.menuId != null) return; const R = dawnRects(E), ok = duelReady(); this.again = ok && E.hit(R.again, p) ? p.id : null; this.menuId = ok && E.hit(R.journey, p) ? p.id : null; return; } // v0.43: a second finger does nothing // v0.30: the duel's card: AGAIN and ROAD
    if (S.line && S.line.held) { lineCut(); return; } // v0.15: a touch only ends the night's line
    if (S.over) { // the dawn: only its two buttons and its seal answer
      if (this.again != null || this.menuId != null || this.sealId != null || this.strip) return; // v0.43: a second finger does nothing
      const on = dawnReady() && S.dawn && S.dawn.strip ? frStripAt(E, p) : null; if (on) { this.strip = { id: p.id, on }; return; } // v0.44
      const ready = dawnReady(), R = dawnRects(E), sr = sealRect(E, this.view);
      this.again = ready && E.hit(R.again, p) ? p.id : null; this.menuId = ready && E.hit(R.journey, p) ? p.id : null; this.sealId = ready && sr && E.hit(sr, p) ? p.id : null; return;
    }
    if (S.lesson && E.hit(lessonSkip(E), p)) { S.lesson.skipId = p.id; return; } // v0.7: skip, top right
    if (S.down) { if (S.heldAt < 0) return; closeHeld(); } // one thumb at a time
    this.shuId = E.hit(shuRect(E, this.view), p) ? p.id : null; // v0.37: begun on the shuriken: its tap is bullet time's
    this.p2Id = p2Shown() && E.hit(p2Rect(E, this.view), p) ? p.id : null; // v0.38: begun on the second button
    S.pid = p.id; const q = toStage(this.view, p); strokeDown(q.x, q.y, this.shuId != null || this.p2Id != null);
  },
  onPointerMove(p) {
    if (p.id === this.pauseId && Math.hypot(p.x - p.startX, p.y - p.startY) >= T.tap.px) this.pauseId = null;
    if (S.pause || S.card || !S.down || p.id !== S.pid) return;
    const q = toStage(this.view, p); thumbMove(q.x, q.y, Math.hypot(p.x - p.startX, p.y - p.startY));
  },
  onPointerUp(p, E) {
    const on = (r) => !p.cancelled && E.hit(r, p) && E.hit(r, { x: p.startX, y: p.startY }); // began and lifted on it
    let fromBtn = false;
    if (FR) { frUp(p, E); return; } // v0.44
    if (S.card) { if (p.id === this.cardId) { S.card = null; this.cardId = null; } return; }
    if (S.pause) {
      if (p.id !== this.pickId) return; this.pickId = null;
      const r = pauseRows(E).find(on); if (!r) return;
      if (r.k === 'resume') { S.pause = null; snd.hold(false); } else if (r.k === 'again') E.setScene('play', S.duel ? { duel: true, story: S.story } : { story: S.story }); else E.setScene('journey'); // leaving writes nothing: no result, seal or best
      return;
    }
    if (p.id === this.pauseId) { // a tap on the pause button: lifted on it, short and still, having cut nothing; it is neither a stroke nor the bullet-time tap
      this.pauseId = null;
      const mine = S.down && p.id === S.pid;
      const still = Math.hypot(p.x - p.startX, p.y - p.startY) < T.tap.px; // v0.17.1: began on it, short and still: it pauses wherever inside the tap's own tolerance it lifts (a thumb rolling off the edge)
      if (!p.cancelled && still && canPause(E) && (!mine || (S.maxPx < T.tap.px && !S.strokeHit)) && now - this.pauseT < T.tap.secs) { this.pauseNow(); return; }
      if (!mine) return;
      fromBtn = true;
    }
    if (S.duel && S.duel.over) { // v0.30: AGAIN begins the duel at once; ROAD goes back to the road
      if (rdOn()) readTap(S.rd, p, E); // v0.45
      const R = dawnRects(E), a = this.again, m = this.menuId; // v0.43: only the finger that owns the pending tap settles or clears it
      if (m === p.id) { this.menuId = null; if (on(R.journey)) E.setScene('journey'); } else if (a === p.id) { this.again = null; if (on(R.again)) E.setScene('play', { duel: true, story: S.story }); }
      if (S.down && p.id === S.pid) { S.pid = null; strokeUp(fromBtn, p.id === this.shuId, p.id === this.p2Id); }
      return;
    }
    if (endTap(p, E)) return; // v0.4 B: a tap after the first second finishes the ending at once
    if (S.lesson && S.lesson.skipId === p.id) { S.lesson.skipId = null; if (!p.cancelled && E.hit(lessonSkip(E), p)) lessonEnd(); return; } // v0.7
    if (S.over) { // v0.11: a touch that is not on a button or the seal does nothing
      const q = this.strip; if (q && q.id === p.id) { // v0.44: a star opens the card at THANK YOU; "not now" folds the strip away
        this.strip = null; if (p.cancelled || !S.dawn.strip || frStripAt(E, p) !== q.on) return;
        S.dawn.strip = false;
        if (q.on === 'notnow') { this.stripCount(); frKeep({ refused: frKept().refused + 1 }); return; }
        const n = +q.on[4]; frKeep({ stars: n, answered: true }); FR = frNew('dawn', 'card', 'q1', n); return;
      }
      const R = dawnRects(E), sr = sealRect(E, this.view), a = this.again, m = this.menuId, sl = this.sealId; // v0.43: only the finger that owns the pending tap settles or clears it
      if (m === p.id) { this.menuId = null; if (on(R.journey)) E.setScene('journey'); }
      else if (a === p.id) { this.again = null; if (on(R.again)) E.setScene('play', { story: S.story }); }
      else if (sl === p.id) { this.sealId = null; if (sr && on(sr)) S.card = { at: now }; }
      return;
    }
    if (!S.down || p.id !== S.pid) return;
    if (p.cancelled) { S.heldAt = now; return; }
    S.pid = null; strokeUp(fromBtn, p.id === this.shuId, p.id === this.p2Id); this.shuId = this.p2Id = null;
  },
  // for the check suite and the filming scripts: the shapes strokes are judged against, in stage units, and a way to place a fighter
  geo: { painted, npose, nKunai, rangeOf, firstTouch, btLeft, marks: (e) => ({ head: headW(e), r: headR(e), chest: chestW(e), hand: handW(e), sd: (p) => pframe(e)(p[0], p[1]) }), pieces: () => S.halves.length, inView, limbSeg, paintTest: (e, a, b) => paintTest(e, a[0], a[1], b[0], b[1]), ron: () => { const G = S.rn.g; if (!G) return null; const u = [Math.cos(G.al), Math.sin(G.al)], R = [G.H[0] - u[0] * 9, G.H[1] - u[1] * 9], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); return { p: G.p, f: G.f, ax: G.ax, ay: G.ay, H: G.H, al: G.al, arms: [G.P.sF ? d(G.W(G.P.sF), G.H) : 0, G.P.sN ? d(G.W(G.P.sN), R) : 0] }; },
    cloth: () => CL.P && CL.P.map((p) => p.map((q) => q.slice())), art: () => ({ ron: ART.ron, nin: ART.nin, shu: ART.shu, kat: ART.kat, fall: ART.fall, five: ART.five, herm: ART.herm, paint: ART.paint, forest: ART.forest, pass: ART.pass, down: ART.down, gate: ART.gate, palace: ART.palace, lord: ART.lord, tops: ART.tops, brush: ART.brush, seals: ART.seals, scene: ART.scene, steps: ART.steps, dpose: ART.dpose, plates: ART.plates }), sealN: () => ({ ...SEALN, made: SEALPX.size }), kat: () => KD,
    herm: () => ({ on: hermOn(), ink: inkNight(), fx: HFX.n, kneel: S.kneel ? kneelA() : 1, open: T.herm.open }), // v0.12
    place: () => { const P = placeOn(); return { on: P ? P.key : null, fx: PFX.n, lanterns: placeLanterns(), order: lanternOrder(), zone: (x) => (P ? placeZone({ x }) : 0), zoneOf: (e) => (P ? placeZone(e) : 0), lights: PCV.down && PCV.down.win ? PCV.down.win.length : 0 }; }, // v0.14; v0.17: zoneOf a man, the road's windows
    clothPins: () => { const G = S.rn.g; return CHN.map((c) => G.W([G.P.back[0] + c.off[0], G.P.back[1] + c.off[1]])); }, ndy, menuReady: (E) => menu.ready(E),
    paintPts: (e, n) => { const fig = figP(e), P = fig ? fpz(e) : NP[npose(e)], m = MASK[P.file], out = []; for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) { const d = m.d[j * m.gw + i]; if (d < 0 && d > -m.cs * 1.6) { const q = [m.x0 + (i + 0.5) * m.cs, m.y0 + (j + 0.5) * m.cs]; out.push(fig ? fW(e, P, q) : nW(e, P, q)); } } const k = Math.max(1, Math.floor(out.length / n)); return out.filter((_, i) => i % k === 0); },
    duel: () => { const D = S.duel; if (!D) return null; const e = D.e, Wp = fWeapon(e), sp = Wp ? steelPts(Wp) : null, po = Wp && fPole(Wp); // v0.30: the duel as it stands, stage units
      return { ph: D.ph, t: D.t, fs: D.fs, swR: D.swR, sr: D.sr, wdur: D.wdur, lead: D.lead, hitT: D.hitT, win: dInWindow(D), toBlow: dToBlow(D), open: D.open, openT: D.openT, openDur: D.openDur, openKind: D.openKind, white: D.white, red: D.red, stage: D.stage, stageUp: D.stageUp,
        plates: D.plates.map((q) => ({ on: q.on, hp: q.hp })), over: D.over, overT: D.overT, tk: D.tk, plan: D.plan.slice(), intro: D.intro, seen: { ...D.seen }, waitTap: D.waitTap, slow: !!D.slow, tries: D.tries, fightT: D.fightT, lesN: D.lesN, fightUp: D.fightUp, tdur: D.tdur, feintT: dFeintT(D), fd: !!D.fd, n: { ...D.n }, log: D.log.slice(),
        kn: D.kn.filter((k) => !k.cut).map((k) => [k.x, k.y, k.vx, k.vy]), hand: handW(e), handR: dHandR(D), pole: po ? po.s : null, tip: sp ? sp[sp.length - 1] : null, grip: Wp ? Wp.g : null, plateAt: dPlates(e).map((c) => ({ s: c.s, r: c.r })), body: bodySeg(e), x: e.x, s: e.s, pose: fpn(e), dead: !!e.dead,
        word: D.word && D.word.s, line: dLine(D), lives: S.lives, focus: S.focus, exp: S.rn.exp, ts: S.ts, hs: S.hs, inv: S.inv, ready: duelReady(), fly: D.fly.length,
        gd: D.gd, rf: D.rf, rt: D.rt, rushT: D.rushT, feint: D.feint, guard: D.guard, gmax: dGmax(D), bs: D.bs, nb: D.nb, br: D.br.map((b) => ({ ...b, st: b.st.slice() })), face: S.rn.face, down: !!S.down, dy: D.dy, // v0.35
        marks: Array.from({ length: dGmax(D) }, (_, i) => dMarkAt(D, i)), Q: { dist: T.duel.dist, near: T.duel.near, far: T.duel.far, edge: T.duel.edge, throw: T.duel.throw, again: T.duel.again, need: T.duel.need } }; },
    plateArt: (z, n = 400) => { // v0.39, for the checks: stage points of the painted plate z's opaque pixels as drawn now (about n), and its capsule
      const D = S.duel, e = D.e, c = dPlates(e)[z], A = ART.im['plate-' + DZN[z]], B = PLB[z], len = Math.hypot(c.s[2] - c.s[0], c.s[3] - c.s[1]), sc = dPlateSc(c, z, len);
      const ang = Math.atan2(c.s[3] - c.s[1], c.s[2] - c.s[0]) - Math.PI / 2, co = Math.cos(ang), si = Math.sin(ang), m = [(c.s[0] + c.s[2]) / 2, (c.s[1] + c.s[3]) / 2];
      const cv = document.createElement('canvas'); cv.width = A.im.width; cv.height = A.im.height; const x = cv.getContext('2d'); x.drawImage(A.im, 0, 0); const px = x.getImageData(0, 0, cv.width, cv.height).data, out = [];
      const st = Math.max(1, Math.round(Math.sqrt(cv.width * cv.height / n)));
      for (let j = 0; j < cv.height; j += st) for (let i = 0; i < cv.width; i += st) if (px[(j * cv.width + i) * 4 + 3] > 128) {
        const lx = e.f * (A.x0 + i / A.k - B[0] - B[2] / 2) * sc, ly = (A.y0 + j / A.k - B[1] - B[3] / 2) * sc; out.push([m[0] + lx * co - ly * si, m[1] + lx * si + ly * co]); }
      return { pts: out, cap: c, pad: T.duel.platePad };
    },
    duelSet: (o) => { const D = S.duel; if (o.seen) for (const k of o.seen) D.seen[k] = true; if (o.plan) D.plan = o.plan.slice(); if (o.focus != null) S.focus = o.focus; if (o.inv != null) S.inv = o.inv; if (o.stage) { D.stage = o.stage; D.guard = dGmax(D); } if (o.side) { D.e.s = o.side; D.e.f = -o.side; } if (o.guard != null) D.guard = o.guard; return true; }, // for the checks: what a check sets up directly, said in it
    duelSdf: (x, y) => pframe(S.duel.e)(x, y),
    shu: () => shuRect(EN, play.view), shuHid, burns: () => (S.burns || []).map((c) => ({ t: c.burn, fl: c.fl.length, pieces: S.halves.filter((h) => h.cp === c).length })), // v0.37
    bodySeg, swordWorld, poleWorld, plateCaps, steelEdges, weaponCaps, inSwing, hid, handW, cutKind, weaponOf, figP, fpn, wHalf, sash: (e) => { const P = figP(e) && fpz(e); return P && P.sash ? fW(e, P, mix(P.sash[0], P.sash[1], 0.5)) : null; }, fWeapon: (e, pn) => { const W_ = fWeapon(e, pn); return W_ && { g: W_.g, steel: steelPts(W_), pole: fPole(W_) }; }, toStage: (p) => toStage(play.view, p), toScreen: (x, y) => ({ x: x * play.view.s + play.view.ox, y: y * play.view.s + play.view.oy }), spawn: (it) => spawn({ j: 0.5, seed: 1, d: 0, arr: 'walk', ...it }, VL, VR) },
};
// ---------- the journey (v0.13): the road. One long painting (Art Pack 40), from his hermitage by the falls to the palace, slides under the
// thumb; on it, each night's stop (its small moon with its character, its word, and beside it its three places for seals), the stops not yet
// reached as faint marks, and the ronin standing at the night last played. A tap on an open stop: he walks the painted road there, the scroll
// keeping him in view, and the night begins; the first time he reaches a place he passed on his walk out, its painting is brushed in for a breath.
// If the painting never came, the journey is v0.6's town of rooftops (kept for that alone), and a tap on a rooftop begins its night at once.
const JR = [[122, 300], [304, 262], [486, 222], [668, 184], [852, 150], [700, 128], [560, 150]]; // the fallback: each night's rooftop, its middle and its ridge (stage units); v0.31: the gate's at the castle's foot; v0.36: the palace's above the climb, clear of the others' moons
const nightOpen = (id) => EN.channel !== 'release' || id === 1 || Object.keys(sealsGot(nightOf(id).after || id - 1)).length > 0 || nightSave(id).best > 0 || Object.keys(sealsGot(id)).length > 0; // v0.10: any seal, as any clear gives one
const jMoon = (i) => ({ x: JR[i][0], y: JR[i][1] - 98, r: 31 });
function roadHeads() { // the stops that breathe: the furthest open night while it holds no seal; v0.42: the road forks after the gate, so the palace and the theatre each, once the furthest is one of them
  let k = 0; NIGHTS.forEach((N, i) => { if (nightOpen(N.id)) k = i; });
  const ends = NIGHTS.map((N, i) => i).filter((i) => i === k || (NIGHTS[k].after && NIGHTS[i].id === NIGHTS[k].id - 1 && nightOpen(NIGHTS[i].id)));
  return ends.filter((i) => !Object.keys(sealsGot(NIGHTS[i].id)).length);
}
const jRect = (i, v) => { const [x, y] = JR[i]; return { x: (x - 92) * v.s + v.ox, y: (y - 140) * v.s + v.oy, w: 184 * v.s, h: 230 * v.s }; }; // screen pixels
const jBack = (E) => ({ x: 10 + E.safe.left, y: E.safe.top + 6, w: 52, h: 44 });
function jBackDraw(E, ctx) { const b = jBack(E); E.roundRect(b.x, b.y, b.w, b.h, 10, 'rgba(10,7,9,0.55)', 'rgba(251,238,221,0.35)');
  ctx.save(); ctx.strokeStyle = PAPER; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(b.x + 30, b.y + 12); ctx.lineTo(b.x + 20, b.y + 22); ctx.lineTo(b.x + 30, b.y + 32); ctx.stroke(); ctx.restore(); }
const jSeals = (i, v) => { const [x, y] = JR[i]; return { x: (x - 50) * v.s + v.ox, y: (y + 46 - 25) * v.s + v.oy, w: 100 * v.s, h: 50 * v.s }; }; // v0.11: a night's three seals, screen pixels
// the road: its height fills the screen's, k css px to a unit; off: the units scrolled past the left edge
const roadOn = () => ART.road.ok;
const RS = () => T.road.stops;
const roadK = (E) => E.h / T.road.h;
const roadMax = (E) => Math.max(0, T.road.w - E.w / roadK(E));
const rStop = (i, E, off) => { const k = roadK(E), [x, y] = RS()[i].at, H_ = T.road.hit; return { x: (x - H_[0] - off) * k, y: (y - H_[1]) * k, w: 2 * H_[0] * k, h: (H_[1] + H_[2]) * k }; }; // screen pixels
const rSeals = (i, E, off) => { const k = roadK(E), [x, y] = RS()[i].at, S0 = T.road.seals, g = T.card.jgap; return { x: (x + S0[0] - g / 2 - off) * k, y: (y + S0[1] - 25) * k, w: 3 * g * k, h: 50 * k }; };
const roadSeen = () => { const a = EN.save.get('roadSeen', []); return Array.isArray(a) ? a.filter((n) => Number.isInteger(n)) : []; };
const pastOf = (i) => { const P = RS()[i].past; return P && ART.past[P[0]] && ART.past[P[0]].ok && !roadSeen().includes(i + 1) ? P : null; }; // the first arrival only, and only if it came
function roadLine() { // v0.42: the one road, every leg end to end; a stop is where its own point lies on it (the theatre's on the palace's leg)
  const pts = [];
  for (const st of RS()) for (const p of st.leg || []) { const l = pts[pts.length - 1]; if (!l || l[0] !== p[0] || l[1] !== p[1]) pts.push(p); }
  return pts;
}
function roadPath(i, j) { // the road from stop i to stop j, its points [x, y, seen, distance along it]
  const R = roadLine(), at = (k) => { const [x, y] = RS()[k].at; return R.findIndex((p) => p[0] === x && p[1] === y); }, a = at(i), b = at(j), d = Math.sign(b - a) || 1, pts = [];
  for (let k = a; k !== b + d; k += d) { const q = R[k]; pts.push([q[0], q[1], q[2] == null ? 1 : q[2], 0]); }
  for (let k = 1; k < pts.length; k++) pts[k][3] = pts[k - 1][3] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
  const len = pts[pts.length - 1][3];
  return { from: i, to: j, pts, len, dur: Math.min(T.road.max, len / T.road.walk), t: 0, steps: 0, past: pastOf(j) };
}
function roadAt(W, t) { // where he is at t, how much of him shows (behind a rise, nothing), which way he faces, his pace
  const P = W.pts, s = W.len * clamp(t / W.dur, 0, 1); let k = 1; while (k < P.length - 1 && P[k][3] < s) k++;
  const a = P[k - 1], b = P[k], u = b[3] > a[3] ? clamp((s - a[3]) / (b[3] - a[3]), 0, 1) : 1;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), a: lerp(a[2], b[2], u), f: b[0] !== a[0] ? Math.sign(b[0] - a[0]) : Math.sign(P[P.length - 1][0] - P[0][0]) || 1, v: W.len / W.dur };
}
// his figure on the road, walking: a black silhouette in his straw hat, one hand on the katana sheathed at his hip, his sash trailing. Angles are
// from straight down, + toward where he faces; legs [thigh, shin], arms [upper, fore]
function walkPose(t) {
  const ph = t * T.road.cad * 2 * Math.PI, s = Math.sin(ph), c = Math.cos(ph), leg = (s, c) => [0.42 * s, 0.42 * s - 0.08 - 0.55 * Math.max(0, c)];
  return { lean: 0.1, legs: [leg(s, c), leg(-s, -c)], arms: [[-0.4 * s, -0.4 * s + 0.35], [0.5, 1.9]] };
}
function walkFig(Q, col) {
  const O = walkPose(Q.t), dir = (a, l) => [Math.sin(a) * l, Math.cos(a) * l], add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const hip = [0, -Math.max(...O.legs.map(([a, b]) => Math.cos(a) * 11 + Math.cos(b) * 11))];
  const up = [Math.sin(O.lean), -Math.cos(O.lean)], rot = (p) => [p[0] * -up[1] + p[1] * -up[0], p[0] * up[0] + p[1] * -up[1]], sh = add(hip, [up[0] * 15, up[1] * 15]), hd = add(sh, [up[0] * 5, up[1] * 5]);
  cx.save(); cx.translate(Q.x, Q.y); cx.scale(Q.f, 1);
  const w = [-Q.vx * Q.f * 0.012 - 0.5, -Q.vy * 0.012 + 0.9], wl = Math.hypot(w[0], w[1]), base = add(hip, rot([-3, -2])); // the sash trails against his motion, and droops
  for (const [n, ph, sp] of [[6, 0, 0], [5, 2, 0.35]]) {
    const v = [w[0] / wl, w[1] / wl], pv = [-v[1], v[0]], pts = [];
    for (let i = 0; i <= n; i++) { const wv = Math.sin(Q.t * 7 + i * 1.2 + ph) * 0.9 * i / n; pts.push([base[0] + v[0] * 2.9 * i + pv[0] * (wv + sp * i), base[1] + v[1] * 2.9 * i + pv[1] * (wv + sp * i)]); }
    for (let i = 0; i < n; i++) line([pts[i], pts[i + 1]], 4.2 - 2.8 * i / n, col);
  }
  for (const L of [O.legs[1], O.legs[0]]) { const k = add(hip, dir(L[0], 11)); line([hip, k, add(k, dir(L[1], 11))], 3.6, col); }
  line([add(hip, rot([8, -4])), add(hip, rot([-12, 2]))], 2, col); // the katana, sheathed
  line([hip, sh], 7.5, col);
  for (const A of O.arms) { const e = add(sh, dir(A[0], 7.5)); line([sh, e, add(e, dir(A[1], 6.5))], 2.8, col); }
  cx.fillStyle = col; disc(hd[0], hd[1], 3.6);
  const hc = add(hd, [up[0] * 1.5, up[1] * 1.5]); poly([[-11.5, 1.5], [0, -4.5], [11.5, 1.5], [0, 2.4]].map((p) => add(hc, rot(p)))); // the straw hat
  cx.restore();
}
function jRoof(x, ridge, hw, open) { // a rooftop: curved eaves, a ridge with its ends turned up, the moon on its edge when the night is open
  const eave = ridge + 22, base = H + 40;
  cx.fillStyle = BLK; cx.fillRect(x - hw + 12, eave - 2, 2 * hw - 24, base - eave);
  cx.beginPath(); cx.moveTo(x - hw - 8, eave + 2); cx.quadraticCurveTo(x - hw * 0.55, eave - 2, x - hw * 0.42, ridge + 4); cx.lineTo(x + hw * 0.42, ridge + 4);
  cx.quadraticCurveTo(x + hw * 0.55, eave - 2, x + hw + 8, eave + 2); cx.lineTo(x + hw - 4, eave + 7); cx.lineTo(x - hw + 4, eave + 7); cx.closePath(); cx.fill();
  cx.fillRect(x - hw * 0.44, ridge, hw * 0.88, 5); poly([[x - hw * 0.44, ridge + 5], [x - hw * 0.5, ridge - 6], [x - hw * 0.38, ridge]]); poly([[x + hw * 0.44, ridge + 5], [x + hw * 0.5, ridge - 6], [x + hw * 0.38, ridge]]);
  if (!open) return;
  cx.fillStyle = '#f6bba5'; cx.fillRect(x - hw * 0.44, ridge - 0.6, hw * 0.88, 1.4);
  line([[x - hw - 8, eave + 1.5], [x - hw * 0.55, eave - 2.8], [x - hw * 0.43, ridge + 3]], 1.1, 'rgba(246,187,165,0.7)'); line([[x + hw * 0.43, ridge + 3], [x + hw * 0.55, eave - 2.8], [x + hw + 8, eave + 1.5]], 1.1, 'rgba(246,187,165,0.7)');
}
function jPlace(i, x, ridge) { // each rooftop carries its night's place in small: nothing, banners, lanterns, the pagoda
  cx.fillStyle = BLK;
  if (i === 1) for (const d of [-1, 1]) { const px = x + d * 60; cx.fillRect(px - 1, ridge - 58, 2, 62); poly([[px, ridge - 56], [px - d * 14, ridge - 54], [px - d * 12, ridge - 24], [px, ridge - 26]]); }
  if (i === 2) for (const d of [-58, -30, 30, 58]) { cx.fillRect(x + d - 0.5, ridge + 14, 1, 6); cx.fillStyle = '#ff7040'; rrect(x + d - 3.5, ridge + 20, 7, 10, 2.5); cx.fill(); cx.fillStyle = BLK; }
  if (i === 3) { cx.save(); cx.translate(x + 66, ridge + 4); cx.scale(0.32, 0.32); const iv = IV; IV = 1; pagoda(0, 0); IV = iv; cx.restore(); }
}
function jMoonDraw(M, N, open, edge) { // edge (v0.13): a thin dark ring and a pale one outside it, so it holds on dark painting
  if (edge) { cx.strokeStyle = 'rgba(10,7,9,0.55)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(M.x, M.y, M.r + 1.5, 0, 7); cx.stroke(); }
  if (!open) { cx.fillStyle = '#1c0c12'; disc(M.x, M.y, M.r); cx.strokeStyle = `rgba(246,187,165,${edge ? 0.45 : 0.25})`; cx.lineWidth = 1; cx.beginPath(); cx.arc(M.x, M.y, M.r, 0, 7); cx.stroke(); return; }
  const g = cx.createRadialGradient(M.x, M.y, M.r * 0.9, M.x, M.y, M.r * 1.9); g.addColorStop(0, 'rgba(255,226,204,0.3)'); g.addColorStop(1, 'rgba(255,226,204,0)'); cx.fillStyle = g; cx.fillRect(M.x - M.r * 2, M.y - M.r * 2, M.r * 4, M.r * 4);
  moonDraw(MOON_PALE, M.x, M.y, M.r, [[-12, -6, 7], [8, 4, 9], [-2, 13, 5]]);
  const k = 4, Z = M.r * 1.56 * k, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = Math.ceil(2 * M.r * k); // brushed large, then set down small, so every dot keeps its shape
  for (const d of glyphOf(N)) brushDraw(x, brushBuild(d, M.r * k - 0.4325 * Z, M.r * k - 0.51 * Z, Z, INK_TONES.ronin, 1, 1), 1);
  cx.drawImage(c, M.x - M.r, M.y - M.r, 2 * M.r, 2 * M.r);
}
const jWord = (str, x, y) => { cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = 'bold 13px system-ui,sans-serif'; cx.lineWidth = 4; cx.lineJoin = 'round'; cx.strokeStyle = 'rgba(10,7,9,0.85)'; cx.strokeText(str, x, y); cx.fillStyle = PAPER; cx.fillText(str, x, y); };
const jSealsDraw = (sv, x, y, pad) => WAYS.forEach((w, k) => { // v0.10: fire's place, earth's, void's; no best. pad (v0.13): a dark ground under each, so it holds on the painting
  const got = SEAL_LV[sv.seals[w]] != null ? sv.seals[w] : null, sx = x + (k - 1) * T.card.jgap;
  if (pad) { cx.fillStyle = got ? 'rgba(10,7,9,0.5)' : 'rgba(10,7,9,0.82)'; disc(sx, y, T.card.jsize * 0.55); cx.strokeStyle = got ? 'rgba(246,187,165,0.3)' : 'rgba(246,187,165,0.6)'; cx.lineWidth = got ? 0.8 : 1; cx.beginPath(); cx.arc(sx, y, T.card.jsize * 0.55, 0, 7); cx.stroke(); } // v0.15.1: a seal not yet earned sits on a darker disc with a paler edge, so it still reads on dark ground
  seal(got || { fire: 'sword', earth: 'earth', void: 'wind' }[w], sx, y, T.card.jsize, 1, k, !got);
});
function journeyDraw() { // the fallback: the town's skyline at night, one silhouette climbing to the castle, and the four rooftops on it
  const Tp = VT - 10, L = VL - 10, Wd = VR - VL + 20;
  let g = cx.createLinearGradient(0, Tp, 0, H); g.addColorStop(0, '#06020a'); g.addColorStop(0.4, '#3a0914'); g.addColorStop(0.78, '#a91d27'); g.addColorStop(1, '#e44a46');
  cx.fillStyle = g; cx.fillRect(L, Tp, Wd, VB - Tp + 20);
  const r = makeRng(17); cx.fillStyle = 'rgba(253,240,225,0.5)'; for (let k = 0; k < 40; k++) disc(L + r() * Wd, Tp + r() * 150, 0.5 + r() * 0.8); // a few stars
  cx.fillStyle = '#5a0c18'; let x = L; const rr = makeRng(23); // the far town, low along the bottom
  while (x < VR + 20) { const w = 30 + rr() * 50, h = 18 + rr() * 30; poly([[x - 4, H - 40 - h + 5], [x + w / 2, H - 40 - h - 6], [x + w + 4, H - 40 - h + 5], [x + w, H - 40 - h + 9], [x + w, H + 60], [x, H + 60], [x, H - 40 - h + 9]]); x += w * 0.85; }
  // the climb: houses stepping up from the left to the castle, the four rooftops on it
  cx.fillStyle = '#1a070d'; const steps = [[L, 352], [70, 340], [250, 318], [430, 280], [620, 244], [760, 205], [VR + 20, 192]];
  cx.beginPath(); cx.moveTo(L, VB + 20); steps.forEach(([sx, sy], k) => { if (k) { const [px, py] = steps[k - 1]; for (let q = px; q < sx; q += 36) { const yy = lerp(py, sy, (q - px) / (sx - px)); cx.lineTo(q, yy); cx.lineTo(q + 6, yy - 10); cx.lineTo(q + 30, yy - 10); cx.lineTo(q + 36, yy); } } }); cx.lineTo(VR + 20, VB + 20); cx.closePath(); cx.fill();
  const cxs = 808, cb = 192; cx.fillStyle = BLK; // the castle at the top of the climb: a stone base, three roofs, a crest
  poly([[cxs - 52, cb + 60], [cxs - 40, cb], [cxs + 40, cb], [cxs + 52, cb + 60]]);
  for (let k = 0; k < 3; k++) { const w = 74 - k * 18, y = cb - 22 - k * 34; cx.fillRect(cxs - w * 0.36, y, w * 0.72, 26); poly([[cxs - w / 2 - 10, y + 4], [cxs - w * 0.3, y - 2], [cxs, y - 12], [cxs + w * 0.3, y - 2], [cxs + w / 2 + 10, y + 4], [cxs + w / 2, y + 9], [cxs - w / 2, y + 9]]); }
  cx.fillStyle = 'rgba(246,187,165,0.6)'; cx.fillRect(cxs - 30, cb - 0.6, 60, 1.2); cx.fillStyle = '#ff7040'; for (let k = 0; k < 3; k++) cx.fillRect(cxs - 14 + k * 11, cb - 12 - k * 34, 4, 4);
  NIGHTS.forEach((N, i) => {
    const [x0, rg] = JR[i], open = nightOpen(N.id);
    jRoof(x0, rg, 74, open); jPlace(i, x0, rg); jMoonDraw(jMoon(i), N, open);
    if (!open) return;
    jWord(N.word, x0, rg - 52); jSealsDraw(nightSave(N.id), x0, rg + 46);
  });
  const li = Math.max(0, NIGHTS.findIndex((N) => N.id === journey.last)), A = ART.im['ronin-ready'], P = RP.ready;
  if (A && ART.ron.ok) { const [x0, rg] = JR[li], sc = 0.05, ro = rimOff(x0 + 32); for (const [dx, dy, t] of [[ro[0], ro[1], '#f6cfba'], [0, 0, BLK]]) blit(P.file, x0 + 32 + dx, rg + 1 + dy, P.fx, P.by, sc, 1, 1, t); }
}
// the road, made once at the size it is drawn (device pixels), in tiles a screen wide, so a frame lays down one or two of them
const ROAD = { key: null, tiles: [], tw: 0, k: 1 };
function roadTiles(E) {
  const R = T.road, Hd = Math.round(E.h * E.dpr), tw = Math.ceil(E.w * E.dpr), key = `${Hd}|${tw}`;
  if (ROAD.key === key) return ROAD;
  const A = ART.im['road-scroll'].im, k = Hd / R.h, Wd = Math.round(R.w * k), q = A.width / R.w; // q: painting pixels to a unit
  ROAD.key = key; ROAD.tw = tw; ROAD.k = k; ROAD.tiles = [];
  for (let x0 = 0; x0 < Wd; x0 += tw) { const w = Math.min(tw, Wd - x0), c = Object.assign(document.createElement('canvas'), { width: w, height: Hd }); c.getContext('2d').drawImage(A, x0 / k * q, 0, w / k * q, A.height, 0, 0, w, Hd); ROAD.tiles.push(c); }
  return ROAD;
}
// v0.26: UNTOUCHED on the road. Each lit stop's patch of the road, lit and made once at the size drawn (in order, so where two lights meet the
// second is laid on the first); a frame lays each patch over the tiles, breathing a few per cent toward the unlit road beneath it.
const LIGHT = { key: null, ps: [] };
function roadLights(E, RD) {
  const lit = NIGHTS.map((N, i) => (nightOpen(N.id) && marksGot(N.id).untouched ? i : -1)).filter((i) => i >= 0), key = `${RD.key}|${lit}|${T.secret.reach}`;
  if (LIGHT.key === key) return LIGHT.ps;
  const D = RD.k, Hd = RD.tiles.length ? RD.tiles[0].height : 0, rr = 31, ext = rr * T.secret.reach; LIGHT.key = key; LIGHT.ps = [];
  for (const i of lit) {
    const [x, y] = RS()[i].at, my = y - T.road.moon, px = Math.max(0, Math.floor((x - ext) * D)), py = Math.max(0, Math.floor((my - ext) * D)), pw = Math.ceil((x + ext) * D) - px, ph = Math.min(Hd, Math.ceil((my + ext) * D)) - py;
    const c = Object.assign(document.createElement('canvas'), { width: pw, height: ph }), g = c.getContext('2d');
    RD.tiles.forEach((t, n) => { const tx = n * RD.tw - px; if (tx < pw && tx + t.width > 0) g.drawImage(t, tx, -py); });
    for (const q of LIGHT.ps) g.drawImage(q.c, q.x - px, q.y - py);
    g.setTransform(D, 0, 0, D, -px, -py); lightDraw(g, x, my, rr, 1, D);
    LIGHT.ps.push({ i, c, x: px, y: py });
  }
  return LIGHT.ps;
}
const BADGE = {};
function roadBadge(i, N, open, sv, D) { // a stop's moon, word and seals, made once at the size drawn (D: device px to a unit); its ground point at (x0, y0)
  const R = T.road, wr = open && !!(sv.marks || {}).bloodless, key = `${open}|${JSON.stringify(sv.seals)}|${wr}|${ART.seals.ok}|${ART.mark.ok}|${D}`, B = BADGE[i]; if (B && B.key === key) return B;
  const x0 = 62, y0 = R.moon + 62, w = x0 + R.seals[0] + 2.5 * T.card.jgap + 10, h = y0 + 30, c = Object.assign(document.createElement('canvas'), { width: Math.ceil(w * D), height: Math.ceil(h * D) }), keep = cx;
  cx = c.getContext('2d'); cx.setTransform(D, 0, 0, D, x0 * D, y0 * D);
  jMoonDraw({ x: 0, y: -R.moon, r: 31 }, N, open, true);
  if (wr) wreathDraw(0, -R.moon, 31); // v0.26: BLOODLESS, on the moon's rim, above everything there
  if (open) { jWord(N.word, 0, -R.word); jSealsDraw(sv, R.seals[0] + T.card.jgap, R.seals[1], true); }
  cx = keep; return (BADGE[i] = { key, c, x0, y0 });
}
function roadDraw(ctx, E, J) { // a frame: the tiles in view, the marks and each stop's badge, the furthest open night's moon breathing, the ronin
  const R = T.road, RD = roadTiles(E), D = RD.k, ox = Math.round(J.off * D), vw = E.w / roadK(E);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  RD.tiles.forEach((c, n) => { const x = n * RD.tw - ox; if (x < ctx.canvas.width && x + c.width > 0) ctx.drawImage(c, x, 0); });
  const Br = T.secret.breath, br = 1 - Br[0] * (0.5 + 0.5 * Math.sin(J.t * 2 * Math.PI / Br[1])); // v0.26: the light on the land, breathing slowly
  for (const q of roadLights(E, RD)) { const x = q.x - ox; if (x < ctx.canvas.width && x + q.c.width > 0) { ctx.globalAlpha = br; ctx.drawImage(q.c, x, q.y); ctx.globalAlpha = 1; } }
  NIGHTS.forEach((N, i) => { const [x, y] = RS()[i].at, B = roadBadge(i, N, nightOpen(N.id), nightSave(N.id), D); if (x + 160 < J.off || x - 80 > J.off + vw) return; ctx.drawImage(B.c, Math.round((x - B.x0) * D) - ox, Math.round((y - B.y0) * D)); });
  ctx.setTransform(D, 0, 0, D, -ox, 0); cx = ctx; DS = D;
  for (let i = NIGHTS.length; i < RS().length; i++) { const [x, y] = RS()[i].at, my = Math.max(y - R.moon, 31 + 6); // not yet: a small unlit moon above its place on the road, no word, no seals (v0.15.1: the size of a stop's moon, and plain)
    cx.fillStyle = 'rgba(10,7,9,0.7)'; disc(x, y - 4, 3); jMoonDraw({ x, y: my, r: 31 }, null, false, true); }
  memScrolls(J); // v0.16
  duelRoadDraw(J); // v0.30: the student at his stop
  for (const k of roadHeads()) { const [x, y] = RS()[k].at, pu = 0.5 + 0.5 * Math.sin(J.t * 3); cx.strokeStyle = `rgba(251,238,221,${0.25 + 0.45 * pu})`; cx.lineWidth = 1.6; cx.beginPath(); cx.arc(x, y - R.moon, 36 + 3 * pu, 0, 7); cx.stroke(); } // the furthest open night, while it has no seal, breathes
  const fs = R.fig, W = J.walk, glow = (x, y, a) => { const r = R.glow[0] * fs, g = cx.createRadialGradient(x, y - 22 * fs, 0, x, y - 22 * fs, r); g.addColorStop(0, `rgba(255,226,204,${R.glow[1] * a})`); g.addColorStop(1, 'rgba(255,226,204,0)'); cx.fillStyle = g; cx.fillRect(x - r, y - 22 * fs - r, 2 * r, 2 * r); }; // a little light about him, so he holds on the dark ground
  if (W) { const Q = roadAt(W, W.t); if (Q.a > 0.01) { glow(Q.x, Q.y, Q.a); cx.globalAlpha = Q.a; for (const [dx, dy, col] of [[0.5, -0.9, RIMC], [0, 0, BLK]]) { cx.save(); cx.translate(Q.x + dx, Q.y + dy); cx.scale(fs, fs); walkFig({ x: 0, y: 0, t: W.t, f: Q.f, vx: Q.f * 30, vy: 0 }, col); cx.restore(); } cx.globalAlpha = 1; } }
  else { const [x, y] = RS()[J.li()].at, P = RP.ready; glow(x, y, 1);
    if (ART.ron.ok) for (const [dx, dy, t] of [[0.5, -0.9, '#f6cfba'], [0, 0, BLK]]) blit(P.file, x + dx, y + 1 + dy, P.fx, P.by, 0.05 * fs, 1, 1, t);
    else for (const [dx, dy, col] of [[0.5, -0.9, RIMC], [0, 0, BLK]]) { cx.save(); cx.translate(x + dx, y + dy); cx.scale(fs, fs); walkFig({ x: 0, y: 0, t: 0, f: 1, vx: 0, vy: 0 }, col); cx.restore(); } }
  ctx.restore();
}
const ROADP = {}, roadShow = (i) => { const [a, h, o] = T.road.show; return [a, Math.max(h, RS()[i].past[1].length * T.road.per), o]; }; // v0.45: a longer line is held longer
function roadPast(ctx, E, v, i, u) { // the painting of the place from his walk out, brushed in over the darkened road, its line beneath
  const R = T.road, p = ROADP[i] || (ROADP[i] = { f: RS()[i].past[0], cap: RS()[i].past[1] }), d = roadShow(i), end = d[0] + d[1] + d[2];
  if (u >= 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(5,3,6,${R.veil * Math.min(sstep(0, d[0] * 0.6, u), 1 - sstep(d[0] + d[1], end, u))})`; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
  DS = v.s * E.dpr; talkDraw(ctx, E, v, 'road', p, u, d, talkLay(E, v, p.Q || (p.Q = [p])));
}
// =====================================================================================================================================
// v0.16 (prd-v0.16.md): memories, earned and kept. When a memory's first showing ends, A MEMORY RETURNS and its name, with a scroll (at dawn
// under the count lines, on the road above him, after the duel at the left). On the road each stop keeps a scroll per memory, open
// and lit once earned, tied and dim before; an earned one glows once the next time the road is shown; a tap on it plays the memory again over
// the road (a tap moves on, back leaves), a tap on a tied one only shakes it.
// =====================================================================================================================================
Object.assign(CAP, { memo: T.mem.cap[0], memn: T.mem.cap[1], memc: T.mem.title.cap, tied: T.mem.tied.cap });
const memGot = (m) => (m.road != null ? roadSeen().includes(m.road + 1) : m.got());
const memOut = (m) => !m.late || memGot(m); // v0.45: whether the road has its scroll at all
const memsAt = (i, end) => MEMS.filter((m) => m.stop === i && !m.end === !end && memOut(m));
const memOwed = () => { const a = EN.save.get('memGlow', []); return Array.isArray(a) ? a.filter((k) => typeof k === 'string') : []; };
function memEarn(key, where) { // a first showing has ended: the notice; a scroll not on the screen now owes a glow
  if (where !== 'road' && !memOwed().includes(key)) EN.save.set('memGlow', [...memOwed(), key]);
  return { m: MEMS.find((q) => q.key === key), t: 0, where };
}
function memNoteTick(N, dt) { if (N.t === 0) snd.memo(); N.t += dt; const d = T.mem.note; return N.t < d[0] + d[1] + d[2]; }
// a scroll on its side, T.mem.len long, its middle at (x, y): tied (rolled, the cord round it) or partly open (hanging from its rod, the pale
// paper out, the rest still rolled below); lit: a warm glow behind it (0 to 1); the painted ones in their place once they come
function scrollDraw(c, x, y, open, a = 1, lit = 0, rot = 0) {
  const L = T.mem.len, h = L / 2, r = 3.6;
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= a;
  if (lit > 0) { const R = L * 1.4, g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(255,232,210,${0.8 * lit})`); g.addColorStop(0.5, `rgba(255,226,204,${0.35 * lit})`); g.addColorStop(1, 'rgba(255,226,204,0)'); c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R); }
  const A = ART.scroll.ok && ART.im[SCROLL[open ? 0 : 1]];
  if (A) { const w = L * 1.15, hh = w * A.im.height / A.im.width; c.drawImage(A.im, -w / 2, -hh / 2, w, hh); c.restore(); return; }
  const roll = (y0) => { const g = c.createLinearGradient(0, y0 - r, 0, y0 + r); g.addColorStop(0, '#e2d2b2'); g.addColorStop(0.45, '#bca784'); g.addColorStop(1, '#6a5a44'); c.fillStyle = g; c.fillRect(-h + 1.5, y0 - r, L - 3, 2 * r); c.fillStyle = '#2a1a12'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * (h - 1.2), y0, 1.7, r + 0.7, 0, 0, 7); c.fill(); } };
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (!open) {
    roll(0); c.fillStyle = '#a3302a'; c.fillRect(-1.3, -r - 0.4, 2.6, 2 * r + 0.8); // the cord, tied round it
    c.strokeStyle = '#a3302a'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(0, r); c.quadraticCurveTo(1.8, r + 3, 4, r + 5.5); c.moveTo(0, r); c.quadraticCurveTo(-1.2, r + 3.4, -2.8, r + 6); c.stroke();
  } else {
    const top = -10, bot = 5;
    c.fillStyle = '#f2e8d2'; c.fillRect(-h + 2.6, top, L - 5.2, bot - top + 1); // the paper
    c.strokeStyle = 'rgba(38,26,22,0.8)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-h + 4.5, 2.5); c.lineTo(-h + 8, -2.5); c.lineTo(-h + 10.5, 0); c.lineTo(-h + 13.5, -4.5); c.lineTo(-h + 17.5, 2.5); c.stroke(); // a mountain in ink
    c.fillStyle = 'rgba(170,40,36,0.85)'; c.beginPath(); c.arc(h - 6, -5.5, 1.6, 0, 7); c.fill(); // a red sun
    c.fillStyle = '#2a1a12'; c.fillRect(-h + 1, top - 1.8, L - 2, 1.8); // the rod it hangs from
    c.strokeStyle = '#a3302a'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-5, top - 1.6); c.quadraticCurveTo(0, top - 6.5, 5, top - 1.6); c.stroke(); // its cord, loose
    roll(bot + r);
  }
  c.restore();
}
function memNoteDraw(ctx, E, x, y, s, N) { // the notice, its middle at screen (x, y), s px to a unit: the scroll, open and lit; the words wiped in beside it
  const d = T.mem.note, u = N.t, end = d[0] + d[1] + d[2]; if (u <= 0 || u >= end) return;
  const A = inkWord('memo', N.head || 'A MEMORY RETURNS'), B = inkWord('memn', N.m.name, ['#cfa892', '#f1dfcb']), sl = T.mem.len, gap = 9, w = Math.max(A.w, B.w), tw = sl + gap + w, x0 = -tw / 2 + sl + gap;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = sstep(0, d[0] * 0.6, u) * (1 - sstep(d[0] + d[1], end, u));
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, tw * 0.62); g.addColorStop(0, 'rgba(8,6,8,0.62)'); g.addColorStop(0.7, 'rgba(8,6,8,0.4)'); g.addColorStop(1, 'rgba(8,6,8,0)');
  ctx.save(); ctx.scale(1, 0.3); ctx.fillStyle = g; ctx.fillRect(-tw * 0.62, -tw * 0.62, tw * 1.24, tw * 1.24); ctx.restore();
  scrollDraw(ctx, -tw / 2 + sl / 2, 0, true, 1, Math.sin(Math.PI * clamp(u / (end * 0.8), 0, 1)));
  ctx.beginPath(); ctx.rect(x0 - 6, -30, (w + 12) * ease(u / d[0]), 60); ctx.clip();
  ctx.shadowColor = 'rgba(10,7,9,0.95)'; ctx.shadowBlur = 4 * s * E.dpr;
  for (const [I, yy] of [[A, -7], [B, 9]]) ctx.drawImage(I.c, x0 + I.w / 2 - I.W / 2, yy - I.H / 2, I.W, I.H);
  ctx.restore();
}
function memNotePlay(ctx, E, v) { // after the duel: left of its card; at dawn: under the count lines, beside the moon
  const N = S.memNote; let x = (v.hud.l + MX) / 2, y = T.mem.duel;
  if (N.where === 'dawn') { x = dawnCols(v).words; y = T.mem.dawn; }
  memNoteDraw(ctx, E, v.ox + x * v.s, v.oy + y * v.s, v.s, N);
}
// a memory watched again, each panel [in, hold, out]; tell: one telling, or none: the memory from its start, the arrival's painting and then every
// reading earned there. A panel's tell is the telling whose seal is lit while it shows
function memPanels(m, tell) {
  const F = T.scene.full.panel, out = [], say = (k, plain, way) => (way === 'plain' ? plain : (TELL[k] || [null, null])[way === 'blood' ? 0 : 1]), first = tell || tellsOf(m)[0]; // v0.21
  const add = (p, way) => { p.d = [F[0], (p.wait ? p.long : T.scene.read.walk) - F[0], F[1]]; p.tell = way; out.push(p); }; // v0.28: a panel with words holds until a tap or its long
  const row = (f, c) => { const hold = pastHold(c); return { f, cap: c, hold, long: readLong(c, hold), wait: !!c }; };
  const read = (key, road) => { for (const r of talkRows(key, road)) add(talkPanel(r), road === 'earth' && !m.late ? 'plain' : road); };
  if (m.key === 'twenty') {
    if (first === 'plain') for (const w of STORY.first) add(talkPanel([null, w]), 'plain');
    for (const [f, cap] of PAST) if (tellsPainting(f)) add(row(f, T.scene.captions ? say(f, cap, first) : null), first);
    if (tellsPainting(FACE.join('|'))) out.push({ face: true, d: faceDur(), tell: first });
  } else if (m.end) read('palace', m.end);
  else {
    if (m.road != null) { const P = RS()[m.road].past; if (P && tellsPainting(P[0])) add(row(P[0], say(m.key, P[1], first !== 'plain' && tellOpen(m, first) ? first : 'plain')), first); }
    if (READ[m.key]) for (const r of ROADS) if (rdHas(m.key, r) && (!tell || tell === r || (tell === 'plain' && r === 'earth'))) read(m.key, r);
  }
  return out;
}
// v0.21: which tellings of a memory are open, from the seals held on its night: plain always; blood with blood or fire held there; mercy with
// light or void (a deeper seal of a way holds the shallower's place, as the powers read it)
const TELL_WAY = { blood: ['fire', -2], mercy: ['void', 2] };
const tellOpen = (m, k, seals = nightSave(m.tell[k]).seals) => { const [w, d] = TELL_WAY[k], l = SEAL_LV[seals[w]]; return l != null && (d < 0 ? l <= d : l >= d); };
// v0.45: and a road whose reading is held at that stop has its telling, whatever the seal; the student's memory has only what he was given; an
// ending is told one way
const tellsOf = (m) => (m.end ? ['plain'] : m.tell ? ['plain', ...['blood', 'mercy'].filter((k) => tellOpen(m, k) || rdHas(m.key, k))] : ['mercy', 'blood'].filter((k) => rdHas(m.key, k)));
const TELL_SEAL = { plain: 'earth', blood: 'blood', mercy: 'light' };
function tellBegin(D, had) { // at the dawn a seal first opens a telling of an earned memory: the notices wait their turn after the seal's own business
  if (!D.seal || !D.way) return;
  D.tells = [];
  for (const k of ['blood', 'mercy']) {
    if (TELL_WAY[k][0] !== D.way || !tellOpen({ tell: { [k]: NT.id } }, k, { [D.way]: D.seal }) || (had && tellOpen({ tell: { [k]: NT.id } }, k, { [D.way]: had }))) continue;
    for (const m of MEMS) if (m.tell && m.tell[k] === NT.id && memGot(m)) D.tells.push({ m, k });
  }
  if (!D.tells.length) return;
  const at = Math.max(D.textAt, D.gift ? D.giftAt + T.power.line.at[1] : 0) + T.mem.tell.note, n = T.mem.note; // "tap to go again" waits for them all
  D.readyAt = Math.max(D.readyAt, at + D.tells.length * (n[0] + n[1] + n[2]) + 0.2); S.overAt = now + D.readyAt - T.over.wait;
}
function tellNoteStep() { // the next waiting notice, once the count lines (and a power's line) are in and no other notice is showing
  const D = S.dawn; if (!D || !D.tells || !D.tells.length || S.memNote || rdDue()) return;
  if (D.t < Math.max(D.textAt, D.gift ? D.giftAt + T.power.line.at[1] : 0) + T.mem.tell.note) return;
  const q = D.tells.shift(); S.memNote = { m: q.m, t: 0, where: 'dawn', head: 'ANOTHER TELLING OPENS', tell: q.k };
}
// the row of a replay's tellings: each one's touch target (screen px), centred at the screen's foot
const tellRects = (E, n) => { const C = T.mem.tell, y = E.h - E.safe.bottom - C.foot - C.hit; return Array.from({ length: n }, (_, i) => ({ x: E.w / 2 + (i - (n - 1) / 2) * C.gap - C.hit / 2, y, w: C.hit, h: C.hit })); };
function tellsDraw(ctx, E, M, a) {
  if (M.tells.length < 2) return;
  const C = T.mem.tell; cx = ctx;
  tellRects(E, M.tells.length).forEach((r, i) => { const k = M.tells[i], on = k === M.tell, x = r.x + r.w / 2, y = r.y + r.h / 2;
    ctx.save(); ctx.globalAlpha = a * (on ? 1 : C.dim);
    if (on) { ctx.strokeStyle = 'rgba(251,238,221,0.7)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, C.size * 0.78, 0, 7); ctx.stroke(); }
    seal(TELL_SEAL[k], x, y, C.size, 1, i); ctx.restore(); });
}
const memKey = (M, i) => (M.L[i].face ? 'face' : 'm' + i);
function memPlayBegin(m, tell) { const L = memPanels(m, tell); return L.length ? { m, L, i: 0, u: -T.mem.play.lead, t: 0, gone: [], end: null, tell: tell || tellsOf(m)[0], tells: tellsOf(m) } : null; } // tell: the one now showing
function memNext(M) { // the panel showing fades from where it stands; the next begins
  if (M.i >= M.L.length) return;
  const p = M.L[M.i]; M.gone.push({ p, k: memKey(M, M.i), u: clamp(M.u, 0, p.d[0] + p.d[1]), a: 1 }); M.i++; M.u = 0;
  if (M.i < M.L.length) M.tell = M.L[M.i].tell; // v0.45: the memory runs on from one road's reading to the next, and its seal with it
}
function memPlayStep(M, dt) { // false once it is over
  M.t += dt; M.u += dt;
  for (const g of M.gone) g.a -= dt / Math.max(0.05, g.p.d[2]);
  M.gone = M.gone.filter((g) => { if (g.a > 0) return true; talkDrop(g.k); return false; });
  if (M.i < M.L.length && M.u >= M.L[M.i].d[0] + M.L[M.i].d[1]) memNext(M);
  if (M.pr) presentStep(M, dt);
  else if (M.i >= M.L.length && !M.gone.length && M.end == null) { if (M.m.key === 'twenty' && !M.prDone && presentCan()) presentBegin(M); else M.end = M.t; }
  return !(M.end != null && M.t >= M.end + T.mem.play.dark[1]);
}
function memPlayEnd(M) { for (let i = 0; i < M.L.length; i++) talkDrop(memKey(M, i)); M.pr = null; for (const k of ['s0', 's1', 's2']) talkDrop(k); }
// v0.28: Twenty years ago watched again goes on past the face into the present, as the first dawn played it: back at the cleft, the wrapped
// sword drawn from the rock and unwrapped, the look, the cut through the flame, the sheathe. It plays on night 1's place with a run of its own,
// swapped in only while it steps and draws (the road keeps none of it); it saves nothing; a tap ends it (the dark closes, then the road).
const presentCan = () => ART.scene.ok && ART.herm.ok && ART.ron.ok && ART.fall.ok && ART.kat.ok;
function presentIn(M, fn) { const kS = S, kN = NT; S = M.pr.S; NT = NIGHTS[0]; try { return fn(); } finally { S = kS; NT = kN; } }
function presentBegin(M) {
  const kS = S, kN = NT; NT = NIGHTS[0];
  try {
    newRun(); updRonin(0);
    const Q = scCues(true), SC = { t: Q.up[0], short: false, again: true, Q, done: false, kat: false, e0: EN.time, g: scGeo(), from: null, rags: null };
    S.dawn = { t: 0, sc: SC }; S.over = true; scPose(SC);
    M.pr = { S, SC, out: null };
  } finally { S = kS; NT = kN; }
}
function presentStep(M, dt) {
  const P = M.pr;
  if (P.out == null) { presentIn(M, () => scStep(S.dawn, dt)); if (P.SC.done) P.out = 0; return; }
  if ((P.out += dt) >= T.mem.play.out) { M.pr = null; M.prDone = true; M.end = M.t; }
}
const presentCut = (M) => { if (M.pr && M.pr.out == null) M.pr.out = 0; };
function memPlayDraw(ctx, E, v, M) {
  const Pl = T.mem.play, va = (M.prDone ? 1 : Pl.veil) * (M.prDone ? 1 : sstep(0, Pl.dark[0], M.t)) * (M.end != null ? 1 - sstep(M.end, M.end + Pl.dark[1], M.t) : 1);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(5,3,6,${va})`; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
  DS = v.s * E.dpr;
  const lay = talkLay(E, v, M.L, M.tells.length > 1 ? T.mem.tell.foot + T.mem.tell.hit : 0), one = (p, k, u, a) => (p.face ? scFace(ctx, E, v, u, a) : talkDraw(ctx, E, v, k, p, u, p.d, lay, a));
  for (const g of M.gone) one(g.p, g.k, g.u, g.a);
  if (M.i < M.L.length) {
    const p = M.L[M.i]; one(p, memKey(M, M.i), M.u, 1);
    const q = M.L[M.i + 1], u = M.u - p.d[0] - p.d[1]; if (q && !q.face && u > -T.scene.panel.prep) one(q, memKey(M, M.i + 1), Math.min(u, -1e-6), 1); // made just before it is shown
    const w = p.wait ? M.u - p.hold - T.scene.read.mark.at : -1; if (w >= 0) markDraw(ctx, E, w); // v0.28: the same quiet mark as the first telling's
  }
  if (M.pr) { // v0.28: the present, over it all; when it is over or cut, the dark closes on it
    presentIn(M, () => scDraw(ctx, E, v, S.dawn));
    const a = M.pr.out == null ? 0 : ease(clamp(M.pr.out / Pl.out, 0, 1));
    if (a > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(5,3,6,${a})`; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
    return;
  }
  if (!M.prDone) tellsDraw(ctx, E, M, va / Pl.veil); // v0.21
}
// on the road (its units): where a memory's scroll lies at its stop, its touch target (screen px), how it glows once
const memSpot = (m) => { const [x, y] = RS()[m.stop].at, M = T.mem, o = m.end ? M.ends : M.at; return [x + o[0] + memsAt(m.stop, m.end).indexOf(m) * M.gap, y + o[1]]; };
const memRect = (m, E, off) => { const k = roadK(E), [x, y] = memSpot(m), r = T.mem.hit / 2; return { x: (x - r - off) * k, y: (y - r) * k, w: 2 * r * k, h: 2 * r * k }; };
const memGlow = (t) => (t == null ? 0 : Math.sin(Math.PI * clamp(t / T.mem.glow, 0, 1)));
const TIED_TONE = ['#cfa892', '#f1dfcb'];
const tiedLines = (key) => { const t = TIED[key], n = t.length, cut = t.split(' ').reduce((b, _, i, a) => { const at = a.slice(0, i + 1).join(' ').length; return n > T.mem.tied.wrap && i < a.length - 1 && Math.abs(at - n / 2) < Math.abs(b - n / 2) ? at : b; }, 0); return (cut ? [t.slice(0, cut), t.slice(cut + 1)] : [t]).map((q) => inkWord('tied', q, TIED_TONE)); }; // a long line is brushed in two, broken near its middle
// v0.21.1: where the line by a tied scroll sits (road units): the nearest place to it, whole size first, that clears every moon, name, seal, mark,
// scroll, the ronin and the two buttons; failing all, the one that covers least
function tiedPlace(m, E, off) {
  const M = T.mem, Td = M.tied, R = T.road, k = roadK(E), vw = E.w / k, L = tiedLines(m.key), I = { w: Math.max(...L.map((q) => q.w)), cap: L[0].cap * (1 + 1.5 * (L.length - 1)) }, [sx, sy] = memSpot(m), p = Td.pad, rd = M.len * 0.66 + 2;
  const O = [], box = (x0, y0, x1, y1) => O.push([x0 - p / 2, y0 - p / 2, x1 + p / 2, y1 + p / 2]);
  NIGHTS.forEach((N, i) => { const [x, y] = RS()[i].at; box(x - 33, y - R.moon - 33, x + 33, y - R.moon + 33);
    if (!nightOpen(N.id)) return;
    box(x - 26, y - R.word - 8, x + 26, y - R.word + 8);
    if (marksGot(N.id).bloodless) { const q = 31 * secretReach(); box(x - q, y - R.moon - q, x + q, y - R.moon + q); } // v0.26: the wreath
    box(x + R.seals[0] + T.card.jgap * -0.5 - 3, y + R.seals[1] - 17, x + R.seals[0] + 2.5 * T.card.jgap + 3, y + R.seals[1] + 17); });
  for (let i = NIGHTS.length; i < RS().length; i++) { const [x, y] = RS()[i].at, my = Math.max(y - R.moon, 37); box(x - 33, my - 33, x + 33, my + 33); }
  MEMS.filter(memOut).forEach((q) => { const [x, y] = memSpot(q); box(x - rd, y - rd - 4, x + rd, y + rd + (memGot(q) ? 24 : 4)); });
  { const [x, y] = RS()[journey.li()].at; box(x - 18, y - 50, x + 18, y + 4); }
  for (const b of [jBack(E), jLesson(E), jSmith(E)]) box(off + b.x / k, b.y / k, off + (b.x + b.w) / k, (b.y + b.h) / k);
  const lo = off + E.safe.left / k + 4, hi = off + vw - E.safe.right / k - 4, top = E.safe.top / k + 4, bot = E.h / k - E.safe.bottom / k - 4;
  const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  let best = null;
  for (const kk of [1, (1 + Td.min) / 2, Td.min]) {
    const w = I.w * kk + 8, h = I.cap * kk + 8, C = [];
    for (const dy of [0, 1, 2, 3, 4, 5]) for (const [al, ay] of [[0, -1], [0, 1], [1, 0], [-1, 0], [0.5, -1], [0.5, 1], [-0.5, -1], [-0.5, 1]]) { // beside it, then above and below it, aligned to it or off to one side
      const x = al === 1 ? sx + rd + 3 + w / 2 : al === -1 ? sx - rd - 3 - w / 2 : sx + al * w, y = ay ? sy + ay * (rd + 3 + h / 2 + dy * 7) : sy + (dy - 2.5) * 7; C.push([x, y]); }
    for (const [x, y] of C) { const r = [x - w / 2, y - h / 2, x + w / 2, y + h / 2], out = r[0] < lo || r[2] > hi || r[1] < top || r[3] > bot ? 1e6 : 0, a = out + O.reduce((q, o) => q + over(r, o), 0) + 0.01 * Math.hypot(x - sx, y - sy);
      if (!best || a < best.a - 1e-6) best = { a, x, y, kk, w, h }; }
    if (best && best.a < 1) break;
  }
  return { x: best.x, y: best.y, kk: best.kk, w: best.w, h: best.h, clear: best.a < 1 };
}
function tiedDraw(J) { // the line, in the road's units, brushed in by the scroll
  const Td = T.mem.tied, F = J.tied, u = F.t, d = Td.show, end = d[0] + d[1] + d[2]; if (u <= 0 || u >= end) return;
  const L = tiedLines(F.m.key), kk = F.kk, a = sstep(0, d[0] * 0.6, u) * (1 - sstep(d[0] + d[1], end, u));
  cx.save(); cx.globalAlpha = a;
  cx.save(); cx.translate(F.x, F.y); cx.scale(1, 0.4); const g = cx.createRadialGradient(0, 0, 0, 0, 0, F.w * 0.62); g.addColorStop(0, `rgba(8,6,8,${Td.ground})`); g.addColorStop(0.7, `rgba(8,6,8,${Td.ground * 0.65})`); g.addColorStop(1, 'rgba(8,6,8,0)'); cx.fillStyle = g; cx.fillRect(-F.w * 0.62, -F.w * 0.62, F.w * 1.24, F.w * 1.24); cx.restore();
  const W = Math.max(...L.map((q) => q.W)) * kk;
  cx.beginPath(); cx.rect(F.x - W / 2, F.y - F.h, W * ease(u / d[0]), 2 * F.h); cx.clip(); cx.shadowColor = 'rgba(10,7,9,0.95)'; cx.shadowBlur = 3 * DS;
  L.forEach((I, j) => cx.drawImage(I.c, F.x - I.W * kk / 2, F.y + (j - (L.length - 1) / 2) * I.cap * 1.5 * kk - I.H * kk / 2, I.W * kk, I.H * kk)); cx.restore();
}
function memScrolls(J) { // each stop's scrolls, on a dark ground as the seals are, so they hold on the painting
  for (const m of MEMS) {
    if (!memOut(m)) continue;
    const [x, y] = memSpot(m), got = memGot(m), F = J.fx[m.key] || {}, N = J.note && J.note.m === m ? J.note : null, rd = T.mem.len * 0.66;
    if (x + 30 < J.off || x - 30 > J.off + EN.w / roadK(EN)) continue;
    cx.fillStyle = got ? 'rgba(10,7,9,0.5)' : 'rgba(10,7,9,0.78)'; disc(x, y, rd);
    cx.strokeStyle = got ? 'rgba(246,187,165,0.35)' : 'rgba(246,187,165,0.5)'; cx.lineWidth = got ? 0.8 : 1; cx.beginPath(); cx.arc(x, y, rd, 0, 7); cx.stroke();
    const gl = N ? memGlow(N.t * T.mem.glow / (T.mem.note[0] + T.mem.note[1])) : memGlow(F.g);
    if (gl > 0) { cx.strokeStyle = `rgba(251,238,221,${0.85 * gl})`; cx.lineWidth = 1.6; cx.beginPath(); cx.arc(x, y, rd + 2 + 5 * gl, 0, 7); cx.stroke(); } // the glow: a pale ring breathing out once
    const sh = F.s != null ? 0.3 * Math.sin(F.s * 38) * (1 - F.s / T.mem.shake) : 0;
    scrollDraw(cx, x, y, got, got ? 1 : 0.75, gl, sh);
    const ex = got ? tellsOf(m).slice(1) : [], Dt = T.mem.tell.dots; // v0.21: a dot for each telling beyond the plain
    ex.forEach((k, j) => { cx.fillStyle = Dt.col[k === 'blood' ? 0 : 1]; disc(x + (j - (ex.length - 1) / 2) * Dt.gap, y + Dt.below, Dt.r); });
  }
  if (J.tied) tiedDraw(J); // v0.21.1
}
const journey = {
  last: 1,
  enter(E) { EN = E; artLoad(); swordLoad(wornId()); for (const k in READ) taleLoad(k, ROADS.filter((r) => rdHas(k, r))); // v0.45: the readings it can show again
    this.t = 0; this.last = +E.save.get('last', 1) || 1; this.walk = null; this.show = null; this.card = null; this.off = this.back ?? null; this.back = null; this.vel = 0; this.drag = null; this.note = null; this.mem = null; this.fx = {}; this.tied = null; this.duel = false; },
  exit() { if (this.mem) memPlayEnd(this.mem); this.mem = null; talkDrop('road'); },
  li() { return Math.max(0, NIGHTS.findIndex((N) => N.id === this.last)); },
  rest(E) { // his stop in view, about a third of the way across; v0.36: and the next stop, if open, clear of the buttons at the top right (the palace's moon stands high on the road), while his own stays in view
    const k = roadK(E), i = this.li(), x = RS()[i].at[0], o = clamp(x - E.w / k * T.road.rest, 0, roadMax(E)), n = RS()[i + 1], H_ = T.road.hit, B = jLesson(E), Sm = jSmith(E);
    if (!n || i + 1 >= NIGHTS.length || !nightOpen(NIGHTS[i + 1].id) || (n.at[1] - H_[1]) * k > Sm.y + Sm.h) return o;
    return clamp(Math.max(o, n.at[0] + Math.max(H_[0], T.mem.at[0] + T.mem.hit / 2) - (B.x - 8) / k), 0, Math.min(roadMax(E), Math.max(o, x - 60 / k))); // its moon and its memory's scroll
  },
  update(dt, E) {
    EN = E; artTick(dt); this.t += dt;
    if (!roadOn()) return;
    const R = T.road, mx = roadMax(E), W = this.walk;
    if (this.off == null) this.off = this.rest(E);
    if (W && W.wait) { // v0.14: the road slid away from him: it is brought back to him before he sets off
      const Q = roadAt(W, 0), want = clamp(Q.x - E.w / roadK(E) * (Q.f > 0 ? R.lead : 1 - R.lead), 0, mx);
      this.off += (want - this.off) * Math.min(1, dt * R.bring); this.vel = 0; if (Math.abs(want - this.off) * roadK(E) < 2) W.wait = false;
    } else if (W) {
      W.t += dt; const Q = roadAt(W, W.t), want = clamp(Q.x - E.w / roadK(E) * (Q.f > 0 ? R.lead : 1 - R.lead), 0, mx);
      this.off += (want - this.off) * Math.min(1, dt * R.follow); this.vel = 0;
      const n = Math.floor(W.t * R.cad); if (n > W.steps && Q.a > 0.5) snd.step(); W.steps = n;
      if (W.t >= W.dur) this.arrive(E, W.to);
    } else if (this.show) { this.show.t += dt; const d = roadShow(this.show.i); if (this.show.t >= d[0] + d[1] + d[2]) this.toNote(E); }
    else if (this.note) { if (!memNoteTick(this.note, dt)) this.noteEnd(E); } // v0.16: a memory returns, then the night
    else if (!this.drag && this.vel) { this.off += this.vel * dt; this.vel *= Math.exp(-R.glide * dt); if (Math.abs(this.vel) < 5) this.vel = 0; }
    if (this.off < 0 || this.off > mx) { this.off = clamp(this.off, 0, mx); this.vel = 0; } // firm ends
    if (this.mem && !memPlayStep(this.mem, dt)) { memPlayEnd(this.mem); this.mem = null; } // v0.16: a memory watched again, then the road as it was
    if (this.tied && (this.tied.t += dt) >= T.mem.tied.show[0] + T.mem.tied.show[1] + T.mem.tied.show[2]) this.tied = null; // v0.21.1
    for (const k in this.fx) { const F = this.fx[k]; if (F.g != null && (F.g += dt) > T.mem.glow) delete F.g; if (F.s != null && (F.s += dt) > T.mem.shake) delete F.s; }
    if (!W && !this.show && !this.note && !this.mem) { const vw = E.w / roadK(E), owed = memOwed(); // an earned scroll owed a glow glows once it is on the screen
      for (const m of MEMS) if (owed.includes(m.key) && memGot(m)) { const x = memSpot(m)[0]; if (x > this.off + 10 && x < this.off + vw - 10) { this.fx[m.key] = { ...this.fx[m.key], g: 0 }; E.save.set('memGlow', memOwed().filter((k) => k !== m.key)); } } }
  },
  toNote(E) { // v0.16: the first arrival's painting is over (or cut short): it is earned, and said so above him; then the night
    const i = this.show.i, m = MEMS.find((q) => q.road === i); if (!roadSeen().includes(i + 1)) E.save.set('roadSeen', [...roadSeen(), i + 1]);
    this.show = null; talkDrop('road');
    if (m) this.note = { ...memEarn(m.key, 'road'), i }; else this.go(E, i);
  },
  noteEnd(E) { this.go(E, this.note.i); },
  begin(E, i) { // v0.16.1: a night entered from the road: its painting first, if it is unseen (walked, skipped, or standing there); then the notice; then the night
    this.walk = null; this.last = NIGHTS[i].id;
    if (pastOf(i)) this.show = { i, t: 0 }; else this.go(E, i);
  },
  arrive(E, i) { // the walk is over: the first time at a place he passed on his walk out, its painting; then the night
    this.begin(E, i);
  },
  go(E, i) { // v0.16: a painting counts as seen once it is over or cut short (toNote); a player who leaves mid-painting sees it again
    this.walk = null; this.show = null; this.note = null; talkDrop('road'); NT = NIGHTS[i];
    if (this.duel) { this.duel = false; E.setScene('play', { duel: true, story: true }); return; } // v0.30: he walked to the student
    E.setScene('play', { lesson: NT.id === 1 && !lessonDone(), story: true }); }, // v0.7: night 1's first time begins with the lesson
  render(ctx, E) {
    if (portrait(E)) { turnCard(ctx, E); return; }
    const v = fit(E); cx = ctx; IV = 0; RIMC = '#f6cfba'; DS = v.s * E.dpr; now = this.t;
    if (roadOn()) { if (this.off == null) this.off = this.rest(E); roadDraw(ctx, E, this); DS = v.s * E.dpr; }
    else {
      const key = NIGHTS.map((N) => `${nightOpen(N.id)}${nightSave(N.id).best}${Object.keys(sealsGot(N.id)).sort()}`).join('|') + this.last + ART.ron.ok;
      ctx.drawImage(layerFor('journey', E, v, key, journeyDraw), 0, 0, E.w, E.h);
      ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s);
      for (const k of roadHeads()) { const M = jMoon(k), pu = 0.5 + 0.5 * Math.sin(this.t * 3); cx.strokeStyle = `rgba(251,238,221,${0.25 + 0.45 * pu})`; cx.lineWidth = 1.6; cx.beginPath(); cx.arc(M.x, M.y, M.r + 5 + 3 * pu, 0, 7); cx.stroke(); } // the furthest open night, while it has no seal, breathes
      ctx.restore();
    }
    const back = () => jBackDraw(E, ctx);
    back();
    const l = jLesson(E); E.roundRect(l.x, l.y, l.w, l.h, 10, 'rgba(10,7,9,0.55)', 'rgba(251,238,221,0.35)'); E.text('tutorial', l.x + l.w / 2, l.y + l.h / 2, { size: 15, weight: '700', color: PAPER }); // v0.7
    const m = jSmith(E); E.roundRect(m.x, m.y, m.w, m.h, 10, 'rgba(10,7,9,0.55)', 'rgba(251,238,221,0.35)'); E.text('smith', m.x + m.w / 2, m.y + m.h / 2, { size: 15, weight: '700', color: PAPER }); // v0.29
    const W = this.walk;
    if (this.show) roadPast(ctx, E, v, this.show.i, this.show.t);
    else if (W && W.past && W.t > W.dur - T.scene.panel.prep) roadPast(ctx, E, v, W.to, W.t - W.dur); // made just before it is shown
    if (this.note && roadOn()) { const k = roadK(E), [x, y] = RS()[this.note.i].at, m = 100 * k; memNoteDraw(ctx, E, clamp((x - this.off) * k, m, E.w - m), (y - T.mem.road) * k, k, this.note); } // v0.16: above him
    if (this.mem) { memPlayDraw(ctx, E, v, this.mem); back(); } // v0.16: over the road; back stays on top
    if (this.card) sealCard(ctx, E, v, heldOn(this.card)); // v0.11
  },
  onPointerDown(p) {
    this.shut = null; if (this.card) { this.cardId = p.id; return; }
    if (!roadOn() || this.walk || this.show || this.note || this.mem || this.drag) return;
    if (Math.abs(this.vel) > T.road.catch) p.jCaught = true; // a touch on a gliding road only stops it
    this.vel = 0; this.drag = { id: p.id, x: 0, off: 0, moved: false, hist: [] };
  },
  onPointerMove(p, E) { // the road follows the finger once it has moved further than a tap may
    const D = this.drag; if (!D || D.id !== p.id) return;
    if (!D.moved) { if (Math.hypot(p.x - p.startX, p.y - p.startY) <= T.road.slop) return; D.moved = p.jMoved = true; this.tied = null; D.x = p.startX; D.off = this.off; }
    this.off = clamp(D.off - (p.x - D.x) / roadK(E), 0, roadMax(E)); D.hist.push([this.t, this.off]); if (D.hist.length > 12) D.hist.shift();
  },
  onPointerUp(p) {
    if (this.card && p.id === this.cardId) { this.card = null; this.shut = p; } // v0.11: any touch closes the seven seals
    const D = this.drag; if (!D || D.id !== p.id) return; this.drag = null;
    if (!D.moved || p.cancelled) return;
    const h = D.hist.filter((q) => this.t - q[0] <= 0.1), a = h[0], b = h[h.length - 1]; // let go moving: it glides on
    this.vel = h.length > 1 && b[0] > a[0] ? clamp((b[1] - a[1]) / (b[0] - a[0]), -T.road.fling, T.road.fling) : 0;
  },
  onTap(p, E) {
    if (this.t < T.over.menuGrace) return;
    this.tied = null; // v0.21.1: a tap anywhere clears the line; a tap on a tied scroll writes its own below
    if (p === this.shut || this.card) { this.shut = null; return; } // v0.11: the touch that closed the seven seals does nothing else
    if (this.mem) { // v0.16: back leaves the memory at once; any other tap moves it on (v0.21: a telling's seal starts it again in that telling)
      if (E.hit(jBack(E), p)) { memPlayEnd(this.mem); this.mem = null; return; }
      const M = this.mem; if (M.pr || M.prDone) { presentCut(M); return; } // v0.28: in the present a tap ends it
      const i = M.tells.length > 1 ? tellRects(E, M.tells.length).findIndex((r) => E.hit(r, p)) : -1;
      if (i < 0) memNext(M); else if (M.tells[i] !== M.tell) { memPlayEnd(M); this.mem = memPlayBegin(M.m, M.tells[i]); }
      return;
    }
    const drop = () => { this.walk = null; this.show = null; this.note = null; this.duel = false; talkDrop('road'); }; // v0.14: the buttons win over a walk and a painting: he stays where he started
    if (!p.jMoved && E.hit(jBack(E), p)) { drop(); E.setScene('menu'); return; }
    if (!p.jMoved && E.hit(jLesson(E), p)) { drop(); E.setScene('play', { lesson: true }); return; } // v0.7: always reachable
    if (!p.jMoved && E.hit(jSmith(E), p)) { drop(); smith.road = this.off; E.setScene('smith'); return; } // v0.29; v0.29.1: where the road was
    if (this.walk) { this.begin(E, this.walk.to); return; } // a second tap anywhere else skips the walk (v0.16.1: the painting still comes, if unseen)
    if (this.show) { this.toNote(E); return; } // and a tap ends the painting early (v0.16: then the notice)
    if (this.note) { this.noteEnd(E); return; } // a tap ends the notice: the night
    if (p.jMoved) return; // a drag is not a tap
    if (p.jCaught) return; // a touch on a gliding road only stops it (the buttons work all the same)
    const li = this.li();
    if (!roadOn()) { // the fallback's rooftops: a tap begins the night at once
      const v = fit(E);
      for (let i = 0; i < NIGHTS.length; i++) if (nightOpen(NIGHTS[i].id) && E.hit(jSeals(i, v), p)) { this.card = NIGHTS[i].id; return; } // v0.11: its seals open the card, never the night
      for (let i = 0; i < NIGHTS.length; i++) if (E.hit(jRect(i, v), p) && nightOpen(NIGHTS[i].id)) { this.go(E, i); return; }
      return;
    }
    for (const m of MEMS) if (memOut(m) && E.hit(memRect(m, E, this.off), p)) { if (!memGot(m)) { this.fx[m.key] = { ...this.fx[m.key], s: 0 }; this.tied = { m, t: 0, ...tiedPlace(m, E, this.off) }; } else this.mem = memPlayBegin(m); return; } // v0.16: a scroll, before the seals and the stop
    for (let i = 0; i < NIGHTS.length; i++) if (nightOpen(NIGHTS[i].id) && E.hit(rSeals(i, E, this.off), p)) { this.card = NIGHTS[i].id; return; }
    const di = T.duel.stop - 1; this.duel = false;
    if (duelOpen() && E.hit(dRoadRect(E, this.off), p)) { this.duel = true; if (di === li) this.begin(E, di); else { snd.init(); this.walk = roadPath(li, di); const sx = (RS()[li].at[0] - this.off) * roadK(E); this.walk.wait = sx < T.road.edge || sx > E.w - T.road.edge; } return; } // v0.30: a tap on the student walks there as a tap on the stop does, then the duel
    for (let i = 0; i < NIGHTS.length; i++) if (E.hit(rStop(i, E, this.off), p) && nightOpen(NIGHTS[i].id)) { // he walks there first, unless he is there
      if (i === li) this.begin(E, i); else { snd.init(); this.walk = roadPath(li, i); const sx = (RS()[li].at[0] - this.off) * roadK(E); this.walk.wait = sx < T.road.edge || sx > E.w - T.road.edge; } // v0.14: never off screen
      return;
    }
  },
  // for the checks and the filming: where things are on the screen now, and the walk as it stands
  duelRect(E) { return duelOpen() && roadOn() ? dRoadRect(E, this.off == null ? this.rest(E) : this.off) : null; }, // v0.30
  stopRect(i, E) { return roadOn() ? rStop(i, E, this.off == null ? this.rest(E) : this.off) : jRect(i, fit(E)); },
  sealsRect(i, E) { return roadOn() ? rSeals(i, E, this.off == null ? this.rest(E) : this.off) : jSeals(i, fit(E)); },
  road() { const W = this.walk; return { on: roadOn(), bad: ART.road.bad, off: this.off, vel: this.vel, drag: !!(this.drag && this.drag.moved), max: roadMax(EN), last: this.last, walk: W ? { from: W.from, to: W.to, t: W.t, wait: !!W.wait, dur: W.dur, at: roadAt(W, W.t), past: W.past && W.past[0] } : null, show: this.show ? { i: this.show.i, t: this.show.t } : null, seen: roadSeen(), tiles: ROAD.tiles.length }; },
  // v0.16: each memory (earned, glowing, shaking), the one being watched again, the notice, the glows still owed
  mems() { const M = this.mem; return { list: MEMS.map((m) => ({ key: m.key, stop: m.stop, got: memGot(m), out: memOut(m), glow: (this.fx[m.key] || {}).g ?? null, shake: (this.fx[m.key] || {}).s ?? null })), owed: memOwed(), scroll: ART.scroll.ok,
    play: M ? { key: M.m.key, i: M.i, n: M.L.length, t: M.t, end: M.end, u: M.u, wait: M.i < M.L.length && !!M.L[M.i].wait, pr: M.pr ? { t: M.pr.SC.t, Q: { up: M.pr.SC.Q.up, draw: M.pr.SC.Q.draw, sheathe: M.pr.SC.Q.sheathe, end: M.pr.SC.Q.end }, done: M.pr.SC.done, out: M.pr.out, kat: M.pr.SC.kat, pose: M.pr.S.rn.g && M.pr.S.rn.g.p, cutAge: scCutAge(M.pr.SC) } : null, prDone: !!M.prDone, L: M.L.map((p) => p.f || (p.face ? 'face' : 'words')), panels: Object.keys(PANELS), tell: M.tell, tells: M.tells, caps: M.L.map((p) => p.cap || (p.poem ? p.poem.join('\n') : null)), boxes: M.L.map((p) => p.box || null), seals: M.tells.length > 1 ? tellRects(EN, M.tells.length) : [] } : null, note: this.note ? { key: this.note.m.key, t: this.note.t } : null, tied: this.tied ? { key: this.tied.m.key, text: TIED[this.tied.m.key], t: this.tied.t, x: this.tied.x, y: this.tied.y, w: this.tied.w, h: this.tied.h, kk: this.tied.kk, clear: this.tied.clear } : null,
    tells: Object.fromEntries(MEMS.map((m) => [m.key, memGot(m) ? tellsOf(m) : []])) }; }, // v0.21
};
// =====================================================================================================================================
// v0.22 (prd-v0.22): the title is his home. The hermitage as night 1 draws it, him with the brush (the katana once the first dawn has been
// seen), and on a cord from off the left edge to his drying line's post one hanging scroll for each night: a cleared night's character
// dressed as its best dawn left it (the deepest seal held on either side; at the same depth, mercy's), that seal small at its foot; a night
// not yet cleared hangs blank. Each scroll is made once at its drawn pixel size; a frame lays each down turned a little. Should the place's
// paintings fail, the title is the rooftop it was.
// =====================================================================================================================================
function bestSeal(id) {
  let b = null;
  for (const k of Object.values(nightSave(id).seals)) { const lv = SEAL_LV[k]; if (lv == null) continue; const o = b && SEAL_LV[b]; if (!b || Math.abs(lv) > Math.abs(o) || (Math.abs(lv) === Math.abs(o) && lv > o)) b = k; }
  return b;
}
const shrink = (src, px) => { let c = src; while (c.width / 2 >= px) { const t = Object.assign(document.createElement('canvas'), { width: Math.ceil(c.width / 2), height: Math.ceil(c.height / 2) }); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); c = t; } return c; };
const CHARB = new Map(), CHAR_Z = 240; // a night's character at a level, brushed once at the dawn's size (its flames, blood and glow in proportion), centred
function charBig(N, lv) {
  const key = `${N.id}|${lv}`; let c = CHARB.get(key); if (c) return c;
  const Z = CHAR_Z, side = Math.ceil(1.6 * Z), C = side / 2, X0 = C - 0.4325 * Z, Y0 = C - 0.51 * Z, GL = glyphOf(N), keep = cx;
  const mk = (tone) => GL.map((d) => brushBuild(d, X0, Y0, Z, tone, 1, 1)), D = { box: { X0, Y0, Z }, lv, n: GL.length, quick: quickOf(N) };
  c = Object.assign(document.createElement('canvas'), { width: side, height: side }); const x = cx = c.getContext('2d');
  if (lv > 0) { // mercy's side: white, on a dark wash (the dawn's darkened sky, small); light and void glow, void rings
    const g = x.createRadialGradient(C, C, 0, C, C, 0.64 * Z); g.addColorStop(0, 'rgba(6,3,7,0.92)'); g.addColorStop(0.7, 'rgba(6,3,7,0.84)'); g.addColorStop(1, 'rgba(6,3,7,0)'); x.fillStyle = g; x.fillRect(0, 0, side, side);
    const Wt = mk(INK_TONES.saint);
    if (lv >= 2) {
      const L = Object.assign(document.createElement('canvas'), { width: side, height: side }); for (const B of Wt) brushDraw(L.getContext('2d'), B, 1);
      const g4 = shrink(L, side / 4), g8 = shrink(g4, side / 8);
      x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.9; x.drawImage(g8, 0, 0, side, side); x.globalAlpha = 0.6; x.drawImage(g4, 0, 0, side, side); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    }
    for (const B of Wt) brushDraw(x, B, 1);
    if (lv === 3) levelExtra(D, null, 99);
  } else if (lv === -1) for (const B of mk(INK_TONES.samurai)) brushDraw(x, B, 1); // sword: red
  else if (lv < 0) charDress(x, side, mk(lv === -3 ? INK_TONES.ronin : INK_TONES.wet), lv, D.box, N.seed); // v0.41: blood: wet with its streaks; fire: black, cracked and glowing
  else for (const B of mk(INK_TONES.ronin)) brushDraw(x, B, 1);
  cx = keep; CHARB.set(key, c); return c;
}
const TSC = { key: '', c: [], made: 0 }; // the scrolls at the screen's pixel size
const SCR_TOP = -2, SCR_PAD = 5;
function scrollMake(N, kind) {
  const Ti = T.title, w = Ti.w, h = Ti.h, d = DS, keep = cx, foot = 11 + h;
  const c = Object.assign(document.createElement('canvas'), { width: Math.ceil((w + 2 * SCR_PAD) * d), height: Math.ceil((foot + 8 - SCR_TOP) * d) }), x = cx = c.getContext('2d');
  x.scale(d, d); x.translate(w / 2 + SCR_PAD, -SCR_TOP);
  x.strokeStyle = '#1a0f0c'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(-w * 0.36, 10); x.lineTo(0, 0.4); x.lineTo(w * 0.36, 10); x.stroke(); // the hanging string
  const g = x.createLinearGradient(0, 11, 0, foot); g.addColorStop(0, Ti.paper[0]); g.addColorStop(1, Ti.paper[1]); x.fillStyle = g; x.fillRect(-w / 2, 11, w, h);
  x.strokeStyle = 'rgba(96,52,34,0.45)'; x.lineWidth = 0.6; x.strokeRect(-w / 2 + 2, 13, w - 4, h - 4); // the mount's inner edge
  if (kind) {
    const big = charBig(N, SEAL_LV[kind]), side = big.width * Ti.z / CHAR_Z, gy = 11 + h * 0.4;
    x.save(); x.beginPath(); x.rect(-w / 2, 11, w, h); x.clip(); x.drawImage(shrink(big, side * d), -side / 2, gy - side / 2, side, side); x.restore();
    const sy = foot - 4 - Ti.seal / 2; if (SEAL_LV[kind] > 0) { x.fillStyle = 'rgba(10,7,9,0.55)'; x.beginPath(); x.arc(0, sy, Ti.seal * 0.56, 0, 7); x.fill(); } // mercy's pale seals on a dark ground, so they read on the paper
    seal(kind, 0, sy, Ti.seal, 1, 0);
  }
  x.fillStyle = '#1a0f0c'; rrect(-w / 2 - 2.5, 8.6, w + 5, 3, 1.2); x.fill(); // the rod it hangs from
  rrect(-w / 2 - 3.5, foot - 1, w + 7, 5, 2.2); x.fill(); x.fillStyle = '#4a2c1e'; rrect(-w / 2 - 3.5, foot - 0.2, 2.4, 3.4, 1); x.fill(); rrect(w / 2 + 1.1, foot - 0.2, 2.4, 3.4, 1); x.fill(); // its weight, the roller's ends caught by the moon
  cx = keep; return c;
}
const cordAt = (t) => { const Ti = T.title, [ax, ay] = Ti.cord, [bx, by] = T.herm.paint.post, cy = (ay + by) / 2 + 2 * Ti.sag; return [lerp(ax, bx, t), (1 - t) ** 2 * ay + 2 * t * (1 - t) * cy + t * t * by]; };
function titleScrolls() { // the cord and one scroll a night; returns what each shows (for the checks)
  const Ti = T.title, [ax] = Ti.cord, bx = T.herm.paint.post[0], kinds = NIGHTS.map((N) => bestSeal(N.id)), key = `${DS}|${ART.seals.ok}|${kinds.join()}`;
  if (TSC.key !== key) { TSC.key = key; TSC.c = NIGHTS.map((N, i) => scrollMake(N, kinds[i])); TSC.made += TSC.c.length; }
  const [x0, y0] = cordAt(0), [x1, y1] = cordAt(1), cy = (y0 + y1) / 2 + 2 * Ti.sag;
  cx.strokeStyle = 'rgba(20,10,12,0.85)'; cx.lineWidth = 0.9; cx.beginPath(); cx.moveTo(x0, y0); cx.quadraticCurveTo((x0 + x1) / 2, cy, x1, y1); cx.stroke();
  const [A, R] = Ti.stir, w = Ti.w;
  TSC.c.forEach((c, i) => {
    const [hx, hy] = cordAt((Ti.x0 + i * Ti.gap - ax) / (bx - ax));
    cx.save(); cx.translate(hx, hy); cx.rotate(A * Math.sin(now * R[i % R.length] + i * 1.9)); cx.drawImage(c, -w / 2 - SCR_PAD, SCR_TOP, c.width / DS, c.height / DS); cx.restore();
  });
  return kinds;
}
// =====================================================================================================================================
// v0.29, the smith (prd-v0.29.md): the painted forge; him at the left holding the sword he wears; the ladders' marks at the top; one ladder's
// swords in a rack, the plainest at the bottom. A tap on an open sword wears it; a closed one shakes, and shows what it asks in seals.
// =====================================================================================================================================
const FORGE = { im: null, ok: false, bad: false };
function forgeLoad() { if (FORGE.im) return; const im = FORGE.im = new Image(); im.onload = () => { FORGE.ok = true; }; im.onerror = () => { FORGE.bad = true; }; im.src = 'assets/forge.webp'; }
function smithForge(E) { // v0.29.1: where the painted forge lies (its scale, its top left) and where its smith begins, in screen px
  const C = T.smith.forge, k = C.h * E.h / C.size[1], x = E.w * C.x - C.at[0] * k, y = E.h * C.ground - C.at[2] * k;
  return { k, x, y, w: C.size[0] * k, h: C.size[1] * k, smith: x + C.at[1] * k };
}
// the rack: between him and the painted smith, clear of the right thumb's corner (v0.29.1: the smith at his anvil and his fire stay in view)
const smithPanel = (E) => ({ x0: E.safe.left + E.w * T.smith.rack[0], x1: Math.min(smithForge(E).smith - T.smith.rack[1], E.w - E.safe.right - 100) });
function smithMarks(E) { const C = T.smith.mark, P = smithPanel(E), n = SMITH.length, w = n * C.box + (n - 1) * C.gap, x = (P.x0 + P.x1) / 2 - w / 2; return SMITH.map((L, i) => ({ x: x + i * (C.box + C.gap), y: E.safe.top + C.y, w: C.box, h: C.box })); }
function smithRows(E, li) { // one ladder's rows, its first rung at the bottom: { id, x, y, w, h }; every ladder's rows the same height, 44 px at least where it fits
  const C = T.smith, M = C.mark, P = smithPanel(E), top = E.safe.top + M.y + M.box + C.row[2], bot = E.h - C.foot[0] - Math.min(E.safe.bottom, C.foot[1]), n = Math.max(...SMITH.map((L) => L.rungs.length));
  const g = clamp((bot - top - 44 * n) / (n - 1), C.row[2], C.row[1]), h = Math.min(C.row[0], (bot - top - g * (n - 1)) / n);
  return SMITH[li].rungs.map(([id], i) => ({ id, x: P.x0, w: P.x1 - P.x0, h, y: bot - h - i * (h + g) }));
}
const RACK_LEN = Math.max(...Object.values(SWORDS).filter((D) => !D.kat).map((D) => D.tip[0] - CROP[D.file][0])); // the longest sword in the rack, candidate pixels
function rackSword(id, r, open, dx) { // a sword laid in its row at the rack's one scale, hilt left, its middle on the row's middle
  const D = SWORDS[id], C = T.smith, kat = D.kat, file = kat ? KAT.file : D.sheathed ? D.file + '-sheathed' : D.file, A = ART.im[file]; if (!A) return false;
  const cs = kat ? C.ref / KLEN : 1, room = r.w - C.need.w - 14, wPx = A.im.width / A.k * cs, hPx = A.im.height / A.k * cs;
  const ss = Math.min(room * C.fit[0] / RACK_LEN, r.h * C.fit[1] / hPx), d = cs * ss * EN.dpr, rim = D.rim === 'pale', w = wPx * ss, h = hPx * ss, x = r.x + 10 + dx, y = r.y + r.h / 2 - h / 2;
  const put = (c, ox = 0, oy = 0) => cx.drawImage(c, x + ox, y + oy, w, h);
  if (!open) { cx.globalAlpha = C.shut; const e = pre(A, d, '#efdcc6'); for (let i = 0; i < 8; i++) put(e, Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)); // closed (v0.29.1): a plain dark shape, rimmed pale
    cx.globalAlpha = 1; put(pre(A, d, '#140f11')); return { x, y, w, h }; }
  cx.globalAlpha = rim ? C.rim : 1; const e = pre(A, d, rim ? '#efdcc6' : '#0a0709'); for (let i = 0; i < 8; i++) put(e, Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4));
  cx.globalAlpha = 1; put(pre(A, d)); return { x, y, w, h };
}
function cordDraw(b) { // v0.32: a blunt sword's row: a knotted cord bound across the blade, drawn in code, no word
  const x = b.x + b.w * 0.62, y = b.y + b.h / 2, k = Math.max(5, Math.min(9, b.h * 0.42));
  cx.save(); cx.lineCap = 'round';
  for (const [lw, col] of [[3.6, 'rgba(10,7,9,0.85)'], [1.7, '#e0cc9c']]) {
    cx.strokeStyle = col; cx.fillStyle = col; cx.lineWidth = lw; cx.beginPath();
    cx.moveTo(x - 3, y - k); cx.lineTo(x - 1, y + k); cx.moveTo(x + 2, y - k); cx.lineTo(x + 4, y + k); // two turns of cord round the blade
    cx.moveTo(x + 1, y + k); cx.quadraticCurveTo(x - 2, y + k + 7, x - 6, y + k + 10); cx.moveTo(x + 2, y + k); cx.quadraticCurveTo(x + 6, y + k + 6, x + 9, y + k + 8); // its two loose ends
    cx.stroke(); cx.beginPath(); cx.arc(x + 1.5, y + k, lw * 0.9 + 0.6, 0, Math.PI * 2); cx.fill(); // the knot
  }
  cx.restore();
}
function needDraw(need, held, r) { // what a closed sword asks, on a small dark plate at its row's right: the seals (lit as held), or earth's rings
  const C = T.smith.need, ring = typeof need === 'number', n = ring ? need : need[1], per = ring ? (n > 3 ? Math.ceil(n / 2) : n) : (n > 2 ? 2 : n), lines = Math.ceil(n / per);
  const step = ring ? C.rgap : C.seal + 2, pw = (per - 1) * step + (ring ? 2 * C.ring + 1.5 : C.seal) + 2 * C.pad, ph = r.h - 4, x0 = r.x + r.w - pw - 3, cy = r.y + r.h / 2;
  E_ROUND({ x: x0, y: r.y + 2, w: pw, h: ph }, 'rgba(8,5,7,0.88)', 'rgba(251,238,221,0.22)');
  const dy = lines > 1 ? (ph - 2 * C.pad) / 2 - (ring ? C.ring + 0.75 : C.seal / 2) : 0;
  for (let i = 0; i < n; i++) { const col = i % per, ln = Math.floor(i / per), x = x0 + C.pad + (ring ? C.ring + 0.75 : C.seal / 2) + col * step, y = cy + (lines > 1 ? (ln ? dy : -dy) : 0), lit = i < held;
    if (ring) { cx.beginPath(); cx.arc(x, y, C.ring, 0, 7); cx.fillStyle = lit ? SMITH[0].col : 'rgba(40,32,34,0.9)'; cx.fill(); cx.lineWidth = 1.5; cx.strokeStyle = lit ? '#fff6e6' : 'rgba(233,220,196,0.3)'; cx.stroke(); continue; }
    if (!lit) { cx.globalAlpha = 0.7; seal(need[0], x, y, C.seal, 1, i, true); cx.globalAlpha = 1; continue; } // one not held: faint, unringed
    cx.fillStyle = 'rgba(255,214,150,0.24)'; disc(x, y, C.seal * 0.62); seal(need[0], x, y, C.seal, 1, i, false); // a held one glows, ringed pale
    cx.beginPath(); cx.arc(x, y, C.seal / 2 + 1.2, 0, 7); cx.lineWidth = 1.2; cx.strokeStyle = 'rgba(255,246,230,0.85)'; cx.stroke();
  }
}
function ladderMark(L, r, on) { // a ladder's mark: a brushed ring in its colour, open at the top like a brush's circle
  const R = T.smith.mark.r, x = r.x + r.w / 2, y = r.y + r.h / 2;
  if (on) { E_ROUND(r, 'rgba(251,238,221,0.16)', 'rgba(251,238,221,0.75)'); }
  else { E_ROUND(r, 'rgba(10,7,9,0.5)', 'rgba(251,238,221,0.25)'); }
  cx.lineCap = 'round'; cx.strokeStyle = L.col;
  for (let i = 0; i < 12; i++) { const a0 = -1.2 + i * 0.47, a1 = a0 + 0.52; cx.lineWidth = 1.4 + 3.4 * Math.sin(Math.PI * (i + 0.5) / 12); cx.beginPath(); cx.arc(x, y, R - 0.6 * Math.sin(i), a0, a1); cx.stroke(); }
}
let E_ROUND = null; // the engine's rounded box, bound while the smith draws
const smith = {
  enter(E) { EN = E; artLoad(); forgeLoad(); S = newRun(); updRonin(0); this.t = 0; this.shk = {}; this.drawn = null;
    const w = wornId(); this.lad = Math.max(0, SMITH.findIndex((L) => L.rungs.some((q) => q[0] === w))); this.sample = { id: w, t: 0 };
    for (const L of SMITH) for (const [id] of L.rungs) swordLoad(id); },
  update(dt, E) { EN = E; artTick(dt); this.t += dt; S.now += dt; now = S.now; updRonin(dt); clothStep(dt); if (this.sample) this.sample.t += dt;
    for (const k in this.shk) if ((this.shk[k] += dt) > T.smith.shake[0]) delete this.shk[k]; },
  render(ctx, E) {
    if (portrait(E)) { turnCard(ctx, E); return; }
    const C = T.smith, v = fit(E); cx = ctx; IV = 0; RIMC = '#f6cfba'; E_ROUND = (r, f, s) => E.roundRect(r.x, r.y, r.w, r.h, 10, f, s);
    ctx.fillStyle = BLK; ctx.fillRect(0, 0, E.w, E.h);
    if (FORGE.ok) { const im = FORGE.im, F = smithForge(E), sx = im.width / T.smith.forge.size[0]; // v0.29.1: the forge to the right, its fire near the edge; left of it, its own edge drawn out
      if (F.x > 0) ctx.drawImage(im, 0, 0, 2 * sx, im.height, 0, F.y, F.x + 1, F.h);
      ctx.drawImage(im, F.x, F.y, F.w, F.h); }
    const s2 = C.him.h * E.h / ((RP.ready.by - CROP['ronin-ready'][1]) * T.paint.ronin), hx = E.safe.left + E.w * C.him.x, hy = E.h - E.safe.bottom - 4;
    const nt = NT; NT = NIGHTS[1]; // he holds the sword he wears, as from night 2 on
    if (S.rn.o && ART.ron.ok) { ctx.save(); ctx.translate(hx - RX * s2, hy - GY * s2); ctx.scale(s2, s2); DS = s2 * E.dpr; KD = null; drawRonStanding(S.rn, S.rn.o); drawRonBlade(S.rn, S.rn.o); ctx.restore(); }
    NT = nt; this.held = KD && KD.file;
    const h = smithHeld(), worn = wornId(), rows = smithRows(E, this.lad), dr = { marks: 0, rows: [], needs: [] };
    smithMarks(E).forEach((r, i) => { ladderMark(SMITH[i], r, i === this.lad); dr.marks++; });
    for (const r of rows) {
      const open = swordOpen(r.id, h), on = r.id === worn, sk = this.shk[r.id], dx = sk != null ? Math.sin(sk * 55) * C.shake[1] * (1 - sk / C.shake[0]) : 0;
      E.roundRect(r.x, r.y, r.w, r.h, 8, on ? 'rgba(251,238,221,0.13)' : 'rgba(10,7,9,0.52)', on ? 'rgba(251,238,221,0.9)' : 'rgba(251,238,221,0.14)');
      const sb = rackSword(r.id, r, open, dx); if (sb) dr.rows.push(r.id);
      if (sb && sb.w && SWORDS[r.id].blunt) { cordDraw(sb); dr.cord = r.id; } // v0.32
      if (!open) { const nd = rungOf(r.id).need; needDraw(nd, Math.min(needHeld(nd, h), typeof nd === 'number' ? nd : nd[1]), r); dr.needs.push(r.id); }
    }
    const Q = this.sample; if (Q && Q.t < C.sample[0] + C.sample[1]) { // the worn sword's line, drawn across the foot
      const P = smithPanel(E), sc = v.s * C.sample[2], Lu = (P.x1 - P.x0) / sc, L = lineOf(Q.id), pts = [];
      for (let i = 0; i <= 28; i++) { const t = C.sample[0] * i / 28; if (t <= Q.t) pts.push({ x: Lu * i / 28, y: -16 * Math.sin(Math.PI * i / 28), t }); }
      ctx.save(); ctx.translate(P.x0, E.h - E.safe.bottom - 18); ctx.scale(sc, sc);
      const lf = C.sample[1] + (C.line.life[1] * L.lv), n = pts.length > 1 ? famLine(pts, linePlain(L) ? { fam: 'plain', lv: 0 } : L, Q.t, lf) : 0; ctx.restore();
      this.line = { id: Q.id, fam: linePlain(L) ? 'plain' : L.fam, lv: L.lv, n, t: Q.t };
    }
    jBackDraw(E, ctx);
    this.drawn = dr;
  },
  onTap(p, E) {
    if (this.t < T.over.menuGrace || portrait(E)) return;
    if (E.hit(jBack(E), p)) { journey.back = this.road; this.road = null; E.setScene('journey'); return; } // v0.29.1: the road as it was left
    const mi = smithMarks(E).findIndex((r) => E.hit(r, p)); if (mi >= 0) { this.lad = mi; return; }
    const h = smithHeld();
    for (const r of smithRows(E, this.lad)) if (E.hit(r, p)) {
      if (swordOpen(r.id, h)) { E.save.set('wear', { sword: r.id }); swordLoad(r.id); this.sample = { id: r.id, t: 0 }; snd.init(); snd.sheath(); }
      else this.shk[r.id] = 0; // a closed sword shakes, and nothing else
      return;
    }
  },
  // for the checks and the stills: the rack as it stands
  geo: { rows: () => { const h = smithHeld(); return smithRows(EN, smith.lad).map((r) => { const nd = rungOf(r.id).need; return { ...r, open: swordOpen(r.id, h), worn: r.id === wornId(), need: nd, held: needHeld(nd, h), art: swordReady(r.id), shake: smith.shk[r.id] ?? null }; }); },
    marks: () => smithMarks(EN).map((r, i) => ({ ...r, key: SMITH[i].key })), lad: () => SMITH[smith.lad].key, worn: () => wornId(), held: () => smithHeld(), drawn: () => smith.drawn, line: () => smith.line || null,
    him: () => smith.held || null, forge: () => ({ ok: FORGE.ok, bad: FORGE.bad }), ready: (id) => swordReady(id), SMITH, SWORDS },
};

// =====================================================================================================================================
// v0.44 (prd-v0.44.md), the friends' kit: the about scroll (from the title), the feedback card (the same scroll) and the small card that offers
// it at a won dawn (the "strip" in the names). The words are FRIENDS, the numbers T.friends. FR is the scroll while it is up, else null: from the title it is the
// `friends` scene (so none of the title's tabs sit on it), from the dawn it is a layer of `play` (so the dawn stays as it was). Its widgets
// are one list (frLayout) that the drawing and the touch both read. Every touch is a finger that began and lifted on the same thing; a second
// finger does nothing. A scroll is drawn once per state into its own canvas.
// =====================================================================================================================================
let FR = null, BUILD = '';
const frKept = () => { const o = okObj(EN.save.get('friends', null)) || {}; return { stars: +o.stars || 0, enjoy: Array.isArray(o.enjoy) ? o.enjoy : [], spoil: Array.isArray(o.spoil) ? o.spoil : [], again: typeof o.again === 'string' ? o.again : '', offers: +o.offers || 0, refused: +o.refused || 0, answered: !!o.answered, seen: !!o.seen }; };
const frKeep = (patch) => EN.save.set('friends', Object.assign(frKept(), patch));
const frOffer = () => { const k = frKept(); return !k.answered && k.offers < T.friends.offers; }; // left untouched counts as "not now": T.friends.offers in all
const frStandalone = () => navigator.standalone === true || !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches);
function frBuildName() { // the build's number, from the cache its service worker keeps (the release channel has its own name for it)
  if (window.caches) caches.keys().then((ks) => { const n = ks.map((k) => /^ronin-v(\d+)$/.exec(k)).filter(Boolean).map((m) => +m[1]); if (n.length) BUILD = 'v' + Math.max(...n); }).catch(() => {});
}
function frNew(from, view, level, stars = 0) {
  frBuildName();
  const k = frKept(), held = (i) => k[FRIENDS.q[i].key].filter((l) => FRIENDS.q[i].chips.some((c) => c[0] === l)); // what the save holds: to send, or to change
  return { from, view, level, stars: stars || k.stars, enjoy: held(0), spoil: held(1), again: FRIENDS.q[2].chips.some((c) => c[0] === k.again) ? k.again : '', goAt: 0, goTo: '', down: null, seal: EN.time, sending: false };
}
const frGo = (level) => { FR.level = level; FR.goAt = 0; FR.seal = EN.time; };
function frStep() { if (FR && FR.goAt && EN.time >= FR.goAt) frGo(FR.goTo); }
function frClose(E) {
  const from = FR.from; FR = null;
  if (from === 'title') E.setScene('menu');
}
function frView(E) { // the scroll's screen: its scale, its origin, and its size in design units
  const s = E.safe, uw = E.w - s.left - s.right, uh = E.h - s.top - s.bottom, [dw, dh] = T.friends.design, k = Math.min(uw / dw, uh / dh), W = uw / k, C = T.friends.scroll, pw = Math.min(W - 2 * C.side, C.max);
  return { k, ox: s.left, oy: s.top + (uh - dh * k) / 2, W, H: dh, G: { x: (W - pw) / 2, y: C.top, w: pw, h: dh - C.foot - C.top, bot: dh - C.foot } };
}
const frColumn = (W) => clamp(W * 0.28, 200, 250); // the about scroll's left column in a tab
function frLayout(E) { // every thing that answers a touch: { id, x, y, w, h } in design units, with what it takes to draw it
  const V = frView(E), G = V.G, W = V.W, C = T.friends, out = [], add = (id, x, y, w, h, o) => out.push(Object.assign({ id, x, y, w, h }, o)), mid = W / 2;
  const m = 44 / V.k + 0.5, tall = (h) => Math.max(h, m); // 44 px on the shortest page too
  if (FR.level !== 'bye') add('back', 8, 6, 72, tall(48), { kind: 'dark', label: FRIENDS.back });
  else add('bye', 0, 0, W, V.H, {});
  if (FR.view === 'about') {
    if (frStandalone()) add('tell', mid - 150, G.bot - 78, 300, tall(52), { kind: 'ink', label: FRIENDS.about.tell, size: 18 });
    else add('tell', G.x + 34, G.bot - 66, frColumn(W), tall(48), { kind: 'ink', label: FRIENDS.about.tell, size: 17 });
    return out;
  }
  const L = FR.level, ix = G.x + 30, iw = G.w - 60, iy = G.y + 18;
  if (L === 'stars') {
    const step = Math.min(C.star.step, (iw - 20) / 5), h = Math.max(C.star.r + 8, 22), cy = G.y + G.h * 0.6;
    for (let i = 0; i < 5; i++) add('star' + (i + 1), mid + (i - 2.5) * step, cy - h, step, 2 * h, {});
  } else if (L === 'send') {
    add('send', mid - 130, G.y + 140, 260, 60, { kind: 'ink', label: FRIENDS.send, size: 21 });
    add('done', mid - 40, G.bot - 64, 80, tall(48), { kind: 'small', label: FRIENDS.done });
  } else if (L !== 'bye') {
    const n = +L[1], Q = FRIENDS.q[n - 1], A = C.ask, by = G.bot - A.foot, right = ix + iw, step = Math.max(A.step, m);
    for (let i = 0; i < 5; i++) add('star' + (i + 1), mid + (i - 2.5) * step, G.y + A.starY - step / 2, step, step, {}); // what he gave, to change
    if (n === 3) { const bw = (iw - 40) / 3; Q.chips.forEach(([label], i) => add('chip' + i, ix + i * (bw + 20), G.y + A.big, bw, C.big.h, { kind: 'big', label, on: FR.again === label })); }
    else {
      const { cols, gap, h } = C.chip, cw = (iw - gap * (cols - 1)) / cols;
      Q.chips.forEach(([label, pic], i) => { const pos = label === Q.none ? 7 : i; add('chip' + i, ix + (pos % cols) * (cw + gap), G.y + A.chips + Math.floor(pos / cols) * (h + gap), cw, h, { kind: 'chip', label, pic, on: FR[Q.key].includes(label) }); });
      add('next', right - A.next, by, A.next, tall(48), { kind: 'ink', label: FRIENDS.next, size: 17 });
    }
    add('send', right - A.next - A.between - A.send, by, A.send, tall(48), { kind: 'line', label: FRIENDS.send, size: 16 }); // the same place on all three, so a thumb going on never lands on it
    add('skip', ix - 8, by, 80, tall(48), { kind: 'small', label: FRIENDS.skip });
  }
  return out;
}
const frScreen = (E, r) => { const V = frView(E); return { x: V.ox + r.x * V.k, y: V.oy + r.y * V.k, w: r.w * V.k, h: r.h * V.k }; };
const frRects = (E) => Object.fromEntries(frLayout(E).map((r) => [r.id, frScreen(E, r)])); // screen px, for the checks
function frAt(E, x, y) { // what is under a finger: a small thing's touch is at least 44 px each way
  const V = frView(E), px = (x - V.ox) / V.k, py = (y - V.oy) / V.k, m = 44 / V.k, L = frLayout(E);
  for (let i = L.length - 1; i >= 0; i--) { const r = L[i], ex = Math.max(0, (m - r.w) / 2), ey = Math.max(0, (m - r.h) / 2); if (r.id === 'bye' || (px >= r.x - ex && px <= r.x + r.w + ex && py >= r.y - ey && py <= r.y + r.h + ey)) return r.id; }
  return null;
}
function frDown(p, E) { p.fr = true; if (!portrait(E) && !FR.down) FR.down = { id: p.id, on: frAt(E, p.startX, p.startY) }; }
function frUp(p, E) {
  p.fr = true; const d = FR.down; if (!d || d.id !== p.id) return; FR.down = null;
  if (p.cancelled || portrait(E) || !d.on || frAt(E, p.x, p.y) !== d.on) return;
  frAct(E, d.on);
}
function frAct(E, id) {
  const L = FR.level;
  if (FR.goAt) return; // the card is on its way to the next
  if (id === 'back') { // a step back up the card; from its first, out to where it was opened from
    const prev = { q1: FR.from === 'title' ? 'stars' : null, q2: 'q1', q3: 'q2', send: 'q3' }[L]; // from the dawn, question 1 is the card's first screen
    if (FR.view === 'card' && prev) frGo(prev);
    else if (FR.view === 'card' && FR.from === 'title') { FR.view = 'about'; frGo(''); } else frClose(E);
    return;
  }
  if (id === 'done' || id === 'bye') { if (FR.view === 'card' && FR.from === 'title') { FR.view = 'about'; frGo(''); } else frClose(E); return; }
  if (FR.view === 'about') { if (id === 'tell') { Object.assign(FR, frNew('title', 'card', 'stars')); } return; }
  if (id.startsWith('star')) { FR.stars = +id[4]; frKeep({ stars: FR.stars, answered: true }); if (L === 'stars') { FR.goAt = E.time + T.friends.wait; FR.goTo = 'q1'; } }
  else if (id === 'send') frSend(E);
  else if (id === 'next' || id === 'skip') {
    const n = +L[1], key = FRIENDS.q[n - 1].key;
    if (id === 'skip') { FR[key] = key === 'again' ? '' : []; frKeep({ [key]: FR[key] }); }
    frGo(n < 3 ? 'q' + (n + 1) : 'send');
  } else if (id.startsWith('chip')) {
    const Q = FRIENDS.q[+L[1] - 1], label = Q.chips[+id.slice(4)][0];
    if (Q.key === 'again') { FR.again = label; FR.goAt = E.time + T.friends.wait; FR.goTo = 'send'; }
    else {
      let a = FR[Q.key];
      if (a.includes(label)) a = a.filter((q) => q !== label);
      else if (label === Q.none) a = [label];
      else { a = a.filter((q) => q !== Q.none).concat(label); if (Q.key === 'enjoy') a = a.slice(-T.friends.pick); }
      FR[Q.key] = a;
    }
    frKeep({ [Q.key]: FR[Q.key] });
  }
}
function frMessage(E) { // the message a friend sends: a line each, one with no answer left out
  const M = FRIENDS.msg, low = (a) => a.map((q) => q.toLowerCase()).join(', ');
  const seals = NIGHTS.map((N) => [N.id, bestSeal(N.id)]).filter(([, k]) => k).map(([id, k]) => `${M.night} ${id} ${k}`);
  const last = EN.ledger.entries.filter((q) => q.k === 'result').pop(), d = last && last.d;
  return [
    `Ronin ${E.releaseVersion || BUILD || 'dev'} (${E.channel}), ${E.w}x${E.h}`,
    FR.stars && `${M.stars}: ${FR.stars} ${M.five}`,
    FR.enjoy.length && `${M.enjoy}: ${low(FR.enjoy)}`,
    FR.spoil.length && `${M.spoil}: ${low(FR.spoil)}`,
    FR.again && `${M.again}: ${FR.again.toLowerCase()}`,
    seals.length && `${M.seals}: ${seals.join(', ')}`,
    d && (d.night != null || LV_NAME[d.lv]) && `${M.last}: ` + [d.night, LV_NAME[d.lv], d.kills != null && `${d.kills} ${M.fell}`, d.disarms != null && `${d.disarms} ${M.home}`, d.secs != null && `${d.secs} s`].filter((q) => q != null && q !== false).join(', '), // a part not recorded is left out
  ].filter(Boolean).join('\n');
}
function frSend(E) {
  if (FR.sending) return;
  const card = FR; card.sending = true;
  E.share(frMessage(E)).then((r) => { card.sending = false; if (FR === card && r !== 'closed') frGo('bye'); });
}
// ---------- the brushed things on the scroll. frLine: straight runs; frCurve: a smooth one; frBox: a rounded box in two strokes
const frLine = (x, P, seed, o) => { const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5)); for (let k = 0; k < m; k++) out.push([a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]); } out.push(P[P.length - 1]); tcBrush(x, out, 1, seed, o); };
const frCurve = (x, P, seed, o) => tcBrush(x, tcCurve(P), 1, seed, o);
function frBox(x, mx, my, w, h, r, seed, o) {
  frLine(x, tcRound(mx, my, w, h, r, 0.02, 0.56), seed, o);
  frLine(x, tcRound(mx, my, w, h, r, 0.52, 1).concat(tcRound(mx, my, w, h, r, 0, 0.06)), seed + 1, o);
}
const frArc = (mx, my, r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => [mx + r * Math.cos(a0 + (a1 - a0) * i / n), my + r * Math.sin(a0 + (a1 - a0) * i / n)]);
const FR_ICON = { // the chips' pictures, in a 112 square about its middle
  slash: (x, c) => { frLine(x, [[-38, 36], [-6, 4], [40, -38]], 201, { col: c, w: 13, head: 0.1, tail: 0.35 }); frLine(x, [[-34, -22], [-14, -8]], 202, { col: c, w: 8, tail: 0.5 }); frLine(x, [[16, 30], [36, 14]], 203, { col: c, w: 8, tail: 0.5 }); },
  disarm: (x, c) => { frLine(x, [[10, -2], [26, 42]], 204, { col: c, w: 12, tail: 0.08 }); frLine(x, [[-8, -12], [30, -22]], 205, { col: c, w: 10 }); frLine(x, [[8, -26], [12, -40]], 206, { col: c, w: 10 }); frCurve(x, [[-8, 38], [-30, 26], [-36, 4], [-24, -14]], 207, { col: c, w: 7, head: 0.05, tail: 0.5 }); frLine(x, [[-34, -14], [-22, -16], [-26, -4]], 208, { col: c, w: 6 }); },
  slow: (x, c) => { frLine(x, [[-24, -36], [24, -36], [-24, 36], [24, 36], [-24, -36]], 208, { col: c, w: 11, head: 0.02, tail: 0.1 }); frLine(x, [[-26, -38], [26, -38]], 209, { col: c, w: 10 }); frLine(x, [[-26, 38], [26, 38]], 210, { col: c, w: 10 }); },
  flame: (x, c) => { frCurve(x, [[0, -42], [18, -14], [28, 10], [18, 34], [0, 42], [-18, 34], [-28, 10], [-14, -6], [-8, -20], [0, -42]], 211, { col: c, w: 11, head: 0.02, tail: 0.12 }); frCurve(x, [[0, 38], [-9, 24], [0, 8], [10, 24], [0, 38]], 212, { col: c, w: 8 }); },
  duel: (x, c) => { frLine(x, [[-36, -36], [32, 32]], 213, { col: c, w: 10, tail: 0.1 }); frLine(x, [[36, -36], [-32, 32]], 214, { col: c, w: 10, tail: 0.1 }); frLine(x, [[-22, 12], [-10, 24]], 215, { col: c, w: 8 }); frLine(x, [[22, 12], [10, 24]], 216, { col: c, w: 8 }); },
  scroll: (x, c) => { frLine(x, [[-26, -36], [26, -36], [26, 32], [-26, 32], [-26, -36]], 217, { col: c, w: 9, head: 0.02, tail: 0.1 }); frLine(x, [[-34, -40], [34, -40]], 218, { col: c, w: 9 }); frLine(x, [[-34, 38], [34, 38]], 219, { col: c, w: 9 }); frLine(x, [[-14, -14], [14, -14]], 220, { col: c, w: 6, tail: 0.4 }); frLine(x, [[-14, 4], [10, 4]], 221, { col: c, w: 6, tail: 0.4 }); },
  eye: (x, c) => { frCurve(x, [[-42, 0], [-20, -22], [0, -26], [20, -22], [42, 0], [20, 22], [0, 26], [-20, 22], [-42, 0]], 222, { col: c, w: 10, head: 0.02, tail: 0.1 }); frLine(x, frArc(0, 0, 10, 0, 6.4), 223, { col: c, w: 10, head: 0.02, tail: 0.1 }); },
  bell: (x, c) => { frCurve(x, [[-34, 28], [-26, 10], [-20, -18], [0, -34], [20, -18], [26, 10], [34, 28], [-34, 28]], 224, { col: c, w: 10, head: 0.02, tail: 0.1 }); frLine(x, [[0, -36], [0, -44]], 225, { col: c, w: 8 }); frLine(x, frArc(0, 36, 7, 0, 6.4, 10), 226, { col: c, w: 8, head: 0.02, tail: 0.1 }); },
  share: (x) => { frLine(x, [[-13, -12], [-30, -12], [-30, 34], [30, 34], [30, -12], [13, -12]], 41, { w: 6 }); frLine(x, [[0, 22], [0, -34]], 42, { w: 6, tail: 0.4 }); frLine(x, [[-15, -20], [0, -36], [15, -20]], 43, { w: 6, head: 0.1, tail: 0.15 }); },
  plus: (x) => { frBox(x, 0, 0, 68, 68, 13, 51, { w: 6 }); frLine(x, [[0, -17], [0, 17]], 53, { w: 6 }); frLine(x, [[-17, 0], [17, 0]], 54, { w: 6 }); },
  home: (x) => { frBox(x, 0, 0, 62, 100, 12, 61, { w: 5.5 }); frLine(x, [[-9, -41], [9, -41]], 63, { w: 4, tail: 0.5 }); [[-14, -20], [14, -20], [-14, 6], [14, 6], [-14, 32], [14, 32]].forEach(([mx, my], i) => { x.fillStyle = i === 5 ? '#d8232b' : BLK; x.beginPath(); x.rect(mx - 8.5, my - 8.5, 17, 17); x.fill(); }); },
};
function frPic(x, kind, mx, my, size, col = BLK) { x.save(); x.translate(mx, my); x.scale(size / 112, size / 112); FR_ICON[kind](x, col); x.restore(); }
function frStar(x, mx, my, R, on) {
  const pts = (r) => Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; return [mx + q * Math.cos(a), my + R * 0.04 + q * Math.sin(a)]; });
  x.fillStyle = on ? '#d8232b' : 'rgba(96,52,34,0.08)'; x.beginPath(); pts(R * 0.9).forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill();
  frLine(x, pts(R), on ? 31 : 29, { w: Math.max(2.4, R * 0.2), head: 0.02, tail: 0.12 });
}
function frText(x, str, px, py, size, o = {}) { // the scroll's letters: a serif, spaced; shrunk to fit maxW
  const sp = o.sp === undefined ? 0.12 : o.sp, font = (s) => `bold ${s}px ${o.sans ? 'system-ui,sans-serif' : 'Georgia,serif'}`;
  x.font = font(size); if (o.maxW) { const m = x.measureText(str).width + sp * size * str.length; if (m > o.maxW) { size *= o.maxW / m; x.font = font(size); } }
  x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; x.fillStyle = o.col || BLK; if ('letterSpacing' in x) x.letterSpacing = size * sp + 'px';
  x.fillText(str, px, py); if ('letterSpacing' in x) x.letterSpacing = '0px';
}
function frWrap(x, str, maxW, size, sp) {
  x.font = `bold ${size}px Georgia,serif`; if ('letterSpacing' in x) x.letterSpacing = size * sp + 'px';
  const out = []; let cur = '';
  for (const w of str.split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && x.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t; }
  out.push(cur); if ('letterSpacing' in x) x.letterSpacing = '0px'; return out;
}
function frPaper(x, G, mid) { // the turn card's hanging scroll, wide: the cord, the paper, its border and grain, the two rods
  x.strokeStyle = 'rgba(251,238,221,0.6)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(G.x + 44, G.y - 6); x.lineTo(mid, 12); x.lineTo(G.x + G.w - 44, G.y - 6); x.stroke();
  x.fillStyle = '#c2564a'; x.beginPath(); x.arc(mid, 12, 3.2, 0, 7); x.fill();
  const pg = x.createLinearGradient(0, G.y, 0, G.bot); pg.addColorStop(0, T.title.paper[0]); pg.addColorStop(1, T.title.paper[1]); x.fillStyle = pg; x.fillRect(G.x, G.y, G.w, G.h);
  x.strokeStyle = 'rgba(96,52,34,0.45)'; x.lineWidth = 1.5; x.strokeRect(G.x + 10, G.y + 8, G.w - 20, G.h - 16);
  const rn = makeRng(3); x.globalAlpha = 0.06; x.fillStyle = '#6a3a1a'; for (let i = 0; i < 520; i++) x.fillRect(G.x + rn() * (G.w - 3), G.y + rn() * (G.h - 1), 1 + rn() * 2, 0.8); x.globalAlpha = 1;
  for (const [y, h] of [[G.y - 12, 14], [G.bot - 2, 18]]) {
    const x0 = G.x - 14, w = G.w + 28; x.fillStyle = '#1c1012'; x.beginPath(); x.roundRect(x0, y, w, h, h / 2); x.fill(); x.lineWidth = 1.5; x.strokeStyle = 'rgba(251,238,221,0.5)'; x.stroke();
    x.fillStyle = BLK; x.beginPath(); x.roundRect(x0 + 4, y + 3, w - 8, h - 6, (h - 6) / 2); x.fill();
  }
}
function frWidget(x, r, down) {
  const mx = r.x + r.w / 2, my = r.y + r.h / 2, fill = (col, rad) => { x.fillStyle = col; x.beginPath(); x.roundRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, rad); x.fill(); };
  if (r.kind === 'ink' || r.kind === 'line') {
    if (r.kind === 'ink') fill(down ? '#d8232b' : BLK, 9); else if (down) fill('rgba(10,7,9,0.2)', 9);
    frBox(x, mx, my, r.w, r.h, 10, r.kind === 'ink' ? 71 : 73, { w: 4 });
    frText(x, r.label, mx, my + 1, r.size, { col: r.kind === 'ink' ? PAPER : BLK, sp: 0.1, maxW: r.w - 16 });
  } else if (r.kind === 'chip' || r.kind === 'big') {
    const big = r.kind === 'big'; if (r.on) fill('#d8232b', big ? 14 : 10); else if (down) fill('rgba(10,7,9,0.14)', 10);
    frBox(x, mx, my, r.w, r.h, big ? 14 : 11, r.on ? 101 : 103, { w: big ? 5 : 4 });
    const col = r.on ? '#fff6e8' : BLK;
    if (big) { frText(x, r.label, mx, my + 1, 34, { col, sp: 0.1, maxW: r.w - 20 }); return; }
    if (r.pic) frPic(x, r.pic, r.x + 29, my, 42, col);
    const tx = r.pic ? r.x + 54 + (r.w - 62) / 2 : mx, tw = r.w - (r.pic ? 62 : 16), L = frWrap(x, r.label, tw, 13, 0.04);
    L.forEach((l, j) => frText(x, l, tx, my + (j - (L.length - 1) / 2) * 16, L.length > 3 ? 11 : 13, { col, sp: 0.04, maxW: tw }));
  } else if (r.kind === 'small') {
    frText(x, r.label, mx, my, 16, { col: down ? '#d8232b' : '#5a3a2a', sp: 0, sans: true });
    const w = x.measureText(r.label).width; x.fillStyle = down ? '#d8232b' : '#5a3a2a'; x.fillRect(mx - w / 2, my + 10, w, 1);
  } else if (r.kind === 'dark') { // the game's own dark button, as Sound's
    x.fillStyle = down ? 'rgba(60,34,40,0.85)' : 'rgba(10,7,9,0.7)'; x.beginPath(); x.roundRect(r.x, r.y, r.w, r.h, 10); x.fill(); x.strokeStyle = 'rgba(251,238,221,0.35)'; x.lineWidth = 1.5; x.stroke();
    x.font = 'bold 15px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = PAPER; x.fillText(r.label, mx, my + 1);
  }
}
function frSheet(x, E) { // the whole screen of one state of the scroll
  const V = frView(E), G = V.G, mid = V.W / 2, L = frLayout(E), down = FR.down && FR.down.on;
  x.fillStyle = BLK; x.fillRect(0, 0, E.w, E.h);
  const sky = T.turn.sky, g = x.createRadialGradient(E.w / 2, E.h * 1.05, 10, E.w / 2, E.h * 1.05, E.h * 0.85); g.addColorStop(0, sky[2] + 'cc'); g.addColorStop(0.45, sky[1]); g.addColorStop(1, sky[0]); x.fillStyle = g; x.fillRect(0, 0, E.w, E.h);
  x.translate(V.ox, V.oy); x.scale(V.k, V.k);
  frPaper(x, G, mid);
  if (FR.view === 'about') {
    const A = FRIENDS.about, home = frStandalone(), lw = frColumn(V.W);
    if (home) { // already on the home screen: what this is takes the room
      let y = G.y + 46;
      A.lines.forEach((s, i) => { frText(x, s, mid, y, 22, { sp: 0.1, maxW: G.w - 80 }); if (i < 2) frLine(x, [[mid - 26, y + 26], [mid + 26, y + 25]], 81 + i, { w: 3.5, tail: 0.5 }); y += 52; });
      frText(x, A.small, mid, y - 4, 13, { sp: 0.08, maxW: G.w - 80, col: '#5a3a2a' });
    } else {
      const ix = G.x + 34, dvx = ix + lw + 16, rx = dvx + 22, rw = G.x + G.w - 30 - rx, cw = rw / 3, ps = Math.min(112, cw - 14), py = G.y + 120;
      const top = G.y + 26, room = G.bot - 72 - top; // down to TELL US
      let size = 16.5, rows, tiny, high; // the words give way to the column, whatever they say
      do {
        size -= 0.5; rows = A.lines.map((s) => frWrap(x, s, lw, size, 0.06)); tiny = frWrap(x, A.small, lw, size * 0.75, 0.04);
        high = rows.reduce((h, r) => h + r.length * size * 1.3, 0) + 2 * size + tiny.length * size + size * 0.7;
      } while (high > room && size > 9);
      let y = top + (room - high) / 2 + size * 0.65;
      rows.forEach((r, i) => { for (const l of r) { frText(x, l, ix, y, size, { align: 'left', sp: 0.06 }); y += size * 1.3; } if (i < 2) { frLine(x, [[ix, y - size * 0.25], [ix + 46, y - size * 0.25 - 0.5]], 81 + i, { w: 3, tail: 0.5 }); y += size; } });
      y += size * 0.5;
      for (const l of tiny) { frText(x, l, ix, y, size * 0.75, { align: 'left', sp: 0.04, col: '#5a3a2a' }); y += size; }
      frLine(x, [[dvx, G.y + 34], [dvx + 0.6, G.y + G.h / 2], [dvx - 0.4, G.bot - 48]], 88, { w: 4, head: 0.1, tail: 0.5 });
      frText(x, A.keep, rx + rw / 2, G.y + 34, 17, { sp: 0.1, maxW: rw });
      A.steps.forEach(([pic, cap], i) => {
        const cx0 = rx + cw * (i + 0.5);
        frPic(x, pic, cx0, py, ps); frText(x, String(i + 1), cx0 - ps / 2 - 2, py - ps / 2 + 6, 17, { sp: 0 });
        frWrap(x, cap, cw - 12, 13, 0.06).forEach((l, j) => frText(x, l, cx0, py + ps / 2 + 24 + j * 18, 13, { sp: 0.06 }));
        if (i < 2) { const ax = rx + cw * (i + 1); frLine(x, [[ax - 11, py], [ax + 9, py]], 91, { w: 3.5, tail: 0.4 }); frLine(x, [[ax + 2, py - 6], [ax + 10, py], [ax + 2, py + 6]], 92, { w: 3.5, head: 0.1, tail: 0.2 }); }
      });
      frWrap(x, A.before, rw - 60, 13, 0.06).forEach((l, j) => frText(x, l, rx + rw / 2 - 20, G.bot - 78 + j * 17, 13, { sp: 0.06, col: '#8c1c1c' }));
      frText(x, A.offline, rx + rw / 2 - 20, G.bot - 38, 14, { sp: 0.08, maxW: rw - 70 });
    }
  } else {
    const lv = FR.level, iw = G.w - 60, row = (y, R, step) => { for (let i = 0; i < 5; i++) frStar(x, mid + (i - 2) * step, y, R, i < FR.stars); }, S_ = T.friends.star;
    if (lv === 'stars') { frText(x, FRIENDS.how, mid, G.y + 66, 32, { sp: 0.14 }); row(G.y + G.h * 0.6, S_.r, Math.min(S_.step, (iw - 20) / 5)); }
    else if (lv === 'send') { frText(x, FRIENDS.now, mid, G.y + 62, 32, { sp: 0.12, maxW: iw }); row(G.y + 108, S_.small, S_.smallStep); frText(x, FRIENDS.addWord, mid, G.y + 228, 14, { sp: 0.1, maxW: iw }); }
    else if (lv === 'bye') { frText(x, FRIENDS.thanks, mid, G.y + 70, 44, { sp: 0.14 }); row(G.y + 138, 20, 52); frText(x, FRIENDS.bye, mid, G.y + 200, 17, { sp: 0.12 }); }
    else {
      const n = +lv[1], Q = FRIENDS.q[n - 1], A = T.friends.ask, by = G.bot - A.foot;
      const five = L.filter((r) => r.id.startsWith('star')); five.forEach((r, i) => frStar(x, r.x + r.w / 2, G.y + A.starY, A.starR, i < FR.stars));
      frText(x, Q.title, mid, G.y + A.title, n === 3 ? 30 : 28, { sp: 0.1, maxW: iw }); if (Q.hint) frText(x, Q.hint, mid, G.y + A.hint, 14, { sp: 0.14, col: 'rgba(60,34,24,0.85)' });
      for (let i = 0; i < 3; i++) { x.fillStyle = i === n - 1 ? '#d8232b' : 'rgba(96,52,34,0.35)'; x.beginPath(); x.arc(mid - 22 + i * 22, by + 15, i === n - 1 ? 6 : 4.5, 0, 7); x.fill(); }
      frText(x, `${n} ${FRIENDS.of} 3`, mid, by + 36, 12, { sp: 0.14, col: 'rgba(60,34,24,0.9)' });
    }
  }
  for (const r of L) frWidget(x, r, down === r.id);
}
function frDraw(ctx, E) {
  const V = frView(E), G = V.G, s = E.safe;
  const c = canvasFor('friends', E), key = [FR.view, FR.level, FR.stars, FR.enjoy, FR.spoil, FR.again, frStandalone(), FR.down && FR.down.on, E.w, E.h, E.dpr, s.left, s.top, s.right, s.bottom].join('|');
  if (CANV.friendsKey !== key) { CANV.friendsKey = key; const x = fresh(c); x.save(); x.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); frSheet(x, E); x.restore(); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
  const at = { about: [G.x + G.w - 56, G.bot - 42, 50], send: [G.x + G.w - 62, G.y + G.h - 56, 54], bye: [V.W / 2, G.y + 260, 56] }[FR.view === 'about' ? 'about' : FR.level];
  if (at) { ctx.save(); ctx.translate(V.ox, V.oy); ctx.scale(V.k, V.k); cx = ctx; seal('sword', at[0], at[1], at[2], FR.view === 'about' ? 1 : clamp((E.time - FR.seal) / 0.3, 0.01, 1), 0); ctx.restore(); }
}
const friends = { // the about scroll and its card, opened from the title
  enter(E) { EN = E; artLoad(); FR = frNew('title', 'about', ''); if (!frKept().seen) frKeep({ seen: true }); },
  exit() { FR = null; },
  update(dt, E) { EN = E; artTick(dt); frStep(); },
  render(ctx, E) { if (portrait(E)) { turnCard(ctx, E); return; } frDraw(ctx, E); },
  onPointerDown(p, E) { frDown(p, E); },
  onPointerUp(p, E) { frUp(p, E); },
  onPause() { if (FR) FR.down = null; }, // the page hidden under a finger: that touch is over
  rects: (E) => frRects(E), state: () => FR && { ...FR }, message: (E) => frMessage(E), kept: () => frKept(),
};
// ---------- the dawn's strip: a small card of the scroll in the top-left corner of the safe area, the one ground no night's dawn draws on (the
// words, the moon, him and the buttons are all lower or further in), once a won dawn's buttons are up
const STRIP = { c: null, key: '' };
function frStripRects(E) { // screen px: the paper, its five stars' touches and "not now" (whose touch stands above the stars')
  const C = T.friends.strip, { w, h } = C, x = E.safe.left + C.left, y = E.safe.top + C.top, sy = y + h - C.step;
  const out = { paper: { x, y, w, h }, notnow: { x: x + w - C.no, y: sy - C.step, w: C.no, h: C.step } };
  for (let i = 0; i < 5; i++) out['star' + (i + 1)] = { x: x + (w - 5 * C.step) / 2 + i * C.step, y: sy, w: C.step, h: C.step };
  return out;
}
const frStripAt = (E, p) => { const R = frStripRects(E); return ['star1', 'star2', 'star3', 'star4', 'star5', 'notnow'].find((k) => E.hit(R[k], p)) || null; };
function frStripDraw(ctx, E, al) {
  const C = T.friends.strip, R = frStripRects(E), P = R.paper, pad = 10, key = `${P.w}|${P.h}|${E.dpr}`;
  if (STRIP.key !== key) {
    STRIP.key = key; const c = STRIP.c = document.createElement('canvas'); c.width = Math.ceil((P.w + 2 * pad) * E.dpr); c.height = Math.ceil((P.h + 2 * pad) * E.dpr);
    const x = c.getContext('2d'); x.scale(E.dpr, E.dpr); x.translate(pad - P.x, pad - P.y);
    const pg = x.createLinearGradient(0, P.y, 0, P.y + P.h); pg.addColorStop(0, T.title.paper[0]); pg.addColorStop(1, T.title.paper[1]); x.fillStyle = pg; x.fillRect(P.x, P.y, P.w, P.h);
    x.strokeStyle = 'rgba(96,52,34,0.45)'; x.lineWidth = 1; x.strokeRect(P.x + 4.5, P.y + 4.5, P.w - 9, P.h - 9);
    for (const y of [P.y - 5, P.y + P.h - 3]) { x.fillStyle = '#1c1012'; x.beginPath(); x.roundRect(P.x - 4, y, P.w + 8, 8, 4); x.fill(); x.strokeStyle = 'rgba(251,238,221,0.5)'; x.stroke(); }
    const ly = P.y + C.line, n = R.notnow;
    frText(x, FRIENDS.how, P.x + 12, ly + 1, 14, { align: 'left', sp: 0.06, maxW: P.w - C.no - 20 });
    for (let i = 1; i <= 5; i++) { const s = R['star' + i]; frStar(x, s.x + s.w / 2, s.y + s.h / 2, C.r, false); }
    x.font = '12px system-ui,sans-serif'; const w = x.measureText(FRIENDS.notNow).width, mid = n.x + n.w - 12 - w / 2;
    frText(x, FRIENDS.notNow, mid, ly, 12, { col: '#5a3a2a', sp: 0, sans: true });
    x.fillStyle = '#5a3a2a'; x.fillRect(mid - w / 2, ly + 8, w, 1);
  }
  ctx.save(); ctx.globalAlpha = al; ctx.drawImage(STRIP.c, P.x - pad, P.y - pad, P.w + 2 * pad, P.h + 2 * pad); ctx.restore();
}

const menu = { // the rooftop at night, the ronin standing; one tap anywhere to begin (v0.12 B: the title shows no number; the best bullet time is still saved)
  // v0.22: his hermitage, when its paintings are in
  enter(E) { EN = E; FR = null; frBuildName(); artLoad(); swordLoad(wornId()); S = newRun(); updRonin(0); },
  update(dt, E) { EN = E; artTick(dt); S.now += dt; now = S.now; updRonin(dt); clothStep(dt); },
  render(ctx, E) {
    if (portrait(E)) { turnCard(ctx, E); return; }
    const nt = NT, home = this.home = ART.herm.ok; if (home) NT = NIGHTS[0]; // drawn as night 1 draws it; the night the journey picks is kept
    const v = fit(E); cx = ctx; IV = 0; RIMC = '#f6cfba'; DS = v.s * E.dpr;
    ctx.drawImage(worldLayer(E, v, false), 0, 0, E.w, E.h);
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s);
    drawPlace();
    this.scrolls = home ? titleScrolls() : null;
    cx.fillStyle = 'rgba(5,5,12,0.42)'; cx.beginPath(); cx.ellipse(RX, GY + 3, 17 * K, 4.5 * K, 0, 0, Math.PI * 2); cx.fill();
    const blade = () => { if (home && E.save.get('dawnSeen', false)) NT = NIGHTS[NIGHTS.length - 1]; }; // after the first dawn he holds the katana
    if (S.rn.o && ART.ron.ok) { drawRonStanding(S.rn, S.rn.o); blade(); drawRonBlade(S.rn, S.rn.o); } // the menu waits for the paintings
    else if (S.rn.o && ART.ron.bad) { drawRonin(RX, GY, Object.assign({}, S.rn.o, { noBlade: true })); blade(); drawRoninBlade(RX, GY, S.rn.o); }
    this.held = inkNight() && !swordOut() ? 'brush' : 'katana'; NT = nt;
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    cx.font = 'bold 64px Georgia,serif'; cx.lineWidth = 10; cx.strokeStyle = 'rgba(10,7,9,0.85)'; cx.strokeText('RONIN', RX, 62); cx.fillStyle = PAPER; cx.fillText('RONIN', RX, 62);
    const nm = this.shown = MEMS.filter(memGot).length; if (nm) { const I = inkWord('memc', `${nm} OF ${MEMS.length}`), y = T.mem.title.y, sl = T.mem.len, x0 = RX - (sl + 8 + I.w) / 2; // v0.16: the memories earned, of all; nothing before the first
      cx.fillStyle = 'rgba(10,7,9,0.62)'; rrect(x0 - 9, y - 15, sl + 8 + I.w + 18, 30, 15); cx.fill(); cx.strokeStyle = 'rgba(246,187,165,0.3)'; cx.lineWidth = 0.8; cx.stroke(); // a dark ground, so it reads on the moon
      scrollDraw(cx, x0 + sl / 2, y, true); cx.save(); cx.shadowColor = 'rgba(10,7,9,0.95)'; cx.shadowBlur = 4 * DS; cx.drawImage(I.c, x0 + sl + 8 + I.w / 2 - I.W / 2, y - I.H / 2, I.W, I.H); cx.restore(); }
    if (menu.ready(E)) {
      const pu = 0.55 + 0.45 * Math.sin(now * 3);
      cx.font = 'bold 20px system-ui,sans-serif'; cx.lineWidth = 6; cx.strokeStyle = 'rgba(10,7,9,0.8)'; cx.strokeText('tap to begin', RX, GY + 40); cx.fillStyle = `rgba(251,238,221,${pu})`; cx.fillText('tap to begin', RX, GY + 40);
    } else if (!artSettled()) for (let i = 0; i < 3; i++) { cx.fillStyle = `rgba(251,238,221,${0.2 + 0.5 * Math.max(0, Math.sin(now * 4 - i * 0.9))})`; disc(RX - 14 + i * 14, GY + 40, 3); } // the paintings are on their way: a quiet wait, no prompt

    ctx.restore();
    const sb = this.soundRect(E);
    E.roundRect(sb.x, sb.y, sb.w, sb.h, 10, 'rgba(10,7,9,0.55)', 'rgba(251,238,221,0.35)');
    E.text(E.audio.muted ? 'Sound off' : 'Sound on', sb.x + sb.w / 2, sb.y + sb.h / 2, { size: 14, color: PAPER });
    impactButton(E); // v0.4 B5: the impact frames' switch
    const ab = this.aboutRect(E); E.roundRect(ab.x, ab.y, ab.w, ab.h, 10, 'rgba(10,7,9,0.55)', 'rgba(251,238,221,0.35)'); E.text(FRIENDS.about.button, ab.x + ab.w / 2, ab.y + ab.h / 2, { size: 14, color: PAPER }); // v0.44
    if (!frStandalone() && !frKept().seen) { ctx.fillStyle = '#d8232b'; ctx.beginPath(); ctx.arc(ab.x + ab.w - 5, ab.y + 5, T.friends.about.dot, 0, 7); ctx.fill(); ctx.strokeStyle = PAPER; ctx.lineWidth = 1.5; ctx.stroke(); } // in a browser tab, until the scroll has been opened
  },
  aboutRect(E) { const s = this.soundRect(E), A = T.friends.about; return { x: s.x - A.gap - A.w, y: s.y, w: A.w, h: s.h }; },
  soundRect(E) { const w = 104, h = 44; return { x: E.w - w - 10 - E.safe.right, y: E.h - h - 8 - E.safe.bottom, w, h }; },
  scrollPt(i, E) { const v = fit(E), Ti = T.title, [hx, hy] = cordAt((Ti.x0 + i * Ti.gap - Ti.cord[0]) / (T.herm.paint.post[0] - Ti.cord[0])); return { x: v.ox + hx * v.s, y: v.oy + (hy + 11 + Ti.h / 2) * v.s }; }, // a scroll's middle on the screen
  made: () => TSC.made, // v0.22: the scrolls made so far (once per pixel size and save), for the checks
  ready: (E) => !portrait(E) && S.now >= T.over.menuGrace && artSettled(), // the paintings come first; the tap that came here from the end card's menu button is not a tap to begin
  onTap(p, E) {
    if (p.fr || !menu.ready(E)) return; // v0.44: the touch that left the scroll is not a tap to begin
    if (E.hit(this.aboutRect(E), p)) { E.setScene('friends'); return; }
    if (E.hit(this.soundRect(E), p)) { E.audio.toggleMute(); return; }
    if (E.hit(impactRect(E), p)) { E.save.set('impact', !impactOn()); return; } // v0.4 B5
    E.setScene('journey'); // v0.6: the journey is the way in
  },
};

Object.assign(play.geo, { // v0.4 B, for the check suite and the filming scripts
  // v0.5: the fall this moment (his painting, its pins in the world, the katana) and the reveal's phase
  fall: () => { const D = S.dawn; if (!D || !D.fall) return null; const G = S.rn.g; return { t: D.t, p: G && G.p, sc: T.paint.ronin, sy: G && G.sy, pin: G && G.W([G.P.fx, G.P.by]), knee: G && G.P.knee ? G.W(G.P.knee) : null, sword: fallSword(D), fighters: S.fighters.map((e) => ({ x: e.x, lower: !!e.lower, fade: fallFade(e, D.t), state: e.state })), lives: S.lives, inc: INC.last }; },
  ink: () => S.dawn && inkPhase(S.dawn),
  // v0.6: the nights, the characters and the brush, the wind's paths and the dark, for the checks and the character sheet
  NIGHTS, GLYPHS, GLYPH_OK, glyphOf, brushBuild, brushDraw, inkTone: () => INK_TONES.ronin, nightOpen, nightSave, nightDim, shadeAt, lanternLit, gustAt, windPts, nightT,
  pickNight: (id) => { if (id != null) NT = nightOf(id); return NT.id; },
  // v0.10, for the checks: the balance and his look
  endMoon: (c) => endMoon(c), wayName: (sl) => wayLine(sl), said: () => S.dawn && S.dawn.said, levelOf: (b, id) => levelOf(b, nightOf(id)), act: (kind, id) => award(kind, RX, 200, 1, 0, S.fighters.find((e) => e.id === id) || null),
  balance: () => ({ bal: balNow(), lv: S.lv, level: levelNow(), shown: S.lvShown, name: S.lvName && LV_NAME[S.lvName.lv], nameTop: LVD.top, broke: S.lvBreak && LV_NAME[S.lvBreak.lv], sash: sashCol(), moon: moonPale() }),
  calls: () => S.calls.map((c) => ({ kind: c.kind, str: c.str, ticks: c.ticks, empty: c.empty || 0, ink: !c.tone ? 'own' : c.tone === ACT_INK.void ? 'void' : c.tone === ACT_INK.fire ? 'fire' : 'none' })),
  btr: () => { const B = S.rn.btr; return { n: B.length, live: B.filter((q, i) => i && now - q.t < T.balance.trail && Math.hypot(q.tip[0] - B[i - 1].tip[0], q.tip[1] - B[i - 1].tip[1]) >= 0.3).length, ahead: B.filter((q) => q.t > now).length, keys: new Set(B.map((q) => q.key)).size, now }; }, night: () => ({ cleared: nightCleared(), score: nightScore(), cas: nightCasualties(), dis: nightDisarmed() }), moon: (cap) => moonPale(cap), moonWork: () => ({ made: WORK.moon, md: WORK.md, kept: MOONT.size, art: !!moonArt(), bad: ART.moon.bad }), incense: () => INC.last, strokesFor, impactRect,
});
Object.assign(play.geo, { // v0.7, for the checks and the filming script: the lesson as it stands, its words, the skip and journey buttons
  lesson: () => { const L = S && S.lesson; return L ? { hint: !!L.f.hint, i: L.i, sub: L.sub || '', line: L.line && L.line.str, next: L.next, busy: L.busy || !!L.cur, slow: L.slow, miss: L.miss, e: L.e && S.fighters.includes(L.e) ? L.e.id : null } : null; },
  shots: () => S.shots.filter((k) => !k.dead).map((k) => ({ x: k.x, y: k.y, held: !!k.held, by: k.by ? k.by.id : null })), // v0.10.1
  LW, lessonSkip, jLesson, lessonDone: () => lessonDone(), lessonGo: (i) => { lessonGo(S.lesson, i, false); S.lesson.c = lessonCounts(); }, lessonBox: (str) => { const I = inkWord('lesson', str); return { w: I.w + I.cap, h: I.cap * 1.3, y: T.lesson.y }; },
});
Object.assign(play.geo, { // v0.29, for the checks and the stills: the sword he wears, what his hands last held, the cut line last drawn
  worn: () => wornId(), kd: () => (KD ? { file: KD.file || null, brush: !!KD.brush, painted: KD.painted, t: KD.t, now, tip: KD.tip, gd: KD.gd } : null), cutLine: () => LINE, swordReady: (id) => swordReady(id), lineOf,
});
Object.assign(play.geo, { // v0.18, for the checks and the stills: the powers as they stand, and the dawn's line
  wild: () => Object.fromEntries(Object.keys(POWER_OF).map((k) => [k, wild(k)])), // v0.20
  // v0.34: his painting as he stands, drawn onto x (its transform in stage units), and where his blade's guard, angle and sword arm are
  ronSil: (x) => { const G = S.rn.g, P = G.P, A = ART.im[P.file], sc = T.paint.ronin, u = [Math.cos(G.al), Math.sin(G.al)]; x.save(); x.translate(G.ax, G.ay); x.scale(G.f, G.sy); x.drawImage(A.im, (A.x0 - P.fx) * sc, (A.y0 - P.by) * sc, A.im.width / A.k * sc, A.im.height / A.k * sc); x.restore(); return { p: G.p, f: G.f, H: G.H, al: G.al, gd: [G.H[0] + u[0] * 6.5, G.H[1] + u[1] * 6.5], sF: P.sF ? G.W(P.sF) : null }; },
  // v0.34: each look's strength (looksNow), VOID's beams (strength, guard, angle), LIGHT's cut lines, FIRE's baked poses and live particles
  looks: () => { const R = S.rn; return Object.assign(looksNow(), { lit: beamLit(R) * wild('void'), beams: (R.vb || []).map((b) => { const h = b.h[b.h.length - 1]; return { sid: b.sid, a: beamA(b) * wild('void'), gd: h && h.gd, al: h && h.al, end: b.end, kill: b.kill }; }), cuts: (R.lc || []).length, baked: Object.fromEntries(Object.entries(FLM.pose).map(([k, F]) => [k, F.fr.length])), live: (R.fl || []).length }); },
  power: () => { const P = S && S.pw; return P ? { on: Object.fromEntries(Object.keys(POWER_OF).map((k) => [k, powerOn(k)])), at: P.at, fly: P.fly.length, given: P.given, lives: S.lives, circles: S.fighters.filter((e) => !e.dead && circled(e)).map((e) => ({ id: e.id, hand: handW(e), r: handR(e) })) } : null; }, // v0.27
  handR: (id) => { const e = S.fighters.find((f) => f.id === id); return e ? handR(e) : null; },
  gift: () => (S && S.dawn ? { gift: S.dawn.gift || null, at: S.dawn.giftAt, t: S.dawn.t } : null), POWER_LINE,
  dawnMarks: () => (S && S.dawn ? { marks: S.dawn.marks || [], at: S.dawn.markAt || [], fresh: S.dawn.markNew || [], t: S.dawn.t, ready: S.dawn.readyAt, struck: !!S.struck } : null), MARK_LINE, // v0.19
});
Object.assign(play.geo, { // v0.11, for the checks and the stills: the pause and its choices, the dawn's buttons and seal, the journey's seals, a seal drawn alone
  pauseRect, pauseRows, dawnRects, sealRect: (E) => sealRect(E, play.view), jSeals: (i) => journey.sealsRect(i, EN), paused: () => !!(S && S.pause), card: () => !!(S && S.card), jCard: () => journey.card,
  // v0.12 B: night 1's dawn scene as it stands (null when there is none), and where it puts him, the cleft and the flame
  scene: () => { const SC = S && S.dawn && S.dawn.sc; return SC ? { t: SC.t, short: SC.short, done: SC.done, kat: SC.kat, dark: scDark(SC), cutAge: scCutAge(SC), pose: S.rn.g && S.rn.g.p, face: S.rn.face, panels: Object.keys(PANELS), dawnT: S.dawn.t, cues: SC.Q, wait: SC.w ? { f: SC.w.p.f, u: SC.w.u, mark: SC.w.u >= T.scene.read.mark.at } : null } : null; }, PAST: PAST.map((p) => p[0]), markRect: (E) => markRect(E), readPoint: (say) => readPoint(say), scGeo, scOn: () => scOn(),
  // v0.15: the story as it stands: the night's line, the dawn's (or the duel's) panels (v0.45), the weapons at rest; and the words
  story: () => { if (!S) return null; const R = S.rd; return { story: !!S.story, line: S.line ? { t: S.line.t, held: S.line.held, str: S.line.str } : null, ts: S.ts, inv: S.inv,
    note: S.memNote ? { key: S.memNote.m.key, t: S.memNote.t, where: S.memNote.where, tell: S.memNote.tell || null } : null, tells: S.dawn && S.dawn.tells ? S.dawn.tells.map((q) => q.m.key + ':' + q.k) : [], // v0.16; v0.21
    rd: R ? { key: R.key, road: R.road, at: R.at, t: R.t, on: R.on, done: R.done, Q: R.Q.map((q) => q.f), caps: R.Q.map((q) => q.cap || (q.poem ? q.poem.join('\n') : null)), counts: R.Q.map((q) => q.count || null), boxes: R.Q.map((q) => q.box || null), pics: R.Q.map((q) => q.pic ?? null), long: R.Q.map((q) => q.long), panels: Object.keys(PANELS), words: Object.keys(TALKS), end: R.end, wait: R.w ? { i: R.Q.indexOf(R.w.p), f: R.w.p.f, u: R.w.u, mark: R.w.u >= T.scene.read.mark.at } : null } : null, wpn: S.parts.filter((p) => p.k === 'wpn').map((p) => ({ w: p.w, stuck: p.stuck, fell: !!p.fell, rot: p.rot })) }; }, STORY, READ, GL, rdHas,
  sealDraw: (ctx, kind, x, y, s) => { cx = ctx; seal(kind, x, y, s, 1, 0); }, sealName: (k) => { const col = SEAL_COL[k][3]; return inkWord('seal', k.toUpperCase(), [hexLerp(col, BLK, 0.25), col]); }, LADDER,
});
Object.assign(play.geo, { // v0.31, for the checks and the stills: where he stands, the gate's numbers, a memory's captions in a telling
  gate: () => ({ rx: RX, on: !!placeOn() && placeOn().key === 'gate', cut: (id) => { const e = S.fighters.find((f) => f.id === id); return e ? gateCut(e) : null; }, eaveY }),
  memCaps: (key, tell) => memPanels(MEMS.find((m) => m.key === key), tell).map((q) => q.cap), tells: (key) => tellsOf(MEMS.find((m) => m.key === key)),
});
Object.assign(play.geo, { // v0.38, for the checks and the stills: the second button, its fillings and powers, a man's stasis and corrosion, the eaten heart
  p2: () => { const Q = S && S.p2; if (!Q) return null; return { show: Q.show, shown: p2Shown(), full: p2Full(), mercy: Q.mercy && Q.mercy.f, blood: Q.blood && Q.blood.f, stz: Q.stz, cor: Q.cor, n: { ...Q.n }, taught: p2Taught }; },
  p2Rect: () => p2Rect(EN, play.view), shub2: () => SHUB2.slice(),
  demon: () => ({ lv: demonLv(), kept: DEMON.pics.size, keep: T.demon.keep, made: DEMON.made, shadesMade: DEMON.sh, shades: DEMON.shades || 0, px: [...DEMON.pics.values()].reduce((a, p) => a + p.c.width * p.c.height, 0), ok: Object.fromEntries(Object.entries(ART.oni).map(([k, F]) => [k, F.ok])), lord: ART.oniLord.ok, lordFile: DEMON.lord, keys: [...DEMON.pics.keys()], left: DEMON.todo ? DEMON.todo.length : null }), // v0.46
  demonMan: (e) => ({ m: e.oni, lv: demonOf(e), eye: demonEyeAt(e) }), demonPics: () => DEMON.pics, // read by checks
  demonDealt: () => S.waves.map((w) => w.items.filter((it) => it.kit).map((it) => [it.kit, DEMON.of.get(it)])),
  p2Man: (e) => ({ stz: !!e.stz, held: stzHeld(e), corr: e.corr != null, plates: e.pl ? Object.keys(e.pl).length : 0, cracked: !!e.cracked }),
  eatArt: () => ART.eat, eat: () => { const P = S && S.pw; return P && P.eat ? { t: P.eat.t, fed: P.eat.fed, on: eatOn(), art: ART.eat.ok } : null; }, grace: () => graceOn(),
});
Object.assign(play.geo, { // v0.36, for the checks and the stills: the hall, the lord's signals, the ropes, a man's top and whether he hangs
  theatre: () => ({ on: thOn(), cut: T.theatre.cut, doors: [0, 1, 2, 3, 4, 5].map(thDoor), open: S.th ? S.th.open.slice() : [], paper: S.th ? [0, 1, 2, 3, 4, 5].map(thPaper) : [], slits: S.th ? S.th.slits.map((q) => ({ i: q.i, n: q.pts.length })) : [], blots: S.th ? S.th.blots.map((q) => q.i) : [], falls: S.th ? S.th.falls.length : 0,
    shades: S.th ? S.th.shades.map((b) => ({ id: b.id, kit: b.kit, s: b.s, di: b.di, x: b.x, st: b.st, near: thNear(b), ripe: thRipe(b), q: lerp(T.theatre.far[0], 1, ease(thNear(b))), a: T.theatre.dark * lerp(T.theatre.far[1], 1, ease(thNear(b))) * sstep(0, T.theatre.in, b.st) })) : [],
    men: S.fighters.map((e) => ({ id: e.id, kit: e.kit, s: e.s, di: e.di, state: e.state, x: e.x, st: e.st, hid: hid(e), box: e.dead ? null : thBox(e), show: e.state === 'door' ? thReveal(e) : null, whole: e.state === 'door' ? thWhole(e) : null, range: rangeOf(e), dead: !!e.dead || !!e.disarmed })) }),
  palace: () => ({ on: palOn(), lord: ART.lord.ok, sig: palSig() ? palSig().way : null, cur: S.pal ? S.pal.sigs.indexOf(palSig()) : -1, sigs: palSigs().map(({ g, end }) => ({ way: g.way, at: g.at, first: g.first, end, n: g.n })),
    ropes: S.pal ? S.pal.ropes.map((r) => ({ x: r.x, at: r.at, end: r.end, men: r.men.length })) : [], lamps: ['L', 'R'].map(palLamp), floor: T.place.palace.floor, vt: VT,
    men: S.fighters.map((e) => ({ id: e.id, kit: e.kit, way: e.way, state: e.state, x: e.x, y: e.y, top: palTop(e), hid: hid(e), hang: palHang(e), rope: e.rope ? e.rope.x : null, sg: S.pal && e.sg ? S.pal.sigs.indexOf(e.sg) : -1 })) }),
});
export const game = {
  slug: 'ronin',
  title: 'Ronin',
  saveVersion: 15,
  migrate(data, from) { // v0.1's best chain and best time belong to the climb, which is gone; v0.4 B adds the seals and the impact switch; v0.6 keeps
    // the best and the seals per night, and those earned until now were earned on the mixed night: night 4's; v0.7: one who has a best or a
    // seal anywhere has played, and does not meet the lesson first
    let d = from < 2 ? {} : (from < 3 ? { ...data, seals: {}, impact: true } : data);
    if (from < 4) { const { best, seals, ...rest } = d; const b = +best > 0 ? +best : 0, s = okObj(seals) || {}; d = { ...rest, nights: b || Object.keys(s).length ? { 4: { best: b, seals: s } } : {} }; }
    if (from < 5 && (+d.bestBT > 0 || Object.values(okObj(d.nights) || {}).some((o) => okObj(o) && (+o.best > 0 || Object.keys(okObj(o.seals) || {}).length > 0)))) d = { ...d, lessonDone: true };
    if (from < 6 && okObj(d.nights)) { // v0.10: the ways' seals become the seven's, in each night's three places: a ronin's earth, a sword saint's wind, a samurai's without the saint's sword
      const n = {}; for (const [id, o] of Object.entries(d.nights)) { const q = okObj(o), s = (q && okObj(q.seals)) || {}, t = {}; if (s.ronin) t.earth = 'earth'; if (s.saint) t.void = 'wind'; else if (s.samurai) t.fire = 'sword'; n[id] = q ? { ...q, seals: t } : o; }
      d = { ...d, nights: n };
    }
    if (from < 7) d = { ...d, dawnSeen: false }; // v0.12 B: night 1's dawn scene not yet watched in full
    if (from < 8) d = { ...d, roadSeen: [] }; // v0.13: none of the road's paintings seen
    if (from < 9) d = { ...d, linesSeen: [], crestSeen: false, dawn4Seen: false }; // v0.15: no night's line, the crest's moment nor night 4's held-back panels seen
    if (from < 10) d = { ...d, memGlow: [] }; // v0.16: no scroll owes a glow (what was seen is earned already)
    if (from < 11) d = { ...d, untouchedSeen: false, bloodlessSeen: false }; // v0.19 marks: no night holds one, no first-time line seen
    if (from < 12) d = { ...d, wear: { sword: 'e1' } }; // v0.29: he wears his own katana
    if (from < 13) d = { ...d, duels: {}, duelSeen: [] }; // v0.30: no student answered, no lesson of the duel passed
    if (from < 14) d = { ...d, friends: { stars: 0, enjoy: [], spoil: [], again: '', offers: 0, refused: 0, answered: false, seen: false } }; // v0.44: nothing answered, the dawn's strip not yet offered, the about scroll not opened
    if (from < 15) { // v0.45: the crest is gone, and night 4's dawn tells nothing now; the student answered before holds that reading of his memory; a night's
      // seals open its readings: one won on a road before does not play that road's panels by itself. Nothing holds an ending: that is won from now on
      const { crestSeen, dawn4Seen, ...rest } = d, D4 = okObj((okObj(d.duels) || {})['4']) || {}, rd = { student: {} };
      if (D4.spared) rd.student.mercy = 'seen'; if (D4.fell) rd.student.blood = 'seen';
      for (const [id, key] of Object.entries(STOPS)) { const o = okObj((okObj(d.nights) || {})[id]), q = (o && okObj(o.seals)) || {}, r = {}; if (key === 'palace') continue;
        const wait = key === 'gate' && q.void && !D4.spared; // the gate won on mercy, the confession not heard: it would have had the earth panel
        if (q.void && !wait) r.mercy = 'seen'; if (q.fire) r.blood = 'seen'; if (q.earth || wait) r.earth = 'seen'; else if (q.void || q.fire) r.earth = 'kept'; // kept: to be read in its memory, and still to play the first time he wins it so
        rd[key] = r; }
      d = { ...rest, readings: rd, memGlow: (Array.isArray(d.memGlow) ? d.memGlow : []).filter((k) => MEMS.some((m) => m.key === k)) };
    }
    return d;
  },
  TUNING,
  OPENING,
  experiments: [
    { key: 'theatre.cut', label: 'SHADOWS CAN BE CUT (night 7; 1 on, 0 off)', min: 0, max: 1, step: 1 }, // v0.42: the one open rule, the designer's to pick by play
    { key: 'demon.on', label: 'DEMON LOOK (1 on, 0 off)', min: 0, max: 1, step: 1 }, // v0.46: off, the men as in v0.45
    { key: 'parryLead', label: 'Parry window starts (share of wind-up)', min: 0.3, max: 0.9, step: 0.05 },
    { key: 'bt.secs', label: 'Bullet time (s)', min: 3, max: 8, step: 0.5 },
    { key: 'exposed.katana', label: 'Exposed after a katana (s)', min: 0.2, max: 1, step: 0.05 },
  ],
  start: 'menu',
  scenes: { menu, journey, play, smith, friends },
};
