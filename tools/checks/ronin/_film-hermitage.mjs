// prd-v0.12 part A's frames, from the real game on the fake clock.   node tools/checks/ronin/_film-hermitage.mjs [look|arrivals|brush|gif|rim|cost]
// look: a few stills to /tmp. arrivals: frames-v12/arrivals.jpg, each arrival at the hermitage (and where its man winds up). brush:
// frames-v12/brush.jpg, him in each pose with the brush, facing both ways. gif: frames-v12/hermitage.gif, the kneeling start and twenty
// seconds of night 1 (waves on, the shuriken spent once).
import { mkdirSync, rmSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';

const what = process.argv[2] || 'look', OUTD = 'docs/games/ronin/frames-v12';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
mkdirSync(OUTD, { recursive: true });

async function night1({ w = 844, h = 390, dpr = 2, waves = false, block = false } = {}) {
  const g = await boot({ slug: 'ronin', w, h, dpr });
  if (block) { await g.page.route('**/assets/hermitage-*.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  await g.ev((waves) => { const E = window.__engine; E.save.set('lessonDone', true); E.game.scenes.play.geo.pickNight(1); E.setScene('play'); const S = E.game.scenes.play.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } }, waves);
  await g.frames(2);
  return g;
}
async function sheet(files, cols, out, k = 1) {
  const g = await boot({ slug: 'ronin', w: 844, h: 390 });
  const imgs = files.map(([f, cap]) => ['data:image/png;base64,' + readFileSync(f).toString('base64'), cap]);
  const url = await g.page.evaluate(async ([imgs, cols, k]) => {
    const ims = await Promise.all(imgs.map(([s]) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = s; })));
    const w = ims[0].width * k, h = ims[0].height * k, rows = Math.ceil(ims.length / cols), c = document.createElement('canvas'); c.width = cols * (w + 6) - 6; c.height = rows * (h + 30);
    const x = c.getContext('2d'); x.fillStyle = '#0a0709'; x.fillRect(0, 0, c.width, c.height);
    ims.forEach((im, i) => { const X = (i % cols) * (w + 6), Y = Math.floor(i / cols) * (h + 30); x.drawImage(im, X, Y, w, h); x.fillStyle = '#fbeedd'; x.font = 'bold 16px sans-serif'; x.textAlign = 'center'; x.fillText(imgs[i][1], X + w / 2, Y + h + 21); });
    return c.toDataURL('image/png');
  }, [imgs, cols, k]);
  await g.close();
  const png = join(tmpdir(), 'ronin-h-sheet.png'); writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
  if (out.endsWith('.png')) execFileSync('convert', [png, '-quality', '92', '-colors', '255', out]); else execFileSync('convert', [png, '-quality', '84', out]);
  console.log(out);
}
const tmp = (n) => { const d = join(tmpdir(), 'ronin-h-' + n); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); return d; };

async function look() {
  const D = tmp('look');
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await night1({ w, h, dpr: 1 });
    await g.frames(20); await g.page.screenshot({ path: `${D}/kneel-${w}.png` });
    await P(g, () => { for (const [dx, tell] of [[-295, 0.5], [95, 0.5], [-180, null]]) { const b = geo.spawn({ kit: 'throw', s: dx < 0 ? -1 : 1 }); b.x = 437 + dx; b.speed = 0; b.gt = 99; if (tell != null) { b.state = 'tell'; b.wt = 100; b.st = 100 * tell; } else b.held = true; } return 1; });
    await g.frames(30); await g.page.screenshot({ path: `${D}/fight-${w}.png` });
    await g.close();
  }
  const g = await night1({ block: true, dpr: 1 }); await g.frames(20); await g.page.screenshot({ path: `${D}/blocked.png` }); await g.close();
  console.log(readdirSync(D).map((f) => join(D, f)).join('\n'));
}

const clip = (g, a, b) => P(g, () => { const p = geo.toScreen(arg[0], arg[1]), q = geo.toScreen(arg[2], arg[3]); return { x: p.x, y: p.y, width: q.x - p.x, height: q.y - p.y }; }, [...a, ...b]);
async function strokeAt(g, from, to, frames = 5, hold = false) {
  const v = await P(g, () => [geo.toScreen(arg[0][0], arg[0][1]), geo.toScreen(arg[1][0], arg[1][1])], [from, to]);
  if (hold) { await g.page.mouse.move(v[0].x, v[0].y); await g.page.mouse.down(); for (let i = 1; i <= frames; i++) { await g.page.mouse.move(v[0].x + (v[1].x - v[0].x) * i / frames, v[0].y + (v[1].y - v[0].y) * i / frames); await g.frames(1); } return async () => { await g.page.mouse.up(); }; }
  await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [frames, v[1].x - v[0].x, v[1].y - v[0].y]]);
}
async function brush() { // him in each pose with the brush, facing right then left: ready, the three cuts (held mid-stroke), exposed, kneeling
  const D = tmp('brush'), files = [], box = [[322, 150], [552, 336]];
  for (const f of [1, -1]) {
    const g = await night1({ dpr: 2 }); await P(g, () => { S.kneel = null; S.rn.face = arg; return 1; }, f); await g.frames(30);
    let n = 0; const shot = async (cap) => { const p = `${D}/${f > 0 ? 'r' : 'l'}${n++}.png`; await g.page.screenshot({ path: p, clip: await clip(g, ...box) }); files.push([p, cap + (f > 0 ? ' (right)' : ' (left)')]); };
    await shot('ready');
    const x = 437 + f * 70;
    for (const [cap, a, b] of [['cut down', [x, 170], [x + f * 20, 300]], ['cut up', [x + f * 20, 300], [x, 170]], ['cut across', [437 - f * 10, 240], [437 + f * 150, 236]]]) {
      const up = await strokeAt(g, a, b, 6, true); await g.frames(1); await shot(cap); await up(); await g.frames(40);
    }
    await P(g, () => { S.rn.exp = 0.45; S.rn.expMax = 0.5; return 1; }); await g.frames(3); await shot('exposed'); await g.frames(60);
    await P(g, () => { S.kneel = { up: -1 }; return 1; }); await g.frames(3); await shot('kneeling'); await g.close();
  }
  await sheet(files, 6, `${OUTD}/brush.jpg`, 0.75);
}

async function arrivals() { // each arrival, caught arriving and again winding up (or landing), at 844x390
  const D = tmp('arr'), files = [];
  const cases = [['walk', -1, 'from the left path'], ['walk', 1, 'along the shelf from the right (before his home)'], ['climb', -1, 'up out of the gorge (left)'], ['climb', 1, 'up out of the gorge (right)'], ['drop', -1, 'down from the far-left rock'], ['drop', 1, 'down from the ledge above his home'], ['beam', 1, '(a roof "beam" arrival) the ledge']];
  for (const [arr, s, cap] of cases) {
    const g = await night1({ dpr: 1 }); await P(g, () => { S.kneel = null; S.inv = 99; return 1; });
    await P(g, () => { window.__b = geo.spawn({ kit: 'throw', s: arg[1], arr: arg[0], j: 0.5 }); return 1; }, [arr, s]);
    const phase = arr === 'walk' ? (b) => b.x > 0 && b.x < 844 : arr === 'climb' ? (b) => b.st > 0.75 : (b) => b.state === 'cr';
    for (let i = 0; i < 400 && !(await g.ev(`(${phase})(window.__b)`)); i++) await g.frames(1);
    await g.frames(arr === 'walk' ? 25 : 1);
    let p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, cap + ': arriving']);
    for (let i = 0; i < 600 && !(await P(g, () => window.__b.state === 'tell' && window.__b.st > window.__b.wt * 0.5)); i++) await g.frames(1);
    p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, cap + `: winds up at x ${Math.round(await P(g, () => window.__b.x))}`]);
    await g.close();
  }
  await sheet(files, 2, `${OUTD}/arrivals.jpg`, 0.6);
}

async function gif() { // the kneeling start and twenty seconds of night 1, played: marks, disarms, a kunai cut from the air, the shuriken spent once
  const D = tmp('gif'), g = await night1({ dpr: 1, waves: true }); let n = 0, k = 0, act = 0;
  const shot = async () => { await g.page.screenshot({ path: `${D}/${String(n++).padStart(4, '0')}.png` }); };
  const scr = (p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
  const swipe = async (a, b, f = 5) => { const A = await scr(a), B = await scr(b); await g.stroke(A.x, A.y, [[0, 0, 0], [f, B.x - A.x, B.y - A.y]]); };
  await P(g, () => { S.inv = 0; return 1; });
  // v0.12.1: first, the kneeling start and one thrower along the shelf from the right, wound up before his home and lit by his lamp: his
  // kunai is cut from the air and he runs off home; then the night's waves
  await P(g, () => { const w = [S.waves, S.pending, S.wtimer]; S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; window.__w = w; window.__r = geo.spawn({ kit: 'throw', s: 1, arr: 'walk', j: 0.5 }); return 1; });
  for (let i = 0; i < 160; i++) {
    await g.frames(4); await shot();
    const q = await P(g, () => { const k = S.shots.find((s) => !s.dead); return k && Math.abs(k.x - 437) < 120 ? [k.x, k.y, k.vx, k.vy] : null; });
    if (q) { const L = Math.hypot(q[2], q[3]) || 1, x = q[0] + q[2] / L * 20, y = q[1] + q[3] / L * 20; await swipe([x - q[3] / L * 28, y + q[2] / L * 28], [x + q[3] / L * 28, y - q[2] / L * 28], 3); await shot(); }
    if (await P(g, () => { const r = window.__r; return r.disarmed && (!S.fighters.includes(r) || r.gone || r.x > 900); })) break;
  }
  await P(g, () => { [S.waves, S.pending, S.wtimer] = window.__w; S.wtimer = 0.5; return 1; });
  const t0 = await P(g, () => S.now);
  while ((await P(g, () => S.now)) < t0 + 12) {
    await g.frames(4); await shot();
    const st = await P(g, () => ({ t: S.now, focus: S.focus, pk: S.pk && S.pk.ph, shots: S.shots.filter((q) => !q.dead).map((q) => [q.x, q.y, q.vx, q.vy]),
      men: S.fighters.filter((e) => !e.dead && !e.disarmed && !e.gone && !geo.hid(e) && e.x > 60 && e.x < 800).map((e) => ({ id: e.id, x: e.x, st: e.state, u: e.wt ? e.st / e.wt : 0, body: geo.bodySeg(e), hand: geo.handW(e) })) }));
    if (st.pk || st.t < 1.6) continue;
    if (st.focus >= 1 && st.men.length >= 2) { // bullet time: a tap, then a stroke through each man
      const T_ = await scr([437, 120]); await g.tap(T_.x, T_.y); for (let i = 0; i < 12; i++) { await g.frames(2); await shot(); }
      const men = await P(g, () => S.fighters.filter((e) => e.peak && !e.dead).map((e) => ({ body: geo.bodySeg(e), hand: geo.handW(e) })));
      for (const [i, m] of men.entries()) { if (i % 2 && m.hand) await swipe([m.hand[0], m.hand[1] - 24], [m.hand[0], m.hand[1] + 24], 6); else { const c = [(m.body[0] + m.body[2]) / 2, (m.body[1] + m.body[3]) / 2]; await swipe([c[0] - 30, c[1] - 22], [c[0] + 30, c[1] + 22], 6); } await shot(); }
      continue;
    }
    if (st.shots.length && k++ % 2 === 0) { const q = st.shots[0], L = Math.hypot(q[2], q[3]) || 1, x = q[0] + q[2] / L * 30, y = q[1] + q[3] / L * 30; await swipe([x - q[3] / L * 26, y + q[2] / L * 26], [x + q[3] / L * 26, y - q[2] / L * 26], 3); await shot(); continue; }
    const m = st.men.find((e) => e.st === 'tell' && e.u > 0.25); if (!m) continue;
    if (act++ % 3 === 2 && m.hand) await swipe([m.hand[0] - 20, m.hand[1] - 24], [m.hand[0] + 20, m.hand[1] + 24], 5);
    else { const c = [(m.body[0] + m.body[2]) / 2, (m.body[1] + m.body[3]) / 2], s = m.x > 437 ? 1 : -1; await swipe([c[0] - 34 * s, c[1] - 30], [c[0] + 34 * s, c[1] + 30], 5); }
    await shot();
  }
  console.log('frames', n, 'kills', await P(g, () => [S.kills, S.disarms, S.bal, S.lives]));
  await g.close();
  const out = `${OUTD}/hermitage.gif`;
  execFileSync('convert', ['-delay', '8', '-loop', '0', `${D}/*.png`, '-resize', '560x', '-fuzz', '4%', '-colors', '64', '-layers', 'Optimize', out]);
  console.log(out);
}

async function dawnLook() { // night 1's dawn at the hermitage (still today's dawn until part B), cleared and lost; and bullet time in ink
  const D = tmp('dawn');
  for (const lost of [false, true]) {
    const g = await night1({ dpr: 1 }); await P(g, () => { S.kneel = null; return 1; }, null);
    await P(g, () => { if (arg) { S.lives = 1; S.inv = 0; const b = geo.spawn({ kit: 'throw', s: 1 }); b.x = 520; } else S.clock = 0.01; return 1; }, lost);
    for (const t of [30, 90, 160, 260]) { await g.frames(t - (t > 30 ? [30, 90, 160][[90, 160, 260].indexOf(t)] : 0)); await g.page.screenshot({ path: `${D}/${lost ? 'lost' : 'won'}-${t}.png` }); }
    await g.close();
  }
  const g = await night1({ dpr: 1 }); await P(g, () => { S.kneel = null; S.focus = 1; for (const dx of [-180, 95]) { const b = geo.spawn({ kit: 'throw', s: dx < 0 ? -1 : 1 }); b.x = 437 + dx; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = 100; b.st = 20; } return 1; });
  const T_ = await P(g, () => geo.toScreen(437, 120)); await g.tap(T_.x, T_.y); await g.frames(30);
  const ms = await P(g, () => S.fighters.map((e) => geo.marks(e)));
  for (const m of ms) await strokeAt(g, [m.chest[0] - 30, m.chest[1] - 25], [m.chest[0] + 30, m.chest[1] + 25], 6);
  await g.page.screenshot({ path: `${D}/bt-draw.png` }); await g.frames(50); await g.page.screenshot({ path: `${D}/bt-fall.png` }); await g.close();
  console.log(D);
}

async function cost() { // what one frame asks of the canvas on night 1 and on night 4, three men on the roof, counted
  for (const n of [1, 4]) {
    const g = await night1({ dpr: 3 }); await P(g, () => { geo.pickNight(arg); window.__engine.setScene('play'); const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.kneel = null; for (const dx of [-295, 95, -180]) { const b = geo.spawn({ kit: 'throw', s: dx < 0 ? -1 : 1 }); b.x = 437 + dx; b.speed = 0; b.gt = 99; b.held = true; } return 1; }, n);
    await g.frames(30);
    const C = await g.ev(() => {
      const C = { calls: 0, images: 0, big: 0, px: 0 }, Pr = CanvasRenderingContext2D.prototype, main = document.querySelector('canvas'), keep = {};
      for (const k of ['drawImage', 'fill', 'stroke', 'fillRect']) { keep[k] = Pr[k]; Pr[k] = function (...a) { C.calls++; if (k === 'drawImage') { C.images++; const w = a.length >= 9 ? a[7] : a.length >= 5 ? a[3] : a[0].width, h = a.length >= 9 ? a[8] : a.length >= 5 ? a[4] : a[0].height, m = this.getTransform(), A = Math.abs(m.a * m.d) * w * h; C.px += A / (main.width * main.height); if (A >= main.width * main.height * 0.5) C.big++; } return keep[k].apply(this, a); }; }
      window.__engine.game.scenes.play.render(main.getContext('2d'), window.__engine); for (const k in keep) Pr[k] = keep[k];
      return { ...C, px: Math.round(C.px * 100) / 100, fx: window.__engine.game.scenes.play.geo.herm().fx };
    });
    console.log(`night ${n}:`, JSON.stringify(C)); await g.close();
  }
}

async function rim() { // v0.12.1 (5c): a thrower wound up on the right at the usual distance, lit by the lamp, and a man walking past his home; 667x375 and 874x402
  const D = tmp('rim'), files = [];
  for (const [w, h] of [[667, 375], [874, 402]]) {
    const g = await night1({ w, h, dpr: 2 }); await P(g, () => { S.kneel = null; S.inv = 99; return 1; });
    await P(g, () => { window.__b = geo.spawn({ kit: 'throw', s: 1, arr: 'walk', j: 0.5 }); window.__c = geo.spawn({ kit: 'throw', s: -1, arr: 'walk', j: 0.5 }); return 1; });
    for (let i = 0; i < 600 && !(await P(g, () => window.__b.state === 'tell' && window.__b.st > window.__b.wt * 0.6)); i++) await g.frames(1);
    const xs = await P(g, () => [window.__b.x, window.__c.x].map(Math.round));
    let p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, `${w}x${h}: wound up at x ${xs[0]} (${xs[0] - 437} from him; the left one at ${437 - xs[1]})`]);
    await P(g, () => { S.fighters = []; S.shots = []; const b = geo.spawn({ kit: 'throw', s: 1, arr: 'walk', j: 0.5 }); b.x = 700; b.stop = 1; return 1; }); await g.frames(14);
    p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, `${w}x${h}: walking past his home`]);
    await g.close();
  }
  await sheet(files, 2, `${OUTD}/rim.jpg`, 0.5);
}

if (what === 'look') await look();
if (what === 'rim') await rim();
if (what === 'arrivals') await arrivals();
if (what === 'brush') await brush();
if (what === 'gif') await gif();
if (what === 'dawn') await dawnLook();
if (what === 'cost') await cost();
