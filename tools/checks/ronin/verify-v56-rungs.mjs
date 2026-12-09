// Verifier, v56 (prd-v0.29): what each rung asks. For every rung of every ladder, the smallest save that should open it does, and the same save
// one seal short does not; a deeper seal counts as the shallower ones of its side; earth counts seals of any kind over all nights, night 1's
// included; the secrets (UNTOUCHED, BLOODLESS) and a best count for nothing; the lit seals beside a closed sword are what is held. The smith is
// opened by a real tap on SMITH; each save is then set directly (and said here) and each ladder shown by a real tap on its mark.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, M = E.game.scenes.smith, geo = P.geo, sm = M.geo, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const BASE = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 1 };
// k nights (from night 1, or from night 2 for red: night 1 has no red side) each holding a seal of that kind in its own place
const place = (kind) => (['sword', 'blood', 'fire'].includes(kind) ? 'fire' : kind === 'earth' ? 'earth' : 'void');
const nightsWith = (kind, k, from = 1) => Object.fromEntries(Array.from({ length: k }, (_, i) => [from + i, { seals: { [place(kind)]: kind } }]));
// n seals of any kind over all nights: earth first, then mercy, then blood, night by night (night 1's red place left empty)
function anyN(n) { const o = {}; const order = [[1, 'earth', 'earth'], [1, 'void', 'wind'], [2, 'earth', 'earth'], [2, 'void', 'light'], [2, 'fire', 'sword'], [3, 'earth', 'earth'], [3, 'void', 'void'], [3, 'fire', 'blood'], [4, 'earth', 'earth'], [4, 'void', 'wind'], [4, 'fire', 'fire']];
  for (const [id, p, k] of order.slice(0, n)) { o[id] = o[id] || { seals: {} }; o[id].seals[p] = k; } return o; }
const LAD = { earth: [['e1', 0], ['e5', 1], ['e2', 2], ['e6', 3], ['e7', 5], ['e4', 7], ['e8', 9]],
  white: [['w0', 'wind', 1], ['w1', 'wind', 2], ['w2', 'light', 1], ['w3', 'light', 2], ['w4', 'void', 1], ['w5', 'void', 2], ['w6', 'void', 4]],
  red: [['r1', 'sword', 1], ['r2', 'blood', 2], ['r3', 'fire', 1], ['r4', 'fire', 3]] };

export default async function (t) {
  const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 12, data: { ...BASE, nights: {}, wear: { sword: 'e1' } } } });
  await P(g, () => { E.setScene('journey'); return 1; }); await g.frames(20);
  await g.tapRect(await P(g, () => { const l = geo.jLesson(E); return { x: l.x, y: l.y + l.h + 8, w: l.w, h: l.h }; })); await g.frames(3);
  await g.until(() => window.__engine.game.scenes.smith.geo.rows().every((r) => r.art), 600);
  const look = async (key, nights) => {
    await P(g, () => { E.save.set('nights', arg); return 1; }, nights);
    const m = (await P(g, () => sm.marks())).find((q) => q.key === key); await g.tapRect(m); await g.frames(2);
    return P(g, () => ({ rows: sm.rows(), drawn: sm.drawn() }));
  };
  for (const [key, rungs] of Object.entries(LAD)) for (const r of rungs) {
    const [id] = r, n = key === 'earth' ? r[1] : r[2];
    if (n === 0) continue;
    const just = key === 'earth' ? anyN(n) : nightsWith(r[1], n, key === 'red' ? 2 : 1), short = key === 'earth' ? anyN(n - 1) : nightsWith(r[1], n - 1, key === 'red' ? 2 : 1);
    const a = (await look(key, just)).rows.find((q) => q.id === id), b = await look(key, short), bo = b.rows.find((q) => q.id === id);
    t.ok(`${key} ${id}: just what it asks opens it`, a.open, JSON.stringify({ just, a }));
    t.ok(`${key} ${id}: one seal short it stays closed, shows its needs, ${n - 1} of ${n} lit`, !bo.open && bo.held === n - 1 && b.drawn.needs.includes(id), JSON.stringify({ short, bo }));
  }
  // deeper seals count as shallower: VOID on four nights opens all of white; FIRE on three opens all of red
  t.ok('VOID on four nights: every white sword open (VOID counts as LIGHT and WIND)', (await look('white', nightsWith('void', 4))).rows.every((r) => r.open), '');
  t.ok('FIRE on three nights: every red sword open (FIRE counts as BLOOD and SWORD)', (await look('red', nightsWith('fire', 3, 2))).rows.every((r) => r.open), '');
  // a shallower seal never counts as a deeper one: WIND on four nights opens only the first two white
  t.eq('WIND on four nights: only the practice sword and the white scabbard', (await look('white', nightsWith('wind', 4))).rows.map((r) => r.open), [true, true, false, false, false, false, false]);
  t.eq('SWORD on three nights: only the red scabbard', (await look('red', nightsWith('sword', 3, 2))).rows.map((r) => r.open), [true, false, false, false]);
  // one side never opens the other
  t.eq('VOID on four nights opens no red sword', (await look('red', nightsWith('void', 4))).rows.map((r) => r.open), [false, false, false, false]);
  t.eq('FIRE on three nights opens no white sword', (await look('white', nightsWith('fire', 3, 2))).rows.map((r) => r.open), [false, false, false, false, false, false, false]);
  // night 1's seals count for earth and white
  t.ok('night 1\'s EARTH and VOID alone: the wooden sword, the wanderer\'s, and the crystal branch open', await (async () => { const e = await look('earth', { 1: { seals: { earth: 'earth', void: 'void' } } }); const w = await look('white', { 1: { seals: { earth: 'earth', void: 'void' } } }); return e.rows[1].open && e.rows[2].open && !e.rows[3].open && w.rows[4].open && !w.rows[5].open; })(), '');
  // the secrets and a best count for nothing
  const sec = Object.fromEntries([1, 2, 3, 4].map((i) => [i, { best: 9999, seals: {}, marks: { untouched: true, bloodless: true } }]));
  for (const key of ['earth', 'white', 'red']) t.eq(`${key}: both secrets and a best on every night, no seal: nothing past his katana opens`, (await look(key, sec)).rows.map((r) => r.open).filter(Boolean).length, key === 'earth' ? 1 : 0);
  // unknown seal names count for nothing; a seal in the wrong place still counts by its name
  t.eq('unknown seal names (old ways) count for nothing', (await look('earth', { 2: { seals: { ronin: true, fire: 'samurai', void: 'saint' } } })).rows.map((r) => r.open), [true, false, false, false, false, false, false]);
  // the lit seals beside a closed sword are the nights held: VOID on three nights shows the blade of light three of four
  const L = await look('white', nightsWith('void', 3));
  t.ok('VOID on three nights: the blade of light closed, three of its four seals lit, moonstone open', !L.rows[6].open && L.rows[6].held === 3 && L.rows[5].open, JSON.stringify(L.rows[6]));
  t.eq('no console errors', g.errors(), []);
  await g.close();
}
