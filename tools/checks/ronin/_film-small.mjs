// prd-v0.15.1's frames: the pass climber at four moments of his climb (both sides, with the forest's for contrast) and the road's two ends.
//   node tools/checks/ronin/_film-small.mjs [climb|road|small]    climb/road write stills to a scratch dir; small writes docs/games/ronin/frames-v15/small.jpg
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { nightN } from './_film-places.mjs';

const what = process.argv[2] || 'climb', OUTD = 'docs/games/ronin/frames-v15';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const D = join(tmpdir(), 'ronin-small'); mkdirSync(D, { recursive: true });

async function climb(n, s, u, name) { // a man climbing onto the night's place from side s, u of the way up
  const g = await nightN(n, { dpr: 2 }); await P(g, () => { S.inv = 99; S.clock = S.night.secs - 2; return 1; });
  await P(g, () => { const b = geo.spawn({ kit: 'throw', s: arg, arr: 'climb', j: 0.5 }); b.speed = 0; window.__b = b; return 1; }, s);
  await P(g, () => { const b = window.__b; b.st = T.move.climb * arg; b.held = true; return 1; }, u);
  await g.frames(2); await P(g, () => { const b = window.__b; b.st = T.move.climb * arg; return 1; }, u);
  const info = await P(g, () => { const b = window.__b, a = geo.toScreen(b.x, b.y); return { x: Math.round(b.x), sx: a.x, sy: a.y }; });
  const p = join(D, name + '.png'); await g.page.screenshot({ path: p }); await g.close(); return [p, info];
}
const crop = (src, info, out) => { const x = Math.max(0, Math.round(info.sx * 2 - 160)); execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-i', src, '-vf', `crop=320:260:${x}:${Math.max(0, Math.round(info.sy * 2 - 200))}`, out]); };
if (what === 'climb') for (const n of (process.argv[3] || '3,2').split(',').map(Number)) for (const s of [-1, 1]) for (const u of [0.05, 0.2, 0.35, 0.5, 0.65]) { const nm = `n${n}s${s}u${u}`; const [p, info] = await climb(n, s, u, nm); crop(p, info, join(D, 'c-' + nm + '.png')); console.log(nm, JSON.stringify(info)); }
console.log(D);
const V7 = { __v: 7, data: { lessonDone: true, dawnSeen: true, last: 1, nights: { 1: { best: 1200, seals: { fire: 'sword', void: 'wind' } }, 3: { best: 0, seals: { earth: 'earth' } } } } };
async function roadAt(w, h, end, name) { // the road with a save of three nights open, slid to its left or right end
  const { boot } = await import('../exact.mjs'); const g = await boot({ slug: 'ronin', w, h, dpr: 2, raw: V7 });
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  await g.tap(w / 2, h / 2); await g.frames(40);
  await g.ev((end) => { const J = window.__engine.game.scenes.journey; J.off = end ? J.road().max : 0; }, end); await g.frames(10);
  const p = join(D, name + '.png'); await g.page.screenshot({ path: p }); await g.close(); return p;
}
if (what === 'road') for (const [w, h] of [[844, 390], [667, 375]]) for (const e of [0, 1]) console.log(await roadAt(w, h, e, `road-${w}-${e}`));
if (what === 'walk') { // frames of the walk (code figure) and him standing (the painting), cropped
  const { boot } = await import('../exact.mjs'); const g = await boot({ slug: 'ronin', w: 844, h: 390, dpr: 3, raw: V7 });
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  await g.tap(844 / 2, 390 / 2); await g.frames(40);
  const J = () => g.ev(() => window.__engine.game.scenes.journey.road());
  let nowAt = [172, 321]; const stand = async (nm) => { const r = await J(); const k = 390 / 402, a = r.walk ? r.walk.at : null; const at = a || { x: nowAt[0], y: nowAt[1] }, sx = (at.x - r.off) * k, sy = at.y * k; await g.page.screenshot({ path: join(D, nm + '.png'), clip: { x: Math.max(0, sx - 30), y: sy - 60, width: 60, height: 70 } }); };
  console.log(JSON.stringify(await J()).slice(0, 400));
  await stand('w0');
  const m = await g.ev(() => { const E = window.__engine, R = E.game.scenes.journey.road(), k = E.h / 402; return [(378 - R.off) * k, (361 - 98) * k]; });
  await g.tap(m[0], m[1]); await g.frames(1);
  for (let i = 1; i <= 8; i++) { await g.frames(7); await stand('w' + i); }
  await g.until(() => !window.__engine.game.scenes.journey.walk, 400); await g.frames(5); nowAt = [378, 361]; await stand('w9'); await g.close();
}
