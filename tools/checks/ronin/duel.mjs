// v0.30, a student's duel (prd-v0.30.md); v0.35, the duel is a fight (prd-v0.35.md): he rushes, a parry throws him back and takes a mark
// of his guard, the parry that takes the last breaks him open for three strokes, then he crosses to the ronin's other side. Real taps and
// strokes through the input path: the road's student tapped, his weapon parried in the window, his hand, pole, plates and body struck in a
// break, knives cut, the tap with the shuriken full, whole fights played by a careful player. Set up directly (and said where it is): the
// save (night 4 open, lessons passed), the next string he chains (duelSet plan), his guard's marks left (duelSet guard), a bar filled near
// the end, his invulnerability. Everything is read from the game's own state (geo.duel), stage units.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const D = (g) => P(g, () => { const d = geo.duel(); if (d) delete d.log; return d; });
const LOG = (g) => P(g, () => geo.duel().log);
const scene = (g) => g.ev(() => window.__engine.sceneName);
const stored = (g) => g.ev(() => { window.__engine.save.set('probe', 1); return JSON.parse(localStorage.getItem('game:ronin')); });
const OPEN4 = { 3: { best: 5, seals: { void: 'wind' } } };
const BASE = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, wear: { sword: 'e1' } };
const v12 = (extra = {}) => ({ __v: 12, data: { ...BASE, nights: OPEN4, last: 4, ...extra } });
export const v13 = (seen, duels = {}) => ({ __v: 13, data: { ...BASE, nights: OPEN4, last: 4, duels, duelSeen: seen } });
const quiet = (g) => g.until(() => !window.__engine.game.scenes.play.geo.duel().word, 200); // the last word has gone
const OLD = ['parry', 'white', 'plate', 'body', 'tap', 'sweep', 'thrust', 'feint', 'knife', 'knife2', 'cross', 'leap']; // every lesson of ronin-v62
export const ALL = [...OLD, 'knifecut', 'guard']; // and the new rule's line already shown
const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
export async function line(g, a, b, frames = 4, hold = 0) { // a thumb from stage point a to b over frames, lifted (after hold frames resting)
  const [A, B] = await P(g, () => [geo.toScreen(arg[0][0], arg[0][1]), geo.toScreen(arg[1][0], arg[1][1])], [a, b]);
  const keys = [[0, 0, 0], [frames, B.x - A.x, B.y - A.y]]; if (hold) keys.push([frames + hold, B.x - A.x, B.y - A.y]);
  await g.stroke(A.x, A.y, keys);
}
export async function duelFrom(g) { await P(g, () => { E.setScene('play', { duel: true }); return 1; }); await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(2); }
const waitWin = (g, max = 900) => g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.win && !d.open && d.ph === 'swing' && d.toBlow > 0.12; }, max);
const waitIdle = (g) => g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'idle' && !d.open; }, 900);
export async function parry(g) { // in the window, a stroke across his weapon, half way from his fist to the tip
  if (!await waitWin(g)) return false;
  const d = await D(g), m = mix(d.grip, d.tip, 0.55), u = unit(d.grip, d.tip), n = [-u[1], u[0]];
  await line(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45], 3);
  return true;
}
export async function strikeHand(g) { const d = await D(g); await line(g, [d.hand[0] - d.s * 50, d.hand[1] + 40], d.hand, 3); } // from in front and below: under his raised pole
async function strikePole(g) { const d = await D(g), m = mix([d.pole[0], d.pole[1]], [d.pole[2], d.pole[3]], 0.95), u = unit([d.pole[0], d.pole[1]], [d.pole[2], d.pole[3]]), n = [-u[1], u[0]]; await line(g, [m[0] + n[0] * 30, m[1] + n[1] * 30], [m[0] - n[0] * 30, m[1] - n[1] * 30], 3); }
async function strikePlate(g, z) { // the shoulder from above, the chest from behind, the thigh from behind and below: clear of his weapon
  const d = await D(g), c = d.plateAt[z].s, m = mix([c[0], c[1]], [c[2], c[3]], 0.5), from = z === 0 ? [m[0], m[1] - 70] : z === 1 ? [m[0] + d.s * 75, m[1] - 10] : [m[0] + d.s * 55, m[1] + 45]; await line(g, from, m, 3); }
export async function strikeAt(g, p, above) { const d = await D(g); await line(g, above ? [p[0], p[1] - 70] : [p[0] + d.s * 80, p[1] - 40], p, 3); }

// The careful player (v0.35): parries every blow at the middle of its window with a short stroke across the far part of his pole; in a
// break, a stroke every `react` seconds (a human's pace), at his hand (mercy) or a plate and then the body where one is gone (blood), at most
// the break's three; cuts knives; taps when told TAP; in a lesson's break, what the line asks. Returns the try's numbers.
const pmid = (s, u = 0.5) => [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u];
const norm = (x, y) => { const L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
function safeParry(d, u = 0.85, len = 50) { const s = d.pole, p = pmid(s, u), [ux, uy] = norm(s[2] - s[0], s[3] - s[1]), n = [-uy, ux]; return [[p[0] + n[0] * len / 2 + ux * 4, p[1] + n[1] * len / 2 + uy * 4], [p[0] - n[0] * len / 2 + ux * 4, p[1] - n[1] * len / 2 + uy * 4]]; }
function inAt(p, c, out = 60, past = 8) { const [ux, uy] = norm(p[0] - c[0], p[1] - c[1]); return [[p[0] + ux * out, p[1] + uy * out], [p[0] - ux * past, p[1] - uy * past]]; }
export async function careful(g, policy, { max = 60 * 150, react = 0.3, parryAt = 0.5, never = false, onFrame } = {}) {
  let last = -9, parried = null;
  for (let f = 0; f < max; f++) {
    const d = await D(g); if (onFrame) await onFrame(d, f);
    if (d.over) return { end: d.over, secs: +d.fightT.toFixed(1), hearts: d.lives, breaks: d.nb, br: d.br, n: d.n, white: d.white, red: d.red, stage: d.stage };
    if (never || d.exp > 0) { await g.frames(1); continue; }
    if (d.waitTap || (d.line && d.line[0] === 'TAP')) { const v = await P(g, () => geo.shu()); await g.tap(v.x + v.w / 2, v.y + v.h / 2); continue; } // v0.38: on the shuriken
    const c = d.body ? pmid(d.body) : [d.x, 250];
    const kn = d.kn.find((k) => Math.abs(k[0] - 437) < 150 && Math.abs(k[0] - 437) > 40);
    if (kn) { const ah = [kn[0] + kn[2] * 0.03, kn[1] + kn[3] * 0.03]; await line(g, [ah[0], ah[1] - 45], [ah[0], ah[1] + 45], 2); continue; }
    if (d.ph === 'stagger') { const sd = Math.sign(c[0] - 437) || 1; await line(g, [c[0] - sd * 70, c[1] - 30], [c[0] + sd * 40, c[1] + 20], 3); await g.frames(2); continue; }
    if (d.open > 0 && d.openT > react && d.fightT - last > react && d.bs < (d.openKind === 'lesson' ? 1 : 3)) {
      const sd = Math.sign(d.x - 437) || 1; let a, b, want = policy;
      if (d.openKind === 'lesson') want = d.line && /ARMOUR|BODY|AGAIN/.test(d.line[0]) ? 'red' : 'white';
      if (want === 'white') [a, b] = inAt(d.hand, c, 60, 8);
      else { const on = d.plates.map((p, i) => [p, i]).filter(([p]) => p.on), gone = d.plates.map((p, i) => [p, i]).filter(([p]) => !p.on);
        const z = on.length ? on.sort((x, y) => x[0].hp - y[0].hp)[0][1] : gone[0][1], pm = pmid(d.plateAt[z].s);
        [a, b] = [[pm[0] + sd * 55, pm[1] - 25], [pm[0] - sd * 4, pm[1] + 2]]; } // from behind him, where his fist is not
      last = d.fightT; await line(g, a, b, 3); await g.frames(1); continue;
    }
    const blow = d.fightT - d.sr;
    if (d.win && parried !== blow && d.toBlow <= (d.lead + d.hitT) * parryAt + 0.04) { parried = blow; const [a, b] = safeParry(d); await line(g, a, b, 2); continue; }
    await g.frames(1);
  }
  const d = await D(g); return { end: 'timeout', secs: d.fightT, ph: d.ph, line: d.line, white: d.white, red: d.red, breaks: d.nb };
}
// what a whole fight shows each frame: the longest he stood still outside a break, a stage's step back and the end; every tell's length and
// where he was when it began; after each break, his side and the ronin's facing when his next tell began
export function watcher() {
  const w = { still: 0, maxStill: 0, lx: null, tells: [], sides: [], lastPh: '', brk: null, minTell: 9, off: [], landed: [], sw: null };
  w.on = (d) => {
    const rest = ['open', 'stage', 'stagger', 'drop', 'leave', 'fall'].includes(d.ph) || d.waitTap || !!d.over;
    if (w.lx != null && Math.abs(d.x - w.lx) < 0.05 && !rest && d.hs <= 0) { w.still++; w.maxStill = Math.max(w.maxStill, w.still); } else w.still = 0; w.lx = d.x;
    if (d.ph === 'open' && w.lastPh !== 'open') w.brk = { s: d.s };
    const swinging = d.ph === 'swing' || (d.ph === 'feint' && d.fs === 0); // the slowing on screen (v0.35, amended): its real length, and the world's speed in it
    if (swinging) { if (!w.sw) w.sw = { f: 0, tk: d.tk }; w.sw.f++; w.maxTs = Math.max(w.maxTs || 0, d.hs > 0 ? 0 : d.ts); }
    else if (w.sw) { if (d.ph === 'strike') w.landed.push(w.sw.f / 60); w.sw = null; }
    const begins = (d.ph === 'rush' || d.ph === 'swing' || d.ph === 'tellK') && !['rush', 'swing', 'tellK'].includes(w.lastPh);
    if (begins) {
      const len = d.ph === 'tellK' ? d.tdur : d.swR; w.tells.push({ tk: d.tk, len, x: d.x, stage: d.stage }); w.minTell = Math.min(w.minTell, len);
      if (d.x < 20 || d.x > 854) w.off.push({ tk: d.tk, x: d.x });
      if (w.brk) { w.sides.push({ before: w.brk.s, after: d.s, face: d.face }); w.brk = null; }
    }
    w.lastPh = d.ph;
  };
  return w;
}

export default async function (t) {
  // 1: the road at three sizes: the student at the fourth stop, 44 px, clear of its moon, seals and scrolls; a tap reaches the duel; the stop's moon still begins the night
  for (const [w, h] of [[874, 402], [844, 390], [667, 375]]) {
    const tag = `${w}x${h}`, g = await t.boot({ lean: true, slug: 'ronin', w, h, raw: v12() });
    await P(g, () => { E.setScene('journey'); return 1; }); await g.until(() => window.__engine.game.scenes.journey.road().on, 600); await g.frames(10);
    const r = await P(g, () => J.duelRect(E)), stop = await P(g, () => J.stopRect(3, E)), seals = await P(g, () => J.sealsRect(3, E));
    const clear = (a, b) => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
    t.ok(`${tag}: the student on the road is a target of 44 px or more, on screen`, r && r.w >= 44 && r.h >= 44 && r.x >= 0 && r.x + r.w <= w && r.y >= 0 && r.y + r.h <= h, JSON.stringify(r));
    t.ok(`${tag}: clear of the stop's moon and its seals`, r && clear(r, stop) && clear(r, seals), JSON.stringify({ r, stop, seals }));
    if (w === 844) {
      await g.tapRect(r); await g.until(() => window.__engine.sceneName === 'play', 300); await g.frames(2);
      t.ok('a tap on the student reaches the duel', (await scene(g)) === 'play' && !!(await D(g)), await scene(g));
      t.eq('the duel is the road down\'s ground, three hearts, empty bars, stage 1', await P(g, () => [E.game.scenes.play.state.night.id, geo.duel().lives, geo.duel().white, geo.duel().red, geo.duel().stage]), [4, 3, 0, 0, 1]);
      await P(g, () => { E.setScene('journey'); return 1; }); await g.until(() => window.__engine.game.scenes.journey.road().on, 600); await g.frames(10);
      await g.tapRect(await P(g, () => J.stopRect(3, E))); await g.until(() => window.__engine.sceneName === 'play', 600); await g.frames(2);
      t.eq('a tap on the stop\'s moon still begins night 4, no duel', await P(g, () => [E.game.scenes.play.state.night.id, !!S.duel]), [4, false]);
    }
    t.eq(`${tag}: no console errors`, g.errors(), []); await g.close();
  }

  // 2 (acceptance 10, amended): the first try teaches the new rule: his rush slowed, WAIT, then NOW as his swing slows time; a stroke before the
  // slowing does nothing; a parry with a mark left throws him back and says AGAIN; the second takes his guard (two in the lessons) and holds him
  // open; there every stroke counts as in the fight and the line names it (MERCY, ARMOUR FIRST, THE END); then the fight; a second try: none
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: v12() }); await duelFrom(g);
    t.eq('a v12 save loads as the newest version (15) with duels {} and duelSeen [] and nothing lost', await stored(g).then((s) => [s.__v, s.data.duelSeen, s.data.duels['4'].tries, s.data.wear, s.data.nights['3'].seals]), [15, [], 1, { sword: 'e1' }, { void: 'wind' }]);
    let d = await D(g); t.eq('his guard in the lessons: two marks', [d.guard, d.gmax], [2, 2]);
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'rush' && d.t > 0.05; }, 400); d = await D(g);
    t.eq('the first blow is the lesson\'s, a rush slowed, and it says WAIT', [d.tk, d.line && d.line[0]], ['lesson', 'WAIT']);
    { const m = mix(d.grip, d.tip, 0.55), u = unit(d.grip, d.tip), n = [-u[1], u[0]]; await line(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45], 3); }
    d = await D(g);
    t.ok('a stroke on his weapon before the slowing: nothing (no exposure, no parry)', d.exp === 0 && d.n.parries === 0 && d.n.bounce === 0 && d.lives === 3, JSON.stringify([d.word, d.exp, d.n]));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'swing', 400); await g.frames(2); d = await D(g);
    t.ok('his swing slows the world (0.25) for the lesson\'s 1.6 s of real time, and the line says NOW', d.ts === 0.25 && Math.round(d.swR * 100) / 100 === 1.6 && d.line && d.line[0] === 'NOW', JSON.stringify([d.ts, d.swR, d.line]));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'back', 300); d = await D(g);
    t.ok('the lesson blow lands: TOO LATE, still three hearts, the world at full speed again', d.lives === 3 && d.ts === 1 && (await LOG(g)).some((l) => /HIT \(practice/.test(l)), JSON.stringify([d.word, d.lives, d.ts]));
    t.ok('the next blow is the lesson again (repeated until done)', await waitWin(g) && (await D(g)).tk === 'lesson', '');
    await parry(g); d = await D(g);
    t.ok('a parry with a mark left: no opening, he is thrown back, one mark gone, the line says AGAIN', !(d.open > 0) && d.ph === 'thrown' && d.guard === 1 && d.word === 'AGAIN' && d.seen.parry && d.white === 0, JSON.stringify([d.open, d.ph, d.guard, d.word]));
    t.eq('the shuriken took a parry\'s 0.15', Math.round(d.focus * 100) / 100, 0.15);
    await parry(g); d = await D(g);
    t.ok('the parry that takes his last mark breaks him: open (the lesson\'s 7 s), neither bar moves', d.open > 0 && d.openKind === 'lesson' && d.openDur === 7 && d.ph === 'open' && d.white === 0 && d.red === 0, JSON.stringify([d.open, d.openKind, d.openDur, d.ph]));
    await quiet(g); t.eq('held open, the line says OPEN', (await D(g)).line[0], 'OPEN');
    await strikeHand(g); d = await D(g);
    t.eq('his hand in the break: white rises by 2, the line says MERCY', [d.white, d.red, d.seen.white, d.word], [2, 0, true, 'MERCY']);
    await strikeHand(g); d = await D(g);
    t.eq('his hand again, though white is learnt: it counts as in the fight (nothing is refused)', [d.white, d.bs], [4, 2]);
    await strikePlate(g, 0); d = await D(g);
    t.eq('a stroke on the shoulder plate (one stroke) sends it flying: ARMOUR FIRST', [d.plates[0].on, d.seen.plate, d.word, d.bs], [false, true, 'ARMOUR FIRST', 3]);
    const s0 = d.s; await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'leap', 120);
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'idle', 200); await g.frames(2); d = await D(g);
    t.eq('three strokes end the lesson\'s break; his guard is whole again and he crossed to the other side, the ronin facing him', [d.guard, d.s, d.face], [2, -s0, -s0]);
    await parry(g); await parry(g); await quiet(g); d = await D(g);
    t.eq('the next break says THE BODY', [d.openKind, d.line && d.line[0]], ['lesson', 'THE BODY']);
    const sh = d.plateAt[0].s, at = mix([sh[0], sh[1]], [sh[2], sh[3]], 0.5), inside = await P(g, () => geo.duelSdf(arg[0], arg[1]), at);
    await strikeAt(g, at, true); d = await D(g);
    t.ok('his body where the shoulder plate was: red rises by 2 (THE END); the lessons end', d.red === 2 && d.seen.body && inside <= 0 && (await LOG(g)).some((l) => /lesson passed: guard/.test(l)), JSON.stringify([d.red, d.seen, d.word, inside, (await LOG(g)).slice(-3)]));
    t.ok('nothing in the lessons was refused', !(await LOG(g)).some((l) => /not what was asked/.test(l)));
    t.eq('duelSeen holds the four lessons and the guard', (await stored(g)).data.duelSeen.filter((k) => ['parry', 'white', 'plate', 'body', 'guard'].includes(k)).sort(), ['body', 'guard', 'parry', 'plate', 'white']);
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'swing', 900); d = await D(g);
    t.ok('after them his blows are the fight\'s (stage 1, not the lesson), his guard three, the bars empty', ['chop', 'sweep'].includes(d.tk) && d.gmax === 3 && d.white === 0 && d.red === 0, JSON.stringify([d.tk, d.gmax, d.white, d.red]));
    t.eq('no heart was lost in the lessons', d.lives, 3);
    await duelFrom(g); d = await D(g);
    t.ok('a second try: no lesson, no line', d.word !== 'KNOCK HIS BLADE BACK UNTIL HE BREAKS' && d.tries === 2 && d.gmax === 3, JSON.stringify([d.word, d.tries, d.gmax]));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'swing', 600); d = await D(g);
    t.ok('its first blow is a chop at full speed (a swing of 0.75 s real time)', d.tk === 'chop' && d.swR === 0.75, JSON.stringify([d.tk, d.swR]));
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 2b (acceptance 8): a save that passed the lessons under the old rule gets one line at its first try, then never again, and no lessons
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: v13(OLD) }); await duelFrom(g);
    let d = await D(g);
    t.ok('the old lessons passed: KNOCK HIS BLADE BACK UNTIL HE BREAKS, at once, and no lesson (his guard 3)', d.word === 'KNOCK HIS BLADE BACK UNTIL HE BREAKS' && d.gmax === 3 && d.seen.guard, JSON.stringify([d.word, d.gmax]));
    t.ok('the line is saved as shown', (await stored(g)).data.duelSeen.includes('guard'));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'swing', 600); d = await D(g);
    t.ok('the first blow is the fight\'s chop', d.tk === 'chop' && d.swR === 0.75, JSON.stringify([d.tk, d.swR]));
    await duelFrom(g); d = await D(g);
    t.ok('the next try: no line', d.word !== 'KNOCK HIS BLADE BACK UNTIL HE BREAKS', String(d.word));
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 3 (acceptance 1): through real strokes: a parry throws him back at least duel.throw and opens nothing while a mark is left; the parry that
  // takes the last breaks him; three strokes in the break each count; a fourth does nothing; then his guard is whole and he crosses
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: v13(ALL) }); await duelFrom(g);
    await P(g, () => { window.__vib = []; navigator.vibrate = (ms) => { window.__vib.push(ms); return true; }; return geo.duelSet({ plan: ['chop', 'chop', 'chop', 'chop'], inv: 99, guard: 3 }); }); // three marks left (set directly); the phone's buzz recorded
    const Q = (await D(g)).Q, throws = [];
    for (let k = 0; k < 2; k++) {
      await parry(g); const d = await D(g);
      const ok0 = !(d.open > 0) && d.ph === 'thrown' && d.guard === 2 - k;
      await g.until(() => window.__engine.game.scenes.play.geo.duel().ph !== 'thrown', 120); const d1 = await D(g);
      throws.push({ ok0, from: d.rf, to: d.rt, landed: d1.gd, white: d1.white, red: d1.red, guard: d.guard });
    }
    t.ok(`two parries with marks left: each throws him back at least ${Q.throw} (and he slides there), opens nothing, takes a mark`, throws.every((x) => x.ok0 && x.to - x.from >= Q.throw - 0.01 && Math.abs(x.landed - x.to) < 12 && x.white === 0 && x.red === 0), JSON.stringify(throws));
    await parry(g); let d = await D(g);
    t.ok('the third takes his last mark: he is open (the break, 2.2 s or a PERFECT\'s 3.3)', d.open > 0 && d.openKind === 'break' && d.guard === 0 && [2.2, 3.3].includes(Math.round(d.openDur * 10) / 10), JSON.stringify([d.open, d.openKind, d.openDur, d.guard]));
    await g.frames(4); await strikeHand(g); await strikePole(g); await strikeHand(g); d = await D(g);
    const after3 = [d.white, d.bs, d.exp > 0];
    await strikeHand(g); d = await D(g);
    t.eq('three strokes in the break each count (hand 2, pole 1, hand 2)', after3, [5, 3, false]);
    t.eq('a fourth does nothing: no white, no exposure', [d.white, d.exp > 0], [5, false]);
    const s0 = d.s; await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'rush' || d.ph === 'swing'; }, 300); d = await D(g);
    t.eq('then his guard is whole (3), he comes from the other side and the ronin faces him as his tell begins', [d.guard, d.s, d.face], [3, -s0, -s0]);
    const vib = await g.ev(() => window.__vib);
    t.ok('the phone buzzes at each bat (short) and longer at the break (acceptance C)', vib.filter((v) => v === 25).length >= 2 && vib.includes(45), JSON.stringify(vib));
    const ex = (await LOG(g)).filter((l) => /BREAK 1|break 1 over/.test(l));
    t.ok('the log says the break: its parries, the round, his side, what each stroke struck', ex.length === 2 && /3 parries/.test(ex[0]) && /on the (left|right)/.test(ex[0]) && /HAND, POLE, HAND/.test(ex[1]), JSON.stringify(ex));
    // a PERFECT takes two marks
    await P(g, () => geo.duelSet({ plan: ['chop', 'chop'], guard: 3 })); await waitWin(g);
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.win && d.toBlow < 0.21; }, 120); d = await D(g);
    { const m = mix(d.grip, d.tip, 0.55), u = unit(d.grip, d.tip), n = [-u[1], u[0]]; await line(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45], 2); }
    d = await D(g); t.eq('a PERFECT parry takes two marks', [d.n.perfects, d.guard], [1, 1]);
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 4: the fight's other rules (lessons passed): a stroke at his body while he is not open; the plates in a break; armour first; the feint; knives
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: v13(ALL) }); await duelFrom(g);
    await P(g, () => geo.duelSet({ plan: [], inv: 99 }));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'idle', 200);
    let d = await D(g); const b = mix([d.body[0], d.body[1]], [d.body[2], d.body[3]], 0.6);
    await strikeAt(g, b); d = await D(g);
    t.ok('a stroke at his body while he is not open bounces and exposes the ronin (0.4 s)', d.exp > 0.2 && d.n.bounce === 1 && d.white === 0 && d.red === 0, JSON.stringify([d.exp, d.n.bounce]));
    await g.frames(40);
    // plates: the chest takes two strokes, in one break; a body stroke under a standing plate rings and changes nothing
    await P(g, () => geo.duelSet({ guard: 1, plan: ['chop', 'chop', 'chop'] })); await parry(g); await g.frames(3);
    await strikePlate(g, 1); await strikePlate(g, 1); d = await D(g);
    t.eq('the chest plate cracks at the first stroke and flies at the second, in one break', [d.plates[1].on, d.n.plate, d.bs], [false, 2, 2]);
    const found = await P(g, () => { // searched in the page: a short stroke whose every point is clear of plate, fist and pole, and whose body points all lie under a standing plate
      const d = geo.duel(), sdf = geo.duelSdf, seg = (x, y, s) => { const vx = s[2] - s[0], vy = s[3] - s[1], u = Math.max(0, Math.min(1, ((x - s[0]) * vx + (y - s[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - s[0] - vx * u, y - s[1] - vy * u); };
      const near = (x, y) => { let z = 0, best = 1e9; d.plateAt.forEach((c, i) => { const v = seg(x, y, c.s) - c.r; if (v < best) { best = v; z = i; } }); return z; };
      const ok = (x, y) => d.plateAt.every((c, z) => !d.plates[z].on || seg(x, y, c.s) > c.r + 8) && Math.hypot(x - d.hand[0], y - d.hand[1]) > d.handR + 8 && seg(x, y, d.pole) > 16 && (sdf(x, y) > 0 || d.plates[near(x, y)].on);
      for (let u = -0.2; u <= 1.2; u += 0.04) for (let o = -40; o <= 40; o += 4) { const q = [d.body[0] + (d.body[2] - d.body[0]) * u + o, d.body[1] + (d.body[3] - d.body[1]) * u]; if (sdf(q[0], q[1]) > -3) continue;
        for (const v of [[0, -1], [d.s, 0], [-d.s, 0], [0, 1]]) { const from = [q[0] + v[0] * 36, q[1] + v[1] * 36]; if (Array.from({ length: 37 }, (_, j) => j / 36).every((k) => ok(from[0] + (q[0] - from[0]) * k, from[1] + (q[1] - from[1]) * k))) return [from, q]; } }
      return null; });
    const red0 = d.red, c0 = d.n.clang; if (found) { await line(g, found[0], found[1], 3); await g.frames(2); d = await D(g); }
    t.ok('in the break, a stroke ending on his body under a standing plate, meeting nothing else, clangs as it ends and changes nothing', found && d.red === red0 && d.n.clang === c0 + 1 && d.bs === 2, JSON.stringify([found, d.red, d.n.clang, d.bs]));
    await waitIdle(g);
    await P(g, () => { S.duel.plates.forEach((q) => { q.on = true; q.hp = q.max; }); return geo.duelSet({ guard: 1, plan: ['chop', 'chop'] }); }); // his plates all on again, directly
    await parry(g); await g.frames(3); d = await D(g);
    { const z = 0, c = d.plateAt[z].s, m = mix([c[0], c[1]], [c[2], c[3]], 0.5), bb = mix([d.body[0], d.body[1]], [d.body[2], d.body[3]], 0.5), c1 = d.n.clang, p1 = d.n.plate;
      await line(g, bb, m, 4); await g.frames(2); d = await D(g);
      t.ok('a stroke across his body on its way to a plate knocks the plate and does not ring ARMOUR FIRST', d.n.plate === p1 + 1 && d.n.clang === c1, JSON.stringify([d.n.plate, d.n.clang, d.word])); }
    // the feint fools
    await waitIdle(g); await P(g, () => geo.duelSet({ plan: ['feint'] }));
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'feint' && d.fs === 0 && d.sr > 0.1; }, 600); d = await D(g);
    { const m = mix(d.grip, d.tip, 0.55), u = unit(d.grip, d.tip), n = [-u[1], u[0]]; await line(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45], 3); }
    d = await D(g); t.ok('a stroke at the feint fools him: exposed 0.8 s', d.n.fooled === 1 && d.exp > 0.5, JSON.stringify([d.n.fooled, d.exp]));
    // a knife cut from the air takes a mark; with one left, it breaks him; the stroke that cut it reaches nothing else
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'idle', 600);
    await P(g, () => geo.duelSet({ plan: ['knife', 'knife'], guard: 3 }));
    const cutKnife = async () => { await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.kn.length > 0 && Math.abs(d.kn[0][0] - 437) < 100; }, 600); const d = await D(g); const k = d.kn[0], L = Math.hypot(k[2], k[3]), ux = k[2] / L, uy = k[3] / L, c = [k[0] + ux * 30, k[1] + uy * 30]; await line(g, [c[0] - uy * 40, c[1] + ux * 40], [c[0] + uy * 40, c[1] - ux * 40], 2); };
    await cutKnife(); d = await D(g);
    t.eq('a knife cut from the air takes one mark and opens nothing', [d.n.cuts, d.guard, d.open > 0], [1, 2, false]);
    await P(g, () => geo.duelSet({ guard: 1 })); await cutKnife(); d = await D(g);
    t.eq('a knife cut with his last mark: the break', [d.n.cuts, d.guard, d.openKind, d.open > 0, d.white], [2, 0, 'break', true, 0]);
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 5: the shuriken breaks his guard at once; a blow landed gives no mark back (v0.35.1); the stages and the second stage's first new move shown alone
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: v13(['parry', 'white', 'plate', 'body', 'tap', 'sweep', 'guard']) }); await duelFrom(g);
    await P(g, () => geo.duelSet({ plan: ['chop', 'chop', 'chop'] }));
    await parry(g); let d = await D(g); const g1 = d.guard;
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'back', 300); d = await D(g);
    t.eq('a blow that lands gives him no mark back (2 then 2)', [g1, d.guard, d.lives], [2, 2, 2]);
    await P(g, () => geo.duelSet({ focus: 1, inv: 99 })); // filled directly
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'idle', 300);
    const c = await P(g, () => geo.toScreen(437, 200)); await g.tap(c.x, c.y); await g.frames(3);
    t.ok('v0.38: a tap in the field with the shuriken full starts nothing', (await D(g)).focus === 1 && !(await D(g)).slow);
    const sb = await P(g, () => geo.shu()); await g.tap(sb.x + sb.w / 2, sb.y + sb.h / 2); await g.frames(24); // v0.38: on the shuriken; past the break's hit-stop
    d = await D(g);
    t.ok('a tap with the shuriken full slows time and breaks his guard at once', d.slow && d.ts < 0.5 && d.open > 0 && d.openKind === 'break' && d.guard === 0 && d.focus === 0, JSON.stringify([d.slow, d.ts, d.openKind, d.guard, d.focus]));
    await strikeHand(g); d = await D(g); t.eq('a stroke in it counts as in any break (hand: 2)', d.white, 2);
    await P(g, () => { S.duel.white = 10; return 1; }); // white near a third (12 of 36), directly
    await strikeHand(g); d = await D(g); t.ok('white at a third: the next stage is due', d.stageUp === 2, JSON.stringify([d.white, d.stageUp]));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().stage === 2, 900); d = await D(g);
    t.eq('stage 2 begins after his cross (a beat: he steps back); his guard is now four', [d.stage, d.guard, d.gmax], [2, 4, 4]);
    await g.until(() => window.__engine.game.scenes.play.geo.duel().intro, 1500); d = await D(g);
    t.ok('the second stage\'s first new move is shown once alone, named, slower', ['thrust', 'feint', 'knife'].includes(d.intro) && d.plan.length === 0, JSON.stringify([d.intro, d.plan, d.word]));
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 6: the ends: spared, he falls, lost; the road's marks; the export's breaks; AGAIN at once; a finished duel takes no pause
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: v13(ALL) }); await duelFrom(g);
    await P(g, () => { S.duel.white = 34; return 1; }); await P(g, () => geo.duelSet({ guard: 1 })); // white near full, one mark left, directly
    await parry(g); await g.frames(3); await strikeHand(g); let d = await D(g);
    t.eq('white full: he is spared', [d.white, d.over], [36, 'spared']);
    await P(g, () => { E.scene.onPause(E); return 1; });
    t.eq('a finished duel: the page hidden opens no pause over its card', await P(g, () => geo.paused()), false);
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400);
    t.eq('the save: duels[4].spared, one try', await stored(g).then((s) => [s.data.duels['4'].spared, s.data.duels['4'].fell, s.data.duels['4'].tries, s.data.duels['4'].best > 0]), [true, false, 1, true]);
    const R = await P(g, () => ({ a: P.againRect(E), m: P.menuRect(E) }));
    t.ok('the card\'s AGAIN and ROAD are 44 px targets on screen', [R.a, R.m].every((r) => r.w >= 44 && r.h >= 44 && r.x >= 0 && r.y + r.h <= 390), JSON.stringify(R));
    const hd = await g.ev(() => window.__engine.ledger.entries.filter((e) => e.k === 'duel').pop());
    t.ok('the export: a header with this try\'s count of breaks, its lines (the break), its totals', /spared/.test(hd.d.end) && hd.d.breaks === 1 && await g.ev(() => { const es = window.__engine.ledger.entries; return es.some((e) => e.k === 'duel_line' && /BREAK 1/.test(e.d.what)) && es.some((e) => e.k === 'duel_totals' && e.d.breaks === 1); }), JSON.stringify(hd));
    await g.tapRect(R.m); await g.frames(3); await g.until(() => window.__engine.game.scenes.journey.road().on, 300); await g.frames(4);
    t.eq('ROAD goes to the road; it shows the white mark', [await scene(g), await P(g, () => JSON.parse(localStorage.getItem('game:ronin')).data.duels['4'].spared)], ['journey', true]);
    await duelFrom(g); await P(g, () => { S.duel.red = 34; S.duel.plates.forEach((q) => { q.on = false; }); return 1; }); await P(g, () => geo.duelSet({ guard: 1 })); // red near full, the plates gone, directly
    await parry(g); await g.frames(3); d = await D(g); const b = mix([d.body[0], d.body[1]], [d.body[2], d.body[3]], 0.5); await strikeAt(g, b); d = await D(g);
    t.eq('red full: he staggers', [d.red, d.ph], [36, 'stagger']);
    await g.frames(6); d = await D(g); await line(g, [b[0] + d.s * 60, b[1] - 70], [b[0] - d.s * 30, b[1] + 50], 3); d = await D(g);
    t.eq('one stroke through him: he falls', [d.over, d.dead], ['fell', true]);
    t.eq('the save: both spared and fell', await stored(g).then((s) => [s.data.duels['4'].spared, s.data.duels['4'].fell, s.data.duels['4'].tries]), [true, true, 2]);
    await duelFrom(g); await P(g, () => geo.duelSet({ plan: [] }));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().over === 'lost', 3000); d = await D(g);
    t.eq('three blows taken: lost, no hearts', [d.over, d.lives, d.n.hits], ['lost', 0, 3]);
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400);
    const a = await P(g, () => P.againRect(E)); await g.tapRect(a);
    let k = 0; while (k < 60 && !(await P(g, () => !!(S.duel && !S.duel.over)))) { await g.frames(1); k++; }
    d = await D(g);
    t.ok('AGAIN starts a new try within a second: three hearts, empty bars, a whole guard', k <= 60 && d.lives === 3 && d.white === 0 && d.red === 0 && !d.over && d.guard === 3, JSON.stringify([k, d.lives, d.white, d.red, d.guard]));
    t.eq('tries counts every try', (await stored(g)).data.duels['4'].tries, 4);
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 7 (acceptance 2 to 5): whole fights by the careful player, one by mercy and one by blood (the five-seed table: _duel-table.mjs): won in
  // 38 to 75 s with five to seven breaks; he never stands still more than 0.6 s outside a break, a stage's step back and the end; no tell
  // shorter than minWind, each begun inside the view; after every break he comes from the other side with the ronin facing him; and a player
  // who never parries loses in under 20 s
  for (const policy of ['white', 'red', 'never']) {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: v13(ALL) }); await duelFrom(g);
    const w = watcher(), r = await careful(g, policy, { never: policy === 'never', onFrame: (d) => w.on(d) });
    const sum = JSON.stringify({ end: r.end, secs: r.secs, breaks: r.breaks, hearts: r.hearts, maxStill: w.maxStill, minTell: w.minTell, off: w.off, sides: w.sides.length });
    if (policy === 'never') { t.ok('a player who never parries loses in under 20 s', r.end === 'lost' && r.secs < 20, sum);
      t.ok('every unbatted swing gives at least minWind (0.55 s) of real time between the slowing and the blow landing', w.landed.length >= 3 && Math.min(...w.landed) >= 0.55 - 1 / 60, JSON.stringify(w.landed)); await g.close(); continue; }
    t.ok(`${policy}: the careful player wins (${policy === 'white' ? 'spared' : 'fell'}) in 38 to 75 s with five to seven breaks`, r.end === (policy === 'white' ? 'spared' : 'fell') && r.secs >= 38 && r.secs <= 75 && r.breaks >= 5 && r.breaks <= 7, sum);
    t.ok(`${policy}: he never stands still more than 0.6 s outside a break, a stage's step back and the end`, w.maxStill <= 36, sum);
    t.ok(`${policy}: no swing shorter than minWind (0.55 s) of real time, each begun inside the view, the world at 0.25 in it`, w.minTell >= 0.55 - 1e-6 && !w.off.length && w.maxTs <= 0.25 + 1e-9, sum + JSON.stringify({ maxTs: w.maxTs }));
    t.ok(`${policy}: after every break he comes from the other side and the ronin faces him as his tell begins`, w.sides.length >= 4 && w.sides.every((x) => x.after === -x.before && x.face === x.after), JSON.stringify(w.sides));
    t.eq(`${policy}: no console errors`, g.errors(), []); await g.close();
  }

  // 8: a night played before and after the duel is judged the same: the same seeded night 4, the same strokes at the same frames, the same result
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: v13(ALL) });
    const night = async () => {
      await P(g, () => { E.setScene('play'); return 1; }); await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(2);
      for (let i = 0; i < 24; i++) { await g.frames(25); const y = 200 + (i % 3) * 40, x = i % 2 ? 560 : 314; await line(g, [x - 60, y - 30], [x + 60, y + 30], 4); }
      return P(g, () => ({ kills: S.kills, home: S.disarms, bal: S.bal, lives: S.lives, score: S.score, parries: S.parries, men: S.fighters.length, exp: S.exposures || 0 }));
    };
    const before = await night(); await duelFrom(g); await parry(g); await parry(g); await parry(g); await g.frames(3); await strikeHand(g); await g.frames(60);
    const after = await night();
    t.eq('night 4 before and after a duel: the same kills, sent home, number, hearts, score, parries and exposures', after, before);
    t.ok('and the night was a fight (strokes met men)', before.kills + before.home + before.parries + before.exp > 0, JSON.stringify(before));
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 9 (acceptance 9): at three sizes, a fight played across both sides: his guard's marks, his weapon (his tell) and his fist never under the
  // pause button, the shuriken or the hearts; both men inside the view; the bars at the foot clear of both thumbs' corners
  for (const [w, h] of [[874, 402], [844, 390], [667, 375]]) {
    const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw: v13(ALL) }); await duelFrom(g);
    const L = await P(g, () => { const v = P.view, sc = (x, y) => ({ x: x * v.s + v.ox, y: y * v.s + v.oy }), M = T.duel.bar, n = Math.ceil(T.duel.need / M.per), l = sc(437 - M.mid - (n + 1) * M.gap, M.y), r = sc(437 + M.mid + (n + 1) * M.gap, M.y); return { l, r }; });
    t.ok(`${w}x${h}: the bars at the foot, inside the screen, clear of both thumbs' corners (120 px)`, L.l.x >= 120 && L.r.x <= w - 120 && L.l.y <= h - 14, JSON.stringify(L));
    // every blow kind of every stage it appears in (the first stage that has it, and the last), from both sides, each played out by itself with
    // him made unhurtable (duelSet inv, side, stage and the one blow he chains are set directly), his marks, weapon and fist sampled on every frame
    const KINDS = [['chop', [1, 3]], ['sweep', [1, 3]], ['thrust', [1, 3]], ['feint', [2, 3]], ['knife', [2, 3]], ['knife2', [3]], ['leap', [3]], ['cross', [3]]];
    const bad = [], sides = new Set(), ran = []; let frames = 0;
    for (const [kind, stages] of KINDS) for (const stage of stages) for (const side of [1, -1]) {
      await duelFrom(g); await P(g, () => geo.duelSet({ stage: arg.stage, side: arg.side, plan: [arg.kind], inv: 999 }), { kind, stage, side });
      await g.ev(() => { window.__sw = { seen: false, done: false, n: 0, bad: [], sides: [] }; });
      await g.until((a) => {
        const E = window.__engine, Pl = E.game.scenes.play, v = Pl.view, hud = v.hud, geo = Pl.geo, S = Pl.state, W = window.__sw, d = geo.duel();
        if (!d || d.over) { W.done = true; return true; }
        if (d.tk === a.kind && d.ph !== 'idle') W.seen = true;
        if (W.seen && d.ph === 'idle') { W.done = true; return true; }
        if (!W.seen) return false;
        W.n++; if (!W.sides.includes(d.s)) W.sides.push(d.s);
        const e = S.duel.e, W_ = geo.fWeapon(e), pr = geo.pauseRect(E), st = (p) => ({ x: (p.x - v.ox) / v.s, y: (p.y - v.oy) / v.s });
        const p0 = st({ x: pr.x, y: pr.y }), p1 = st({ x: pr.x + pr.w, y: pr.y + pr.h }), sh = [hud.l + 28, hud.t + 66, 24 + 6], hearts = [hud.l + 14 - 12, hud.t + 16 - 12, hud.l + 70 + 12, hud.t + 16 + 12];
        const dense = [], line_ = W_ ? [...W_.steel] : []; if (d.pole) line_.push(null, [d.pole[0], d.pole[1]], [d.pole[2], d.pole[3]]); for (let i = 0; i + 1 < line_.length; i++) { const A = line_[i], B = line_[i + 1]; if (!A || !B) continue; const n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 6); for (let j = 0; j <= n; j++) dense.push([A[0] + (B[0] - A[0]) * j / n, A[1] + (B[1] - A[1]) * j / n]); } // the steel and the pole, a point every 6 units
        const pts = [...dense, ...(W_ ? [W_.g] : []), d.hand, ...d.marks].filter(Boolean), under = [];
        for (const p of pts) { if (p[0] >= p0.x - 4 && p[0] <= p1.x + 4 && p[1] >= p0.y - 4 && p[1] <= p1.y + 4) under.push(['pause', p]); if (Math.hypot(p[0] - sh[0], p[1] - sh[1]) <= sh[2]) under.push(['shuriken', p]); if (p[0] >= hearts[0] && p[0] <= hearts[2] && p[1] >= hearts[1] && p[1] <= hearts[3]) under.push(['hearts', p]); }
        const body = geo.paintPts(e, 40).map((q) => q[0]), VLx = -v.ox / v.s, VRx = (E.w - v.ox) / v.s, out = Math.min(...body) < VLx || Math.max(...body) > VRx;
        if ((under.length || out) && W.bad.length < 3) W.bad.push({ ph: d.ph, x: Math.round(d.x), under: under.map((u) => u[0] + ':' + u[1].map(Math.round)).slice(0, 3), out });
        return false;
      }, 1500, { kind });
      const r = await g.ev(() => window.__sw); frames += r.n; r.sides.forEach((x) => sides.add(x));
      ran.push(`${kind}${stage}${side > 0 ? 'R' : 'L'}:${r.n}`); if (!r.done || r.n < 20) bad.push({ kind, stage, side, n: r.n, done: r.done }); if (r.bad.length) bad.push({ kind, stage, side, bad: r.bad });
    }
    t.ok(`${w}x${h}: all ${ran.length} blows (every kind, each stage, both sides), ${frames} frames sampled: his marks, weapon and fist never under the pause button, shuriken or hearts, and he stays in the view`, ran.length === 26 && sides.size === 2 && !bad.length, JSON.stringify({ sides: [...sides], bad: bad.slice(0, 4) }) + (bad.length ? ran.join(' ') : ''));
    t.eq(`${w}x${h}: no console errors`, g.errors(), []); await g.close();
  }
}
