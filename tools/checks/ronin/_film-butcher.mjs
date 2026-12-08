// prd-v0.24's frames, from the real game on the fake clock.   node tools/checks/ronin/_film-butcher.mjs
// frames-v24/butcher.gif: night 4, one touch with one turn back through a ninja (CUT, its two ticks and the empty third place), then a fresh
// ninja and one touch scribbled back and forth across him, three legs at about 600 px a second (BUTCHERED); shown at half speed.
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { boot } from '../exact.mjs';
import { framesToGif } from '../../sketch.mjs';

const OUTD = 'docs/games/ronin/frames-v24', DIR = join(tmpdir(), 'ronin-film-butcher');
mkdirSync(OUTD, { recursive: true }); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const g = await boot({ slug: 'ronin', w: 844, h: 390 });
await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.game.scenes.play.geo.pickNight(4); E.setScene('play'); });
await g.frames(2);
await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
let n = 0;
const run = async (k) => { for (let i = 0; i < k; i++) { await g.frames(1); await g.page.screenshot({ path: join(DIR, `${String(n++).padStart(5, '0')}.png`), clip: { x: 422, y: 120, width: 400, height: 240 } }); } };
const man = async () => {
  const id = await P(g, () => { const b = geo.spawn({ kit: 'throw', s: 1 }); b.x = T.stage.ronin + 190; b.speed = 0; b.gt = 99; b.held = true; b.state = 'tell'; b.wt = 100; b.st = 5; return b.id; });
  await run(12);
  return P(g, () => geo.marks(S.fighters.find((f) => f.id === arg)).chest, id);
};
const scribble = async (c, legs) => {
  const pts = []; for (let i = 0; i <= legs; i++) pts.push(await P(g, () => geo.toScreen(arg[0], arg[1]), [c[0] + (i % 2 ? 55 : -55), c[1] + (i - legs / 2) * 6]));
  await g.down(pts[0].x, pts[0].y); await run(1);
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], k = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 10); for (let j = 1; j <= k; j++) { await g.move(a.x + (b.x - a.x) * j / k, a.y + (b.y - a.y) * j / k); await run(1); } }
  await g.up(pts.at(-1).x, pts.at(-1).y); await run(1);
};
await scribble(await man(), 2); await run(70);
await P(g, () => { S.halves = []; S.calls = []; return 1; });
await scribble(await man(), 3); await run(60);
console.log('butcher.gif', framesToGif(DIR, `${OUTD}/butcher.gif`, 30, 400)); // 60 frames a second shown at 30: half speed
await g.close();
process.exit(0);
