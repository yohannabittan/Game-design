// Verifier v65, acceptance 5 and the button's shadow: over each WHOLE seeded night (1 to 5), untouched (no stroke, no tap), every frame:
//  - per thrower: when he is first disarmable (his kunai drawn in his fist, his fist on screen, not hidden, not under the button), when his
//    first kunai leaves his fist, how much of the time between he was disarmable, and his last unbroken disarmable stretch before the throw;
//  - per man of any kind: the longest stretch he is drawn on screen but untouchable because his figure lies under the shuriken's button;
//  - per kunai in the air: frames its middle spends inside the button.
// Set up by hand (said): the lessons done; the ronin kept from harm (S.inv held at 1, from a per-frame hook) so each night runs to its end.
// LIVE=<dir> runs the same on the live build, for the "before" figures. OUT=<file> writes everything.
import { open } from './_verify-v65-kit.mjs';
import { writeFileSync } from 'node:fs';

const MIN = 1.6;
async function measure(t, night, root, w, h) {
  const g = await open(t, { w, h, night, root });
  await g.ev(([W, H]) => {
    const P = window.__engine.game.scenes.play, G = P.geo, raf = window.requestAnimationFrame;
    const M = window.__m = { f: 0, thr: {}, men: {}, shots: [], shotUnder: 0, shotRun: 0, shotMax: 0 };
    const rect = G.shu ? G.shu() : null, inR = (p) => rect && p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h;
    const on = (p) => p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H;
    const tick = () => {
      const S = P.state; if (!S || S.over) { raf(tick); return; }
      S.inv = Math.max(S.inv, 1); M.f++;
      for (const e of S.fighters) {
        const r = M.men[e.id] || (M.men[e.id] = { kit: e.kit, arr: null, run: 0, max: 0, states: {}, at: -1, standThrow: null });
        const under = G.shuHid ? G.shuHid(e) : false;
        if (under && !e.dead) { r.run++; r.max = Math.max(r.max, r.run); r.states[e.state] = 1; if (r.at < 0) r.at = M.f; } else r.run = 0;
        if (e.kit !== 'throw') continue;
        const q = M.thr[e.id] || (M.thr[e.id] = { first: -1, rel: -1, dis: 0, last: 0, lastUnder: -1, x: 0, y: 0, st: '' });
        if (q.rel < 0) {
          const hw = G.handW(e), sp = hw && G.toScreen(hw[0], hw[1]);
          if (e.thrown) { q.rel = M.f; q.x = Math.round(e.x); q.y = Math.round(e.y); q.st = e.arr || ''; const hs = hw ? G.toScreen(hw[0], hw[1]) : null; q.relUnder = !!(hs && inR(hs)); }
          else {
            const dis = !!(hw && on(sp) && !inR(sp) && !e.dead && !e.disarmed && !e.gone);
            if (dis) { if (q.first < 0) q.first = M.f; q.dis++; q.last++; } else if (q.first >= 0) q.last = 0;
            if (under) q.lastUnder = M.f;
          }
        }
      }
      let any = false;
      for (const k of S.shots) { if (k.dead) continue; const sp = G.toScreen(k.x, k.y); if (inR(sp)) any = true; }
      if (any) { M.shotUnder++; M.shotRun++; M.shotMax = Math.max(M.shotMax, M.shotRun); } else M.shotRun = 0;
      raf(tick);
    };
    raf(tick); return 1;
  }, [w, h]);
  let left = 60 * 80;
  while (left > 0) { const n = Math.min(600, left); await g.frames(n); left -= n; if (await g.S(() => !!(S.over || S.dawn))) break; }
  const M = await g.ev(() => window.__m);
  const lives = await g.S(() => ({ over: !!S.over, clock: S.clock }));
  await g.close();
  const thr = Object.entries(M.thr).filter(([, q]) => q.rel >= 0 && q.first >= 0).map(([id, q]) => ({ id: +id, gap: +((q.rel - q.first) / 60).toFixed(3), dis: +(q.dis / 60).toFixed(3), last: +(q.last / 60).toFixed(3), sinceUnder: q.lastUnder >= 0 ? +((q.rel - q.lastUnder) / 60).toFixed(3) : null, relUnder: q.relUnder, at: +(q.rel / 60).toFixed(2) }));
  const never = Object.values(M.thr).filter((q) => q.rel >= 0 && q.first < 0).length;
  const men = Object.entries(M.men).filter(([, r]) => r.max > 0).map(([id, r]) => ({ id: +id, kit: r.kit, max: +(r.max / 60).toFixed(2), states: Object.keys(r.states) }));
  return { night, thr, never, men, shotUnder: M.shotUnder, shotMax: M.shotMax, frames: M.f, end: lives };
}
export default async function (t) {
  const LIVE = process.env.LIVE, res = { cand: [], live: [] };
  const sizes = process.env.SIZE ? process.env.SIZE.split(',').map((z) => z.split('x').map(Number)) : [[874, 402]];
  for (const [w, h] of sizes) for (let n = 1; n <= 5; n++) {
    const c = await measure(t, n, undefined, w, h); res.cand.push({ w, ...c });
    const min = Math.min(...c.thr.map((q) => q.gap)), minLast = Math.min(...c.thr.map((q) => q.last));
    t.ok(`${w}x${h} night ${n}: every thrower's first kunai leaves his fist at least ${MIN} s after he was first disarmable (shortest ${min} s over ${c.thr.length} throwers; ran ${(c.frames / 60).toFixed(0)} s)`, min >= MIN - 1 / 60, JSON.stringify(c.thr.filter((q) => q.gap < MIN)));
    t.ok(`${w}x${h} night ${n}: and he was disarmable for an unbroken ${MIN} s just before it (shortest ${minLast} s)`, minLast >= MIN - 1 / 60, JSON.stringify(c.thr.filter((q) => q.last < MIN)));
    t.eq(`${w}x${h} night ${n}: no thrower throws without ever having been disarmable`, c.never, 0);
    t.ok(`${w}x${h} night ${n}: nobody releases with his fist under the button`, c.thr.every((q) => !q.relUnder), JSON.stringify(c.thr.filter((q) => q.relUnder)));
    t.ok(`${w}x${h} night ${n}: the longest a man is drawn but untouchable under the button: ${Math.max(0, ...c.men.map((m) => m.max))} s (recorded)`, true);
    t.eq(`${w}x${h} night ${n}: no kunai in the air passes under the button (frames)`, c.shotUnder, 0);
    if (LIVE) { const l = await measure(t, n, LIVE, w, h); res.live.push({ w, ...l }); }
  }
  if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(res));
  const row = (r) => ({ w: r.w, night: r.night, throwers: r.thr.length, minGap: Math.min(...r.thr.map((q) => q.gap)), minLast: Math.min(...r.thr.map((q) => q.last)), underMax: Math.max(0, ...r.men.map((m) => m.max)), shotUnder: r.shotUnder });
  console.log('V65-TIME ' + JSON.stringify({ cand: res.cand.map(row), live: res.live.map(row) }));
}
