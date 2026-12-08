// prd-v0.17's frames, from the real game on the fake clock.   node tools/checks/ronin/_film-road.mjs [look|still|gif|fall|dawn] [outdir]
// look: stills to the out dir. still: frames-v17/road-down.jpg (each arrival both sides, a man rimmed before each dark mass at 667 x 375, a
// sword standing with the crest, nights 1 to 3 as they were). gif: frames-v17/road-down.gif, twenty seconds of night 4 played by the checks'
// player. fall / dawn: the fall and a won dawn on the road (stills and a GIF).
import { mkdirSync, rmSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';
import { nightN } from './_film-places.mjs';

const what = process.argv[2] || 'look', OUTD = 'docs/games/ronin/frames-v17';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const tmp = (n) => { const d = process.argv[3] || join(tmpdir(), 'ronin-r-' + n); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); return d; };
const hold = (g, list) => P(g, () => { for (const [kit, dx, tell, y] of arg) { const b = geo.spawn({ kit, s: dx < 0 ? -1 : 1 }); b.x = 437 + dx; b.speed = 0; b.gt = 99; if (y) { b.y = b.gy = y; } if (tell != null) { b.state = 'tell'; b.wt = 100; b.st = 100 * tell; } else b.held = true; } return 1; }, list);

async function look() {
  const D = tmp('look');
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await nightN(4, { w, h, dpr: 1 });
    await g.frames(20); await g.page.screenshot({ path: `${D}/n4-empty-${w}.png` });
    await hold(g, [['throw', -300, 0.5], ['slash', 95, 0.5], ['throw', 320, 0.5], ['armor', -150, null], ['throw', 258 - 437, null, 99], ['throw', 762 - 437, null, 98]]);
    await g.frames(30); await g.page.screenshot({ path: `${D}/n4-fight-${w}.png` });
    await g.close();
  }
  console.log(readdirSync(D).map((f) => join(D, f)).join('\n'));
}
async function moment(lost, times, D, w = 844, h = 390) { // stills of a fall (or a won dawn) on the road, at dawn-clock times
  const g = await nightN(4, { w, h, dpr: 2 }); const out = [];
  await hold(g, [['slash', -140, 0.3], ['throw', 150, 0.3], ['spear', 260, 0.3]]); await g.frames(10);
  if (lost) { await P(g, () => { S.lives = 1; S.inv = 0; const b = geo.spawn({ kit: 'slash', s: -1 }); b.x = 437 - 70; b.state = 'tell'; b.wt = 0.3; b.st = 0; return 1; }); }
  else await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
  await g.until(() => !!window.__engine.game.scenes.play.state.dawn, 900);
  for (const tt of times) { await P(g, () => { S.dawn.t = arg; return 1; }, tt); await g.frames(1); await P(g, () => { S.dawn.t = arg; return 1; }, tt); const p = `${D}/${lost ? 'fall' : 'dawn'}-${w}-${tt}.png`; await g.page.screenshot({ path: p }); out.push(p); }
  await g.close(); return out;
}
if (what === 'moments') { const D = tmp('moments'); console.log((await moment(true, [1.0, 2.2, 2.5, 2.9, 4.5], D)).concat(await moment(false, [0.5, 6, 12], D)).join('\n')); }

async function sheet(files, cols, out, k = 1) {
  const g = await boot({ slug: 'ronin', w: 844, h: 390 });
  const imgs = files.map(([f, cap]) => ['data:image/png;base64,' + readFileSync(f).toString('base64'), cap]);
  const url = await g.page.evaluate(async ([imgs, cols, k]) => {
    const ims = await Promise.all(imgs.map(([s]) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = s; })));
    const w = Math.max(...ims.map((i) => i.width)) * k, h = Math.max(...ims.map((i) => i.height)) * k, rows = Math.ceil(ims.length / cols), c = document.createElement('canvas'); c.width = cols * (w + 6) - 6; c.height = rows * (h + 30);
    const x = c.getContext('2d'); x.fillStyle = '#0a0709'; x.fillRect(0, 0, c.width, c.height);
    ims.forEach((im, i) => { const X = (i % cols) * (w + 6), Y = Math.floor(i / cols) * (h + 30); x.drawImage(im, X, Y, im.width * k, im.height * k); x.fillStyle = '#fbeedd'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.fillText(imgs[i][1], X + w / 2, Y + h + 21); });
    return c.toDataURL('image/png');
  }, [imgs, cols, k]);
  await g.close();
  const png = join(tmpdir(), 'ronin-r-sheet.png'); writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
  mkdirSync(OUTD, { recursive: true }); execFileSync('convert', [png, '-quality', '84', out]);
  console.log(out);
}
async function still() { // road-down.jpg
  const D = tmp('still'), files = [], shot = async (g, cap) => { const p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, cap]); };
  const cases = [['walk', -1, 'along the road, left'], ['walk', 1, 'along the road, right'], ['climb', -1, 'up the wall, left'], ['climb', 1, 'up the wall, right'],
    ['drop', -1, 'the pine\'s bough'], ['drop', 1, 'the guard post\'s eave'], ['beam', -1, 'roof "beam" from left: the eave'], ['beam', 1, 'roof "beam" from right: the bough']];
  for (const [arr, s, cap] of cases) {
    const g = await nightN(4, { dpr: 1 }); await P(g, () => { S.inv = 99; S.clock = S.night.secs - 2; return 1; });
    await P(g, () => { window.__b = geo.spawn({ kit: 'throw', s: arg[1], arr: arg[0], j: 0.5 }); return 1; }, [arr, s]);
    const phase = arr === 'walk' ? (b) => b.x > 30 && b.x < 844 : arr === 'climb' ? (b) => b.st > 0.75 : (b) => b.state === 'cr';
    for (let i = 0; i < 400 && !(await g.ev(`(${phase})(window.__b)`)); i++) await g.frames(1);
    await g.frames(arr === 'walk' ? 25 : 1); await shot(g, `${cap}: arriving`);
    for (let i = 0; i < 600 && !(await P(g, () => window.__b.state === 'tell' && window.__b.st > window.__b.wt * 0.5)); i++) await g.frames(1);
    await shot(g, `${cap}: winds up ${Math.round(Math.abs((await P(g, () => window.__b.x)) - 437))} from him`);
    await g.close();
  }
  for (const [[dx, tell, y], cap] of [[[-300, 0.5], 'before the rock shoulder'], [[258 - 437, null, 99], 'on the bough'], [[320, 0.5], 'before the guard post'], [[762 - 437, null, 98], 'on the eave']]) {
    const g = await nightN(4, { w: 667, h: 375, dpr: 1 }); await g.frames(10);
    await hold(g, [['throw', dx, tell, y]]); await g.frames(20); await shot(g, `667x375: ${cap}`); await g.close();
  }
  { // a sword at rest with the crest: a swordsman cut down, his katana dropped on the road
    const g = await nightN(4, { dpr: 1 }); await hold(g, [['slash', -110, 0.5]]); await g.frames(4);
    const m = await P(g, () => geo.marks(S.fighters[0])), A = await P(g, () => geo.toScreen(arg[0] - 30, arg[1] - 30), m.chest), B = await P(g, () => geo.toScreen(arg[0] + 30, arg[1] + 30), m.chest);
    await g.stroke(A.x, A.y, [[0, 0, 0], [4, B.x - A.x, B.y - A.y], [8, B.x - A.x, B.y - A.y]]);
    await g.frames(90); await shot(g, 'a sword at rest on the road, with the crest'); await g.close();
  }
  for (const n of [1, 2, 3]) { const g = await nightN(n, { dpr: 1 }); await g.frames(n === 1 ? 60 : 20); await shot(g, `night ${n}, unchanged`); await g.close(); }
  { const g = await nightN(4, { dpr: 1, block: 'road' }); await g.frames(20); await shot(g, 'night 4 with the road\'s images blocked: the rooftop'); await g.close(); }
  await sheet(files, 2, `${OUTD}/road-down.jpg`, 0.5);
}
async function bt() { // bullet time on the road, lit steel, at both sizes
  const D = tmp('bt'), out = [];
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await nightN(4, { w, h, dpr: 2 });
    await hold(g, [['slash', -95, 0.5], ['armor', 110, 0.5], ['spear', -230, 0.5], ['throw', 300, 0.5], ['heavy', 200, 0.5]]); await g.frames(4);
    await P(g, () => { S.focus = 1; return 1; }); const c = await P(g, () => geo.toScreen(437, 120)); await g.tap(c.x, c.y); await g.frames(30);
    const p = `${OUTD}/bullet-${w}.jpg`; await g.page.screenshot({ path: p, type: 'jpeg', quality: 84 }); out.push(p); await g.close();
  }
  console.log(out.join('\n'));
}
async function gif() { // twenty seconds of night 4, played (the places gif's player)
  const D = tmp('gif'), g = await nightN(4, { dpr: 1, waves: true }); let k = 0, act = 0, f = 0;
  const shot = async () => { await g.page.screenshot({ path: `${D}/${String(f++).padStart(4, '0')}.png` }); };
  const scr = (p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
  const swipe = async (a, b, fr = 5) => { const A = await scr(a), B = await scr(b); await g.stroke(A.x, A.y, [[0, 0, 0], [fr, B.x - A.x, B.y - A.y]]); };
  await P(g, () => { S.inv = 99; return 1; });
  const t0 = await P(g, () => S.now);
  while ((await P(g, () => S.now)) < t0 + 20) {
    await g.frames(4); await shot();
    const st = await P(g, () => ({ focus: S.focus, pk: S.pk && S.pk.ph, shots: S.shots.filter((q) => !q.dead).map((q) => [q.x, q.y, q.vx, q.vy]),
      men: S.fighters.filter((e) => !e.dead && !e.disarmed && !e.gone && !geo.hid(e) && e.x > 60 && e.x < 800).map((e) => ({ id: e.id, x: e.x, st: e.state, u: e.wt ? e.st / e.wt : 0, body: geo.bodySeg(e), hand: geo.handW(e) })) }));
    if (st.pk) continue;
    if (st.focus >= 1 && st.men.length >= 2) {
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
  console.log('frames', f, 'kills/disarms/bal/lives', await P(g, () => [S.kills, S.disarms, S.bal, S.lives]));
  await g.close();
  const out = `${OUTD}/road-down.gif`; mkdirSync(OUTD, { recursive: true });
  execFileSync('convert', ['-delay', '8', '-loop', '0', `${D}/*.png`, '-resize', '500x', '-fuzz', '5%', '-colors', '48', '-layers', 'Optimize', out]);
  console.log(out);
}
async function fallDawn() { // the fall and a won dawn on the road at both sizes: stills, and a GIF of the fall
  mkdirSync(OUTD, { recursive: true }); const D = tmp('falldawn'), out = [];
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const f = await moment(true, [1.2, 2.2, 2.9, 5], D, w, h), d = await moment(false, [12], D, w, h);
    for (const [p, n] of [[f[0], 'fall-a'], [f[1], 'fall-b'], [f[3], 'fall-c'], [d[0], 'dawn']]) { const o = `${OUTD}/${n}-${w}.jpg`; execFileSync('convert', [p, '-resize', '50%', '-quality', '84', o]); out.push(o); }
  }
  const G = tmp('fallgif'), ts = Array.from({ length: 60 }, (_, i) => +(1.0 + i * 0.07).toFixed(2));
  await moment(true, ts, G, 844, 390);
  execFileSync('sh', ['-c', `convert -delay 7 -loop 0 $(ls ${G}/*.png | sort -t- -k3 -g) -resize 500x -fuzz 5% -colors 64 -layers Optimize ${OUTD}/fall.gif`]);
  out.push(`${OUTD}/fall.gif`); console.log(out.join('\n'));
}
if (what === 'crest') { const D = tmp('crest'); const files = []; const shot = async (g, cap) => { const p = D + '/c.png'; await g.page.screenshot({ path: p }); files.push(p); }; const g = await nightN(4, { dpr: 2 }); await hold(g, [['slash', -110, 0.5]]); await g.frames(4); const m = await P(g, () => geo.marks(S.fighters[0])), A = await P(g, () => geo.toScreen(arg[0] - 30, arg[1] - 30), m.chest), B = await P(g, () => geo.toScreen(arg[0] + 30, arg[1] + 30), m.chest); await g.stroke(A.x, A.y, [[0, 0, 0], [4, B.x - A.x, B.y - A.y], [8, B.x - A.x, B.y - A.y]]); await g.frames(90); await g.page.screenshot({ path: OUTD + '/crest.jpg', type: 'jpeg', quality: 84 }); console.log(await P(g, () => [S.kills, S.disarms])); await g.close(); }
else await ({ look, still, bt, gif, fall: fallDawn, moments: async () => {}, perch: async () => {} })[what]();
// v0.17.1 perch: frames-v17/perch.jpg, at 844x390 (top) and 667x375 (below): a thrower crouched on the bough and one on the eave; then one
// leaping from the eave, one walking out along the bough, and a swordsman whose drop became a climb up over the wall
if (what === 'perch') {
  const D = tmp('perch'), rows = [];
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await nightN(4, { w, h, dpr: 1 }), sp = (o) => P(g, () => { const b = geo.spawn({ j: 0.5, ...arg }); b.tag = arg.tag; return 1; }, o);
    const until = async (tag, st, hold) => { for (let i = 0; i < 600 && (await P(g, () => { const b = S.fighters.find((f) => f.tag === arg); return b ? b.state : 'gone:' + S.fighters.map((f) => f.tag + f.state).join(); }, tag)) !== st; i++) await g.frames(1); if (hold) await P(g, () => { S.fighters.find((f) => f.tag === arg).wt = 1e9; return 1; }, tag); };
    await sp({ kit: 'throw', s: -1, arr: 'drop', tag: 'L' }); await sp({ kit: 'throw', s: 1, arr: 'drop', tag: 'R' });
    for (let i = 0; i < 600 && (await P(g, () => { for (const b of S.fighters) if (b.state === 'cr') b.wt = 1e9; return S.fighters.filter((b) => b.state === 'cr').length; })) < 2; i++) await g.frames(1);
    await g.frames(2);
    await g.page.screenshot({ path: `${D}/a-${w}.png` });
    await P(g, () => { S.fighters = []; return 1; });
    await sp({ kit: 'throw', s: 1, arr: 'drop', tag: 'R' }); await sp({ kit: 'throw', s: -1, arr: 'drop', tag: 'L' }); await g.frames(40);
    await sp({ kit: 'slash', s: -1, arr: 'drop', tag: 'C', j: 0.2 }); await until('R', 'leap'); await g.frames(5);
    await g.page.screenshot({ path: `${D}/b-${w}.png` });
    await g.close();
    rows.push([`${D}/a-${w}.png`, `${D}/b-${w}.png`]);
  }
  execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', ...rows.flat().flatMap((f) => ['-i', f]), '-filter_complex',
    '[0][1]hstack[t];[2][3]hstack,pad=1688:375:(ow-iw)/2:0:black[b];[t][b]vstack', '-q:v', '4', `${OUTD}/perch.jpg`]);
  console.log(`${OUTD}/perch.jpg`, rows.flat().join(' '));
}
