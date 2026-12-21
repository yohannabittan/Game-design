// The long form of order.mjs (about five minutes; run by name: `node tools/checks/run.mjs ronin _order-long --jobs 1`), on order.mjs's own
// exact clock. Every night but 3 and 4 (order.mjs has those), 2400 frames each by a player who takes only hands (nights 1 and 5) or only heads
// (2 and 6) and taps the shuriken (the second button never filled for these players: stasis, corrosion and the eaten heart are not covered): fresh, then the four in one page in one order and in the other, each left from its pause. Then night 4 to
// its dawn by the plain player, fresh, and in a page that first held the duel (strokes with no aim, left from its pause), the lesson (skipped
// into night 1, left from its pause), the smith, the road dragged both ways, and night 2 lost untouched to its dawn (JOURNEY tapped): the same
// frames and the same ledger result line; and once more from that dawn's AGAIN.
import { open, night, leave, eq, arm, reap } from './order.mjs';

const P = (g, fn) => g.ev(fn);
// strokes with no aim, both sides of him, and a tap on the shuriken every fourth
async function flail(g, frames) {
  const v = await P(g, () => { const G = window.__engine.game.scenes.play.geo; return { a: G.toScreen(300, 250), b: G.toScreen(600, 250), shu: G.shu() }; });
  for (let f = 0; f < frames; f += 30) {
    const k = (f / 30) % 4;
    if (k === 3) { await g.tap(v.shu.x + v.shu.w / 2, v.shu.y + v.shu.h / 2); await g.frames(27); continue; }
    const p = k === 1 ? v.a : v.b; await g.stroke(p.x - 60, p.y - 40 * (k - 1), [[0, 0, 0], [5, 120, 60 * k]]); await g.frames(23);
  }
}

export default async function (t) {
  const IDS = [1, 2, 5, 6], F = 2400, fresh = {};
  for (const id of IDS) { const g = await open(t); fresh[id] = await night(g, id, { frames: F, bot: id === 1 || id === 5 ? 4 : 5 }); await g.close(); }
  t.ok('the player fought on each: kills or men sent home, and bullet time', IDS.every((id) => fresh[id].end.kills + fresh[id].end.home > 5 && fresh[id].bt > 30), JSON.stringify(IDS.map((id) => ({ id, ...fresh[id].end, bt: fresh[id].bt, p2: fresh[id].n.p2 }))));
  for (const order of [IDS, IDS.slice().reverse()]) {
    const g = await open(t);
    for (const id of order) { eq(t, `night ${id} in the page that plays ${order.join(', ')}: the fresh page's night, frame for frame (${F} frames)`, fresh[id], await night(g, id, { frames: F, script: fresh[id].ev })); await leave(g); }
    await g.close();
  }
  // night 4 to its dawn after everything else a page can hold
  const FD = 4300;
  let base; { const g = await open(t); base = await night(g, 4, { frames: FD, bot: 1 }); await g.close(); }
  t.ok('night 4 fresh reaches its dawn and its result line', base.end.dawn && !!base.res, JSON.stringify(base.end));
  const g = await open(t);
  await P(g, () => window.__engine.setScene('play', { duel: true })); await g.frames(30); await flail(g, 1200);
  t.ok('the duel was fought (he has swung)', await P(g, () => { const D = window.__engine.game.scenes.play.geo.duel(); return !!D && (D.white + D.red > 0 || D.ph !== 'idle'); }));
  await leave(g);
  await P(g, () => window.__engine.setScene('play', { lesson: true })); await g.frames(30); await flail(g, 450);
  await g.tapRect(await P(g, () => window.__engine.game.scenes.play.geo.lessonSkip(window.__engine))); await g.frames(240); await flail(g, 240); await leave(g);
  await P(g, () => window.__engine.setScene('smith')); await g.frames(90); await g.tap(422, 200); await g.frames(60);
  await P(g, () => window.__engine.setScene('journey')); await g.frames(30); await g.stroke(600, 200, [[0, 0, 0], [12, -300, 0]]); await g.frames(90); await g.stroke(200, 200, [[0, 0, 0], [12, 300, 0]]); await g.frames(90);
  const lost = await night(g, 2, { frames: 4300, bot: 0 });
  t.ok('night 2 untouched is lost and at its dawn', lost.end.dawn && lost.end.lives === 0, JSON.stringify(lost.end));
  t.eq('its dawn\'s JOURNEY: the road', await leave(g), 'journey');
  const r = await night(g, 4, { frames: FD, script: base.ev });
  eq(t, `night 4 after the duel, the lesson, the smith, the road and a lost night: the fresh page's night, frame for frame (${FD} frames)`, base, r);
  t.eq('and its ledger result line', r.res, base.res);
  // again from that dawn: AGAIN lifted on, once the dawn offers it
  let began = false;
  for (let i = 0; i < 40 && !began; i++) {
    await g.frames(30); const a = await P(g, () => window.__engine.game.scenes.play.againRect(window.__engine)), x = a.x + a.w / 2, y = a.y + a.h / 2;
    await g.down(x, y, 9); await g.frames(2); await arm(g, base.ev, 0); await g.up(x, y, 9);
    began = await P(g, () => { const S = window.__engine.game.scenes.play.state, ok = !S.over; if (!ok) window.__ord.on = false; return ok; });
  }
  t.ok('the dawn\'s AGAIN begins the night again', began);
  await g.frames(FD); const r2 = await reap(g);
  eq(t, 'night 4 again from its dawn (AGAIN): the fresh page\'s night, frame for frame', base, r2);
  await g.close();
}
