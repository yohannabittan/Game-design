// Verifier v65, acceptance 8: nights 1, 3, 4 and 5 by the same recorded strokes, touching no thrower and using no tap, against the live build.
// The strokes are recorded once on the live build by a simple player (every 20 frames, a stroke across the nearest standing man who is not a
// thrower, if no thrower stands within 90 units of it; on night 1, all throwers, none: the night is left untouched), as [frame, screen points],
// then the same list is played on the live build again (the control) and on this build, each in a fresh page. Nothing is set by hand except the
// lessons marked done. The night's result (number, fallen, sent home, hearts, score) is compared. LIVE=<dir> is required.
import { open } from './_verify-v65-kit.mjs';

const ST = (g) => g.S(() => ({ bal: S.bal, kills: S.kills, disarms: S.disarms, lives: S.lives, score: S.score, over: !!S.over, f: window.__f || 0 }));
async function play(t, root, night, rec) {
  const g = await open(t, { w: 874, h: 402, night, root });
  await g.ev(() => { const raf = window.requestAnimationFrame; window.__f = 0; const tk = () => { window.__f++; raf(tk); }; raf(tk); return 1; });
  const out = rec ? null : [];
  let i = 0;
  for (let guard = 0; guard < 60 * 90; ) {
    const s = await ST(g); if (s.over) break;
    if (rec) {
      if (i < rec.length) { const [f, pts] = rec[i]; if (s.f < f) { await g.frames(f - s.f); guard += f - s.f; continue; } await g.down(pts[0].x, pts[0].y, 7); for (let k = 1; k < pts.length; k++) { await g.frames(1); await g.move(pts[k].x, pts[k].y, 7); } await g.frames(1); await g.up(pts[pts.length - 1].x, pts[pts.length - 1].y, 7); await g.frames(1); guard += pts.length + 1; i++; continue; }
      await g.frames(60); guard += 60; continue;
    }
    const c = night === 1 ? null : await g.S(() => {
      if (S.pk || S.rn.exp > 0) return null;
      let best = null; for (const e of S.fighters) { if (e.dead || e.disarmed || e.gone || e.kit === 'throw' || geo.hid(e)) continue; const d = Math.abs(e.x - 437); if (d < 200 && (!best || d < best.d)) best = { e, d }; }
      if (!best) return null; const b = geo.bodySeg(best.e), m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], A = [m[0] - 30, m[1] - 20], B = [m[0] + 30, m[1] + 20];
      if (S.fighters.some((e) => e.kit === 'throw' && !e.dead && Math.hypot(e.x - m[0], (e.y - 60) - m[1]) < 90)) return null;
      return [geo.toScreen(...A), geo.toScreen(...m), geo.toScreen(...B)];
    });
    if (c) { const f = (await ST(g)).f; out.push([f, c]); await g.down(c[0].x, c[0].y, 7); for (let k = 1; k < c.length; k++) { await g.frames(1); await g.move(c[k].x, c[k].y, 7); } await g.frames(1); await g.up(c[2].x, c[2].y, 7); await g.frames(1); guard += 4; }
    await g.frames(20); guard += 20;
  }
  const end = await ST(g); await g.close();
  return { rec: out, end };
}
export default async function (t) {
  const LIVE = process.env.LIVE; if (!LIVE) { t.ok('LIVE given', false); return; }
  const rows = [];
  for (const n of (process.env.NIGHTS || '1,3,4,5').split(',').map(Number)) {
    const a = await play(t, LIVE, n, null);
    const b = await play(t, LIVE, n, a.rec), c = await play(t, undefined, n, a.rec);
    const k = (e) => [e.bal, e.kills, e.disarms, e.lives, e.score];
    rows.push({ night: n, strokes: a.rec.length, live: k(a.end), control: k(b.end), cand: k(c.end) });
    t.eq(`night ${n}: the control (live, replayed) matches the recording`, k(b.end), k(a.end));
    t.eq(`night ${n}: [number, fallen, sent home, hearts, score] as on the live build (${a.rec.length} strokes)`, k(c.end), k(b.end));
  }
  console.log('V65-SAME ' + JSON.stringify(rows));
}
