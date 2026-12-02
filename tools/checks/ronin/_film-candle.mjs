// The film for prd-v0.12.2 (the big candle and its smoke; the hermitage with no flat mountain). candle.gif: from the regard to the end of the smoke
// (844x390); candle.jpg: the regard, the instant of the cut, and 1, 2 and 4 s after, at 844x390 (top row) and 667x375 (bottom); no-mountain.jpg:
// the hermitage fight beside a rooftop night.   node tools/checks/ronin/_film-candle.mjs [dir] [fps]
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { boot } from '../exact.mjs';

const DIR = process.argv[2] || 'docs/games/ronin/frames-v12', FPS = +(process.argv[3] || 15), TMP = `${DIR}/.tmp-candle`;
rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true });
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const step = Math.round(60 / FPS), WANT = [['the regard', -0.5], ['the cut', 0.1], ['1 s after', 1], ['2 s after', 2], ['4 s after', 4]];
async function run([w, h], gif) {
  const g = await boot({ slug: 'ronin', w, h });
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  await g.ev(() => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(1); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.kneel = null; });
  await g.frames(30);
  await P(g, () => { S.bal = 0; S.fighters = []; S.clock = 0.01; return 1; });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn; }, 600);
  const { Q, blink } = await P(g, () => ({ Q: geo.scene().cues, blink: T.scene.blink }));
  const cut = Q.draw + blink; let n = 0, wi = 0, age = null; const out = [];
  for (;;) {
    const sc = await P(g, () => geo.scene());
    if (sc && !sc.done) { if (sc.t >= cut && age == null) age = sc.t - cut; else if (age != null) age = sc.t - cut; } else if (age != null) age += step / 60;
    const rel = sc && !sc.done ? sc.t - cut : age;
    if (rel != null && rel > 4.9) break;
    if (sc && !sc.done && sc.t > cut - 2 || (rel != null && rel > 0)) { if (gif) await g.page.screenshot({ path: `${TMP}/f${String(n++).padStart(4, '0')}.png` }); }
    if (rel != null) while (wi < WANT.length && rel >= WANT[wi][1]) { const f = `${TMP}/s${w}-${wi}.png`; await g.page.screenshot({ path: f }); out.push([WANT[wi][0], f]); wi++; }
    await g.frames(step);
    if (!sc) break;
  }
  console.log(w, 'errors', JSON.stringify(g.errors()), 'frames', n, 'stills', out.length);
  await g.close();
  return out;
}
async function night(id, w, h, f) {
  const g = await boot({ slug: 'ronin', w, h });
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  await g.ev((id) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(id); E.setScene('play'); }, id);
  await g.frames(200); await g.page.screenshot({ path: f }); await g.close();
}
const a = await run([844, 390], true), b = await run([667, 375], false);
await night(1, 844, 390, `${TMP}/n1.png`); await night(2, 844, 390, `${TMP}/n2.png`);
const tw = 422, th = 195, lab = (s) => s.replace(/'/g, '’').replace(/:/g, '\\:');
const sheet = (items, cols, o, tw, th) => execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', ...items.flatMap(([, f]) => ['-i', f]), '-filter_complex',
  items.map(([l], i) => `[${i}]scale=${tw}:${th}:force_original_aspect_ratio=decrease,pad=${tw}:${th}:(ow-iw)/2:(oh-ih)/2,drawtext=text='${lab(l)}':x=6:y=6:fontsize=14:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=3[s${i}]`).join(';') + ';' +
  items.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${items.length}:layout=${items.map((_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * th}`).join('|')}`, '-frames:v', '1', '-q:v', '3', o]);
sheet([...a.map(([l, f]) => [l + ' 844x390', f]), ...b.map(([l, f]) => [l + ' 667x375', f])], 5, `${DIR}/candle.jpg`, 420, 194);
sheet([['night 1: the hermitage, no flat mountain', `${TMP}/n1.png`], ['night 2: a rooftop, its mountain', `${TMP}/n2.png`]], 2, `${DIR}/no-mountain.jpg`, 640, 296);
execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', `${TMP}/f%04d.png`, '-vf', `scale=560:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, `${DIR}/candle.gif`]);
if (!process.env.KEEP) rmSync(TMP, { recursive: true, force: true });
