// Verifier, v58 (prd-v0.30), acceptance 8, 11 and the brief's points 2 and 3: the export's ledger and the save.
// Ledger: a save whose ledger holds 150 night result lines (literal, numbered), then five duel tries lost by a player who never parries
// (every lesson passed, so blows take hearts), then one night lost the same way: every night line must still be there, in order, and the
// duel's lines must say what was struck. Save: a v12 save made by playing night 2 to its end on ronin-v57 (the main checkout), then loaded
// here; and v13 saves with junk in duels and duelSeen. Set up directly: the saves, the duel and nights entered by setScene as the road's
// tap would. Every stroke and tap is a real pointer event.
import { boot } from './_kit.mjs';
import { enterDuel, D, FRESH4, ALLSEEN, plain } from './_verify-v58-kit.mjs';
const BASE = '/home/user/Game-design';
const raw = (g) => g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));

export default async function (t) {
  // 1. the ledger
  {
    const entries = Array.from({ length: 150 }, (_, i) => ({ t: 1767225600000 + i * 1000, k: 'result', d: { night: 1 + (i % 4), score: i } }));
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { ...FRESH4, data: { ...FRESH4.data, duelSeen: ALLSEEN, __ledger: { entries } } } });
    await g.frames(20);
    const n0 = await g.ev(() => window.__engine.ledger.entries.filter((e) => e.k === 'result').length);
    t.eq('ledger: the 150 night lines are loaded', n0, 150);
    for (let k = 0; k < 5; k++) {
      await enterDuel(g);
      const ok = await g.until(() => !!window.__engine.game.scenes.play.geo.duel().over, 60 * 120);
      t.ok(`ledger: duel try ${k + 1} lost by a player who never parries`, ok && (await D(g)).over === 'lost');
    }
    const es = await g.ev(() => window.__engine.ledger.entries);
    const res = es.filter((e) => e.k === 'result').map((e) => e.d.score);
    t.eq('ledger: after five duel tries every one of the 150 night lines is still there, in order', res, Array.from({ length: 150 }, (_, i) => i));
    t.eq('ledger: every try keeps its two lines (headers, totals)', [es.filter((e) => e.k === 'duel').map((e) => e.d.try), es.filter((e) => e.k === 'duel_totals').length], [[1, 2, 3, 4, 5], 5]); // v0.30.1 (builder): was "three duel tries kept [3, 4, 5]"; each try now writes two lines and only the latest its blows
    t.ok('ledger: only the latest try keeps blow-by-blow lines, the duel\'s lines 30 at most', es.filter((e) => /^duel/.test(e.k)).length <= 30 && es.findIndex((e) => e.k === 'duel_line') > es.findIndex((e) => e.k === 'duel' && e.d.try === 5), JSON.stringify(es.filter((e) => /^duel/.test(e.k)).map((e) => e.k[5] || 'h').join(''))); // v0.30.1 (builder): added
    const lines = es.filter((e) => e.k === 'duel_line').map((e) => e.d.what);
    t.ok('ledger: the lost tries say each hit', lines.some((l) => /HIT, hearts left 0/.test(l)), JSON.stringify(lines.slice(0, 6)));
    console.log('VERIFY ledger ' + JSON.stringify({ total: es.length, results: res.length, kept: res[0], duelLines: lines.length }));
    await g.close();
  }
  // 1b. a long ledger and won tries: what a try's lines say was struck
  {
    const entries = Array.from({ length: 190 }, (_, i) => ({ t: 1767225600000 + i * 1000, k: 'result', d: { night: 1 + (i % 4), score: i } }));
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { ...FRESH4, data: { ...FRESH4.data, __ledger: { entries } } } }); await g.frames(20);
    // v0.30.1 (builder): was one won try and t.known (the fault: 161 night lines left); now three won tries, every night line kept, in order
    let most = 0; const ends = [];
    for (let k = 0; k < 3; k++) { await enterDuel(g); const r = await plain(g, 'red', { onFrame: async (d, f) => { if (f % 30 === 0) most = Math.max(most, await g.ev(() => window.__engine.ledger.entries.filter((e) => /^duel/.test(e.k)).length)); } }); ends.push(r.end);
      most = Math.max(most, await g.ev(() => window.__engine.ledger.entries.filter((e) => /^duel/.test(e.k)).length));
      if (k === 0) { const text = await g.ev(() => window.__engine.ledger.text(window.__engine)), L = text.split('\n').filter((l) => /duel/.test(l)); // v0.30.1 (builder): read after the first try (8 lines of room)
        t.ok('ledger text: a won try names the plate struck and how many it has left, the body, and the end', L.some((l) => /PLATE \((shoulder|chest|thigh)\)/.test(l)) && L.some((l) => /BODY/.test(l)) && L.some((l) => /end="fell/.test(l)), L.slice(0, 4).join(' | '));
        console.log('VERIFY ledger-text\n' + L.join('\n')); }
      await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400); }
    const es1 = await g.ev(() => window.__engine.ledger.entries), res = es1.filter((e) => e.k === 'result').map((e) => e.d.score);
    t.eq('ledger: 190 night lines, then three won duel tries: every night line still there, in order', [ends, res], [['fell', 'fell', 'fell'], Array.from({ length: 190 }, (_, i) => i)]);
    t.ok('ledger: the duel\'s lines never more than 30', most <= 30, String(most));
    t.eq('ledger: the three tries keep their two lines each', es1.filter((e) => e.k === 'duel').map((e) => e.d.try), [1, 2, 3]);
    console.log('VERIFY ledger-190 ' + JSON.stringify({ total: es1.length, duelLines: es1.filter((e) => /^duel/.test(e.k)).length, blowLines: es1.filter((e) => e.k === 'duel_line').length, mostDuel: most }));
    await g.close();
  }
  // 2. a real v12 save from ronin-v57
  {
    const SAVE12 = { __v: 12, data: { lessonDone: true, dawnSeen: true, dawn4Seen: true, crestSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], memGlow: ['students'], last: 3, impact: true, nights: { 1: { best: 900, seals: { void: 'light' } }, 3: { best: 700, seals: { earth: 'earth' }, marks: { untouched: true } } }, wear: { sword: 'e1' }, mems: { crest: 1 } } };
    const b = await boot({ slug: 'ronin', w: 844, h: 390, raw: SAVE12, root: BASE, share: true }); await b.frames(20);
    await b.ev(() => { const P = window.__engine.game.scenes.play; P.geo.pickNight(2); window.__engine.setScene('play'); }); await b.frames(10);
    await b.until(() => { const S = window.__engine.game.scenes.play.state; return S.over || S.dawn; }, 60 * 200);
    await b.frames(60);
    const made = await raw(b); await b.close();
    t.eq('the base build stores it as v12', made.__v, 12);
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: made }); await g.frames(30);
    const now = await raw(g);
    const lost = Object.keys(made.data).filter((k) => k !== '__opens' && JSON.stringify(now.data[k]) !== JSON.stringify(made.data[k]));
    t.eq('v12 played on ronin-v57 loads as the newest version (14) with every field kept (wear, seals, marks, memories, ledger)', [now.__v, lost, now.data.duels, now.data.duelSeen], [14, [], {}, []]);
    await g.close();
  }
  // 3. junk in duels and duelSeen: the road shows the student, the duel runs, a try is counted, no error
  const JUNK = [['duels a string', 'x', []], ['duels null', null, []], ['duels an array', [1, 2], []], ['his record junk', { 4: { spared: 'yes', fell: 0, tries: 'abc', best: -5 } }, ['parry', 7, null, {}]],
    ['his record a string', { 4: 'won' }, 'parry'], ['duelSeen an object', {}, { parry: true }], ['__proto__ key', JSON.parse('{"__proto__": {"spared": true}, "4": {"tries": 2}}'), ['__proto__', 'constructor']]];
  for (const [what, duels, duelSeen] of JUNK) {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { ...FRESH4, data: { ...FRESH4.data, duels, duelSeen } } });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); await g.frames(10);
    await g.tap(g.w / 2, g.h / 2); await g.frames(40);
    const rect = await g.ev(() => window.__engine.game.scenes.journey.duelRect(window.__engine));
    t.ok(`${what}: the road shows the student`, (await g.ev(() => window.__engine.sceneName)) === 'journey' && !!rect, JSON.stringify(rect));
    await enterDuel(g); const r = await plain(g, 'white', { maxFrames: 60 * 60 });
    const rec = await g.ev(() => window.__engine.save.get('duels'));
    t.ok(`${what}: the duel runs to an end, the try is counted and the white mark kept`, r.end === 'spared' && rec && rec['4'] && rec['4'].tries >= 1 && rec['4'].spared === true, JSON.stringify({ end: r.end, rec }));
    await g.close();
  }
}
