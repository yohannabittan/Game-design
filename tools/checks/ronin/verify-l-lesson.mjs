// Verifier, v0.7: the first lesson as a careless newcomer meets it. Skip leaves nothing behind (even mid bullet time), the old saves, nights 2-4,
// bullet time scores nothing, and the lesson-4 stroke in the wind-up that once left nobody on the roof.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const menuReady = async (g) => { for (let i = 0; i < 100 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) { await new Promise((r) => setTimeout(r, 30)); await g.frames(1); } };
const roofAt = (g, i) => g.ev((i) => { const E = window.__engine, s = Math.min(E.w / 874, E.h / 402), ox = (E.w - 874 * s) / 2, oy = (E.h - 402 * s) / 2, J = [[122, 300], [304, 262], [486, 222], [668, 184]][i]; return [J[0] * s + ox, (J[1] - 98) * s + oy]; }, i);
async function night(t, { w = 844, h = 390, raw, n = 1 } = {}) { // title, journey, the night's rooftop, as a thumb does it
  const g = await t.boot({ slug: 'ronin', w, h, raw });
  await menuReady(g); await g.tap(w / 2, h / 2); await g.frames(40);
  const [x, y] = await roofAt(g, n - 1); await g.tap(x, y); await g.until(() => window.__engine.sceneName !== 'journey', 90); // v0.9 B: he leaps there first
  return g;
}
const lesson = (g) => P(g, () => geo.lesson());
async function cutAt(g, p, ang, len, frames = 3) {
  const v = await P(g, () => ({ ...geo.toScreen(arg[0], arg[1]), s: P.view.s }), p);
  const dx = Math.cos(ang) * len * v.s / 2, dy = Math.sin(ang) * len * v.s / 2;
  await g.stroke(v.x - dx, v.y - dy, [[0, 0, 0], [frames, 2 * dx, 2 * dy]]);
}
const held3 = (g) => g.until(() => window.__engine.game.scenes.play.state.fighters.filter((f) => f.held && f.state === 'tell').length === 3, 900);
const fresh = (g) => P(g, () => ({ lesson: !!S.lesson, lives: S.lives, score: S.score, focus: S.focus, ts: S.ts, pk: !!S.pk, fighters: S.fighters.length, exp: S.rn.exp, night: S.night.id, done: E.save.get('lessonDone', false) }));
const FRESH = { lesson: false, lives: 3, score: 0, focus: 0, ts: 1, pk: false, fighters: 0, exp: 0, night: 1, done: true };
const v4 = (data) => ({ __v: 4, data: { __opens: 3, last: 4, ...data } });

export default async function (t) {
  // skip in the middle of bullet time, and in its replay: a fresh night 1, nothing slowed or held
  for (const when of ['draw', 'zip']) {
    const g = await night(t);
    await P(g, () => geo.lessonGo(4)); await held3(g);
    await g.tap(420, 330); await g.frames(40);
    if (when === 'zip') { const h = await P(g, () => geo.handW(S.fighters[0])); await cutAt(g, h, Math.PI / 2, 30); await g.tap(20, 370); await g.frames(12); }
    const r = await P(g, () => geo.lessonSkip(E)); await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(2);
    t.eq(`skip mid bullet time (${when}): a fresh night 1`, await fresh(g), FRESH);
  }
  // lesson 5, all three hands: no blood shown, nothing scored, the best bullet time untouched
  {
    const g = await night(t, { raw: { __v: 5, data: { bestBT: 1 } } });
    await P(g, () => geo.lessonGo(4)); await held3(g);
    await g.tap(420, 330); await g.frames(40);
    for (const h of await P(g, () => S.fighters.map((f) => geo.handW(f)))) { await cutAt(g, h, Math.PI / 2, 30); await g.frames(3); }
    await g.tap(20, 370); await g.frames(150);
    const r = await P(g, () => ({ nb: S.noBlood > 0, score: S.score, best: S.bestBT, saved: E.save.get('bestBT', 0) }));
    t.eq('lesson 5, three hands: no blood, no score, bestBT kept', r, { nb: true, score: 0, best: 1, saved: 1 });
  }
  // v0.6 saves: a best, a seal, or a bullet time skips the lesson; one with nothing meets it
  for (const [name, raw, want] of [['a best', v4({ nights: { 4: { best: 500, seals: {} } } }), false], ['a seal', v4({ nights: { 4: { best: 0, seals: { ronin: true } } } }), false], ['a bullet time', v4({ bestBT: 2, nights: {} }), false], ['nothing', v4({ nights: {} }), true]]) {
    const g = await night(t, { raw });
    t.eq(`a v0.6 save with ${name}: lesson ${want ? 'shown' : 'skipped'}`, !!(await lesson(g)), want);
  }
  // a fresh save on nights 2-4 (the dev channel opens them all) never starts the lesson
  for (const n of [2, 3, 4]) { const g = await night(t, { n }); t.eq(`fresh save, night ${n}: no lesson`, !!(await lesson(g)), false); }
  // lesson 4: a stroke through his kunai's tip in the wind-up, before he is held, parries and kills him in one stroke; the lesson takes the parry,
  // says "again, at full speed", and nobody ever comes (only skip gets out)
  {
    const g = await night(t);
    await P(g, () => geo.lessonGo(3)); await g.frames(2);
    const e = await P(g, () => geo.steelEdges(S.lesson.e)[0].s);
    await cutAt(g, [e[2], e[3]], Math.PI / 2, 50); await g.frames(300);
    const l = await lesson(g), live = await P(g, () => S.fighters.some((f) => f === S.lesson.e && !f.dead && !f.disarmed));
    t.ok('lesson 4: a stroke in the wind-up never leaves the roof empty', l.i !== 3 || (l.e != null && live), JSON.stringify(l));
  }
}
