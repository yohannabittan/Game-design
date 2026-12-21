// v0.16, memories earned and kept (prd-v0.16.md, acceptance 2 to 5), with real taps through the input path. A fresh save: every scroll tied;
// night 1's first dawn: A MEMORY RETURNS under the count lines, then stop 1's scroll open, glowing once on the road; the forest: its painting,
// the notice above him, its scroll open. A tap on an earned scroll plays it over the road (taps move on, back leaves, no night, he stays); a
// tied one only shakes; the moons and seals still work at every stop at 667x375. The crest's moment: the notice at the top. A version-8 or 9
// save has earned what it saw. With a memory's paintings blocked, it plays what it has, or nothing. The title's count.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
// the PRD's stops (ground points on the 1903 x 402 scroll, its height the screen's); a stop's moon 98 above; its seals' middle 65 right and 12 up;
// its scrolls: the first 74 right and 80 up, the next 48 further right each (stop 4 keeps three: the road down, the crest, his students)
const AT = [[172, 321], [378, 361], [548, 302], [935, 347]];
const KEPT = [['twenty'], ['forest'], ['pass'], ['down', 'crest', 'students']];
const scr = (i, j) => [AT[i][0] + 74 + 48 * j, AT[i][1] - 80];
const moon = (i) => [AT[i][0], AT[i][1] - 98];
const seals = (i) => [AT[i][0] + 65, AT[i][1] - 12];
const sc = (g) => g.ev(() => window.__engine.sceneName);
const R = (g) => P(g, () => J.road());
const M = (g) => P(g, () => J.mems());
const got = async (g) => (await M(g)).list.filter((m) => m.got).map((m) => m.key);
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
async function open(t, { w = 844, h = 390, save = { lessonDone: true }, raw, block } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, save: raw ? undefined : save, raw });
  if (block) { await g.page.route(`**/assets/{${block.join(',')}}.webp`, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  await ready(g); await g.frames(10);
  return g;
}
const title = async (g) => { await g.tap(g.w / 2, g.h / 2); await g.frames(30); };
// a road point on the screen, the road first slid by a real drag until it is well in view
async function at(g, p) {
  for (let k = 0; k < 6; k++) {
    const x = (p[0] - (await R(g)).off) * g.h / 402;
    if (x > 70 && x < g.w - 70) break;
    const dx = x < 70 ? g.w * 0.45 : -g.w * 0.45; await g.stroke(g.w / 2, g.h * 0.15, [[0, 0, 0], [20, dx, 0], [32, dx, 0]]); await g.frames(10);
  }
  return [(p[0] - (await R(g)).off) * g.h / 402, p[1] * g.h / 402];
}
// the title's count: what the menu drew under RONIN
const shown = (g) => g.ev(() => window.__engine.game.scenes.menu.shown);

export default async function (t) {
  // 2: a fresh save, through night 1's first dawn and the forest
  let g = await open(t, { save: { lessonDone: true } });
  t.eq('fresh save: the title shows no count', await shown(g), 0);
  await title(g);
  t.eq('fresh save: no memory earned, every scroll tied', await got(g), []);
  await g.ev(() => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(1); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.kneel = null; });
  await g.frames(20); await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
  t.ok('night 1 cleared: its first dawn plays the whole scene', await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.sc && !S.dawn.sc.short; }, 600));
  let note = null; // v0.28: untouched, each panel of the past waits about 7 s, so the wait for the notice is longer
  for (let i = 0; i < 8000 && !note; i += 30) { await g.frames(30); const s = await P(g, () => ({ ...geo.story(), text: S.dawn.t >= S.dawn.textAt })); if (s.note && s.note.t > 0) note = { ...s.note, text: s.text }; }
  t.ok('when the scene is over, A MEMORY RETURNS for Twenty years ago, at dawn, once the count lines are in', note && note.key === 'twenty' && note.where === 'dawn' && note.text, JSON.stringify(note));
  await g.frames(150);
  t.ok('the notice is gone after about two seconds', !(await P(g, () => geo.story())).note);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn.t > S.dawn.readyAt + 0.5; }, 900);
  for (let i = 0; i < 3 && (await sc(g)) === 'play'; i++) { await g.tapRect(await P(g, () => P.menuRect(E))); await g.frames(4); }
  await g.frames(2);
  let m = await M(g);
  t.ok('back on the road: stop 1\'s scroll is earned and glows, the glow no longer owed', m.list[0].got && m.list[0].glow != null && !m.owed.includes('twenty'), JSON.stringify(m));
  await g.frames(130); m = await M(g);
  t.ok('it glows once (about 1.8 s) and is still', m.list[0].glow == null, JSON.stringify(m.list[0]));
  let [x, y] = await at(g, moon(1)); await g.tap(x, y);
  t.ok('the forest: the walk, then its painting', await g.until(() => !!window.__engine.game.scenes.journey.road().show, 600));
  t.ok('after the painting: A MEMORY RETURNS for the forest, above him on the road', await g.until(() => { const n = window.__engine.game.scenes.journey.mems().note; return n && n.t > 0.5; }, 300) && (await M(g)).note.key === 'forest' && (await sc(g)) === 'journey');
  t.eq('the forest\'s scroll is open (earned)', await got(g), ['twenty', 'forest']);
  t.ok('then night 2 begins', await g.until(() => window.__engine.sceneName === 'play', 200) && (await P(g, () => S.night.id)) === 2);
  await g.ev(() => window.__engine.setScene('journey')); await g.frames(30);
  m = await M(g);
  t.ok('back on the road the forest\'s scroll does not glow again (it was shown at its notice); twenty\'s neither', m.list.every((q) => q.glow == null) && !m.owed.length, JSON.stringify(m));
  t.eq('the road: no console errors', g.errors(), []);
  await g.close();

  // 3: watched again, at both sizes: taps move it on, back leaves; a tied scroll shakes; the moon and the seals still work at every stop
  const SOME = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3], last: 2, nights: { 1: { best: 900, seals: { fire: 'sword' } }, 2: { best: 400, seals: { earth: 'earth' } } } };
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`;
    g = await open(t, { w, h, save: SOME }); await title(g);
    const r0 = await R(g);
    [x, y] = await at(g, scr(0, 0)); await g.tap(x, y); await g.frames(5);
    m = await M(g);
    t.ok(`${tag}: a tap on stop 1's scroll plays Twenty years ago over the road: its thirteen panels and the face, no sword, no candle`, m.play && m.play.key === 'twenty' && m.play.n === 14 && m.play.L[0] === 'past-master' && m.play.L.at(-1) === 'face' && (await sc(g)) === 'journey', JSON.stringify(m.play));
    await g.frames(60);
    for (let i = 0; i < 3; i++) { await g.tap(w * 0.6, h * 0.55); await g.frames(20); }
    m = await M(g); const r1 = await R(g);
    t.ok(`${tag}: three taps move it on three panels; no night begins, he does not move`, m.play && m.play.i === 3 && (await sc(g)) === 'journey' && !r1.walk && r1.last === r0.last, JSON.stringify({ p: m.play, r1 }));
    await g.tap(41, 34); await g.frames(2);
    t.ok(`${tag}: back leaves the memory at once, to the road as it was`, !(await M(g)).play && (await sc(g)) === 'journey' && !(await R(g)).walk, '');
    // left alone: the forest's one painting, then the road again
    [x, y] = await at(g, scr(1, 0)); await g.tap(x, y); await g.frames(2);
    t.ok(`${tag}: the forest's scroll plays its painting`, (await M(g)).play?.L.join() === 'past-road-2');
    t.ok(`${tag}: left alone it ends by itself in about four seconds, the road as it was`, await g.until(() => !window.__engine.game.scenes.journey.mems().play, 300) && (await sc(g)) === 'journey' && !(await R(g)).walk);
    // a tied scroll (stop 4's three: none earned here)
    for (let j = 0; j < 3; j++) {
      [x, y] = await at(g, scr(3, j)); await g.tap(x, y); await g.frames(2);
      m = await M(g);
      t.ok(`${tag}: a tap on stop 4's tied scroll ${KEPT[3][j]} only shakes it`, !m.play && m.list.find((q) => q.key === KEPT[3][j]).shake != null && (await sc(g)) === 'journey' && !(await R(g)).walk, JSON.stringify(m));
      await g.frames(30);
    }
    // every scroll, its edge nearest the moon (20 px in from the middle), and its far edge: never the night
    for (let i = 0; i < 4; i++) for (let j = 0; j < KEPT[i].length; j++) for (const dx of [-20, 20, 0]) {
      [x, y] = await at(g, scr(i, j)); await g.tap(x + dx, y); await g.frames(2);
      const q = await M(g), r = await R(g);
      t.ok(`${tag}: stop ${i + 1}'s scroll ${KEPT[i][j]}, ${dx} px from its middle, is the scroll (no walk, no night)`, (await sc(g)) === 'journey' && !r.walk && (q.play ? q.play.key === KEPT[i][j] : q.list.find((z) => z.key === KEPT[i][j]).shake != null), JSON.stringify({ q, r }));
      if (q.play) { await g.tap(41, 34); await g.frames(2); }
      await g.frames(25);
    }
    // the seals still open the card, and the moon still starts the night, at every stop
    for (let i = 0; i < 4; i++) {
      [x, y] = await at(g, seals(i)); await g.tap(x, y); await g.frames(2);
      t.eq(`${tag}: stop ${i + 1}'s seals open the card of the seven`, await P(g, () => geo.jCard()), i + 1);
      await g.tap(w / 2, h / 2); await g.frames(4);
      [x, y] = await at(g, moon(i)); await g.tap(x, y); await g.frames(2);
      const r = await R(g);
      t.ok(`${tag}: stop ${i + 1}'s moon starts its night (he walks there, or it begins)`, ((await sc(g)) === 'play' && (await P(g, () => S.night.id)) === i + 1) || (r.walk && r.walk.to === i), JSON.stringify(r));
      await g.ev(() => window.__engine.setScene('journey')); await g.frames(30);
    }
    t.eq(`${tag}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 2 (the crest): night 4 the player's way, a real stroke through a swordsman's hand: after the moment, the notice at the top
  g = await open(t, { save: { lessonDone: true, last: 4 } }); await title(g);
  [x, y] = await at(g, moon(3)); await g.tap(x, y);
  await g.until(() => window.__engine.sceneName === 'play', 900); await g.frames(2);
  await P(g, () => { S.line = null; S.waves = []; S.pending = []; S.wtimer = 1e9; return 1; });
  const { put } = await import('./_kit.mjs');
  const id = await put(g, { kit: 'slash', dx: 120 }); await g.frames(40);
  const hd = await P(g, () => geo.handW(S.fighters.find((f) => f.id === arg)), id);
  const v = await P(g, () => ({ a: geo.toScreen(arg[0] - 30, arg[1] - 40), b: geo.toScreen(arg[0] + 30, arg[1] + 40) }), hd);
  await g.stroke(v.a.x, v.a.y, [[0, 0, 0], [4, v.b.x - v.a.x, v.b.y - v.a.y], [7, v.b.x - v.a.x, v.b.y - v.a.y]]);
  t.ok('the crest\'s moment comes', await g.until(() => { const S = window.__engine.game.scenes.play.state; return !!S.crest && S.crest.t >= 0; }, 600));
  t.ok('as it ends, A MEMORY RETURNS for the crest, at the top, while the fight\'s grace lasts', await g.until(() => !!window.__engine.game.scenes.play.state.memNote, 600) && JSON.stringify(await P(g, () => [geo.story().note.key, geo.story().note.where, S.crestDone, S.inv > 1])) === '["crest","top",true,true]');
  t.ok('a moment that finished leaves no notice owed (only the glow)', JSON.stringify(await P(g, () => E.save.get('memGlow'))) === '["crest"]', '');
  await g.tapRect(await P(g, () => geo.pauseRect(E))); await g.frames(2); await g.tapRect((await P(g, () => geo.pauseRows(E)))[2]); await g.frames(10);
  m = await M(g);
  t.ok('back on the road: the crest\'s scroll at stop 4 is earned and glows once', (await sc(g)) === 'journey' && m.list.find((q) => q.key === 'crest').got && m.list.find((q) => q.key === 'crest').glow != null, JSON.stringify(m));
  [x, y] = await at(g, scr(3, 1)); await g.tap(x, y); await g.frames(2);
  t.ok('v0.22: with its painting shipped, the crest replays past-crest', (await M(g)).play?.L.join() === 'past-crest');
  t.eq('the crest: no console errors', g.errors(), []);
  await g.close();

  // 2b (v0.16.1): the crest's memory is owed from the moment its moment begins: an app killed in those seconds shows the notice, once, with the glow
  g = await open(t, { save: { lessonDone: true, last: 4, roadSeen: [4] } }); await title(g);
  [x, y] = await at(g, moon(3)); await g.tap(x, y);
  await g.until(() => window.__engine.sceneName === 'play', 900); await g.frames(2);
  await P(g, () => { S.line = null; S.waves = []; S.pending = []; S.wtimer = 1e9; return 1; });
  const kit = await import('./_kit.mjs');
  const id2 = await kit.put(g, { kit: 'slash', dx: 120 }); await g.frames(40);
  const hd2 = await P(g, () => geo.handW(S.fighters.find((f) => f.id === arg)), id2);
  const v2 = await P(g, () => ({ a: geo.toScreen(arg[0] - 30, arg[1] - 40), b: geo.toScreen(arg[0] + 30, arg[1] + 40) }), hd2);
  await g.stroke(v2.a.x, v2.a.y, [[0, 0, 0], [4, v2.b.x - v2.a.x, v2.b.y - v2.a.y], [7, v2.b.x - v2.a.x, v2.b.y - v2.a.y]]);
  t.ok('the crest\'s moment begins', await g.until(() => { const S = window.__engine.game.scenes.play.state; return !!S.crest && S.crest.t >= 0.3; }, 600));
  const killed = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
  t.ok('mid-moment the save already owes the crest its glow and its notice', killed.data.crestSeen === true && killed.data.memGlow.includes('crest') && killed.data.memGlow.length === 2, JSON.stringify(killed.data));
  await g.close();
  g = await open(t, { raw: killed }); await title(g); await g.frames(10);
  m = await M(g);
  t.ok('the road after the kill: the crest\'s notice shows above stop 4, with the scroll earned', m.note && m.note.key === 'crest' && m.list.find((q) => q.key === 'crest').got && (await sc(g)) === 'journey', JSON.stringify(m));
  await g.frames(400); m = await M(g);
  t.ok('the notice ends on its own and the road is as it was (no night)', !m.note && (await sc(g)) === 'journey' && JSON.stringify(m.owed) === '[]', JSON.stringify(m));
  const kept = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
  await g.close();
  g = await open(t, { raw: kept }); await title(g); await g.frames(30);
  t.ok('after a reload the notice does not come again', !(await M(g)).note && JSON.stringify((await M(g)).owed) === '[]', JSON.stringify(await M(g)));
  // a save written with the notice still owed (crest seen, glow owed): the same
  await g.close();
  g = await open(t, { save: { lessonDone: true, last: 4, roadSeen: [4], crestSeen: true, memGlow: ['crest', 'note:crest'] } }); await title(g); await g.frames(10);
  t.ok('a save with the crest seen and its notice owed: the notice shows once above stop 4', (await M(g)).note?.key === 'crest', JSON.stringify(await M(g)));
  t.eq('the owed crest notice: no console errors', g.errors(), []);
  await g.close();

  // 4: saves from before (version 8 and 9) with the first dawn and two road paintings seen: those three earned, nothing replayed, the title "3 of 6"
  for (const v of [8, 9]) {
    g = await open(t, { raw: { __v: v, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3], last: 1, nights: { 1: { best: 5, seals: { fire: 'sword' } } } } } });
    t.eq(`a version-${v} save: the title counts three of six`, await shown(g), 3);
    await title(g); await g.frames(10); m = await M(g);
    t.ok(`a version-${v} save: the first dawn, the forest and the pass are earned, no notice, no glow owed`, JSON.stringify(m.list.filter((q) => q.got).map((q) => q.key)) === '["twenty","forest","pass"]' && !m.note && !m.owed.length && m.list.every((q) => q.glow == null) && (await sc(g)) === 'journey' && !(await R(g)).show, JSON.stringify(m));
    t.eq(`a version-${v} save: stored as version 13 (v0.19: the marks; v0.29: the smith; v0.30: the duel)`, await g.ev(() => { window.__engine.save.set('probe', 1); return JSON.parse(localStorage.getItem('game:ronin')).__v; }), 13);
    t.eq(`a version-${v} save: no console errors`, g.errors(), []);
    await g.close();
  }

  // 5: paintings blocked: two of the first dawn's panels and the face: it plays the rest; the forest's: its scroll does nothing
  const BLK = ['past-war', 'past-death', 'face-young', 'past-road-2'];
  g = await open(t, { save: SOME, block: BLK }); await title(g);
  [x, y] = await at(g, scr(0, 0)); await g.tap(x, y); await g.frames(2);
  m = await M(g);
  t.ok('blocked: Twenty years ago plays the ten panels it has (past-road-2 is one of the thirteen too), no face', m.play && m.play.n === 10 && !m.play.L.includes('past-road-2') && !m.play.L.includes('past-war') && !m.play.L.includes('face'), JSON.stringify(m.play));
  await g.tap(41, 34); await g.frames(2);
  [x, y] = await at(g, scr(1, 0)); await g.tap(x, y); await g.frames(2);
  t.ok('blocked: the forest\'s scroll, earned, with nothing to show, does nothing', !(await M(g)).play && (await sc(g)) === 'journey' && !(await R(g)).walk);
  t.ok('blocked: no console error but the blocked paintings', g.errors().every((e) => BLK.some((b) => e.includes(b))), JSON.stringify(g.errors()));
  await g.close();

  // 6 (v0.22): the painted scrolls are used; blocked, the code-drawn ones stay and a tap still plays an earned memory
  g = await open(t, { save: { lessonDone: true, last: 4, roadSeen: [1, 2, 3, 4], dawnSeen: true } }); await title(g);
  t.ok('v0.22: both scroll paintings loaded and used (ART.scroll.ok)', (await M(g)).scroll === true, JSON.stringify((await M(g)).scroll));
  t.eq('v0.22: the road lists nine scrolls, earned and tied alike (v0.31: the gate\'s the seventh; v0.36: the hall\'s the eighth; v0.42: the theatre\'s the ninth)', (await M(g)).list.length, 9);
  t.eq('v0.22: no console errors with the paintings', g.errors(), []);
  await g.close();
  g = await open(t, { save: { lessonDone: true, last: 4, roadSeen: [1, 2, 3, 4], dawnSeen: true }, block: ['memory-scroll', 'memory-scroll-tied'] }); await title(g);
  [x, y] = await at(g, scr(0, 0)); await g.tap(x, y); await g.frames(2);
  t.ok('v0.22: with both scroll paintings blocked the code-drawn scrolls stay, and an earned scroll still plays', (await M(g)).scroll === false && !!(await M(g)).play && (await M(g)).play.key === 'twenty', JSON.stringify(await M(g)));
  t.ok('v0.22: blocked: no console error but the blocked scrolls', g.errors().every((e) => e.includes('memory-scroll')), JSON.stringify(g.errors()));
  await g.close();
}
