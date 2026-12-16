// v0.37.2 (prd-v0.37 "after the verifier", items 2, 3 and 5): the first lesson's steps 2 and 5, by real strokes and taps.
// 2. The swordsman stands so his whole blade is in clear air between him and the ronin (his brush too), with room for a thumb's stroke across it that
//    touches neither figure, at 667x375, 844x390 and 874x402; he is inside the view.
// 3. The blade step cannot be held: a strike on his hand before the blade has stopped a stroke is a try (three move on), a blade stopped again is a try,
//    and once it has stopped one, a strike on his hand passes as a cut round it does.
// 5. The shuriken step: after lesson.hint[0] s, or lesson.hint[1] taps elsewhere, the line names the shuriken; the tap on it still begins bullet time.
// Set up by hand (said): a fresh save, night 1 picked and the lesson entered as the road's first tap does, each step reached by geo.lessonGo(i).
import { tap, line, scr } from './_verify-v65-kit.mjs';
import { tapShu } from './_kit.mjs';

async function at(t, i, w = 874, h = 402) {
  const g = await t.boot({ slug: 'ronin', w, h });
  await g.ev(() => { const E = window.__engine; E.game.scenes.play.geo.pickNight(1); E.setScene('play', { lesson: true, story: true }); return 1; });
  await g.until(() => window.__engine.game.scenes.play.geo.art().nin.ok, 900);
  await g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return l && l.i === 0 && !l.busy; }, 600);
  await g.ev((i) => { window.__engine.game.scenes.play.geo.lessonGo(i); return 1; }, i); await g.until((i) => { const l = window.__engine.game.scenes.play.geo.lesson(); return l && l.i === i && !l.busy; }, 600, i);
  await g.frames(40);
  g.S = (fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
  g.L = () => g.S(() => { const l = geo.lesson(); return { ...l, pk: S.pk && S.pk.ph, d: S.disarms, k: S.kills, x: S.exposures || 0 }; });
  g.free = () => g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return !l || !l.busy; }, 600);
  return g;
}
const hand = async (g) => { const m = await g.S(() => { const e = S.fighters.find((f) => !f.dead && !f.disarmed); return e ? geo.handW(e) : null; }); if (!m) return false; const a = await scr(g, m[0] - 12, m[1] - 14), b = await scr(g, m[0] + 12, m[1] + 14); await line(g, [a.x, a.y], [b.x, b.y], 3); await g.frames(25); await g.free(); await g.frames(5); return true; };
const blade = async (g, u = 0.7) => { const s = await g.S(() => { const e = S.fighters.find((f) => !f.dead && !f.disarmed), st = geo.steelEdges(e).map((q) => q.s), xs = st.flatMap((q) => [[q[0], q[1]], [q[2], q[3]]]).sort((p, q) => p[0] - q[0]); return [xs[xs.length - 1], xs[0]]; });
  const p = [s[0][0] + (s[1][0] - s[0][0]) * u, s[0][1] + (s[1][1] - s[0][1]) * u], a = await scr(g, p[0], p[1] - 18), b = await scr(g, p[0], p[1] + 18); await line(g, [a.x, a.y], [b.x, b.y], 3); await g.frames(25); await g.free(); await g.frames(5); };

export default async function (t) {
  // 2. the layout, at three sizes: stage units, measured on the live frame's own figures
  for (const [w, h] of [[667, 375], [844, 390], [874, 402]]) {
    const g = await at(t, 1, w, h);
    const r = await g.S(() => {
      const v = P.view, e = S.lesson.e, VR = (E.w - v.ox) / v.s, VL = -v.ox / v.s, c = document.createElement('canvas'); c.width = 900; c.height = 420; const x = c.getContext('2d'); geo.ronSil(x);
      const d = x.getImageData(0, 0, 900, 420).data, ron = []; for (let j = 0; j < 420; j += 2) for (let i = 0; i < 900; i += 2) if (d[(j * 900 + i) * 4 + 3] > 40) ron.push([i, j]);
      const G = S.rn.g; for (let k = 0; k <= 20; k++) ron.push([G.H[0] + Math.cos(G.al) * 82 * k / 20, G.H[1] + Math.sin(G.al) * 82 * k / 20]); // his own brush
      const body = geo.paintPts(e, 400), dm = (pts, q) => Math.min(...pts.map((p) => Math.hypot(p[0] - q[0], p[1] - q[1])));
      const st = geo.steelEdges(e).map((q) => q.s), ends = st.flatMap((q) => [[q[0], q[1]], [q[2], q[3]]]).sort((a, b) => a[0] - b[0]), tip = ends[0], fist = ends[ends.length - 1];
      const room = []; for (let u = 0.2; u <= 1.001; u += 0.05) { const p = [fist[0] + (tip[0] - fist[0]) * u, fist[1] + (tip[1] - fist[1]) * u]; let m = 1e9; for (let k = -30; k <= 30; k += 3) { const q = [p[0], p[1] + k]; m = Math.min(m, dm(ron, q), dm(body, q)); } room.push(+m.toFixed(1)); }
      const bl = []; for (let u = 0.2; u <= 1.001; u += 0.1) bl.push(dm(ron, [fist[0] + (tip[0] - fist[0]) * u, fist[1] + (tip[1] - fist[1]) * u]));
      return { VL, VR, tip, fist, room: Math.max(...room), bladeToRonin: +Math.min(...bl).toFixed(1), bodyX: [Math.min(...body.map((p) => p[0])), Math.max(...body.map((p) => p[0]))], ronMax: Math.max(...ron.map((p) => p[0])) };
    });
    t.ok(`${w}x${h}: the swordsman's whole blade is in clear air, at least 40 units from the ronin and his brush, and tip-to-fist lies between the two men`, r.bladeToRonin >= 40 && r.tip[0] > r.ronMax && r.fist[0] > r.tip[0], JSON.stringify(r));
    t.ok(`${w}x${h}: a thumb's stroke, 60 units across the blade somewhere along it, touches neither figure by 25 units or more`, r.room >= 25, JSON.stringify(r));
    t.ok(`${w}x${h}: he stands inside the view`, r.bodyX[0] >= r.VL && r.bodyX[1] <= r.VR - 10, JSON.stringify(r));
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 3. the blade step cannot be held
  { const g = await at(t, 1), seq = [];
    for (let k = 0; k < 4; k++) { await hand(g); seq.push(await g.L()); if (seq[k].i !== 1) break; }
    t.ok(`strikes on his hand before the blade has stopped a stroke: the first two are answered (NOW STRIKE HIS BLADE.), the third moves on (steps ${seq.map((s) => s.i).join(',')})`, seq[0].i === 1 && seq[1].i === 1 && (seq[2].i === 2 || seq[2].busy), JSON.stringify(seq.map((s) => [s.i, s.line, s.d])));
    await g.until(() => window.__engine.game.scenes.play.geo.lesson().i === 2, 300); t.eq('and the lesson is at step 3 then', (await g.L()).i, 2);
    t.eq('hand strikes: no console errors', g.errors(), []); await g.close(); }
  { const g = await at(t, 1); await blade(g); await g.until(() => window.__engine.game.scenes.play.geo.lesson().line === 'GO ROUND IT.', 600); await g.frames(5);
    const a = await g.L(); await hand(g); await g.until(() => window.__engine.game.scenes.play.geo.lesson().i === 2, 400);
    t.ok(`after the blade has stopped a stroke, a strike on his hand passes the step (was step ${a.i}, ${a.line}; hearts untouched)`, a.i === 1 && (await g.L()).i === 2 && (await g.S(() => S.lives)) === 3, JSON.stringify(await g.L()));
    await g.close(); }
  { const g = await at(t, 1), seq = [];
    for (let k = 0; k < 5; k++) { await blade(g); await g.frames(120); seq.push((await g.L()).i); if (seq[k] !== 1) break; await g.until(() => !window.__engine.game.scenes.play.geo.lesson().busy, 400); }
    t.ok(`the blade stopping a stroke again and again does not hold him either (steps ${seq.join(',')})`, seq[seq.length - 1] === 2 && seq.length <= 5, JSON.stringify(seq));
    await g.close(); }

  // 5. the shuriken step: named after a few seconds, or a few taps elsewhere; still passed only by a tap on it
  { const g = await at(t, 4); await g.until(() => window.__engine.game.scenes.play.geo.lesson().line === 'SIX MARKS FILL THE STAR. NOW TAP IT.', 300);
    await g.until(() => { const P = window.__engine.game.scenes.play; return P.state.fighters.length && P.state.fighters.every((f) => f.held || f.dead || f.disarmed); }, 900);
    const a = await g.L(); await g.frames(60 * 3); const b = await g.L(); await g.frames(60 * 4); const c = await g.L();
    t.ok(`step 5, nobody finds it: not named at first (${a.line}), not at 3 s, named by 7 s (${c.line}); still step 5, nothing begun`, !a.hint && !b.hint && c.hint && c.line === 'THE SHURIKEN, TOP LEFT.' && c.i === 4 && !c.pk, JSON.stringify([a, b, c]));
    await tap(g, 400, 200); await g.frames(10); const d = await g.L();
    t.ok('a tap elsewhere after the hint still does nothing', d.i === 4 && !d.pk, JSON.stringify(d));
    await tapShu(g); await g.frames(4); const e = await g.L();
    t.ok('and a tap on the shuriken still begins bullet time', e.pk === 'in', JSON.stringify(e));
    t.eq('step 5 hint: no console errors', g.errors(), []); await g.close(); }
  { const g = await at(t, 4); await g.until(() => { const P = window.__engine.game.scenes.play; return P.state.fighters.length && P.state.fighters.every((f) => f.held || f.dead || f.disarmed); }, 900);
    await g.frames(30); const a = await g.L();
    for (let k = 0; k < 3; k++) await tap(g, 250 + 90 * k, 120 + 40 * k, { hold: 2 });
    await g.frames(5); const b = await g.L();
    t.ok(`step 5: three taps elsewhere name the shuriken at once (before ${a.hint}, after ${b.hint}: ${b.line})`, !a.hint && b.hint && b.line === 'THE SHURIKEN, TOP LEFT.' && b.i === 4 && !b.pk, JSON.stringify([a, b]));
    await g.close(); }
}
