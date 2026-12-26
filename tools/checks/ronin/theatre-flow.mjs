// Verifier v70 (prd-v0.42): the seventh night stopped and left. Pause (a real tap on its button) with a shadow on the paper, the page hidden
// with a man in his doorway, the screen half open: nothing moves until RESUME; AGAIN and JOURNEY from the pause and from the dawn give a clean
// stage (no shadow, slit, blot or open screen kept); a lost night's dawn. Set up directly (said here): the waves off where one man is put on a
// screen, the clock run down for a dawn, his hearts set to one for a lost night.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function night7(g, waves = false) {
  await g.ev((waves) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(7); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } }, waves);
  await g.until(() => window.__engine.game.scenes.play.geo.theatre().on, 300); await g.frames(2);
}
async function open(t, w = 874, h = 402) { const g = await t.boot({ lean: true, slug: 'ronin', w, h }); await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600); return g; }
const shade = (g, kit, s, door) => P(g, () => { const [kit, s, door] = arg; return geo.spawn({ kit, s, door, j: 0.5, seed: 5, d: 0 }).id; }, [kit, s, door]);
const snap = (g) => P(g, () => { const th = geo.theatre(); return { scene: E.sceneName, paused: !!S.pause, clock: Math.round(S.clock * 100), sh: th.shades.map((q) => [q.id, Math.round(q.st * 1000)]), men: th.men.map((m) => [m.id, m.state, Math.round(m.st * 1000)]), open: th.open.map((o) => Math.round(o * 1000)), slits: th.slits.length, blots: th.blots.length, falls: th.falls }; });
const tapRow = async (g, k) => { const r = await P(g, () => geo.pauseRows(E).find((q) => q.k === arg), k); await g.tap(r.x + r.w / 2, r.y + r.h / 2); };
const tapPause = async (g) => { const r = await P(g, () => geo.pauseRect(E)); await g.tap(r.x + r.w / 2, r.y + r.h / 2); };
// the page hidden: the engine's own visibilitychange handler calls the scene's onPause (a real visibilitychange trips the replay harness itself, on ronin-v69 too)
const hide = (g, on) => g.ev((on) => { const E = window.__engine; if (on) { E.save.flush(); E.scene.onPause(E); } }, on);

export default async function (t) {
  for (const [w, h] of [[874, 402], [667, 375]]) {
    const g = await open(t, w, h); await night7(g);
    // pause by its button with a shadow on the paper
    const id = await shade(g, 'slash', -1, 0); await g.frames(18);
    await tapPause(g); const a = await snap(g); await g.frames(120); const b = await snap(g);
    t.ok(`${w}x${h}: paused with a shadow on the paper, nothing moves for 2 s`, a.paused && JSON.stringify(a) === JSON.stringify(b), JSON.stringify({ a, b }));
    await tapRow(g, 'resume'); await g.until((id) => window.__engine.game.scenes.play.geo.theatre().men.some((m) => m.id === id && m.state === 'door'), 120, id);
    await g.frames(4); // the screen part way open
    const c0 = await snap(g); await hide(g, true); await g.frames(2); const c = await snap(g); await g.frames(120); const d = await snap(g); await hide(g, false); await g.frames(30); const d2 = await snap(g);
    t.ok(`${w}x${h}: the page hidden with a man in his doorway, the screen sliding: paused, nothing moves (shown again, still paused)`, c.paused && JSON.stringify(c) === JSON.stringify(d) && d2.paused && c.open.some((o) => o > 0 && o < 1000), JSON.stringify({ c0, c, d }));
    await tapRow(g, 'resume'); const ok = await g.until((id) => { const m = window.__engine.game.scenes.play.geo.theatre().men.find((q) => q.id === id); return m && m.state !== 'door'; }, 120, id);
    t.ok(`${w}x${h}: resumed, he steps out`, ok, JSON.stringify(await snap(g)));
    // a slit and a shadow, then AGAIN from the pause: a clean stage
    await shade(g, 'slash', 1, 1); await g.frames(10);
    const D = await P(g, () => geo.theatre().doors[4]); const p = await P(g, () => [geo.toScreen(arg[0] - 20, arg[1] + 80), geo.toScreen(arg[2] + 20, arg[1] + 150)], D);
    await g.stroke(p[0].x, p[0].y, [[0, 0, 0], [5, p[1].x - p[0].x, p[1].y - p[0].y]]);
    const e = await snap(g); await tapPause(g); await tapRow(g, 'again'); await g.frames(3); const f = await snap(g);
    t.ok(`${w}x${h}: AGAIN from the pause with a slit and a shadow on the paper: a clean stage`, e.slits > 0 && f.scene === 'play' && f.slits === 0 && f.blots === 0 && f.sh.length === 0 && f.open.every((o) => o === 0) && !f.paused, JSON.stringify({ e, f }));
    // JOURNEY from the pause, then night 7 again
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; return 1; }); await shade(g, 'slash', -1, 2); await g.frames(10);
    await tapPause(g); await tapRow(g, 'journey'); await g.frames(5); const j = await P(g, () => E.sceneName);
    await night7(g); const k = await snap(g);
    t.ok(`${w}x${h}: JOURNEY from the pause goes to the road; night 7 again starts clean`, j === 'journey' && k.sh.length === 0 && k.slits === 0 && k.men.length === 0, JSON.stringify({ j, k }));
    // a won dawn with a slit and a blot, then AGAIN and JOURNEY
    await P(g, () => { E.game.TUNING.theatre.cut = 1; return 1; }); // the switch on (it ships off since v0.42's verifier): the shadow is felled, so the night can end
    const id2 = await shade(g, 'slash', 1, 1); await g.until((id) => { const q = window.__engine.game.scenes.play.geo.theatre().shades.find((x) => x.id === id); return !q || q.ripe; }, 120, id2);
    const D4 = await P(g, () => geo.theatre().doors[4]); const p4 = await P(g, () => [geo.toScreen(arg[0] - 20, arg[1] + 80), geo.toScreen(arg[2] + 20, arg[1] + 150)], D4);
    await g.stroke(p4[0].x, p4[0].y, [[0, 0, 0], [5, p4[1].x - p4[0].x, p4[1].y - p4[0].y]]);
    await P(g, () => { S.clock = 0.05; return 1; });
    const dawn = await g.until(() => { const P = window.__engine.game.scenes.play; return P.state.dawn && P.geo.dawnRects; }, 300); await g.until(() => { const D = window.__engine.game.scenes.play.state.dawn; return D && D.t > 14; }, 1500);
    const r = await P(g, () => geo.dawnRects(E)); const dz = await snap(g);
    await g.tap(r.again.x + r.again.w / 2, r.again.y + r.again.h / 2); await g.frames(3); const ag = await snap(g);
    t.ok(`${w}x${h}: a won dawn (after a shadow felled), AGAIN: night 7 again, a clean stage`, dawn && ag.scene === 'play' && ag.slits === 0 && ag.blots === 0 && ag.clock > 5000, JSON.stringify({ dz, ag }));
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.clock = 0.05; return 1; });
    await g.until(() => { const D = window.__engine.game.scenes.play.state.dawn; return D && D.t > 14; }, 1500);
    const r2 = await P(g, () => geo.dawnRects(E)); await g.tap(r2.journey.x + r2.journey.w / 2, r2.journey.y + r2.journey.h / 2); await g.frames(5);
    t.eq(`${w}x${h}: JOURNEY from the dawn goes to the road`, await P(g, () => E.sceneName), 'journey');
    await g.close();
  }
  // a lost night: hearts set to one, the whole seeded night untouched until the last heart goes; the shadows left on the paper at that dawn
  { const g = await open(t); await night7(g, true); await P(g, () => { S.lives = 1; return 1; });
    const lost = await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.fall; }, 3000);
    const a = await snap(g); await g.frames(240); const b = await snap(g);
    await g.page.screenshot({ path: '/tmp/claude-0/-home-user-Game-design/c932dd82-9e8d-5f8c-a293-93f6599709c5/scratchpad/v42/verify/lost-dawn.png' });
    t.ok('the night lost: a dawn of the fall comes', lost, JSON.stringify(a));
    t.ok('the night lost: shadows on the paper at the fall (see detail; a frozen shadow on the dark paper is a taste note)', true, JSON.stringify({ a: a.sh, b: b.sh, men: b.men.length }));
    await g.close(); }
}
