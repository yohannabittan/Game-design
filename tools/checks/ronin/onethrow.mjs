// v0.25 (prd-v0.25.md): a thrower throws once. His kunai lands or misses: he turns and runs off the way he came, untouchable, worth nothing,
// not counted as sent home; his kunai cut from the air: he goes home as before (parry-home.mjs). Space starts bullet time when a tap would.
// In bullet time everything that would end it (weaponCaps: blades and the club; v0.32: no plate) carries a bright line; nothing else does.
import { duel, put, shape, mid, cut, noLesson, tapShu } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const OPEN = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'blood', void: 'light' } }, 3: { seals: { fire: 'sword', void: 'wind' } } };
async function night(t, id, w = 844, h = 390) { // a quiet night: no waves
  const g = await duel(t, { w, h }); await noLesson(g);
  await P(g, () => { E.save.set('nights', arg.open); geo.pickNight(arg.id); E.setScene('play'); return 1; }, { id, open: OPEN }); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; return 1; });
  return g;
}
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { disarmed: !!e.disarmed, left: !!e.left, dead: !!e.dead, gone: !!e.gone, state: e.state, x: e.x, peak: !!e.peak } : null; }, id);
const tally = (g) => P(g, () => ({ lives: S.lives, home: S.disarms, kills: S.kills, bal: S.bal, score: S.score, calls: geo.calls().length }));
const space = async (g) => { await g.page.keyboard.down(' '); await g.frames(1); await g.page.keyboard.up(' '); await g.frames(1); };
// a thrower walking in from off his range; seen(g, m, cond) steps frame by frame, noting every kunai he lets go, until cond holds
const walker = (g, dx) => put(g, { kit: 'throw', dx, move: true });
const COND = {
  landed: 'S.shots.length === 0 && seen.size > 0',
  gone: '!e || e.gone',
  flying: 'S.shots.length > 0 && seen.size > 0',
  left: '!e || e.left || e.disarmed',
};
const seen = (g, m, cond, max = 900) => g.until(new Function('m', `const S = window.__engine.game.scenes.play.state, e = S.fighters.find((f) => f.id === m), seen = window.__seen = window.__seen || new Set(); for (const k of S.shots) if (k.by && k.by.id === m) seen.add(k); return ${COND[cond]};`), max, m);
const thrown = (g) => g.ev(() => (window.__seen ? window.__seen.size : 0));

export default async function (t) {
  // 1: nights 1 and 2: left alone, he throws once; it lands (a heart) or misses (he cannot be hurt): either way he leaves and is worth nothing
  for (const id of [1, 2]) for (const [w, h] of [[844, 390], [667, 375]]) for (const how of ['lands', 'misses']) {
    const g = await night(t, id, w, h);
    if (how === 'misses') await P(g, () => { S.inv = 1e9; return 1; });
    const m = await walker(g, id === 2 ? -340 : 340);
    const b0 = await tally(g);
    const threw = await seen(g, m, 'landed');
    await seen(g, m, 'left', 40); await g.frames(1); // a hurt's hit-stop holds the world a moment
    const a = await tally(g), e = await man(g, m);
    t.ok(`night ${id}, ${w}x${h}: his kunai ${how}: ${how === 'lands' ? 'a heart lost' : 'no heart lost'}, and he turns to leave`, threw && a.lives === b0.lives - (how === 'lands' ? 1 : 0) && e.left && e.state === 'flee' && !e.dead, JSON.stringify({ b0, a, e }));
    t.ok(`night ${id}, ${w}x${h} (${how}): nothing awarded, not counted as sent home`, a.home === b0.home && a.bal === b0.bal && a.score === b0.score && a.kills === 0 && a.calls === b0.calls, JSON.stringify({ b0, a }));
    const body = await shape(g, m, 'body');
    if (body) { await cut(g, mid(body), Math.PI / 2, 90); await g.frames(3); await cut(g, mid(body), Math.PI / 2 + 0.6, 90); await g.frames(3); }
    const hand = await P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? geo.handW(e) : null; }, m);
    const c = await tally(g);
    t.ok(`night ${id}, ${w}x${h} (${how}): leaving, he cannot be cut or disarmed, and has no hand to strike`, c.kills === 0 && c.home === b0.home && c.bal === b0.bal && hand == null, JSON.stringify({ c, hand }));
    const goneOk = await seen(g, m, 'gone', 400), n = await thrown(g);
    t.ok(`night ${id}, ${w}x${h} (${how}): he runs off the roof and never throws again`, goneOk && n === 1, JSON.stringify({ goneOk, n }));
    await g.close();
  }
  // 2: a kunai cut from the air: today's call-out, number and "went home"
  {
    const g = await night(t, 2);
    const m = await walker(g, -340);
    await g.until(() => { const k = window.__engine.game.scenes.play.geo.shots()[0]; return k && Math.abs(k.x - 437) < 110; }, 900);
    const k = (await P(g, () => geo.shots()))[0], b0 = await tally(g);
    await cut(g, [k.x, k.y], Math.PI / 2, 60, 3); await g.frames(4);
    const a = await P(g, () => ({ c: geo.calls().at(-1), bal: S.bal, home: S.disarms })), e = await man(g, m);
    t.ok('night 2: his kunai cut from the air: PARRY, one tick, he goes home and is counted', a.c.str === 'PARRY' && a.c.ticks === 1 && a.bal === b0.bal + 1 && a.home === b0.home + 1 && e.disarmed && !e.left && e.state === 'reel', JSON.stringify({ a, e }));
    await g.close();
  }
  // 3: bullet time: a thrower whose kunai has landed is not in it; one whose kunai lands during it leaves it, and nothing is awarded for him
  {
    const g = await night(t, 1);
    const a = await walker(g, 340);
    await seen(g, a, 'landed'); await seen(g, a, 'left', 40);
    await P(g, () => { const e = S.fighters.find((f) => f.id === arg); if (e) e.x = 437 + 300; return 1; }, a); // keep him on the roof, running
    const b = await put(g, { kit: 'throw', dx: -330, move: true });
    await g.until((b) => { const e = window.__engine.game.scenes.play.state.fighters.find((f) => f.id === b); return e.thrown && window.__engine.game.scenes.play.state.shots.length > 0; }, 900, b);
    await P(g, () => { S.focus = 1; return 1; });
    await space(g); await P(g, () => { if (S.pk) S.pk.limit = 60; return 1; });
    const s1 = await P(g, () => ({ ph: S.pk && S.pk.ph, total: S.pk && S.pk.total }));
    const ea = await man(g, a);
    t.ok('bullet time: the man who has thrown and is leaving is not in it', s1.ph && (!ea || (!ea.peak && ea.left)), JSON.stringify({ s1, ea }));
    await g.until(() => window.__engine.game.scenes.play.state.shots.length === 0, 900);
    await seen(g, b, 'left', 60);
    const eb = await man(g, b), s2 = await P(g, () => ({ ph: S.pk && S.pk.ph, total: S.pk && S.pk.total, marks: S.pk ? S.pk.marks.length : 0 }));
    t.ok('bullet time: a thrower whose kunai lands in it leaves it (no longer offered as a mark)', eb.left && !eb.peak && (s2.ph == null || s2.total === 0), JSON.stringify({ eb, s2 }));
    const body = await shape(g, b, 'body');
    if (body && s2.ph === 'draw') { await cut(g, mid(body), Math.PI / 2, 90); await g.frames(2); }
    const s3 = await P(g, () => ({ marks: S.pk ? S.pk.marks.length : 0 }));
    t.eq('bullet time: a line across the leaving man marks nothing', s3.marks, 0);
    await g.close();
  }
  // 4: Space starts bullet time exactly as a tap does; nothing when it cannot
  {
    const after = async (g) => P(g, () => ({ ph: S.pk && S.pk.ph, total: S.pk && S.pk.total, ts: +S.ts.toFixed(4), peak: S.fighters.map((e) => !!e.peak), focus: S.focus }));
    const set = async (w, h) => { const g = await night(t, 3, w, h); await put(g, { kit: 'slash', dx: 160, tell: 0.1 }); await put(g, { kit: 'throw', dx: -220 }); await P(g, () => { S.focus = 1; S.readyAt = -9; return 1; }); await g.frames(2); return g; };
    for (const [w, h] of [[844, 390], [667, 375]]) {
      const g1 = await set(w, h), g2 = await set(w, h);
      await tapShu(g1); await g1.frames(1); // v0.37: the shuriken is the button
      await g2.frames(2); await g2.page.keyboard.down(' '); await g2.frames(2);
      const a = await after(g1), b = await after(g2);
      t.ok(`${w}x${h}: Space with the shuriken full starts bullet time as a tap on the shuriken does`, a.ph && JSON.stringify(a) === JSON.stringify(b), JSON.stringify({ tap: a, space: b }));
      // held: the repeat does not start it again once it is over
      await P(g2, () => { S.pk.limit = 0.05; return 1; });
      await g2.until(() => !window.__engine.game.scenes.play.state.pk, 400);
      await P(g2, () => { S.focus = 1; return 1; });
      await g2.page.keyboard.down(' '); await g2.frames(2);
      t.eq(`${w}x${h}: the key held down (its repeat) does not start it again`, (await after(g2)).ph, null);
      await g2.page.keyboard.up(' '); await g2.frames(1); await g2.page.keyboard.down(' '); await g2.frames(1); await g2.page.keyboard.up(' '); await g2.frames(1);
      t.ok(`${w}x${h}: released and pressed again, it does`, !!(await after(g2)).ph);
      await g1.close(); await g2.close();
    }
    const g = await set(844, 390);
    await P(g, () => { S.focus = 0.9; return 1; }); await space(g);
    t.eq('Space with the shuriken not full: nothing', (await after(g)).ph, null);
    await P(g, () => { S.focus = 1; S.pause = { at: 0 }; return 1; }); await space(g);
    t.eq('Space while paused: nothing', (await after(g)).ph, null);
    await P(g, () => { S.pause = null; S.lives = 1; S.inv = 0; return 1; });
    await P(g, () => { S.over = true; return 1; }); await space(g);
    t.eq('Space at dawn (the night over): nothing', (await after(g)).ph, null);
    await g.close();
    const gl = await duel(t, {}); // a fresh save: the lesson, before its bullet-time step
    await P(gl, () => { E.setScene('play', { lesson: true }); return 1; }); await gl.frames(30);
    await P(gl, () => { S.focus = 1; return 1; }); await space(gl);
    t.ok('Space in the lesson before its bullet-time step: nothing', !(await P(gl, () => !!S.pk)), '');
    await gl.close();
  }
  // 5: what is lit is what ends it: blades and clubs of men in it carry the line (v0.32: plates no longer) on nights 2, 3 (dark) and 4; a kunai in the fist, a
  // halberd's pole, a cracked plate and a man going home carry none; a line across a lit blade clangs, across a pole or kunai it does not
  for (const [w, h] of [[844, 390], [667, 375]]) for (const id of [3, 4]) {
    const g = await night(t, id, w, h);
    await P(g, () => { S.inv = 1e9; return 1; });
    if (id === 3) await P(g, () => { S.clock = 15; return 1; }); // the lanterns out: the dark
    const kits = id === 3 ? [['slash', 150], ['throw', -210]] : [['armor', 150], ['spear', -190], ['heavy', 260], ['brute', -110]];
    const ids = []; for (const [kit, dx] of kits) ids.push(await put(g, { kit, dx, tell: 0.05 }));
    await g.frames(id === 3 ? 30 : 2);
    await P(g, () => { S.focus = 1; return 1; }); await space(g);
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 120);
    await g.frames(1);
    const r = await P(g, () => {
      const c = E.ctx.canvas, d = c.width / E.w, px = E.ctx.getImageData(0, 0, c.width, c.height).data;
      const lit = (x, y) => { const sx = Math.round((x * P.view.s + P.view.ox) * d), sy = Math.round((y * P.view.s + P.view.oy) * d); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = ((sy + j) * c.width + sx + i) * 4; if (px[k] < 150 && px[k + 1] > 170 && px[k + 2] > 190) return true; } return false; };
      const out = [];
      for (const e of S.fighters) for (const cp of geo.weaponCaps(e)) { const m = cp.id ? (() => { const t_ = Math.atan2(cp.s[3] - cp.s[1], cp.s[2] - cp.s[0]) - Math.PI / 2; return [cp.s[2] + cp.r * Math.cos(t_), cp.s[3] + cp.r * Math.sin(t_)]; })() : [(cp.s[0] + cp.s[2]) / 2, (cp.s[1] + cp.s[3]) / 2]; out.push({ kit: e.kit, plate: cp.id || null, on: lit(m[0], m[1]) }); }
      const unl = [];
      for (const e of S.fighters) { if (e.kit === 'throw') { const k = geo.nKunai(e); if (k) unl.push({ what: 'kunai', on: lit((k.s[0] + k.s[2]) / 2, (k.s[1] + k.s[3]) / 2) }); } if (e.kit === 'spear') { const p = geo.poleWorld(e); if (p) unl.push({ what: 'pole', on: lit(p[0] * 0.4 + p[2] * 0.6, p[1] * 0.4 + p[3] * 0.6) }); } }
      return { out, unl, ph: S.pk && S.pk.ph };
    });
    t.ok(`night ${id}, ${w}x${h}: in bullet time every blade${id === 4 ? ' and club' : ''} of a man in it is lit, and no plate is among them (${r.out.length} edges)`, r.ph === 'draw' && r.out.length >= (id === 4 ? 12 : 1) && r.out.every((o) => o.on && !o.plate), JSON.stringify(r.out.filter((o) => !o.on)));
    t.ok(`night ${id}, ${w}x${h}: ${id === 4 ? 'the halberd\'s pole' : 'the kunai in his fist'} is not lit`, r.unl.length > 0 && r.unl.every((o) => !o.on), JSON.stringify(r.unl));
    if (id === 4) { // the pole is a hand: a line across it marks a disarm and bullet time goes on; then a line across the katana clangs and ends it
      const sp = ids[1], po = await shape(g, sp, 'pole');
      await cut(g, [po[0] * 0.5 + po[2] * 0.5, po[1] * 0.5 + po[3] * 0.5], Math.PI / 2, 40, 3); await g.frames(2);
      const s1 = await P(g, () => ({ ph: S.pk && S.pk.ph, clangs: S.pk ? S.pk.clangs.length : -1, k: S.pk && S.pk.marks.map((m) => m.k) }));
      t.ok(`night 4, ${w}x${h}: a line across the unlit pole does not end it`, s1.ph === 'draw' && s1.clangs === 0, JSON.stringify(s1));
      // re-aimed by the v0.32.1 builder: the armoured samurai's first cap now begins at his sword's guard, which is part of his hand (prd-v0.32.1 item 2),
      // so a line across it met the guard first and marked a disarm; the middle cap of his blade is steel alone
      const sw = await P(g, () => { const cs = geo.weaponCaps(S.fighters.find((f) => f.id === arg)).filter((c) => !c.id); return cs[Math.floor(cs.length / 2)].s; }, ids[0]);
      await cut(g, [(sw[0] + sw[2]) / 2, (sw[1] + sw[3]) / 2], Math.atan2(sw[3] - sw[1], sw[2] - sw[0]) + Math.PI / 2, 40, 3); await g.frames(1);
      const s2 = await P(g, () => ({ ph: S.pk && S.pk.ph, clangs: S.pk ? S.pk.clangs.length : -1 }));
      t.ok(`night 4, ${w}x${h}: a line across a lit blade clangs and ends it`, s2.ph !== 'draw', JSON.stringify(s2));
      await P(g, () => { const e = S.fighters.find((f) => f.id === arg); e.cracked = true; return 1; }, ids[0]);
      const cr = await P(g, () => geo.weaponCaps(S.fighters.find((f) => f.id === arg)).filter((c) => c.id).length, ids[0]);
      t.eq(`night 4, ${w}x${h}: a cracked man's plates are not among what ends it (so carry no line)`, cr, 0);
    }
    await g.close();
  }
  // v0.25.1 (prd-v0.25.1 3): bullet time with nobody left in it ends at once, the shuriken as it was; a kunai still in the air keeps it open
  {
    const g = await night(t, 2);
    await P(g, () => { S.inv = 1e9; return 1; });
    const a = await walker(g, -340);
    await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 900);
    await P(g, () => { S.focus = 1; return 1; }); await space(g);
    await P(g, () => { S.pk.limit = 60; return 1; });
    await g.frames(60);
    const s1 = await P(g, () => ({ ph: S.pk && S.pk.ph, total: S.pk && S.pk.total, shots: S.shots.length }));
    t.ok('bullet time with a thrower whose kunai is in the air stays open (it can be cut)', s1.ph === 'draw' && s1.total === 1 && s1.shots === 1, JSON.stringify(s1));
    const k = (await P(g, () => geo.shots()))[0];
    await cut(g, [k.x, k.y], Math.PI / 2, 60, 3); await g.frames(2);
    await g.frames(30);
    const s2 = await P(g, () => ({ pk: !!S.pk, shots: S.shots.length, home: S.disarms, focus: S.focus }));
    t.ok('the kunai cut from the air in bullet time: PARRY as before, he goes home, and with nobody left it ends with the shuriken full', s2.shots === 0 && s2.home === 1 && !s2.pk && s2.focus === 1, JSON.stringify(s2));
    await g.close();
  }
  {
    const g = await night(t, 2);
    await P(g, () => { S.inv = 1e9; return 1; });
    const a = await walker(g, -340);
    await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 900);
    await P(g, () => { S.focus = 1; return 1; }); await space(g);
    await P(g, () => { S.pk.limit = 60; return 1; });
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 1200);
    const e = await man(g, a), r = await P(g, () => ({ pk: !!S.pk, focus: S.focus, ts: S.ts, score: S.score, home: S.disarms }));
    t.ok('nobody left in it: bullet time ends at once when his kunai lands, the shuriken full as it was, nothing counted', !r.pk && r.focus === 1 && r.ts === 1 && r.score === 0 && r.home === 0 && e.left, JSON.stringify({ r, e }));
    await g.close();
  }
  // v0.25.1 (5): Space in bullet time does what a tap does there: nothing with nothing marked, sheathes once something is marked
  {
    const mk = async () => { const g = await night(t, 3); const m = await put(g, { kit: 'slash', dx: 160, tell: 0.1 }); await put(g, { kit: 'slash', dx: -200, tell: 0.1 }); await P(g, () => { S.inv = 1e9; S.focus = 1; S.readyAt = -9; return 1; }); await g.frames(2); await space(g); await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 120); await P(g, () => { S.pk.limit = 60; return 1; }); return [g, m]; };
    const [g1, m] = await mk();
    await g1.page.keyboard.down(' '); await g1.frames(1); await g1.page.keyboard.up(' '); await g1.frames(2);
    t.eq('Space in bullet time with nothing marked: nothing (as a tap)', await P(g1, () => S.pk && S.pk.ph), 'draw');
    const body = await shape(g1, m, 'body'); await cut(g1, mid(body), Math.PI / 2, 80); await g1.frames(2);
    const mk1 = await P(g1, () => S.pk && S.pk.marks.length);
    await g1.page.keyboard.down(' '); await g1.frames(1); await g1.page.keyboard.up(' '); await g1.frames(2);
    const sp = await P(g1, () => S.pk && S.pk.ph);
    t.ok('Space after one mark sheathes now (the replay begins)', mk1 === 1 && sp !== 'draw', JSON.stringify({ mk1, sp }));
    await g1.close();
  }
  // v0.25.1 (4): an armoured man whose chest plate still stops a line shows no red chest mark in bullet time; cracked, he does
  {
    const redAt = async (cracked) => {
      const g = await night(t, 3); await P(g, () => { S.inv = 1e9; return 1; });
      const id = await put(g, { kit: 'armor', dx: 160, tell: 0.1 }); await g.frames(2);
      if (cracked) await P(g, () => { S.fighters.find((f) => f.id === arg).cracked = true; return 1; }, id);
      await P(g, () => { S.focus = 1; S.readyAt = -9; return 1; }); await space(g);
      await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 120); await g.frames(2);
      const n = await P(g, () => {
        const e = S.fighters.find((f) => f.id === arg), B = geo.marks(e).chest, c = E.ctx.canvas, d = c.width / E.w, px = E.ctx.getImageData(0, 0, c.width, c.height).data;
        const cxs = (B[0] * P.view.s + P.view.ox) * d, cys = (B[1] * P.view.s + P.view.oy) * d, R = 14 * P.view.s * d; let k = 0;
        for (let y = Math.round(cys - R); y <= cys + R; y++) for (let x = Math.round(cxs - R); x <= cxs + R; x++) { const i = (y * c.width + x) * 4; if (px[i] > 200 && px[i + 1] < 110 && px[i + 2] < 110) k++; }
        return k;
      }, id);
      await g.close(); return n;
    };
    const whole = await redAt(false), cracked = await redAt(true);
    t.ok(`a whole chest plate shows no red chest mark (${whole} red px), a cracked one does (${cracked})`, whole === 0 && cracked > 10, JSON.stringify({ whole, cracked }));
  }
  // v0.25.1 (1): what is lit is what ends it, short version (the long one: _verify-v47-lit.mjs). One man of each armed kind, plates whole and cracked,
  // night 4, 844x390, held in his guard: a stroke through a lit pixel ends it; a stroke across him clear of every lit pixel does not
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390 }); await noLesson(g);
    await g.ev(() => {
      const E = window.__engine, P = E.game.scenes.play; E.save.set('nights', { 1: { seals: { fire: 'fire', void: 'void' } } }); E.save.set('linesSeen', [1, 2, 3, 4]); E.save.set('crestSeen', true);
      P.geo.pickNight(4); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = [];
      window.__pin = null; const raf = window.requestAnimationFrame;
      const f = () => { const S = P.state, p = window.__pin; if (S && p) { const e = S.fighters.find((q) => q.id === p.id); if (e && !e.dead && !e.disarmed) Object.assign(e, p.v); } raf(f); };
      raf(f);
    });
    await g.frames(2);
    const place = (kit, dx, cracked) => g.ev(([kit, dx, cracked]) => {
      const E = window.__engine, P = E.game.scenes.play, S = P.state;
      S.fighters = []; S.rn.exp = 0; S.rn.stag = 0; S.inv = 1e9; S.lives = 9; S.hs = 0; S.pk = null; S.ts = 1; S.shots = []; S.over = false; S.down = false;
      const e = P.geo.spawn({ kit, s: dx < 0 ? -1 : 1 }); e.speed = 0; e.gt = 1e9; e.x = 437 + dx;
      const v = { state: 'recover', st: 0, rec: 99, vx: 0, vy: 0, x: e.x, y: e.y }; Object.assign(e, v); if (cracked) e.cracked = true; window.__pin = { id: e.id, v };
    }, [kit, dx, cracked]);
    const cyan = () => g.ev(() => {
      const E = window.__engine, P = E.game.scenes.play, e = P.state.fighters[0], c = E.ctx.canvas, d = c.width / E.w, px = E.ctx.getImageData(0, 0, c.width, c.height).data;
      const sx = e.x * P.view.s + P.view.ox, sy = e.y * P.view.s + P.view.oy, R = 190 * P.view.s, out = [];
      for (let y = Math.max(0, Math.round(sy - R)); y < Math.min(E.h, Math.round(sy + 20)); y++) for (let x = Math.max(0, Math.round(sx - R)); x < Math.min(E.w, Math.round(sx + R)); x++) { const k = (Math.round(y * d) * c.width + Math.round(x * d)) * 4; if (px[k] < 150 && px[k + 1] > 170 && px[k + 2] > 190) out.push([x, y]); }
      const b = P.geo.bodySeg(e), s = P.view.s, toS = (p) => [p[0] * s + P.view.ox, p[1] * s + P.view.oy];
      return { lit: out, body: b ? [...toS([b[0], b[1]]), ...toS([b[2], b[3]])] : null, s };
    });
    const live = () => g.ev(() => { const p = window.__engine.game.scenes.play.state.pk; return !!p && p.ph === 'draw' && p.clangs.length === 0; });
    const start = async () => { await g.ev(() => { window.__engine.game.scenes.play.state.focus = 1; }); await g.page.keyboard.down(' '); await g.frames(1); await g.page.keyboard.up(' '); await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60); await g.frames(1); };
    const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dy * u); };
    const bad = [], seen = { lit: 0, unlit: 0 };
    for (const [kit, cracked] of [['slash', false], ['armor', false], ['armor', true], ['heavy', false], ['heavy', true], ['brute', false], ['spear', false]]) for (const dx of [150, -170]) {
      const tag = `${kit}${cracked ? ' cracked' : ''} ${dx > 0 ? 'right' : 'left'}`;
      await place(kit, dx, cracked); await g.frames(2); await start();
      const L = await cyan(); if (L.lit.length < 6) { bad.push(`${tag}: ${L.lit.length} lit px`); continue; }
      const srt = L.lit.slice().sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      for (const u of [0.1, 0.5, 0.9]) {
        const p = srt[Math.round(u * (srt.length - 1))]; await place(kit, dx, cracked); await g.frames(2); await start();
        await g.stroke(p[0] - 9, p[1] - 9, [[0, 0, 0], [2, 18, 18]]); await g.frames(1); seen.lit++;
        if (await live() && !(await g.ev(() => window.__engine.game.scenes.play.state.pk.marks.some((m) => m.k === 'dis')))) bad.push(`${tag}: a stroke through lit ${p} left it running`); // v0.32: unless it marked his hand first
      }
      const [bx1, by1, bx2, by2] = L.body || [0, 0, 0, 0], cands = [];
      for (let u = 0.1; u <= 0.95; u += 0.2) { const m = [bx1 + (bx2 - bx1) * u, by1 + (by2 - by1) * u]; cands.push([[m[0] - 30 * L.s, m[1]], [m[0] + 30 * L.s, m[1]]]); }
      for (const [a, b] of cands) {
        if (L.lit.reduce((q, p) => Math.min(q, segD(p, a, b)), 1e9) < 4) continue;
        await place(kit, dx, cracked); await g.frames(2); await start();
        await g.stroke(a[0], a[1], [[0, 0, 0], [3, b[0] - a[0], b[1] - a[1]]]); await g.frames(1); seen.unlit++;
        if (!(await live())) bad.push(`${tag}: a stroke clear of every lit pixel ended it (${a.map(Math.round)} to ${b.map(Math.round)})`);
      }
    }
    t.ok(`lit is what ends it: ${seen.lit} strokes through lit pixels end it, ${seen.unlit} clear of them across the body do not`, !bad.length && seen.lit >= 30 && seen.unlit >= 10, bad.slice(0, 6).join(' | '));
  }
}
