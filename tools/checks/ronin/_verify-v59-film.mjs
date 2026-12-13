// Run by name: V_W=844 V_H=390 V_DIR=<dir> node tools/checks/run.mjs ronin _verify-v59-film --jobs 1
// Verifier v59: night 5 filmed and measured, nobody touched. Set up directly (and said here): the save (lessonDone, nights 1 to 4 sealed),
// the night picked, his hearts held at 99 every frame (so the column can be watched to its worst), the shuriken filled once for bullet time
// (then a real tap starts it), and for the dawn a second night with the waves emptied and the incense run down to 0.5 s.
// Writes: frames for a GIF of the first 22 s (every 5th frame), stills of the eave thrower the moment he becomes touchable, the crowded
// moment, bullet time with the column, the dawn; and render time per frame on nights 4 and 5 at the crowded moment (headless, no throttle).
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const HOLD = `(() => { const P = window.__engine.game.scenes.play; const f = () => { const S = P.state; if (S && !S.over) S.lives = 99; requestAnimationFrame(f); }; requestAnimationFrame(f); })()`;
const open = async (t, w, h, id) => {
  const g = await t.boot({ slug: 'ronin', w, h });
  await g.ev((id) => {
    const E = window.__engine, P = E.game.scenes.play;
    E.save.set('lessonDone', true); E.save.set('linesSeen', [1, 2, 3, 4, 5]);
    E.save.set('nights', { 1: { seals: { fire: 'fire' } }, 2: { seals: { fire: 'blood' } }, 3: { seals: { fire: 'sword' } }, 4: { seals: { fire: 'fire' } } });
    P.geo.pickNight(id); E.setScene('play');
  }, id);
  await g.ev(HOLD); await g.frames(2);
  return g;
};
const tNow = (g) => g.ev(() => 60 - window.__engine.game.scenes.play.state.clock);
const shot = (g, path) => g.page.screenshot({ path });

export default async function (t) {
  const w = +(process.env.V_W || 844), h = +(process.env.V_H || 390), dir = process.env.V_DIR, gif = process.env.V_GIF === '1';
  mkdirSync(join(dir, 'gif'), { recursive: true });
  const g = await open(t, w, h, 5);
  let n = 0, eaveShot = false;
  const eaveLog = [];
  while ((await tNow(g)) < 47) {
    await g.frames(5);
    const tt = await tNow(g);
    if (gif && tt < 22) await shot(g, join(dir, 'gif', `${String(n++).padStart(4, '0')}.png`));
    const ev = await g.ev(() => { const P = window.__engine.game.scenes.play, G = P.geo, v = P.view; return P.state.fighters.filter((e) => e.eave && !e.dead && !e.gone && e.state !== 'adv' && e.state !== 'recover').map((e) => { const m = G.marks(e); return { id: e.id, x: Math.round(e.x), st: e.state, hid: G.hid(e), headTopScreen: Math.round(G.toScreen(m.head[0], m.head[1] - m.r).y), feetScreen: Math.round(G.toScreen(e.x, e.y).y) }; }); });
    for (const e of ev) eaveLog.push({ t: +tt.toFixed(2), ...e });
    if (!eaveShot && ev.some((e) => !e.hid && e.st === 'walkh')) { eaveShot = true; await shot(g, join(dir, `eave-touchable-${w}x${h}.png`)); }
    if (Math.abs(tt - 30) < 0.05) { await shot(g, join(dir, `mid-${w}x${h}.png`)); }
  }
  await shot(g, join(dir, `crowd-${w}x${h}.png`));
  const crowd = await g.ev(() => { const P = window.__engine.game.scenes.play, G = P.geo; const L = P.state.fighters.filter((e) => !e.dead && !e.gone); return { n: L.length, hid: L.filter((e) => G.hid(e)).length, door: L.filter((e) => e.x > 721).length, xs: L.map((e) => Math.round(e.x)).sort((a, b) => a - b) }; });
  const t0 = Date.now(); await g.frames(120); const ms5 = (Date.now() - t0) / 120;
  // bullet time with the column: the shuriken filled (set), then a real tap on empty sky
  await g.ev(() => { window.__engine.game.scenes.play.state.focus = 1; });
  await g.tap(Math.round(w * 0.2), Math.round(h * 0.15));
  await g.frames(20); await shot(g, join(dir, `bt-${w}x${h}.png`));
  const bt = await g.ev(() => { const S = window.__engine.game.scenes.play.state, G = window.__engine.game.scenes.play.geo; return { on: !!S.pk, peak: S.fighters.filter((e) => e.peak).length, peakHid: S.fighters.filter((e) => e.peak && G.hid(e)).length, hidNow: S.fighters.filter((e) => !e.dead && G.hid(e)).length }; });
  await g.close();
  // night 4 at the same moment, for the render time
  const g4 = await open(t, w, h, 4);
  while ((await tNow(g4)) < 47) await g4.frames(60);
  const t1 = Date.now(); await g4.frames(120); const ms4 = (Date.now() - t1) / 120;
  const crowd4 = await g4.ev(() => window.__engine.game.scenes.play.state.fighters.filter((e) => !e.dead && !e.gone).length);
  await g4.close();
  // a dawn on night 5
  const gd = await open(t, w, h, 5);
  await gd.ev(() => { const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.clock = 0.5; });
  const dawnRx = [];
  for (let i = 0; i < 16; i++) { await gd.frames(30); await shot(gd, join(dir, `dawn-${w}x${h}-${String(i).padStart(2, '0')}.png`)); dawnRx.push(await gd.ev(() => window.__engine.game.scenes.play.geo.gate().rx)); }
  await gd.close();
  const maxOver = eaveLog.filter((e) => !e.hid).reduce((m, e) => Math.min(m, e.headTopScreen), 999);
  const maxOverHid = eaveLog.filter((e) => e.hid).reduce((m, e) => Math.min(m, e.headTopScreen), 999);
  const offTouch = eaveLog.filter((e) => !e.hid && e.headTopScreen < 0);
  t.ok(`${w}x${h}: eave thrower's highest head top on screen while touchable ${maxOver} px (hidden: ${maxOverHid}); frames touchable with head off: ${offTouch.length}, states ${[...new Set(offTouch.map((e) => e.st))]}, x ${offTouch.length ? Math.max(...offTouch.map((e) => e.x)) + '..' + Math.min(...offTouch.map((e) => e.x)) : '-'}`, maxOver >= 0);
  t.ok(`${w}x${h}: crowd at 47 s: ${JSON.stringify(crowd)}; night 4: ${crowd4}`, true);
  t.ok(`${w}x${h}: headless ms per frame at the crowded moment: night 5 ${ms5.toFixed(1)}, night 4 ${ms4.toFixed(1)}`, true);
  t.ok(`${w}x${h}: bullet time with the column: ${JSON.stringify(bt)}`, bt.on && bt.peakHid === 0);
  t.ok(`${w}x${h}: dawn rx ${[...new Set(dawnRx)]}`, true);
}
