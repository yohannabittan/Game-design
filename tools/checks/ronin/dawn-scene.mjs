// v0.12 B (prd-v0.12 section 8, revised): night 1's dawn, watched. The first clear of night 1 on a fresh save plays the whole scene (kneel at
// the cleft, the words, every shipped panel of the past in order, the face, the sword drawn from the rock, the regard, the draw, the sheathe),
// touches do nothing, it lasts about 45 s; then the character and the seal; the second clear
// plays the short form and a tap skips it. An old save (version 6) keeps everything and has not seen it. With the present's paintings blocked
// there is no scene and the dawn is as before; with a panel and the face blocked they are left out and the rest plays. A hidden page mid-scene does not pause it, and it goes on when
// shown. Again and journey work after it; night 2 straight after is the sword night. The ring plays once, clear of the bell and the seal's stamp.
// The title draws no number. The dawn's seal is drawn at 64.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const PRESENT = ['katana-wrapped', 'katana-sheathed', 'ronin-regard'];

async function open(t, { w = 844, h = 390, save, raw, block } = {}) { // block: paintings refused
  const g = await t.boot({ slug: 'ronin', w, h, save, raw });
  if (block) { await g.page.route(`**/assets/{${block.join(',')}}.webp`, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
  await g.frames(10);
  await g.tap(w / 2, h / 2); await g.frames(4); // a touch on the title: the sound wakes, the journey opens
  await g.ev(() => { // every tone's pitch, with the game's clock when it was asked for
    window.__tones = []; const f = AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime = function (v, at) { const S = window.__engine.game.scenes.play.state; if (v > 20) window.__tones.push([Math.round(v), S ? S.now : -1]); return f.call(this, v, at); };
  });
  return g;
}
async function clear1(g) { // night 1, no waves, the incense at its end: dawn
  await g.ev(() => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(1); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.kneel = null; });
  await g.frames(20);
  await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
  return g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && !!S.dawn; }, 600);
}
const sc = (g) => P(g, () => geo.scene());
// v0.12.2: where the flame stands against his blade in the cut pose: how far from the blade's line (stage units), and how far along it (share of the blade)
const throughFlame = (g) => P(g, () => { const G = S.rn.g, f = geo.scGeo().flame, u = [Math.cos(G.al), Math.sin(G.al)], dx = f[0] - G.H[0], dy = f[1] - G.H[1]; return { off: Math.abs(dx * u[1] - dy * u[0]), along: (dx * u[0] + dy * u[1]) / G.bl, h: T.scene.flame.h, pose: G.p }; });
const flameOk = (b) => b && b.pose === 'down' && b.off < 1 && b.along > 0.5 && b.along < 0.95 && b.off < b.h / 2;

export default async function (t) {
  // 2, 7: the first clear on a fresh save: the whole scene; touches do nothing; then the character and the seal. The ring once, clear of the rest.
  let g = await open(t);
  t.ok('a fresh save has not seen the scene', (await g.ev(() => window.__engine.save.get('dawnSeen', false))) === false);
  await clear1(g);
  let s = await sc(g);
  t.ok('night 1 cleared the first time: the scene begins, in full', !!s && !s.short && !s.done, JSON.stringify(s));
  const seen = new Set(), panels = new Set();
  let bladeFull = null, taps = 0, last = s, dur = 0, hidden = false, buttons = false;
  const rects = await P(g, () => geo.dawnRects(E));
  for (let i = 0; i < 2000; i++) {
    await g.frames(6); s = await sc(g);
    if (!s || s.done) break;
    if (s.pose === 'down' && !bladeFull && s.kat) bladeFull = await throughFlame(g);
    seen.add(s.pose); s.panels.forEach((k) => panels.add(k)); dur = s.t;
    if (i % 25 === 5) { await g.tap(422, 195); await g.tap(rects.again.x + 20, rects.again.y + 20); taps += 2; } // a touch in the middle, and where again will be
    if ((await P(g, () => S.card || S.pause || !!S.lesson)) || (await g.ev(() => window.__engine.sceneName)) !== 'play') { buttons = true; break; }
    if (s.t < last.t) { hidden = true; break; }
    last = s;
  }
  s = await sc(g);
  t.ok('the whole scene plays through, every touch doing nothing (no pause, no card, no new night)', !!s && s.done && !s.short && taps >= 6 && !buttons && !hidden, JSON.stringify({ s, taps, buttons }));
  t.ok('v0.12.2: the blade passes through the flame in the full scene (the flame on its line, near its end)', flameOk(bladeFull), JSON.stringify(bladeFull));
  const cues = await P(g, () => geo.scene().cues), lay = await P(g, () => ({ past: geo.PAST, soon: geo.PAST_SOON }));
  const shipped = lay.past.filter((f) => !lay.soon.includes(f));
  t.ok('it shows him kneeling, regarding the sword, the cut, the sheathe; every shipped panel of the past in the list\'s order, and the face', ['kneel', 'regard', 'down', 'sheathe'].every((p) => seen.has(p)) && JSON.stringify(cues.panels.map((p) => p.f)) === JSON.stringify(shipped) && shipped.every((_, i) => panels.has('p' + i)) && panels.has('face'), JSON.stringify({ seen: [...seen], panels: [...panels], cues: cues.panels }));
  t.ok('the scene runs its laid-out length, all thirteen panels, about 48 seconds (45 to 52)', Math.abs(dur - cues.end) < 0.2 && cues.panels.length === shipped.length && shipped.length === 13 && dur >= 45 && dur <= 52, JSON.stringify({ dur, end: cues.end }));
  t.ok('once watched in full it is saved', (await g.ev(() => window.__engine.save.get('dawnSeen', false))) === true);
  await g.until(() => { const P = window.__engine.game.scenes.play; return P.state.over && P.state.dawn && P.state.dawn.t >= P.state.dawn.readyAt + 0.5; }, 900);
  const end = await P(g, () => ({ seal: S.dawn.seal, ways: S.dawn.ways, said: S.dawn.said, kat: geo.kat(), sealR: geo.sealRect(E), s: E.game.TUNING.card.dawn, v: P.view.s }));
  t.ok('then the dawn goes on: the character, the way and its seal; he holds the katana now, not the brush', !!end.seal && end.ways.length === 1 && !!end.said && end.kat && !end.kat.brush, JSON.stringify(end));
  t.ok('the dawn\'s seal is drawn larger: 64 stage units (its touch box round it)', end.s === 64 && end.sealR.w >= 64 * end.v, JSON.stringify(end));
  const tones = await g.ev(() => window.__tones), at = (f) => tones.filter((q) => q[0] === f).map((q) => q[1]);
  const ring = at(1245), bell = at(87), stamp = at(150), RG = await P(g, () => T.scene.ring.dur);
  t.ok('the ring plays once; the bell has died away before it (7 s) and the seal\'s stamp comes after it has rung out', ring.length === 1 && bell.length >= 1 && ring[0] - bell[bell.length - 1] >= 7 && stamp.length >= 1 && stamp[0] - ring[0] >= RG, JSON.stringify({ ring, bell, stamp }));

  // v0.12.2: the big candle, its smoke, no flat mountain at the hermitage (these literals replace the old thin candle's: flame h 12, w 5.4, glow 34, smoke 2.4)
  const F2 = await P(g, () => ({ f: T.scene.flame, hill: T.herm.hill }));
  t.ok('v0.12.2: the flame is three times as tall (36, 15 wide) on a thick candle (11) with a smoke of about four seconds (2.1 + 2); no far mountain in the hermitage\'s numbers', F2.f.h === 36 && F2.f.w === 15 && F2.f.cw === 11 && Math.abs(F2.f.smoke.emit + F2.f.smoke.life - 4) < 0.3 && F2.hill === undefined, JSON.stringify(F2));

  // 6: again and journey work at the dawn after the scene; night 2 straight after is the sword night, with no scene
  const again = await P(g, () => geo.dawnRects(E).again), jr = await P(g, () => geo.dawnRects(E).journey);
  await g.tap(again.x + again.w / 2, again.y + again.h / 2); await g.frames(4);
  let st = await P(g, () => ({ scene: E.sceneName, over: S.over, dawn: !!S.dawn, night: S.night.id }));
  t.ok('"again" at the dawn after the scene begins night 1 afresh', st.scene === 'play' && !st.over && !st.dawn && st.night === 1, JSON.stringify(st));
  await P(g, () => { E.game.scenes.play.geo.pickNight(2); E.setScene('play'); const S2 = E.game.scenes.play.state; S2.waves = []; S2.pending = []; return 1; });
  await g.frames(10);
  st = await P(g, () => ({ kat: geo.kat(), ink: geo.herm().ink, herm: geo.herm().on }));
  t.ok('night 2 started straight after is the sword night: the katana, no ink, not the hermitage', st.kat && !st.kat.brush && !st.ink && !st.herm, JSON.stringify(st));

  // 2: the second clear: the short form; a tap skips it
  await clear1(g);
  s = await sc(g);
  t.ok('night 1 cleared again: the short form (the draw, the flame, the sheathe)', !!s && s.short && !s.done, JSON.stringify(s));
  await g.until(() => { const q = window.__engine.game.scenes.play.state.dawn.sc; return q.t > q.Q.draw + 0.15; }, 300);
  t.ok('v0.12.2: the blade passes through the flame in the short form too', flameOk(await throughFlame(g)), JSON.stringify(await throughFlame(g)));
  await g.tap(300, 120); await g.frames(2);
  s = await sc(g);
  t.ok('a tap skips the short form', !!s && s.done && s.t < (await P(g, () => T.scene.short.end)), JSON.stringify(s));
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t >= S.dawn.readyAt + 0.5; }, 900);
  await g.frames(20);
  await g.tap(jr.x + jr.w / 2, jr.y + jr.h / 2); await g.frames(4);
  t.eq('"journey" at the dawn after the short form opens the journey', await g.ev(() => window.__engine.sceneName), 'journey');
  // the short form, let run: about three seconds
  await clear1(g);
  let n = 0; for (; n < 600 && (await P(g, () => geo.scOn())); n++) await g.frames(1);
  t.ok('the short form, let run, is about three seconds', n >= 150 && n <= 240, String(n / 60));
  t.eq('no console errors', g.errors(), []);

  // 5: hidden mid-scene, then shown: not paused, it goes on where it was, nothing stuck
  g = await open(t);
  await clear1(g);
  await g.frames(60 * 9);
  const t0 = (await sc(g)).t;
  await g.ev(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
  const p0 = await P(g, () => ({ pause: !!S.pause, sc: geo.scene() }));
  await g.ev(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); }); // shown: frames come again (the harness's stand-in service worker cannot take the page's own 'visible' event)
  await g.frames(30);
  const p1 = await P(g, () => ({ pause: !!S.pause, sc: geo.scene(), btn: geo.pauseRect(E) }));
  t.ok('the page hidden mid-scene: no pause, the scene where it was; shown, it goes on', !p0.pause && !p1.pause && Math.abs(p0.sc.t - t0) < 0.02 && p1.sc.t > t0 + 0.4 && !p1.sc.done, JSON.stringify({ t0, p0, p1: p1.sc }));
  const btn = p1.btn; await g.tap(btn.x + btn.w / 2, btn.y + btn.h / 2); await g.frames(2);
  t.ok('the pause button is not there during the scene (a touch where it sits pauses nothing)', !(await P(g, () => !!S.pause)));
  for (let i = 0; i < 2000 && (await P(g, () => geo.scOn())); i++) await g.frames(10);
  t.ok('and it runs to its end', (await sc(g)).done);
  t.eq('no console errors (hidden and shown)', g.errors(), []);

  // 3: an old save (version 6) loads, keeps everything, has not seen the scene, and meets it in full
  const old = { lessonDone: true, bestBT: 5, impact: false, last: 2, nights: { 1: { best: 0, seals: { fire: 'sword', earth: 'earth' } }, 2: { best: 0, seals: { void: 'light' } } } };
  g = await open(t, { raw: { __v: 6, data: old } });
  const d = await g.ev(() => ({ all: window.__engine.save.data, v: window.__engine.save.version }));
  const kept = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  t.ok('a version 6 save loads with everything kept and the scene not yet seen', d.all.dawnSeen === false && d.all.bestBT === 5 && d.all.impact === false && d.all.lessonDone === true && kept(d.all.nights, old.nights), JSON.stringify(d));
  await clear1(g);
  s = await sc(g);
  t.ok('and its first clear of night 1 plays the scene in full; the fire seal earned on night 1 before stays', !!s && !s.short && (await P(g, () => geo.nightSave(1).seals.fire)) === 'sword', JSON.stringify(s));
  t.eq('no console errors (old save)', g.errors(), []);

  // 4: the present's paintings blocked: no scene, the dawn as before
  g = await open(t, { block: PRESENT });
  const art = await P(g, () => geo.art().scene || null);
  await clear1(g);
  await g.frames(120);
  st = await P(g, () => ({ sc: geo.scene(), t: S.dawn.t, kat: geo.kat() }));
  t.ok('the scene\'s paintings blocked: no scene; the dawn runs as it did, the brush in his hand', art && art.bad && !st.sc && st.t > 1.9 && st.kat && st.kat.brush, JSON.stringify({ art, st }));
  t.eq('no console errors but the blocked requests', g.errors(), []);
  // a panel and the face blocked: left out, and the rest plays
  g = await open(t, { block: ['past-insignia', 'face-old'] });
  await clear1(g);
  const c2 = (await sc(g)).cues;
  t.ok('a panel and the face that will not load are left out; the scene plays the rest', !!c2 && !c2.panels.some((p) => p.f === 'past-insignia') && c2.panels.length >= 3 && c2.face == null && c2.draw > c2.panels[c2.panels.length - 1].at, JSON.stringify(c2));
  t.eq('no console errors but the blocked requests (a panel)', g.errors(), []);

  // the captions: under the panel, never over it, inside the screen at both sizes; switched off, TWENTY YEARS AGO is brushed alone first
  for (const [w, h] of [[844, 390], [667, 375]]) {
    g = await open(t, { w, h });
    await clear1(g);
    const c = await P(g, () => { const Pn = T.scene.panel, C = T.scene.caption, v = P.view, foot = Pn.y + Pn.h / 2, y = foot + C.below, bot = (E.h - v.oy) / v.s; return { foot, top: y - C.cap * 0.65, bot: y + C.cap * 0.65, screen: bot, caps: geo.scene().cues.panels.filter((p) => p.cap).length, words: geo.scene().cues.words }; });
    t.ok(`${w}x${h}: a caption sits under the panel's foot and inside the screen`, c.top > c.foot && c.bot < c.screen && c.caps === 10 && c.words == null, JSON.stringify(c));
    await g.close();
  }
  g = await open(t);
  await g.ev(() => { window.__engine.game.TUNING.scene.captions = false; });
  await clear1(g);
  const off = (await sc(g)).cues;
  t.ok('captions off: none, and TWENTY YEARS AGO alone before the first panel', off.words != null && off.words < off.panels[0].at && off.panels.every((p) => !p.cap), JSON.stringify(off));
  // 8: the title shows RONIN and "tap to begin" and no number, on a save that holds a best bullet time
  for (const [w, h] of [[844, 390], [667, 375]]) {
    g = await t.boot({ slug: 'ronin', w, h, save: { bestBT: 7, lessonDone: true } });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
    await g.frames(5);
    const said = await g.ev(() => {
      const out = [], C = CanvasRenderingContext2D.prototype, f = C.fillText, s2 = C.strokeText; C.fillText = function (x, ...a) { out.push(String(x)); return f.call(this, x, ...a); }; C.strokeText = function (x, ...a) { out.push(String(x)); return s2.call(this, x, ...a); };
      const E = window.__engine; E.scene.render(document.querySelector('canvas').getContext('2d'), E); C.fillText = f; C.strokeText = s2; return out;
    });
    t.ok(`${w}x${h}: the title says RONIN and tap to begin, and no number (the best bullet time, 7, is still saved)`, said.includes('RONIN') && said.includes('tap to begin') && !said.some((x) => /\d/.test(x)) && (await g.ev(() => window.__engine.save.get('bestBT', 0))) === 7, JSON.stringify(said));
  }
}
