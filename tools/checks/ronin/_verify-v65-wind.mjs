// Verifier v65, acceptance 6: night 2's kunai fly straight through the gusts, and the gusts are still drawn. The whole seeded night is played
// untouched; every kunai's place is recorded every frame from a per-frame hook, and its greatest distance from the straight line between where it
// left the fist and where it was last seen is measured. Set up by hand (said): the lessons done; the ronin kept from harm (S.inv held at 1).
// LIVE=<dir> runs the same on the live build for contrast, and compares a frame in the first gust (6.0 s) with it. OUT=<dir> for frames.
import { open } from './_verify-v65-kit.mjs';
import { writeFileSync } from 'node:fs';

async function run(t, root, tag) {
  const g = await open(t, { w: 874, h: 402, night: 2, root });
  await g.ev(() => {
    const P = window.__engine.game.scenes.play, raf = window.requestAnimationFrame, M = window.__k = { paths: new Map(), f: 0 };
    const tick = () => { const S = P.state; if (S && !S.over) { S.inv = Math.max(S.inv, 1); M.f++; for (const k of S.shots) { if (k.dead || k.held) continue; let a = M.paths.get(k); if (!a) M.paths.set(k, a = []); a.push([k.x, k.y]); } } raf(tick); };
    raf(tick); return 1;
  });
  await g.frames(360);
  const shot = await g.page.screenshot();
  let left = 60 * 75; while (left > 0) { await g.frames(600); left -= 600; if (await g.S(() => !!S.over)) break; }
  const res = await g.ev(() => [...window.__k.paths.values()].filter((a) => a.length > 8).map((a) => {
    const [x0, y0] = a[0], [x1, y1] = a[a.length - 1], L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let dev = 0; for (const [x, y] of a) dev = Math.max(dev, Math.abs((x - x0) * (y1 - y0) - (y - y0) * (x1 - x0)) / L);
    return { n: a.length, dev: +dev.toFixed(2), len: +L.toFixed(0) };
  }));
  await g.close();
  return { res, shot };
}
export default async function (t) {
  const c = await run(t, undefined, 'cand');
  const worst = Math.max(...c.res.map((r) => r.dev));
  t.ok(`night 2: every kunai flies straight (${c.res.length} kunai, the greatest bow ${worst} stage units)`, c.res.length > 20 && worst < 0.5, JSON.stringify(c.res.filter((r) => r.dev >= 0.5).slice(0, 5)));
  if (process.env.OUT) writeFileSync(`${process.env.OUT}/wind-cand-6s.png`, c.shot);
  if (process.env.LIVE) {
    const l = await run(t, process.env.LIVE, 'live');
    if (process.env.OUT) writeFileSync(`${process.env.OUT}/wind-live-6s.png`, l.shot);
    const lw = Math.max(...l.res.map((r) => r.dev));
    t.ok(`night 2 on the live build bent them (greatest bow ${lw}; ${l.res.filter((r) => r.dev >= 0.5).length} of ${l.res.length} bent)`, lw > 2);
    t.ok('night 2: the frame at 6.0 s, in the first gust, is the live build\'s pixel for pixel (the gust drawn as before)', Buffer.compare(c.shot, l.shot) === 0);
  }
}
