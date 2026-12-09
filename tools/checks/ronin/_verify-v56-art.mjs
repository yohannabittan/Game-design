// Verifier, v56 (prd-v0.29): a missing painting. The flame blade's file and the forge's are routed to fail before they are first wanted: the
// smith's screen still opens on the road's dark, every row can still be tapped and the flame blade still worn; in the fight on night 2 he carries
// his katana; no console error. Then where his sword is drawn besides the fight: the title after the first dawn (recorded as found), night 1 (the
// brush), and the memory's present (his katana). Set up directly (and said here): the save, the failing routes, the night picked and entered with
// the waves off. Kept out of the suite (leading _): the runner's own end-of-file console check counts the browser's "Failed to load
// resource" lines for the two routed files, which are the routing, not the game; the check above that filters them is the one to read. Every touch on the smith's screen is a real tap.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, M = E.game.scenes.smith, geo = P.geo, sm = M.geo, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const F = { seals: { void: 'void', earth: 'earth', fire: 'fire' }, best: 900 };
const SAVE = (wear) => ({ __v: 12, data: { lessonDone: true, dawnSeen: true, roadSeen: [1, 2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 2, nights: { 1: { seals: { void: 'void' }, best: 9 }, 2: F, 3: F, 4: F }, wear: { sword: wear } } });

export default async function (t) {
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: SAVE('e1') });
    await g.page.route(/assets\/(sword-r3(-sheathed)?|forge)\.webp/, (r) => r.abort());
    { const all = g.errors; g.errors = () => all().filter((e) => !/ERR_FAILED|Failed to load resource/.test(e)); } // v0.29.1 (the PRD's one correction): the runner's end-of-file count skips the two routed failures, as the line below does
    await P(g, () => { E.setScene('journey'); return 1; }); await g.frames(20);
    await g.tapRect(await P(g, () => { const l = geo.jLesson(E); return { x: l.x, y: l.y + l.h + 8, w: l.w, h: l.h }; })); await g.frames(3);
    await g.until(() => { const M = window.__engine.game.scenes.smith.geo; return M.forge().bad && M.rows().filter((r) => r.id !== 'r3').every((r) => r.art); }, 900); await g.frames(40);
    const red = (await P(g, () => sm.marks())).find((q) => q.key === 'red'); await g.tapRect(red); await g.frames(10);
    const rows = await P(g, () => sm.rows()), d = await P(g, () => sm.drawn());
    t.ok('the forge and the flame blade failing: the smith opens, the forge marked failed, the flame blade\'s row still there', (await P(g, () => E.sceneName)) === 'smith' && (await P(g, () => sm.forge().bad)) && rows.some((r) => r.id === 'r3' && !r.art), JSON.stringify({ rows: rows.map((r) => [r.id, r.art]), d }));
    const r3 = rows.find((r) => r.id === 'r3'); await g.tap(r3.x + r3.w / 2, r3.y + r3.h / 2); await g.frames(10);
    t.eq('a tap on the flame blade (its painting failed) still wears it, and he holds his katana', [await P(g, () => sm.worn()), await P(g, () => sm.him())], ['r3', 'katana']);
    await P(g, () => { geo.pickNight(2); E.setScene('play'); const s = P.state; s.waves = []; s.pending = []; s.wtimer = 1e9; s.inv = 99; return 1; }); await g.frames(40);
    t.eq('in the fight on night 2 he carries his katana', await P(g, () => geo.kd() && geo.kd().file), 'katana');
    t.eq('no console errors (the failed loads aside)', g.errors().filter((e) => !/ERR_FAILED|Failed to load resource/.test(e)), []);
    await g.close();
  }
  // where else the worn sword shows: the title after the first dawn; night 1
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: SAVE('r3') });
    await P(g, () => { geo.pickNight(2); return 1; });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600); await g.frames(120);
    const title = await P(g, () => ({ scene: E.sceneName, kd: geo.kd() && geo.kd().file, held: E.game.scenes.menu.held }));
    t.ok(`the title after the first dawn: he holds ${title.kd} (the menu reports "${title.held}") [recorded; the PRD names only the story's paintings and the dawn scene as keeping his katana]`, title.scene === 'menu' && !!title.kd, JSON.stringify(title));
    await P(g, () => { geo.pickNight(1); E.setScene('play'); const s = P.state; s.waves = []; s.pending = []; return 1; }); await g.frames(40);
    t.eq('night 1 with the flame blade worn: the brush', await P(g, () => { const k = geo.kd(); return k && [k.brush, k.file]; }), [true, null]);
    t.eq('no console errors', g.errors(), []);
    await g.close();
  }
}
