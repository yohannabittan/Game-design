// Verifier, v0.45: a dawn's panels and the first dawn's scene under impatient, second, upright and interrupted hands. Nothing may be passed
// unseen, no tap may reach a button under a panel, and every state can be left by a tap.
import { P, VET, NOTCH, open, win, end, rd, begun, waits, at, ready, turnAll, btns, sceneName, stored, turn, hide, mash, seen, trail, clear } from './_verify-v74-kit.mjs';
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
const over = () => { const S = window.__engine.game.scenes.play.state; return !S.over || !S.rd || S.rd.done; };
const HOLD = 1.5; // the shortest any panel with words may show (its words brushed in and half a second)

export default async function (t) {
  // a masher, from the first moment of the dawn, on the middle and on both buttons' places, at three speeds; the night must not begin again under a panel
  for (const gap of [2, 7, 17]) { const g = await open(t, { w: 874, h: 402, safe: NOTCH }); await win(g, 2, 32); const B = await btns(g), pts = [mid(B.again), [437, 200], mid(B.journey)];
    const n = await mash(g, over, { gap, pts, max: 6000 }), s = await seen(g);
    t.ok(`mashed every ${gap + 3} frames: the panels end`, n > 0, n); t.eq(`mashed every ${gap + 3}: all three came, in order`, await trail(g), ['forest/mercy/0', 'forest/mercy/1', 'forest/mercy/2']);
    t.ok(`mashed every ${gap + 3}: none passed before its words were in`, Object.values(s).every((u) => u >= HOLD), JSON.stringify(s)); t.eq(`mashed every ${gap + 3}: still the same won dawn`, await P(g, () => [E.sceneName, S.over, S.dawn.lost]), ['play', true, false]);
    t.ok(`mashed every ${gap + 3}: the buttons wake`, await ready(g)); await g.tapRect((await btns(g)).again); await g.frames(5); t.eq(`mashed every ${gap + 3}: AGAIN begins the night`, await P(g, () => [E.sceneName, S.over, S.night.id]), ['play', false, 2]); await g.close(); }

  // a finger resting from before the dawn to after it, another tapping; then a tap from every finger order
  { const g = await open(t); await P(g, () => { geo.pickNight(2); E.setScene('play', { story: true }); return 1; }); await g.frames(6); await g.down(120, 300, 1); await g.frames(3); await end(g, -32); await begun(g);
    for (let i = 0; i < 3; i++) { t.ok(`a finger resting: panel ${i + 1} waits`, await waits(g)); t.eq(`a finger resting: it is panel ${i + 1}`, await at(g), i); await g.tap(420, 180, 2); await g.frames(3); }
    t.ok('a finger resting: the panels end', await g.until(over, 600)); await g.up(120, 300, 1); await g.frames(2); t.ok('a finger resting: the buttons wake', await ready(g)); await g.tapRect((await btns(g)).journey); await g.frames(3); t.eq('a finger resting: JOURNEY leaves', await sceneName(g), 'journey'); await g.close(); }
  // both fingers land on a waiting panel, either lifted first, three times: a panel each and never two
  for (const first of [1, 2]) { const g = await open(t); await win(g, 2, 32); await begun(g); const got = [];
    for (let i = 0; i < 3; i++) { await waits(g); got.push(await at(g)); await g.down(300, 200, 1); await g.frames(1); await g.down(500, 200, 2); await g.frames(2); await g.up(first === 1 ? 300 : 500, 200, first); await g.frames(1); await g.up(first === 1 ? 500 : 300, 200, 3 - first); await g.frames(2); }
    t.eq(`two fingers, finger ${first} lifted first: a panel each`, got, [0, 1, 2]); t.ok('and the buttons wake', await ready(g)); await g.close(); }
  // a press begun on AGAIN's place while the last panel waits, held until the buttons are up, then lifted: nothing begins
  { const g = await open(t); await win(g, 2, 0); await begun(g); await waits(g); const [x, y] = mid((await btns(g)).again); await g.tap(420, 180); await g.frames(4); await g.down(x, y, 4); await ready(g); await g.up(x, y, 4); await g.frames(4);
    t.eq('a finger down on AGAIN before it woke, lifted after: the dawn stays', await P(g, () => [E.sceneName, S.over]), ['play', true]); await g.tapRect((await btns(g)).again); await g.frames(4); t.eq('a fresh tap begins it', await P(g, () => S.over), false); await g.close(); }

  // upright and back: as the dark closes, on a waiting panel, between two, as the last fades; taps while upright turn nothing
  for (const [when, n, wait] of [['as the dark closes', 0, 0], ['on the first', 0, 1], ['between two', 1, 0], ['on the last', 2, 1], ['as the last fades', 3, 0]]) { const g = await open(t); await win(g, 2, 32); await begun(g); await g.frames(5); await turnAll(g, n); if (wait) { await waits(g); await g.frames(20); }
    const before = [await P(g, () => geo.story().rd.t), await P(g, () => S.rd.w && S.rd.w.u)]; await turn(g, 390, 844); for (let k = 0; k < 6; k++) { await g.tap(195, 500); await g.frames(5); } await g.frames(900);
    t.is(`${when}, upright 15 s and tapped: it has not moved on`, [await P(g, () => geo.story().rd.t), await P(g, () => S.rd.w && S.rd.w.u)], (q) => q[0] - before[0] < 0.3 && (q[1] || 0) - (before[1] || 0) < 0.3, JSON.stringify(before)); await turn(g, 844, 390);
    t.eq(`${when}, turned back: no pause over it`, await P(g, () => !!S.pause), false); await turnAll(g, 3 - n); t.ok(`${when}: the buttons wake`, await ready(g)); t.eq(`${when}: all three were seen`, (await trail(g)).length, 3); await g.tapRect((await btns(g)).journey); await g.frames(3); t.eq(`${when}: JOURNEY leaves`, await sceneName(g), 'journey'); await g.close(); }
  // the phone turned with a finger down on a panel, lifted upright; a finger put down upright and lifted after
  { const g = await open(t); await win(g, 2, 32); await begun(g); await waits(g); await g.down(420, 200, 1); await turn(g, 390, 844); await g.up(195, 400, 1); await g.frames(3); await g.down(195, 400, 2); await turn(g, 844, 390); await g.up(420, 200, 2); await g.frames(3);
    t.eq('fingers across the turn: still the first panel', await at(g), 0); await turnAll(g, 3); t.ok('fingers across the turn: the buttons wake', await ready(g)); await g.close(); }

  // the page hidden: before the panels (the night's pause, and they come after RESUME), as the dark closes, on a panel, with a finger down
  { const g = await open(t); await win(g, 2, 32); await g.frames(20); t.eq('before the panels', await P(g, () => [!!S.rd, S.rd.on]), [true, false]); await hide(g, true); await g.frames(3); await hide(g, false); await g.frames(10);
    if (await P(g, () => !!S.pause)) { const r = await P(g, () => geo.pauseRows(E).find((q) => q.k === 'resume')); await g.tapRect(r.r || r); await g.frames(3); } t.eq('hidden before the panels: resumed', await P(g, () => !!S.pause), false);
    t.ok('hidden before the panels: they come', await begun(g)); await turnAll(g, 3); t.ok('hidden before the panels: the buttons wake', await ready(g)); await g.close(); }
  for (const [when, w, finger] of [['as the dark closes', 0, 0], ['on a panel', 1, 0], ['on a panel with a finger down', 1, 1]]) { const g = await open(t); await win(g, 2, -32); await begun(g); if (w) await waits(g); else await g.frames(6); if (finger) { await g.down(420, 200, 1); await g.frames(1); }
    await hide(g, true); await g.frames(2); await hide(g, false); await g.frames(2); if (finger) { await g.up(420, 200, 1); await g.frames(3); } t.eq(`hidden ${when}: no pause`, await P(g, () => !!S.pause), false); const i = await at(g); await turnAll(g, 3 - Math.max(0, i)); t.ok(`hidden ${when}: the buttons wake`, await ready(g)); t.eq(`hidden ${when}: all three were seen`, (await trail(g)).length, 3); await g.close(); }

  // the first dawn's long scene: two fingers, upright, hidden and mashed; each of its nineteen shows until its words are in, and the dawn goes on
  { const g = await open(t, { data: { ...VET, dawnSeen: false, roadSeen: [], linesSeen: [1], readings: {} } }); await win(g, 1, 0); const pts = [[420, 200], [760, 350], [90, 350], [20, 20], [820, 20]], done = () => window.__engine.game.scenes.play.state.dawn.sc.done; let k = 0;
    for (; k < 1500 && !(await g.ev(done)); k++) { const [x, y] = pts[k % 5]; if (k % 9 === 4) { await g.down(x, y, 1); await g.down(x + 5, y, 2); await g.frames(2); await g.up(x, y, 1); await g.up(x + 5, y, 2); } else await g.tap(x, y); await g.frames(3);
      if (k % 40 === 20) { await turn(g, 390, 844); await g.tap(100, 100); await g.frames(30); await turn(g, 844, 390); } if (k % 40 === 35) { await hide(g, true); await g.frames(2); await hide(g, false); } }
    const s = await seen(g); t.ok('the first dawn, mishandled throughout: it ends', await g.ev(done), k); t.eq('all nineteen in order', await trail(g), Array.from({ length: 19 }, (_, i) => `scene/${i}`)); t.ok('none passed before its words were in', Object.values(s).every((u) => u >= HOLD), JSON.stringify(s));
    t.eq('no pause over it', await P(g, () => !!S.pause), false); t.ok('the buttons wake', await ready(g)); await g.tapRect((await btns(g)).journey); await g.frames(4); t.eq('JOURNEY leaves', await sceneName(g), 'journey'); await g.close(); }

  // the game closed on a panel and opened again: nothing broken, its reading on the road, and the panels come the next time and then no more
  { const g = await open(t); await win(g, 2, 32); await begun(g); await turnAll(g, 1); await waits(g); const s = await stored(g); t.eq('closed on the second panel: the night\'s seal is kept', !!s.data.nights[2].seals.void, true); const errs = g.errors(); await g.close();
    const q = await open(t, { data: s.data }); t.eq('opened again: the title, no errors', [await sceneName(q), errs, q.errors()], ['menu', [], []]); await win(q, 2, 32); t.ok('won so again: they come from the first', await begun(q) && await waits(q) && (await at(q)) === 0); await turnAll(q, 3); await ready(q); await win(q, 2, 32); await q.frames(5); t.eq('and then no more', await rd(q), null); await q.close(); }
}
