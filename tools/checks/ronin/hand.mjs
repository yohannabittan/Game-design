// The hand (PRD v0.4, build A): a stroke that first touches a fighter's weapon hand disarms him (the weapon flies, he reels and runs off the
// way he came, no blood) on every kind, both sizes, both facings; disarmed, he has no hand, can't be cut or hurt you, and leaves; the ninja's
// kunai holds still through the run; a blow that lands springs him back before a full tell; grown men; what each cut scores, and the chain.
import { duel, S, tapShu } from './_kit.mjs';

const geo = (g, fn, arg) => g.ev(`(() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo, T = window.__engine.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const pin = (g, o) => geo(g, () => { const e = geo.spawn({ kit: arg.kit, s: arg.dx < 0 ? -1 : 1 }); e.x = 437 + arg.dx; e.speed = 0; e.gt = 99; e.ph = arg.ph || 0; if (arg.state) { e.state = arg.state; e.st = arg.st || 0; e.wt = 100; } e.marked = true; return e.id; }, o);
const clear = (g) => geo(g, () => { S.fighters = []; S.shots = []; S.halves = []; S.parts = []; S.rn.exp = 0; S.inv = 99; S.hs = 0; S.chain = 0; return 1; });
async function stroke(g, a, b, frames = 3) {
  const p = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, [a, b]);
  await g.stroke(p[0].x, p[0].y, [[0, 0, 0], [frames, p[1].x - p[0].x, p[1].y - p[0].y]]);
}
// a stroke into his hand from outside: of 16 directions, the one whose start is furthest from his body and his steel, ending at the hand.
// v0.8: a painted man's body is his painting, which a capsule round his axis no longer describes: of the directions whose stroke the game
// itself judges to meet his hand first (firstTouch), the one that reaches the hand with the most room before anything else
const toHand = (g, id) => geo(g, () => {
  const e = S.fighters.find((q) => q.id === arg), h = geo.handW(e);
  if (geo.figP(e)) {
    let best = null, bs = -1;
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, A = [h[0] + Math.cos(a) * 45, h[1] + Math.sin(a) * 45], t = geo.firstTouch(e, A[0], A[1], h[0], h[1], false); if (!t.hand) continue; const o = Math.min(...['steel', 'plate', 'body'].map((k) => (t[k] ? t[k].u : 2))) - t.hand.u; if (o > bs) { bs = o; best = A; } }
    return [best, h];
  }
  const b = geo.bodySeg(e), st = geo.steelEdges(e).map((w) => w.s).concat(geo.swordWorld(e) ? [geo.swordWorld(e)] : [], geo.plateCaps(e).map((c) => c.s));
  const d = (p, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / l)) : 0; return Math.hypot(p[0] - s[0] - dx * u, p[1] - s[1] - dy * u); };
  let best = null, bs = -1;
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, A = [h[0] + Math.cos(a) * 45, h[1] + Math.sin(a) * 45]; let m = 1e9; for (let k = 0; k <= 6; k++) { const p = [A[0] + (h[0] - A[0]) * k / 10, A[1] + (h[1] - A[1]) * k / 10]; m = Math.min(m, d(p, b), ...st.map((s) => d(p, s))); } if (m > bs) { bs = m; best = A; } }
  return [best, h];
}, id);

export default async function (t) {
  const KITS = [['throw', { ph: 1.5 }], ['throw', { ph: -1.5 }], ['throw', { state: 'tell', st: 20 }], ['throw', { state: 'tell', st: 20 }], ['slash', {}], ['armor', {}], ['heavy', {}], ['spear', {}], ['brute', {}]];
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    for (const [kit, o] of KITS) for (const dx of [-170, 170]) {
      await clear(g);
      const id = await pin(g, { kit, dx: kit === 'spear' ? Math.sign(dx) * 230 : dx, ...o }); // v0.8: out of the spearman's reach, or he winds up at once and his painted fists go back
      const [A, H] = await toHand(g, id);
      await geo(g, () => { const e = S.fighters[0]; e.marked = false; e.speed = 0; if (e.kit === 'throw' && e.state === 'adv') e.held = true; return 1; }); // v0.11: a thrower this close winds up at once
      await stroke(g, A, H, 3); await g.frames(2);
      const r = await geo(g, () => { const e = S.fighters[0]; return { dis: !!(e && e.disarmed), st: e && e.state, dead: !e || e.dead, exp: S.rn.exp, blood: S.parts.filter((p) => p.k === 'drop').length, wpn: S.parts.filter((p) => p.k === 'wpn' || p.k === 'pole').length, hand: e && geo.handW(e) }; });
      t.ok(`${w}x${h}: a stroke that first meets his hand disarms the ${kit}${o.state ? ' (' + o.state + ')' : ''} facing ${dx < 0 ? 'right' : 'left'}: the weapon flies, no blood`, r.dis && !r.dead && r.exp === 0 && r.blood === 0 && r.wpn > 0 && r.hand === null && r.st === 'reel', JSON.stringify(r));
    }
  }

  const g = await duel(t, {});
  // a disarmed man: strokes pass through him, he never hurts the ronin, he runs off the way he came and is gone
  await clear(g); let id = await pin(g, { kit: 'slash', dx: 120 });
  let [A, H] = await toHand(g, id); await geo(g, () => { S.fighters[0].marked = false; S.inv = 0; return 1; }); await stroke(g, A, H, 3);
  await g.frames(30);
  const b = await geo(g, () => geo.bodySeg(S.fighters[0])), k0 = await S(g, (S) => S.kills);
  await stroke(g, [b[0] - 40, (b[1] + b[3]) / 2 - 40], [b[0] + 40, (b[1] + b[3]) / 2 + 40], 3);
  let r = await geo(g, () => ({ n: S.fighters.length, kills: S.kills, exp: S.rn.exp }));
  t.ok('a stroke through a disarmed man running away does nothing: no kill, no clank', r.n === 1 && r.kills === k0 && r.exp === 0, JSON.stringify(r));
  let gone = false, lives = 3, away = true;
  for (let i = 0; i < 240 && !gone; i++) { await g.frames(1); const q = await geo(g, () => ({ n: S.fighters.length, lives: S.lives, x: S.fighters[0] && S.fighters[0].x })); gone = q.n === 0; lives = q.lives; if (q.x != null && q.x < 437) away = false; }
  t.ok('he runs off the way he came, never hurts the ronin, and leaves the roof', gone && lives === 3 && away, JSON.stringify({ gone, lives, away }));

  // the ninja's kunai holds one point against his chest through the run (A2)
  const rel = await geo(g, () => { S.fighters = []; const out = []; for (const ph of [1.5, -1.5]) { const e = geo.spawn({ kit: 'throw', s: 1 }); e.x = 600; e.ph = ph; const k = geo.nKunai(e), b = geo.bodySeg(e); out.push([geo.npose(e), k.g[0] - b[2], k.g[1] - (b[1] + b[3]) / 2, k.a]); } S.fighters = []; return out; });
  t.ok('the run pair holds the kunai fist at one point against his chest, pointing forward', rel[0][0] !== rel[1][0] && Math.hypot(rel[0][1] - rel[1][1], rel[0][2] - rel[1][2]) < 12 && Math.abs(rel[0][3] - rel[1][3]) < 0.01 && Math.abs(Math.cos(rel[0][3])) > 0.95, JSON.stringify(rel));

  // A1b: a blow that lands springs him back about hit.back, then he comes in again with a full tell
  await clear(g); await geo(g, () => { S.inv = 0; S.lives = 3; return 1; });
  id = await geo(g, () => { const e = geo.spawn({ kit: 'slash', s: 1 }); e.x = 437 + 90; e.state = 'tell'; e.wt = 0.1; e.st = 0.1; return e.id; });
  let hitX = null, far = 0, tellSt = null;
  for (let i = 0; i < 300; i++) {
    await g.frames(1);
    const q = await geo(g, () => { const e = S.fighters[0]; return e && { x: e.x, st: e.state, t: e.st, lives: S.lives }; });
    if (!q) break; if (q.lives < 3 && hitX == null) hitX = q.x; if (hitX != null) far = Math.max(far, q.x - hitX);
    if (hitX != null && q.st === 'tell' && tellSt == null && far > 50) { tellSt = q.t; break; }
  }
  const back = await geo(g, () => T.hit.back);
  t.ok('a blow that lands: he springs back about hit.back, then begins a full tell', hitX != null && far > back * 0.8 && tellSt != null && tellSt < 0.05, JSON.stringify({ hitX, far, tellSt }));

  // A1c: grown men. Standing, every drawn fighter's head is at least at the ronin's shoulder; the painted ninja crouching is no child either
  const tall = await geo(g, () => { S.fighters = []; const out = {}; for (const kit of ['slash', 'armor', 'heavy', 'spear', 'brute']) { const e = geo.spawn({ kit, s: 1 }); e.x = 600; const b = geo.bodySeg(e); out[kit] = Math.round(326 - Math.min(b[1], b[3])); } const e = geo.spawn({ kit: 'throw', s: 1 }); e.x = 600; e.state = 'tell'; e.wt = 1; out.ninjaTell = Math.round(326 - Math.min(...geo.paintPts(e, 400).map((q) => q[1]))); S.fighters = []; return out; });
  t.ok('grown men: a drawn fighter\'s head stands at least 105 units (the ronin\'s shoulder is about 120), a crouching ninja at least 100', Object.entries(tall).every(([k, v]) => v >= (k === 'ninjaTell' ? 100 : 105)), JSON.stringify(tall));

  // A4: what each cut scores, at the chain's multiplier; a clank breaks the chain
  await clear(g); await geo(g, () => { S.score = 0; S.chain = 0; return 1; });
  id = await pin(g, { kit: 'throw', dx: 170, ph: 1.5 }); [A, H] = await toHand(g, id); await geo(g, () => { S.fighters[0].marked = false; S.fighters[0].held = true; return 1; }); // v0.11: held, a thrower this close does not wind up
  await stroke(g, A, H, 3); await g.frames(3);
  r = await geo(g, () => ({ score: S.score, chain: S.chain, call: S.calls.map((c) => c.kind) }));
  t.ok('a disarm scores 60 at x1 and calls DISARMED!', r.score === 60 && r.chain === 1 && r.call.includes('disarm'), JSON.stringify(r));
  await clear(g); await geo(g, () => { S.chain = 1; S.calls = []; return 1; });
  id = await pin(g, { kit: 'slash', dx: 170 });
  const bs = await geo(g, () => geo.bodySeg(S.fighters[0]));
  const s0 = await S(g, (S) => S.score);
  await stroke(g, [bs[2] + 60, bs[3] + 14], [bs[2] - 60, bs[3] + 14], 3); await g.frames(3);
  r = await geo(g, () => ({ score: S.score, call: S.calls.map((c) => c.kind) }));
  t.ok('a cut through the neck scores 40 at x1.1 (44) and calls BEHEADED (v0.11)', r.score - s0 === 44 && r.call.includes('behead'), JSON.stringify({ r, s0 }));
  await clear(g); await geo(g, () => { S.chain = 0; S.calls = []; return 1; });
  id = await pin(g, { kit: 'throw', dx: -170, ph: -1.5 });
  const nb = await geo(g, () => geo.bodySeg(S.fighters[0])), m = [(nb[0] + nb[2]) / 2, (nb[1] + nb[3]) / 2 + 8], s1 = await S(g, (S) => S.score);
  await stroke(g, [m[0] + 30, m[1] - 60], [m[0] - 30, m[1] + 60], 3); await g.frames(3);
  r = await geo(g, () => ({ score: S.score, call: S.calls.map((c) => c.kind), kills: S.kills }));
  t.ok('a halving through his middle scores 25 and calls CUT (v0.11: CLEAN is retired)', r.score - s1 === 25 && r.call.includes('cut'), JSON.stringify({ r, s1 }));
  await clear(g); await geo(g, () => { S.chain = 5; return 1; });
  id = await pin(g, { kit: 'throw', dx: 190, ph: 1.5 });
  const kn = await geo(g, () => geo.nKunai(S.fighters[0]).s); await geo(g, () => { S.fighters[0].marked = false; S.fighters[0].held = true; return 1; }); // v0.11: held, a thrower this close does not wind up
  await stroke(g, [kn[2] - 80, kn[3] + 1], [kn[2] + 10, kn[3] + 1], 3); await g.frames(2);
  r = await geo(g, () => ({ chain: S.chain, exp: S.rn.exp, dis: S.fighters[0] && S.fighters[0].disarmed }));
  t.ok('v0.37: a stroke on his kunai is his hand: disarmed, the chain grows, no clank (it broke the chain before)', r.chain === 6 && r.exp === 0 && r.dis, JSON.stringify(r));
  const counts = await geo(g, () => ({ kills: S.kills, disarms: S.disarms }));
  t.ok('the night counts casualties and the disarmed', counts.disarms >= 2 && counts.kills >= 2, JSON.stringify(counts));

  // A3: bullet time. The hand wins in both orders; marks flip from cut to disarmed; nothing resolves before the end; "no blood" only when
  // everyone on the roof was disarmed and nobody cut
  const bt = async (list, plan) => {
    await geo(g, () => { S.fighters = []; S.calls = []; S.focus = 1; S.inv = 99; S.noBlood = -9; S.pk = null; S.ts = 1; return 1; });
    const ids = []; for (const o of list) ids.push(await geo(g, () => { const e = geo.spawn({ kit: 'throw', s: arg.dx < 0 ? -1 : 1 }); e.x = 437 + arg.dx; e.speed = 0; e.gt = 99; e.ph = arg.ph; e.held = true; return e.id; }, o)); // v0.11: held in his run
    await tapShu(g); // v0.37: the shuriken is the button
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    for (const [i, what] of plan) {
      const f = await geo(g, () => { const e = S.fighters.find((q) => q.id === arg); return { h: geo.handW(e), b: geo.bodySeg(e) }; }, ids[i]);
      if (what === 'hand') await stroke(g, [f.h[0] + 2, f.h[1] - 40], [f.h[0], f.h[1] + 30], 3);
      else { const m = [(f.b[0] + f.b[2]) / 2, (f.b[1] + f.b[3]) / 2 + 10]; await stroke(g, [m[0] - 35, m[1] + 45], [m[0] + 35, m[1] - 45], 3); }
    }
    const during = await geo(g, () => ({ ph: S.pk && S.pk.ph, marks: S.pk ? S.pk.marks.map((m) => m.k) : [], dead: S.fighters.filter((e) => e.dead || e.disarmed).length }));
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900);
    const after = await geo(g, () => ({ noBlood: S.noBlood > 0, left: S.fighters.filter((e) => !e.dead && !e.disarmed).length, dis: S.fighters.filter((e) => e.disarmed).length }));
    return { during, after };
  };
  let q = await bt([{ dx: -170, ph: 1.5 }, { dx: 170, ph: -1.5 }], [[0, 'body'], [0, 'hand'], [1, 'hand'], [1, 'body']]);
  t.ok('in bullet time the hand wins in both orders, and nothing resolves before the end', q.during.ph === 'draw' && q.during.marks.join() === 'dis,dis' && q.during.dead === 0, JSON.stringify(q));
  t.ok('then both are disarmed, nobody cut; two on the roof is short of "no blood"', q.after.dis === 2 && q.after.left === 0 && !q.after.noBlood, JSON.stringify(q.after));
  q = await bt([{ dx: -190, ph: 1.5 }, { dx: 150, ph: -1.5 }, { dx: 270, ph: 1.5 }], [[0, 'hand'], [1, 'hand'], [2, 'hand']]);
  t.ok('every hand on the roof touched and nobody cut: "no blood"', q.after.noBlood && q.after.dis === 3, JSON.stringify(q));
  q = await bt([{ dx: -190, ph: 1.5 }, { dx: 150, ph: -1.5 }, { dx: 270, ph: 1.5 }], [[0, 'hand'], [1, 'hand'], [2, 'body']]);
  t.ok('one of three cut: no "no blood"', !q.after.noBlood && q.during.marks.join() === 'dis,dis,cut', JSON.stringify(q));
}
