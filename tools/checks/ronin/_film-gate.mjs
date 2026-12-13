// prd-v0.31's frames, from the real game on the fake clock.   node tools/checks/ronin/_film-gate.mjs [stills|gif|perf|base <dir>]
// stills: docs/games/ronin/frames-v31/: the road with five stops; the first column leaving the doorway; a thrower on the eave above armour; a
// crowded moment; a won dawn; a man before the left wall, the gatehouse, the doorway and the moat's bank at 874x402, 844x390 and 667x375.
// gif: frames-v31/gate.gif, twenty seconds of the night played by the checks' player. perf: frame work at 4x throttle, night 5 against night 4
// (the same crowd placed, the same strokes, rounds alternated). base <dir>: gate.mjs's botNight on nights 1 to 4 for a copy of the repo at
// <dir> (git archive of ronin-v57) and for this checkout, side by side: the literals gate.mjs pins.
import { mkdirSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';
import { botNight } from './gate.mjs';

const what = process.argv[2] || 'stills', OUTD = 'docs/games/ronin/frames-v31';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, J = E.game.scenes.journey, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const SAVE = { __v: 12, data: { lessonDone: true, dawnSeen: true, last: 5, roadSeen: [2, 3, 4, 5], linesSeen: [1, 2, 3, 4, 5], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, wear: { sword: 'e1' },
  nights: { 1: { best: 10, seals: { void: 'wind' } }, 2: { best: 10, seals: { fire: 'sword' } }, 3: { best: 10, seals: { earth: 'earth' } }, 4: { best: 10, seals: { fire: 'fire' } } } } };
const tmp = (n) => { const d = join(tmpdir(), 'ronin-g-' + n); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); return d; };
async function open({ w = 844, h = 390, dpr = 1, root } = {}) {
  const g = await boot({ slug: 'ronin', w, h, dpr, raw: SAVE, ...(root ? { root } : {}) });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  return g;
}
async function night(g, n, waves = false) {
  await g.ev(([n, waves]) => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(n); E.setScene('play'); const S = P.state; S.inv = 1e9; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } }, [n, waves]);
  await g.frames(2);
}
const caption = (src, out, cap) => execFileSync('convert', [src, '-gravity', 'south', '-background', '#0a0709', '-splice', '0x26', '-fill', '#fbeedd', '-pointsize', '15', '-annotate', '+0+5', cap, out]);
// men placed and held: [kit, x, tell share or null, y]
const hold = (g, list) => P(g, () => { const out = []; for (const [kit, x, tell, y] of arg) { const b = geo.spawn({ kit, s: 1 }); b.door = 0; b.x = x; b.speed = 0; b.gt = 99; if (y != null) { b.y = b.gy = y; } if (tell != null) { b.state = 'tell'; b.wt = 100; b.st = 100 * tell; } out.push(b.id); } return out; }, list);

async function stills() {
  mkdirSync(OUTD, { recursive: true }); const D = tmp('stills');
  { // the road with five stops, the gate's open and lit
    const g = await open({ w: 874, h: 402 }); await g.tap(437, 201); await g.until(() => window.__engine.sceneName === 'journey', 60);
    await P(g, () => { J.off = Math.min(J.road().max, 1185 - 874 / 2); return 1; }); await g.frames(30);
    await g.page.screenshot({ path: `${D}/road.png` }); caption(`${D}/road.png`, `${OUTD}/road.png`, 'the road: the fifth stop, the gate, open after a seal on night 4'); await g.close();
  }
  { // the first column leaving the doorway: the night's own first waves
    const g = await open({ w: 874, h: 402 }); await night(g, 5, true);
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.fighters.some((e) => e.door && e.x < 830) && S.fighters.length >= 2; }, 600); await g.frames(14);
    await g.page.screenshot({ path: `${D}/column.png` }); caption(`${D}/column.png`, `${OUTD}/column.png`, 'the first column: two swordsmen out of the lit doorway, one behind the other');
    await g.until(() => window.__engine.game.scenes.play.state.wi >= 2 && window.__engine.game.scenes.play.state.fighters.some((e) => e.kit === 'spear' && e.x < 700), 900); await g.frames(10);
    await g.page.screenshot({ path: `${D}/halberd.png` }); caption(`${D}/halberd.png`, `${OUTD}/halberd.png`, 'wave 2: a halberdier behind a swordsman, his reach over the man in front'); await g.close();
  }
  { // a thrower on the eave above armour (wave 3, as it comes)
    const g = await open({ w: 874, h: 402 }); await night(g, 5, true);
    await P(g, () => { S.wi = 2; S.wtimer = 0; S.fighters = []; return 1; });
    await g.until(() => window.__engine.game.scenes.play.state.fighters.some((e) => e.eave && e.state === 'cr'), 600); await g.frames(16);
    await g.page.screenshot({ path: `${D}/eave.png` }); caption(`${D}/eave.png`, `${OUTD}/eave.png`, 'wave 3: a thrower crouched on the eave\'s tip above an armoured man'); await g.close();
  }
  { // a crowded moment, late in the night
    const g = await open({ w: 874, h: 402 }); await night(g, 5, true);
    await P(g, () => { S.wi = 11; S.wtimer = 0; return 1; }); await g.frames(60 * 7);
    await g.page.screenshot({ path: `${D}/crowd.png` }); caption(`${D}/crowd.png`, `${OUTD}/crowd.png`, 'wave 12 and 13 (nobody touched): the column at his front, a thrower from the eave, one up the bank'); await g.close();
  }
  { // a won dawn (BLOOD)
    const g = await open({ w: 874, h: 402 }); await night(g, 5);
    await P(g, () => { S.bal = -60; S.clock = 0.05; return 1; }); await g.frames(60 * 7);
    await g.page.screenshot({ path: `${D}/dawn.png` }); caption(`${D}/dawn.png`, `${OUTD}/dawn.png`, 'dawn on the fifth night: 門, its seal (BLOOD)'); await g.close();
  }
  for (const [w, h] of [[874, 402], [844, 390], [667, 375]]) { // a man before each place: the left wall, the gatehouse's footing, the doorway, the bank
    const g = await open({ w, h }); await night(g, 5); await g.frames(10);
    const ids = await hold(g, [['armor', 112, null], ['slash', 640, 0.4], ['spear', 784, null], ['heavy', 470, null]]);
    await P(g, () => { const b = geo.spawn({ kit: 'slash', s: 1, arr: 'climb', j: 0.9 }); b.st = 0.8; b.gt = 99; b.speed = 0; return 1; }); await g.frames(12);
    await g.page.screenshot({ path: `${D}/rims-${w}.png` }); caption(`${D}/rims-${w}.png`, `${OUTD}/rims-${w}x${h}.png`, `${w}x${h}: the wall, the footing, the bank (rimmed); the doorway (black on light)`);
    void ids; await g.close();
  }
  console.log(readdirSync(OUTD).map((f) => join(OUTD, f)).join('\n'));
}

async function gif() { // twenty seconds of the night from its first wave, played: cuts through bodies, strokes at hands, a kunai cut from the air when one flies
  mkdirSync(OUTD, { recursive: true }); const D = tmp('gif'), g = await open({ w: 874, h: 402 }); await night(g, 5, true);
  await P(g, () => { S.inv = 0; return 1; });
  let f = 0; const shot = async () => { await g.page.screenshot({ path: `${D}/${String(f++).padStart(4, '0')}.png` }); };
  const scr = (p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
  const swipe = async (a, b, fr = 5) => { const A = await scr(a), B = await scr(b); await g.stroke(A.x, A.y, [[0, 0, 0], [fr, B.x - A.x, B.y - A.y]]); };
  let k = 0;
  while ((await P(g, () => S.now)) < 20) {
    await g.frames(4); await shot();
    const st = await P(g, () => ({ shots: S.shots.filter((q) => !q.dead).map((q) => [q.x, q.y, q.vx, q.vy]), men: S.fighters.filter((e) => !e.dead && !e.disarmed && !e.gone && !geo.hid(e) && geo.inView(e)).map((e) => ({ x: e.x, st: e.state, u: e.wt ? e.st / e.wt : 0, body: geo.bodySeg(e), hand: geo.handW(e) })) }));
    const near = st.men.filter((m) => m.x < 560 || m.st === 'tell').sort((a, b) => (b.st === 'tell') - (a.st === 'tell') || b.u - a.u || a.x - b.x); // whoever is winding up first
    if (st.shots.length) { const [x, y, vx, vy] = st.shots[0], L = Math.hypot(vx, vy), nx = -vy / L, ny = vx / L, a = [x + vx * 0.08 + nx * 40, y + vy * 0.08 + ny * 40], b = [x + vx * 0.08 - nx * 40, y + vy * 0.08 - ny * 40]; await swipe(a, b, 3); await shot(); continue; }
    if (near.length && (near[0].st === 'tell' || near[0].x < 420)) {
      const m = near[0];
      if (k++ % 3 === 1 && m.hand) await swipe([m.hand[0] - 30, m.hand[1] - 40], [m.hand[0] + 30, m.hand[1] + 40], 4);
      else { const c = [(m.body[0] + m.body[2]) / 2, (m.body[1] + m.body[3]) / 2]; await swipe([c[0] - 20, c[1] - 60], [c[0] + 20, c[1] + 60], 4); }
      await shot();
    }
  }
  await g.close();
  const out = `${OUTD}/gate.gif`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '15', '-i', `${D}/%04d.png`, '-vf', 'scale=448:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle', out]);
  console.log(out, f, 'frames');
}

async function perf() { // frame work at 4x throttle: night 5 against night 4, the same crowd held in their wind-ups at the same distances from him, the same strokes in the air at his back
  const g = await open({ w: 844, h: 390 }), cdp = await g.page.context().newCDPSession(g.page), res = { 4: [], 5: [] };
  const waves = process.env.PERF_WAVES === '1'; // PERF_WAVES=1: the night's own men, 14 s in, nobody touched, instead of the placed crowd; PERF_ROUNDS: rounds of each
  for (let round = 0; round < +(process.env.PERF_ROUNDS || 3); round++) for (const n of [4, 5]) {
    await night(g, n, waves); if (waves) { await P(g, () => { S.inv = 1e9; return 1; }); await g.frames(60 * 14); }
    if (!waves) await P(g, () => { for (const [kit, dx] of [['slash', 90], ['slash', 150], ['throw', 300], ['spear', 200], ['armor', 240], ['heavy', 330]]) { const b = geo.spawn({ kit, s: 1 }); b.door = 0; b.x = geo.gate().rx + dx; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = 100; b.st = 30; } return 1; });
    await g.frames(30); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const r = await g.ev(() => { const R = window.__replay, ctx = document.querySelector('canvas').getContext('2d'), work = []; let down = false;
      for (let f = 0; f < 300; f++) {
        const k = f % 24, x = 40 + (f % 48 < 24 ? k : 24 - k) * 7, y = 40 + 20 * Math.sin(f / 5); // in the air at his back, where no man is on either night
        if (k === 0) { if (down) R.fire('up', x, y, 7); R.fire('down', x, y, 7); down = true; } else R.fire('move', x, y, 7);
        const t0 = performance.mark('a').startTime; R.frame([]); ctx.getImageData(0, 0, 1, 1); work.push(performance.mark('b').startTime - t0);
      }
      if (down) R.fire('up', 500, 100, 7); R.frame([]); performance.clearMarks(); return work; });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    res[n].push(...r.slice(20));
  }
  await g.close();
  const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length, p95 = (v) => [...v].sort((x, y) => x - y)[Math.floor(v.length * 0.95)];
  console.log('frame work ms at 4x throttle, 844x390:', JSON.stringify({ night4: { mean: +mean(res[4]).toFixed(2), p95: +p95(res[4]).toFixed(2) }, night5: { mean: +mean(res[5]).toFixed(2), p95: +p95(res[5]).toFixed(2) } }));
}

async function base(dir) {
  for (const [name, root] of [['v57', dir], ['this', null]]) {
    const g = await open({ root }), out = {};
    for (const n of [1, 2, 3, 4]) out[n] = await botNight(g, n);
    console.log(name, JSON.stringify(out));
    await g.close();
  }
}

if (what === 'stills') await stills();
else if (what === 'gif') await gif();
else if (what === 'perf') await perf();
else if (what === 'base') await base(process.argv[3]);
