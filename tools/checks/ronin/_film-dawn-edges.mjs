// v0.14.3: the dawn's rise against each painted place's edge. node tools/checks/ronin/_film-dawn-edges.mjs [stills|sheet]
// stills: scratch PNGs of the highest point of the rise and the settled dawn, nights 1 to 3, at three phone sizes.
// sheet: docs/games/ronin/frames-v14/dawn-edges.jpg, the same as one contact sheet (the check dawn-scene.mjs samples the top rows itself).
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { nightN } from './_film-places.mjs';

const what = process.argv[2] || 'stills', OUTD = 'docs/games/ronin/frames-v14', SIZES = [[874, 402], [844, 390], [667, 375]];
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const D = join(tmpdir(), 'ronin-dawn-edges'); rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true });

export async function dawnAt(g, mode) { // mode 'peak': the view at its highest (the rise just done); 'settled': well after, the seal and buttons up
  await P(g, () => { S.fighters = []; S.clock = 0.01; S.kneel = null; return 1; });
  for (let i = 0; i < 900 && !(await P(g, () => S.over && !!S.dawn)); i++) await g.frames(1);
  await P(g, () => { const d = S.dawn; if (d.sc) d.sc.done = true; /* night 1: past the watched scene, to the dawn's own rise */ return 1; });
  await P(g, (m) => { const d = S.dawn, c = d.lost ? T.dawn.lost.cam : T.dawn.cam; d.t = m === 'peak' ? c[1] : Math.max(d.readyAt || 0, c[1] + 3); return 1; }, mode);
  await g.frames(mode === 'peak' ? 1 : 12);
}
const files = [];
for (const n of [1, 2, 3]) for (const [w, h] of SIZES) {
  const g = await nightN(n, { w, h, dpr: 1 });
  await P(g, () => { S.inv = 99; return 1; });
  for (const mode of ['peak', 'settled']) {
    if (mode === 'settled') { await g.close(); const g2 = await nightN(n, { w, h, dpr: 1 }); await P(g2, () => { S.inv = 99; return 1; }); await dawnAt(g2, mode); const p = `${D}/n${n}-${w}-${mode}.png`; await g2.page.screenshot({ path: p }); files.push([p, `night ${n} ${w}x${h} settled`]); await g2.close(); break; }
    await dawnAt(g, mode); const p = `${D}/n${n}-${w}-${mode}.png`; await g.page.screenshot({ path: p }); files.push([p, `night ${n} ${w}x${h} highest`]);
  }
}
if (what === 'sheet') {
  mkdirSync(OUTD, { recursive: true });
  // contact sheet: three sizes across, rows of peak and settled for each night; every cell fitted to 400 x 190
  const cells = files.map(([p]) => p);
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...cells.flatMap((p) => ['-i', p]), '-filter_complex',
    cells.map((_, i) => `[${i}]scale=400:190:force_original_aspect_ratio=decrease,pad=400:190:(ow-iw)/2:(oh-ih)/2:color=0x302830[s${i}]`).join(';') + ';' + cells.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${cells.length}:layout=` + cells.map((_, i) => { const col = i % 6, row = Math.floor(i / 6); return `${col * 402}_${row * 192}`; }).join('|') + ':fill=black', '-q:v', '4', '-frames:v', '1', `${OUTD}/dawn-edges.jpg`], { stdio: 'inherit' });
}
console.log(files.map((f) => f[0]).join('\n'));
