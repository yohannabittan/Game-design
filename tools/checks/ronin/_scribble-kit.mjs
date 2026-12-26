// Verifier of ronin-v46 (butchery by one hand): a quiet night with men placed one at a time, and scribbles made as a person makes them,
// sent through the real input path (g.down/move/up). Shapes are in stage units around a point; sampling as a mouse or a thumb.
import { duel } from './_kit.mjs';

export const P = (g, fn, arg) => g.ev(`(() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo, T = window.__engine.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);

// one touch along screen points: px screen px a move at most, perFrame moves a frame (2: a 120 Hz thumb); lifted unless keep
export async function touch(g, pts, { perFrame = 1, px = 9, keep = false, id = 7, hold = 0 } = {}) {
  const moves = [];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / px));
    for (let k = 1; k <= n; k++) moves.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  await g.down(pts[0][0], pts[0][1], id);
  for (let i = 0; i < moves.length; i++) { if (i % perFrame === 0) await g.frames(1, { quiet: true }); await g.move(moves[i][0], moves[i][1], id); }
  await g.frames(1);
  if (hold) await g.frames(hold);
  if (!keep) { const l = moves.at(-1) || pts[0]; await g.up(l[0], l[1], id); await g.frames(1); }
}

// a night (waves off, he cannot be hurt, the lesson done); `night` picked as the game picks it
export async function night(t, { w = 844, h = 390, n = 4, save } = {}) {
  const g = await duel(t, { w, h, save, lean: true });
  await P(g, () => { window.__engine.save.set('lessonDone', true); geo.pickNight(arg); window.__engine.setScene('play'); return 1; }, n); await g.frames(2);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 1e9; return 1; });
  g.sv = await P(g, () => geo.toScreen(1, 0).x - geo.toScreen(0, 0).x);
  return g;
}
// clear the roof and the count, then place men: [{ kit, dx, tell (share of wind-up; null: standing, not winding up) }]; returns their ids and marks
export async function place(g, men) {
  await P(g, () => { S.fighters = []; S.halves = []; S.calls = []; S.shots = []; S.bal = 0; S.score = 0; S.kills = 0; S.disarms = 0; S.chain = 0; S.rn.exp = 0; S.lives = 3; S.clock = 1e5; return 1; });
  const out = [];
  for (const m of men) {
    const id = await P(g, () => { const b = geo.spawn({ kit: arg.kit, s: arg.dx < 0 ? -1 : 1 }); b.x = T.stage.ronin + arg.dx; b.speed = 0; b.gt = 99; b.held = true; b.state = 'tell'; b.wt = 100; b.st = 100 * (arg.tell ?? 0.05); return b.id; }, m);
    out.push(id);
  }
  await g.frames(2);
  const ms = [];
  for (const id of out) ms.push(await P(g, () => { const e = S.fighters.find((f) => f.id === arg), k = geo.marks(e), b = geo.bodySeg(e); return { id: arg, chest: k.chest, head: k.head, body: b }; }, id));
  return ms;
}
export const state = (g) => P(g, () => ({ bal: S.bal, score: S.score, kills: S.kills, home: S.disarms, chain: S.chain, lives: S.lives, bounced: S.bouncedId === S.strokeId,
  calls: geo.calls().map((c) => [c.kind, c.ticks, c.empty || 0]), cuts: [...new Set(S.halves.map((h) => h.cp))].map((c) => c.n) }));

// a scribble in stage units around c: legs back and forth along angle phi (radians), amps[i] the reach of the i-th corner from c along it
// (alternating sides), drift per leg across it, the start s0 (a share of the first amp: 1 = from beyond him, 0 = from his middle),
// round: corners rounded to this radius
export function scribble(c, { phi = 0, amps = [50, 50, 50, 50], drift = 5, s0 = 1, round = 0 } = {}) {
  const u = [Math.cos(phi), Math.sin(phi)], v = [-u[1], u[0]], pts = [];
  amps.forEach((a, i) => { const sd = i % 2 ? 1 : -1, d = (i - (amps.length - 1) / 2) * drift, r = i === 0 ? a * s0 : a; pts.push([c[0] + u[0] * sd * r + v[0] * d, c[1] + u[1] * sd * r + v[1] * d]); });
  if (!round) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) { // a corner replaced by a quadratic curve from round before it to round after it
    const [a, b, q] = [pts[i - 1], pts[i], pts[i + 1]], la = Math.hypot(b[0] - a[0], b[1] - a[1]), lq = Math.hypot(q[0] - b[0], q[1] - b[1]);
    const p0 = [b[0] + (a[0] - b[0]) * Math.min(0.45, round / la), b[1] + (a[1] - b[1]) * Math.min(0.45, round / la)], p2 = [b[0] + (q[0] - b[0]) * Math.min(0.45, round / lq), b[1] + (q[1] - b[1]) * Math.min(0.45, round / lq)];
    for (let k = 0; k <= 8; k++) { const s = k / 8; out.push([(1 - s) ** 2 * p0[0] + 2 * (1 - s) * s * b[0] + s * s * p2[0], (1 - s) ** 2 * p0[1] + 2 * (1 - s) * s * b[1] + s * s * p2[1]]); }
  }
  out.push(pts.at(-1));
  return out;
}
export const toScr = (g, pts) => P(g, () => arg.map((p) => { const q = geo.toScreen(p[0], p[1]); return [q.x, q.y]; }), pts);
