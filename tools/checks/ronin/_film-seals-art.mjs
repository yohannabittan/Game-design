// The stills for prd-v0.12.1 (the painted seals): seals-dawn.jpg (dawn with each of the seven, a contact sheet), seals-journey.jpg, seals-card.jpg,
// at 844x390 and 667x375 (the 667 ones get a -667 suffix).   node tools/checks/ronin/_film-seals-art.mjs [dir]
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { boot } from '../exact.mjs';

const DIR = process.argv[2] || 'docs/games/ronin/frames-v12', TMP = `${DIR}/.tmp`;
mkdirSync(TMP, { recursive: true }); // the tiles are scratch: delete $DIR/.tmp after
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const KINDS = ['void', 'light', 'wind', 'earth', 'sword', 'blood', 'fire'];
const SAVE = { 1: { best: 0, seals: { fire: 'sword', earth: 'earth', void: 'wind' } }, 2: { best: 0, seals: { void: 'light' } }, 3: { best: 0, seals: { fire: 'fire', earth: 'earth', void: 'void' } }, 4: { best: 0, seals: { fire: 'blood' } } };
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];

for (const [w, h, suf] of [[844, 390, ''], [667, 375, '-667']]) {
  // dawn: the seven, one after another, the seal pressed down; the cropped right half of each, tiled
  const parts = [];
  for (const k of KINDS) {
    const g = await boot({ slug: 'ronin', w, h });
    await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; });
    await g.frames(2);
    await P(g, () => { S.bal = 80; S.deep = { fire: 3, void: 3 }; S.fighters = []; S.clock = 0.01; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn; }, 600);
    await P(g, (k) => { S.dawn.ways = [arg]; S.dawn.seal = arg; return 1; }, k);
    await P(g, () => { const D = S.dawn; D.skip = true; D.t = Math.max(D.t, D.readyAt); S.hs = 0; S.overAt = S.now - T.over.wait + 0.3; return 1; });
    await g.frames(40);
    const f = `${TMP}/dawn-${k}${suf}.png`; await g.page.screenshot({ path: f }); parts.push(f);
    await g.close();
  }
  const cw = Math.round(w * 0.5);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...parts.flatMap((f) => ['-i', f]), '-filter_complex', parts.map((_, i) => `[${i}]crop=${cw}:${h}:${w - cw}:0[c${i}]`).join(';') + ';' + parts.map((_, i) => `[c${i}]`).join('') + `xstack=inputs=7:layout=0_0|${cw}_0|${2 * cw}_0|${3 * cw}_0|0_${h}|${cw}_${h}|${2 * cw}_${h}`, '-q:v', '3', `${DIR}/seals-dawn${suf}.jpg`]);
  // journey and card
  const g = await boot({ slug: 'ronin', w, h });
  await g.ev((sv) => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', sv); E.setScene('journey'); }, SAVE);
  await g.frames(25);
  await g.page.screenshot({ path: `${DIR}/seals-journey${suf}.jpg`, type: 'jpeg', quality: 90 });
  await g.tap(...mid(await P(g, () => geo.jSeals(3)))); await g.frames(4);
  await g.page.screenshot({ path: `${DIR}/seals-card${suf}.jpg`, type: 'jpeg', quality: 90 });
  await g.close();
}
