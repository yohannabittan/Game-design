// v0.23: docs/games/ronin/frames-v23/poems.jpg (the four poems at both sizes) and poems.gif (night 2, the lines arriving).  node tools/checks/ronin/_film-poem.mjs
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { nightN } from './_film-places.mjs';
import { lostDawn } from './poem.mjs';

const OUTD = 'docs/games/ronin/frames-v23', D = join(tmpdir(), 'ronin-poem'); rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true }); mkdirSync(OUTD, { recursive: true });
const P = (g, fn) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, T = E.game.TUNING; return (${fn})(); })()`);
const cells = [];
for (const [w, h] of [[844, 390], [667, 375]]) for (const n of [1, 2, 3, 4]) {
  const g = await nightN(n, { w, h, dpr: 1 });
  await lostDawn(g);
  await P(g, () => { const d = S.dawn; d.t = d.readyAt + 3; S.overAt = S.now - T.over.wait - 1; return 1; });
  await g.frames(14);
  const p = `${D}/n${n}-${w}.png`; await g.page.screenshot({ path: p }); cells.push(p);
  if (n === 2 && w === 844) { // the GIF: from just before the first line to the buttons
    await g.close();
    const g2 = await nightN(2, { w, h, dpr: 1 }); await lostDawn(g2);
    await P(g2, () => { const d = S.dawn; d.t = d.textAt - 0.3; S.overAt = S.now + d.readyAt - d.t - T.over.wait; return 1; });
    const gd = join(D, 'gif'); mkdirSync(gd, { recursive: true });
    for (let i = 0; i < 40; i++) { await g2.page.screenshot({ path: `${gd}/f${String(i).padStart(3, '0')}.png` }); await g2.frames(5); }
    await g2.close();
    execFileSync('ffmpeg', ['-nostdin', '-y', '-v', 'error', '-framerate', '10', '-i', `${gd}/f%03d.png`, '-vf', 'scale=560:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse', `${OUTD}/poems.gif`]);
    continue;
  }
  await g.close();
}
const lay = cells.map((_, i) => `${(i % 4) * 600}_${Math.floor(i / 4) * 290}`).join('|');
execFileSync('ffmpeg', ['-nostdin', '-y', '-v', 'error', ...cells.flatMap((p) => ['-i', p]), '-filter_complex',
  cells.map((_, i) => `[${i}]scale=600:280:force_original_aspect_ratio=decrease,pad=600:280:(ow-iw)/2:(oh-ih)/2:color=0x302830[s${i}]`).join(';') + ';' + cells.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${cells.length}:layout=${lay}:fill=black`, '-frames:v', '1', '-q:v', '3', `${OUTD}/poems.jpg`]);
console.log(OUTD);
