// The film for prd-v0.12.3 (the slice through the candle is a blink). slice.jpg: six consecutive 60-fps frames across the cut, the last frame of
// the regard and the next five, each at 844x390 (two columns); slice.gif: from one second before the cut to three seconds after, 30 fps.
//   node tools/checks/ronin/_film-slice.mjs [dir]      (the first clear on a fresh save: the full scene)
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { boot } from '../exact.mjs';

const DIR = process.argv[2] || 'docs/games/ronin/frames-v12', TMP = `${DIR}/.tmp-slice`;
rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true });
const g = await boot({ slug: 'ronin', w: 844, h: 390 });
for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
await g.ev(() => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(1); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.kneel = null; });
await g.frames(30);
await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.bal = 0; S.fighters = []; S.clock = 0.01; });
await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.sc; }, 600);
const T = () => g.ev(() => { const sc = window.__engine.game.scenes.play.state.dawn.sc; return sc.done ? null : { t: sc.t, draw: sc.Q.draw }; });
let s = await T();
while (s && s.t < s.draw - 1.05) { await g.frames(10); s = await T(); }
let n = 0, hit = -1;
while (s && s.t < s.draw + 3.05) {
  if (hit < 0 && s.t >= s.draw) hit = n; // the first frame of the follow-through
  await g.page.screenshot({ path: `${TMP}/f${String(n++).padStart(4, '0')}.png` });
  await g.frames(1); s = await T();
}
console.log('errors', JSON.stringify(g.errors()), 'frames', n, 'first of the follow-through', hit);
await g.close();
const six = [-1, 0, 1, 2, 3, 4].map((k) => `${TMP}/f${String(hit + k).padStart(4, '0')}.png`);
execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', ...six.flatMap((f) => ['-i', f]), '-filter_complex',
  six.map((_, i) => `[${i}]drawtext=text='${i === 0 ? 'the regard' : '+' + i + ' (' + (i * 16.7).toFixed(0) + ' ms)'}':x=8:y=8:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=4[s${i}]`).join(';') + ';' +
  six.map((_, i) => `[s${i}]`).join('') + 'xstack=inputs=6:layout=0_0|844_0|0_390|844_390|0_780|844_780', '-frames:v', '1', '-q:v', '3', `${DIR}/slice.jpg`]);
execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', '-framerate', '30', '-i', `${TMP}/f%04d.png`, '-vf', 'select=not(mod(n\\,2)),setpts=N/30/TB,scale=560:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle', '-r', '30', `${DIR}/slice.gif`]);
if (!process.env.KEEP) rmSync(TMP, { recursive: true, force: true });
