// Films a won dawn at FIRE or BLOOD (v0.41): frames to a folder, then a cropped GIF, and a still of the settled look. Skipped by the suite (leading _).
//   NIGHT=3 LV=fire|blood W=874 H=402 NAME=fire-n3 [T0=-1.5 T1=7 (s from the change) STEP=4] [GIF=1] [STILLS=1] npm run -s check ronin _film-dawn41
import { mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { night } from './_verify-v67-kit.mjs';

const ENV = process.env, N = +(ENV.NIGHT || 3), LV = ENV.LV || 'fire', W = +(ENV.W || 874), H = +(ENV.H || 402), NAME = ENV.NAME || `${LV}-n${N}`;
const T0 = +(ENV.T0 || -1.5), T1 = +(ENV.T1 || 7), // seconds from the change's beginning
   STEP = +(ENV.STEP || 4), OUT = ENV.OUT || '/home/user/wt-ronin83/docs/games/ronin/frames-v41', RAW = ENV.RAW || `/tmp/dawn41-${NAME}`;
const TH = { 2: [15, 35, 65], 3: [15, 35, 70], 4: [20, 45, 80], 5: [25, 55, 95], 6: [25, 55, 100] };
export default async function (t) {
  mkdirSync(OUT, { recursive: true }); rmSync(RAW, { recursive: true, force: true }); mkdirSync(RAW, { recursive: true });
  const g = await night(t, N, { w: W, h: H });
  const bal = ENV.BAL !== undefined ? +ENV.BAL : LV === 'fire' ? -(TH[N][2] + 5) : LV === 'blood' ? -(TH[N][1] + 4) : -(TH[N][0] + 2);
  await g.frames(30);
  await g.S(() => { S.bal = arg; S.lv = arg < -60 ? -3 : -2; S.fighters = []; S.clock = 0.01; S.inv = 99; return 1; }, bal);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn; }, 900);
  const info = await g.S(() => ({ top: S.dawn.top, lv: S.dawn.lv, changeAt: S.dawn.changeAt, nameAt: S.dawn.nameAt })); console.log(NAME, JSON.stringify(info));
  const t0 = info.changeAt + T0; await g.frames(Math.round(t0 * 60)); let n = 0;
  if (!ENV.GIF) { await g.frames(Math.round((T1 - T0) * 60)); }
  for (; ENV.GIF;) { const tt = await g.S(() => S.dawn.t); if (tt > info.changeAt + T1) break; await g.page.screenshot({ path: `${RAW}/${String(n++).padStart(4, '0')}.png` }); await g.frames(STEP); }
  if (ENV.STILLS) { const f = `${RAW}/still.png`; await g.page.screenshot({ path: f }); const x0 = Math.round(W * 0.157), cw = Math.round(W * 0.686); execFileSync('convert', [f, '-crop', `${cw}x${H}+${x0}+0`, '+repage', '-quality', '84', `${OUT}/${NAME}-settled.jpg`]); }
  if (ENV.GIF) { const x0 = Math.round(W * 0.157), cw = Math.round(W * 0.686); execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '15', '-i', `${RAW}/%04d.png`, '-filter_complex', `[0:v]crop=${cw}:${H}:${x0}:0,scale=600:-1,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, `${OUT}/${NAME}.gif`]); }
  console.log('frames', n, 'errors', JSON.stringify(g.errors())); t.eq('no console errors', g.errors(), []); await g.close();
}
