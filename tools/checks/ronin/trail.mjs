// v0.10.1: the blade's red trail never stays on the screen: after any run of strokes, at any look, across nights, it is gone within its life.
import { duel, noLesson } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const fire = (g) => P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = -200; S.lv = -3; return 1; });
async function strokes(g, n, fr = 2) { // n fast strokes back and forth across the ronin, fr frames each
  const v = await g.ev(() => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(330, 170), G.toScreen(560, 300), G.toScreen(330, 300), G.toScreen(560, 170)]; });
  for (let i = 0; i < n; i++) { const a = v[(i % 2) * 2], b = v[(i % 2) * 2 + 1], s = i % 4 < 2 ? 1 : -1; const A = s > 0 ? a : b, B = s > 0 ? b : a; await g.stroke(A.x, A.y, [[0, 0, 0], [fr, B.x - A.x, B.y - A.y]]); await g.frames(1); }
}
export default async function (t) {
  for (const [w, h] of [[1272, 837], [667, 375]]) {
    const g = await duel(t, { w, h }); await noLesson(g); await fire(g);
    let most = 0;
    const v = await g.ev(() => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(330, 170), G.toScreen(560, 300)]; });
    for (let i = 0; i < 30; i++) { await g.stroke(i % 2 ? v[1].x : v[0].x, i % 2 ? v[1].y : v[0].y, [[0, 0, 0], [2, (i % 2 ? -1 : 1) * (v[1].x - v[0].x), (i % 2 ? -1 : 1) * (v[1].y - v[0].y)]]); const q = await P(g, () => geo.btr()); most = Math.max(most, q.keys); }
    await g.frames(30);
    const a = await P(g, () => geo.btr());
    t.ok(`${w}x${h}: thirty fast strokes on the fire side; half a second after, no piece of the red trail is left`, a.live === 0 && a.ahead === 0, JSON.stringify(a));
    t.ok(`${w}x${h}: at no moment do the pieces of more than one stroke exist`, most === 1, `most strokes at once ${most}`);
    // the next night begins on a fresh clock: nothing of the last one's trail may come with it
    await P(g, () => { geo.pickNight(2); E.setScene('play'); return 1; }); await g.frames(2); await fire(g);
    const b = await P(g, () => geo.btr());
    t.ok(`${w}x${h}: a new night starts with none of the last night's trail`, b.n === 0, JSON.stringify(b));
    await strokes(g, 6); await g.frames(30);
    const c = await P(g, () => geo.btr());
    t.ok(`${w}x${h}: strokes on the new night leave nothing after half a second`, c.live === 0 && c.ahead === 0, JSON.stringify(c));
  }
  // each of the seven looks, and a bullet-time stroke on the fire side
  {
    const g = await duel(t, {}); await noLesson(g); await fire(g);
    const left = [];
    for (let lv = -3; lv <= 3; lv++) {
      await P(g, () => { S.bal = arg * 30; S.lv = arg; return 1; }, lv);
      await strokes(g, 8); await g.frames(30);
      const q = await P(g, () => geo.btr()); if (q.live || q.ahead) left.push([lv, q]);
    }
    t.ok('at each of the seven looks, eight fast strokes leave nothing half a second after', !left.length, JSON.stringify(left));
    await fire(g); await P(g, () => { S.focus = 1; return 1; });
    const v = await g.ev(() => window.__engine.game.scenes.play.geo.toScreen(437, 120)); await g.tap(v.x, v.y);
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.pk && S.pk.ph === 'draw'; }, 60);
    await strokes(g, 3, 6);
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 600); await g.frames(30);
    const b = await P(g, () => geo.btr());
    t.ok('after bullet time and its replay, nothing of the red trail is left', b.live === 0 && b.ahead === 0, JSON.stringify(b));
  }
  // a 120 Hz screen: the same thirty strokes in frames of 1/120 s
  {
    const g = await duel(t, { w: 1272, h: 837 }); await noLesson(g); await fire(g);
    const r = await g.ev(() => {
      const E = window.__engine, P = E.game.scenes.play, G = P.geo, a = G.toScreen(330, 170), b = G.toScreen(560, 300), tick = () => { E._tick(1 / 120); };
      let most = 0;
      for (let i = 0; i < 30; i++) {
        const A = i % 2 ? b : a, B = i % 2 ? a : b;
        window.__replay.fire('down', A.x, A.y, 1); tick();
        for (let k = 1; k <= 4; k++) { window.__replay.fire('move', A.x + (B.x - A.x) * k / 4, A.y + (B.y - A.y) * k / 4, 1); tick(); most = Math.max(most, G.btr().keys); }
        window.__replay.fire('up', B.x, B.y, 1); tick(); tick();
      }
      for (let i = 0; i < 60; i++) tick();
      return { most, end: G.btr() };
    });
    t.ok('at 120 Hz, thirty fast strokes: one stroke\'s pieces at a time, and none half a second after', r.most === 1 && r.end.live === 0 && r.end.ahead === 0, JSON.stringify(r));
  }
}
