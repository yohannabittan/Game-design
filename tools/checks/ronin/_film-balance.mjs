// prd-v0.10's frames, from the real game on the fake clock.   node tools/checks/ronin/_film-balance.mjs [steps|turn|both]
// steps: frames-v10/steps.png, seven panels: his three steps toward fire, earth, his three toward void, each a night 4 standing at that
// number with every level open. dawn: frames-v10/dawn.png, the dawn's character at the seven levels, each with its seal. turn: frames-v10/turn.gif,
// a night of real strokes on night 1 (10, 25, 45) that sinks to blood (thirteen men cut clean, -26) and then turns (eighteen sent home, +10),
// to dawn and its seal, wind.
import { mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';
import { put, shape, mid, cut } from './_kit.mjs';

const OPEN_ = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'fire', void: 'void' } }, 3: { seals: { fire: 'fire', void: 'void' } } };
const what = process.argv[2] || 'all', OUTD = 'docs/games/ronin/frames-v10';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);

async function steps() {
  const DIR = join(tmpdir(), 'ronin-v10-steps'); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
  const panels = [[-80, 'fire (-80)'], [-45, 'blood (-45)'], [-20, 'sword (-20)'], [0, 'earth (0)'], [20, 'wind (+20)'], [45, 'light (+45)'], [80, 'void (+80)']]; // night 4: 20, 45, 80
  const files = [];
  for (const [i, [b, cap]] of panels.entries()) {
    const g = await boot({ slug: 'ronin', w: 844, h: 390, dpr: 2 });
    await g.ev((o) => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', o); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; }, OPEN_);
    await P(g, () => { S.bal = arg; return 1; }, b);
    await g.frames(90 + i * 7); // his look eases in; each panel at a different moment of his breath and the sash
    const r = await P(g, () => { const a = geo.toScreen(300, 6), b = geo.toScreen(574, 340); return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y }; });
    const f = `${DIR}/${i}.png`; await g.page.screenshot({ path: f, clip: r }); files.push([f, cap]);
    if (process.env.ZOOM) { const z = await P(g, () => { const a = geo.toScreen(370, 160), b = geo.toScreen(540, 335); return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y }; }); await g.page.screenshot({ path: `${process.env.ZOOM}/z${i}.png`, clip: z }); }
    await g.close();
  }
  const g = await boot({ slug: 'ronin', w: 844, h: 390 });
  const imgs = files.map(([f, cap]) => ['data:image/png;base64,' + readFileSync(f).toString('base64'), cap]);
  const out = await g.page.evaluate(async (imgs) => {
    const ims = await Promise.all(imgs.map(([s]) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = s; })));
    const w = ims[0].width, h = ims[0].height, c = document.createElement('canvas'); c.width = w * ims.length + 6 * (ims.length - 1); c.height = h + 40;
    const x = c.getContext('2d'); x.fillStyle = '#0a0709'; x.fillRect(0, 0, c.width, c.height);
    ims.forEach((im, i) => { x.drawImage(im, i * (w + 6), 0); x.fillStyle = '#fbeedd'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText(imgs[i][1], i * (w + 6) + w / 2, h + 28); });
    return c.toDataURL('image/png');
  }, imgs);
  (await import('node:fs')).writeFileSync(`${OUTD}/steps.png`, Buffer.from(out.split(',')[1], 'base64'));
  await g.close(); console.log(`${OUTD}/steps.png`);
}

async function dawn() {
  const DIR = join(tmpdir(), 'ronin-v10-dawn'); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
  const files = [];
  for (const [i, b] of [-80, -45, -20, 0, 20, 45, 80].entries()) {
    const g = await boot({ slug: 'ronin', w: 844, h: 390, dpr: 2 });
    await g.ev((o) => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', o); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; }, OPEN_);
    await P(g, () => { S.bal = arg; S.kills = 7; S.disarms = 5; return 1; }, b); await g.frames(60);
    await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > S.dawn.readyAt + 1.2; }, 1500);
    const cap = await P(g, () => S.dawn.seal + ' (' + S.dawn.bal + ')');
    const f = `${DIR}/${i}.png`; await g.page.screenshot({ path: f }); files.push([f, cap]);
    await g.close();
  }
  const g = await boot({ slug: 'ronin', w: 844, h: 390 });
  const imgs = files.map(([f, cap]) => ['data:image/png;base64,' + readFileSync(f).toString('base64'), cap]);
  const out = await g.page.evaluate(async (imgs) => { // two rows: fire's side and earth, then void's side; each the whole screen at half size
    const ims = await Promise.all(imgs.map(([s]) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = s; })));
    const w = ims[0].width / 2, h = ims[0].height / 2, c = document.createElement('canvas'); c.width = w * 4 + 18; c.height = (h + 34) * 2;
    const x = c.getContext('2d'); x.fillStyle = '#0a0709'; x.fillRect(0, 0, c.width, c.height);
    ims.forEach((im, i) => { const col = i < 4 ? i : i - 4, row = i < 4 ? 0 : 1, X = col * (w + 6) + (row ? (w + 6) / 2 : 0), Y = row * (h + 34); x.drawImage(im, X, Y, w, h); x.fillStyle = '#fbeedd'; x.font = 'bold 20px sans-serif'; x.textAlign = 'center'; x.fillText(imgs[i][1], X + w / 2, Y + h + 24); });
    return c.toDataURL('image/png');
  }, imgs);
  writeFileSync(`${OUTD}/dawn.png`, Buffer.from(out.split(',')[1], 'base64'));
  await g.close(); console.log(`${OUTD}/dawn.png`);
}

async function turn() {
  const DIR = join(tmpdir(), 'ronin-v10-turn'); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
  const g = await boot({ slug: 'ronin', w: 844, h: 390 });
  await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', { 3: { seals: { fire: 'sword', void: 'wind' } } }); E.game.scenes.play.geo.pickNight(1); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.clock = 50; });
  let n = 0, cap = '', every = 7, tick = 0;
  const K = 0.6; // the whole screen, scaled down, so the dawn's words and seal are in it
  const shot = async () => {
    if (tick++ % every) return;
    const url = await g.ev(([cap, K]) => { const E = window.__engine, src = E.ctx.canvas, c = document.createElement('canvas'); c.width = Math.round(E.w * K); c.height = Math.round(E.h * K);
      const x = c.getContext('2d'); x.drawImage(src, 0, 0, c.width, c.height); x.font = 'bold 13px sans-serif'; x.lineWidth = 4; x.strokeStyle = 'rgba(10,7,9,0.85)'; x.textAlign = 'center'; x.strokeText(cap, c.width / 2, c.height - 10); x.fillStyle = '#fff'; x.fillText(cap, c.width / 2, c.height - 10); return c.toDataURL('image/png'); }, [cap, K]);
    writeFileSync(`${DIR}/${String(n++).padStart(4, '0')}.png`, Buffer.from(url.split(',')[1], 'base64'));
  };
  const fr = async (k) => { for (let i = 0; i < k; i++) { await g.frames(1); await shot(); } };
  const bal = () => P(g, () => S.bal);
  // a man on alternate sides, held still; a cut through his body (blood) or across his weapon hand (mercy), with the thumb's real path
  async function one(kill, side) {
    const id = await put(g, { kit: 'slash', dx: side * 120 });
    await fr(6);
    if (kill) { const b = await shape(g, id, 'body'); await cut(g, mid(b), Math.PI / 2 + side * 0.3, 90, 4); }
    else { const h = await P(g, () => { const e = S.fighters.find((f) => f.id === arg); return geo.handW(e); }, id); await cut(g, h, Math.PI / 2 - side * 0.5, 70, 4); }
    await fr(kill ? 14 : 18);
    await P(g, () => { S.fighters = S.fighters.filter((e) => e.state !== 'reel' && !e.disarmed); return 1; }); // the disarmed are let go at once, so the next comes sooner
  }
  for (let i = 0; i < 13; i++) { cap = `cut down (${await bal()})`; await one(true, i % 2 ? 1 : -1); }
  cap = `${await bal()}: and now he spares them`; await fr(20);
  for (let i = 0; i < 18; i++) { cap = `sent home (${await bal()})`; await one(false, i % 2 ? 1 : -1); }
  cap = `+${await bal()}: dawn`; await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
  every = 14; await fr(560);
  const d = await P(g, () => ({ seal: S.dawn && S.dawn.seal, bal: S.dawn && S.dawn.bal }));
  console.log('dawn', JSON.stringify(d));
  await g.close();
  execFileSync('node', ['tools/sketch.mjs', 'frames', DIR, `${OUTD}/turn.gif`, '--fps', '10'], { stdio: 'inherit' });
  console.log(`${OUTD}/turn.gif`);
}
if (what === 'all' || what === 'steps') await steps();
if (what === 'all' || what === 'dawn') await dawn();
if (what === 'all' || what === 'turn') await turn();
