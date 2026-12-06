// v0.15, the story across the nights: stills and frames for docs/games/ronin/frames-v15. node tools/checks/ronin/_film-story.mjs <out dir> lines|crest|kill|dawn4|face
import { mkdirSync } from 'node:fs';
import { boot } from '../exact.mjs';

const OUT = process.argv[2] || 'docs/games/ronin/frames-v15/raw';
mkdirSync(OUT, { recursive: true });
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
export async function open(w, h, { dpr = 2, block } = {}) {
  const g = await boot({ slug: 'ronin', w, h, dpr });
  if (block) { await g.page.route(`**/assets/{${block.join(',')}}.webp`, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
  return g;
}
// a night entered the player's way (the story's beats on); waves as they come
export async function night(g, n) {
  await P(g, () => { E.save.set('lessonDone', true); geo.pickNight(arg); E.setScene('play', { story: true }); return 1; }, n);
  await g.frames(2);
}
const shot = (g, name) => g.page.screenshot({ path: `${OUT}/${name}.png` });
const what = process.argv[3] || 'lines';
if (what === 'lines') {
  for (const [w, h] of [[844, 390], [667, 375]]) for (const n of [1, 2, 3, 4]) {
    const g = await open(w, h); await night(g, n); await g.frames(60 * 2.2); await shot(g, `line-${n}-${w}`);
    await g.frames(60 * 3); await shot(g, `line-${n}-${w}-after`); await g.close();
  }
}
// the crest's moment: night 4, the player's way in, a swordsman disarmed by a real stroke through his hand; frames every 1/15 s from 2 s before
// the sword comes to rest to 2 s after the fight resumes (fr-*.png), and named stills
export async function crestScene(g, { kill = false } = {}) {
  await night(g, 4);
  await P(g, () => { S.line = null; S.waves = []; S.pending = []; S.wtimer = 1e9; return 1; });
  const { put } = await import('./_kit.mjs');
  const id = await put(g, { kit: 'slash', dx: 120 });
  await put(g, { kit: 'throw', dx: -230 });
  await g.frames(40);
  const h = await P(g, () => { const e = S.fighters.find((f) => f.id === arg[0]); return arg[1] ? geo.marks(e).chest : geo.handW(e); }, [id, kill]);
  const v = await P(g, () => ({ a: geo.toScreen(arg[0] - 30, arg[1] - 40), b: geo.toScreen(arg[0] + 30, arg[1] + 40) }), h);
  return { id, v };
}
if (what === 'crest') {
  for (const [w, h, tag] of [[844, 390, '844'], [667, 375, '667']]) {
    const g = await open(w, h); const { v } = await crestScene(g);
    let i = 0; const snap = async () => { await g.page.screenshot({ path: `${OUT}/fr-${tag}-${String(i++).padStart(3, '0')}.png` }); };
    for (let k = 0; k < 30; k++) { await snap(); await g.frames(4); } // 2 s before
    await g.stroke(v.a.x, v.a.y, [[0, 0, 0], [4, v.b.x - v.a.x, v.b.y - v.a.y], [7, v.b.x - v.a.x, v.b.y - v.a.y]]);
    let f = 0; while (f < 1200 && !(await P(g, () => S.crestDone))) { await snap(); await g.frames(4); f += 4; }
    for (let k = 0; k < 30; k++) { await snap(); await g.frames(4); }
    console.log(tag, 'frames', i, await P(g, () => ({ lives: S.lives, parts: S.parts.filter((p) => p.k === 'wpn').map((p) => ({ w: p.w, crest: !!p.crest, stuck: p.stuck })) })));
    await g.close();
  }
}
if (what === 'kill') { // only kills: the first fallen sword lies with the crest
  const g = await open(844, 390); const { v } = await crestScene(g, { kill: true });
  await g.stroke(v.a.x, v.a.y, [[0, 0, 0], [4, v.b.x - v.a.x, v.b.y - v.a.y], [7, v.b.x - v.a.x, v.b.y - v.a.y]]);
  for (let k = 0; k < 8; k++) { await g.frames(8); await shot(g, `kill-${k}`); }
  console.log(await P(g, () => ({ crest: !!S.crest, t: S.crest && S.crest.t, parts: S.parts.filter((p) => p.k === 'wpn').map((p) => ({ w: p.w, crest: !!p.crest, stuck: p.stuck, fell: !!p.fell })) })));
  await g.close();
}
if (what === 'dawn4') {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await open(w, h); await night(g, 4);
    await P(g, () => { S.line = null; S.waves = []; S.pending = []; S.fighters = []; S.clock = 0.01; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.p4 && S.dawn.p4.on; }, 600);
    for (const [k, at] of [['a', 0.9], ['b', 2.6], ['c', 5.4], ['d', 8.2], ['e', 11.0], ['mid', 0.6 + 2.8 + 0.4]]) { await P(g, () => { S.dawn.p4.t = arg - 1 / 60; return 1; }, at); await g.frames(1); await shot(g, `dawn4-${k}-${w}`); }
    await g.close();
  }
}
if (what === 'face') { // night 1's dawn: the hat's shadow in three steps, and a panel mid-reveal
  const g = await open(844, 390); await night(g, 1);
  await P(g, () => { S.line = null; S.kneel = null; S.waves = []; S.pending = []; S.fighters = []; S.clock = 0.01; return 1; });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.sc; }, 600);
  const Q = await P(g, () => ({ face: S.dawn.sc.Q.face, F: T.scene.full.face, p0: S.dawn.sc.Q.panels[0].at }));
  const i3 = Q.face + Q.F[0] + Q.F[1] + Q.F[2] + Q.F[3];
  for (const [k, at] of [['rev1', Q.p0 + 0.3], ['rev2', Q.p0 + 0.55], ['full', Q.p0 + 1.2], ['hat0', i3 - 0.05], ['hat1', i3 + 0.15], ['hat2', i3 + 0.3], ['hat3', i3 + 0.5], ['hat4', i3 + 0.66]]) {
    await P(g, () => { S.dawn.sc.t = arg - 1 / 60; return 1; }, at); await g.frames(1); await shot(g, `face-${k}`);
  }
  await g.close();
}
