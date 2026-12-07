// v0.21, the tellings: stills and frames for docs/games/ronin/frames-v21. node tools/checks/ronin/_film-tellings.mjs <out dir> stills|gif
import { mkdirSync } from 'node:fs';
import { boot } from '../exact.mjs';

const OUT = process.argv[2] || 'docs/games/ronin/frames-v21/raw';
mkdirSync(OUT, { recursive: true });
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const AT = [[172, 321], [378, 361], [548, 302], [935, 347]];
const ALL = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], crestSeen: true, dawn4Seen: true, last: 2,
  nights: { 1: { best: 9, seals: { void: 'light' } }, 2: { best: 9, seals: { fire: 'blood' } }, 4: { best: 9, seals: { void: 'light' } } } };
async function open(w, h, save = ALL, dpr = 2) {
  const g = await boot({ slug: 'ronin', w, h, dpr, save });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); await g.frames(10);
  return g;
}
const shot = (g, name) => g.page.screenshot({ path: `${OUT}/${name}.png` });
const view = (g, x) => P(g, () => { J.off = Math.max(0, Math.min(J.road().max, arg - E.w / (E.h / 402) / 2)); return 1; }, x);
const scr = (g, i) => P(g, () => { const r = J.road(), k = E.h / 402; return [(arg[0] + 74 - r.off) * k, (arg[1] - 80) * k]; }, AT[i]);
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
const what = process.argv[3] || 'stills';
if (what === 'stills') {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    let g = await open(w, h); await g.tap(w / 2, h / 2); await g.frames(40);
    await view(g, 330); await g.frames(4); await shot(g, `road-${w}`);
    await g.tap(...(await scr(g, 0))); await g.frames(4);
    for (const [j, k] of [[0, 'plain'], [1, 'blood'], [2, 'mercy']]) {
      const s = (await P(g, () => J.mems().play.seals))[j];
      if (j) { await g.tap(...mid(s)); await g.frames(2); }
      await g.frames(Math.round(60 * 0.3 + 60 * 2.6 * 3 + 60 * 1.6)); await shot(g, `replay-${k}-${w}`); // the fourth panel, its caption in
    }
    await g.close();
    // the dawn: blood first earned on night 2
    g = await open(w, h, { lessonDone: true, dawnSeen: true, roadSeen: [2], last: 2, nights: { 2: { best: 9, seals: { fire: 'sword' } } } });
    await P(g, () => { geo.pickNight(2); E.setScene('play'); return 1; }); await g.frames(1);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.line = null; return 1; }); await g.frames(2);
    await P(g, () => { S.bal = -50; S.fighters = []; S.clock = 0.01; return 1; });
    await g.until(() => { const N = window.__engine.game.scenes.play.state.memNote; return N && N.tell && N.t > 1.0; }, 3000); await shot(g, `dawn-${w}`);
    await g.close();
  }
}
if (what === 'gif') {
  const g = await open(844, 390, ALL, 1); await g.tap(422, 195); await g.frames(40);
  await view(g, 330); await g.frames(4);
  await g.tap(...(await scr(g, 0))); await g.frames(2);
  let n = 0; const snap = async (k) => { for (let i = 0; i < k; i++) { await g.frames(6); await shot(g, `gif-${String(n++).padStart(4, '0')}`); } };
  await snap(30);
  for (const j of [1, 2]) {
    const s = (await P(g, () => J.mems().play.seals))[j]; await g.tap(...mid(s)); await snap(30);
  }
  await g.close();
}
