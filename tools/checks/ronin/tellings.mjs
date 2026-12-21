// v0.21, a memory told three ways (prd-v0.21.md, acceptance 2 to 5), with real taps through the input path. No blood or light seal: every
// memory replays as today (plain words, no small seals, no dots). Blood held on night 2: Twenty years ago and the forest offer earth and
// blood; a tap on blood starts it again in the blood words; back leaves. Light on night 4: stop 4's three offer mercy. The small seals are
// clear of the back button and the caption at 667x375 and never start a night or slide the road. The dawn where blood is first earned on
// night 2: ANOTHER TELLING OPENS for each earned memory there, once; not again after a reload; a memory earned later opens with no notice.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const AT = [[172, 321], [378, 361], [548, 302], [935, 347]];
const scr = (i, j) => [AT[i][0] + 74 + 48 * j, AT[i][1] - 80];
const moon = (i) => [AT[i][0], AT[i][1] - 98];
const sc = (g) => g.ev(() => window.__engine.sceneName);
const R = (g) => P(g, () => J.road());
const M = (g) => P(g, () => J.mems());
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
async function open(t, { w = 844, h = 390, save, raw } = {}) { const g = await t.boot({ slug: 'ronin', w, h, save: raw ? undefined : save, raw }); await ready(g); await g.frames(10); return g; }
const title = async (g) => { await g.tap(g.w / 2, g.h / 2); await g.frames(30); };
async function at(g, p) {
  for (let k = 0; k < 6; k++) {
    const x = (p[0] - (await R(g)).off) * g.h / 402;
    if (x > 70 && x < g.w - 70) break;
    const dx = x < 70 ? g.w * 0.45 : -g.w * 0.45; await g.stroke(g.w / 2, g.h * 0.15, [[0, 0, 0], [20, dx, 0], [32, dx, 0]]); await g.frames(10);
  }
  return [(p[0] - (await R(g)).off) * g.h / 402, p[1] * g.h / 402];
}
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
const ALL = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], crestSeen: true, dawn4Seen: true, last: 2 };
const PLAIN = ['TWENTY YEARS AGO. THE FIRST SWORD OF A GREAT HOUSE.', 'THEN WAR.', 'YOU CARRIED IT TO THEIR GATES.', "A FATHER PROMISED HIS LIFE IN EXCHANGE FOR HIS SON'S.", 'THE BOY WAS WATCHING.', 'HE TOOK IT HIMSELF, BY HIS OWN HAND.', 'HE KEPT HIS WORD.', 'YOU KEPT YOURS. IT COST YOU YOUR NAME.', 'YOU WALKED UNTIL THE ROADS ENDED.', null, null, 'WHERE THE WATER FALLS, YOU STOPPED.', 'AND LAID THE SWORD TO REST.', null];
const BLOOD = ['THEY BOWED. YOU HAD EARNED IT IN BLOOD.', 'WAR ASKED, AND YOU ANSWERED.', 'NONE STOOD BEFORE YOU.', 'AN OLD MAN BEGGED.', 'A WITNESS. A LOOSE END.', 'HE SPARED YOU THE WORK.', 'ONE DEATH, WHERE YOU WERE OWED TWO.', "EVERYTHING, FOR A STRANGER'S CHILD.", 'NO ONE FOLLOWED. NOT YET.', null, null, 'YOU HID.', 'THE SWORD WAITED. IT KNEW.', null];

export default async function (t) {
  // 2: no blood or light anywhere (sword, earth, wind held): as today
  let g = await open(t, { save: { ...ALL, nights: { 1: { best: 9, seals: { fire: 'sword', void: 'wind' } }, 2: { best: 9, seals: { fire: 'sword', earth: 'earth', void: 'wind' } }, 3: { best: 9, seals: { void: 'wind' } }, 4: { best: 9, seals: { fire: 'sword' } } } } });
  await title(g);
  let m = await M(g);
  t.ok('no blood or light: every memory has only its plain telling (no dots)', Object.entries(m.tells).every(([q, k]) => k.join() === 'plain' || ((q === 'gate' || q === 'hall' || q === 'theatre') && !k.length)) /* v0.31: the gate's not earned in this save; v0.36: nor the hall's; v0.42: nor the theatre's */, JSON.stringify(m.tells));
  let [x, y] = await at(g, scr(0, 0)); await g.tap(x, y); await g.frames(5);
  m = await M(g);
  t.ok('no blood or light: Twenty years ago replays in today\'s words, no small seals', m.play && m.play.tell === 'plain' && JSON.stringify(m.play.caps) === JSON.stringify(PLAIN) && !m.play.seals.length, JSON.stringify(m.play));
  await g.tap(g.w / 2, g.h - 26); await g.frames(10);
  t.eq('no blood or light: a tap at the screen\'s foot moves it on, as today', (await M(g)).play?.i, 1);
  await g.tap(41, 34); await g.frames(2);
  [x, y] = await at(g, scr(1, 0)); await g.tap(x, y); await g.frames(2);
  t.ok('no blood or light: the forest in its plain words', JSON.stringify((await M(g)).play?.caps) === '["YOU CAME THIS WAY ONCE."]', JSON.stringify((await M(g)).play));
  t.eq('no blood or light: no console errors', g.errors(), []);
  await g.close();

  // 3 and 5: blood on night 2, light on night 4, at both sizes
  const BL = { ...ALL, nights: { 1: { best: 9, seals: { fire: 'sword' } }, 2: { best: 9, seals: { fire: 'blood' } }, 4: { best: 9, seals: { void: 'light' } } } };
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`;
    g = await open(t, { w, h, save: BL }); await title(g);
    m = await M(g);
    t.ok(`${tag}: blood on night 2 opens the blood telling of Twenty years ago and the forest; light on night 4 the mercy telling of stop 4's three; the pass none`,
      JSON.stringify(m.tells) === '{"twenty":["plain","blood"],"forest":["plain","blood"],"pass":["plain"],"down":["plain","mercy"],"crest":["plain","mercy"],"students":["plain","mercy"],"gate":[],"hall":[],"theatre":[]}', JSON.stringify(m.tells));
    const r0 = await R(g);
    [x, y] = await at(g, scr(0, 0)); await g.tap(x, y); await g.frames(5);
    m = await M(g);
    t.ok(`${tag}: the replay begins in the plain words with two small seals, earth lit`, m.play && m.play.tell === 'plain' && m.play.tells.join() === 'plain,blood' && m.play.seals.length === 2 && JSON.stringify(m.play.caps) === JSON.stringify(PLAIN), JSON.stringify(m.play));
    const S2 = m.play.seals, s = Math.min(w / 874, h / 402), oy = (h - 402 * s) / 2, capFoot = oy + (184 + 136 + 16 + 8) * s;
    t.ok(`${tag}: the small seals are 44 px targets, clear of the back button and under the caption`, S2.every((r) => r.w >= 44 && r.h >= 44 && r.y > capFoot && r.y + r.h <= h && (r.x > 10 + 52 || r.y > 6 + 44)), JSON.stringify({ S2, capFoot }));
    for (let i = 0; i < 2; i++) { await g.tap(w * 0.6, h * 0.45); await g.frames(20); }
    t.eq(`${tag}: taps elsewhere still move it on`, (await M(g)).play?.i, 2);
    await g.tap(...mid(S2[1])); await g.frames(3);
    m = await M(g);
    t.ok(`${tag}: a tap on blood starts it again from its first panel in the blood words`, m.play && m.play.tell === 'blood' && m.play.i === 0 && JSON.stringify(m.play.caps) === JSON.stringify(BLOOD), JSON.stringify(m.play));
    await g.frames(200); await g.tap(...mid(S2[1])); await g.frames(3);
    t.ok(`${tag}: a tap on the seal already lit does nothing (v0.28: the first panel still waits for its reader)`, (await M(g)).play?.tell === 'blood' && (await M(g)).play?.i === 0, JSON.stringify((await M(g)).play));
    // sloppy thumb: a tap at a seal's edge
    await g.tap(S2[0].x + 4, S2[0].y + S2[0].h - 4); await g.frames(3);
    t.ok(`${tag}: a tap at earth's edge starts it again in the plain words`, (await M(g)).play?.tell === 'plain' && (await M(g)).play?.i === 0);
    const r1 = await R(g);
    t.ok(`${tag}: the small seals never start a night, slide the road or leave`, (await sc(g)) === 'journey' && !r1.walk && r1.off === r0.off && !!(await M(g)).play, JSON.stringify(r1));
    await g.tap(41, 34); await g.frames(2);
    t.ok(`${tag}: back leaves the replay at once`, !(await M(g)).play && (await sc(g)) === 'journey');
    [x, y] = await at(g, scr(1, 0)); await g.tap(x, y); await g.frames(2);
    m = await M(g); await g.tap(...mid(m.play.seals[1])); await g.frames(2);
    t.ok(`${tag}: the forest in blood`, JSON.stringify((await M(g)).play?.caps) === '["YOU RAN THIS WAY ONCE."]', JSON.stringify((await M(g)).play));
    await g.tap(41, 34); await g.frames(2);
    [x, y] = await at(g, scr(3, 2)); await g.tap(x, y); await g.frames(2);
    m = await M(g);
    t.ok(`${tag}: his students offer earth and light`, m.play?.tells.join() === 'plain,mercy' && m.play.seals.length === 2, JSON.stringify(m.play));
    await g.tap(...mid(m.play.seals[1])); await g.frames(2);
    t.ok(`${tag}: his students in mercy`, JSON.stringify((await M(g)).play?.caps) === '["THEY WERE YOUNG, AND AFRAID OF WHAT MERCY COSTS.","YOU TOOK ONLY WHAT COULD BE GIVEN BACK.","THE DEBT IS YOURS, NOT THEIRS.","THEY COME AS STUDENTS STILL."]', JSON.stringify((await M(g)).play));
    await g.tap(41, 34); await g.frames(2);
    [x, y] = await at(g, scr(3, 1)); await g.tap(x, y); await g.frames(2); m = await M(g); await g.tap(...mid(m.play.seals[1])); await g.frames(2);
    t.ok(`${tag}: the crest in mercy (past-crest, with its mercy caption)`, JSON.stringify((await M(g)).play?.caps) === '["THEY ARE YOURS. THEY ALWAYS WERE."]', JSON.stringify((await M(g)).play));
    await g.tap(41, 34); await g.frames(2);
    t.eq(`${tag}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 4: the dawn where blood is first earned on night 2, Twenty years ago and the forest earned: a notice for each, once
  g = await open(t, { save: { lessonDone: true, dawnSeen: true, roadSeen: [2], last: 2, nights: { 1: { best: 9, seals: { fire: 'sword' } }, 2: { best: 9, seals: { fire: 'sword' } } } } });
  const dawn = async () => {
    await P(g, () => { P.geo.pickNight(2); E.setScene('play'); return 1; }); await g.frames(1);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.line = null; return 1; }); await g.frames(2);
    await P(g, () => { S.bal = -50; S.fighters = []; S.clock = 0.01; return 1; });
    const seen = [];
    for (let i = 0; i < 80; i++) { await g.frames(15); const s = await P(g, () => ({ n: geo.story().note, seal: S.dawn && S.dawn.seal, ready: S.dawn && S.dawn.t > S.dawn.readyAt + 0.2 })); if (s.n && s.n.tell && s.n.t > 0 && !seen.includes(s.n.key)) seen.push(s.n.key); if (s.ready) return { seen, seal: s.seal }; }
    return { seen, seal: null };
  };
  let d = await dawn();
  t.ok('blood first earned on night 2: ANOTHER TELLING OPENS for Twenty years ago, then the forest, before "again"', d.seal === 'blood' && d.seen.join() === 'twenty,forest', JSON.stringify(d));
  d = await dawn();
  t.ok('blood earned again on night 2: no notice', d.seal === 'blood' && !d.seen.length, JSON.stringify(d));
  const kept = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
  t.eq('the save is not changed in shape by the tellings (version 13, v0.30)', kept.__v, 13);
  await g.close();
  g = await open(t, { raw: kept }); await title(g); await g.frames(30);
  t.ok('after a reload: no notice on the road', !(await M(g)).note, JSON.stringify(await M(g)));
  t.eq('the dawn notices: no console errors', g.errors(), []);
  await g.close();

  // 4: a memory earned after its seal: the pass with blood on night 3 already held: its first showing is plain, the notice is A MEMORY RETURNS, and blood is open
  g = await open(t, { save: { lessonDone: true, dawnSeen: true, roadSeen: [2], last: 2, nights: { 1: { best: 9, seals: {} }, 2: { best: 9, seals: {} }, 3: { best: 9, seals: { fire: 'blood' } } } } });
  await title(g);
  [x, y] = await at(g, moon(2)); await g.tap(x, y);
  t.ok('the pass: its first showing', await g.until(() => !!window.__engine.game.scenes.journey.road().show, 600));
  t.ok('after it: A MEMORY RETURNS (not another telling) for the pass', await g.until(() => { const n = window.__engine.game.scenes.journey.mems().note; return n && n.t > 0.3; }, 300) && (await P(g, () => [J.note.m.key, J.note.head || null])).join() === 'pass,');
  t.ok('the pass opens with its blood telling already there', (await M(g)).tells.pass.join() === 'plain,blood', JSON.stringify((await M(g)).tells));
  t.eq('a memory earned after its seal: no console errors', g.errors(), []);
  await g.close();
}
