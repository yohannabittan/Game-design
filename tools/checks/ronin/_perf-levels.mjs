// v0.40 (prd-v0.40.md): what each level's look costs a frame, against EARTH, at 874x402 with the CPU slowed 4x. Night 4, six armoured men
// standing, his invulnerability on. Three moments: standing; in a cut (a short zigzag stroke by him that reaches no man, lifted every 24 frames); in bullet time
// (a tap with the focus full, its limit lifted so it lasts). Wall-clock time from node around batches of 25 frames (the check harness fakes
// the game's own clock, so its frame counter is no use here); the median batch after a warm-up. Scenes are alternated over `ROUNDS` rounds,
// and each cell shows its repeats' low to high, since one run on this machine is noisy by about 3 ms.
// Run: npm run -s check ronin _perf-levels      (env LEVELS=earth,sword  MOMENTS=stand,cut,bt  ROUNDS=3  WAIT=35  to change it)
const LEVELS = { earth: 0, wind: 40, light: 70, void: 110, sword: -30, blood: -50, fire: -90 };
const MOMENTS = ['stand', 'cut', 'bt'];
const SAVE = { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5, 6], crestSeen: true, dawn4Seen: true, roadSeen: [2, 3, 4, 5, 6] };
const BATCHES = 14, WARM = 4, WAIT = +(process.env.WAIT || 2200);

async function one(t, bal, moment) {
  const g = await t.boot({ slug: 'ronin', w: 874, h: 402, save: SAVE });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  await g.ev((bal) => {
    const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(4); E.setScene('play'); const S = P.state;
    S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 1e9; S.bal = bal;
    for (let i = 0; i < 6; i++) { const b = P.geo.spawn({ kit: ['armor', 'heavy'][i % 2], s: i % 2 ? 1 : -1 }); b.x = 437 + (i % 2 ? 1 : -1) * (90 + 30 * Math.floor(i / 2)); }
  }, bal);
  await g.frames(WAIT); // the look eased in, and (at the default) every flame pose baked; WAIT=35 measures FIRE's baking as the red side is first reached
  if (moment === 'bt') {
    await g.ev(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, r = P.geo.shu(), p = { x: r.x + r.w / 2, y: r.y + r.h / 2 }; S.focus = 1; window.__replay.fire('down', p.x, p.y, 9); window.__replay.frame([]); window.__replay.frame([]); window.__replay.fire('up', p.x, p.y, 9); window.__replay.frame([]); if (S.pk) S.pk.limit = 1e9; });
    await g.frames(30);
    if (!(await g.ev(() => !!window.__engine.game.scenes.play.state.pk))) throw new Error('bullet time did not open');
  }
  const cdp = await g.page.context().newCDPSession(g.page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const ts = [];
  for (let i = 0; i < BATCHES; i++) {
    const a = process.hrtime.bigint();
    await g.ev(([cut, base]) => { const R = window.__replay; for (let f = 0; f < 25; f++) {
      if (cut) { const n = base + f, k = n % 24, x = 400 + (n % 48 < 24 ? k : 24 - k) * 3.5, y = 150 + 40 * Math.sin(n / 5); if (k === 0) { R.fire('up', x, y, 7); R.fire('down', x, y, 7); } else R.fire('move', x, y, 7); }
      R.frame([]); } }, [moment === 'cut', i * 25]);
    ts.push(Number(process.hrtime.bigint() - a) / 1e6 / 25);
  }
  const late = ts.slice(WARM).sort((x, y) => x - y), ms = late[late.length >> 1];
  const errs = g.errors(); await g.close();
  return { ms, errs };
}

export default async function (t) {
  const levels = (process.env.LEVELS || Object.keys(LEVELS).join(',')).split(','), moments = (process.env.MOMENTS || MOMENTS.join(',')).split(',');
  const rounds = +(process.env.ROUNDS || 3), res = {};
  for (let r = 0; r < rounds; r++) for (const m of moments) for (const lv of levels) {
    const o = await one(t, LEVELS[lv], m); (res[m + '/' + lv] ||= []).push(o.ms);
    if (o.errs.length) t.ok(`${lv} ${m}: no console errors`, false, JSON.stringify(o.errs));
  }
  const med = (v) => { const u = [...v].sort((a, b) => a - b); return (u[(u.length - 1) >> 1] + u[u.length >> 1]) / 2; };
  const rows = [`ms a frame at 4x (median of ${rounds} repeats, low-high), and over EARTH's same moment`, ['level', ...moments].join('\t')];
  for (const lv of levels) rows.push([lv, ...moments.map((m) => { const v = res[m + '/' + lv], e = res[m + '/earth']; return `${med(v).toFixed(1)} (${Math.min(...v).toFixed(1)}-${Math.max(...v).toFixed(1)})` + (e ? ` ${(med(v) - med(e) >= 0 ? '+' : '') + (med(v) - med(e)).toFixed(1)}` : ''); })].join('\t'));
  console.log(rows.join('\n'));
  t.ok('measured', true);
}
