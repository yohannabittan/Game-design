// v0.45 (prd-v0.45.md, acceptance 5, 8, 11): where no panel comes (night 4's fallen sword, a lost night, a bare entry), and a panel under hurried,
// second and upright thumbs, left alone, and without its picture. Set up directly as in story45.mjs.
import { P, OPEN, sized, winOn, rd, toRun, waits, ready, turnAll, placed } from './_story45-kit.mjs';
import { VET, NOTCH, open, win, end, begun, at, btns, stored, turn, hide, mash, seen, trail } from './_panel-kit.mjs';
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2], HOLD = 1.5; // the shortest any panel with words may show
const over = () => { const S = window.__engine.game.scenes.play.state; return !S.over || !S.rd || S.rd.done; };

export default async function (t) {
  // 5: night 4: no crest on a fallen sword, a lost dawn and a bare entry play none
  { const g = await sized(t, 844, 390, null); await P(g, () => { geo.pickNight(4); E.setScene('play', { story: true }); const S = P.state; S.line = null; S.waves = []; S.pending = []; S.wtimer = 1e9; return 1; }); await g.frames(5);
    const { put, cut } = await import('./_kit.mjs'); const id = await put(g, { kit: 'slash', dx: 110 }); await g.frames(10); const c = await P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id); await cut(g, c, 1, 70); await g.frames(5);
    t.eq('a swordsman cut down on night 4: his sword falls', await P(g, () => [S.kills, geo.story().wpn.map((p) => [p.w, p.fell])]), [1, [['katana', true]]]); const c0 = await P(g, () => S.clock); await g.frames(120);
    t.eq('it lies there bare: time never stops, nothing is said', await P(g, () => [S.clock < arg - 1.9, geo.story().ts, !S.memNote, geo.story().wpn[0].stuck], c0), [true, 1, true, true]);
    await P(g, () => { S.lives = 1; S.clock = 30; S.inv = 0; return 1; }); await put(g, { kit: 'slash', dx: 60, move: true }); await g.until(() => window.__engine.game.scenes.play.state.over, 900); t.eq('a lost night: no panels', [await P(g, () => S.dawn.lost), await rd(g)], [true, null]);
    await winOn(g, 4, 32, false); t.eq('a night not entered by the road: none', await rd(g), null); t.eq('no console errors', g.errors(), []); await g.close(); }

  // 11: a panel under hurried, second and upright thumbs
  { const g = await sized(t, 844, 390, null), i = () => P(g, () => { const R = geo.story().rd; return R.wait ? R.wait.i : -1; }), [x, y] = [420, 200];
    await winOn(g, 2, 32); await toRun(g); await g.tap(x, y); await g.frames(3); t.eq('a tap before the words are in: nothing', await P(g, () => S.rd.t < S.rd.Q[0].at + S.rd.Q[0].hold), true); await waits(g); t.eq('it is still the first', await i(), 0);
    await g.stroke(300, 200, [[0, 0, 0], [6, 200, 20]]); await g.frames(3); t.eq('a stroke turns nothing', await i(), 0);
    await g.down(x, y, 1); await g.frames(1); await g.down(x + 60, y, 2); await g.frames(1); await g.up(x, y, 1); await g.frames(1); await g.up(x + 60, y, 2); await g.frames(3); await waits(g); t.eq('two fingers, the first lifted first: one panel', await i(), 1);
    await P(g, () => { E.save.set('readings', {}); return 1; });
    await turn(g, 390, 844); const u0 = await P(g, () => S.rd.w.u); await g.tap(195, 420); await g.frames(60); t.eq('upright: a tap turns nothing and the panel waits', await P(g, () => [S.rd.w && S.rd.Q.indexOf(S.rd.w.p), S.rd.w && S.rd.w.u]), [1, u0]); await turn(g, 844, 390); t.eq('turned back: the same panel, no pause', [await i(), await P(g, () => !!S.pause)], [1, false]);
    await g.down(x, y, 1); await g.frames(1); await g.down(x + 60, y, 2); await g.frames(1); await g.up(x + 60, y, 2); await g.frames(1); await g.up(x, y, 1); await g.frames(3); await waits(g); t.eq('two fingers, the second lifted first: one panel', await i(), 2);
    const B = await P(g, () => geo.dawnRects(E)); await g.down(B.again.x + 40, B.again.y + 20, 3); await g.frames(3); await g.up(B.again.x + 40, B.again.y + 20, 3); t.ok('the last turned over AGAIN\'s place: the night does not begin again', await ready(g) && await P(g, () => S.over));
    await g.tapRect(B.journey); await g.frames(3); t.eq('JOURNEY goes to the road', await P(g, () => E.sceneName), 'journey'); t.eq('no console errors', g.errors(), []); await g.close(); }
  // left alone, a long panel stays longer than a short one, and turns by itself; the friends' card comes after them
  { const g = await sized(t, 844, 390, null, { ...OPEN, friends: { ...OPEN.friends, offers: 0 } }); await winOn(g, 7, 0); await toRun(g); const l = (await rd(g)).long; t.ok('105 letters stay longer than 46', l[2] > l[1] + 3 && l[2] > 10 && l[2] < 11, JSON.stringify(l));
    let strip = false; for (let k = 0; k < 40 && (await P(g, () => !S.rd.done)); k++) { await g.frames(60); strip = strip || !!(await P(g, () => !S.rd.done && P.stripRects(E))); } t.ok('it turns by itself; no friends\' card before', await P(g, () => S.rd.done) && !strip);
    t.ok('then the friends\' card', await g.until(() => !!window.__engine.game.scenes.play.stripRects(window.__engine), 400)); await g.close(); }
  // a picture that does not come: its words alone
  { const g = await sized(t, 667, 375, null); await g.page.route('**/assets/pass-mercy-2.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'no' })); await winOn(g, 3, 32); await toRun(g); await turnAll(g, 1); await waits(g);
    t.eq('its words, no picture', await P(g, () => { const R = geo.story().rd; return [R.pics[1], R.boxes[1].pic, R.boxes[1].lines.length > 0]; }), [false, null, true]); t.eq('and placed', await placed(g), []); await g.close(); }
  // a masher from the dawn's first moment, on the middle and on both buttons' places: every panel in turn, none before its words are in
  { const g = await open(t, { w: 874, h: 402, safe: NOTCH }); await win(g, 2, 32); const B = await btns(g), n = await mash(g, over, { gap: 5, pts: [mid(B.again), [437, 200], mid(B.journey)], max: 6000 });
    t.ok('mashed: the panels end', n > 0, n); t.eq('mashed: all three came, in order', await trail(g), ['forest/mercy/0', 'forest/mercy/1', 'forest/mercy/2']); t.ok('mashed: none passed before its words were in', Object.values(await seen(g)).every((u) => u >= HOLD), JSON.stringify(await seen(g)));
    t.eq('mashed: still the same won dawn', await P(g, () => [E.sceneName, S.over]), ['play', true]); await g.close(); }
  // a finger resting from before the dawn, another tapping
  { const g = await open(t); await P(g, () => { geo.pickNight(2); E.setScene('play', { story: true }); return 1; }); await g.frames(6); await g.down(120, 300, 1); await g.frames(3); await end(g, -32); await begun(g);
    for (let i = 0; i < 3; i++) { t.ok(`a finger resting: panel ${i + 1} waits`, await waits(g)); await g.tap(420, 180, 2); await g.frames(3); }
    t.ok('a finger resting: the panels end', await g.until(over, 600)); await g.up(120, 300, 1); await g.frames(2); t.ok('a finger resting: the buttons wake', await ready(g)); await g.close(); }
  // a press begun on AGAIN's place while the last panel waits, held until the buttons are up, then lifted: nothing begins
  { const g = await open(t); await win(g, 2, 0); await begun(g); await waits(g); const [x, y] = mid((await btns(g)).again); await g.tap(420, 180); await g.frames(4); await g.down(x, y, 4); await ready(g); await g.up(x, y, 4); await g.frames(4);
    t.eq('a finger down on AGAIN before it woke, lifted after: the dawn stays', await P(g, () => [E.sceneName, S.over]), ['play', true]); await g.close(); }
  // upright between two panels; the phone turned with a finger down
  { const g = await open(t); await win(g, 2, 32); await begun(g); await turnAll(g, 1); await g.frames(5); await turn(g, 390, 844); for (let k = 0; k < 6; k++) { await g.tap(195, 500); await g.frames(5); } await g.frames(900); await turn(g, 844, 390);
    t.ok('upright between two, tapped and left 15 s: the next one waits for him', await waits(g)); t.eq('it is the second', await at(g), 1);
    await g.down(420, 200, 1); await turn(g, 390, 844); await g.up(195, 400, 1); await g.frames(3); await g.down(195, 400, 2); await turn(g, 844, 390); await g.up(420, 200, 2); await g.frames(3);
    t.eq('fingers across the turn: still the second panel', await at(g), 1); await turnAll(g, 2); t.ok('fingers across the turn: the buttons wake', await ready(g)); await g.close(); }
  // the page hidden before the panels (the night's pause, and they come after RESUME), and on a panel with a finger down
  { const g = await open(t); await win(g, 2, 32); await g.frames(20); t.eq('before the panels', await P(g, () => [!!S.rd, S.rd.on]), [true, false]); await hide(g, true); await g.frames(3); await hide(g, false); await g.frames(10);
    if (await P(g, () => !!S.pause)) { const r = await P(g, () => geo.pauseRows(E).find((q) => q.k === 'resume')); await g.tapRect(r.r || r); await g.frames(3); }
    t.eq('hidden before the panels: resumed', await P(g, () => !!S.pause), false); t.ok('hidden before the panels: they come', await begun(g));
    await waits(g); await g.down(420, 200, 1); await g.frames(1); await hide(g, true); await g.frames(2); await hide(g, false); await g.frames(2); await g.up(420, 200, 1); await g.frames(3);
    t.eq('hidden on a panel with a finger down: no pause', await P(g, () => !!S.pause), false); const i = await at(g); await turnAll(g, 3 - Math.max(0, i)); t.ok('hidden: the buttons wake', await ready(g)); t.eq('hidden: all three were seen', (await trail(g)).length, 3); await g.close(); }
  // the first dawn's long scene under two fingers, upright, hidden and mashing: every one of its nineteen, none before its words are in
  { const g = await open(t, { data: { ...VET, dawnSeen: false, roadSeen: [], linesSeen: [1], readings: {} } }); await win(g, 1, 0); const pts = [[420, 200], [760, 350], [90, 350], [20, 20], [820, 20]], done = () => window.__engine.game.scenes.play.state.dawn.sc.done; let k = 0;
    for (; k < 1500 && !(await g.ev(done)); k++) { const [x, y] = pts[k % 5]; if (k % 9 === 4) { await g.down(x, y, 1); await g.down(x + 5, y, 2); await g.frames(2); await g.up(x, y, 1); await g.up(x + 5, y, 2); } else await g.tap(x, y); await g.frames(3);
      if (k % 40 === 20) { await turn(g, 390, 844); await g.tap(100, 100); await g.frames(30); await turn(g, 844, 390); } if (k % 40 === 35) { await hide(g, true); await g.frames(2); await hide(g, false); } }
    t.ok('the first dawn, mishandled throughout: it ends', await g.ev(done), k); t.eq('all nineteen in order', await trail(g), Array.from({ length: 19 }, (_, i) => `scene/${i}`)); t.ok('none passed before its words were in', Object.values(await seen(g)).every((u) => u >= HOLD));
    t.eq('no pause over it', await P(g, () => !!S.pause), false); t.ok('the buttons wake', await ready(g)); await g.close(); }
  // the game closed on a panel and opened again: the seal kept, the panels come the next time and then no more
  { const g = await open(t); await win(g, 2, 32); await begun(g); await turnAll(g, 1); await waits(g); const data = (await stored(g)).data; t.ok('closed on the second panel: the night\'s seal is kept', !!data.nights[2].seals.void); t.eq('no console errors', g.errors(), []); await g.close();
    const q = await open(t, { data }); await win(q, 2, 32); t.ok('won so again: they come from the first', await begun(q) && await waits(q) && (await at(q)) === 0); await turnAll(q, 3); await ready(q); await win(q, 2, 32); await q.frames(5); t.eq('and then no more', await rd(q), null); await q.close(); }
}
