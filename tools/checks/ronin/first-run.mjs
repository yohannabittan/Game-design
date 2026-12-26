// Verifier, v43: the first run from the new title, and the title on several saves. Real taps throughout; set up directly: the saves, and the
// hermitage's images blocked by the browser.
import { tapRoof1 } from './_lesson-kit.mjs';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, M = E.game.scenes.menu, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const ready = (g) => g.until(() => { const E = window.__engine; return E.sceneName === 'menu' && E.game.scenes.menu.ready(E); }, 900);

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    // 1. a fresh save: the title is his home with a blank scroll for each night (seven, v0.42) and the brush; the corner buttons do their jobs and do not begin; a tap
    // on a scroll begins; the lesson comes, runs to its end and night 1 follows
    {
      const g = await t.boot({ slug: 'ronin', w, h });
      t.ok(`${w}x${h} fresh: the title gets ready`, await ready(g));
      t.eq(`${w}x${h} fresh: his home, seven blank scrolls, the brush in his hand, no memories counted`, await P(g, () => [M.home, M.scrolls, M.held, M.shown]), [true, [null, null, null, null, null, null, null], 'brush', 0]);
      const sb = await P(g, () => M.soundRect(E)); const m0 = await P(g, () => E.audio.muted);
      await g.tap(sb.x + sb.w / 2, sb.y + sb.h / 2); await g.frames(3);
      t.eq(`${w}x${h} fresh: the sound button toggles sound and the title stays`, await P(g, () => [E.audio.muted, E.sceneName]), [!m0, 'menu']);
      await g.tap(sb.x + sb.w / 2, sb.y + sb.h / 2); await g.frames(3);
      const sp = await P(g, () => M.scrollPt(1, E));
      await g.tap(sp.x, sp.y); await g.frames(10);
      const sc = await P(g, () => E.sceneName);
      t.ok(`${w}x${h} fresh: a tap on a scroll begins (leaves the title)`, sc !== 'menu', sc);
      // the way in: follow the journey's own start until the lesson is running
      const lessonOn = await g.until(() => { const E = window.__engine, S = E.game.scenes.play.state; return E.sceneName === 'play' && !!(S && S.lesson); }, 900);
      if (!lessonOn) { const J = await P(g, () => ({ sc: E.sceneName, j: !!E.game.scenes.journey })); await tapRoof1(g); t.ok(`${w}x${h} fresh: the lesson begins from night 1's stop on the road`, await g.until(() => { const E = window.__engine, S = E.game.scenes.play.state; return E.sceneName === 'play' && !!(S && S.lesson); }, 1200), JSON.stringify(J)); }
      else t.ok(`${w}x${h} fresh: the lesson begins`, true);
      // the lesson skipped with its own button (counts as done): night 1 follows, played the player's way
      await g.frames(30); const r = await P(g, () => ({ x: E.w - 82 - E.safe.right, y: E.safe.top + 6, w: 72, h: 44 })); // the lesson's skip button, top right
      await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(10);
      t.eq(`${w}x${h} fresh: after the lesson, night 1 runs and the lesson is marked done`, await P(g, () => [E.sceneName, !!S.lesson, S.night.id, E.save.get('lessonDone')]), ['play', false, 1, true]);
      t.eq(`${w}x${h} fresh: no console errors`, g.errors(), []);
      await g.close();
    }
    // 2. a save with a night cleared but no seal (a version-3 best that came with no seal): the title draws, and says what it hangs
    {
      const g = await t.boot({ slug: 'ronin', w, h, raw: { __v: 3, data: { best: 900, bestBT: 2 } } });
      await ready(g);
      t.eq(`${w}x${h} a best with no seal on night 4: the title hangs scrolls without error`, [await P(g, () => [M.home, M.scrolls]), g.errors()], [[true, [null, null, null, null, null, null, null]], []]);
      await g.close();
    }
    // 3. the hermitage's images blocked: the rooftop title, and it still begins
    {
      const g = await t.boot({ slug: 'ronin', w, h, raw: { __v: 11, data: { lessonDone: true, dawnSeen: true, nights: { 1: { best: 5, seals: { earth: 'earth' } } } } } });
      await g.page.route('**/assets/hermitage-*.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' }));
      await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine);
      const ok = await ready(g);
      t.eq(`${w}x${h} blocked: the title is ready, and is the rooftop (no home, no scrolls)`, [ok, await P(g, () => [M.home, M.scrolls])], [true, [false, null]]);
      await g.tap(w / 2, h / 2 - 40); await g.frames(10);
      t.ok(`${w}x${h} blocked: a tap begins`, await P(g, () => E.sceneName !== 'menu'));
      await g.close();
    }
  }
}
