// prd-v0.11.3's GIF, from the real game on the fake clock: night 1, a kunai cut from the air (PARRY, pale, one tick) and its thrower running
// off; then, at the wind (10, night 1's first number), a second thrower's kunai cut: PARRY in grey, no tick, and he goes home too.
// node tools/checks/ronin/_film-parry.mjs   ->   docs/games/ronin/frames-v11/parry-leaves.gif
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';
import { put } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const DIR = join(tmpdir(), 'ronin-v1113-parry'); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
const g = await boot({ slug: 'ronin', w: 844, h: 390 });
await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.game.scenes.play.geo.pickNight(1); E.setScene('play'); });
await g.frames(2);
await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
let n = 0;
const shot = async (k = 1) => { for (let i = 0; i < k; i++) { await g.frames(2); await g.page.screenshot({ path: `${DIR}/${String(n++).padStart(4, '0')}.png` }); } };
async function one(dx) {
  const id = await put(g, { kit: 'throw', dx });
  await P(g, () => { const b = S.fighters.find((f) => f.id === arg); b.state = 'tell'; b.wt = T.attacks.throw.wind; b.st = 0; b.done = false; b.thrown = 0; b.held = false; return 1; }, id);
  for (let i = 0; i < 200; i++) { const k = (await P(g, () => geo.shots()))[0]; if (k && Math.abs(k.x - 437) < 100) break; await shot(); }
  const k = (await P(g, () => geo.shots()))[0];
  const v = await g.ev(([x, y]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(x + 6, y - 34), G.toScreen(x - 6, y + 34)]; }, [k.x, k.y]);
  await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [3, v[1].x - v[0].x, v[1].y - v[0].y]]);
  await shot(45);
}
await shot(8);
await one(230);
await P(g, () => { S.bal = 10; return 1; }); await shot(20); // the night at the wind: the level named, the look eased in
await one(-230);
execFileSync('node', ['tools/sketch.mjs', 'frames', DIR, 'docs/games/ronin/frames-v11/parry-leaves.gif', '--fps', '20'], { stdio: 'inherit' });
await g.close();
process.exit(0);
