// Verifier, v43 (v0.19 to v0.22 landed together): the save. A designer-like version-10 save and older shapes come through to version 11 with
// nothing lost or changed and nothing invented; the title and the road open on them without writing anything new; nights replayed and lost, or
// won worse, take nothing away. Every expected value is written out here.
import { put, cut } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const rawOf = (g, key = 'game:ronin') => g.ev((k) => JSON.parse(localStorage.getItem(k)), key);
const pick = (d, keys) => Object.fromEntries(keys.map((k) => [k, k in d ? d[k] : '(missing)']));
const KEYS = ['nights', 'last', 'lessonDone', 'dawnSeen', 'roadSeen', 'linesSeen', 'memGlow', 'bestBT', 'impact', 'untouchedSeen', 'bloodlessSeen', 'readings', 'crestSeen', 'dawn4Seen'];

// the designer's phone, as near as can be told: every night cleared, seals on both sides at several depths, every memory earned
const V10 = { __v: 10, data: {
  lessonDone: true, dawnSeen: true, roadSeen: [1, 2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: ['students'], last: 3, bestBT: 5, impact: true,
  nights: { 1: { best: 1240, seals: { void: 'light' } }, 2: { best: 3310, seals: { fire: 'blood', earth: 'earth', void: 'wind' } }, 3: { best: 2875, seals: { fire: 'fire', void: 'void' } }, 4: { best: 4020, seals: { fire: 'sword' } } },
} };
const NO = '(missing)'; // v0.45: version 15 drops the crest's flag and night 4's dawn's, and the glow owed for his students; the seals open their readings
const V10_OUT = { ...V10.data, crestSeen: NO, dawn4Seen: NO, memGlow: [], untouchedSeen: false, bloodlessSeen: false,
  readings: { student: {}, forest: { mercy: 'seen', blood: 'seen', earth: 'seen' }, pass: { mercy: 'seen', blood: 'seen', earth: 'kept' }, down: { blood: 'seen', earth: 'kept' }, gate: {}, theatre: {} } };

export default async function (t) {
  // 1. the designer-like save, loaded: kept exactly, the two first-time flags unspent, version 11
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: V10 });
    await g.frames(90);
    const s = await rawOf(g);
    t.eq('v10 designer save: on loading, every field kept as it was and the two marks\' flags unspent', pick(s.data, KEYS), pick(V10_OUT, KEYS));
    t.eq('v10 designer save: stored as version 15 (v0.45), no night holds a mark', [s.__v, Object.values(s.data.nights).some((n) => 'marks' in n)], [15, false]);
    // the title draws his home with four scrolls dressed by the deepest seal (mercy's at equal depth)
    t.eq('v10 designer save: the title\'s scrolls are light, blood, void (fire and void at equal depth: mercy\'s), sword, and the gate\'s, the palace\'s and the theatre\'s still blank (v0.31: five nights; v0.36: six; v0.42: seven)', await P(g, () => [E.sceneName, E.game.scenes.menu.home, E.game.scenes.menu.scrolls]), ['menu', true, ['light', 'blood', 'void', 'sword', null, null, null]]);
    t.eq('v10 designer save: the title counts four memories: the six but the crest and his students (v0.45)', await P(g, () => E.game.scenes.menu.shown), 4);
    // to the road and back to the title: nothing about the save changes but the road's own bookkeeping
    const before = JSON.stringify(pick((await rawOf(g)).data, ['nights', 'untouchedSeen', 'bloodlessSeen', 'dawnSeen', 'readings', 'linesSeen']));
    await g.tap(422, 200); await g.frames(120);
    t.eq('v10 designer save: a tap on the title opens the road', await P(g, () => E.sceneName), 'journey');
    t.eq('v10 designer save: after the road opens, nights and story flags are unchanged', JSON.stringify(pick((await rawOf(g)).data, ['nights', 'untouchedSeen', 'bloodlessSeen', 'dawnSeen', 'readings', 'linesSeen'])), before);
    t.eq('v10 designer save: no console errors', g.errors(), []);
    await g.close();
  }
  // 2. older saves: what migrate makes of them, field by field
  const cases = [
    ['v9', { __v: 9, data: { lessonDone: true, dawnSeen: true, roadSeen: [2], linesSeen: [1], crestSeen: false, dawn4Seen: false, last: 2, bestBT: 3, nights: { 1: { best: 500, seals: { earth: 'earth' } }, 2: { best: 900, seals: { fire: 'blood' } } } } },
      { lessonDone: true, dawnSeen: true, roadSeen: [2], linesSeen: [1], crestSeen: NO, dawn4Seen: NO, last: 2, bestBT: 3, nights: { 1: { best: 500, seals: { earth: 'earth' } }, 2: { best: 900, seals: { fire: 'blood' } } }, memGlow: [], untouchedSeen: false, bloodlessSeen: false }],
    ['v8', { __v: 8, data: { lessonDone: true, dawnSeen: true, roadSeen: [1], nights: { 3: { best: 70, seals: { void: 'void' } } } } },
      { lessonDone: true, dawnSeen: true, roadSeen: [1], nights: { 3: { best: 70, seals: { void: 'void' } } }, linesSeen: [], crestSeen: NO, dawn4Seen: NO, memGlow: [], untouchedSeen: false, bloodlessSeen: false }],
    ['v5', { __v: 5, data: { lessonDone: true, bestBT: 4, nights: { 4: { best: 300, seals: { ronin: true, saint: true } }, 2: { best: 10, seals: { samurai: true } } } } },
      { lessonDone: true, bestBT: 4, nights: { 4: { best: 300, seals: { earth: 'earth', void: 'wind' } }, 2: { best: 10, seals: { fire: 'sword' } } }, dawnSeen: false, roadSeen: [], linesSeen: [], crestSeen: NO, dawn4Seen: NO, memGlow: [], untouchedSeen: false, bloodlessSeen: false }],
    ['v3', { __v: 3, data: { best: 7600, bestBT: 4, seals: { ronin: true, samurai: true }, impact: false } },
      { bestBT: 4, impact: false, nights: { 4: { best: 7600, seals: { earth: 'earth', fire: 'sword' } } }, lessonDone: true, dawnSeen: false, roadSeen: [], linesSeen: [], crestSeen: NO, dawn4Seen: NO, memGlow: [], untouchedSeen: false, bloodlessSeen: false }],
  ];
  for (const [name, raw, want] of cases) {
    const g = await t.boot({ slug: 'ronin', w: 667, h: 375, raw });
    await g.frames(60); await P(g, () => { E.save.set('probe', 1); return 1; });
    const s = await rawOf(g);
    const keys = Object.keys(want);
    t.eq(`${name} save: comes through to version 15 (v0.45) field by field`, [s.__v, pick(s.data, keys)], [15, pick(want, keys)]);
    t.eq(`${name} save: the title draws without errors`, g.errors(), []);
    await g.close();
  }
  // 3. a night with marks, seals and a best, replayed: lost, then won worse; nothing taken away
  {
    const held = { 2: { best: 3310, seals: { fire: 'blood', earth: 'earth', void: 'wind' }, marks: { untouched: true, bloodless: true } } };
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 11, data: { lessonDone: true, dawnSeen: true, untouchedSeen: true, bloodlessSeen: true, nights: held } } });
    const begin = async () => { await P(g, () => { geo.pickNight(2); E.setScene('play'); return 1; }); await g.frames(2); await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; return 1; }); };
    // lost: his last heart to a real blow from a placed swordsman, after one man is cut
    await begin();
    await P(g, () => { S.inv = 0; S.lives = 1; const b = geo.spawn({ kit: 'slash', s: 1 }); b.x = 437 + 60; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = T.attacks[b.atk].wind; b.st = b.wt - 0.2; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t >= S.dawn.readyAt; }, 3000);
    const l = await P(g, () => ({ lost: S.dawn.lost, marks: S.dawn.marks, nights: E.save.get('nights') }));
    t.eq('night 2 lost: the dawn is lost, no mark this run, and night 2 keeps its best, its three seals and both marks', [l.lost, l.marks, l.nights[2]], [true, [], held[2]]);
    // won worse: one heart lost to a real blow, the clock run down, the number at earth; score 0
    await begin();
    await P(g, () => { S.inv = 0; const b = geo.spawn({ kit: 'slash', s: 1 }); b.x = 437 + 60; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = T.attacks[b.atk].wind; b.st = b.wt - 0.2; return 1; });
    await g.until(() => window.__engine.game.scenes.play.state.lives < 3, 300);
    await P(g, () => { S.fighters = []; S.shots = []; S.inv = 99; S.clock = 0.02; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t >= S.dawn.readyAt; }, 3000);
    const w = await P(g, () => ({ lost: S.dawn.lost, seal: S.dawn.seal, marks: S.dawn.marks, fresh: S.dawn.markNew, nights: E.save.get('nights') }));
    t.eq('night 2 won worse (a heart lost, nobody sent home, earth): earth stamped, no mark, no line; night 2 keeps everything', [w.lost, w.seal, w.marks, w.fresh, w.nights[2]], [false, 'earth', [], [], held[2]]);
    // a reload keeps it
    const g2 = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: await rawOf(g) });
    t.eq('after a reload night 2 is as it was', await P(g2, () => E.save.get('nights')[2]), held[2]);
    t.eq('no console errors', [...g.errors(), ...g2.errors()], []);
    await g.close(); await g2.close();
  }
  // 4. a night first cleared now on a save that holds marks elsewhere: night 3's best and seal are stored and night 2's marks stay
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 11, data: { lessonDone: true, dawnSeen: true, untouchedSeen: true, bloodlessSeen: false, nights: { 2: { best: 10, seals: { earth: 'earth' }, marks: { untouched: true } } } } } });
    await P(g, () => { geo.pickNight(3); E.setScene('play'); return 1; }); await g.frames(2); await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
    const id = await put(g, { kit: 'slash', dx: -110 }); const h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id);
    await cut(g, h, Math.PI / 2 + 0.5, 70); await g.frames(30);
    await P(g, () => { S.fighters = S.fighters.filter((e) => e.dead || e.disarmed); S.shots = []; S.clock = 0.02; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t >= S.dawn.readyAt; }, 3500);
    const d = await P(g, () => ({ marks: S.dawn.marks, fresh: S.dawn.markNew, n: E.save.get('nights'), flags: [E.save.get('untouchedSeen'), E.save.get('bloodlessSeen')] }));
    t.eq('night 3 cleared untouched with one sent home: both marks, only bloodless\'s line (untouched\'s was spent)', [d.marks, d.fresh, d.flags], [['untouched', 'bloodless'], ['bloodless'], [true, true]]);
    t.eq('night 2 untouched by night 3\'s dawn', d.n[2], { best: 10, seals: { earth: 'earth' }, marks: { untouched: true } });
    t.eq('night 3 keeps both marks', d.n[3] && d.n[3].marks, { untouched: true, bloodless: true });
    t.eq('no console errors', g.errors(), []);
    await g.close();
  }
}
