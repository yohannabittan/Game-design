// Films night 7, the theatre (v0.42). Skipped by the suite (leading _). Every cut is a real stroke through the input path; set up directly
// (and said at each mode): the night picked, his invulnerability, a man put on a screen, the switch theatre.cut, the clock run down for a dawn.
//   MODE=look AT=80,140,200 W=874 H=402 NAME=look OUT=dir npm run -s check ronin _film-theatre     stills of the seeded night at those frames
//   MODE=waves | kinds | cut (CUT=1|0) | dawn | six | small | road | title | perf (NIGHT=6|7)
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { night, line } from './_verify-v67-kit.mjs';
import { framesToGif } from '../../sketch.mjs';

const ENV = process.env, MODE = ENV.MODE || 'look', W = +(ENV.W || 874), H = +(ENV.H || 402), NAME = ENV.NAME || MODE;
const OUT = ENV.OUT || new URL('../../../docs/games/ronin/frames-v42', import.meta.url).pathname, RAW = ENV.RAW || join(tmpdir(), `theatre42-${NAME}`);
const SAVE7 = { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5, 6, 7], crestSeen: true, dawn4Seen: true, roadSeen: [2, 3, 4, 5, 6, 7],
  nights: { 1: { best: 10, seals: { void: 'wind' } }, 2: { best: 10, seals: { fire: 'blood' } }, 3: { best: 10, seals: { earth: 'earth' } }, 4: { best: 10, seals: { void: 'light' } }, 5: { best: 10, seals: { fire: 'sword' } }, 6: { best: 10, seals: { fire: 'fire' } } } };
export default async function (t) {
  mkdirSync(OUT, { recursive: true }); rmSync(RAW, { recursive: true, force: true }); mkdirSync(RAW, { recursive: true });
  let n = 0;
  const shot = async (g) => { await g.page.screenshot({ path: `${RAW}/${String(n++).padStart(4, '0')}.png` }); };
  const still = async (g, name) => { await g.page.screenshot({ path: `${OUT}/${name}`, type: name.endsWith('.png') ? 'png' : 'jpeg', ...(name.endsWith('.png') ? {} : { quality: 88 }) }); };
  const gif = (fps = 15) => { const r = framesToGif(RAW, `${OUT}/${NAME}.gif`, fps); console.log(NAME, JSON.stringify(r)); };
  // steps `frames`, a picture every `every`; cut: each man is cut down by a real stroke `wait` frames after he could first be struck
  const run = async (g, frames, every = 3, cut = null) => {
    let job = null; const done = new Set();
    for (let f = 0; f < frames; f++) {
      if (cut && !job) {
        const m = await g.S(() => { const e = S.fighters.find((q) => !q.dead && !q.disarmed && !geo.hid(q) && q.touchAt != null && S.now - q.touchAt > arg.wait && !arg.done.includes(q.id)); if (!e) return null; const c = geo.marks(e).chest; return { id: e.id, a: geo.toScreen(c[0] + e.s * 5 - 4, c[1] - 62), b: geo.toScreen(c[0] + e.s * 5 + 4, c[1] + 46) }; }, { wait: cut.wait, done: [...done] });
        if (m) { job = { ...m, k: 0 }; done.add(m.id); }
      }
      if (job) { const { a, b, k } = job; if (k === 0) await g.down(a.x, a.y, 7); else if (k <= 4) await g.move(a.x + (b.x - a.x) * k / 4, a.y + (b.y - a.y) * k / 4, 7); else { await g.up(b.x, b.y, 7); job = null; } if (job) job.k++; }
      await g.frames(1); if (f % every === 0) await shot(g);
    }
  };
  if (MODE === 'look') {
    const g = await night(t, 7, { w: W, h: H, waves: true, save: SAVE7 }); let at = 0;
    for (const f of (ENV.AT || '80,140,200').split(',').map(Number)) { await g.frames(f - at); at = f; await still(g, `${NAME}-${f}.png`); console.log(f, JSON.stringify(await g.S(() => ({ sh: geo.theatre().shades.map((q) => [q.kit, q.di, +q.st.toFixed(2)]), men: geo.theatre().men.map((q) => [q.kit, q.state, Math.round(q.x), q.hid]), open: geo.theatre().open })))); }
    await g.close();
  }
  if (MODE === 'waves') { // the first three hand-written waves, from shadow to step-out; each man cut down a breath after he steps out, so the next shadow is read alone
    const g = await night(t, 7, { w: W, h: H, waves: true, save: SAVE7 });
    await g.frames(30); await run(g, 760, 4, { wait: 0.55 }); await g.close(); gif(15);
  }
  if (MODE === 'kinds') { // a halberdier's shadow (far left) and a brute's (near right) side by side, and the men they become; put on their screens directly, the waves off
    const g = await night(t, 7, { w: W, h: H, save: SAVE7 });
    await g.S(() => { geo.spawn({ kit: 'spear', s: -1, door: 2, seed: 5 }); geo.spawn({ kit: 'brute', s: 1, door: 0, seed: 9 }); return 1; });
    await run(g, 150, 3); await g.close(); gif(12);
  }
  if (MODE === 'cut') { // a swordsman's shadow on the near left screen, and one stroke across it once it is sharp: theatre.cut 1 fells him behind the paper, 0 only slits it
    const g = await night(t, 7, { w: W, h: H, save: SAVE7 });
    await g.S(() => { T.theatre.cut = arg; geo.spawn({ kit: 'slash', s: -1, door: 0, seed: 5 }); return 1; }, +(ENV.CUT ?? 1));
    await run(g, 45, 3);
    const p = await g.S(() => { const q = geo.theatre().shades[0], D = geo.theatre().doors[q.di]; return { a: geo.toScreen(D[0] + 6, 205), b: geo.toScreen(D[2] - 4, 250), ripe: q.ripe }; });
    await g.down(p.a.x, p.a.y, 7); for (let k = 1; k <= 5; k++) { await g.frames(1); await shot(g); await g.move(p.a.x + (p.b.x - p.a.x) * k / 5, p.a.y + (p.b.y - p.a.y) * k / 5, 7); } await g.frames(1); await shot(g); await g.up(p.b.x, p.b.y, 7);
    await run(g, 150, 3);
    console.log(NAME, JSON.stringify(await g.S(() => ({ kills: S.kills, bal: S.bal, slits: geo.theatre().slits, blots: geo.theatre().blots, men: geo.theatre().men.map((q) => [q.kit, q.state]) }))));
    await g.close(); gif(12);
  }
  if (MODE === 'six') { // the place, all six kinds standing before the screens (put there directly, held still)
    const g = await night(t, 7, { w: W, h: H, save: SAVE7 });
    await g.S(() => { for (const [kit, dx] of [['throw', -330], ['spear', -255], ['armor', -165], ['slash', 150], ['heavy', 235], ['brute', 325]]) { const b = geo.spawn({ kit, s: dx < 0 ? -1 : 1 }); b.x = 437 + dx; b.speed = 0; b.gt = 99; b.touchAt = -9; b.held = true; } return 1; });
    await g.frames(4); await still(g, `${NAME}.jpg`); await g.close();
  }
  if (MODE === 'small') { // the seeded night at a small phone's size, a shadow and men at once
    const g = await night(t, 7, { w: W, h: H, waves: true, save: SAVE7 });
    await g.frames(+(ENV.AT || 1640)); await still(g, `${NAME}.jpg`); await g.close();
  }
  if (MODE === 'dawn') { // the night's last seconds and its dawn: the clock run down directly, nobody on the stage
    const g = await night(t, 7, { w: W, h: H, save: SAVE7 });
    await g.S(() => { S.bal = arg; S.clock = 0.5; return 1; }, +(ENV.BAL || 0));
    await run(g, +(ENV.N || 330), +(ENV.EVERY || 6)); await still(g, `${NAME}.jpg`); await g.close(); if (!ENV.NOGIF) gif(10);
  }
  if (MODE === 'perf') { // wall-clock ms a frame (the rig draws in software: it finds a large cost, not how a phone feels): the seeded night untouched, NIGHT=6 or 7, 25 frames a batch from frame 900 to 1800
    const g = await night(t, +(ENV.NIGHT || 7), { w: W, h: H, waves: true, save: SAVE7 }); if (ENV.NORIM) await g.S(() => { T.place.theatre.rim.L = [-2, -1]; T.place.theatre.rim.R = [9998, 9999]; return 1; }); await g.frames(900); const ms = []; // NORIM=1: the wings' rims off, to see their share
    for (let k = 0; k < 36; k++) { const t0 = performance.now(); await g.frames(25); ms.push((performance.now() - t0) / 25); }
    ms.sort((a, b) => a - b); console.log('perf night', ENV.NIGHT || 7, 'ms a frame: median', ms[18].toFixed(2), 'low', ms[3].toFixed(2), 'high', ms[32].toFixed(2), 'men', await g.S(() => S.fighters.length));
    await g.close();
  }
  if (MODE === 'road' || MODE === 'title') {
    const g = await t.boot({ slug: 'ronin', w: W, h: H, save: { ...SAVE7, last: +(ENV.LAST || 5), roadSeen: [2, 3, 4, 5, 6] } });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600); await g.frames(30);
    if (MODE === 'title') await still(g, `${NAME}.jpg`);
    else { await g.tap(W / 2, H / 2); await g.until(() => window.__engine.sceneName === 'journey', 60); await g.frames(30); await still(g, `${NAME}.jpg`); }
    await g.close();
  }
}
