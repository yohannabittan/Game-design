// v0.45 (prd-v0.45.md, acceptance 5, 8, 11): where no panel comes (night 4's fallen sword, a lost night, a bare entry), and a panel under hurried,
// second and upright thumbs, left alone, and without its picture. Set up directly as in story45.mjs.
import { P, OPEN, sized, winOn, rd, toRun, waits, ready, turnAll, placed } from './_story45-kit.mjs';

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
    const { turn } = await import('./_verify-v72-kit.mjs'); await turn(g, 390, 844); const u0 = await P(g, () => S.rd.w.u); await g.tap(195, 420); await g.frames(60); t.eq('upright: a tap turns nothing and the panel waits', await P(g, () => [S.rd.w && S.rd.Q.indexOf(S.rd.w.p), S.rd.w && S.rd.w.u]), [1, u0]); await turn(g, 844, 390); t.eq('turned back: the same panel, no pause', [await i(), await P(g, () => !!S.pause)], [1, false]);
    await g.down(x, y, 1); await g.frames(1); await g.down(x + 60, y, 2); await g.frames(1); await g.up(x + 60, y, 2); await g.frames(1); await g.up(x, y, 1); await g.frames(3); await waits(g); t.eq('two fingers, the second lifted first: one panel', await i(), 2);
    const B = await P(g, () => geo.dawnRects(E)); await g.down(B.again.x + 40, B.again.y + 20, 3); await g.frames(3); await g.up(B.again.x + 40, B.again.y + 20, 3); t.ok('the last turned over AGAIN\'s place: the night does not begin again', await ready(g) && await P(g, () => S.over));
    await g.tapRect(B.journey); await g.frames(3); t.eq('JOURNEY goes to the road', await P(g, () => E.sceneName), 'journey'); t.eq('no console errors', g.errors(), []); await g.close(); }
  // left alone, a long panel stays longer than a short one, and turns by itself; the friends' card comes after them
  { const g = await sized(t, 844, 390, null, { ...OPEN, friends: { ...OPEN.friends, offers: 0 } }); await winOn(g, 7, 0); await toRun(g); const l = (await rd(g)).long[0]; t.ok('255 letters stay 20 s or more', l > 20 && l < 25, l);
    let strip = false; for (let k = 0; k < 40 && (await P(g, () => !S.rd.done)); k++) { await g.frames(60); strip = strip || !!(await P(g, () => !S.rd.done && P.stripRects(E))); } t.ok('it turns by itself; no friends\' card before', await P(g, () => S.rd.done) && !strip);
    t.ok('then the friends\' card', await g.until(() => !!window.__engine.game.scenes.play.stripRects(window.__engine), 400)); await g.close(); }
  // a picture that does not come: its words alone
  { const g = await sized(t, 667, 375, null); await g.page.route('**/assets/pass-mercy-2.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'no' })); await winOn(g, 3, 32); await toRun(g); await turnAll(g, 1); await waits(g);
    t.eq('its words, no picture', await P(g, () => { const R = geo.story().rd; return [R.pics[1], R.boxes[1].pic, R.boxes[1].lines.length > 0]; }), [false, null, true]); t.eq('and placed', await placed(g), []); await g.close(); }
}
