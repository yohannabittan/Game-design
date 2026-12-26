// Verifier, v0.10 (the balance): literal v3/v4/v5 saves as the base build writes them, mapped as the PRD's section 7 says and stable across
// reloads; one seal a run in three places a night (deeper replaces shallower, never the reverse); deeper levels locked on a fresh save;
// the level at each night's three numbers, one short and exactly on; the parry once a man; lesser cuts' floor; no score on screen.
import { boot, again } from './_kit.mjs';
import { run, RX, across } from './_stroke-kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const stored = (g) => g.ev(() => { const o = JSON.parse(localStorage.getItem('game:ronin')); delete o.data.__opens; delete o.data.probe; return o; });
const nights = (g) => g.ev(() => window.__engine.save.get('nights', {}));
const open = (g) => P(g, () => { E.channel = 'release'; return [1, 2, 3, 4].map((n) => geo.nightOpen(n)); });

// what the base build (v0.9.x, live ronin-v16) writes: seals are `true` per way, per night
const SAVES = {
  v5fresh: { __v: 5, data: {} },
  v5samurai1: { __v: 5, data: { lessonDone: true, bestBT: 2, impact: true, nights: { 1: { best: 5200, seals: { ronin: true, samurai: true } } } } },
  v5saint2: { __v: 5, data: { lessonDone: true, nights: { 1: { best: 100, seals: { ronin: true } }, 2: { best: 9000, seals: { ronin: true, saint: true } } } } },
  v5all3: { __v: 5, data: { lessonDone: true, nights: { 1: { best: 100, seals: { ronin: true, samurai: true, saint: true } }, 3: { best: 70, seals: { ronin: true } } } } },
  v5lesson: { __v: 5, data: { lessonDone: true, impact: false } },
  v4: { __v: 4, data: { nights: { 4: { best: 777, seals: { ronin: true, samurai: true } } }, bestBT: 3 } },
  v3: { __v: 3, data: { best: 777, seals: { ronin: true, saint: true }, impact: true } },
};
const WANT = {
  v5samurai1: { 1: { earth: 'earth', fire: 'sword' } },
  v5saint2: { 1: { earth: 'earth' }, 2: { earth: 'earth', void: 'wind' } },
  v5all3: { 1: { earth: 'earth', void: 'wind' }, 3: { earth: 'earth' } },
  v4: { 4: { earth: 'earth', fire: 'sword' } },
  v3: { 4: { earth: 'earth', void: 'wind' } },
};

export default async function (t) {
  for (const [name, raw] of Object.entries(SAVES)) {
    const g = await t.boot({ lean: true, slug: 'ronin', raw });
    await g.frames(5);
    const n = await nights(g);
    const seals = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v.seals]));
    if (WANT[name]) t.eq(`${name}: seals mapped`, seals, WANT[name]);
    else t.eq(`${name}: no nights invented`, n, {});
    t.eq(`${name}: version stored 15 after a save (v0.12 B; v0.13: 8, the road's paintings seen; v0.15: 9, the story seen; v0.16: 10, the scrolls' glows; v0.19: 11, the marks; v0.29: 12, the smith; v0.30: 13, the duel; v0.44: 14, the friends\' answers; v0.45: 15, the readings)`, await g.ev(() => { window.__engine.save.set('probe', 1); return JSON.parse(localStorage.getItem('game:ronin')).__v; }), 15);
    if (name !== 'v5fresh' && name !== 'v5lesson') t.eq(`${name}: lessonDone`, await g.ev(() => window.__engine.save.get('lessonDone', false)), true);
    if (name === 'v5lesson') t.eq(`${name}: lessonDone kept`, await g.ev(() => window.__engine.save.get('lessonDone', false)), true);
    if (name === 'v5samurai1') { t.eq(`${name}: bestBT kept`, await g.ev(() => window.__engine.save.get('bestBT', 0)), 2); t.eq(`${name}: night 1 best kept`, n[1].best, 5200); }
    if (name === 'v5saint2') t.eq('v5saint2: night 2 best kept', n[2].best, 9000);
    // reload twice more, from what was stored: nothing drifts
    const s1 = await stored(g);
    for (let i = 0; i < 2; i++) { await g.page.reload({ waitUntil: 'load' }); await g.page.waitForFunction(() => !!window.__engine); }
    await g.frames(2);
    const s2 = await stored(g);
    t.eq(`${name}: two reloads, the store does not drift`, s2, s1);
    t.eq(`${name}: two reloads, nights do not drift`, await nights(g), n);
    // release unlocking: v5 rules were: a night opens when the one before has a ronin seal (any clear) or it has a best/seals itself
    if (WANT[name]) {
      const have = Object.keys(n).map(Number), exp = [1, 2, 3, 4].map((k) => k === 1 || have.includes(k - 1) || have.includes(k));
      t.eq(`${name}: release, the nights unlocked`, await open(g), exp);
    }
  }
  for (const [name, r] of [['corrupt text', '{{{nope'], ['nights wrong type', { __v: 5, data: { nights: 'x', lessonDone: 3 } }], ['night wrong type', { __v: 5, data: { nights: { 1: 'x', 2: { seals: 7 }, 3: null, 4: { best: 'a', seals: { ronin: true } } } } }], ['seals array', { __v: 4, data: { nights: { 1: { best: 4, seals: ['ronin'] } } } }], ['v6 garbage seals', { __v: 6, data: { nights: { 1: { best: 4, seals: { fire: 'nonsense', earth: 5, void: null } } } } }]]) {
    let g; try { g = await t.boot({ lean: true, slug: 'ronin', raw: typeof r === 'string' ? undefined : r }); } catch (e) { t.ok(name + ': boots', false, String(e).slice(0, 100)); continue; }
    if (typeof r === 'string') { await g.page.evaluate((r) => localStorage.setItem('game:ronin', r), r); await g.page.reload({ waitUntil: 'load' }); await g.page.waitForFunction(() => !!window.__engine); }
    await g.frames(5);
    await g.ev(() => { window.__engine.setScene('journey'); }); await g.frames(5);
    t.ok(name + ': the journey draws', true);
    const ok = await P(g, () => { E.setScene('play'); return 1; }); await g.frames(3);
    await P(g, () => { geo.pickNight(1); E.setScene('play'); return 1; }); await g.frames(2);
    await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.clock = 0.01; return 1; });
    t.ok(name + ': a night ends and stamps without throwing', await g.until(() => window.__engine.game.scenes.play.state.over, 300), '');
    await g.frames(5);
  }

  // ---- the dawn: the seal a number earns, against each side's three numbers; v0.27: nothing locked (it was locked on a fresh save, opened by seals held)
  const g = await t.boot({ lean: true, slug: 'ronin', raw: { __v: 6, data: { lessonDone: true } } });
  await g.ev(() => { window.__engine.setScene('play'); }); await g.frames(2);
  const LVS = { 1: { fire: null, void: [15, 40, 80] }, 2: { fire: [15, 35, 65], void: [20, 45, 85] }, 3: { fire: [15, 35, 70], void: [20, 50, 90] }, 4: { fire: [20, 45, 80], void: [30, 65, 105] } }; // v0.27: each side its own
  const NAME = { '-3': 'fire', '-2': 'blood', '-1': 'sword', 0: 'earth', 1: 'wind', 2: 'light', 3: 'void' };
  const dawn = async (id, nts, bal, lose = false) => { // one night to its dawn with the number set; what it stamped on this night
    await P(g, () => { E.save.set('nights', arg.nts); geo.pickNight(arg.id); E.setScene('play'); return 1; }, { id, nts });
    await g.frames(1);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; S.inv = 99; S.bal = arg.bal; if (arg.lose) { S.inv = 0; S.lives = 1; const e = geo.spawn({ kit: 'slash', s: 1 }); e.x = T.stage.ronin + 40; e.speed = 0; e.state = 'tell'; e.wt = T.attacks[e.atk].wind; e.st = e.wt - 0.01; } else S.clock = 0.01; return 1; }, { bal, lose });
    const ok = await g.until(() => { const s = window.__engine.game.scenes.play.state; return !!s.over && !!s.dawn; }, 400);
    if (!ok) return { stuck: true };
    return P(g, () => ({ lv: S.dawn.lv, seal: S.dawn.seal, lost: S.dawn.lost, stamped: (E.save.get('nights', {})[arg] || {}).seals || {} }), id);
  };
  const FULL = { seals: { fire: 'fire', earth: 'earth', void: 'void' } }, OPENALL = { 1: FULL, 2: FULL, 3: FULL, 4: FULL };
  const stuck = [], wrong = [];
  for (const id of [1, 2, 3, 4]) {
    for (const sg of [1, -1]) for (const [i, n] of (LVS[id][sg > 0 ? 'void' : 'fire'] || []).entries()) for (const [dn, b] of [['one short', n - 1], ['exactly', n]]) {
      const bal = sg * b, want = sg * (i + 1 - (dn === 'one short' ? 1 : 0));
      const r = await dawn(id, Object.fromEntries(Object.entries(OPENALL).filter(([k]) => +k !== id)), bal);
      if (r.stuck) { stuck.push(`${id}/${bal}`); continue; }
      const mine = r.stamped[want < 0 ? 'fire' : want > 0 ? 'void' : 'earth'];
      if (r.lv !== want || r.seal !== NAME[want] || mine !== NAME[want]) wrong.push(`n${id} bal ${bal}: lv ${r.lv} seal ${r.seal} stamped ${JSON.stringify(r.stamped)} want ${want}`);
    }
  }
  t.eq('no dawn stuck over 4 nights x both sides x edges', stuck, []);
  t.eq('every level edge right, one short and exactly on, all four nights, both sides', wrong, []);
  // v0.27: a fresh save stamps the level the number reached, however deep (it was level 1 only); night 1 has no red side
  const fr = [];
  for (const [id, bal, want] of [[1, 300, { void: 'void' }], [1, -300, { earth: 'earth' }], [1, 46, { void: 'light' }], [4, 300, { void: 'void' }], [4, -300, { fire: 'fire' }], [4, 46, { void: 'wind' }], [4, -46, { fire: 'blood' }]]) { const r = await dawn(id, {}, bal); if (r.stuck || JSON.stringify(r.stamped) !== JSON.stringify(want)) fr.push(`${id}/${bal}: ${JSON.stringify(r)}`); }
  t.eq('a fresh save stamps the level reached, however deep (night 1: no red side)', fr, []);
  // v0.27: seals held change nothing about the level (they opened levels 2 and 3 before)
  const held = (way, k) => { const o = {}; for (let n = 1; n <= k; n++) o[n] = { seals: { [way]: way === 'fire' ? 'sword' : 'wind' } }; return o; };
  const op = [];
  for (const [way, sg] of [['void', 1], ['fire', -1]]) for (const nts of [held(way, 0), held(way, 1), held(way, 3), held(way === 'void' ? 'fire' : 'void', 3)]) { const r = await dawn(4, nts, sg * 200); if (r.lv !== sg * 3) op.push(`${way} ${JSON.stringify(nts)}: lv ${r.lv}`); }
  t.eq('seals held, of either way or none: the level is the number\'s, the deepest at 200', op, []);
  // replace deeper, never shallower; earth in its own place; a lost night stamps nothing
  const rp = [];
  // v0.27: on night 2 (night 1 has no red side now): sword -16, blood -36, wind +21, light +46
  let r = await dawn(2, { 2: { best: 5, seals: { fire: 'blood', earth: 'earth', void: 'light' } } }, -16); if (JSON.stringify(r.stamped) !== '{"fire":"blood","earth":"earth","void":"light"}') rp.push('sword replaced blood: ' + JSON.stringify(r.stamped));
  r = await dawn(2, { 2: { seals: { fire: 'sword' } } }, -36); if (r.stamped.fire !== 'blood') rp.push('blood did not replace sword: ' + JSON.stringify(r.stamped));
  r = await dawn(2, { 2: { seals: { void: 'wind' } } }, 46); if (r.stamped.void !== 'light') rp.push('light did not replace wind: ' + JSON.stringify(r.stamped));
  r = await dawn(2, { 2: { seals: { void: 'wind' } } }, 0); if (r.stamped.void !== 'wind' || r.stamped.earth !== 'earth') rp.push('earth: ' + JSON.stringify(r.stamped));
  r = await dawn(2, { 2: { seals: { fire: 'blood' } } }, -16); if (r.stamped.fire !== 'blood') rp.push('same seal again: ' + JSON.stringify(r.stamped));
  r = await dawn(2, { 2: { seals: { fire: 'sword' } } }, 30, true); if (!r.lost || r.seal || JSON.stringify(r.stamped) !== '{"fire":"sword"}') rp.push('lost night stamped: ' + JSON.stringify(r));
  r = await dawn(2, {}, 30, true); if (!r.lost || JSON.stringify(r.stamped) !== '{}') rp.push('lost night fresh stamped: ' + JSON.stringify(r));
  t.eq('one seal a run: deeper replaces shallower, earth has its own place, a lost night stamps nothing', rp, []);

  // ---- the rules of the number, through the real award path
  await P(g, () => { E.save.set('nights', {}); geo.pickNight(1); E.setScene('play'); return 1; }); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; S.inv = 99; return 1; });
  const mk = (x) => P(g, () => { const e = geo.spawn({ kit: 'slash', s: 1 }); e.x = arg; e.speed = 0; e.gt = 99; return e.id; }, x);
  const a = await mk(560), b = await mk(600);
  const seq = await P(g, () => { const o = []; const f = (k, id) => { const b0 = S.bal; geo.act(k, id); o.push([k, S.bal - b0, geo.calls().at(-1)]); }; f('parry', arg[0]); f('parry', arg[0]); f('parry', arg[0]); f('parry', arg[1]); f('disarm', arg[0]); f('deflect', arg[0]); return o; }, [a, b]);
  t.eq('parry thrice on one man moves once; a second man counts; disarm +2; a deflect moves nothing', seq.map(([k, d]) => [k, d]), [['parry', 1], ['parry', 0], ['parry', 0], ['parry', 1], ['disarm', 2], ['deflect', 0]]);
  t.eq('ticks and ink follow the weight (grey, no tick, when nothing moved)', seq.map(([, , c]) => [c.ticks, c.ink]), [[1, 'void'], [0, 'none'], [0, 'none'], [1, 'void'], [2, 'void'], [0, 'own']]);
  const gz = await P(g, () => { S.bal = -8; const o = []; for (let i = 0; i < 4; i++) { const b0 = S.bal; geo.act('cut', null); o.push([S.bal - b0, geo.calls().at(-1).ticks, geo.calls().at(-1).ink]); } geo.act('behead', null); o.push(S.bal); S.bal = -10; geo.act('butcher', null); o.push(S.bal); return o; });
  t.eq('every CUT counts past the first level, red with its tick (v0.14.3); BEHEADED goes on from -12 to -14, BUTCHERED from -10 to -13', gz, [[-1, 1, 'fire'], [-1, 1, 'fire'], [-1, 1, 'fire'], [-1, 1, 'fire'], -14, -13]);

  // ---- the first lesson keeps no number; bullet time counts each man by the same table when it resolves
  {
    const l = await t.boot({ lean: true, slug: 'ronin', raw: { __v: 6, data: {} } });
    const { toNight1 } = await import('./_lesson-kit.mjs'); await toNight1(l);
    const r = await P(l, () => { const o = { lesson: !!S.lesson }; const e = geo.spawn({ kit: 'slash', s: 1 }); geo.act('disarm', e.id); geo.act('behead', e.id); o.bal = S.bal; o.b = geo.balance(); return o; });
    t.ok('first lesson: it is the lesson, and acts move no number, level 0', r.lesson && r.bal === 0 && r.b.level === 0, JSON.stringify(r));
  }
  {
    const b = await run(t);
    const RN = [RX + 150, RX - 170, RX + 290];
    const ids = [await b.put('slash', RN[0], { still: true }), await b.put('throw', RN[1], { still: true }), await b.put('throw', RN[2], { still: true })];
    await b.frames(5); await b.full(); await b.shu();
    await b.until(() => window.__engine.game.scenes.play.state.pk && window.__engine.game.scenes.play.state.pk.ph === 'draw', 60);
    const f0 = await b.f(ids[0]), h0 = await b.S(() => geo.handW(S.fighters.find((e) => e.id === arg)), ids[0]);
    await b.cut([[h0[0], h0[1] - 25], [h0[0], h0[1] + 25]], 3);
    for (const id of [ids[1], ids[2]]) { const f = await b.f(id); await b.cut(across(f.body, [(f.body[0] + f.body[2]) / 2, (f.body[1] + f.body[3]) / 2], 40), 3); }
    const marks = await b.S(() => S.pk.marks.map((m) => m.k));
    await b.until(() => window.__engine.game.scenes.play.state.calls.length >= 3, 900);
    const res = await b.S(() => ({ bal: S.bal, calls: geo.calls().map((c) => c.kind) }));
    const tab = { disarm: 2, behead: -2, butcher: -3, cut: -1, parry: 1, deflect: 0 }; // v0.11
    t.ok('bullet time: three men marked (one hand, two bodies), each counted once by the table', marks.length === 3 && res.calls.length === 3 && res.bal === res.calls.reduce((a, k) => a + tab[k], 0), JSON.stringify({ marks, res }));
  }

  // ---- end to end: a fresh save's first void night, tap to go again: the number is back at 0 (v0.27: nothing was locked to open)
  {
    const e = await t.boot({ lean: true, slug: 'ronin', raw: { __v: 6, data: { lessonDone: true } } });
    await e.ev(() => { window.__engine.game.scenes.play.geo.pickNight(1); window.__engine.setScene('play'); }); await e.frames(2);
    const wait = () => e.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.now - S.overAt > window.__engine.game.TUNING.over.wait; }, 10500); // v0.12 B: night 1's dawn scene comes first (v0.28: each panel waits about 7 s untouched)
    const st = () => P(e, () => ({ bal: S.bal, over: !!S.over, lv: S.dawn && S.dawn.lv, seal: S.dawn && S.dawn.seal, saved: E.save.get('nights', {})[1], scene: E.sceneName, shown: S.lvShown }));
    await P(e, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; S.bal = 30; S.clock = 0.01; return 1; });
    t.ok('end to end: it dawns', await wait(), '');
    const a = await st();
    t.ok('first void night on a fresh save: 30 on night 1 is wind (level 1; light is 40)', a.lv === 1 && a.seal === 'wind' && JSON.stringify(a.saved.seals) === '{"void":"wind"}', JSON.stringify(a));
    await e.tap(422, 120); await e.frames(3); await again(e); await e.frames(3); // v0.11: the dawn's "again" button
    const b = await st();
    t.ok('tap to go again: a new night, the number 0, no level shown', b.scene === 'play' && !b.over && b.bal === 0 && b.shown === 0, JSON.stringify(b));
    await P(e, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; S.bal = 45; S.clock = 0.01; return 1; });
    await wait(); const c = await st();
    t.ok('the second night with 45: light replaces wind in void\'s place', c.lv === 2 && c.saved.seals.void === 'light', JSON.stringify(c));
    t.eq('the stroke order of storm: twelve strokes', await P(e, () => geo.glyphOf(geo.NIGHTS[1]).length), 12);
  }
}
