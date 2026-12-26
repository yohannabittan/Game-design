// Verifier, v0.45: version-14 saves as the live build (ronin-v73) wrote them (each played through its own pages and copied here), opened by version
// 15: nothing lost but the crest, no reading or ending playing by itself, the road and the title's count right, and unchanged by opening again.
import { P, open, win, rd, rows, begun, waits, turnAll, ready, stored, sceneName, FR } from './_panel-kit.mjs';
const U = { marks: { untouched: true } }, N = (seals) => ({ best: 0, seals, ...U });
const ONE = { __opens: 1, last: 1, lessonDone: true, linesSeen: [1], nights: { 1: N({ earth: 'earth' }) }, untouchedSeen: true, dawnSeen: true, memGlow: ['twenty'] };
const THREE = { ...ONE, last: 3, linesSeen: [1, 2, 3], nights: { 1: N({ earth: 'earth' }), 2: N({ earth: 'earth' }), 3: N({ fire: 'sword' }) }, memGlow: [], roadSeen: [2, 3] };
const NIGHTS = { 1: N({ earth: 'earth', void: 'void' }), 2: N({ earth: 'earth', void: 'void', fire: 'fire' }), 3: N({ fire: 'fire', earth: 'earth', void: 'void' }), 4: N({ earth: 'earth', void: 'light', fire: 'fire' }), 5: N({ earth: 'earth', void: 'void', fire: 'fire' }), 6: N({ earth: 'earth', void: 'void', fire: 'blood' }), 7: N({ earth: 'earth', void: 'void', fire: 'blood' }) };
const ALL = { ...ONE, __opens: 2, last: 4, linesSeen: [1, 2, 3, 4, 5, 6, 7], nights: NIGHTS, memGlow: [], roadSeen: [2, 3, 4, 5, 6, 7], crestSeen: true, dawn4Seen: true, duels: { 4: { spared: true, fell: false, tries: 2, best: 41.1 } }, friends: FR };
const three = { earth: 'seen', mercy: 'seen', blood: 'seen' };
const mems = async (g) => { const M = await P(g, () => J.mems()); return [M.list.filter((m) => m.got).map((m) => m.key), M.tells]; };
const count = (g) => P(g, () => M.shown);
const road = async (g) => { await g.tap(g.w / 2, g.h / 2); await g.frames(30); };

export default async function (t) {
  for (const [name, data, n, got, readings] of [
    ['night 1 alone won', ONE, 1, ['twenty'], { student: {}, forest: {}, pass: {}, down: {}, gate: {}, theatre: {} }],
    ['three nights, one of each road', THREE, 3, ['twenty', 'forest', 'pass'], { student: {}, forest: { earth: 'seen' }, pass: { blood: 'seen', earth: 'kept' }, down: {}, gate: {}, theatre: {} }],
    ['everything, spared', ALL, 8, ['twenty', 'forest', 'pass', 'down', 'student', 'gate', 'hall', 'theatre'], { student: { mercy: 'seen' }, forest: three, pass: three, down: three, gate: three, theatre: three }],
    ['cut down', { ...ALL, duels: { 4: { spared: false, fell: true, tries: 1, best: 30 } } }, 8, ['twenty', 'forest', 'pass', 'down', 'student', 'gate', 'hall', 'theatre'], { student: { blood: 'seen' }, forest: three, pass: three, down: three, gate: { earth: 'seen', blood: 'seen' }, theatre: three }],
    ['the duel lost only, the gate on mercy alone', { ...ALL, nights: { ...NIGHTS, 5: N({ void: 'wind' }) }, duels: { 4: { spared: false, fell: false, tries: 4, best: 0 } } }, 7, ['twenty', 'forest', 'pass', 'down', 'gate', 'hall', 'theatre'], { student: {}, forest: three, pass: three, down: three, gate: { earth: 'seen' }, theatre: three }],
  ]) {
    const g = await open(t, { data, v: 14 }); t.eq(`${name}: the title counts ${n}`, await count(g), n); await road(g); t.eq(`${name}: his memories on the road`, (await mems(g))[0], got);
    const s = await stored(g); t.eq(`${name}: version 15 and its readings`, [s.__v, s.data.readings], [15, readings]); t.eq(`${name}: the crest and night 4's dawn are out of it`, ['crestSeen' in s.data, 'dawn4Seen' in s.data], [false, false]);
    for (const k of ['nights', 'lessonDone', 'linesSeen', 'roadSeen', 'dawnSeen', 'untouchedSeen', 'duels']) t.eq(`${name}: ${k} kept`, s.data[k], data[k] );
    t.eq(`${name}: no errors`, g.errors(), []); await g.close();
    const strip = (d) => { const { __opens, __ledger, ...r } = d; return r; }; let last = strip(s.data);
    for (const again of [1, 2]) { const q = await open(t, { data: s.data }); const z = await stored(q); t.eq(`${name}: opened again (${again}), unchanged`, [z.__v, strip(z.data)], [15, last]); t.eq(`${name}: and its count`, await count(q), n); last = strip(z.data); await q.close(); }
  }
  // nothing plays by itself on the save with everything; the palace's endings do, once each; the gate on mercy after a confession heard later
  { const g = await open(t, { data: ALL, v: 14 }); for (const n of [2, 3, 4, 5, 7]) for (const b of [0, 32, -32]) { await win(g, n, b); await g.frames(5); t.eq(`everything: night ${n} at ${b} plays nothing`, await rd(g), null); }
    for (const [b, r, k, c] of [[-32, 'blood', 4, '2 ENDINGS LEFT TO DISCOVER.'], [0, 'earth', 4, '1 ENDING LEFT TO DISCOVER.'], [32, 'mercy', 5, 'ALL THREE ENDINGS FOUND.']]) { await win(g, 6, b); t.ok(`the palace at ${b}: its ending begins`, await begun(g)); const R = await rd(g); t.eq(`the palace at ${b}: ${r}, ${k} panels, the count under the last`, [R.road, R.Q.length, R.counts.slice(0, -1).filter(Boolean), R.counts.at(-1)], [r, k, [], c]);
      await turnAll(g, k); t.ok(`the palace at ${b}: the buttons wake`, await ready(g)); await g.tapRect(await P(g, () => geo.dawnRects(E).journey)); await g.frames(5); t.eq(`the palace at ${b}: JOURNEY goes to the road`, await sceneName(g), 'journey'); await win(g, 6, b); await g.frames(5); t.eq(`the palace at ${b} again: no ending`, await rd(g), null); }
    await P(g, () => { E.setScene('menu'); return 1; }); await g.frames(5); t.eq('all three found: the title counts eleven', await count(g), 11); await g.close(); }
  // the forest won on the storm's other roads by a player who had only EARTH: that road's panels
  { const g = await open(t, { data: THREE, v: 14 }); await win(g, 2, 32); await begun(g); await waits(g); t.eq('won on mercy for the first time after the move: mercy\'s three', rows(await rd(g)).map((q) => q[0]), ['forest-mercy-1', 'forest-mercy-2', 'forest-mercy-3']); await turnAll(g, 3); await ready(g); await g.close(); }
  // the friends' release channel: its own key, moved the same way, the page itself served as a release
  { const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390 }); await g.page.route(/ronin\/(index\.html)?(\?.*)?$/, async (r) => { const q = await r.fetch(), b = await q.text(); await r.fulfill({ response: q, body: b.replace(/<meta name="channel"[^>]*>/, '').replace('<head>', '<head><meta name="channel" content="release"><meta name="release-version" content="v0.45">') }); });
    await g.ev((d) => { localStorage.setItem('game:ronin.release', JSON.stringify({ __v: 14, data: d })); }, ALL); await g.page.reload(); await g.page.waitForFunction(() => window.__engine && window.__engine.save, null, { timeout: 20000 }); await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 900); await g.frames(5);
    t.eq('the release channel: its channel and key', await P(g, () => [E.channel, E.save.key]), ['release', 'game:ronin.release']); t.eq('the release channel: the count', await count(g), 8); const s = await stored(g); t.eq('the release channel: version 15, the confession held, no ending', [s.__v, s.data.readings.student, s.data.readings.palace], [15, { mercy: 'seen' }, undefined]); await road(g); t.eq('the release channel: the road, no errors', [await sceneName(g), g.errors()], ['journey', []]);
    await win(g, 6, 32); t.ok('the release channel: an ending plays', await begun(g)); await turnAll(g, 5); t.ok('the release channel: and its buttons wake', await ready(g)); await g.close(); }
}
