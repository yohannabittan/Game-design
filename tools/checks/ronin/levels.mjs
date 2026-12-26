// v0.27 (prd-v0.27.md), the levels are the powers. Each side's thresholds, literal; on a fresh save every level of both sides is reached on
// night 2 by real strokes, nothing refused. BLOOD: all hearts back at once, once a night; LIGHT: a circle on every armed hand, the circle is the
// hand, kept to the night's end; FIRE: a hand or a pole fells the man, a parry moves nothing, the number never rises again; VOID: a body, a
// head, a graze or a mark sends the man home, nothing bleeds, nothing is butchered, the number never falls; bullet time reads its marks the
// same way; the secrets at the dawn after FIRE and VOID.
// Set up directly (and said here): the save (lessonDone, and seals for the old-save case), the night picked, the waves off, his invulnerability,
// the night's number set just short of a threshold (the crossing itself is always a real stroke), his hearts, the men placed and held, the
// shuriken filled, the clock run down for the dawn. Every act on a man is a real stroke through the input path.
import { duel, put, into, cut, tapShu } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const night = async (g, id = 2, nights = {}) => { // a fresh night with no waves
  await P(g, () => { E.save.set('lessonDone', true); E.save.set('nights', arg.nights); geo.pickNight(arg.id); E.setScene('play'); return 1; }, { id, nights }); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
};
const st = (g) => P(g, () => ({ bal: S.bal, level: geo.balance().level, name: geo.balance().name, lives: S.lives, kills: S.kills, home: S.disarms, halves: S.halves.length, p: geo.power(), calls: geo.calls().map((c) => c.kind) }));
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { dead: !!e.dead, home: !!e.disarmed && !e.left, left: !!e.left, state: e.state } : 'gone'; }, id);
const marks = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg), m = geo.marks(e); return { head: m.head, chest: m.chest, hand: m.hand }; }, id);
const flick = (g, p, dir, len = 70) => into(g, [p[0] - dir[0] * len, p[1] - dir[1] * len], p, len, 3);
const setBal = (g, b) => P(g, () => { S.bal = arg; return 1; }, b);
async function cutOne(g, dx = 150) { const id = await put(g, { kit: 'throw', dx, tell: 0.05 }), m = await marks(g, id); await flick(g, m.chest, [1, 0.15]); await g.frames(4); return id; } // a real stroke across a ninja's chest
async function handOne(g, dx = -110, kit = 'slash') { // a real stroke through a swordsman's weapon hand
  const id = await put(g, { kit, dx }), h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id);
  await cut(g, h, Math.PI / 2 + (dx < 0 ? 0.5 : -0.5), 70); await g.frames(4); return id;
}

export default async function (t) {
  // 1: the thresholds, each side its own (the PRD's table), and where each level begins
  {
    const g = await duel(t, {});
    t.eq('each night\'s thresholds, per side', await P(g, () => geo.NIGHTS.map((n) => n.lv)), [
      { fire: null, void: [15, 40, 80] }, { fire: [15, 35, 65], void: [20, 45, 85] }, { fire: [15, 35, 70], void: [20, 50, 90] }, { fire: [20, 45, 80], void: [30, 65, 105] }, { fire: [25, 55, 95], void: [25, 55, 90] }, { fire: [25, 55, 100], void: [25, 55, 90] }, { fire: [25, 55, 100], void: [25, 55, 90] }]); // v0.31: the fifth night's; v0.36: the sixth's; v0.42: the seventh's, night 6's
    const lv = await P(g, () => [1, 2, 3, 4].map((id) => [14, 15, 39, 40, 79, 80, -14, -15, -35, -65, -80, -200].map((b) => geo.levelOf(b, id))));
    t.eq('levels at the edges: night 1 has no red side; each side counts its own', lv, [
      [0, 1, 1, 2, 2, 3, 0, 0, 0, 0, 0, 0], [0, 0, 1, 1, 2, 2, 0, -1, -2, -3, -3, -3], [0, 0, 1, 1, 2, 2, 0, -1, -2, -2, -3, -3], [0, 0, 1, 1, 2, 2, 0, 0, -1, -2, -3, -3]]);
    await g.close();
  }
  // 2: a fresh save, night 2: each of the six levels reached by a real stroke, its name brushed at its own threshold; nothing refused
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h }); await night(g, 2);
    const seen = [];
    for (const [b, want] of [[18, 'wind'], [43, 'light'], [83, 'void']]) { await setBal(g, b); await g.frames(2); await handOne(g); await g.frames(3); const s = await st(g); seen.push([s.bal, s.level, s.name]); }
    t.eq(`${w}x${h}: white, by real disarms: WIND at 20, LIGHT at 45, VOID at 85, each named`, seen, [[20, 1, 'wind'], [45, 2, 'light'], [85, 3, 'void']]);
    await night(g, 2); seen.length = 0;
    for (const b of [-14, -34, -64]) { await setBal(g, b); await g.frames(2); await cutOne(g); await g.frames(3); const s = await st(g); seen.push([s.bal, s.level, s.name]); }
    t.eq(`${w}x${h}: red, by real cuts: SWORD at -15, BLOOD at -35, FIRE at -65, each named`, seen, [[-15, -1, 'sword'], [-35, -2, 'blood'], [-65, -3, 'fire']]);
    t.eq(`${w}x${h}: no console errors (the six levels)`, g.errors(), []);
    await g.close();
  }
  // 3: BLOOD
  {
    const g = await duel(t, {}); await night(g, 2);
    await P(g, () => { S.lives = 1; return 1; }); await setBal(g, -34); await g.frames(2);
    t.ok('below BLOOD with one heart: nothing yet', (await st(g)).p.on.blood === false);
    await cutOne(g); const a = await st(g);
    t.ok('the real cut that reaches BLOOD gives back both lost hearts at once, two sparks in the air', a.level === -2 && a.lives === 3 && a.p.given === 2 && a.p.fly === 2, JSON.stringify(a));
    await g.until(() => window.__engine.game.scenes.play.geo.power().fly === 0, 150);
    t.eq('the sparks land; three hearts, nothing in the air', await P(g, () => [S.lives, geo.power().fly]), [3, 0]);
    await P(g, () => { S.lives = 1; return 1; }); await setBal(g, -20); await g.frames(10); await setBal(g, -34); await g.frames(2); await cutOne(g);
    t.eq('out of BLOOD and in again by a real cut: nothing more', await P(g, () => [geo.balance().level, S.lives, geo.power().given]), [-2, 1, 2]);
    await night(g, 2); await P(g, () => { S.lives = 1; return 1; }); await setBal(g, -34); await g.frames(2); await cutOne(g);
    t.eq('the next night it comes again', await P(g, () => [S.lives, geo.power().given]), [3, 2]);
    await night(g, 2); await setBal(g, -34); await g.frames(2); await cutOne(g); await g.frames(6);
    t.eq('with every heart: BLOOD reached, nothing added, nothing in the air', await P(g, () => [geo.power().on.blood, S.lives, geo.power().given, geo.power().fly]), [true, 3, 0, 0]);
    t.eq('no console errors (blood)', g.errors(), []);
    await g.close();
  }
  // 4: LIGHT
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    const ring = async (id) => P(g, () => { // a short stroke that ends inside the circle's outer part, clear of his steel and his body (a graze on the way waits for the hand, as always), and of today's hand
      const e = S.fighters.find((f) => f.id === arg), hd = geo.handW(e), sd = geo.marks(e).sd, edges = geo.steelEdges(e), seg = (p, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / l)) : 0; return Math.hypot(p[0] - s[0] - u * dx, p[1] - s[1] - u * dy); };
      for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24, u = [Math.cos(a), Math.sin(a)], A = [hd[0] + u[0] * 80, hd[1] + u[1] * 80], B = [hd[0] + u[0] * 21, hd[1] + u[1] * 21]; let ok = true;
        for (let i = 0; i <= 30 && ok; i++) { const q = [A[0] + (B[0] - A[0]) * i / 30, A[1] + (B[1] - A[1]) * i / 30]; if (sd(q) < 2 || edges.some((x) => seg(q, x.s) < (x.r || 6) + 3)) ok = false; }
        if (ok) return { A, B, d: Math.hypot(B[0] - hd[0], B[1] - hd[1]) }; }
      return null; }, id);
    const stab = async (r) => { const v = await P(g, () => [geo.toScreen(arg.A[0], arg.A[1]), geo.toScreen(arg.B[0], arg.B[1])], r); await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [4, v[1].x - v[0].x, v[1].y - v[0].y]]); await g.frames(4); };
    // control: before LIGHT the same stroke misses
    await night(g, 2); let x = await put(g, { kit: 'slash', dx: 130 }); let r = await ring(x);
    t.ok(`${w}x${h}: a stroke into the ring between today's hand and the circle found (ends ${r && r.d.toFixed(1)} from the hand)`, !!r && r.d > 16 && r.d < 24, JSON.stringify(r));
    const c0 = await st(g); await stab(r); const c1 = await st(g);
    t.ok(`${w}x${h}: before LIGHT: no circles, and that stroke sends nobody home (it grazes him: a cut)`, c0.p.circles.length === 0 && c1.home === c0.home && c1.kills === c0.kills + 1, JSON.stringify({ c0, c1 }));
    await night(g, 2);
    const a = await put(g, { kit: 'slash', dx: 130 }), b = await put(g, { kit: 'throw', dx: 200, tell: 0.05 });
    await setBal(g, 43); await g.frames(2); await handOne(g, -110);
    const s = await st(g);
    t.ok(`${w}x${h}: the real disarm that reaches LIGHT puts a circle on every armed man's hand (${s.p.circles.length}), half again today's hand`, s.level === 2 && s.p.circles.length === 2 && s.p.circles.every((c) => c.r === 24), JSON.stringify(s.p.circles));
    const late = await put(g, { kit: 'slash', dx: -150 }); await g.frames(2);
    t.ok(`${w}x${h}: a man who arrives after carries one too`, (await st(g)).p.circles.some((c) => c.id === late));
    r = await ring(a); await stab(r);
    t.ok(`${w}x${h}: a stroke through the circle's outer part (outside today's hand) sends him home, +2`, (await man(g, a)).home && (await st(g)).bal === 47, JSON.stringify(await st(g)));
    await setBal(g, 30); await g.frames(30);
    t.ok(`${w}x${h}: the number back under LIGHT: the circles stay`, (await st(g)).p.circles.length === 2 && (await st(g)).level === 1);
    t.ok(`${w}x${h}: a man going home carries none`, !(await st(g)).p.circles.some((c) => c.id === a));
    await P(g, () => { const e = S.fighters.find((f) => f.id === arg); e.held = false; e.st = e.wt - 0.02; return 1; }, b); // the thrower finishes his wind-up and throws
    await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 60); await g.frames(2);
    t.ok(`${w}x${h}: a thrower who has thrown carries none`, !(await st(g)).p.circles.some((c) => c.id === b), JSON.stringify(await st(g)));
    await P(g, () => { const e = S.fighters.find((f) => f.id === arg); e.state = 'leap'; e.vy = -100; e.y -= 40; return 1; }, late); await g.frames(1);
    t.ok(`${w}x${h}: a man in the air carries none`, !(await st(g)).p.circles.some((c) => c.id === late));
    await night(g, 2); await put(g, { kit: 'slash', dx: 130 }); await g.frames(2);
    t.eq(`${w}x${h}: the next night starts without them`, [(await st(g)).p.circles.length, (await st(g)).p.on.light], [0, false]);
    t.eq(`${w}x${h}: no console errors (light)`, g.errors(), []);
    await g.close();
  }
  // 5: FIRE
  {
    const g = await duel(t, {}); await night(g, 2);
    const B = await put(g, { kit: 'slash', dx: -110 });
    await setBal(g, -64); await g.frames(2); await cutOne(g, 150);
    const s0 = await st(g);
    t.ok('the real cut that reaches FIRE: FIRE named, the power on', s0.level === -3 && s0.name === 'fire' && s0.p.on.fire, JSON.stringify(s0));
    const h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), B); await cut(g, h, Math.PI / 2 + 0.5, 70); await g.frames(4);
    const s1 = await st(g);
    t.ok('at FIRE a stroke through a hand fells the man: a CUT, -1, counted fallen, his body in pieces', (await man(g, B)) === 'gone' || (await man(g, B)).dead, JSON.stringify(await man(g, B)));
    t.ok('...the number -1, a cut\'s call-out, one more fallen, nobody sent home', s1.bal === -66 && s1.kills === s0.kills + 1 && s1.home === s0.home && s1.calls.includes('cut') && s1.halves > 0, JSON.stringify(s1));
    const C = await put(g, { kit: 'spear', dx: 150 }); await g.frames(2);
    const po = await P(g, () => geo.poleWorld(S.fighters.find((e) => e.id === arg)), C);
    await cut(g, [(po[0] + po[2]) / 2, (po[1] + po[3]) / 2], Math.atan2(po[3] - po[1], po[2] - po[0]) + Math.PI / 2, 40); await g.frames(4);
    const s2 = await st(g);
    t.ok('at FIRE a stroke through a halberd\'s pole fells him too (-1)', ((await man(g, C)) === 'gone' || (await man(g, C)).dead) && s2.bal === -67 && s2.home === s0.home, JSON.stringify({ s2, c: await man(g, C) }));
    const D = await put(g, { kit: 'slash', dx: -100, tell: 0.9 }); await g.frames(1);
    const sw = await P(g, () => geo.swordWorld(S.fighters.find((e) => e.id === arg)), D);
    await cut(g, [(sw[0] + sw[2]) / 2, (sw[1] + sw[3]) / 2], Math.atan2(sw[3] - sw[1], sw[2] - sw[0]) + Math.PI / 2, 30); await g.frames(3);
    const s3 = await st(g);
    t.ok('a parry still parries (he is knocked back) and moves the number by nothing', s3.calls.includes('parry') && s3.bal === -67 && (await man(g, D)).state === 'knock', JSON.stringify({ s3, d: await man(g, D) }));
    // a played half-minute after the crossing, men kept coming (placed, two at a time), an automatic player at hands and bodies: the number never rises; FIRE stays named
    const top = await P(g, () => S.bal); let hi = top, names = new Set(), acts = 0;
    for (let i = 0; i < 180; i++) {
      await g.frames(10);
      const q = await P(g, () => { if (S.fighters.filter((e) => !e.dead && !e.disarmed).length < 2) { const b = geo.spawn({ kit: S.idc % 2 ? 'slash' : 'throw', s: S.idc % 3 ? 1 : -1 }); b.x = 437 + b.s * (120 + (S.idc % 4) * 30); } let b = null; for (const e of S.fighters) if (!e.dead && !e.disarmed && !geo.hid(e) && e.y > 240 && (!b || Math.abs(e.x - 437) < Math.abs(b.x - 437))) b = e; const out = { bal: S.bal, lv: S.lvShown }; if (!b) return out; const h = arg % 2 && geo.handW(b), p = h ? [h[0], h[1]] : [b.x, b.y - 50]; return Object.assign(out, { a: geo.toScreen(p[0] - 40, p[1] - (h ? 30 : 10)), b: geo.toScreen(p[0] + 40, p[1] + (h ? 30 : 10)) }); }, i);
      hi = Math.max(hi, q.bal); names.add(q.lv);
      if (q.a) { await g.stroke(q.a.x, q.a.y, [[0, 0, 0], [3, q.b.x - q.a.x, q.b.y - q.a.y]]); acts++; }
    }
    const s4 = await st(g);
    t.ok(`a played half-minute at FIRE (${acts} strokes, ${s4.kills - s3.kills} more fell, ${s4.home - s3.home} went home): the number never rose, the level never left FIRE`, hi === top && s4.home === s3.home && [...names].every((v) => v === -3) && s4.kills > s3.kills, JSON.stringify({ hi, top, names: [...names], s4 }));
    await P(g, () => { S.fighters = []; S.shots = []; S.clock = 0.01; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > S.dawn.readyAt; }, 1500);
    t.eq('the dawn after FIRE: UNTOUCHED earned, BLOODLESS not', await P(g, () => geo.dawnMarks().marks), ['untouched']);
    t.eq('no console errors (fire)', g.errors(), []);
    await g.close();
  }
  // 6: VOID
  {
    const g = await duel(t, {}); await night(g, 2);
    await setBal(g, 83); await g.frames(2); await handOne(g, -110); await g.frames(20);
    const A = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }), Hd = await put(g, { kit: 'throw', dx: -160, tell: 0.05 }), Gz = await put(g, { kit: 'throw', dx: 260, tell: 0.05 }); await g.frames(2);
    const s0 = await st(g);
    t.ok('the real disarm that reaches VOID: VOID named, the power on', s0.level === 3 && s0.name === 'void' && s0.p.on.void, JSON.stringify(s0));
    const ma = await marks(g, A); await flick(g, ma.chest, [0.15, 1], 50); await g.frames(4);
    const s1 = await st(g);
    t.ok('at VOID a stroke through a body sends him home: DISARMED, +2, counted home, nobody fell, no pieces, no blood', (await man(g, A)).home && s1.bal === s0.bal + 2 && s1.home === s0.home + 1 && s1.kills === s0.kills && s1.halves === 0 && s1.calls.includes('disarm'), JSON.stringify(s1));
    const mh = await marks(g, Hd); await flick(g, mh.head, [-1, 0.1]); await g.frames(4);
    t.ok('a stroke through a head: home too, +2', (await man(g, Hd)).home && (await st(g)).bal === s0.bal + 4 && (await st(g)).kills === s0.kills, JSON.stringify(await st(g)));
    const sd = await P(g, () => { const e = S.fighters.find((f) => f.id === arg), sd = geo.marks(e).sd, m = geo.marks(e).chest; for (const dy of [0, -15, 15, -30, 30]) for (const sg of [1, -1]) for (let d = 0; d < 80; d++) { const q = [m[0] + sg * d, m[1] + dy]; let ok = sd(q) > 3 && sd(q) < 11; for (let k = -15; k <= 15 && ok; k++) if (sd([q[0], q[1] + k]) < 1) ok = false; if (ok) return q; } return null; }, Gz); // a short upright stroke at his back, never inside him
    await into(g, [sd[0], sd[1] - 15], [sd[0], sd[1] + 15], 0, 3); await g.frames(8);
    t.ok('a graze (a stroke passing just outside him): home too, +2', (await man(g, Gz)).home && (await st(g)).bal === s0.bal + 6 && (await st(g)).kills === s0.kills, JSON.stringify({ sd, m: await man(g, Gz), s: await st(g) }));
    t.eq('nothing bled: no drops of blood, no stains', await P(g, () => [S.parts.filter((p) => p.k === 'drop').length, S.decals.length]), [0, 0]);
    // a body felled just before the crossing: a scribble across it afterwards butchers nobody
    await night(g, 2);
    const K = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }), Ds = await put(g, { kit: 'slash', dx: -110 });
    await setBal(g, 84); const mk = await marks(g, K); await flick(g, mk.chest, [1, 0.15]);
    const h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), Ds); await cut(g, h, Math.PI / 2 + 0.5, 70);
    const v0 = await st(g);
    for (const dir of [[0, 1], [1, -0.4], [0, -1]]) await flick(g, [mk.chest[0], mk.chest[1] + 10], dir);
    const v1 = await st(g);
    t.ok('a man cut at 84, VOID reached by the next stroke: a scribble across his falling body butchers nobody, the number does not fall', v0.level === 3 && !v1.calls.includes('butcher') && v1.bal === v0.bal, JSON.stringify({ v0, v1 }));
    // a played quarter-minute: the number never falls
    const lo0 = v1.bal; let lo = lo0;
    for (let i = 0; i < 90; i++) {
      await g.frames(10);
      const q = await P(g, () => { if (S.fighters.filter((e) => !e.dead && !e.disarmed).length < 2) { const b = geo.spawn({ kit: S.idc % 2 ? 'slash' : 'throw', s: S.idc % 3 ? 1 : -1 }); b.x = 437 + b.s * (120 + (S.idc % 4) * 30); } let b = null; for (const e of S.fighters) if (!e.dead && !e.disarmed && !geo.hid(e) && e.y > 240 && (!b || Math.abs(e.x - 437) < Math.abs(b.x - 437))) b = e; if (!b) return { bal: S.bal }; return { bal: S.bal, a: geo.toScreen(b.x - 40, b.y - 60), b: geo.toScreen(b.x + 40, b.y - 40) }; });
      lo = Math.min(lo, q.bal); if (q.a) await g.stroke(q.a.x, q.a.y, [[0, 0, 0], [3, q.b.x - q.a.x, q.b.y - q.a.y]]);
    }
    const v2 = await st(g);
    t.ok(`a played quarter-minute at VOID, strokes through bodies (${v2.home - v1.home} went home): the number never fell, nobody more fell`, lo === lo0 && v2.kills === v1.kills && v2.home > v1.home, JSON.stringify({ lo, lo0, v2 }));
    // BLOODLESS: nobody fell before the crossing
    await night(g, 2); await put(g, { kit: 'throw', dx: 150, tell: 0.05 }); await setBal(g, 83); await handOne(g, -110); const mb = await marks(g, 0 + (await P(g, () => S.fighters.find((e) => e.kit === 'throw').id))); await flick(g, mb.chest, [1, 0.15]); await g.frames(4);
    await P(g, () => { S.fighters = []; S.shots = []; S.clock = 0.01; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > S.dawn.readyAt; }, 1500);
    t.ok('VOID with nobody fallen before it: BLOODLESS earned', (await P(g, () => geo.dawnMarks().marks)).includes('bloodless'), JSON.stringify(await P(g, () => geo.dawnMarks())));
    // night 1: a mark sends him home
    await night(g, 1); const N1 = await put(g, { kit: 'throw', dx: 150, tell: 0.05 });
    await setBal(g, 78); await handOne(g, -110, 'throw'); const m1 = await marks(g, N1); await flick(g, m1.chest, [1, 0.15]); await g.frames(4);
    const n1 = await st(g);
    t.ok('night 1, VOID reached at 80 by a real disarm: the brush\'s stroke across a man sends him home, no mark', n1.level === 3 && (await man(g, N1)).home && !n1.calls.includes('mark') && n1.kills === 0, JSON.stringify(n1));
    t.eq('no console errors (void)', g.errors(), []);
    await g.close();
  }
  // 7: bullet time at FIRE and at VOID: a hand's mark is read as a cut, a body's as sent home
  {
    const g = await duel(t, {});
    const bt = async (fn) => { await P(g, () => { S.focus = 1; return 1; }); await tapShu(g); await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.pk && S.pk.ph === 'draw'; }, 60); await fn(); await g.frames(2); await tapShu(g); await g.until(() => !window.__engine.game.scenes.play.state.pk, 200); await g.frames(4); }; // v0.37: the shuriken is the button
    await night(g, 2); await setBal(g, -64); await cutOne(g, 150);
    const F = await put(g, { kit: 'slash', dx: -110 }); await g.frames(2); const f0 = await st(g);
    await bt(async () => { const h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), F); await cut(g, h, Math.PI / 2 + 0.5, 70); });
    const f1 = await st(g);
    t.ok('bullet time at FIRE: a stroke through his hand marks a cut; at the sheathe he falls, the number down, nobody home', ((await man(g, F)) === 'gone' || (await man(g, F)).dead) && f1.bal < f0.bal && f1.home === f0.home && f1.kills === f0.kills + 1, JSON.stringify({ f0, f1, m: await man(g, F) }));
    await night(g, 2); await setBal(g, 83); await handOne(g, -110);
    const V = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }); await g.frames(2); const v0 = await st(g);
    await bt(async () => { const m = await marks(g, V); await flick(g, m.chest, [1, 0.15]); });
    const v1 = await st(g);
    t.ok('bullet time at VOID: a stroke across his body marks him sent home; at the sheathe he goes home, nobody falls', (await man(g, V)).home && v1.bal > v0.bal && v1.kills === v0.kills && v1.halves === 0, JSON.stringify({ v0, v1, m: await man(g, V) }));
    t.eq('no console errors (bullet time)', g.errors(), []);
    await g.close();
  }
  // 8: an old save: its seals, bests and secrets kept; nothing in a fight reads them (no power on at the start, every level open)
  {
    const o = await t.boot({ lean: true, slug: 'ronin', raw: { __v: 9, data: { lessonDone: true, impact: true, bestBT: 4, nights: { 3: { best: 900, seals: { fire: 'fire', void: 'wind' }, marks: { untouched: true } } } } } });
    await o.ev(() => { window.__engine.game.scenes.play.geo.pickNight(2); window.__engine.setScene('play'); }); await o.frames(2);
    const a = await P(o, () => ({ on: geo.power().on, n: E.save.get('nights')[3], bt: E.save.get('bestBT') }));
    t.ok('an old save: seals, best and marks kept; no power is on when a night starts, whatever the seals', JSON.stringify(a.on) === '{"blood":false,"fire":false,"light":false,"void":false}' && a.n.best === 900 && a.n.seals.fire === 'fire' && a.n.marks.untouched && a.bt === 4, JSON.stringify(a));
    await o.close();
  }
}
