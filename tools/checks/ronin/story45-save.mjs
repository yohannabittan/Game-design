// v0.45 (prd-v0.45.md, acceptance 9, 10): the save's version 15 from real older shapes, and the memories on the road with the readings earned.
import { P, OPEN, sized, winOn, endOn, rd, toRun, turnAll, waits, ready, onRoad, mems } from './_story45-kit.mjs';
import { DAWNS, CONFESSION, FALLEN, ENDS, ARRIVE, FIRST } from './_story45-words.mjs';
const SIDES = { best: 900, seals: { fire: 'blood', earth: 'earth', void: 'light' } }, NIGHTS = [1, 2, 3, 4, 5, 6, 7];
const FR = { stars: 0, enjoy: [], spoil: [], again: '', offers: 2, refused: 0, answered: false, seen: true };
const V14 = (o = {}) => ({ impact: true, nights: {}, lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4, 5, 6, 7], linesSeen: NIGHTS, crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, wear: { sword: 'e1' }, duels: {}, duelSeen: [], friends: FR, ...o });
const FULL = V14({ last: 4, nights: Object.fromEntries(NIGHTS.map((n) => [n, n === 1 ? { best: 900, seals: { earth: 'earth', void: 'light' } } : SIDES])), duels: { 4: { spared: true, fell: false, tries: 3, best: 41.2 } }, memGlow: ['crest', 'note:crest', 'students', 'theatre'] });
const stored = (g) => g.ev(() => { window.__engine.save.flush(); return JSON.parse(localStorage.getItem('game:ronin')); });
const count = (g) => g.ev(() => window.__engine.game.scenes.menu.shown);
const got = async (g) => (await mems(g)).list.filter((m) => m.got).map((m) => m.key);
const rows = (R) => R && R.Q.map((f, i) => [f, R.caps[i]]);
const play = async (g) => (await mems(g)).play;

export default async function (t) {
  // 10: a full version 14
  { const g = await sized(t, 844, 390, null, FULL, 14); t.eq('full v14: the title counts eight: the seven kept and his confession', await count(g), 8); await g.tap(422, 195); await g.frames(30);
    t.eq('its memories: all but THE CREST', await got(g), ['twenty', 'forest', 'pass', 'down', 'student', 'gate', 'hall', 'theatre']); await g.ev(() => window.__engine.save.set('last', 4)); const s = await stored(g);
    t.eq('stored as version 15', s.__v, 15); t.eq('the crest\'s and night 4\'s flags are gone', ['crestSeen' in s.data, 'dawn4Seen' in s.data], [false, false]);
    t.eq('its nights, duel, lines and answers untouched', [s.data.nights, s.data.duels, s.data.linesSeen, s.data.friends, s.data.wear], [FULL.nights, FULL.duels, FULL.linesSeen, FR, { sword: 'e1' }]);
    const all = { mercy: 'seen', blood: 'seen', earth: 'seen' }; t.eq('every stop\'s three readings, the confession, no ending', s.data.readings, { student: { mercy: 'seen' }, forest: all, pass: all, down: all, gate: all, theatre: all }); t.eq('no glow owed for what is gone', s.data.memGlow.filter((k) => /crest|students/.test(k)), []);
    for (const n of [2, 3, 4, 5, 7]) for (const bal of [0, 32, -32]) { await winOn(g, n, bal); await g.frames(3); t.eq(`night ${n} won at ${bal}: no reading plays by itself`, await rd(g), null); }
    await winOn(g, 6, 32); await g.frames(3); t.eq('the palace won on mercy: its ending does', (await rd(g)).key, 'palace'); t.eq('no console errors', g.errors(), []); await g.close(); }
  // 10: seals on one side, no confession, the student cut down
  { const g = await sized(t, 844, 390, null, V14({ nights: { 2: { best: 9, seals: { void: 'wind' } }, 3: { best: 9, seals: { fire: 'sword' } }, 4: { best: 50, seals: {} }, 5: { best: 9, seals: { void: 'light' } }, 6: SIDES }, duels: { 4: { spared: false, fell: true, tries: 1, best: 30 } } }), 14); const s = await stored(g);
    await g.ev(() => window.__engine.save.set('last', 2)); const r = (await stored(g)).data.readings;
    t.eq('each seal opens its road, a won night the earth reading; night 4, never won, none; the gate\'s mercy waits for the confession', r, { student: { blood: 'seen' }, forest: { mercy: 'seen', earth: 'kept' }, pass: { blood: 'seen', earth: 'kept' }, down: {}, gate: { earth: 'seen' }, theatre: {} });
    await winOn(g, 2, 32); await g.frames(3); t.eq('the forest on mercy: does not play', await rd(g), null); await winOn(g, 2, 0); await toRun(g); t.eq('the forest at EARTH, never won so before: plays', rows(await rd(g)), DAWNS.forest.earth);
    await winOn(g, 5, 32); await g.frames(3); t.eq('the gate on mercy, no confession: does not play', await rd(g), null); t.eq('no console errors', g.errors(), []); await g.close(); }
  // 10: night 4's dawn seen, the duel never won: that memory goes with its flag; a bare version 14; a fresh save; older shapes; broken values
  for (const [name, data, v, want] of [['v14, night 4\'s dawn seen, no duel', V14(), 14, 7], ['bare v14', { lessonDone: true }, 14, 0], ['v13', V14({ friends: undefined, nights: { 2: SIDES } }), 13, 7], ['v8', { nights: { 2: SIDES }, lessonDone: true, dawnSeen: true, roadSeen: [2] }, 8, 2], ['v14 with broken values', V14({ duels: null, nights: { 2: null, 3: { seals: 5 } }, memGlow: 'x' }), 14, 7]]) {
    const g = await sized(t, 844, 390, null, data, v); t.eq(`${name}: the count`, await count(g), want); await g.tap(422, 195); await g.frames(20); t.eq(`${name}: opens the road, no errors`, [await P(g, () => E.sceneName), g.errors()], ['journey', []]); await g.close(); }
  { const g = await t.boot({ slug: 'ronin', w: 844, h: 390 }); await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600); await g.frames(5); t.eq('fresh: no count', await count(g), 0); await g.tap(422, 195); await g.frames(30); const [x, y] = await onRoad(g, [172, 223]); await g.tap(x, y); await g.until(() => window.__engine.sceneName === 'play', 600);
    t.eq('fresh: his hermitage begins with the lesson', await P(g, () => !!S.lesson), true); await g.close(); }

  // 9: the scrolls. The road down with everything, at the smallest phone: the arrival, then the readings, and the seals choose
  const all = { earth: 'seen', mercy: 'seen', blood: 'seen' };
  { const g = await sized(t, 667, 375, null, { ...OPEN, last: 4, nights: { 4: SIDES }, readings: { down: all, student: { mercy: 'seen', blood: 'seen' }, palace: all } }); t.eq('everything: the count', await count(g), 11); await g.tap(333, 187); await g.frames(60);
    const open = async (p) => { const [x, y] = await onRoad(g, p); await g.tap(x, y); await g.frames(3); }, back = async () => { await g.tap(36, 28); await g.frames(3); };
    await open([1009, 267]); let M = await play(g); const D = DAWNS.down;
    t.eq('the road down: the arrival and its line, then every reading', M.L.map((f, i) => [f, M.caps[i]]), [[ARRIVE.down[0], ARRIVE.down[1]], ...D.earth, ...D.mercy, ...D.blood]); t.eq('its three seals', M.tells, ['plain', 'blood', 'mercy']);
    const lit = []; for (let i = 0; i < 10; i++) { await g.frames(20); M = await play(g); lit.push(M.tell); if (i < 9) { await g.tap(333, 120); await g.frames(2); } } t.eq('taps turn it; the lit seal follows the road', lit, ['plain', 'plain', 'plain', 'plain', 'mercy', 'mercy', 'mercy', 'blood', 'blood', 'blood']);
    await g.frames(120); M = await play(g); const v = { s: 667 / 874, oy: (375 - 402 * 667 / 874) / 2 }; t.ok('its words end above the seals', M.boxes[9].lines.length > 0 && M.boxes[9].lines.every((q) => v.oy + q[3] * v.s <= M.seals[0].y + 1), JSON.stringify(M.boxes[9]));
    await g.tapRect(M.seals[2]); await g.frames(3); M = await play(g); t.eq('the mercy seal: the arrival in that voice, then mercy alone', [M.tell, M.i, M.L.map((f, i) => [f, M.caps[i]])], ['mercy', 0, [[ARRIVE.down[0], ARRIVE.down[2]], ...D.mercy]]);
    await g.tapRect(M.seals[0]); await g.frames(3); M = await play(g); t.eq('the earth seal: the plain arrival and the earth panels', [M.tell, M.L], ['plain', [ARRIVE.down[0], ...D.earth.map((q) => q[0])]]); await back(); t.eq('BACK leaves it', await play(g), null);
    await open([1057, 267]); M = await play(g); t.eq('the first student: the confession, then the fall', M.L.map((f, i) => [f === 'words' ? null : f, M.caps[i]]), [...CONFESSION, ...FALLEN]); t.eq('two seals', M.tells, ['mercy', 'blood']); await g.tapRect(M.seals[1]); await g.frames(3); t.eq('the red one: the fall alone', (await play(g)).L, ['duel-fallen']); await back();
    for (const [i, road] of [[0, 'mercy'], [1, 'blood'], [2, 'earth']]) { await open([1736 + 48 * i, 242]); M = await play(g); t.eq(`the ${road} ending's scroll`, M && M.L.map((f, j) => [f, M.caps[j]]), ENDS[road]); await back(); }
    t.eq('no console errors', g.errors(), []); await g.close(); }
  // 9: only what was earned: mercy won at the pass, the arrival alone at the forest; one scroll glows
  { const g = await sized(t, 874, 402, null, { ...OPEN, last: 3 }); await winOn(g, 3, 32); await toRun(g); await turnAll(g, 3); await ready(g); await g.tapRect(await P(g, () => P.menuRect(E))); await g.frames(4);
    t.ok('back on the road the pass\'s scroll glows once', (await mems(g)).list.find((m) => m.key === 'pass').glow != null); await g.frames(20); const S1 = async (p) => { const [x, y] = await onRoad(g, p); await g.tap(x, y); await g.frames(3); const M = await play(g); await g.tap(36, 28); await g.frames(3); return [M.L, M.tells]; };
    t.eq('the pass: its arrival, then mercy', await S1([622, 222]), [['past-road-1', 'pass-mercy-1', 'pass-mercy-2', 'pass-mercy-3'], ['plain', 'mercy']]); t.eq('the forest: its arrival alone', await S1([452, 281]), [['past-road-2'], ['plain']]);
    const [x, y] = await onRoad(g, [246, 241]); await g.tap(x, y); await g.frames(3); const M = await play(g); t.eq('Twenty years ago begins with the first night\'s lines', M.caps.slice(0, 3), FIRST); await g.close(); }
  // v0.47 (prd-v0.47.md, acceptance 2, 5, 6): a version-15 save from ronin-v75 with the forest's and the road down's earth readings held keeps
  // both, plays neither again, and each scroll shows three panels; no picture of the old road down is asked for
  { const held = { forest: { earth: 'seen' }, down: { earth: 'seen' } }, g = await sized(t, 844, 390, null, { ...OPEN, last: 3, nights: { 2: { best: 9, seals: { earth: 'earth' } }, 4: { best: 9, seals: { earth: 'earth' } } }, readings: held }), asked = [];
    g.page.on('request', (r) => asked.push(r.url().split('/').pop()));
    for (const n of [2, 4]) { await winOn(g, n, 0); await g.frames(5); t.eq(`v0.47: night ${n}, its earth reading held: none plays by itself`, await rd(g), null); }
    t.eq('both still held', await P(g, () => E.save.get('readings')), held); await ready(g); await g.tapRect(await P(g, () => P.menuRect(E))); await g.frames(30);
    for (const [key, at] of [['forest', [452, 281]], ['down', [1009, 267]]]) { const [x, y] = await onRoad(g, at); await g.tap(x, y); await g.frames(3); const M = await play(g);
      t.eq(`v0.47: ${key}'s scroll: the arrival, then three earth panels, each its picture and words`, M.L.slice(1).map((f, i) => [f, M.caps[i + 1]]), DAWNS[key].earth); await g.tap(36, 28); await g.frames(3); }
    t.eq('the village is asked for, the old pictures never', [asked.some((f) => f.startsWith('village-')), asked.filter((f) => /^(down-|past-crest)/.test(f))], [true, []]); t.eq('no console errors', g.errors(), []); await g.close(); }
}
