// Verifier, v0.9 B: the leap on the journey, pushed as a careless thumb would: taps of every kind during the trip, a tap on the frame it starts and ends,
// leaving and coming back, a resize mid-trip, the release channel, and the next visit after a night.
import { noLesson } from './_kit.mjs';

const ready = async (g) => { await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); };
const roof = (g, i) => g.ev((i) => { const E = window.__engine, s = Math.min(E.w / 874, E.h / 402), ox = (E.w - 874 * s) / 2, oy = (E.h - 402 * s) / 2, J = [[122, 300], [304, 262], [486, 222], [668, 184]][i]; return [J[0] * s + ox, (J[1] - 98) * s + oy]; }, i);
const st = (g) => g.ev(() => { const E = window.__engine, J = E.game.scenes.journey, P = E.game.scenes.play.state; return { sc: E.sceneName, trip: J.trip ? [J.trip.to, +J.trip.t.toFixed(3), +J.trip.dur.toFixed(3)] : null, night: E.sceneName === 'play' ? P.night.id : null, lesson: E.sceneName === 'play' ? !!P.lesson : null, last: E.save.get('last', 0) }; });
async function open(t, { w = 844, h = 390, last = 4, rel = false, lesson = false } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h });
  await ready(g); if (!lesson) await noLesson(g);
  await g.ev(([l, r]) => { const E = window.__engine; if (l) E.save.set('last', l); if (r) E.channel = 'release'; }, [last, rel]);
  await g.tap(w / 2, h / 2); await g.frames(15);
  return g;
}
const fresh = (g, last) => g.ev((l) => { const E = window.__engine; E.save.set('last', l); E.setScene('journey'); }, last).then(() => g.frames(15));

export default async function (t) {
  const g = await open(t, { last: 1 });
  // triple tap on the same far rooftop, one frame apart: first starts, second skips, third lands in the night (a tap there must not crash or restart)
  { const [x, y] = await roof(g, 3); await g.down(x, y); await g.frames(1); await g.up(x, y); await g.frames(1);
    await g.down(x, y); await g.frames(1); await g.up(x, y); await g.frames(1);
    await g.down(x, y); await g.frames(1); await g.up(x, y); await g.frames(5);
    const s = await st(g); t.ok('triple tap on rooftop 4: night 4 plays, once', s.sc === 'play' && s.night === 4 && s.last === 4, JSON.stringify(s)); }
  // a tap on the exact frame the trip ends, and one frame before and after
  for (const off of [-2, -1, 0, 1]) {
    await fresh(g, 1); const [x, y] = await roof(g, 2); await g.down(x, y); await g.frames(1); await g.up(x, y);
    const dur = (await st(g)).trip[2], n = Math.round(dur * 60) + off - 1; await g.frames(Math.max(0, n));
    const [bx, by] = await roof(g, 0); await g.down(bx, by); await g.frames(1); await g.up(bx, by); await g.frames(4);
    const s = await st(g); t.ok(`tap at trip end ${off}: night 3 (never 1), nothing stuck`, s.sc === 'play' && s.night === 3, JSON.stringify(s));
  }
  // back to the title mid-trip is not possible except through skip; a scene change by other means and return leaves no ghost trip
  { await fresh(g, 1); const [x, y] = await roof(g, 3); await g.tap(x, y); await g.frames(5);
    await g.ev(() => window.__engine.setScene('menu')); await g.frames(5); await g.ev(() => window.__engine.setScene('journey')); await g.frames(90);
    const s = await st(g); t.ok('leave mid-trip and return: still on the journey, no trip, no night starts', s.sc === 'journey' && !s.trip, JSON.stringify(s)); }
  // resize mid-trip
  { await fresh(g, 1); const [x, y] = await roof(g, 3); await g.tap(x, y); await g.frames(8);
    await g.page.setViewportSize({ width: 667, height: 375 }); await g.ev(() => window.__engine.resize()); await g.frames(3);
    const mid = await st(g); await g.until(() => window.__engine.sceneName === 'play', 90); const s = await st(g);
    t.ok('resize mid-trip: the trip carries on to night 4', mid.trip && s.sc === 'play' && s.night === 4, JSON.stringify([mid, s]));
    await g.page.setViewportSize({ width: 844, height: 390 }); await g.ev(() => window.__engine.resize()); await g.frames(3); }
  // a tap on a locked-in dev rooftop: lesson button / back / sky during a trip; each skip begins the trip's night only
  for (const where of ['back', 'sky', 'same', 'lesson']) {
    await fresh(g, 4); const [x, y] = await roof(g, 0); await g.tap(x, y); await g.frames(6);
    const p = where === 'back' ? [30, 25] : where === 'sky' ? [430, 12] : where === 'same' ? [x, y] : await g.ev(() => { const r = window.__engine.game.scenes.play.geo.jLesson(window.__engine); return [r.x + 5, r.y + 5]; });
    await g.down(p[0], p[1]); await g.frames(1); await g.up(p[0], p[1]); await g.frames(2);
    const s = await st(g); t.ok(`second tap on ${where}: night 1 begins (lesson state as save says)`, s.sc === 'play' && s.night === 1 && s.lesson === false, JSON.stringify(s));
  }
  // after a night ends and menu returns: he stands on that night and the next tap behaves
  { await fresh(g, 4); const [x, y] = await roof(g, 1); await g.tap(x, y); await g.until(() => window.__engine.sceneName === 'play', 90); await g.frames(10);
    await g.ev(() => { window.__engine.setScene('journey'); }); await g.frames(15);
    const a = await st(g); const [x2, y2] = await roof(g, 3); await g.tap(x2, y2); const b = await st(g);
    t.ok('back on the journey after night 2: his place is 2, a tap on 4 sends him from 2 to 4', a.last === 2 && b.trip && b.trip[0] === 3, JSON.stringify([a, b]));
    const f = await g.ev(() => { const P = window.__engine.game.scenes.journey.trip; return [P.from, P.to]; }); t.ok('trip is from 2 (index 1)', f[0] === 1 && f[1] === 3, JSON.stringify(f));
    await g.until(() => window.__engine.sceneName === 'play', 90); }
  // a huge frame time (hidden tab) does not start the night twice or crash
  { await fresh(g, 1); const [x, y] = await roof(g, 3); await g.tap(x, y); await g.ev(() => { const J = window.__engine.game.scenes.journey; J.update(5, window.__engine); }); await g.frames(3);
    const s = await st(g); t.ok('a 5 s frame ends the trip into night 4', s.sc === 'play' && s.night === 4, JSON.stringify(s)); }
  t.eq('no console errors', g.errors(), []);
  await g.close();
  // release channel: with only night 1 open, from rooftop 1 the locked rooftops do nothing, also mid-nothing; a skip never opens a locked night
  { const r = await open(t, { last: 1, rel: true });
    for (const i of [1, 2, 3]) { const [x, y] = await roof(r, i); await r.tap(x, y); await r.tap(x, y); }
    await r.frames(90); const s = await st(r); t.ok('release: locked rooftops (double taps) do nothing', s.sc === 'journey' && !s.trip, JSON.stringify(s));
    // release with last pointing at a locked night (corrupt save): tapping night 1 still works
    await fresh(r, 3); const [x, y] = await roof(r, 0); await r.tap(x, y); await r.until(() => window.__engine.sceneName === 'play', 90);
    const s2 = await st(r); t.ok('release, standing on a locked night: night 1 still starts', s2.sc === 'play' && s2.night === 1, JSON.stringify(s2));
    t.eq('release: no console errors', r.errors(), []); await r.close(); }
  // a fresh save: night 1 then lesson, skip in the lesson, then the journey again
  { const f = await open(t, { last: 0, lesson: true }); const [x, y] = await roof(f, 0); await f.tap(x, y); await f.until(() => window.__engine.sceneName === 'play', 90);
    const s = await st(f); t.ok('fresh save: night 1 gets the lesson after the trip', s.sc === 'play' && s.lesson === true, JSON.stringify(s));
    await f.ev(() => { window.__engine.save.set('lessonDone', true); window.__engine.setScene('journey'); }); await f.frames(15);
    const [x2, y2] = await roof(f, 2); await f.tap(x2, y2); const s2 = await st(f); await f.until(() => window.__engine.sceneName === 'play', 90); const s3 = await st(f);
    t.ok('then the journey again: a trip from 1 to 3 and night 3', s2.trip && s3.night === 3, JSON.stringify([s2, s3])); await f.close(); }
}
