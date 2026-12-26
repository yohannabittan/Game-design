// Bullet time (PRD 15.9, 15.10): six clean kills fill the shuriken and it waits for a tap; bullet time slows the fighters on screen to a
// fifth and brings no new ones; blades stop the stroke; v0.11: its seconds, not its line, end it; when it ends the strokes replay at full speed, the sheath
// clicks, the cut ones fall and the score counts.
import { duel, put, fighter, shape, mid, cut, into, outside, tapShu, S } from './_kit.mjs';

const bt = (g) => S(g, (S) => ({ ph: S.pk && S.pk.ph, ts: S.ts, focus: +S.focus.toFixed(3), marks: S.pk ? S.pk.marks.length : 0, clangs: S.pk ? S.pk.clangs.length : 0, down: S.down, n: S.fighters.length, wi: S.wi, score: S.score }));
const reach = (ph) => `() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === '${ph}'; }`;

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { lean: true, w, h });
    for (let i = 0; i < 6; i++) {
      const id = await put(g, { kit: 'throw', dx: i % 2 ? -150 : 150 });
      await cut(g, mid(await shape(g, id, 'body')), Math.PI / 2, 90);
      await g.frames(6);
      if (i === 4) t.ok(`${w}x${h}: five kills leave the shuriken short`, (await bt(g)).focus < 1, JSON.stringify(await bt(g)));
    }
    t.eq(`${w}x${h}: six clean kills fill the shuriken`, (await bt(g)).focus, 1);
    await tapShu(g); // v0.37: the shuriken is the button
    t.eq(`${w}x${h}: a tap with nobody on the roof does nothing`, (await bt(g)).ph, null);
    await g.frames(180);
    const a = await put(g, { kit: 'throw', dx: 330, move: true }), b = await put(g, { kit: 'slash', dx: -200, tell: 0.1 });
    t.ok(`${w}x${h}: it waits, full, until a tap`, (await bt(g)).focus === 1 && (await bt(g)).ph === null);
    await S(g, (S) => { S.waves = [{ items: [{ kit: 'throw', s: 1, arr: 'walk', d: 0, j: 0.5, seed: 3 }], gap: 9 }]; S.wi = 0; S.wtimer = 0.05; return true; });
    await tapShu(g); // v0.37: the shuriken is the button
    t.eq(`${w}x${h}: the tap starts bullet time`, (await bt(g)).ph, 'in');
    await g.until(reach('draw'), 60);
    const x0 = (await fighter(g, a)).x; await g.frames(30); const x1 = (await fighter(g, a)).x;
    const st = await bt(g);
    t.ok(`${w}x${h}: time runs at a fifth for the fighters on screen`, st.ts === 0.2 && Math.abs(x0 - x1) > 0 && Math.abs(x0 - x1) < 142 * 1.8 * 0.5 * 0.2 + 1, JSON.stringify({ ts: st.ts, moved: x1 - x0 }));
    t.ok(`${w}x${h}: bullet time brings no new fighters`, st.n === 2 && st.wi === 0, JSON.stringify(st));
    // v0.11 A2b: the line's length ends nothing: three full screen-widths high above them all, and bullet time still draws; with nothing
    // cut it fizzles only when its seconds run out, and the ring and the bar read the time left
    const v = await g.ev(() => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(20, 60), G.toScreen(854, 60), G.toScreen(20, 90)]; });
    const dx = v[1].x - v[0].x, dy = v[2].y - v[0].y, left0 = await S(g, (S, T, P) => P.geo.btLeft());
    await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [6, dx, 0], [12, 0, dy], [18, dx, dy], [24, 0, dy * 2]]);
    const d = await S(g, (S, T, P) => ({ ph: S.pk && S.pk.ph, fizzle: S.pk && !!S.pk.fizzle, left: P.geo.btLeft() }));
    t.ok(`${w}x${h}: three screen-widths of line in one bullet time end nothing, and the time left runs down`, d.ph === 'draw' && !d.fizzle && d.left < left0 && d.left > 0.5, JSON.stringify({ d, left0 }));
    const end = await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return !p || p.ph !== 'draw'; }, 400);
    const f = await S(g, (S) => ({ ph: S.pk && S.pk.ph, fizzle: S.pk && !!S.pk.fizzle, t: S.pk && S.pk.t }));
    t.ok(`${w}x${h}: with nothing cut, bullet time fizzles when its seconds run out`, end && f.ph === 'fall' && f.fizzle, JSON.stringify(f));
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 200);
    // the swordsman's blade stops a stroke drawn into it, and the clang ends bullet time at once (v0.4 A3); nothing was cut, so it fizzles
    await S(g, (S) => { S.focus = 1; return true; });
    await tapShu(g); await g.until(reach('draw'), 60); // v0.37: the shuriken is the button
    const sw = await shape(g, b, 'sword'), bb = await shape(g, b, 'body');
    await into(g, outside(bb, mid(sw), 40), mid(sw), 15, 3);
    const c = await S(g, (S) => ({ ph: S.pk && S.pk.ph, fizzle: !!(S.pk && S.pk.fizzle), clangs: S.pk && S.pk.clangs.length })), fb = await fighter(g, b);
    t.ok(`${w}x${h}: a blade stops the bullet-time stroke and the clang ends bullet time at once`, c.clangs === 1 && !fb.marked && c.ph === 'fall' && c.fizzle, JSON.stringify({ c, fb }));
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 200);
  }

  // the replay: three caught mid-stride, one stroke through all three bodies (below their hands); nothing resolves until the time ends; then the
  // full-speed replay, the sheathe and click, the fall
  const g = await duel(t, { lean: true });
  const ids = [await put(g, { kit: 'throw', dx: -130 }), await put(g, { kit: 'throw', dx: 110 }), await put(g, { kit: 'throw', dx: 220 })];
  await S(g, (S) => { S.focus = 1; return true; });
  await tapShu(g); // v0.37: the shuriken is the button
  await g.until(reach('draw'), 60);
  const ys = await g.ev(() => window.__engine.game.scenes.play.state.fighters.map((e) => e.y - 30 * e.sc));
  await into(g, [437 - 180, ys[0]], [437 + 240, ys[0]], 0, 10);
  const mk = await S(g, (S) => ({ ph: S.pk.ph, marks: S.pk.marks.map((m) => [m.k, m.kind]), dead: S.fighters.filter((e) => e.dead).length }));
  t.ok('three cut marks, and nobody falls or the time ends while it runs', mk.ph === 'draw' && mk.marks.length === 3 && mk.marks.every((m) => m[0] === 'cut') && mk.dead === 0, JSON.stringify(mk));
  const want = await S(g, (S, T) => { let m = 1, sum = 0; S.pk.marks.forEach((q, i) => { sum += Math.round((2 * T.score[q.kind] + i * T.bt.step) * m); m += T.score.chainStep; }); return sum; });
  const seen = []; let clicked = false, lastScore = 0, deadAtRest = null;
  for (let i = 0; i < 600; i++) {
    const s = await S(g, (S) => ({ ph: S.pk && S.pk.ph, clicked: !!(S.pk && S.pk.clicked), alive: S.fighters.filter((e) => !e.dead).length, score: S.score }));
    if (s.ph && seen[seen.length - 1] !== s.ph) seen.push(s.ph);
    if (s.ph === 'rest') { clicked = clicked || s.clicked; deadAtRest = s.alive; }
    lastScore = s.score;
    if (!s.ph && seen.length) break;
    await g.frames(1);
  }
  t.eq('bullet time runs its course, then the replay, the sheathe, the fall', seen, ['draw', 'zip', 'rest', 'fall']);
  t.ok('the sheath clicks before they fall, and nobody falls before it', clicked && deadAtRest === 3, JSON.stringify({ clicked, deadAtRest }));
  t.ok('all three fall', (await Promise.all(ids.map((id) => fighter(g, id)))).every((f) => !f));
  t.eq('the score counts: each mark doubled, each one after the first bt.step more, at the chain\'s multiplier', lastScore, want);
  t.eq('the best bullet time is saved', await g.ev(() => window.__engine.save.get('bestBT', 0)), 3);
}
