// prd-v0.14.2's frames: his paintings at the hermitage.   node tools/checks/ronin/_film-paintings.mjs [stills|gif]
// stills: frames-v14/paintings.jpg (six moments at 844x390, two at 667x375). gif: frames-v14/paintings.gif (ten seconds of the fight, only if anything moves).
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';
import { tapStage } from './_kit.mjs';

const what = process.argv[2] || 'stills', OUTD = 'docs/games/ronin/frames-v14';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
mkdirSync(OUTD, { recursive: true });
const tmp = (n) => { const d = join(tmpdir(), 'ronin-p-' + n); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); return d; };
async function night1({ w = 844, h = 390, dpr = 2 } = {}) {
  const g = await boot({ slug: 'ronin', w, h, dpr });
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.game.scenes.play.geo.pickNight(1); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; });
  await g.frames(2);
  return g;
}
const men = (g, xs) => P(g, () => { S.kneel = null; for (const [x, tell] of arg) { const b = geo.spawn({ kit: 'throw', s: x < 437 ? -1 : 1 }); b.x = x; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = 100; b.st = 100 * tell; } return 1; }, xs);

async function stills() {
  const D = tmp('stills'), files = [], shot = async (g, name, cap) => { const p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, cap]); };
  let g = await night1(); await g.frames(25); await shot(g, 'kneel', 'kneeling at the start, 844x390'); await P(g, () => { S.kneel = null; return 1; }); await g.frames(50); await shot(g, 'empty', 'empty'); await g.close();
  g = await night1(); await men(g, [[607, 0.6], [661, 0.5], [723, 0.4]]); await g.frames(30); await shot(g, 'right', 'three wound up on the right (607, 661, 723)'); await g.close();
  g = await night1(); await men(g, [[456, 0.6], [330, 0.5]]); await g.frames(30); await shot(g, 'post', 'a man at the post (456)'); await g.close();
  g = await night1(); await men(g, [[607, 0.2], [270, 0.2]]); await P(g, () => { S.focus = 1; return 1; }); await tapStage(g, [437, 120]); await g.frames(25); await shot(g, 'btl', 'bullet time'); await g.close();
  g = await night1(); await P(g, () => { S.kneel = null; S.clock = 0.01; return 1; }); await g.frames(160); await shot(g, 'dawn', 'dawn'); await g.close();
  for (const [w, h] of [[667, 375]]) {
    g = await night1({ w, h }); await men(g, [[607, 0.6], [661, 0.5], [723, 0.4], [270, 0.5]]); await g.frames(30); await shot(g, 'p1', 'phone size 667x375, a fight'); await g.close();
    g = await night1({ w, h }); await P(g, () => { S.kneel = null; return 1; }); await g.frames(40); await shot(g, 'p2', 'phone size, empty'); await g.close();
  }
  const cap = (f, c, i) => ['-i', f];
  execFileSync('montage', [...files.map(([f]) => f), '-tile', '2x', '-geometry', '+4+4', '-background', '#0a0709', join(tmpdir(), 'ronin-p-sheet.png')], { stdio: 'inherit' });
  execFileSync('convert', [join(tmpdir(), 'ronin-p-sheet.png'), '-resize', '1700x', '-quality', '86', `${OUTD}/paintings.jpg`]);
  console.log(files.map(([f, c]) => c + ': ' + f).join('\n'));
}
if (what === 'stills') await stills();
