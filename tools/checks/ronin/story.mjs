// v0.15 (prd-v0.15.md, acceptance 2 and 5; the words v0.45's), with real taps on the road: each night's line on its first entry from the road and
// never again (across a reload), a touch ends it, no man comes while it shows; a version-8 save has seen none. (v0.45 took out the crest and night
// 4's panels, which this file also pinned: the dawns' panels are story45*.mjs.)
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const AT = [[170, 325], [370, 360], [560, 295], [935, 347]]; // each night's stop on the road (the PRD of v0.13)
const LINES = { 1: 'AFTER ALL THESE YEARS, THEY HAVE FOUND ME.', 2: 'THE BOY WOULD BE A MAN BY NOW.', 3: 'SOMETHING IN THAT CUT FEELS FAMILIAR.', 4: 'THE ROAD GOES DOWN INTO THE WORLD.' };
const st = (g) => P(g, () => geo.story());
const scene = (g) => g.ev(() => window.__engine.sceneName);
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);

async function open(t, { w = 844, h = 390, save = { lessonDone: true }, raw } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, save: raw ? undefined : save, raw });
  await ready(g); await g.frames(10);
  await g.tap(w / 2, h / 2); await g.frames(30); // the title: the journey
  return g;
}
// from the journey, a real tap on night n's stop (scrolled into view by a drag if need be); then the walk and any painting, until the night begins
async function goNight(g, n) {
  for (let k = 0; k < 6; k++) {
    const r = await P(g, () => J.road()), x = (AT[n - 1][0] - r.off) * g.h / 402;
    if (x > 40 && x < g.w - 40) break;
    const dx = x < 40 ? g.w * 0.5 : -g.w * 0.5; await g.stroke(g.w / 2, g.h / 2, [[0, 0, 0], [20, dx, 0], [32, dx, 0]]); await g.frames(10);
  }
  const r = await P(g, () => J.road()); await g.tap((AT[n - 1][0] - r.off) * g.h / 402, (AT[n - 1][1] - 98) * g.h / 402);
  const ok = await g.until(() => window.__engine.sceneName === 'play', 900);
  await g.frames(2);
  return ok && (await P(g, () => S.night.id)) === n;
}
async function toJourney(g) { // the pause's journey
  await g.tapRect(await P(g, () => geo.pauseRect(E))); await g.frames(2); await g.tapRect((await P(g, () => geo.pauseRows(E)))[2]); await g.frames(20);
}

export default async function (t) {
  // 2: every night's line on its first entry from the road, at 844 x 390; the night waits; a touch ends it
  let g = await open(t);
  for (const n of [1, 2, 3, 4]) {
    t.ok(`night ${n} begun from the road with real taps`, await goNight(g, n));
    let s = await st(g);
    t.ok(`night ${n}'s first entry: its line shows, held`, !!s.line && s.line.held && s.line.str === LINES[n], JSON.stringify(s.line));
    const c0 = await P(g, () => S.clock);
    await g.frames(150); s = await st(g);
    const q = await P(g, () => ({ men: S.fighters.length, clock: S.clock, shots: S.shots.length, lives: S.lives }));
    t.ok(`night ${n}: 2.5 s into its line no man has come, the incense waits, three hearts`, !!s.line && s.line.held && q.men === 0 && q.shots === 0 && q.clock === c0 && q.lives === 3, JSON.stringify({ q, c0 }));
    if (n % 2) { // a touch ends it (nights 1 and 3); nights 2 and 4 let it run out
      await g.tap(g.w / 2, g.h * 0.6); await g.frames(1); s = await st(g);
      t.ok(`night ${n}: a touch ends the line's hold, the night opens`, !!s.line === false || !s.line.held, JSON.stringify(s.line));
      t.ok(`night ${n}: the touch was not a stroke (no cut, no miss)`, (await P(g, () => !S.down && S.strokeId)) === 0);
    } else { await g.until(() => !window.__engine.game.scenes.play.state.line, 200); t.ok(`night ${n}: the line ends by itself in about four seconds`, !(await st(g)).line); }
    t.ok(`night ${n}: then the men come`, await g.until(() => window.__engine.game.scenes.play.state.fighters.length > 0, 600));
    await toJourney(g);
  }
  t.eq('the save holds the four nights\' lines as seen', JSON.stringify(await P(g, () => E.save.get('linesSeen'))), '[1,2,3,4]');
  for (const n of [4, 2]) { t.ok(`night ${n} again from the road`, await goNight(g, n)); t.ok(`night ${n}'s second entry: no line`, !(await st(g)).line); await toJourney(g); }
  const stored = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
  t.eq('no console errors (the lines)', g.errors(), []); await g.close();
  t.ok('stored as version 15 (v0.45: the readings)', stored.__v === 15, JSON.stringify(stored));
  g = await open(t, { raw: stored }); // the page opened again on the save as stored
  t.ok('after a reload, night 1 from the road', await goNight(g, 1));
  t.ok('after a reload: no line', !(await st(g)).line);
  t.eq('no console errors (reloaded)', g.errors(), []);

  // 2: at 667 x 375, a fresh save through the lesson: skipping it opens night 1 with its line
  g = await open(t, { w: 667, h: 375, save: {} });
  t.ok('667: night 1 from the road on a fresh save begins with the lesson', (await goNight(g, 1)) && !!(await P(g, () => S.lesson)));
  t.ok('667: the lesson has no line', !(await st(g)).line);
  await g.frames(30); await g.tapRect(await P(g, () => geo.lessonSkip(E))); await g.frames(3);
  let s = await st(g);
  t.ok('667: the lesson skipped, night 1 opens with its line', (await P(g, () => !S.lesson && S.night.id)) === 1 && !!s.line && s.line.str === LINES[1], JSON.stringify(s));
  t.eq('no console errors (667)', g.errors(), []);

  // 5: a version-8 save keeps everything and has seen none of the lines
  const old = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3], impact: false, last: 4, nights: { 4: { best: 900, seals: { earth: 'earth' } } } };
  g = await open(t, { raw: { __v: 8, data: old } });
  const d = await g.ev(() => window.__engine.save.data);
  t.ok('a version-8 save loads with everything kept and no line seen', d.dawnSeen === true && JSON.stringify(d.roadSeen) === '[2,3]' && d.impact === false && d.nights[4].best === 900 && JSON.stringify(d.linesSeen) === '[]', JSON.stringify(d));
  t.ok('and night 4 from the road opens with its line', (await goNight(g, 4)) && (await st(g)).line?.str === LINES[4]);
  t.eq('no console errors (version 8)', g.errors(), []);
}
