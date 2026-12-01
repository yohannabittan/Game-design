// prd-v0.11.2's stills, from the real game on the fake clock.   node tools/checks/ronin/_film-moon.mjs [looks|dawn|night]
// looks: frames-v11/moon-looks.jpg, the moon at the seven looks of the balance and in bullet time, painted above, the code moon (the painting
// blocked) below. dawn: frames-v11/moon-dawn.jpg, the dawn's character at the seven levels, painted above, code below. night: moon-night1.jpg.
import { mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';
import { put } from './_kit.mjs';

const OPEN_ = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'fire', void: 'void' } }, 3: { seals: { fire: 'fire', void: 'void' } } };
const what = process.argv[2] || 'all', OUTD = 'docs/games/ronin/frames-v11';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const BALS = [-80, -45, -20, 0, 20, 45, 80];

async function open(code, night = 4) {
  const g = await boot({ slug: 'ronin', w: 844, h: 390, dpr: 2 });
  if (code) { await g.page.route('**/assets/moon.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1); }
  await g.ev(([o, n]) => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', o); E.game.scenes.play.geo.pickNight(n); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; }, [OPEN_, night]);
  return g;
}
async function sheet(files, cols, out, k = 1) { // rows of panels with captions, as a JPEG
  const g = await boot({ slug: 'ronin', w: 844, h: 390 });
  const imgs = files.map(([f, cap]) => ['data:image/png;base64,' + readFileSync(f).toString('base64'), cap]);
  const url = await g.page.evaluate(async ([imgs, cols, k]) => {
    const ims = await Promise.all(imgs.map(([s]) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = s; })));
    const w = ims[0].width * k, h = ims[0].height * k, rows = Math.ceil(ims.length / cols), c = document.createElement('canvas'); c.width = cols * (w + 6) - 6; c.height = rows * (h + 34);
    const x = c.getContext('2d'); x.fillStyle = '#0a0709'; x.fillRect(0, 0, c.width, c.height);
    ims.forEach((im, i) => { const X = (i % cols) * (w + 6), Y = Math.floor(i / cols) * (h + 34); x.drawImage(im, X, Y, w, h); x.fillStyle = '#fbeedd'; x.font = 'bold 18px sans-serif'; x.textAlign = 'center'; x.fillText(imgs[i][1], X + w / 2, Y + h + 24); });
    return c.toDataURL('image/png');
  }, [imgs, cols, k]);
  await g.close();
  const png = join(tmpdir(), 'ronin-moon-sheet.png'); writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
  execFileSync('convert', [png, '-quality', '82', out]); console.log(out);
}
const clip = (g, a, b) => P(g, () => { const p = geo.toScreen(arg[0], arg[1]), q = geo.toScreen(arg[2], arg[3]); return { x: p.x, y: p.y, width: q.x - p.x, height: q.y - p.y }; }, [...a, ...b]);

async function looks() {
  const DIR = join(tmpdir(), 'ronin-moon-looks'); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
  const files = [];
  for (const code of [false, true]) {
    for (const [i, b] of BALS.entries()) {
      const g = await open(code);
      await P(g, () => { S.bal = arg; S.deep = { fire: 3, void: 3 }; return 1; }, b); await g.frames(120);
      const f = `${DIR}/${code ? 'c' : 'p'}${i}.png`; await g.page.screenshot({ path: f, clip: await clip(g, [267, 2], [607, 330]) }); files.push([f, `${code ? 'code' : 'painted'} ${b}`]);
      await g.close();
    }
    const g = await open(code); // bullet time
    await put(g, { kit: 'slash', dx: 260, tell: 0.1 }); await P(g, () => { S.focus = 1; return 1; }); await g.frames(2);
    const t = await P(g, () => geo.toScreen(437, 150)); await g.tap(t.x, t.y);
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 120); await g.frames(10);
    const f = `${DIR}/${code ? 'c' : 'p'}bt.png`; await g.page.screenshot({ path: f, clip: await clip(g, [267, 2], [607, 330]) }); files.push([f, `${code ? 'code' : 'painted'}: bullet time`]);
    await g.close();
  }
  await sheet(files, 8, `${OUTD}/moon-looks.jpg`, 0.5);
}

async function dawn() {
  const DIR = join(tmpdir(), 'ronin-moon-dawn'); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
  const files = [];
  for (const code of [false, true]) {
    for (const [i, b] of BALS.entries()) {
      const g = await open(code);
      await P(g, () => { S.bal = arg; S.kills = 7; S.disarms = 5; return 1; }, b); await g.frames(60);
      await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
      await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > S.dawn.readyAt + 1.2; }, 1500);
      const cap = await P(g, () => S.dawn.seal + ' (' + S.dawn.bal + ')');
      const f = `${DIR}/${code ? 'c' : 'p'}${i}.png`; await g.page.screenshot({ path: f, clip: await clip(g, [257, 0], [617, 360]) }); files.push([f, `${code ? 'code' : 'painted'}: ${cap}`]);
      await g.close();
    }
  }
  await sheet(files, 7, `${OUTD}/moon-dawn.jpg`, 0.5);
}

async function night() {
  const g = await boot({ slug: 'ronin', w: 844, h: 390 });
  await g.ev((o) => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', o); E.game.scenes.play.geo.pickNight(1); E.setScene('play'); }, {});
  await g.frames(200);
  const png = join(tmpdir(), 'ronin-moon-night1.png'); await g.page.screenshot({ path: png }); await g.close();
  execFileSync('convert', [png, '-quality', '88', `${OUTD}/moon-night1.jpg`]); console.log(`${OUTD}/moon-night1.jpg`);
}
if (what === 'all' || what === 'looks') await looks();
if (what === 'all' || what === 'dawn') await dawn();
if (what === 'all' || what === 'night') await night();
