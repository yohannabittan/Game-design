// Verifier, v64 (prd-v0.35 as amended): acceptance 5 (one careful mercy win), 6 and 12 (the export). A careful player (bats 0.3 s into each
// slowed swing, leaves feints, strikes his fist 0.25 s into each break then every 0.3 s) through real strokes: he is spared, the save keeps
// spared and best, the card comes, and the export's duel line carries a count of the breaks (each break's side, parries, round and
// strokes are in the duel_lines), with duel_totals' breaks. Set up directly: the save (every lesson passed).
import { save, ALL, enterDuel, player, D } from './_verify-v64-kit.mjs';
export default async function (t) {
  const g = await t.boot({ slug: 'ronin', w: 874, h: 402, raw: save({ seen: ALL }) });
  await enterDuel(g);
  let k = 7; const r = await player(g, { aim: 'white', react: 0.3, gap: 0.3, first: 0.25, rand: () => ((k = (k * 1103515245 + 12345) >>> 0) / 4294967296) });
  t.ok('a careful player is spared in 38 to 75 s, no heart lost', r.end === 'spared' && r.secs >= 38 && r.secs <= 75 && r.hearts === 3, JSON.stringify({ end: r.end, secs: r.secs, hearts: r.hearts }));
  const sv = await g.ev(() => window.__engine.save.get('duels', {}));
  t.ok('the save: spared, best = the fight\'s time, tries 1', sv['4'] && sv['4'].spared === true && Math.abs(sv['4'].best - Math.round(r.secs * 10) / 10) < 1e-6 && sv['4'].tries === 1, JSON.stringify(sv));
  await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400);
  t.ok('the card wakes (ROAD and AGAIN)', (await D(g)).ready);
  const L = await g.ev(() => window.__engine.ledger.entries.filter((x) => /^duel/.test(x.k)).map((x) => ({ k: x.k, ...x.d })));
  const head = L.find((x) => x.k === 'duel'), tot = L.find((x) => x.k === 'duel_totals'), lines = L.filter((x) => x.k === 'duel_line');
  t.ok('the duel line keeps its fields', head && ['try', 'end', 'stage', 'secs', 'hearts', 'white', 'red', 'view'].every((f) => f in head), JSON.stringify(head));
  t.ok('the duel line keeps a count of the breaks (a number, never a cut string)', head && head.breaks === r.nb && typeof head.breaks === 'number', JSON.stringify(head && head.breaks));
  t.ok('a mercy win\'s breaks struck his fist (in the break lines)', lines.some((l) => /break \d+ over: struck.*HAND/.test(l.what)));
  t.eq('duel_totals counts the breaks', tot && tot.breaks, r.nb);
  t.ok('the blow-by-blow lines: at most 24, BREAK lines among them', lines.length > 0 && lines.length <= 24 && lines.some((l) => /BREAK/.test(l.what)), `${lines.length} lines`);
}
