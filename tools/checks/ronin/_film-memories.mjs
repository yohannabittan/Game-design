// v0.16, memories earned and kept: stills and frames for docs/games/ronin/frames-v16. node tools/checks/ronin/_film-memories.mjs <out dir> road|notes|replay|title
import { mkdirSync } from 'node:fs';
import { boot } from '../exact.mjs';

const OUT = process.argv[2] || 'docs/games/ronin/frames-v16/raw'; // the stills are composed into frames-v16/memories.jpg, the replay frames into rewatch.gif (tools/sketch.mjs framesToGif, 720 wide)
mkdirSync(OUT, { recursive: true });
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const AT = [[172, 321], [378, 361], [548, 302], [935, 347]];
const SOME = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3], crestSeen: true, last: 3, nights: { 1: { best: 900, seals: { fire: 'sword' } }, 3: { best: 400, seals: { earth: 'earth' } } } };
async function open(w, h, save = SOME, dpr = 2) {
  const g = await boot({ slug: 'ronin', w, h, dpr, save });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); await g.frames(10);
  return g;
}
const shot = (g, name) => g.page.screenshot({ path: `${OUT}/${name}.png` });
const toRoad = async (g) => { await g.tap(g.w / 2, g.h / 2); await g.frames(40); };
const view = (g, x) => P(g, () => { J.off = Math.max(0, Math.min(J.road().max, arg - E.w / (E.h / 402) / 2)); return 1; }, x);
const what = process.argv[3] || 'road';
if (what === 'road') {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await open(w, h); await shot(g, `title-${w}`); await toRoad(g);
    await view(g, 300); await g.frames(4); await shot(g, `road-a-${w}`);
    await view(g, 760); await g.frames(4); await shot(g, `road-b-${w}`);
    await g.close();
  }
}
if (what === 'title') { const g = await open(844, 390, { lessonDone: true }); await shot(g, 'title-none'); await g.close(); }
// the notices: at night 1's first dawn (the scene jumped to its end), on the road at the forest, after the crest's moment
const untilNote = (g, path, t) => g.until(new Function(`return (() => { const E = window.__engine, N = ${path}; return !!N && N.t >= ${t}; })`)(), 6000);
if (what === 'notes') {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    let g = await open(w, h, { lessonDone: true });
    await P(g, () => { geo.pickNight(1); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.kneel = null; return 1; }); await g.frames(20);
    await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.sc; }, 600);
    await P(g, () => { S.dawn.sc.t = S.dawn.sc.Q.end - 0.05; return 1; });
    await untilNote(g, 'E.game.scenes.play.state.memNote', 1.0); await shot(g, `note-dawn-${w}`);
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn.t > S.dawn.readyAt + 0.5; }, 900);
    await g.tapRect(await P(g, () => P.menuRect(E))); await g.frames(4); await g.tapRect(await P(g, () => P.menuRect(E))); await g.frames(30);
    await shot(g, `glow-start-${w}`); await g.frames(50); await shot(g, `glow-mid-${w}`);
    // the forest
    const r = await P(g, () => J.road()); await g.tap((AT[1][0] - r.off) * h / 402, (AT[1][1] - 98) * h / 402);
    await untilNote(g, 'E.game.scenes.journey.note', 1.0); await shot(g, `note-road-${w}`);
    await g.close();
  }
}
if (what === 'crest') {
  const { put } = await import('./_kit.mjs');
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await open(w, h, { lessonDone: true });
    await P(g, () => { geo.pickNight(4); E.setScene('play', { story: true }); return 1; }); await g.frames(2);
    await P(g, () => { S.line = null; S.waves = []; S.pending = []; S.wtimer = 1e9; return 1; });
    const id = await put(g, { kit: 'slash', dx: 120 }); await g.frames(40);
    const hd = await P(g, () => geo.handW(S.fighters.find((f) => f.id === arg)), id);
    const v = await P(g, () => ({ a: geo.toScreen(arg[0] - 30, arg[1] - 40), b: geo.toScreen(arg[0] + 30, arg[1] + 40) }), hd);
    await g.stroke(v.a.x, v.a.y, [[0, 0, 0], [4, v.b.x - v.a.x, v.b.y - v.a.y], [7, v.b.x - v.a.x, v.b.y - v.a.y]]);
    await untilNote(g, 'E.game.scenes.play.state.memNote', 1.0); await shot(g, `note-crest-${w}`);
    await g.close();
  }
}
// a memory watched again from the road: a tap on stop 1's scroll, three taps through its panels, back (frames every 1/20 s, with a thumb disc)
const SCR = (i, j = 0) => [AT[i][0] + 74 + 48 * j, AT[i][1] - 80];
if (what === 'replay' || what === 'still') {
  const w = 844, h = 390, D = `${OUT}/replay`; mkdirSync(D, { recursive: true });
  const g = await open(w, h, SOME, what === 'still' ? 2 : 1); await toRoad(g); await view(g, 330); await g.frames(4);
  let n = 0; const dot = (x, y) => g.ev(([x, y]) => { let d = document.getElementById('thumb'); if (!d) { d = document.createElement('div'); d.id = 'thumb'; Object.assign(d.style, { position: 'fixed', width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(255,255,255,0.45)', border: '2px solid rgba(255,255,255,0.8)', pointerEvents: 'none', zIndex: 9 }); document.body.appendChild(d); } d.style.left = (x - 17) + 'px'; d.style.top = (y - 17) + 'px'; d.style.display = x < 0 ? 'none' : 'block'; }, [x, y]);
  const snap = async (k) => { for (let i = 0; i < k; i++) { if (what === 'replay') await g.page.screenshot({ path: `${D}/f${String(n++).padStart(4, '0')}.png` }); await g.frames(3); } };
  const tapAt = async (x, y) => { await dot(x, y); await snap(1); await g.tap(x, y); await snap(3); await dot(-99, -99); };
  const off = (await P(g, () => J.road())).off, k = h / 402, sx = (SCR(0)[0] - off) * k, sy = SCR(0)[1] * k;
  await snap(10); await tapAt(sx, sy);
  if (what === 'still') { await g.frames(150); await g.page.screenshot({ path: `${OUT}/replay-panel-844.png` }); await g.frames(60); await g.page.screenshot({ path: `${OUT}/replay-caption-844.png` }); }
  await snap(36); for (let i = 0; i < 3; i++) { await tapAt(w * 0.6, h * 0.55); await snap(22); }
  await tapAt(41, 34); await snap(20);
  console.log(JSON.stringify(await P(g, () => ({ mem: J.mems().play, scene: E.sceneName, walk: J.road().walk, last: J.road().last }))), n);
  await g.close();
}
