// Verifier, v54 (prd-v0.28): sloppy thumbs on a waiting panel of night 1's first dawn, and the phone put down. Set up directly (and said
// here): the save, the night picked, the waves off and the clock run down (nobody fought), the page's hidden flag. All touches are real
// pointer events. A held finger, a drag, a finger put down before the panel waits: none turns it. Two thumbs at once turn exactly one.
// The page hidden while a panel waits: no pause card, the panel still waits, a tap still turns it. A tap begun in the scene's last
// moment (the sheathe, untouchable) and lifted just after it ends must not skip the dawn that follows (the seal, its name).
// Reloaded mid-scene, the next won night 1 tells the whole scene again (dawnSeen unwritten) with the seal kept.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
// v0.45: three spoken panels with no picture come first, so a waiting panel is known by its picture, or else by its place among the scene's reads.
const sc = (g) => P(g, () => { const s = geo.scene(); return s && { t: s.t, done: s.done, wait: s.wait && { ...s.wait, f: s.wait.f || 'say' + (s.cues.reads.filter((p) => p.at + p.hold < s.t - 1e-3).length) }, cues: { panels: s.cues.panels && s.cues.panels.map((p) => p.f), sheathe: s.cues.sheathe, end: s.cues.end } }; });
async function win1(g) {
  await P(g, () => { geo.pickNight(1); E.setScene('play', { story: true }); return 1; }); await g.frames(4);
  await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.clock = 0.01; S.line = null; return 1; });
  return g.until(() => { const s = window.__engine.game.scenes.play.geo.scene(); return s && s.wait; }, 900);
}
const nextWait = async (g, f) => g.until((f) => { const s = window.__engine.game.scenes.play.geo.scene(), w = s.wait; return w && (w.f || 'say' + (s.cues.reads.filter((p) => p.at + p.hold < s.t - 1e-3).length)) !== f; }, 900, f);

export default async function (t) {
  const SAVE = { __v: 11, data: { lessonDone: true, linesSeen: [1, 2, 3, 4] } };
  let g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: SAVE });
  t.ok('night 1 won: the first panel waits', await win1(g));
  let s = await sc(g); const first = s.wait.f;
  // a held finger: down now, held 1.5 s, lifted where it went down
  await g.down(420, 200, 7); await g.frames(90); await g.up(420, 200, 7); await g.frames(2); s = await sc(g);
  t.ok('a finger held 1.5 s and lifted does not turn the panel', s.wait && s.wait.f === first, JSON.stringify(s.wait));
  // a drag across the screen
  await g.stroke(200, 200, [[0, 0, 0], [8, 300, 20]], 8); await g.frames(2); s = await sc(g);
  t.ok('a drag does not turn the panel', s.wait && s.wait.f === first, JSON.stringify(s.wait));
  // two thumbs at once
  await g.down(300, 200, 7); await g.down(560, 200, 8); await g.frames(2); await g.up(300, 200, 7); await g.up(560, 200, 8); await g.frames(2); s = await sc(g);
  t.ok('two thumbs tapping at once turn exactly one panel (the next is brushing in, not waiting)', !s.wait && s.t > 0 && s.t < (await P(g, () => geo.scene().cues.panels[1].at)) + 1.55, JSON.stringify(s));
  t.ok('then the second panel waits', await nextWait(g, first));
  // a finger put down in the second panel's lock, lifted once it waits
  s = await sc(g); const second = s.wait.f;
  await g.tap(420, 200); await g.frames(10); // turns the second
  await g.down(420, 200, 7); await g.until(() => !!window.__engine.game.scenes.play.geo.scene().wait, 200); await g.frames(3); await g.up(420, 200, 7); await g.frames(2); s = await sc(g);
  t.ok('a touch begun in the lock and lifted while the panel waits does not turn it', s.wait && s.wait.f !== second, JSON.stringify(s.wait));
  // the page hidden (the phone locked) while it waits, then back
  const w0 = s.wait.f;
  t.eq('before hiding: no page error', g.errors(), []);
  // (the page's own 'visible' listener calls the service worker's update, which this harness does not register: so only the hiding is sent)
  await g.ev(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
  await g.frames(30);
  await g.ev(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); });
  await g.frames(2); s = await sc(g);
  t.eq('hidden and back: no page error', g.errors(), []);
  t.ok('hidden and back: no pause, the same panel still waits', !(await P(g, () => geo.paused())) && s.wait && s.wait.f === w0, JSON.stringify(s.wait));
  await g.tap(420, 200); await g.frames(2); s = await sc(g);
  t.ok('hidden and back: a tap still turns it', !s.wait, JSON.stringify(s.wait));
  // the save as it stands mid-scene (a reload now): kept for part 3
  const mid = await g.ev(() => JSON.parse(JSON.stringify(window.__engine.save.data)));
  t.eq('mid-scene: dawnSeen not yet written; night 1 holds a seal', [!!mid.dawnSeen, !!(mid.nights && mid.nights[1] && Object.keys(mid.nights[1].seals || {}).length)], [false, true]);
  // through the panels by taps; then a tap begun in the sheathe, lifted 0.4 s after the scene ends
  for (let i = 0; i < 3000; i++) { s = await sc(g); if (!s.cues.panels || s.t > (await P(g, () => geo.scene().cues.face))) break; if (s.wait && s.wait.u > 0.2) await g.tap(420, 200); else await g.frames(4); }
  await g.until(() => { const s = window.__engine.game.scenes.play.geo.scene(); return s.t > s.cues.end - 0.3; }, 3000);
  await g.down(420, 200, 7); await g.until(() => window.__engine.game.scenes.play.geo.scene().done, 120); await g.frames(4); await g.up(420, 200, 7); await g.frames(2);
  const d = await P(g, () => ({ skip: !!S.dawn.skip, t: S.dawn.t, readyAt: S.dawn.readyAt }));
  t.ok('a tap begun in the untouchable sheathe and lifted just after the scene does not skip the dawn after it (its seal, its name)', !d.skip, JSON.stringify(d));
  t.eq('no console errors (touches)', g.errors(), []);
  await g.close();

  // 3: reloaded mid-scene: the save as it was, the next won night 1
  g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 11, data: mid } });
  t.ok('reloaded mid-scene: the next won night 1 tells the whole scene again (it was never watched to its end)', await win1(g));
  s = await sc(g);
  t.ok('…from its first panel', s.wait && s.wait.f === first, JSON.stringify(s.wait));
  t.eq('no console errors (reload)', g.errors(), []);
  await g.close();
}
