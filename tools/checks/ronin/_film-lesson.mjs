// Films the first lesson (v0.7) for docs/games/ronin/frames-v07/: a still of each step and the journey at both phone sizes, and lesson.gif,
// the whole lesson played by a scripted first-time player (strokes on the blade by the fist in 2 and 4, one wrong stroke, one missed parry) through to night 1 beginning, with a thumb disc.
//   node tools/checks/ronin/_film-lesson.mjs [outDir]
import { mkdirSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';
import { tapStage, into } from './_kit.mjs';
import { L, menuReady, toNight1, tapRoof1, waitStep, man, cutBody, cutKunai, cutSteel, cutHand, cutAcross } from './_lesson-kit.mjs';

const OUT = process.argv[2] || 'docs/games/ronin/frames-v07';
mkdirSync(OUT, { recursive: true });
const go = (g, i) => g.ev((i) => window.__engine.game.scenes.play.geo.lessonGo(i), i);

// the stills: the journey with its button, then each step as a newcomer first sees it
for (const [w, h] of [[667, 375], [844, 390]]) {
  const g = await boot({ slug: 'ronin', w, h }), shot = (n) => g.page.screenshot({ path: join(OUT, `${n}-${w}x${h}.png`) });
  await menuReady(g); await g.tap(w / 2, h / 2); await g.frames(40); await shot('journey');
  await tapRoof1(g); await waitStep(g, 0); await g.frames(40); await shot('lesson1');
  await go(g, 1); await g.frames(10); const m = await man(g); await cutSteel(g, m); await g.frames(16); await shot('lesson2');
  await go(g, 2); await g.frames(40); await shot('lesson3');
  await go(g, 3); await g.frames(40); await shot('lesson4');
  await go(g, 4); await g.until(() => window.__engine.game.scenes.play.state.fighters.filter((f) => f.held).length === 3, 600); await g.frames(10);
  await tapStage(g, [437, 120]); await g.frames(40); await shot('lesson5');
  await go(g, 5); await g.frames(40); await shot('lesson6');
  await g.close();
}

// the GIF
const W = 667, H = 375, EVERY = 3, tmp = join(OUT, '_gif'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp);
const g = await boot({ slug: 'ronin', w: W, h: H });
await menuReady(g);
await g.ev(([W, H, every]) => { // record every third frame of the page's own loop, with the thumb drawn where it touches
  const rec = window.__rec = { n: 0, out: [], th: null, up: -99 }, R = window.__replay, f0 = R.frame, fi = R.fire, c2 = document.createElement('canvas'); c2.width = W; c2.height = H;
  const x2 = c2.getContext('2d');
  R.fire = (t, x, y, id) => { if (t === 'up') { rec.up = rec.n; if (rec.th) rec.th.down = false; } else rec.th = { x, y, down: true }; fi(t, x, y, id); };
  R.frame = (ev) => {
    for (const [t, x, y] of ev || []) { if (t === 'up') { rec.up = rec.n; if (rec.th) rec.th.down = false; } else rec.th = { x, y, down: true }; }
    f0(ev); rec.n++;
    if (rec.n % every) return;
    x2.drawImage(document.querySelector('canvas'), 0, 0, W, H);
    const th = rec.th, a = th && (th.down ? 1 : Math.max(0, 1 - (rec.n - rec.up) / 8));
    if (a > 0) { x2.globalAlpha = a; x2.fillStyle = 'rgba(255,255,255,0.28)'; x2.strokeStyle = 'rgba(255,255,255,0.85)'; x2.lineWidth = 2; x2.beginPath(); x2.arc(th.x, th.y, 17, 0, 7); x2.fill(); x2.stroke(); x2.globalAlpha = 1; }
    rec.out.push(c2.toDataURL('image/jpeg', 0.9));
  };
}, [W, H, EVERY]);
let k = 0;
const flush = async () => { const out = await g.ev(() => { const o = window.__rec.out; window.__rec.out = []; return o; }); for (const d of out) writeFileSync(join(tmp, `${String(k++).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); };
const wait = async (n) => { await g.frames(n); await flush(); };

await g.tap(W / 2, H / 2); await wait(45); // the title, then the journey
await tapRoof1(g); await waitStep(g, 0); await wait(60); // 1: reads, then draws through him
await cutBody(g, await man(g), 6); await wait(10); await waitStep(g, 1); await flush();
await wait(60); await cutSteel(g, await man(g), 0.3); await wait(10); // 2: strikes the swordsman's blade: steel blocks, he is open, he comes
await waitStep(g, 1); await flush(); await wait(50); await cutBody(g, await man(g), 6); await wait(10); // goes round it
await waitStep(g, 2); await flush(); await wait(60); await cutBody(g, await man(g), 6); await wait(10); // 3: the wrong stroke: cuts him down
await waitStep(g, 2); await flush(); await wait(40); await cutHand(g, await man(g), 5); await wait(10); // then the hand
await waitStep(g, 3); await flush(); await wait(70); await cutAcross(g, await man(g), 0.1); await wait(10); // 4: meets the blade by the fist, held: a parry
await g.until(() => window.__engine.game.scenes.play.geo.lesson().miss >= 1, 900); await flush(); // at full speed: too late, his blow lands
for (let n = 0; n < 6; n++) {
  await g.until(() => { const e = window.__engine.game.scenes.play.state.fighters[0]; return e && e.state === 'fly' && e.st > 0.04; }, 900); await flush();
  await cutKunai(g, await man(g), 2, 0.95, -6); await wait(2); if ((await L(g)).busy) break;
}
await waitStep(g, 4); await flush(); // 5: three come; the star is full; tap
await g.until(() => window.__engine.game.scenes.play.state.fighters.filter((f) => f.held).length === 3, 600); await flush(); await wait(40);
await tapStage(g, [437, 120]); await wait(30);
const hands = await g.ev(() => { const P = window.__engine.game.scenes.play; return P.state.fighters.map((e) => P.geo.handW(e)); });
const rt = hands.filter((p) => p[0] > 437).sort((a, b) => a[0] - b[0]), lf = hands.filter((p) => p[0] < 437);
await into(g, [rt[0][0] - 20, rt[0][1] - 10], rt[1], 25, 10); await wait(8); await into(g, [lf[0][0] + 40, lf[0][1] - 30], lf[0], 25, 8);
await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await flush();
await g.until(() => !window.__engine.game.scenes.play.state.lesson, 600); await flush(); // 6: now the night
await wait(90); // night 1 begins
const errs = g.errors(); await g.close();
const keep = process.env.KEEP;
const gif = join(OUT, 'lesson.gif');
for (const [fps, wd, col] of [[12, 420, 56], [12, 400, 48], [10, 400, 48]]) { // recorded at 20 a second (every third frame), shown in real time
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '20', '-i', join(tmp, '%05d.jpg'), '-vf', `fps=${fps},scale=${wd}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=${col}:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`, gif]);
  if (statSync(gif).size < 3e6) break;
}
if (!keep) rmSync(tmp, { recursive: true, force: true });
console.log(JSON.stringify({ frames: k, secs: (k / 20).toFixed(1), mb: (statSync(gif).size / 1e6).toFixed(2), errors: errs }));
