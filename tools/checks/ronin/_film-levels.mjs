// The frames for prd-v0.27 (the levels are the powers), in the real game on the fake clock at 844x390: BLOOD's hearts coming back, LIGHT's
// circles arriving, a hand struck at FIRE, a body struck at VOID; each as frames for a GIF, and a still of its key moment. Set up directly: a
// fresh save, night 2, the number one stroke short of the level, his hearts, the men placed and held; every cut and disarm is a real stroke.
//   node tools/checks/ronin/_film-levels.mjs <dir>     (then, for each of blood, light, fire, void: node tools/sketch.mjs frames <dir>/<k> <out.gif> --fps 15)
import { mkdirSync } from 'node:fs';
import { boot } from '../exact.mjs';

const DIR = process.argv[2] || '/tmp/levels';
const w = 844, h = 390;
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
let n = 0, sub = '';
const shot = (g) => g.page.screenshot({ path: `${DIR}/${sub}/${String(n++).padStart(4, '0')}.png` });
const still = (g, name) => g.page.screenshot({ path: `${DIR}/${name}.png` });
const roll = async (g, frames, step = 4) => { for (let i = 0; i < frames; i += step) { await g.frames(step); await shot(g); } };
const scr = (g, p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
async function flick(g, p, dir, len = 70) { // a real stroke through p along dir, filmed a frame at a time
  const a = await scr(g, [p[0] - dir[0] * len, p[1] - dir[1] * len]), b = await scr(g, [p[0] + dir[0] * len, p[1] + dir[1] * len]);
  await g.down(a.x, a.y); for (let i = 1; i <= 4; i++) { await g.frames(1); await g.move(a.x + (b.x - a.x) * i / 4, a.y + (b.y - a.y) * i / 4); await shot(g); }
  await g.frames(1); await g.up(b.x, b.y); await g.frames(1); await shot(g);
}
async function night(k, bal) {
  sub = k; n = 0; mkdirSync(`${DIR}/${k}`, { recursive: true });
  const g = await boot({ slug: 'ronin', w, h });
  await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', {}); E.game.scenes.play.geo.pickNight(2); E.setScene('play'); });
  await g.frames(2); await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = arg; return 1; }, bal); await g.frames(80);
  return g;
}
const put = (g, kit, dx, tell = 0.05) => P(g, () => { const b = geo.spawn({ kit: arg.kit, s: arg.dx < 0 ? -1 : 1 }); b.x = 437 + arg.dx; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = 100; b.st = 100 * arg.tell; return b.id; }, { kit, dx, tell });
const hand = (g, id) => P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id);
const chest = (g, id) => P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id);

// BLOOD: one heart left, -34; a real cut through a ninja; the two lost hearts fly back
{
  const g = await night('blood', -34); await P(g, () => { S.lives = 1; return 1; });
  const id = await put(g, 'throw', 150); await put(g, 'slash', -230);
  await roll(g, 40);
  await flick(g, await chest(g, id), [1, 0.15]);
  for (let i = 0; i < 70; i++) { await g.frames(2); if (i % 2) await shot(g); if (i === 20) await still(g, 'blood'); }
  await g.close();
}
// LIGHT: 43; a real disarm; the circles grow onto the hands of the three men left; then a stroke through one circle's outer part
{
  const g = await night('light', 43);
  const a = await put(g, 'slash', -120); await put(g, 'slash', 180); await put(g, 'throw', 260); await put(g, 'throw', -260);
  await roll(g, 40);
  const ha = await hand(g, a); await flick(g, ha, [-0.48, 0.88]);
  for (let i = 0; i < 60; i++) { await g.frames(2); if (i % 2) await shot(g); if (i === 22) await still(g, 'light'); }
  await g.close();
}
// FIRE: -64; a real cut takes it to FIRE; then a stroke through a swordsman's hand: he falls, cut in two
{
  const g = await night('fire', -64);
  const k = await put(g, 'throw', 160), b = await put(g, 'slash', -120);
  await roll(g, 30);
  await flick(g, await chest(g, k), [1, 0.15]);
  await roll(g, 50);
  await flick(g, await hand(g, b), [-0.48, 0.88]);
  for (let i = 0; i < 50; i++) { await g.frames(2); if (i % 2) await shot(g); if (i === 6) await still(g, 'fire'); }
  await g.close();
}
// VOID: 83; a real disarm takes it to VOID; then a stroke straight through a ninja's chest: he drops nothing, bleeds nothing, and walks home
{
  const g = await night('void', 83);
  const a = await put(g, 'slash', -120), k = await put(g, 'throw', 160);
  await roll(g, 30);
  await flick(g, await hand(g, a), [-0.48, 0.88]);
  await roll(g, 50);
  await flick(g, await chest(g, k), [1, 0.15]);
  for (let i = 0; i < 50; i++) { await g.frames(2); if (i % 2) await shot(g); if (i === 6) await still(g, 'void'); }
  await g.close();
}
process.exit(0);
