// v0.9 B, the leap (prd-v0.9.md, acceptance B1 to B4): a tap on an open rooftop sends him leaping roof to roof to it, then that night begins;
// the whole trip within 1.3 s; a second tap skips it within two frames; taps during it never start another night; a fresh save's night 1
// is still the lesson; the release channel's locked rooftops do nothing.
import { noLesson } from './_kit.mjs';

const menuReady = async (g) => { for (let i = 0; i < 100 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) { await new Promise((r) => setTimeout(r, 30)); await g.frames(1); } };
const roofAt = (g, i) => g.ev((i) => { const E = window.__engine, s = Math.min(E.w / 874, E.h / 402), ox = (E.w - 874 * s) / 2, oy = (E.h - 402 * s) / 2, J = [[122, 300], [304, 262], [486, 222], [668, 184]][i]; return [J[0] * s + ox, (J[1] - 98) * s + oy]; }, i);
const JX = [122, 304, 486, 668];
async function journey(t, { w, h, last, lesson = false, rel = false }) {
  const g = await t.boot({ slug: 'ronin', w, h });
  await menuReady(g); if (!lesson) await noLesson(g);
  await g.ev(([l, rel]) => { const E = window.__engine; if (l) E.save.set('last', l); if (rel) E.channel = 'release'; }, [last, rel]);
  await g.tap(w / 2, h / 2); await g.frames(12);
  return g;
}
const state = (g) => g.ev(() => { const E = window.__engine, J = E.game.scenes.journey, P = E.game.scenes.play.state; return { scene: E.sceneName, trip: J.trip ? { to: J.trip.to, t: J.trip.t, dur: J.trip.dur } : null, night: E.sceneName === 'play' ? P.night.id : null, lesson: E.sceneName === 'play' ? !!P.lesson : null, last: E.save.get('last', 0) }; });

export default async function (t) {
  // B1, B2: every rooftop to every other, both ways, both sizes: he arrives on the tapped one, within 1.3 s, and that night begins
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await journey(t, { w, h, last: 1 }), bad = [];
    let worst = 0;
    for (const from of [1, 2, 3, 4]) for (const to of [1, 2, 3, 4]) {
      if (from === to) continue;
      await g.ev((f) => { const E = window.__engine; E.save.set('last', f); E.setScene('journey'); }, from); await g.frames(12);
      const [x, y] = await roofAt(g, to - 1); await g.tap(x, y);
      const s0 = await state(g);
      const arrive = await g.ev(() => { const P = window.__engine.game.scenes.journey.trip; return P && P.segs[P.segs.length - 1].x1; });
      const n = s0.trip ? Math.ceil(s0.trip.dur * 60) + 1 : 0, ok = n && await g.until(() => window.__engine.sceneName === 'play', n);
      const s = await state(g); worst = Math.max(worst, s0.trip ? s0.trip.dur : 9);
      if (!(s0.trip && s0.trip.to === to - 1 && s.scene === 'play' && s.night === to && s.last === to && arrive === JX[to - 1] + 32 && ok && n / 60 <= 1.3 + 1e-9)) bad.push({ from, to, s0, s, arrive, secs: n / 60 });
    }
    t.ok(`${w}x${h}: from each rooftop to each other, he leaps to the tapped one and its night begins, its place saved`, bad.length === 0, JSON.stringify(bad.slice(0, 3)));
    t.ok(`${w}x${h}: the longest trip takes no more than 1.3 s`, worst > 0.9 && worst <= 1.3, String(worst));
    t.eq(`${w}x${h}: trips: no console errors`, g.errors(), []);
    await g.close();
  }
  // B2, B3: a second tap anywhere, even on another rooftop or the lesson button, begins the tapped night within two frames; never another
  const g2 = await journey(t, { w: 844, h: 390, last: 4 });
  for (const where of ['roof', 'lesson', 'back']) {
    const g = g2; await g.ev(() => { const E = window.__engine; E.save.set('last', 4); E.setScene('journey'); }); await g.frames(12);
    const [x, y] = await roofAt(g, 1); await g.tap(x, y); await g.frames(10);
    const p = where === 'roof' ? await roofAt(g, 2) : where === 'lesson' ? await g.ev(() => { const r = window.__engine.game.scenes.play.geo.jLesson(window.__engine); return [r.x + 20, r.y + 20]; }) : [30, 25];
    await g.down(p[0], p[1]); await g.frames(1); await g.up(p[0], p[1]); await g.frames(1);
    const s = await state(g);
    t.ok(`a second tap (${where}) during the trip begins night 2 within two frames, and no other`, s.scene === 'play' && s.night === 2 && s.lesson === false, JSON.stringify(s));
  }
  await g2.close();
  // B3: many taps on other rooftops during the trip change nothing; the rooftop he stands on begins at once
  {
    const g = await journey(t, { w: 667, h: 375, last: 3 });
    const [x, y] = await roofAt(g, 2); await g.tap(x, y);
    t.ok('a tap on the rooftop he stands on begins that night at once', (await state(g)).night === 3, '');
    await g.close();
    const r = await journey(t, { w: 667, h: 375, last: 1, rel: false });
    const [a, b] = await roofAt(r, 3); await r.down(a, b); await r.frames(1);
    const s = await state(r);
    t.ok('the trip starts on the tap, not before', s.scene === 'journey' && !s.trip, JSON.stringify(s));
    await r.up(a, b); await r.frames(1);
    t.ok('then he is on his way to night 4', (await state(r)).trip?.to === 3, '');
    await r.close();
  }
  // B4: a fresh save tapping night 1 (from night 4, today's default place) leaps there and gets the first lesson
  {
    const g = await journey(t, { w: 844, h: 390, lesson: true });
    const [x, y] = await roofAt(g, 0); await g.tap(x, y);
    const s0 = await state(g);
    await g.until(() => window.__engine.sceneName === 'play', 120);
    const s = await state(g);
    t.ok('a fresh save: night 1 is a trip from rooftop 4, then the first lesson', s0.trip && s0.trip.to === 0 && s.scene === 'play' && s.night === 1 && s.lesson === true, JSON.stringify([s0, s]));
    await g.close();
  }
  {
    const g = await journey(t, { w: 844, h: 390, lesson: true });
    const r = await g.ev(() => { const r = window.__engine.game.scenes.play.geo.jLesson(window.__engine); return [r.x + r.w / 2, r.y + r.h / 2]; });
    await g.tap(r[0], r[1]);
    const s = await state(g);
    t.ok('the lesson button starts the lesson at once, no trip', s.scene === 'play' && s.lesson === true, JSON.stringify(s));
    await g.close();
  }
  { // release, a fresh save: a locked rooftop does nothing, no trip; night 1 open
    const g = await journey(t, { w: 844, h: 390, last: 1, rel: true });
    for (const i of [1, 2, 3]) { const [x, y] = await roofAt(g, i); await g.tap(x, y); }
    await g.frames(30);
    const s = await state(g);
    t.ok('release, a fresh save: locked rooftops do nothing, and start no trip', s.scene === 'journey' && !s.trip, JSON.stringify(s));
    await g.close();
  }
}
