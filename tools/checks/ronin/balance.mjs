// v0.10, the balance (prd-v0.10.md): what moves the night's number (up toward void: sent home +2, a parry +1 once a man; down toward fire: a
// lesser cut -1 at any depth (v0.14.3), a neck cut or clean halving -2); the level against each night's three numbers; the
// deeper levels opened by seals held (v0.27: gone, every level open on any save, each side its own numbers); his look easing and turning; each act's call-out in its side's ink with its ticks, grey when it moves
// nothing; a level's name brushed top centre, and the word breaking when the number crosses 0; the seal at dawn in its way's place (deeper
// replaces shallower); a cleared night brushed whole; the robe's copies inside his outline; the lesson keeps none; a v5 save mapped; night 2
// is storm.
import { duel, put, shape, mid, cut, noLesson } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const OPEN = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'blood', void: 'light' } }, 3: { seals: { fire: 'sword', void: 'wind' } } };
const quiet = async (g, id, nights) => { // a fresh night with no waves (the scene's new run is in place a frame after it is set)
  await P(g, () => { if (arg.nights) E.save.set('nights', arg.nights); geo.pickNight(arg.id); E.setScene('play'); return 1; }, { id, nights }); await g.frames(1);
  return P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return S.bal; });
};
const toDawn = async (g) => { await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; }); await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > S.dawn.nameAt; }, 900); };

export default async function (t) {
  // 1: real strokes: a man cut through moves the number down by his cut's kind, in red with its ticks; a man sent home +2, pale, two ticks
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    const id = await put(g, { kit: 'slash', dx: 110 });
    await cut(g, mid(await shape(g, id, 'body')), Math.PI / 2, 90); await g.frames(4);
    const k = await P(g, () => ({ bal: S.bal, calls: geo.calls(), acts: T.balance.acts, kills: S.kills }));
    const c = k.calls[0] || {};
    t.ok(`${w}x${h}: a man cut down moves the number down by his cut (${c.kind}), its word red with ${Math.abs(k.bal)} tick(s)`, k.kills === 1 && k.calls.length === 1 && k.bal === k.acts[c.kind] && k.bal < 0 && c.ink === 'fire' && c.ticks === -k.bal, JSON.stringify(k));
    await g.frames(20);
    const id2 = await put(g, { kit: 'slash', dx: -110 });
    const hd = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id2);
    await cut(g, hd, Math.PI / 2 + 0.5, 70); await g.frames(4);
    const d = await P(g, () => ({ bal: S.bal, dis: S.disarms, call: geo.calls().at(-1) }));
    t.ok(`${w}x${h}: a man sent home moves it up by 2: DISARMED, pale, two ticks`, d.dis === 1 && d.bal === k.bal + 2 && d.call.ink === 'void' && d.call.ticks === 2 && d.call.str === 'DISARMED', JSON.stringify(d));
  }
  // 2: the table, the nights' numbers, a parry once a man, a CUT counting at any depth
  {
    const g = await duel(t, {}); await noLesson(g);
    t.eq('the acts (v0.11; v0.12: MARKED nothing): sent home +2, parry +1, CUT -1, BEHEADED -2, BUTCHERED -3, a kunai cut nothing', await P(g, () => T.balance.acts), { disarm: 2, parry: 1, mark: 0, cut: -1, behead: -2, butcher: -3, deflect: 0 });
    t.eq('each night\'s three numbers, each side its own (v0.27; was one set for both)', await P(g, () => geo.NIGHTS.map((n) => n.lv)), [{ fire: null, void: [15, 40, 80] }, { fire: [15, 35, 65], void: [20, 45, 85] }, { fire: [15, 35, 70], void: [20, 50, 90] }, { fire: [20, 45, 80], void: [30, 65, 105] }, { fire: [25, 55, 95], void: [25, 55, 90] }]); // v0.31: the fifth night's
    await quiet(g, 2, OPEN); // v0.27: night 2 (night 1 has no red side now)
    const id = await put(g, { kit: 'slash', dx: 140 }), id2 = await put(g, { kit: 'slash', dx: -140 });
    await P(g, () => { geo.act('parry', arg[0]); geo.act('parry', arg[0]); geo.act('parry', arg[0]); return 1; }, [id, id2]);
    const p1 = await P(g, () => ({ bal: S.bal, calls: geo.calls() }));
    t.ok('one man parried three times moves the number once: PARRY pale with a tick, then grey with none', p1.bal === 1 && p1.calls.map((c) => c.ink + c.ticks).join() === 'void1,none0,none0', JSON.stringify(p1));
    await P(g, () => { geo.act('parry', arg); return 1; }, id2);
    t.eq('a second man parried moves it again', await P(g, () => S.bal), 2);
    await P(g, () => { S.bal = 0; S.calls = []; for (let i = 0; i < 16; i++) geo.act('cut', null); return 1; });
    const gz = await P(g, () => ({ bal: S.bal, calls: geo.calls() }));
    t.ok('v0.14.3: sixteen CUTs on night 2 reach -16, past the sword\'s -15: every one CUT red with a tick', gz.bal === -16 && gz.calls.length === 16 && gz.calls.every((c) => c.str === 'CUT' && c.ink === 'fire' && c.ticks === 1), JSON.stringify({ bal: gz.bal, c: gz.calls.slice(8, 11) }));
    await g.frames(60); const lv1 = await P(g, () => geo.balance().level);
    await P(g, () => { for (let i = 0; i < 25; i++) geo.act('behead', null); return 1; }); await g.frames(60);
    const nk = await P(g, () => geo.balance());
    t.ok('CUTs go on past the sword and beheadings carry it on to fire', lv1 === -1 && nk.bal === -66 && nk.level === -3, JSON.stringify({ lv1, nk }));
    await P(g, () => { S.bal = -10; for (let i = 0; i < 5; i++) geo.act('cut', null); return 1; });
    t.eq('v0.14.3: below the first number a CUT still moves it, one step each', await P(g, () => S.bal), -15);
  }
  // 3: the level against each night's three numbers, exactly (one below a number is the level beneath)
  {
    const g = await duel(t, {});
    const r = await P(g, () => geo.NIGHTS.map((N) => [...N.lv.void.flatMap((n) => [n - 1, n].map((b) => geo.levelOf(b, N.id))), ...(N.lv.fire || []).flatMap((n) => [-(n - 1), -n].map((b) => geo.levelOf(b, N.id)))]));
    t.eq('levels at each number and one below, each side on its own numbers, on the five nights (night 1: no red side; v0.31: the gate\'s)', r, [[0, 1, 1, 2, 2, 3], ...[2, 3, 4, 5].map(() => [0, 1, 1, 2, 2, 3, 0, -1, -1, -2, -2, -3])]);
  }
  // 4: v0.27, nothing locked (v0.10 to v0.26 opened the deeper levels by seals held: changed to the new truth): fresh, one seal or three, every level opens
  {
    const g = await duel(t, {}); await noLesson(g);
    const at = async (nights, b) => { await quiet(g, 4, nights); await P(g, () => { S.bal = arg; return 1; }, b); await g.frames(110); return P(g, () => ({ level: geo.balance().level, lv: +S.lv.toFixed(2) })); };
    const one = { 2: { seals: { fire: 'sword' } } }, three = { 1: { seals: { fire: 'sword', void: 'wind' } }, 2: { seals: { fire: 'blood' } }, 3: { seals: { fire: 'sword' } } };
    const r = [await at({}, -90), await at({}, 110), await at(one, -90), await at(one, 110), await at(three, -90), await at(three, 110)];
    t.eq('fresh, one fire seal, or three and a void: fire at -90 and void at +110 on night 4, all the same', r.map((q) => q.level), [-3, 3, -3, 3, -3, 3]);
    t.ok('and his look arrives at the level', r.every((q) => Math.abs(q.lv - q.level) < 0.01), JSON.stringify(r));
    await quiet(g, 4, {}); await P(g, () => { S.bal = -90; S.fighters = []; S.clock = 0.01; return 1; }); await g.until(() => window.__engine.game.scenes.play.state.over, 100);
    t.eq('a fresh save at -90 earns the fire seal', await P(g, () => [S.dawn.seal, E.save.get('nights', {})[4].seals]), ['fire', { fire: 'fire' }]);
  }
  // 5: his look eases, is under way before the first number, and a night that reaches blood and turns ends white with no red on him
  {
    const g = await duel(t, {}); await noLesson(g); await quiet(g, 4, OPEN);
    await P(g, () => { S.bal = -10; return 1; }); await g.frames(90);
    const pre = await P(g, () => geo.balance());
    t.ok('at -10 on night 4 (first number 20) his look is already part way toward fire, and no level is named', pre.level === 0 && pre.lv < -0.15 && pre.lv > -0.5 && pre.name === null, JSON.stringify(pre));
    await P(g, () => { S.bal = -50; return 1; }); await g.frames(15); const half = await P(g, () => S.lv);
    await g.frames(150); const deep = await P(g, () => geo.balance());
    t.ok('a change eases in (a quarter second in, not yet there), then arrives at blood: the sash red, the moon warm, BLOOD named', half > -1.0 && half < -0.4 && deep.lv === -2 && deep.level === -2 && /^#|^rgb/.test(deep.sash) && deep.moon !== '#fdf0e1' && deep.name === 'blood', JSON.stringify({ half, deep }));
    await P(g, () => { S.bal = 4; return 1; }); await g.frames(4);
    t.eq('crossing 0 breaks the word last shown (EARTH was never shown here: BLOOD breaks)', await P(g, () => geo.balance().broke), 'blood');
    await P(g, () => { S.bal = 30; return 1; }); await g.frames(220);
    const w = await P(g, () => geo.balance());
    await toDawn(g);
    const d = await P(g, () => ({ seal: S.dawn.seal, way: S.dawn.way, top: S.dawn.top, seals: (E.save.get('nights', {})[4] || {}).seals, lv: S.lv, red: geo.balance().sash }));
    t.ok('then at +30 he is white: wind named, no red left on him', w.lv === 1 && w.name === 'wind' && d.lv === 1, JSON.stringify(w));
    t.ok('dawn: the wind seal and no other, in void\'s place; he stays white', d.seal === 'wind' && d.way === 'void' && d.top === 'saint' && JSON.stringify(d.seals) === '{"void":"wind"}', JSON.stringify(d));
    t.eq('the words name the way by its seal (v0.10.1)', await P(g, () => ['void', 'light', 'wind', 'earth', 'sword', 'blood', 'fire'].map(geo.wayName)), ['the way of void', 'the way of light', 'the way of wind', 'the way of earth', 'the way of sword', 'the way of blood', 'the way of fire']);
    t.eq('dawn shows that one line and no second name', await P(g, () => geo.said()), ['the way of wind']);
    t.ok('the export line carries bal and lv', await P(g, () => { const r = E.ledger.entries.filter((e) => e.k === 'result').at(-1).d; return r.bal === 30 && r.lv === 1; }), '');
  }
  // 6: a deeper seal replaces a shallower, never the reverse; a cleared night brushed whole at score 0; a lost night none, and part brushed
  {
    const g = await duel(t, {}); await noLesson(g);
    await quiet(g, 3, { 1: { seals: { fire: 'sword' } }, 3: { seals: { void: 'light', fire: 'sword' } } });
    await P(g, () => { S.bal = -40; S.score = 0; return 1; }); await toDawn(g);
    const a = await P(g, () => ({ seals: E.save.get('nights', {})[3].seals, strokes: S.dawn.strokes, n: S.dawn.n }));
    t.ok('night 3 at -40 with one fire seal held: blood replaces sword; void\'s light stays; score 0 and the character brushed whole', JSON.stringify(a.seals) === '{"void":"light","fire":"blood"}' && a.strokes === a.n, JSON.stringify(a));
    await quiet(g, 3, null); await P(g, () => { S.bal = 20; return 1; }); await toDawn(g);
    t.eq('wind never replaces light', await P(g, () => E.save.get('nights', {})[3].seals.void), 'light');
    await quiet(g, 4, {}); await P(g, () => { S.bal = 30; S.lives = 1; S.inv = 0; S.clock = 45; return 1; });
    await put(g, { kit: 'slash', dx: 70, tell: 0.999 }); await P(g, () => { S.fighters[0].wt = 0.2; S.fighters[0].st = 0.2; return 1; });
    await g.until(() => window.__engine.game.scenes.play.state.over, 300);
    const l = await P(g, () => ({ lost: S.dawn.lost, seal: S.dawn.seal, strokes: S.dawn.strokes, n: S.dawn.n, seals: E.save.get('nights', {})[4]?.seals || {} }));
    t.ok('a lost night gives no seal, and is brushed only part way', l.lost && l.seal === null && !Object.keys(l.seals).length && l.strokes < l.n, JSON.stringify(l));
  }
  // 7: the robe's copies never cover a pixel his painting does not, any pose, at two scales (facing left is the same copy mirrored)
  {
    const g = await duel(t, { w: 844, h: 390, dpr: 2 });
    for (const d of [0.161 * 0.97, 0.161 * 2.6]) {
      const r = await P(g, () => geo.lookTest(arg), d);
      const keys = Object.keys(r), bad = keys.filter((k) => r[k][0] > 0), empty = keys.filter((k) => r[k][1] === 0);
      t.ok(`at ${d.toFixed(3)} device px per painting px: ten paintings by four copies (v0.12 B: the regard too), none outside his outline, none empty`, keys.length === 40 && !bad.length && !empty.length, JSON.stringify({ bad: bad.map((k) => [k, r[k]]), empty, n: keys.length }));
    }
  }
  // 8: the lesson keeps no balance and shows no change
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390 });
    const { toNight1, waitStep, man, cutBody } = await import('./_lesson-kit.mjs');
    await toNight1(g); await waitStep(g, 0);
    await cutBody(g, await man(g)); await g.frames(40);
    const b = await P(g, () => ({ lesson: !!S.lesson, kills: S.kills, ...geo.balance() }));
    t.ok('in the lesson a man marked moves nothing: no number, no level, no name (v0.12: the lesson is fought with the brush, and a mark in ink leans him nowhere)', b.lesson && b.kills >= 1 && b.bal === 0 && b.level === 0 && b.name === null && Math.abs(b.lv) < 0.01, JSON.stringify(b));
    await g.frames(240);
    const b2 = await P(g, () => ({ lv: S.lv, step: S.lesson && S.lesson.i }));
    t.ok('and once the next step begins his look is back where it was', Math.abs(b2.lv) < 0.01 && b2.step === 1, JSON.stringify(b2));
  }
  // 9: a v5 save: ronin earth, saint wind, samurai without saint sword, each in its way's place; bests kept; nights open
  {
    const raw = { __v: 5, data: { lessonDone: true, impact: true, nights: { 1: { best: 3000, seals: { ronin: true, samurai: true, saint: true } }, 2: { best: 4600, seals: { ronin: true, samurai: true } }, 3: { best: 900, seals: { ronin: true } }, 4: { best: 0, seals: {} } } } };
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw });
    const n = await g.ev(() => ({ nights: window.__engine.save.get('nights', {}) }));
    t.eq('a v5 save\'s seals in their places', [1, 2, 3, 4].map((i) => n.nights[i].seals), [{ earth: 'earth', void: 'wind' }, { earth: 'earth', fire: 'sword' }, { earth: 'earth' }, {}]);
    t.eq('and its bests are kept', [1, 2, 3, 4].map((i) => n.nights[i].best), [3000, 4600, 900, 0]);
    t.eq('every night it reached stays open', await g.ev(() => [1, 2, 3, 4].map((i) => window.__engine.game.scenes.play.geo.nightOpen(i))), [true, true, true, true]);
    await g.frames(30); t.eq('it loads without an error', g.errors(), []);
  }
  // 10: night 2 is storm, 嵐, twelve strokes, checked
  {
    const g = await duel(t, {});
    t.eq('night 2: 嵐, storm, twelve strokes, checked', await P(g, () => { const N = geo.NIGHTS[1]; return [N.ch, N.word, geo.GLYPHS[N.glyph].length, geo.GLYPH_OK[N.glyph], geo.glyphOf(N) === geo.GLYPHS.storm]; }), ['嵐', 'storm', 12, true, true]);
  }
}
