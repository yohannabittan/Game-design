// prd-v0.11 A's frames, from the real game on the fake clock.   node tools/checks/ronin/_film-kills.mjs [kills|marks|night1]
// kills: frames-v11/kills.gif, a CUT, a BEHEADED and a BUTCHERED (three quick strokes), each with its call-out, slowed to half speed.
// marks: frames-v11/marks.png, bullet time with a ninja, a swordsman and a brute held, each with his three marks; marks-chosen.png, the same
// after a stroke through the ninja's head and three across the swordsman (the chosen marks bright, the others faded).
// night1: frames-v11/night1.gif, twenty seconds of night 1 with throwers, a simple player cutting each kunai from the air, and a man only once he has thrown.
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { boot } from '../exact.mjs';
import { put, into } from './_kit.mjs';
import { framesToGif } from '../../sketch.mjs';

const what = process.argv[2] || 'all', OUTD = 'docs/games/ronin/frames-v11';
mkdirSync(OUTD, { recursive: true });
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const marks = (g, id) => P(g, () => { const m = geo.marks(S.fighters.find((f) => f.id === arg)); return { head: m.head, chest: m.chest, hand: m.hand }; }, id);
async function open(w = 844, h = 390, night = 4, dpr = 1) {
  const g = await boot({ slug: 'ronin', w, h, dpr });
  await g.ev((n) => { const E = window.__engine; E.save.set('lessonDone', true); E.game.scenes.play.geo.pickNight(n); E.setScene('play'); }, night);
  await g.frames(2);
  return g;
}
const quiet = (g) => P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
// a recorder: every `every` frames a PNG into dir; flick() plays a stroke frame by frame while recording
function recorder(g, dir, every = 1, clip) { // clip: a stage rectangle [x0, y0, x1, y1] to film, else the whole screen
  let n = 0, k = 0, cl = null;
  const shot = async () => {
    if (clip && !cl) cl = await g.ev((c) => { const G = window.__engine.game.scenes.play.geo, a = G.toScreen(c[0], c[1]), b = G.toScreen(c[2], c[3]); return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y }; }, clip);
    if (k++ % every === 0) await g.page.screenshot({ path: join(dir, `${String(n++).padStart(5, '0')}.png`), clip: cl || undefined });
  };
  const run = async (frames) => { for (let i = 0; i < frames; i++) { await g.frames(1); await shot(); } };
  const flick = async (from, to, frames = 3) => {
    const v = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, [from, to]);
    await g.down(v[0].x, v[0].y); await run(1);
    for (let i = 1; i <= frames; i++) { await g.move(v[0].x + (v[1].x - v[0].x) * i / frames, v[0].y + (v[1].y - v[0].y) * i / frames); await run(1); }
    await g.up(v[1].x, v[1].y); await run(1);
  };
  return { run, flick, shot };
}
const thru = (p, d, len) => [[p[0] - d[0] * len, p[1] - d[1] * len], [p[0] + d[0] * len, p[1] + d[1] * len]];

async function kills() {
  const DIR = join(tmpdir(), 'ronin-v11-kills'); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
  const g = await open(); await quiet(g); const R = recorder(g, DIR, 1, [160, 70, 714, 336]);
  let id = await put(g, { kit: 'throw', dx: -130, tell: 0.05 }); let m = await marks(g, id); await quiet(g);
  await R.run(12); await R.flick(...thru(m.chest, [1, 0.2], 60)); await R.run(36); // CUT
  id = await put(g, { kit: 'throw', dx: 130, tell: 0.05 }); m = await marks(g, id);
  await R.run(12); await R.flick(...thru(m.head, [1, 0.08], 40)); await R.run(40); // BEHEADED, from in front of him (his raised hand is behind)
  id = await put(g, { kit: 'slash', dx: -140, tell: 0.05 }); m = await marks(g, id);
  await R.run(12); await R.flick(...thru(m.chest, [1, 0.25], 70)); await R.run(5); // BUTCHERED: three quick strokes
  await R.flick(...thru([m.chest[0], m.chest[1] + 8], [0.15, 1], 60)); await R.run(5);
  await R.flick(...thru([m.chest[0], m.chest[1] + 20], [1, -0.45], 70)); await R.run(48);
  await g.close();
  console.log('kills.gif', framesToGif(DIR, `${OUTD}/kills.gif`, 30, 460)); // 60 frames a second shown at 30: half speed
}

async function marksStill() {
  const g = await open(844, 390, 4, 2); await quiet(g);
  const ids = [await put(g, { kit: 'throw', dx: 150, tell: 0.3 }), await put(g, { kit: 'slash', dx: -170, tell: 0.3 }), await put(g, { kit: 'brute', dx: 300 })];
  await P(g, () => { S.fighters.at(-1).state = 'adv'; S.focus = 1; return 1; });
  const ms = []; for (const id of ids) ms.push(await marks(g, id));
  const c = await g.ev(() => ({ x: window.__engine.w / 2, y: 40 })); await g.tap(c.x, c.y);
  await g.until(() => { const pk = window.__engine.game.scenes.play.state.pk; return pk && pk.ph === 'draw'; }, 120); await g.frames(6);
  await g.page.screenshot({ path: `${OUTD}/marks.png` });
  await into(g, [ms[0].head[0] - 30, ms[0].head[1] - 3], ms[0].head, 22, 3); // the ninja's head, from in front of him
  for (const d of [[1, 0.15], [1, -0.35], [0.7, 0.7]]) await into(g, [ms[1].chest[0] - d[0] * 40, ms[1].chest[1] - d[1] * 40], ms[1].chest, 25, 3); // three across the swordsman, from behind him
  await g.frames(4); await g.page.screenshot({ path: `${OUTD}/marks-chosen.png` });
  await g.close();
  console.log('marks.png, marks-chosen.png');
}

async function night1() {
  const DIR = join(tmpdir(), 'ronin-v11-night1'); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
  const g = await open(667, 375, 1); const R = recorder(g, DIR, 4);
  for (let f = 0; f < 1200;) {
    await R.run(24); f += 24;
    const tg = await P(g, () => { if (S.over) return null; let k = null; for (const s of S.shots) if (!s.dead && (!k || Math.abs(s.x - 437) < Math.abs(k.x - 437))) k = s; if (k && Math.abs(k.x - 437) < 130) return [k.x, k.y]; let b = null; for (const e of S.fighters) if (!e.dead && !e.disarmed && e.thrown && e.state !== 'tell' && !geo.hid(e) && (!b || Math.abs(e.x - 437) < Math.abs(b.x - 437))) b = e; return b ? [b.x, b.y - 50] : null; });
    if (!tg) continue;
    await R.flick([tg[0] - 40, tg[1] - 12], [tg[0] + 40, tg[1] + 12]); f += 5;
  }
  await g.close();
  console.log('night1.gif', framesToGif(DIR, `${OUTD}/night1.gif`, 15, 500));
}

if (what === 'all' || what === 'kills') await kills();
if (what === 'all' || what === 'marks') await marksStill();
if (what === 'all' || what === 'night1') await night1();
