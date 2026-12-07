// The frames for prd-v0.20 (acceptance 1), in the real game on the fake clock: each wild look for three seconds of a fight (a real cut each
// way, a man at each side), as frames for looks.gif; and stills of each look standing, striking and at dawn at 844x390, and standing at 667x375,
// beside the same moment with no seal held. Set up directly: the seals held (the save, before the play scene starts), the number, the men
// placed and held, his invulnerability; every cut is a real stroke.
//   node tools/checks/ronin/_film-wild.mjs <dir> [stills|gif]   (then: node tools/sketch.mjs frames <dir>/gif <out.gif> --fps 15)
import { mkdirSync } from 'node:fs';
import { boot } from '../exact.mjs';

const DIR = process.argv[2] || '/tmp/wild', MODE = process.argv[3] || 'both';
mkdirSync(`${DIR}/gif`, { recursive: true }); mkdirSync(`${DIR}/still`, { recursive: true });
let n = 0;
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const shot = (g) => g.page.screenshot({ path: `${DIR}/gif/${String(n++).padStart(4, '0')}.png` });
const still = (g, name) => g.page.screenshot({ path: `${DIR}/still/${name}.png` });
const scr = (g, p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
async function flick(g, p, dir, len = 70, film = false) {
  const a = await scr(g, [p[0] - dir[0] * len, p[1] - dir[1] * len]), b = await scr(g, [p[0] + dir[0] * len, p[1] + dir[1] * len]);
  await g.down(a.x, a.y); for (let i = 1; i <= 4; i++) { await g.frames(1); await g.move(a.x + (b.x - a.x) * i / 4, a.y + (b.y - a.y) * i / 4); if (film) await shot(g); }
  await g.frames(1); await g.up(b.x, b.y);
}
export const LOOKS = {
  blood: [{ 2: { seals: { fire: 'blood' } } }, -50],
  fire: [{ 1: { seals: { fire: 'fire' } }, 2: { seals: { fire: 'fire' } }, 3: { seals: { fire: 'fire' } } }, -90],
  light: [{ 2: { seals: { void: 'light' } } }, 50],
  void: [{ 1: { seals: { void: 'void' } }, 2: { seals: { void: 'void' } }, 3: { seals: { void: 'void' } } }, 90],
};
async function night(nights, bal, w, h, id = 4) {
  const g = await boot({ slug: 'ronin', w, h });
  await g.ev(([nights, id]) => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', nights); E.game.scenes.play.geo.pickNight(id); E.setScene('play'); }, [nights, id]);
  await g.frames(2); await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = arg; return 1; }, bal); await g.frames(80);
  for (const [kit, dx] of [['slash', -190], ['throw', 230]]) await P(g, () => { const b = geo.spawn({ kit: arg[0], s: arg[1] < 0 ? -1 : 1 }); b.x = 437 + arg[1]; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = 100; b.st = 5; return 1; }, [kit, dx]);
  await g.frames(20);
  return g;
}
if (MODE !== 'gif') for (const [k, [nights, bal]] of Object.entries(LOOKS)) {
  for (const held of [true, false]) {
    const tag = `${k}-${held ? 'on' : 'off'}`;
    const g = await night(held ? nights : {}, bal, 844, 390);
    await still(g, `${tag}-stand`);
    await flick(g, [520, 250], [0.9, 0.45]); await g.frames(1); await still(g, `${tag}-strike`);
    await g.frames(40); await P(g, () => { S.fighters = []; S.shots = []; S.clock = 0.05; return 1; }); await g.frames(400); await still(g, `${tag}-dawn`);
    await g.close();
    const s = await night(held ? nights : {}, bal, 667, 375); await still(s, `${tag}-small`); await s.close();
  }
}
if (MODE !== 'stills') for (const [k, [nights, bal]] of Object.entries(LOOKS)) { // three seconds each: standing, a cut each way, standing
  const g = await night(nights, bal, 844, 390);
  for (let i = 0; i < 10; i++) { await g.frames(4); await shot(g); }
  await flick(g, [520, 250], [0.9, 0.45], 70, true); for (let i = 0; i < 8; i++) { await g.frames(2); await shot(g); }
  await flick(g, [350, 220], [-0.9, 0.5], 70, true); for (let i = 0; i < 10; i++) { await g.frames(3); await shot(g); }
  await g.close();
}
process.exit(0);
