// Stills of v0.45's story, for docs/games/ronin/frames-v45: node tools/checks/ronin/_film-story45.mjs <out dir> [part...]
// parts: dawns, longest, first, student, ends, memory. Set up directly: the save, the night, its number, the clock run down.
import { boot } from '../exact.mjs';
import { mkdirSync } from 'node:fs';
import { P, OPEN, SIZES, sized, winOn, turnAll, toRun, duelWin, sceneWaits, onRoad } from './_story45-kit.mjs';
import * as blows from './duel.mjs';
const { ALL } = blows;

const [out, ...only] = process.argv.slice(2), want = (k) => !only.length || only.includes(k); mkdirSync(out, { recursive: true });
const t = { boot };
const shot = (g, n) => g.page.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 82 });
const settled = (g) => g.frames(290);
for (const [tag, w, h, safe] of SIZES) {
  const run = async (data, id, bal, fn) => { const g = await sized(t, w, h, safe, data); await winOn(g, id, bal); await toRun(g); await fn(g); if (g.errors().length) console.log(tag, id, g.errors()); await g.close(); };
  if (want('dawns')) for (const [road, bal] of [['earth', 0], ['mercy', 32], ['venge', -32]]) await run(OPEN, 2, bal, async (g) => { await settled(g); await shot(g, `dawn-forest-${road}-${tag}`); });
  if (want('longest')) {
    await run(OPEN, 3, 32, async (g) => { await turnAll(g, 1); await settled(g); await shot(g, `longest-pass-mercy-2-${tag}`); });
    await run(OPEN, 7, 0, async (g) => { await settled(g); await shot(g, `longest-theatre-earth-${tag}`); });
  }
  if (want('ends')) for (const [road, bal, had] of [['mercy', 32, {}], ['venge', -32, { mercy: 'seen' }], ['earth', 0, { mercy: 'seen', blood: 'seen' }]]) await run({ ...OPEN, readings: { palace: had } }, 6, bal, async (g) => {
    const n = await P(g, () => geo.story().rd.Q.length); await turnAll(g, n - 1); await settled(g); await shot(g, `end-${road}-${tag}`); });
}
for (const [tag, w, h, safe] of SIZES) {
  if (want('first')) {
    const g = await sized(t, w, h, safe, { ...OPEN, dawnSeen: false }); await winOn(g, 1, 0); await sceneWaits(g); await settled(g); await shot(g, `first-night-${tag}`);
    for (let i = 0; i < 3; i++) { await g.tap(w / 2, h / 2); await sceneWaits(g); } await settled(g); await shot(g, `first-past-${tag}`);
    for (let i = 0; i < 60; i++) { const s = await P(g, () => { const s = geo.scene(); return s.wait ? s.t > s.cues.pull[1] : false; }); if (s) break; if (await sceneWaits(g)) { if (!(await P(g, () => geo.scene().t > geo.scene().cues.pull[1]))) await g.tap(w / 2, h / 2); } await g.frames(5); }
    for (let i = 0; i < 3; i++) { await sceneWaits(g); await g.frames(100); await shot(g, `first-sword-${i + 1}-${tag}`); await g.tap(w / 2, h / 2); await g.frames(5); }
    console.log('first', tag, g.errors()); await g.close();
  }
  if (want('student')) for (const how of ['spared', 'fell']) {
    const g = await sized(t, w, h, safe, { ...OPEN, nights: { 3: { best: 9, seals: { earth: 'earth' } } } }); console.log(await duelWin(g, how, ALL, blows)); await toRun(g); await settled(g); await shot(g, `student-${how}-1-${tag}`);
    if (how === 'spared') { await turnAll(g, 5); await settled(g); await shot(g, `student-spared-6-${tag}`); }
    if (tag === '874') { await turnAll(g, how === 'spared' ? 2 : 1); await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400); await g.frames(50); await shot(g, `student-${how}-card-${tag}`); }
    console.log('student', tag, g.errors()); await g.close();
  }
  if (want('memory')) {
    const all = { earth: 'seen', mercy: 'seen', blood: 'seen' }, g = await sized(t, w, h, safe, { ...OPEN, last: 4, nights: { 4: { best: 9, seals: { fire: 'blood', earth: 'earth', void: 'light' } }, 6: { best: 9, seals: { fire: 'sword' } } }, readings: { down: all, palace: all, student: { mercy: 'seen', blood: 'seen' } } });
    await g.tap(w / 2, h / 2); await g.frames(60); await shot(g, `road-down-${tag}`);
    let [x, y] = await onRoad(g, [1009, 267]); await g.tap(x, y); await g.frames(200); await shot(g, `memory-down-arrival-${tag}`);
    await g.tap(w / 2, h / 2); await g.frames(290); await shot(g, `memory-down-earth-${tag}`); await g.tap(w / 2, h / 2); await g.frames(290); await shot(g, `memory-down-mercy-${tag}`);
    await g.tap(safe ? 98 : 36, 28); await g.frames(5); await onRoad(g, [1880, 200]); await g.frames(30); await shot(g, `road-palace-${tag}`); console.log('memory', tag, g.errors()); await g.close();
  }
}
