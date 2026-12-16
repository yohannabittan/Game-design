// Verifier v65: at FIRE, a burning man's pieces and a butchery. One real thumb scribbles across a felled man back and forth for 1.4 s (a
// butchery's own stroke may cut his pieces for kill.windowSame, 1.5 s); each further cut's moment is recorded beside how much of him is still
// drawn then (1 - smoothstep(0, wild.fire.fall.dur, his burn)). Also: a stroke through his kunai and on into his body counts once (below FIRE a
// disarm and no cut; at FIRE one fall). Set up by hand (said): the lessons done, an empty roof, throwers placed and held; FIRE given by S.bal and S.pw.at.
import { open, putThrower, scr } from './_verify-v65-kit.mjs';

const fireOn = (g) => g.S(() => { S.bal = -300; S.pw.at.blood = 0; S.pw.at.fire = 0; return 1; });
export default async function (t) {
  { const g = await open(t, { w: 874, h: 402, night: 2, empty: true }); await fireOn(g);
    const id = await putThrower(g, 437 + 120); await g.frames(30);
    const b = await g.S(() => geo.bodySeg(S.fighters.find((f) => f.id === arg)), id), m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    const A = await scr(g, m[0] - 45, m[1] - 10), B = await scr(g, m[0] + 45, m[1] + 10);
    const seen = [];
    const state = () => g.S(() => { const c = S.halves[0] && S.halves[0].cp; if (!c) return null; const d = T.wild.fire.fall.dur, x = Math.min(1, Math.max(0, (c.burn || 0) / d)), drawn = 1 - x * x * (3 - 2 * x); return { n: c.n, burn: +(c.burn || 0).toFixed(2), drawn: +drawn.toFixed(2), done: !!c.done, score: S.score }; });
    const cut = async (a, b) => { await g.down(a.x, a.y, 7); for (let i = 1; i <= 3; i++) { await g.frames(1); await g.move(a.x + (b.x - a.x) * i / 3, a.y + (b.y - a.y) * i / 3, 7); } await g.frames(1); await g.up(b.x, b.y, 7); await g.frames(1); };
    await cut(A, B); seen.push(await state());
    // further strokes across the biggest piece where it is now, at 0.35 s and 0.8 s after the first (each within kill.window of the last)
    for (const at of [21, 48]) {
      const now = await g.S(() => Math.round((S.halves[0].cp.burn || 0) * 60)); if (at > now) await g.frames(at - now);
      const q = await g.S(() => { const h = S.halves[0]; const co = Math.cos(h.r), si = Math.sin(h.r), x = h.x + h.px, y = h.y + h.py; return [x, y]; });
      const a2 = await scr(g, q[0] - 35, q[1] - 30), b2 = await scr(g, q[0] + 35, q[1] + 30); await cut(a2, b2); seen.push({ at, ...(await state()) });
    }
    const end = await g.S(() => ({ kills: S.kills, score: S.score, calls: S.calls.map((c) => c.kind || c.word || null) }));
    console.log('V65-BURN ' + JSON.stringify({ seen, end }));
    const hidden = seen.filter((s, i) => s && i > 0 && s.n > seen[i - 1].n && s.drawn < 0.15); // a cut that landed (his cut count grew) with him no longer drawn
    t.ok(`at FIRE: no further cut lands on a man who is no longer drawn (strokes ${seen.filter(Boolean).map((s) => `at ${s.burn}s, ${Math.round(s.drawn * 100)}% drawn, ${s.n} cuts`).join('; ')})`, hidden.length === 0, JSON.stringify(hidden));
    await g.close(); }
  for (const fire of [false, true]) {
    const g = await open(t, { w: 874, h: 402, night: 2, empty: true }); if (fire) await fireOn(g);
    const id = await putThrower(g, 437 + 140); await g.frames(30);
    const geo0 = await g.S(() => { const e = S.fighters.find((f) => f.id === arg); return { k: geo.nKunai(e).s, h: geo.handW(e), b: geo.bodySeg(e) }; }, id);
    const { k, h, b } = geo0, tip = Math.hypot(k[2] - h[0], k[3] - h[1]) > Math.hypot(k[0] - h[0], k[1] - h[1]) ? [k[2], k[3]] : [k[0], k[1]];
    const p = [h[0] + (tip[0] - h[0]) * 0.85, h[1] + (tip[1] - h[1]) * 0.85], m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    // from beyond the tip's side, through the kunai, on into his chest
    const L = Math.hypot(m[0] - p[0], m[1] - p[1]) || 1, s0 = [p[0] - (m[0] - p[0]) / L * 25, p[1] - (m[1] - p[1]) / L * 25], s1 = [m[0] + (m[0] - p[0]) / L * 20, m[1] + (m[1] - p[1]) / L * 20];
    const a = await scr(g, ...s0), c = await scr(g, ...s1);
    await g.down(a.x, a.y, 7); for (let i = 1; i <= 5; i++) { await g.frames(1); await g.move(a.x + (c.x - a.x) * i / 5, a.y + (c.y - a.y) * i / 5, 7); } await g.frames(1); await g.up(c.x, c.y, 7); await g.frames(20);
    const r = await g.S(() => ({ kills: S.kills, disarms: S.disarms, exp: S.exposures || 0 }));
    if (fire) t.ok(`at FIRE: a stroke through his kunai and on into his body fells him once (${r.kills} fallen, ${r.disarms} sent home)`, r.kills === 1 && r.disarms === 0 && !r.exp, JSON.stringify(r));
    else t.ok(`below FIRE: a stroke through his kunai and on into his body disarms him once and cuts nothing (${r.kills} fallen, ${r.disarms} sent home)`, r.kills === 0 && r.disarms === 1 && !r.exp, JSON.stringify(r));
    await g.close();
  }
}
