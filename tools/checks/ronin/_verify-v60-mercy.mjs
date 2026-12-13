// Run by name (not in the suite): V_ROOT=<dir> V_NIGHT=2 V_SWORD=e1|w0 V_RUN=0..4 V_OUT=<file.jsonl> node tools/checks/run.mjs ronin _verify-v60-mercy --jobs 1
// Verifier v60 (prd-v0.32 item 8, with a thumb's error): a whole seeded night played by a plain disarmer through real strokes and taps (g.stroke,
// g.tap). It aims at the nearest armed hand (or pole) from the side with most room before steel, plate or body, but its aim is scattered by 10 to
// 14 units in a random direction (seeded by V_RUN), and one stroke in ten is drawn 8 to 14 frames late (the man has moved on). It cuts kunai in
// the air, parries a blade in its swing (a stroke across the far half of his steel), taps for bullet time whenever the shuriken is full and two
// armed men are in view, marks hands in it (with the same scatter) and taps to sheathe. It never aims at a body.
// Set up directly (and said here): the save (lessonDone, lines seen, nights 1 to 4 sealed so every night and w0 are open, wear.sword), the night
// picked (geo.pickNight, as a tap on its moon). Hearts are real: the night ends when they run out. Powers are on (the real game).
import { appendFileSync } from 'node:fs';

const ALL = { 1: { seals: { void: 'void', earth: 'earth' } }, 2: { seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 3: { seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 4: { seals: { void: 'void', earth: 'earth', fire: 'fire' } } };
const save = (wear) => ({ __v: 13, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4, 5], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 2, nights: ALL, wear: { sword: wear }, duels: {}, duelSeen: [] } });

const AIM = `window.__aim = (cfg) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, G = P.geo, RX = 437;
  if (S.over) return { over: true };
  const I = window.__I = window.__I || { seed: cfg.seed * 7919 + 13, n: 0 };
  const rnd = () => { I.seed = (I.seed * 1103515245 + 12345) % 2147483648; return I.seed / 2147483648; };
  if (S.down || S.hs > 0 || S.rn.exp > 0) return null;
  const W = E.w, H = E.h, sc = (p) => G.toScreen(p[0], p[1]);
  const inScr = (p) => { const q = sc(p); return q.x > 10 && q.x < W - 10 && q.y > 10 && q.y < H - 10; };
  const out = (pts, tag) => ({ pts: pts.map((p) => { const q = sc(p); return [q.x, q.y]; }), tag, late: rnd() < 0.1 ? 8 + Math.floor(rnd() * 7) : 0 });
  const pk = S.pk, peak = pk && pk.ph === 'draw';
  if (pk && !peak) return null;
  const err = () => { const a = rnd() * 6.283, r = 10 + rnd() * 4; return [Math.cos(a) * r, Math.sin(a) * r]; };
  const free = (e) => !e.dead && !e.gone && !e.disarmed && !e.left && !G.hid(e) && inScr([e.x, e.y - 40]);
  if (!pk) {
    const ks = S.shots.filter((k) => !k.dead && !k.pass && Math.abs(k.x - RX) < 200 && Math.abs(k.x - RX) > 25).sort((a, b) => Math.abs(a.x - RX) - Math.abs(b.x - RX));
    if (ks[0]) { const k = ks[0], x = k.x + k.vx / 60 * 3, y = k.y + k.vy / 60 * 3; return out([[x, y - 38], [x, y + 38]], 'kunai'); }
    // a parry: a man whose swing is under way and who can reach
    for (const e of S.fighters) {
      if (!free(e) || !G.inSwing(e) || Math.abs(e.x - RX) > G.rangeOf(e) + 30) continue;
      const st = G.steelEdges(e).find((x) => x.w !== 'kunai'); if (!st) continue;
      const s = st.s, u = 0.75, p = [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u], L = Math.hypot(s[2] - s[0], s[3] - s[1]) || 1, n = [-(s[3] - s[1]) / L, (s[2] - s[0]) / L];
      return out([[p[0] + n[0] * 30, p[1] + n[1] * 30], [p[0] - n[0] * 30, p[1] - n[1] * 30]], 'parry');
    }
    const armed = S.fighters.filter((e) => free(e) && G.handW(e));
    if (S.focus >= 1 && armed.length >= 2) return { tap: true, tag: 'bt' };
  }
  const men = S.fighters.filter((e) => free(e) && (!peak || e.peak) && !(peak && pk.marks.some((m) => m.e === e && m.k === 'dis')))
    .sort((a, b) => (b.state === 'tell') - (a.state === 'tell') || Math.abs(a.x - RX) - Math.abs(b.x - RX));
  if (peak && !men.length) return { tap: true, tag: 'sheathe' };
  const margin = (t) => { const me = t.hand; if (!me) return -9; let o = 2; for (const k of ['steel', 'plate', 'body']) if (t[k]) o = Math.min(o, t[k].u); return o - me.u; };
  for (const e of men) {
    if (!peak && e.atk === 'throw' && e.thrown) continue;
    const h = G.marks(e).hand; if (!h) continue;
    let best = null, bs = -9;
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8, A = [h[0] + Math.cos(a) * 45, h[1] + Math.sin(a) * 45], Bp = [h[0] - Math.cos(a) * 27, h[1] - Math.sin(a) * 27];
      if (!inScr(A) || !inScr(Bp)) continue;
      const o = margin(G.firstTouch(e, A[0], A[1], Bp[0], Bp[1], peak)); if (o > bs) { bs = o; best = [A, Bp]; }
    }
    if (best) { const [ex, ey] = err(); return out(best.map((p) => [p[0] + ex, p[1] + ey]), peak ? 'btHand' : 'hand'); }
  }
  if (peak) return { tap: true, tag: 'sheathe' };
  return null;
};`;

const SNAP = () => { const S = window.__engine.game.scenes.play.state; return [Math.round((60 - S.clock) * 60), S.score, S.kills, S.disarms, S.lives]; };

export default async function (t) {
  const root = process.env.V_ROOT || undefined, id = +(process.env.V_NIGHT || 2), sword = process.env.V_SWORD || 'e1', run = +(process.env.V_RUN || 0);
  const w = +(process.env.V_W || 874), h = +(process.env.V_H || 402), outFile = process.env.V_OUT, t0 = Date.now();
  const g = await t.boot({ slug: 'ronin', w, h, raw: save(sword), seed: 1 + run, ...(root ? { root } : {}) });
  await g.ev(() => { window.__engine.setScene('journey'); });
  await g.until((s) => { const G = window.__engine.game.scenes.play.geo; return (!G.swordReady || G.swordReady(s)) && G.art().kat.ok && G.art().ron.ok; }, 900, sword);
  await g.ev((id) => { const P = window.__engine.game.scenes.play; P.geo.pickNight(id); window.__engine.setScene('play'); }, id);
  await g.ev(AIM); await g.frames(2);
  const tags = {}; let frames = 0;
  for (let n = 0; n < 3000 && frames < 10000; n++) {
    const ok = await g.until((seed) => { const a = window.__aim({ seed }); window.__A = a; return !!a; }, 240, run);
    if (!ok) { frames += 240; if (await g.ev(() => window.__engine.game.scenes.play.state.over)) break; continue; }
    const a = await g.ev(() => window.__A);
    if (a.over) break;
    tags[a.tag] = (tags[a.tag] || 0) + 1;
    if (a.tap) { await g.tap(w * 0.5, h * 0.25); frames += 3; await g.frames(4); continue; }
    if (a.late) { await g.frames(a.late); frames += a.late; }
    const p = a.pts, x0 = p[0][0], y0 = p[0][1];
    await g.stroke(x0, y0, [[0, 0, 0], [3, p[1][0] - x0, p[1][1] - y0]]);
    frames += 5; await g.frames(4);
  }
  await g.frames(30);
  const r = await g.ev(() => {
    const S = window.__engine.game.scenes.play.state, G = window.__engine.game.scenes.play.geo, B = G.balance ? G.balance() : {};
    return { over: S.over ? (S.lives > 0 ? 'won' : 'lost') : 'running', lives: S.lives, score: S.score, kills: S.kills, disarms: S.disarms, bal: B.bal, lv: B.name, clock: +S.clock.toFixed(1) };
  });
  Object.assign(r, { night: id, sword, run, root: root ? 'base' : 'cand', size: `${w}x${h}`, secs: Math.round((Date.now() - t0) / 1000), tags });
  if (outFile) appendFileSync(outFile, JSON.stringify(r) + '\n');
  t.ok(`night ${id} ${sword} run ${run} on ${r.root}: ${r.over} lives ${r.lives} kills ${r.kills} disarms ${r.disarms} number ${r.bal} (${r.lv}) ${JSON.stringify(tags)} (${r.secs}s)`, true);
  await g.close();
}
