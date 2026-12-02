// The end card (v0.11): two buttons, "again" bottom right and "journey" bottom left, 44 px, inside the safe area; a touch anywhere else does nothing.
import { duel, S } from './_kit.mjs';
import { startNight } from './_road.mjs';

const scene = (g) => g.ev(() => window.__engine.sceneName);
async function endCard(g) {
  await g.ev(() => { window.__engine.game.scenes.play.state.clock = 0.02; });
  await g.until(() => window.__engine.game.scenes.play.state.over, 120);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.now - S.overAt > window.__engine.game.TUNING.over.wait; }, 900); // v0.4 B: the ending plays first
  await g.frames(2);
}
const rects = (g) => g.ev(() => { const E = window.__engine, P = E.game.scenes.play; return { j: P.menuRect(E), a: P.againRect(E), w: E.w, h: E.h, safe: E.safe }; });
const inside = (r, sc) => r.h >= 44 && r.w >= 44 && r.x >= sc.safe.left && r.y >= sc.safe.top && r.x + r.w <= sc.w - sc.safe.right && r.y + r.h <= sc.h - sc.safe.bottom;

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    await endCard(g);
    const R = await rects(g);
    t.ok(`${w}x${h}: "again" and "journey" are 44 px, inside the safe area, apart`, inside(R.j, R) && inside(R.a, R) && R.j.x + R.j.w < R.a.x, JSON.stringify(R));
    await g.tap(R.j.x + R.j.w / 2, R.j.y + R.j.h / 2); await g.frames(3);
    t.eq(`${w}x${h}: a tap on "journey" goes to the journey (v0.6)`, await scene(g), 'journey');
    await g.frames(20); await startNight(g, await g.ev(() => window.__engine.game.scenes.journey.last)); // v0.13: a tap on the stop he stands at
    t.eq(`${w}x${h}: from the journey, a tap on his stop begins a new night`, await scene(g), 'play');
    await g.close();

    const g2 = await duel(t, { w, h });
    await endCard(g2);
    await g2.tap(w / 2, 100); await g2.frames(3);
    await g2.tap(R.j.x + R.j.w + 40, R.j.y + R.j.h / 2); await g2.frames(3);
    t.ok(`${w}x${h}: a tap elsewhere, or beside a button, does nothing (v0.11)`, (await scene(g2)) === 'play' && (await S(g2, (S) => S.over)), await scene(g2));
    await g2.tap(R.a.x + R.a.w / 2, R.a.y + R.a.h / 2); await g2.frames(3);
    t.ok(`${w}x${h}: a tap on "again" goes again`, (await scene(g2)) === 'play' && !(await S(g2, (S) => S.over)), await scene(g2));
    await g2.close();
  }
}
