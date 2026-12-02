// prd-v0.14's frames, from the real game on the fake clock.   node tools/checks/ronin/_film-places.mjs [look|places|gif2|gif3]
// look: stills to the scratch dir. places: frames-v14/places.jpg: each night's arrivals (both sides), a man rimmed before each dark mass at
// 667 x 375, night 3 with every lantern lit and every lantern out, nights 1 and 4 as they were. gif2 / gif3: frames-v14/forest.gif and
// pass.gif, twenty seconds of the night's fight played by the checks' player.
import { mkdirSync, rmSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';

const what = process.argv[2] || 'look', OUTD = 'docs/games/ronin/frames-v14';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);

export async function nightN(n, { w = 844, h = 390, dpr = 2, waves = false, block = null } = {}) {
  const g = await boot({ slug: 'ronin', w, h, dpr });
  if (block) { await g.page.route(`**/assets/${block}-*.webp`, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  await g.ev(([n, waves]) => { const E = window.__engine; E.save.set('lessonDone', true); E.game.scenes.play.geo.pickNight(n); E.setScene('play'); const S = E.game.scenes.play.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } }, [n, waves]);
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
    ims.forEach((im, i) => { const X = (i % cols) * (w + 6), Y = Math.floor(i / cols) * (h + 30); x.drawImage(im, X, Y, im.width * k, im.height * k); x.fillStyle = '#fbeedd'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.fillText(imgs[i][1], X + w / 2, Y + h + 21); });
    return c.toDataURL('image/png');
  }, [imgs, cols, k]);
  await g.close();
  const png = join(tmpdir(), 'ronin-p-sheet.png'); writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
  mkdirSync(OUTD, { recursive: true }); execFileSync('convert', [png, '-quality', '84', out]);
  console.log(out);
}
const tmp = (n) => { const d = join(tmpdir(), 'ronin-p-' + n); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); return d; };
const hold = (g, list) => P(g, () => { for (const [kit, dx, tell, y] of arg) { const b = geo.spawn({ kit, s: dx < 0 ? -1 : 1 }); b.x = 437 + dx; b.speed = 0; b.gt = 99; if (y) { b.y = b.gy = y; } if (tell != null) { b.state = 'tell'; b.wt = 100; b.st = 100 * tell; } else b.held = true; } return 1; }, list);

async function look() {
  const D = tmp('look');
  for (const n of [2, 3]) for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await nightN(n, { w, h, dpr: 1 });
    await g.frames(20); await g.page.screenshot({ path: `${D}/n${n}-empty-${w}.png` });
    await hold(g, [['throw', -295, 0.5], ['slash', 95, 0.5], ['throw', 295, 0.5], ['armor', -150, null]]);
    await g.frames(30); await g.page.screenshot({ path: `${D}/n${n}-fight-${w}.png` });
    await g.close();
  }
  console.log(readdirSync(D).map((f) => join(D, f)).join('\n'));
}

async function arrivals(n, files, D) { // each arrival on night n, caught arriving and again winding up, at 844x390
  const cases = [['walk', -1, 'path, left'], ['walk', 1, 'path, right'], ['climb', -1, n === 2 ? 'up the roots, left' : 'up the rock face, left'], ['climb', 1, n === 2 ? 'up the roots, right' : 'up the rock face, right'],
    ['drop', -1, n === 2 ? 'the left bough' : 'the left ledge'], ['drop', 1, n === 2 ? 'the right bough' : 'the right ledge'], ['beam', -1, n === 2 ? 'roof "beam" from left: right bough' : 'roof "beam" from left: right ledge'], ['beam', 1, n === 2 ? 'roof "beam" from right: left bough' : 'roof "beam" from right: left ledge']];
  for (const [arr, s, cap] of cases) {
    const g = await nightN(n, { dpr: 1 }); await P(g, () => { S.inv = 99; S.clock = S.night.secs - 2; return 1; });
    await P(g, () => { window.__b = geo.spawn({ kit: 'throw', s: arg[1], arr: arg[0], j: 0.5 }); return 1; }, [arr, s]);
    const phase = arr === 'walk' ? (b) => b.x > 30 && b.x < 844 : arr === 'climb' ? (b) => b.st > 0.75 : (b) => b.state === 'cr';
    for (let i = 0; i < 400 && !(await g.ev(`(${phase})(window.__b)`)); i++) await g.frames(1);
    await g.frames(arr === 'walk' ? 25 : 1);
    let p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, `night ${n}, ${cap}: arriving`]);
    for (let i = 0; i < 600 && !(await P(g, () => window.__b.state === 'tell' && window.__b.st > window.__b.wt * 0.5)); i++) await g.frames(1);
    p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, `night ${n}, ${cap}: winds up ${Math.round(Math.abs((await P(g, () => window.__b.x)) - 437))} from him`]);
    await g.close();
  }
}
async function places() {
  const D = tmp('places'), files = [];
  await arrivals(2, files, D); await arrivals(3, files, D);
  // a man before each dark mass at 667 x 375 (and in the lit middle for contrast)
  const masses = { 2: [[[-300, 0.5], 'the left trunks'], [[-195, null, 123], 'on the left bough'], [[300, 0.5], 'the right trunks and the stone lantern'], [[255, null, 146], 'on the right bough']], 3: [[[-300, 0.5], 'the left flank and the pine'], [[-329, null, 146], 'on the left ledge'], [[305, 0.5], 'the bridge post and the right flank'], [[341, null, 146], 'on the right ledge']] };
  for (const n of [2, 3]) for (const [[dx, tell, y], cap] of masses[n]) {
    const g = await nightN(n, { w: 667, h: 375, dpr: 1 }); await g.frames(10);
    await hold(g, [['throw', dx, tell, y]]); await g.frames(20);
    const p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, `${n}, 667x375: ${cap}`]);
    await g.close();
  }
  for (const out of [false, true]) {
    const g = await nightN(3, { dpr: 1 }); await P(g, () => { S.clock = arg ? S.night.secs - (Math.max(...T.shadow.out) + 1) : S.night.secs - 1; return 1; }, out);
    await hold(g, [['throw', -300, 0.5], ['slash', -130, null], ['throw', 300, 0.5], ['spear', 190, null]]); await g.frames(20);
    const p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, out ? 'night 3: every lantern out' : 'night 3: every lantern lit']);
    await g.close();
  }
  for (const n of [1, 4]) { const g = await nightN(n, { dpr: 1 }); await g.frames(n === 1 ? 60 : 20); const p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, `night ${n}, unchanged`]); await g.close(); }
  for (const [n, b] of [[2, 'forest'], [3, 'pass']]) { const g = await nightN(n, { dpr: 1, block: b }); await g.frames(20); const p = `${D}/${files.length}.png`; await g.page.screenshot({ path: p }); files.push([p, `night ${n} with its place's images blocked: the rooftop`]); await g.close(); }
  await sheet(files, 2, `${OUTD}/places.jpg`, 0.5);
}

async function gif(n) { // twenty seconds of night n, played: cuts, hands, kunai cut from the air, the shuriken once
  const D = tmp('gif' + n), g = await nightN(n, { dpr: 1, waves: true }); let k = 0, act = 0, f = 0;
  const shot = async () => { await g.page.screenshot({ path: `${D}/${String(f++).padStart(4, '0')}.png` }); };
  const scr = (p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
  const swipe = async (a, b, fr = 5) => { const A = await scr(a), B = await scr(b); await g.stroke(A.x, A.y, [[0, 0, 0], [fr, B.x - A.x, B.y - A.y]]); };
  if (n === 3) await P(g, () => { S.clock -= 12; S.lanternsOut = T.shadow.out.map((o) => o); return 1; }); // into the night, where the first lanterns die
  const t0 = await P(g, () => S.now);
  while ((await P(g, () => S.now)) < t0 + 20) {
    await g.frames(4); await shot();
    const st = await P(g, () => ({ t: S.now, focus: S.focus, pk: S.pk && S.pk.ph, shots: S.shots.filter((q) => !q.dead).map((q) => [q.x, q.y, q.vx, q.vy]),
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
  const out = `${OUTD}/${n === 2 ? 'forest' : 'pass'}.gif`; mkdirSync(OUTD, { recursive: true });
  execFileSync('convert', ['-delay', '8', '-loop', '0', `${D}/*.png`, '-resize', '500x', '-fuzz', '5%', '-colors', '48', '-layers', 'Optimize', out]);
  console.log(out);
}

if (import.meta.url.endsWith(process.argv[1].split('/').pop())) await ({ look, places, gif2: () => gif(2), gif3: () => gif(3) })[what]();
