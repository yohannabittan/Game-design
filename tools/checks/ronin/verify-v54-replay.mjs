// Verifier, v54 (prd-v0.28): the scroll TWENTY YEARS AGO watched again, every way a player might leave it, and a night played straight after.
// Set up directly (and said here): the save (every memory earned, all three tellings of TWENTY YEARS AGO open, last night 3), the road
// scrolled so a scroll is on screen (as a drag would), and for the night after, the night picked and entered (as a tap on its stop would),
// its waves off and its clock run down. Every touch on the road and in the replay is a real tap. The save must be byte-identical after all
// of it; the night after must start clean (no dawn, no scene, his pose his own, nothing lying about), its first dawn the short form, and
// the night the road had picked must be the one it still has. The other five scrolls play and end with no present part.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const AT = [[172, 321], [378, 361], [548, 302], [935, 347]];
const M = (g) => P(g, () => J.mems().play);
const saved = (g) => g.ev(() => JSON.stringify(window.__engine.save.data));
const name = (g) => g.ev(() => window.__engine.sceneName);
async function scrollAt(g, stop, j = 0) { // the road brought to the scroll (set directly, as a drag would), its point on screen
  const gap = await P(g, () => T.mem.gap);
  const x = AT[stop][0] + 74 + j * gap, y = AT[stop][1] - 80;
  await g.ev(([x]) => { const E = window.__engine, J = E.game.scenes.journey, vw = E.w / (E.h / 402); J.off = Math.max(0, Math.min(J.road().max, x - vw / 2)); J.vel = 0; }, [x]);
  await g.frames(2);
  const off = await g.ev(() => window.__engine.game.scenes.journey.off);
  return [(x - off) * g.h / 402, y * g.h / 402];
}
const open1 = async (g) => { const [x, y] = await scrollAt(g, 0); await g.tap(x, y); await g.frames(20); return M(g); };
const toPart = async (g, want) => { // taps through the panels until the face (want 'face') or the present (want 'pr')
  for (let i = 0; i < 60; i++) { const m = await M(g); if (!m) return null; if (want === 'pr' ? m.pr : m.L[m.i] === 'face') return m; await g.tap(g.w * 0.6, g.h * 0.45); await g.frames(want === 'pr' ? 20 : 8); }
  return M(g);
};
const back = async (g) => { await g.tap(36, 28); await g.frames(3); };

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`;
    const g = await t.boot({ slug: 'ronin', w, h, raw: { __v: 11, data: { lessonDone: true, dawnSeen: true, dawn4Seen: true, crestSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], last: 3, memGlow: [],
      nights: { 1: { best: 9, seals: { void: 'light' } }, 2: { best: 9, seals: { fire: 'blood' } }, 3: { best: 9, seals: { earth: 'earth' } } } } } });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); await g.frames(10);
    await g.tap(w / 2, h / 2); await g.frames(40);
    t.eq(`${tag}: on the road`, await name(g), 'journey');
    const before = await saved(g), nt0 = await P(g, () => geo.pickNight());
    // each telling, BACK from a panel of each
    let m = await open1(g);
    t.eq(`${tag}: three tellings open`, m && m.tells, ['plain', 'blood', 'mercy']);
    for (const k of [1, 2]) { const r = m.seals[k]; await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(10); m = await M(g); t.eq(`${tag}: its seal picks the ${['plain', 'blood', 'mercy'][k]} telling`, m && m.tell, ['plain', 'blood', 'mercy'][k]); }
    await back(g); t.ok(`${tag}: BACK from a panel of the mercy telling leaves`, !(await M(g)));
    // BACK from the face
    m = await open1(g); m = await toPart(g, 'face');
    t.ok(`${tag}: tapped through to the face`, m && m.L[m.i] === 'face', JSON.stringify(m && { i: m.i, L: m.L }));
    await back(g); t.ok(`${tag}: BACK from the face leaves`, !(await M(g)));
    // BACK from the present, mid-cut (at the draw)
    m = await open1(g); m = await toPart(g, 'pr');
    t.ok(`${tag}: the present follows the face`, m && m.pr && m.pr.pose === 'kneel', JSON.stringify(m && m.pr));
    await g.until(() => { const p = window.__engine.game.scenes.journey.mems().play.pr; return p && p.t >= p.Q.draw; }, 900);
    await back(g); t.ok(`${tag}: BACK from the present at the cut leaves at once`, !(await M(g)) && (await name(g)) === 'journey');
    // a tap in the present; then straight away again: replayed twice in a row, the second left to run to its end
    m = await open1(g); m = await toPart(g, 'pr'); await g.frames(30); await g.tap(w * 0.6, h * 0.45);
    t.ok(`${tag}: a tap in the present ends it`, await g.until(() => !window.__engine.game.scenes.journey.mems().play, 120));
    m = await open1(g); m = await toPart(g, 'pr');
    const seen = new Set(); let last = null;
    for (let i = 0; i < 400; i++) { const q = await M(g); if (!q) break; if (q.pr) { seen.add(q.pr.pose); last = q.pr; } await g.frames(6); }
    t.ok(`${tag}: the second replay in a row plays the present whole, to the sheathe and its end`, ['kneel', 'regard', 'sheathe'].every((p) => seen.has(p)) && last && last.done, JSON.stringify({ seen: [...seen], last }));
    t.eq(`${tag}: the save byte-identical after every replay`, await saved(g), before);
    t.eq(`${tag}: the road's picked night unchanged by the replays`, await P(g, () => geo.pickNight()), nt0);
    // the other five scrolls: each plays and ends on its own, no present part
    for (const [stop, j, key] of [[1, 0, 'forest'], [2, 0, 'pass'], [3, 0, 'down'], [3, 1, 'crest'], [3, 2, 'students']]) {
      const [x, y] = await scrollAt(g, stop, j); await g.tap(x, y); await g.frames(10); m = await M(g);
      t.eq(`${tag}: the ${key} scroll plays`, m && m.key, key);
      let pr = false; const ended = await (async () => { for (let i = 0; i < 300; i++) { const q = await M(g); if (!q) return true; if (q.pr) pr = true; if (q.wait && q.u > 2) await g.tap(w * 0.6, h * 0.45); await g.frames(6); } return false; })();
      t.ok(`${tag}: the ${key} scroll ends by itself or by taps, with no present part`, ended && !pr, JSON.stringify({ ended, pr }));
    }
    t.eq(`${tag}: the save still byte-identical`, await saved(g), before);
    // a night straight after: night 1, as a tap on its stop would enter it
    await P(g, () => { geo.pickNight(1); E.setScene('play', { story: true }); return 1; }); await g.frames(3);
    const s0 = await P(g, () => ({ dawn: S.dawn || null, over: S.over, mode: S.rn.mode, pose: S.rn.g ? S.rn.g.p : null, parts: S.parts.length, halves: S.halves.length, decals: S.decals.length, pause: !!S.pause, sc: geo.scene() }));
    t.eq(`${tag}: the night after starts clean: no dawn, no scene, his stance his own, nothing lying about`, { ...s0, pose: s0.pose === 'kneel' || s0.pose === 'regard' || s0.pose === 'down' ? s0.pose : 'own' }, { dawn: null, over: false, mode: 'ready', pose: 'own', parts: 0, halves: 0, decals: 0, pause: false, sc: null });
    await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.clock = 0.01; S.line = null; return 1; });
    await g.until(() => !!window.__engine.game.scenes.play.geo.scene(), 300);
    const sc = await P(g, () => { const s = geo.scene(); return { short: s.short, panels: !!s.cues.panels }; });
    t.eq(`${tag}: its dawn is the short form (dawnSeen held)`, sc, { short: true, panels: false });
    t.eq(`${tag}: no console errors`, g.errors(), []);
    await g.close();
  }
}
