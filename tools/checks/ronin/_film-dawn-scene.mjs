// The film for prd-v0.12 part B (night 1's dawn, watched): dawn-scene.gif (the whole scene, the first time, at 844x390) and dawn-scene.jpg (a
// contact sheet, one still per step of section 8's list).   node tools/checks/ronin/_film-dawn-scene.mjs [dir] [fps]
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { boot } from '../exact.mjs';

const DIR = process.argv[2] || 'docs/games/ronin/frames-v12', FPS = +(process.argv[3] || 12), TMP = `${DIR}/.tmp-scene`;
rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true });
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const [w, h] = [844, 390];
const g = await boot({ slug: 'ronin', w, h });
for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
await g.ev(() => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(1); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.kneel = null; });
await g.frames(30);
await P(g, () => { S.bal = 0; S.fighters = []; S.clock = 0.01; return 1; });
await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn; }, 600);
const T = await P(g, () => T.scene), Q = await P(g, () => geo.scene().cues), step = Math.round(60 / FPS);
// the stills: one per step of the list (section 8) and one per panel, at the moment each reads best
const F = T.full.face, P0 = T.full.panel, fi = [Q.face + F[0] * 0.95, Q.face + F[0] + F[1] + F[2] * 0.45, Q.face + F[0] + F[1] + F[2] + F[3] * 0.6];
const STILLS = [['1 he kneels at the cleft', Q.fade[2] + 0.2], ...(Q.words != null ? [['2 TWENTY YEARS AGO', Q.words + T.full.words[0] + 0.5]] : []),
  ...Q.panels.map((p, i) => [`3.${i + 1} ${p.f}`, p.at + Math.min(p.hold - 0.1, P0[0] + T.caption.delay + T.caption.in + 0.2)]),
  ['4 young', fi[0]], ['4 the ink runs', fi[1]], ['4 old', fi[2]], ['4 the hat\'s shadow', Q.face + F[0] + F[1] + F[2] + F[3] + F[4] * 0.45],
  ['5 drawn out of the rock', Q.pull[1] - 0.05], ['5 the cloth comes off', Q.unwrap[0] + 0.55], ['6 the regard', Q.draw - 0.8], ['7 the draw', Q.draw + 0.05], ['8 the flame cut', Q.draw + 0.45],
  ['9 the sheath', Q.sheathe + 1.1], ['10 the character and seal', null]].sort((x, y) => (x[1] ?? 1e9) - (y[1] ?? 1e9));
let n = 0, si = 0; const stills = [];
for (;;) {
  const sc = await P(g, () => geo.scene());
  if (!sc || sc.done) break;
  while (si < STILLS.length && STILLS[si][1] != null && sc.t >= STILLS[si][1]) { const f = `${TMP}/still-${si}.png`; await g.page.screenshot({ path: f }); stills.push([STILLS[si][0], f]); si++; }
  await g.page.screenshot({ path: `${TMP}/f${String(n++).padStart(4, '0')}.png` });
  await g.frames(step);
}
for (let i = 0; i < 2 * FPS; i++) { await g.page.screenshot({ path: `${TMP}/f${String(n++).padStart(4, '0')}.png` }); await g.frames(step); } // the dawn going on
await g.frames(240); const last = `${TMP}/still-last.png`; await g.page.screenshot({ path: last }); stills.push([STILLS[STILLS.length - 1][0], last]);
console.log('errors', JSON.stringify(g.errors()));
await g.close();
const gw = 500;
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', `${TMP}/f%04d.png`, '-vf', `scale=${gw}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, `${DIR}/dawn-scene.gif`]);
const tw = 422, th = Math.round(h * tw / w), cols = 4, rows = Math.ceil(stills.length / cols);
const lab = (s) => s.replace(/'/g, '’').replace(/:/g, '\\:');
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...stills.flatMap(([, f]) => ['-i', f]), '-filter_complex',
  stills.map(([l], i) => `[${i}]scale=${tw}:${th},drawtext=text='${lab(l)}':x=8:y=8:fontsize=15:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=4[s${i}]`).join(';') + ';' +
  Array.from({ length: rows * cols - stills.length }, (_, i) => `color=c=black:s=${tw}x${th}:d=1[z${i}]`).join(';') + (rows * cols > stills.length ? ';' : '') +
  [...stills.map((_, i) => `[s${i}]`), ...Array.from({ length: rows * cols - stills.length }, (_, i) => `[z${i}]`)].join('') +
  `xstack=inputs=${rows * cols}:layout=${Array.from({ length: rows * cols }, (_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * th}`).join('|')}`, '-frames:v', '1', '-q:v', '3', `${DIR}/dawn-scene.jpg`]);
if (!process.env.KEEP) rmSync(TMP, { recursive: true, force: true });
console.log('frames', n, 'stills', stills.length);
