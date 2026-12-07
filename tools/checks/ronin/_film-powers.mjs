// The frames for prd-v0.18 (acceptance 1), in the real game on the fake clock at 844x390: a heart taken (blood) and a wave (light), each from
// two seconds before to two after, as frames for powers.gif; and the stills for powers.jpg: the ring at one, three and five, a wave to one side,
// void's to both, the heart in flight, the lines at dawn, the card's marks. Set up directly: the seals held, the number, his hearts, the men placed
// and held (and for the film the ring's first four steps); every cut, disarm and tap is a real stroke.
//   node tools/checks/ronin/_film-powers.mjs <dir>     (then: node tools/sketch.mjs frames <dir>/gif <out.gif> --fps 15)
import { mkdirSync } from 'node:fs';
import { boot } from '../exact.mjs';

const DIR = process.argv[2] || '/tmp/powers'; mkdirSync(`${DIR}/gif`, { recursive: true }); mkdirSync(`${DIR}/still`, { recursive: true });
const w = 844, h = 390;
let n = 0;
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const shot = (g) => g.page.screenshot({ path: `${DIR}/gif/${String(n++).padStart(4, '0')}.png` });
const still = (g, name) => g.page.screenshot({ path: `${DIR}/still/${name}.png` });
const roll = async (g, frames, step = 4) => { for (let i = 0; i < frames; i += step) { await g.frames(step); await shot(g); } };
const scr = (g, p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
async function flick(g, p, dir, len = 70, film = false) { // a real stroke into p along dir, filmed a frame at a time when asked
  const a = await scr(g, [p[0] - dir[0] * len, p[1] - dir[1] * len]), b = await scr(g, [p[0] + dir[0] * len, p[1] + dir[1] * len]);
  await g.down(a.x, a.y); for (let i = 1; i <= 4; i++) { await g.frames(1); await g.move(a.x + (b.x - a.x) * i / 4, a.y + (b.y - a.y) * i / 4); if (film) await shot(g); }
  await g.frames(1); await g.up(b.x, b.y); await g.frames(1); if (film) await shot(g);
}
async function night(nights, bal, o = {}) {
  const g = await boot({ slug: 'ronin', w, h });
  await g.ev(([nights, id]) => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', nights); E.game.scenes.play.geo.pickNight(id); E.setScene('play'); }, [nights, o.id || 4]);
  await g.frames(2); await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = arg; return 1; }, bal); await g.frames(80);
  return g;
}
const put = (g, kit, dx, tell = 0.05) => P(g, () => { const b = geo.spawn({ kit: arg.kit, s: arg.dx < 0 ? -1 : 1 }); b.x = 437 + arg.dx; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = 100; b.st = 100 * arg.tell; return b.id; }, { kit, dx, tell });
const hand = (g, id) => P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id);
const chest = (g, id) => P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id);

// the heart: blood held at -50, two hearts; a ninja butchered with three strokes; his heart flies to the third
{
  const g = await night({ 2: { seals: { fire: 'blood' } } }, -50);
  await P(g, () => { S.lives = 2; return 1; });
  const id = await put(g, 'throw', 150), other = await put(g, 'slash', -230); void other;
  await roll(g, 120);
  const c = await chest(g, id);
  await flick(g, c, [1, 0.15], 70, true); await g.frames(3); await shot(g); await flick(g, [c[0], c[1] + 10], [0, 1], 70, true); await g.frames(3); await shot(g); await flick(g, [c[0], c[1] + 20], [1, -0.4], 70, true);
  for (let i = 0; i < 40; i++) { await g.frames(2); if (i % 2) await shot(g); if (i === 15) await still(g, 'heart-flight'); }
  await roll(g, 110);
  await g.close();
}
// the wave: light held at +50, the ring at four; three men right, one left; the fifth disarm (a real stroke through his hand) fills it
{
  const g = await night({ 2: { seals: { void: 'light' } } }, 50);
  await P(g, () => { S.pw.ring = 1; S.pw.ringAt = -9; return 1; }); await g.frames(30); await still(g, 'ring-1');
  await P(g, () => { S.pw.ring = 3; S.pw.ringAt = -9; return 1; }); await g.frames(5); await still(g, 'ring-3');
  await P(g, () => { S.pw.ring = 4; S.pw.ringAt = -9; return 1; });
  const R = [await put(g, 'slash', 170), await put(g, 'throw', 250), await put(g, 'spear', 330)], L = await put(g, 'armor', -270); void R; void L;
  const left = await put(g, 'slash', -110, 0);
  await roll(g, 120);
  const hd = await hand(g, left);
  await flick(g, hd, [Math.cos(Math.PI / 2 + 0.5), Math.sin(Math.PI / 2 + 0.5)], 35, true);
  for (let i = 0; i < 40; i++) { await g.frames(2); if (i % 2) await shot(g); if (i === 13) await still(g, 'wave-one'); }
  await roll(g, 100);
  await g.close();
}
// the ring full, waiting (the last seconds of a night), and void's wave to both sides
{
  const g = await night({ 2: { seals: { void: 'light' } } }, 50);
  await put(g, 'slash', 200); await P(g, () => { S.clock = 1.5; S.pw.ring = 5; S.pw.ringAt = -9; return 1; }); await g.frames(20); await still(g, 'ring-5');
  await g.close();
  const v = await night({ 1: { seals: { void: 'void' } }, 2: { seals: { void: 'void' } }, 3: { seals: { void: 'void' } } }, 90);
  for (const [k, dx] of [['slash', 170], ['heavy', 290], ['armor', -200], ['throw', -320]]) await put(v, k, dx);
  await P(v, () => { S.pw.ring = 5; return 1; }); await v.frames(17); await still(v, 'wave-both');
  await v.close();
}
// the dawn's lines: blood first earned; void first earned (its line broken in two)
for (const [name, nights, bal] of [['line-blood', { 2: { seals: { fire: 'sword' } } }, -50], ['line-void', { 1: { seals: { void: 'light' } }, 2: { seals: { void: 'wind' } }, 3: { seals: { void: 'wind' } } }, 90]]) {
  const g = await night(nights, bal);
  await P(g, () => { S.kills = 3; S.disarms = 7; S.fighters = []; S.clock = 0.01; return 1; });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > S.dawn.readyAt + 0.6; }, 2000);
  await still(g, name);
  await g.close();
}
// the card of the seven, on a night that holds fire, earth and void, every power held: the four marks
{
  const g = await night({ 4: { best: 0, seals: { fire: 'fire', earth: 'earth', void: 'void' } } }, 90);
  await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.now - S.overAt > window.__engine.game.TUNING.over.wait + 0.4; }, 2000);
  const r = await P(g, () => geo.sealRect(E)); await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(3);
  await still(g, 'card');
  await g.close();
}
console.log(`${n} frames, stills in ${DIR}/still`);
