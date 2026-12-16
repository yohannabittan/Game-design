// Verifier, v64 (prd-v0.35 as amended): acceptance 2, 3 and 5, and the feel numbers. Scripted players over five tries (the try's seed is
// seed*1000 + tries): careful (bats 0.3 s into each slowed swing, leaves feints, strikes 0.25 s into a break then every 0.3 s), by mercy and by
// blood; a player who never bats; a clumsy one (half the blows batted too late, strikes 0.5 s in and every 0.7 s); a greedy one (bats at once,
// feints included, strikes at once every 0.12 s); a masher (a stroke up and down in front of the ronin every 8 frames, aimed at nothing).
// From a frame-by-frame record: his longest stand outside a break, a stage's step, the lessons and the end (acceptance 2: under 0.6 s); after
// each break, which side he came from and whether the ronin faced him as the next swing slowed (3); the real seconds slowed; the buzzes.
// Set up directly: the save (every lesson passed; the try count). Long (about 10 minutes): run by name.
import { D, save, ALL, enterDuel, record, rec, spyBuzz, player, scr, line, untilD } from './_verify-v64-kit.mjs';
const rng = (s) => () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
function analyse(R) {
  const skip = (r) => ['open', 'stage', 'drop', 'leave', 'stagger', 'fall'].includes(r.ph) || r.les || r.over;
  let rest = { secs: 0 }, i0 = 0;
  for (let i = 1; i < R.length; i++) {
    const a = R[i0];
    if (skip(R[i]) || Math.abs(R[i].x - a.x) > 2) { const secs = (i - 1 - i0) / 60; if (secs > rest.secs && !skip(a)) rest = { secs, at: a.T, ph: [...new Set(R.slice(i0, i).map((r) => r.ph))] }; i0 = i; }
  }
  const breaks = []; for (let i = 1; i < R.length; i++) if (R[i - 1].ph === 'open' && R[i].ph === 'leap') { const sBefore = R[i - 1].s; const j = R.findIndex((r, k) => k > i && ((r.ph === 'swing' && !r.res) || (r.ph === 'feint' && r.fs === 0))); const k = R.findIndex((r, q) => q > i && r.ph === 'rush'); const a = R.findIndex((r, q) => q > i && ['rush', 'tellK', 'crouch'].includes(r.ph)); breaks.push({ at: R[i].T, side: [sBefore, a > 0 ? R[a].s : null], firstAct: a > 0 ? R[a].ph : null, faceAtSwing: j > 0 ? R[j].face : null, swingSide: j > 0 ? R[j].s : null, faceAtRush: k > 0 ? R[k].face : null, downAtSwing: j > 0 ? R[j].down : null }); }
  const slowed = R.filter((r) => r.ts < 0.999 && !r.slow).length / 60;
  return { rest, breaks, slowed: +slowed.toFixed(1), frames: R.length };
}
async function masher(g, max = 60 * 120) {
  let k = 0, out = { strokes: 0 };
  for (let f = 0; f < max; f += 8) {
    const d = await D(g); if (!d || d.over) { out.end = d && d.over; out.secs = d && d.fightT; out.white = d && d.white; out.nb = d && d.nb; out.n = d && d.n; break; }
    const x = 437 + d.s * 190, up = k++ % 2 === 0;
    await line(g, [x, up ? 330 : 120], [x, up ? 120 : 330], 3); out.strokes++; await g.frames(4);
  }
  return out;
}
export default async function (t) {
  const runs = [];
  const P = { careful: { react: 0.3, gap: 0.3, first: 0.25 }, clumsy: { react: 0.45, late: 0.5, gap: 0.7, first: 0.5 }, greedy: { react: 0.05, gap: 0.12, first: 0.05, readFeint: false } };
  const plan = [];
  for (let s = 0; s < 5; s++) { plan.push(['careful', 'white', s], ['careful', 'red', s], ['never', 'none', s]); }
  for (let s = 0; s < 2; s++) plan.push(['clumsy', 'white', s], ['greedy', 'white', s], ['masher', 'none', s]);
  for (const [who, aim, s] of process.env.V64ONLY ? plan.filter((p) => process.env.V64ONLY.split(',').includes(p[0] + p[1] + (p[2] + 1))) : plan) {
    const g = await t.boot({ slug: 'ronin', w: 874, h: 402, raw: save({ seen: ALL, tries: s }) });
    await enterDuel(g); await record(g); await spyBuzz(g);
    let r;
    if (who === 'never') { await untilD(g, `(d) => !!d.over`, 60 * 60); const d = await D(g); r = { end: d.over, secs: d.fightT, white: d.white, red: d.red, nb: d.nb }; }
    else if (who === 'masher') r = await masher(g);
    else r = await player(g, { aim, ...P[who], rand: rng(17 + s) });
    const R = await rec(g), A = analyse(R), bz = await g.ev(() => window.__buzz);
    const row = { who, aim, try: s + 1, late: r.lateBats, bats: r.bats, end: r.end, secs: r.secs && +r.secs.toFixed(1), hearts: r.hearts, white: r.white, red: r.red, breaks: r.nb, parries: r.n && r.n.parries, perfects: r.n && r.n.perfects, fooled: r.n && r.n.fooled, hits: r.n && r.n.hits, stage: r.stage,
      rest: +A.rest.secs.toFixed(2), restAt: A.rest.at && +A.rest.at.toFixed(1), restPh: A.rest.ph, slowed: A.slowed, sideOK: A.breaks.filter((b) => b.side[1] != null).every((b) => b.side[0] === -b.side[1]), faceOK: A.breaks.filter((b) => b.faceAtSwing != null).every((b) => b.faceAtSwing === b.swingSide), breakList: A.breaks, crosses: A.breaks.length,
      buzz: { 25: bz.filter((m) => m === 25).length, 45: bz.filter((m) => m === 45).length, 60: bz.filter((m) => m === 60).length } };
    runs.push(row); console.log('VERIFY fight ' + JSON.stringify(row));
    await g.close();
  }
  const cw = runs.filter((r) => r.who === 'careful' && r.aim === 'white'), cr = runs.filter((r) => r.who === 'careful' && r.aim === 'red'), nv = runs.filter((r) => r.who === 'never');
  t.ok('a careful player wins by mercy in 38 to 75 s on every try (amendment E)', cw.every((r) => r.end === 'spared' && r.secs >= 38 && r.secs <= 75), JSON.stringify(cw.map((r) => [r.end, r.secs])));
  t.ok('... with five to seven breaks', cw.every((r) => r.breaks >= 5 && r.breaks <= 7), JSON.stringify(cw.map((r) => r.breaks)));
  t.ok('a careful player wins by blood in 38 to 75 s on every try', cr.every((r) => r.end === 'fell' && r.secs >= 38 && r.secs <= 75), JSON.stringify(cr.map((r) => [r.end, r.secs])));
  t.ok('... with five to seven breaks', cr.every((r) => r.breaks >= 5 && r.breaks <= 7), JSON.stringify(cr.map((r) => r.breaks)));
  t.ok('a player who never bats loses in under 20 s', nv.every((r) => r.end === 'lost' && r.secs < 20), JSON.stringify(nv.map((r) => [r.end, r.secs])));
  const all = runs.filter((r) => r.who !== 'masher');
  t.ok('he never stands still 0.6 s outside a break, a stage step, the lessons and the end (acceptance 2)', all.every((r) => r.rest < 0.6), JSON.stringify(all.map((r) => [r.who, r.rest, r.restPh])));
  t.ok('after every break he comes from the other side (acceptance 3)', runs.every((r) => r.sideOK));
  t.ok('the ronin faces him as each next swing slows (acceptance 3)', runs.every((r) => r.faceOK), JSON.stringify(runs.map((r) => r.faceOK)));
  t.ok('the masher (no aim) does not win', runs.filter((r) => r.who === 'masher').every((r) => r.end !== 'spared' && r.end !== 'fell'), JSON.stringify(runs.filter((r) => r.who === 'masher').map((r) => [r.end, r.secs, r.white, r.breaks])));
}
