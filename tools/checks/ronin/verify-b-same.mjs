// Verifier, build B (nothing about play changed): the same scripted strokes, from the same seed, give the same score, kills, hearts and
// bullet-time count in the base build (RONIN_BASE, default the main checkout) and in this one, up to the moment the incense burns out.
import { boot } from '../exact.mjs';
import { ROOT } from '../arena.mjs';
import { existsSync } from 'node:fs';

const BASE = process.env.RONIN_BASE || '/home/user/Game-design';
async function run(root, w, h, seed) {
  const g = await boot({ slug: 'ronin', w, h, root, seed });
  await g.ev(() => window.__engine.setScene('play')); await g.frames(2);
  const trace = [];
  for (let i = 0; i < 100; i++) { // a stroke every 19 frames: sweeping through the ronin's stage at varying heights and angles; a tap now and then
    const a = (i * 2.399) % (Math.PI * 2), y = h * (0.35 + 0.3 * ((i * 7) % 10) / 10), cxp = w * (0.15 + 0.7 * ((i * 13) % 10) / 10);
    if (i % 23 === 22) await g.tap(w / 2, h / 2);
    else await g.stroke(cxp - Math.cos(a) * 90, y - Math.sin(a) * 60, [[0, 0, 0], [4, Math.cos(a) * 180, Math.sin(a) * 120]], 30 + (i % 3));
    await g.frames(9);
    if (i % 12 === 11) trace.push(await g.ev(() => { const S = window.__engine.game.scenes.play.state; return [S.score, S.kills, S.lives, S.bestBT, S.fighters.length, S.over ? 1 : 0, Math.round(S.clock * 10)].join(','); }));
  }
  await g.close();
  return trace;
}
export default async function (t) {
  if (BASE === ROOT || !existsSync(BASE + '/games/ronin')) return;
  for (const [w, h] of [[844, 390], [667, 375]]) for (const seed of [1, 5]) {
    const a = await run(BASE, w, h, seed), b = await run(ROOT, w, h, seed);
    // compare until the incense is out or a night is over (the base retries on the next tap; this build shows its ending); up to the first trace entry where this build's clock is 0 (the incense is out)
    const n = Math.min(a.length, b.length); let bad = null, cmp = 0;
    for (let i = 0; i < n; i++) { const fa = a[i].split(','), fb = b[i].split(','); if (+fb[6] === 0 || +fa[6] === 0 || fa[2] === '0' || fb[2] === '0' || fa[5] === '1' || fb[5] === '1') break; cmp++; if (a[i] !== b[i]) { bad = `${i}: base ${a[i]} vs build ${b[i]}`; break; } }
    t.ok(`${w}x${h} seed ${seed}: the same strokes give the same play for ${cmp} samples`, !bad && cmp >= 3, bad || `only ${cmp}`);
  }
}
