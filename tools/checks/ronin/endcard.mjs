// The end card: a tap anywhere else goes again; a small menu button (44 px, inside the safe area, clear of "tap to go again") goes back to the menu.
import { duel, S } from './_kit.mjs';

const scene = (g) => g.ev(() => window.__engine.sceneName);
async function endCard(g) {
  await g.ev(() => { window.__engine.game.scenes.play.state.clock = 0.02; });
  await g.until(() => window.__engine.game.scenes.play.state.over, 120);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.now - S.overAt > window.__engine.game.TUNING.over.wait; }, 900); // v0.4 B: the ending plays first
  await g.frames(2);
}

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    await endCard(g);
    const r = await g.ev(() => { const P = window.__engine.game.scenes.play; return P.menuRect(window.__engine); });
    const sc = await g.ev(() => { const E = window.__engine; return { w: E.w, h: E.h, safe: E.safe }; });
    t.ok(`${w}x${h}: the menu button is 44 px, inside the safe area`, r.h >= 44 && r.w >= 44 && r.x >= sc.safe.left && r.y >= sc.safe.top && r.x + r.w <= sc.w - sc.safe.right && r.y + r.h <= sc.h - sc.safe.bottom, JSON.stringify({ r, sc }));
    const tx = await g.ev(() => { const P = window.__engine.game.scenes.play, a = P.geo.toScreen(437 - 80, 282 - 14), b = P.geo.toScreen(437 + 80, 282 + 14); return { x0: a.x, x1: b.x, y0: a.y, y1: b.y }; });
    const rb = await g.ev(() => { const P = window.__engine.game.scenes.play; return P.menuRect(window.__engine); });
    t.ok(`${w}x${h}: the menu button does not overlap "tap to go again"`, rb.x + rb.w < tx.x0 || rb.x > tx.x1 || rb.y + rb.h < tx.y0 || rb.y > tx.y1, JSON.stringify({ rb, tx }));
    await g.tap(rb.x + rb.w / 2, rb.y + rb.h / 2); await g.frames(3);
    t.eq(`${w}x${h}: a tap on the menu button goes to the journey (v0.6)`, await scene(g), 'journey');
    await g.frames(20); await g.tap(w / 2, h / 2); await g.until(() => window.__engine.sceneName !== 'journey', 90); // v0.9 B: he leaps there first
    t.eq(`${w}x${h}: from the journey, a tap on a rooftop begins a new night`, await scene(g), 'play');
    await g.close();

    const g2 = await duel(t, { w, h });
    await endCard(g2);
    const rb2 = await g2.ev(() => { const P = window.__engine.game.scenes.play; return P.menuRect(window.__engine); });
    await g2.tap(w / 2, 100); await g2.frames(3);
    t.ok(`${w}x${h}: a tap elsewhere goes again`, (await scene(g2)) === 'play' && !(await S(g2, (S) => S.over)), await scene(g2));
    await endCard(g2);
    await g2.tap(rb2.x + rb2.w + 40, rb2.y + rb2.h / 2); await g2.frames(3);
    t.eq(`${w}x${h}: a tap beside the menu button goes again`, await scene(g2), 'play');
    await g2.close();
  }
}
