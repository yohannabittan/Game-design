// v0.29, the smith's stills and GIFs for docs/games/ronin/frames-v29/ (run by name: node tools/checks/run.mjs ronin _film-smith --jobs 1):
// the smith on each ladder at both phone sizes; a tap wearing the flame blade; a fight wearing the flame blade and the crystal branch; a still of
// each family's cut line. A save holding much (set directly); real taps and strokes through the input path.
import { mkdirSync, rmSync } from 'node:fs';
import { framesToGif } from '../../sketch.mjs';

const OUT = new URL('../../../docs/games/ronin/frames-v29/', import.meta.url).pathname, TMP = OUT + '_tmp/';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, M = E.game.scenes.smith, geo = P.geo, sm = M.geo, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const N = (s) => ({ best: 9, seals: s });
const RICH = (wear, nights) => ({ __v: 12, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 2, wear: { sword: wear },
  nights: nights || { 1: N({ void: 'void', earth: 'earth' }), 2: N({ void: 'light', fire: 'fire', earth: 'earth' }), 3: N({ void: 'wind', fire: 'blood' }), 4: N({ fire: 'sword' }) } } });
// v0.29.1: the fights wear swords this save has opened (a sword not yet open is worn as his katana)
const OPEN = { 1: N({ void: 'void', earth: 'earth' }), 2: N({ void: 'void', earth: 'earth', fire: 'fire' }), 3: N({ void: 'void', earth: 'earth', fire: 'fire' }), 4: N({ void: 'void', earth: 'earth', fire: 'fire' }) };
const smithOpen = async (g) => { await P(g, () => { E.setScene('smith'); return 1; }); await g.until(() => { const M = window.__engine.game.scenes.smith.geo; return M.forge().ok && M.rows().every((r) => r.art) && M.him(); }, 600); await g.frames(20); };
const gif = async (dir, name, fps = 20) => { await framesToGif(dir, OUT + name, fps, 667); };

export default async function (t) {
  mkdirSync(OUT, { recursive: true });
  // the smith on each ladder at both sizes
  for (const [w, h] of [[874, 402], [667, 375]]) {
    const g = await t.boot({ slug: 'ronin', w, h, dpr: 2, raw: RICH('w4') });
    await smithOpen(g);
    for (const key of ['earth', 'white', 'red']) { const m = (await P(g, () => sm.marks())).find((q) => q.key === key); await g.tapRect(m); await g.frames(70); await g.page.screenshot({ path: `${OUT}smith-${key}-${w}x${h}.png` }); }
    await g.close();
  }
  // a tap wearing the flame blade, from his katana
  {
    const g = await t.boot({ slug: 'ronin', w: 667, h: 375, dpr: 2, raw: RICH('e1') }); const dir = TMP + 'wear/'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    await smithOpen(g); await g.frames(120);
    const m = (await P(g, () => sm.marks())).find((q) => q.key === 'red'); await g.tapRect(m); await g.frames(10);
    let n = 0; const snap = async (k = 1) => { for (let i = 0; i < k; i++) { await g.page.screenshot({ path: `${dir}${String(n++).padStart(3, '0')}.png` }); await g.frames(2); } };
    await snap(8);
    const r = (await P(g, () => sm.rows())).find((q) => q.id === 'r4'); await g.tap(r.x + r.w * 0.4, r.y + r.h / 2); await snap(8); // closed: it shakes
    const f = (await P(g, () => sm.rows())).find((q) => q.id === 'r3'); await g.tap(f.x + f.w * 0.4, f.y + f.h / 2); await snap(40);
    await g.page.screenshot({ path: `${OUT}smith-wear-flame-667x375.png` });
    await gif(dir, 'smith-wear-flame.gif'); await g.close();
  }
  // fights: the flame blade and the crystal branch, a few strokes each; and a still of each family's line
  for (const id of ['r3', 'w4', 'e8', 'r4', 'w3', 'w6', 'e1']) {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, dpr: 2, raw: RICH(id, OPEN) }), dir = TMP + id + '/'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    await P(g, () => { geo.pickNight(2); E.setScene('play'); const s = P.state; s.waves = []; s.pending = []; s.wtimer = 1e9; s.inv = 99; return 1; });
    await g.until((id) => window.__engine.game.scenes.play.geo.swordReady(id) && window.__engine.game.scenes.play.geo.art().kat.ok, 600, id); await g.frames(30);
    let n = 0; const snap = async () => { await g.page.screenshot({ path: `${dir}${String(n++).padStart(3, '0')}.png` }); };
    const film = ['r3', 'w4'].includes(id);
    if (film) for (let i = 0; i < 6; i++) { await snap(); await g.frames(2); }
    for (const [x0, y0, dx, dy] of [[520, 120, 26, 24], [640, 300, 22, -30], [500, 230, 36, 2]]) {
      const v = await P(g, () => geo.toScreen(arg[0], arg[1]), [x0, y0]), k = await P(g, () => P.view.s);
      await g.down(v.x, v.y);
      for (let i = 1; i <= 6; i++) { await g.frames(1); await g.move(v.x + dx * i * k, v.y + dy * i * k); if (film) await snap(); if (i === 5 && x0 === 520) await g.page.screenshot({ path: `${OUT}line-${id}-844x390.png` }); }
      await g.frames(1); await g.up(v.x + dx * 6 * k, v.y + dy * 6 * k);
      if (film) for (let i = 0; i < 10; i++) { await g.frames(2); await snap(); } else await g.frames(30);
      if (film && x0 === 520) await g.page.screenshot({ path: `${OUT}fight-${id}-after-844x390.png` });
    }
    if (film) { await gif(dir, `fight-${id}.gif`); }
    await g.close();
  }
  rmSync(TMP, { recursive: true, force: true });
  t.ok('frames written', true);
}
