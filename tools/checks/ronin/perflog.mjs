// The frame-time log: a scripted night's result line carries ms, p95, slow and most as numbers (msBusy when six or more were on the roof),
// they print in the export text, and switching the measurement off changes nothing about the night.
import { duel } from './_kit.mjs';

async function night(t, on) {
  const g = await duel(t, { waves: true });
  await g.ev((on) => { const E = window.__engine; E.game.TUNING.perfLog.on = on; return true; }, on);
  await g.until(() => window.__engine.game.scenes.play.state.over, 4000);
  const r = await g.ev(() => {
    const E = window.__engine, S = E.game.scenes.play.state, es = E.ledger.entries.filter((e) => e.k === 'result');
    return { last: es[es.length - 1], score: S.score, kills: S.kills, hearts: S.lives, text: E.ledger.text(E) };
  });
  await g.close();
  return r;
}

export default async function (t) {
  const a = await night(t, true), b = await night(t, false);
  const d = a.last && a.last.d || {};
  t.ok('the result line has ms, p95, slow and most as finite numbers', ['ms', 'p95', 'slow', 'most'].every((k) => Number.isFinite(d[k])), JSON.stringify(d));
  t.ok('msBusy is a number when it is there', d.msBusy === undefined || Number.isFinite(d.msBusy), JSON.stringify(d));
  t.ok('the export text prints the new fields', /result .*\bms=[\d.]+ p95=[\d.]+ slow=\d+ most=\d+/.test(a.text), a.text.split('\n').pop());
  t.ok('measurement off: the line has none of them', b.last && !['ms', 'p95', 'slow', 'most'].some((k) => k in b.last.d), JSON.stringify(b.last && b.last.d));
  t.eq('the night is the same with the measurement on and off', [a.score, a.kills, a.hearts], [b.score, b.kills, b.hearts]);
  console.log('    export line: ' + a.text.split('\n').pop());
}
