// v0.9 Step A, the end of a stroke: when the finger lifts the blade stays where it left it, a flick carries on along its own line, the follow
// painting is never shown (after a cut or a parry), and a stroke begun in the hold or the return cuts on the frame it crosses a fighter.
import { duel, put, shape, mid, into, outside, S } from './_kit.mjs';

const BLADE = 82;
// the painted ronin's grip, blade angle, tip and painting, and his mode
const ron = (g) => S(g, (S, T, P) => { const r = P.geo.ron(); return r && { p: r.p, H: r.H, al: r.al, mode: S.rn.mode }; });
const tip = (r) => [r.H[0] + Math.cos(r.al) * BLADE, r.H[1] + Math.sin(r.al) * BLADE];
const dA = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const deg = (r) => r * 180 / Math.PI;
// every frame's painting and mode, logged from the page's own frame loop
const watch = (g) => g.ev(() => {
  const P = window.__engine.game.scenes.play, log = window.__poses = [];
  const raf = window.requestAnimationFrame, f = () => { const R = P.state && P.state.rn; if (R && R.g) log.push(R.g.p + ':' + R.mode); raf(f); };
  raf(f); return 1;
});
const toScr = (g, p) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p);
// a thumb from a to b in n frames, then still for rest frames, the finger down throughout; returns the screen point it ends on
async function drag(g, a, b, n, rest = 0) {
  const A = await toScr(g, a), B = await toScr(g, b);
  await g.down(A.x, A.y);
  for (let k = 1; k <= n; k++) { await g.frames(1); await g.move(A.x + (B.x - A.x) * k / n, A.y + (B.y - A.y) * k / n); }
  await g.frames(1 + rest);
  return B;
}

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    await watch(g);
    // 1. a slow stroke that stops: high, level and low, on both sides; a tenth of a second after the lift the blade has not moved
    const worst = { a: 0, d: 0, at: '' };
    for (const side of [1, -1]) for (const [y0, y1, name] of [[300, 150, 'high'], [200, 250, 'level'], [170, 300, 'low']]) {
      const a = [437 + side * 70, y0], b = [437 + side * 165, y1];
      const B = await drag(g, a, b, 18, 8);
      const r0 = await ron(g); await g.up(B.x, B.y); await g.frames(6); const r1 = await ron(g);
      const da = Math.abs(deg(dA(r1.al, r0.al))), dt = Math.hypot(tip(r1)[0] - tip(r0)[0], tip(r1)[1] - tip(r0)[1]);
      if (da > worst.a || dt > worst.d) Object.assign(worst, { a: Math.max(worst.a, da), d: Math.max(worst.d, dt), at: `${name} ${side > 0 ? 'right' : 'left'}: ${r0.p}/${r1.p} ${r1.mode}` });
      if (r1.mode !== 'release' || r1.p !== r0.p) worst.bad = `${name} ${side}: ${r0.p}:${r0.mode} then ${r1.p}:${r1.mode}`;
      await g.frames(40);
    }
    t.ok(`${w}x${h}: a stroke that stops: 0.1 s after the lift the blade is where it was (within 2 degrees, 3 units), in the cut's own pose`, worst.a <= 2 && worst.d <= 3 && !worst.bad, JSON.stringify(worst));

    // 2. a flick: lifted while still moving fast, the blade carries on the way it was turning, never back against it
    const fl = [];
    for (const [a, b] of [[[480, 300], [640, 170]], [[400, 170], [230, 290]], [[470, 230], [650, 230]]]) {
      const A = await toScr(g, a), B = await toScr(g, b);
      await g.down(A.x, A.y);
      const als = [];
      for (let k = 1; k <= 4; k++) { await g.frames(1); await g.move(A.x + (B.x - A.x) * k / 4, A.y + (B.y - A.y) * k / 4); als.push((await ron(g)).al); }
      await g.frames(1); const r0 = await ron(g); als.push(r0.al); await g.up(B.x, B.y);
      const turn = Math.sign(dA(als[als.length - 1], als[als.length - 3]));
      let against = 0, last = r0.al, r1 = r0;
      for (let k = 0; k < 13; k++) { await g.frames(1); r1 = await ron(g); if (Math.sign(dA(r1.al, last)) === -turn && Math.abs(dA(r1.al, last)) > 0.002) against++; last = r1.al; }
      const dir = [b[0] - a[0], b[1] - a[1]], t0 = tip(r0), t1 = tip(r1), along = ((t1[0] - t0[0]) * dir[0] + (t1[1] - t0[1]) * dir[1]) / Math.hypot(...dir);
      fl.push({ along: +along.toFixed(1), turned: +deg(dA(r1.al, r0.al)).toFixed(1), turn, against, mode: r1.mode });
      await g.frames(40);
    }
    t.ok(`${w}x${h}: a flick ends further along its own line and never turns against it`, fl.every((q) => q.along > 4 && q.against === 0 && Math.sign(q.turned) !== -q.turn && q.mode === 'release'), JSON.stringify(fl));

    // 3 (a parry): his swing meets a swordsman's blade; afterwards the follow painting is never drawn, and he holds, then goes back to guard
    const id = await put(g, { kit: 'slash', dx: 120, tell: 0.75 });
    const sw = await shape(g, id, 'sword'), body = await shape(g, id, 'body');
    await into(g, outside(body, mid(sw), 45), mid(sw), 10, 3);
    await g.frames(60);
    const pr = await S(g, (S) => ({ parries: S.parries, mode: S.rn.mode }));
    const log = await g.ev(() => window.__poses);
    t.ok(`${w}x${h}: the follow painting is never drawn after a cut or a parry; he holds, then is back on guard`, pr.parries === 1 && log.length > 300 && !log.some((q) => q.startsWith('follow')) && log.some((q) => q === 'across:release') && pr.mode === 'ready',
      JSON.stringify({ pr, seen: [...new Set(log)] }));
    await S(g, (S) => { S.fighters = []; S.rn.exp = 0; S.lives = 3; return 1; });

    // 4. never busy: a stroke begun in the hold, and one in the return, cuts a ninja on the same frame as one begun from guard
    const res = [];
    for (const wait of [null, 3, 22]) {
      let m = 'ready';
      if (wait != null) { const B = await drag(g, [470, 290], [620, 160], 6); await g.up(B.x, B.y); await g.frames(wait); m = (await ron(g)).mode; }
      const nid = await put(g, { kit: 'throw', dx: -150 });
      const c = mid(await shape(g, nid, 'body')), A = await toScr(g, [c[0] - 4, c[1] - 70]), C = await toScr(g, [c[0] + 4, c[1] + 20]);
      await g.down(A.x, A.y);
      let at = -1;
      for (let k = 1; k <= 6 && at < 0; k++) { await g.frames(1); await g.move(A.x + (C.x - A.x) * k / 6, A.y + (C.y - A.y) * k / 6); await g.frames(1); if (await S(g, (S) => S.fighters.some((f) => f.dead))) at = k; }
      await g.up(C.x, C.y); await g.frames(30);
      res.push({ wait, m, at });
      await S(g, (S) => { S.fighters = []; return 1; });
    }
    t.ok(`${w}x${h}: a stroke begun in the hold or the return cuts on the same frame as one begun from guard`, res[1].m === 'release' && res[2].m === 'release' && res[0].at > 0 && res.every((r) => r.at === res[0].at), JSON.stringify(res));
    await g.close();
  }
}
