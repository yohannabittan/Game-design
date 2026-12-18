// Films a halberdier cut at the top of a palace stair (v0.41): a real stroke through his body the moment he is drawn there. Skipped by the suite (leading _).
//   SIDE=-1|1 W=874 H=402 NAME=stairs-left OUT=dir npm run -s check ronin _film-stairs41
import { mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { night } from './_verify-v67-kit.mjs';

const ENV = process.env, SIDE = +(ENV.SIDE || -1), W = +(ENV.W || 874), H = +(ENV.H || 402), NAME = ENV.NAME || (SIDE < 0 ? 'stairs-left' : 'stairs-right');
const OUT = ENV.OUT || '/home/user/wt-ronin83/docs/games/ronin/frames-v41', RAW = ENV.RAW || `/tmp/stairs41-${NAME}`;
export default async function (t) {
  mkdirSync(OUT, { recursive: true }); rmSync(RAW, { recursive: true, force: true }); mkdirSync(RAW, { recursive: true });
  const g = await night(t, 6, { w: W, h: H }); let n = 0;
  const shot = async () => { await g.page.screenshot({ path: `${RAW}/${String(n++).padStart(4, '0')}.png` }); };
  const id = await g.S(() => { const b = geo.spawn({ kit: 'spear', s: arg, arr: 'stair', j: 0.5 }); return b.id; }, SIDE);
  for (let i = 0; i < 6; i++) { await g.frames(2); await shot(); } // he comes onto the stair's top
  const f = await g.S(() => { const e = S.fighters.find((q) => q.id === arg), m = geo.marks(e), a = geo.toScreen(m.chest[0] - 28 * (e.f > 0 ? -1 : 1), m.chest[1] - 6), b = geo.toScreen(m.chest[0] + 40 * (e.f > 0 ? -1 : 1), m.chest[1] + 8); return { a, b }; }, id);
  await g.down(f.a.x, f.a.y, 7); await g.frames(1); await shot();
  for (let k = 1; k <= 4; k++) { await g.move(f.a.x + (f.b.x - f.a.x) * k / 4, f.a.y + (f.b.y - f.a.y) * k / 4, 7); await g.frames(1); await shot(); }
  await g.up(f.b.x, f.b.y, 7);
  for (let i = 0; i < 40; i++) { await g.frames(2); await shot(); }
  const dead = await g.S(() => !S.fighters.some((q) => q.id === arg && !q.dead), id); console.log(NAME, 'cut:', dead);
  const x0 = SIDE < 0 ? 0 : Math.round(W * 0.4), cw = Math.round(W * 0.6);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '15', '-i', `${RAW}/%04d.png`, '-filter_complex', `[0:v]crop=${cw}:${H}:${x0}:0,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`, `${OUT}/${NAME}.gif`]);
  t.ok('a halberdier at the top of the stair is cut by a real stroke', dead, ''); t.eq('no console errors', g.errors(), []); await g.close();
}
