// v0.44, the dawn's small card: when it offers itself and how often, across AGAIN, JOURNEY and a reload; its place on every night; touches
// meant for a dawn's scene; two fingers; upright, hidden, cancelled. Real taps; set up directly: the save, the night, no waves, the clock
// run down (and for a lost night one heart and a man in range).
import { P, mid, open, friends, scene, card, press, dawn, endNight, up, strip, btns, again, journey, stored, turn, hide, share, SEEN } from './_friends-kit.mjs';
import { put, cut } from './_kit.mjs';
import { toNight1 } from './_lesson-kit.mjs';
const count = async (g) => { const f = await friends(g); return f && [f.offers, f.refused, f.answered]; };
const overlap = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;

export default async function (t) {
  // a newcomer: the title, the lesson (skipped by its button), night 1, its first dawn's long scene tapped all through where the stars will be
  for (const [w, h] of [[874, 402], [667, 375]]) { const T = `${w}x${h} newcomer`;
    const g = await open(t, { w, h, data: null }); t.eq(`${T}: nothing kept before he has played`, await friends(g), null);
    await toNight1(g); const first = await P(g, () => [E.sceneName, !!(S && S.lesson)]);
    t.eq(`${T}: the title, the road, his hermitage lead to the lesson, as before`, first, ['play', true]);
    t.eq(`${T}: no card in the lesson`, await strip(g), null);
    await g.frames(60); await g.tap(w - 46, 28); await g.frames(5); t.ok(`${T}: skipped, night 1 begins`, await P(g, () => E.sceneName === 'play' && !S.lesson));
    await g.frames(30); await endNight(g);
    let early = null, began = null, sc = 0; const spots = await P(g, () => { const R = geo.dawnRects(E).journey; return [[R.x + 30, R.y - 30], [R.x + 160, R.y - 30], [R.x + 200, R.y - 62]].map(([x, y], i) => [x, E.safe.top + [54, 54, 24][i]]); });
    for (let i = 0; i < 1100; i++) {
      const s = await P(g, () => ({ sc: !!(S.dawn && S.dawn.sc && !S.dawn.sc.done), strip: !!P.stripRects(E), ready: S.over && S.now - S.overAt > 0.45, note: !!S.memNote }));
      if (s.sc) sc++; if (s.strip) { began = [i, s.note, s.ready]; break; }
      if (i % 3 === 0) { const [x, y] = spots[(i / 3) % 3]; await g.tap(x, y); } else await g.frames(4);
      const f = await friends(g); if (f && (f.stars || f.answered || f.refused)) { early = [i, f]; break; }
    }
    t.ok(`${T}: the scene ran, the taps through it reached no star, and the card came after the buttons and the memory's notice`, sc > 3 && !early && began && !began[1] && began[2], JSON.stringify({ sc, early, began }));
    await g.frames(100);
    t.eq(`${T}: offered once`, await count(g), [1, 0, false]); t.eq(`${T}: no console errors`, g.errors(), []); await g.close();
  }
  // the count: untouched and AGAIN; a reload; "not now"; never a third
  { let g = await open(t); await dawn(g, 2); t.ok('first won dawn: offered', !!(await strip(g))); await again(g); t.eq('untouched, AGAIN goes again', [await scene(g), await strip(g), await card(g)], ['play', null, null]);
    let raw = await stored(g); await g.close(); g = await open(t, { raw }); await dawn(g, 3); t.ok('second, after a reload: offered', !!(await strip(g)));
    await g.tapRect((await strip(g)).notnow); await g.frames(3); t.eq('"not now" folds it away, the dawn stays', [await strip(g), await scene(g), await P(g, () => S.over)], [null, 'play', true]); t.eq('counted', await count(g), [2, 1, false]);
    await again(g); await endNight(g); await up(g); t.eq('third won dawn: not offered', await strip(g), null); await journey(g); t.eq('JOURNEY goes to the road', await scene(g), 'journey');
    raw = await stored(g); await g.close(); g = await open(t, { raw }); await dawn(g, 6); t.eq('nor after another reload', [await strip(g), await count(g)], [null, [2, 1, false]]); await g.close(); }
  // "not now" on the first, then a later one; AGAIN pressed on the very first frame it can be
  { const g = await open(t); await dawn(g, 1); await g.tapRect((await strip(g)).notnow); await g.frames(2); await again(g); await endNight(g); await up(g); t.ok('"not now" once: offered at the next won dawn', !!(await strip(g))); await g.close(); }
  // an impatient thumb: taps on AGAIN's place from the dawn's first frame, two nights running
  { const g = await open(t); let shown = 0;
    for (let k = 0; k < 2; k++) { if (k) await endNight(g); else await dawn(g, 2, false); const [x, y] = mid((await btns(g)).again); for (let n = 0; n < 2000; n++) { await g.tap(x, y); if (await strip(g)) shown++; if (await P(g, () => !S.over)) break; } }
    const c = await count(g); await endNight(g); await up(g);
    t.ok('tapping straight through two dawns does not use up both offers before the card could be read', !(c[0] === 2 && shown < 30) && !!(await strip(g)), `offers ${JSON.stringify(c)}, tap rounds with the card up ${shown}`); await g.close(); }
  // v0.45: night 4 won on mercy: the road's panels tapped all through where the stars will be
  { const g = await open(t); await P(g, () => { geo.pickNight(4); E.setScene('play', { story: true }); return 1; }); await g.frames(2); await P(g, () => { S.bal = 40; return 1; }); await endNight(g); const B = (await btns(g)).journey; let p4 = 0, bad = null, k = 0;
    for (; k < 900 && !(await strip(g)); k++) { if (await P(g, () => !!(S.rd && S.rd.on))) p4++; await g.tap(B.x + [30, 160, 200][k % 3], B.y - [30, 30, 62][k % 3]); if (await card(g)) { bad = k; break; } await g.frames(3); }
    t.ok('a dawn\'s three panels, tapped all through where the stars will be: no answer given, then the card', p4 > 3 && bad == null && !!(await strip(g)) && (await friends(g)).stars === 0, JSON.stringify({ p4, bad, k })); await g.close(); }
  // SEND IT over a dawn with no share sheet
  { const g = await open(t); await share(g, 'none'); await dawn(g, 2); await g.tapRect((await strip(g)).star4); await g.frames(2); await press(g, 'send'); await g.frames(3); const on = await scene(g); await g.frames(120); await g.tapRect(await P(g, () => E.scene.back)); await g.frames(2);
    t.eq('SEND IT at the dawn, no share sheet: the copy panel, and Back returns to question 1 over the dawn', [on, await scene(g), (await card(g)).level, (await card(g)).stars], ['__export', 'play', 'q1', 4]); await press(g, 'back'); await g.frames(2); await again(g); t.ok('and the dawn\'s AGAIN works after it', await P(g, () => !S.over)); await g.close(); }
  // notched phones' insets and a browser tab's shorter page (set by hand): on every night the card meets nothing of the dawn's
  const notch = { top: 0, left: 62, right: 62, bottom: 20 }, places = [...[1, 2, 3, 4, 5, 6, 7].map((n) => [874, 402, notch, n]), [844, 390, { top: 0, left: 47, right: 47, bottom: 21 }, 1], [844, 390, { top: 0, left: 47, right: 47, bottom: 21 }, 5], [667, 375, null, 2], [667, 375, null, 5], [667, 375, null, 7], [874, 340, { top: 0, left: 62, right: 62, bottom: 0 }, 2]];
  for (const [w, h, safe, n] of places) {
    const g = await open(t, { w, h, data: { ...SEEN, untouchedSeen: false, bloodlessSeen: false } }); if (safe) await P(g, () => { E._safe = arg; return 1; }, safe);
    await P(g, () => { geo.pickNight(arg); E.setScene('play'); return 1; }, n); await g.frames(2);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.kneel = null; S.inv = 99; return 1; });
    const fid = await put(g, { kit: 'slash', dx: -110 }), hd = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), fid); await cut(g, hd, Math.PI / 2 + 0.5, 70); await g.frames(30); // one real disarm: the bloodless moon and its flowers
    await P(g, () => { S.bal = 99; S.kills = 0; S.disarms = 28; S.fighters = []; S.shots = []; S.clock = 0.02; return 1; }); await up(g); await g.frames(150);
    const bad = await P(g, () => {
      const D = S.dawn, T = E.game.TUNING, gate = arg === 5, rx = gate ? T.place.gate.rx : T.stage.ronin, fy = gate ? T.place.gate.crane : T.ending.crane, R = P.stripRects(E), B = geo.dawnRects(E);
      if (!R) return ['no card'];
      const scr = (x0, y0, x1, y1) => { const a = geo.toScreen(x0, y0), b = geo.toScreen(x1, y1); return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y }; };
      const q = R.paper, mine = { x: q.x - 4, y: q.y - 5, w: q.w + 8, h: q.h + 10 }, hit = (a) => a.x < mine.x + mine.w && mine.x < a.x + a.w && a.y < mine.y + mine.h && mine.y < a.y + a.h;
      const things = { him: scr(rx - 50, T.stage.ground + fy - 140, rx + 70, T.stage.ground + fy), again: B.again, journey: B.journey, seal: geo.sealRect(E) };
      (D.boxes || []).forEach((b, i) => { things['words' + i] = scr(...b); }); (D.markBoxes || []).forEach((b, i) => { things['mark' + i] = scr(...b); });
      (D.ink.full || []).forEach((I, i) => I.P.forEach((p, j) => { things[`ink${i}.${j}`] = scr(p.x - p.w / 2, p.y - p.w / 2, p.x + p.w / 2, p.y + p.w / 2); }));
      const out = Object.entries(things).filter(([, r]) => r && hit(r));
      if (!(D.boxes || []).length || !(D.ink.full || []).length || !(D.markBoxes || []).length) out.push(['nothing to measure']);
      const s = E.safe; if (mine.x < s.left || mine.y < s.top || mine.x + mine.w > E.w - s.right || mine.y + mine.h > E.h - s.bottom) out.push(['outside the safe area', q]);
      return out.slice(0, 5);
    }, n);
    t.eq(`${w}x${h}${safe ? ' notched' : ''}, night ${n}: the card is up, inside the safe area, over no word, mark, stroke, him, seal or button`, bad, []);
    await g.close();
  }
  // an offer counts only once the card has been fully drawn for a second: left sooner, nothing is counted
  { const g = await open(t); await dawn(g, 2, false); await g.until(() => !!window.__engine.game.scenes.play.stripRects(window.__engine), 4000); await g.frames(60);
    t.eq('the card up a second (its fade included): nothing counted yet', await count(g), [0, 0, false]); await again(g); await endNight(g);
    await g.until(() => !!window.__engine.game.scenes.play.stripRects(window.__engine), 4000); await g.frames(100); t.eq('left, then up well over a second: one offer', await count(g), [1, 0, false]); await g.close(); }
  // an answer from the dawn
  for (const n of [1, 5]) { const g = await open(t, { w: 667, h: 375 }); await dawn(g, 5); const R = await strip(g); await g.tapRect(R['star' + n]); await g.frames(2);
    const c = await card(g); t.eq(`star ${n} at the dawn: question 1 with ${n}`, [c.level, c.stars, await count(g)], ['q1', n, [1, 0, true]]);
    await g.tapRect((await btns(g)).again); await g.frames(2); t.ok('the dawn\'s AGAIN beneath takes no touch', await P(g, () => S.over && E.sceneName === 'play'));
    if (!(await card(g))) t.ok('the card still up', false); else { if (n === 1) { for (const id of ['skip', 'skip', 'skip', 'done']) await press(g, id); } else await press(g, 'back'); } await g.frames(3);
    t.eq('left, the dawn is there with no card on it', [await card(g), await strip(g), await P(g, () => S.over)], [null, null, true]); await again(g); t.ok('and AGAIN works', await P(g, () => !S.over));
    await endNight(g); await up(g); t.eq('after an answer: never offered', await strip(g), null); await g.close(); }
  // a slide, a cancel, two fingers in both orders
  { const g = await open(t); await dawn(g, 4); const R = await strip(g), B = await btns(g), s3 = mid(R.star3), s4 = mid(R.star4), ag = mid(B.again), jo = mid(B.journey);
    await g.down(...s3); await g.frames(1); await g.move(...s4); await g.up(...s4); await g.frames(2); t.eq('from one star to another: nothing', [await card(g), !!(await strip(g)), await count(g)], [null, true, [1, 0, false]]);
    await g.down(...s3); await g.frames(1); await g.ev(([x, y]) => window.__replay.fire('cancel', x, y, 7), s3); await g.frames(2); t.eq('a cancelled touch: nothing', [await card(g), !!(await strip(g))], [null, true]);
    await g.down(...s3); await g.frames(1); await g.up(s3[0], s3[1] - 90); await g.frames(1); t.eq('lifted off the card: nothing', await card(g), null);
    await g.down(...s3, 1); await g.down(...ag, 2); await g.frames(1); await g.up(...ag, 2); await g.frames(2); t.ok('a star held, AGAIN tapped by a second finger: nothing', await P(g, () => S.over && E.sceneName === 'play')); await g.up(s3[0], s3[1] - 90, 1); await g.frames(1);
    await turn(g, 402, 874); await g.tap(200, 780); await g.tap(120, 700); await turn(g, 874, 402); t.eq('upright and back: the card where it was, nothing taken', [await card(g), !!(await strip(g)), await count(g)], [null, true, [1, 0, false]]);
    await g.down(...s3); await g.frames(1); await hide(g, true); await hide(g, false); await g.frames(2); await g.up(...s3); await g.frames(2); t.eq('hidden under a finger: that touch is over', [await card(g), !!(await strip(g))], [null, true]);
    await g.down(...jo, 1); await g.down(...s3, 2); await g.frames(1); await g.up(...s3, 2); await g.frames(1); t.eq('JOURNEY held, a star tapped by a second finger: no answer', await card(g), null); await g.up(...jo, 1); await g.frames(2); t.eq('and JOURNEY, lifted last, goes', await scene(g), 'journey'); await g.close(); }
  { const g = await open(t); await dawn(g, 4); const R = await strip(g), B = await btns(g), s3 = mid(R.star3), ag = mid(B.again);
    await g.down(...ag, 1); await g.down(...s3, 2); await g.frames(1); await g.up(...ag, 1); await g.frames(1); t.ok('AGAIN lifted first goes', await P(g, () => !S.over)); await g.up(...s3, 2); await g.frames(2); t.eq('and the star\'s finger lifted into the new night answers nothing', [await card(g), await count(g)], [null, [1, 0, false]]); await g.close(); }
  { const g = await open(t); await dawn(g, 4); const R = await strip(g), B = await btns(g), s3 = mid(R.star3), ag = mid(B.again);
    await g.down(...s3, 1); await g.down(...ag, 2); await g.frames(1); await g.up(...s3, 1); await g.frames(1); t.eq('the star lifted first: question 1', (await card(g)).level, 'q1'); await g.up(...ag, 2); await g.frames(1); t.ok('the second finger lifts to nothing', !!(await card(g)) && await P(g, () => S.over)); await press(g, 'back'); await g.frames(2); await again(g); t.ok('and AGAIN is not stuck', await P(g, () => !S.over)); await g.close(); }
  // a lost night
  { const g = await open(t); await P(g, () => { geo.pickNight(2); E.setScene('play'); return 1; }); await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.kneel = null; S.inv = 0; S.lives = 1; return 1; }); await g.frames(2); await put(g, { kit: 'slash', dx: 80, move: true });
    const over = await g.until(() => window.__engine.game.scenes.play.state.over, 1500); await up(g); await g.frames(60); t.eq('a lost night: no card, none counted', [over, await P(g, () => S.dawn && !!S.dawn.lost), await strip(g), await friends(g).then((f) => f.offers)], [true, true, null, 0]); await again(g); await endNight(g); await up(g); t.ok('the next, won: offered', !!(await strip(g))); await g.close(); }
  // the seal's card opened over the dawn, with a star's place under the finger that closes it
  { const g = await open(t); await dawn(g, 2); const R = await strip(g); await g.tapRect(await P(g, () => geo.sealRect(E))); await g.frames(3); const on = await P(g, () => !!S.card); await g.tapRect(R.star2); await g.frames(2); t.eq('the seven seals over the dawn: the closing touch is not a star', [on, await P(g, () => !!S.card), await card(g)], [true, false, null]); await g.close(); }
  // its touches: 44 px, apart, the stars inside the paper, over neither button; its bare paper does nothing
  for (const [w, h] of [[874, 402], [844, 390], [667, 375]]) { const g = await open(t, { w, h }); await dawn(g, 2);
    const R = await strip(g), B = await btns(g), parts = [R.star1, R.star2, R.star3, R.star4, R.star5, R.notnow];
    t.ok(`${w}x${h}: the card's touches are 44 px, none over another, the stars' inside the paper, over neither AGAIN nor JOURNEY`, parts.every((r) => r.w >= 44 && r.h >= 44 && r.x >= R.paper.x && r.x + r.w <= R.paper.x + R.paper.w) && parts.slice(0, 5).every((r) => r.y >= R.paper.y && r.y + r.h <= R.paper.y + R.paper.h) && parts.every((r, i) => parts.every((q, j) => i === j || !overlap(r, q))) && !overlap(R.paper, B.again) && !overlap(R.paper, B.journey), JSON.stringify({ R, B }));
    await g.tap(R.paper.x + 12, R.paper.y + 10); await g.frames(3); t.ok(`${w}x${h}: its bare paper does nothing`, !!(await strip(g)) && (await scene(g)) === 'play' && !(await card(g)));
    await g.close(); }
}
