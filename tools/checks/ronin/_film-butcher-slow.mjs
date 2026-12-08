// prd-v0.24.1's GIF, from the real game on the fake clock.   node tools/checks/ronin/_film-butcher-slow.mjs
// frames-v24/butcher-slow.gif: night 4, a slow wide scribble (legs of 180 units at 180 px a second, a careful mouse) across one brute: BUTCHERED;
// then a W of three legs through three throwers 60 apart, each leg felling one: three CUTs, nobody butchered. Real speed.
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { boot } from '../exact.mjs';
import { framesToGif } from '../../sketch.mjs';

const OUTD = 'docs/games/ronin/frames-v24', DIR = join(tmpdir(), 'ronin-film-butcher-slow');
mkdirSync(OUTD, { recursive: true }); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const g = await boot({ slug: 'ronin', w: 844, h: 390 });
await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.game.scenes.play.geo.pickNight(4); E.setScene('play'); });
await g.frames(2);
await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
let n = 0, f = 0;
const shot = async () => { if (f++ % 2 === 0) await g.page.screenshot({ path: join(DIR, `${String(n++).padStart(5, '0')}.png`), clip: { x: 404, y: 90, width: 440, height: 280 } }); };
const run = async (k) => { for (let i = 0; i < k; i++) { await g.frames(1); await shot(); } };
const man = (kit, dx) => P(g, () => { const b = geo.spawn({ kit: arg.kit, s: 1 }); b.x = T.stage.ronin + arg.dx; b.speed = 0; b.gt = 99; b.held = true; b.state = 'tell'; b.wt = 100; b.st = 5; return b.id; }, { kit, dx });
const chest = (id) => P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id);
const stroke = async (stage, px) => {
  const pts = []; for (const p of stage) pts.push(await P(g, () => geo.toScreen(arg[0], arg[1]), p));
  await g.down(pts[0].x, pts[0].y); await run(1);
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], k = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / px); for (let j = 1; j <= k; j++) { await g.move(a.x + (b.x - a.x) * j / k, a.y + (b.y - a.y) * j / k); await run(1); } }
  await g.up(pts.at(-1).x, pts.at(-1).y); await run(1);
};
const b = await man('brute', 200); await run(20);
const c = await chest(b);
await stroke([[c[0] - 90, c[1] - 6], [c[0] + 90, c[1]], [c[0] - 90, c[1] + 6], [c[0] + 90, c[1] + 12]], 3); await run(60);
await P(g, () => { S.halves = []; S.calls = []; return 1; });
const ids = []; for (const dx of [130, 190, 250]) ids.push(await man('throw', dx)); await run(20);
const c0 = await chest(ids[0]);
await stroke([0, 1, 2, 3].map((i) => [c0[0] - 30 + i * 60, c0[1] + (i % 2 ? 70 : -70)]), 10); await run(50);
console.log('butcher-slow.gif', framesToGif(DIR, `${OUTD}/butcher-slow.gif`, 30, 440));
await g.close();
process.exit(0);
