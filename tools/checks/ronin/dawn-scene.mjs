// v0.12 B (prd-v0.12 section 8, revised): night 1's dawn, watched. The first clear of night 1 on a fresh save plays the whole scene (kneel at
// the cleft, the words, every shipped panel of the past in order, the face, the sword drawn from the rock, the regard, the draw, the sheathe),
// a touch turns a waiting panel and nothing else (v0.28), its own clock lasts about 37 s; then the character and the seal; the second clear
// plays the short form and a tap skips it. An old save (version 6) keeps everything and has not seen it. With the present's paintings blocked
// there is no scene and the dawn is as before; with a panel and the face blocked they are left out and the rest plays. A hidden page mid-scene does not pause it, and it goes on when
// shown. Again and journey work after it; night 2 straight after is the sword night. The ring plays once, clear of the bell and the seal's stamp.
// The title draws no number. The dawn's seal is drawn at 64.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const PRESENT = ['katana-wrapped', 'katana-sheathed', 'ronin-regard'];

async function open(t, { w = 844, h = 390, save, raw, block } = {}) { // block: paintings refused
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, save, raw });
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
// v0.12.3: the follow-through pose against the candle: the blade's segment (hilt to tip) to the candle's column (its wax, from the wick down to the ground)
// and to the flame's middle, in stage units, and where the flame stands on the blade's way (how far from his hands as a share of the blade, and how far
// back from the follow-through's angle, in radians; the draw swept the blade down through that angle)
const clearOf = (g) => P(g, () => {
  const G = S.rn.g, f = geo.scGeo().flame, Fl = T.scene.flame, u = [Math.cos(G.al), Math.sin(G.al)], pv = [G.H[0] + u[0] * 6.5, G.H[1] + u[1] * 6.5];
  const seg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy); };
  const tip = [G.H[0] + u[0] * G.bl, G.H[1] + u[1] * G.bl], x = f[0], top = f[1] + Fl.h * 0.42 + 1.5, gy = E.game.TUNING.stage.ground;
  let column = 1e9; for (let y = top - Fl.wick - 4; y <= gy; y += 1) for (const dx of [-Fl.cw / 2, 0, Fl.cw / 2]) column = Math.min(column, seg([x + dx, y], G.H, tip));
  const th = Math.atan2(f[1] - pv[1], f[0] - pv[0]), back = (th - G.al) * -G.f;
  return { pose: G.p, column, flame: seg(f, G.H, tip), share: Math.hypot(f[0] - pv[0], f[1] - pv[1]) / G.bl, back, sweep: T.scene.sweep };
});
// the frames either side of the draw: [t, pose, seconds since the cut]: the pose goes regard -> down in one frame (at most 0.12 s), and the flame is cut (age 0 or more) on that frame and not before
const blinkOk = (tr) => { const i = tr.findIndex((r) => r[1] === 'down'); return i > 0 && tr[i - 1][1] === 'regard' && tr[i][0] - tr[i - 1][0] <= 0.12 && tr[i - 1][2] < 0 && tr[i][2] >= 0 && tr[i][2] < 0.1 && tr.slice(i).every((r) => r[1] === 'down' && r[2] >= 0); };
const clearOk = (b) => b && b.pose === 'down' && b.column > 6 && b.flame > 15 && b.share > 0.9 && b.share < 1.01 && b.back > 0.2 && b.back < b.sweep - 0.5;

export default async function (t) {
  // 2, 7: the first clear on a fresh save: the whole scene; touches do nothing; then the character and the seal. The ring once, clear of the rest.
  let g = await open(t);
  t.ok('a fresh save has not seen the scene', (await g.ev(() => window.__engine.save.get('dawnSeen', false))) === false);
  await clear1(g);
  let s = await sc(g);
  t.ok('night 1 cleared the first time: the scene begins, in full', !!s && !s.short && !s.done, JSON.stringify(s));
  const seen = new Set(), panels = new Set();
  const trace = [];
  let bladeFull = null, taps = 0, last = s, dur = 0, hidden = false, buttons = false;
  const rects = await P(g, () => geo.dawnRects(E));
  for (let i = 0; i < 2000; i++) {
    await g.frames(s.cues && Math.abs(s.t - s.cues.draw) < 0.25 ? 1 : 6); s = await sc(g);
    if (!s || s.done) break;
    if (Math.abs(s.t - s.cues.draw) < 0.25) trace.push([s.t, s.pose, s.cutAge]);
    if (s.pose === 'down' && !bladeFull && s.kat) bladeFull = await clearOf(g);
    seen.add(s.pose); s.panels.forEach((k) => panels.add(k)); dur = s.t;
    if (i % 25 === 5) { await g.tap(422, 195); await g.tap(rects.again.x + 20, rects.again.y + 20); taps += 2; } // a touch in the middle, and where again will be
    if ((await P(g, () => S.card || S.pause || !!S.lesson)) || (await g.ev(() => window.__engine.sceneName)) !== 'play') { buttons = true; break; }
    if (s.t < last.t) { hidden = true; break; }
    last = s;
  }
  s = await sc(g);
  t.ok('the whole scene plays through, a touch at most turning a waiting panel (v0.28; no pause, no card, no new night)', !!s && s.done && !s.short && taps >= 6 && !buttons && !hidden, JSON.stringify({ s, taps, buttons }));
  t.ok('v0.12.3: in the follow-through the blade is clear of the candle (its wax 6 units or more, its flame 15 or more) and the flame stood on the blade\'s way: 0.9 to 1 of the blade out, 0.2 radians before the end of the sweep or more', clearOk(bladeFull), JSON.stringify(bladeFull));
  t.ok('v0.12.3: the blade is drawn and through within 0.12 s of the last frame of the regard (one frame), and the flame is cut on that same frame, not a frame before or after', blinkOk(trace), JSON.stringify(trace.slice(0, 12)));
  const BK = await P(g, () => ({ jump: T.scene.flame.jump, flash: T.scene.flash, hold: T.scene.full.sheathe, shortHold: T.scene.short.sheathe - T.scene.short.draw, blink: T.scene.blink }));
  t.ok('v0.12.3: the arc is gone within 0.1 s, the severed top has leapt 5 aside and 9 up at once, the follow-through is held half a second (0.5 in full, 0.5 short)', BK.flash <= 0.1 && BK.jump[0] === 5 && BK.jump[1] === 9 && BK.hold === 0.5 && BK.shortHold === 0.5 && BK.blink === undefined, JSON.stringify(BK));
  const cues = await P(g, () => geo.scene().cues), lay = await P(g, () => ({ past: geo.PAST }));
  const shipped = lay.past;
  t.ok('it shows him kneeling, regarding the sword, the cut, the sheathe; every shipped panel of the past in the list\'s order, and the face', ['kneel', 'regard', 'down', 'sheathe'].every((p) => seen.has(p)) && JSON.stringify(cues.panels.map((p) => p.f)) === JSON.stringify([null, null, null, ...shipped]) /* v0.45: the first night's three lines before them */ && shipped.every((_, i) => panels.has('p' + (i + 3))) && panels.has('face'), JSON.stringify({ seen: [...seen], panels: [...panels], cues: cues.panels }));
  t.ok('the scene runs its laid-out length, all thirteen panels, about 46 seconds of its own clock (v0.28: it stops while a panel waits; v0.45: six lines more; 44 to 49)', Math.abs(dur - cues.end) < 0.2 && cues.panels.length === shipped.length + 3 && shipped.length === 13 && dur >= 44 && dur <= 49, JSON.stringify({ dur, end: cues.end }));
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
  await g.until(() => { const q = window.__engine.game.scenes.play.state.dawn.sc; return q.t > q.Q.draw - 0.1; }, 300);
  { const tr = []; let cl = null; for (let i = 0; i < 24; i++) { const q = await sc(g); if (!q || q.done) break; tr.push([q.t, q.pose, q.cutAge]); if (q.pose === 'down' && !cl) cl = await clearOf(g); await g.frames(1); }
    t.ok('v0.12.3: the short form is the same cut: clear of the candle, and cut on the frame the pose changes', clearOk(cl) && blinkOk(tr), JSON.stringify({ cl, tr: tr.slice(0, 10) })); }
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
  t.ok('the page hidden mid-scene: no pause, the scene where it was; shown, it goes on', !p0.pause && !p1.pause && Math.abs(p0.sc.t - t0) < 0.02 && (p1.sc.t > t0 + 0.4 || (p0.sc.wait && p1.sc.wait && p1.sc.wait.u > p0.sc.wait.u + 0.4)) && !p1.sc.done, JSON.stringify({ t0, p0, p1: p1.sc }));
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
    t.ok(`${w}x${h}: a caption sits under the panel's foot and inside the screen`, c.top > c.foot && c.bot < c.screen && c.caps === 14 && c.words == null, JSON.stringify(c));
    await g.close();
  }
  g = await open(t);
  await g.ev(() => { window.__engine.game.TUNING.scene.captions = false; });
  await clear1(g);
  const off = (await sc(g)).cues;
  t.ok('captions off: none, and TWENTY YEARS AGO alone before the first panel', off.words != null && off.words < off.panels[0].at && off.panels.every((p) => !p.cap), JSON.stringify(off));
  // 8: the title shows RONIN and "tap to begin" and no number, on a save that holds a best bullet time
  for (const [w, h] of [[844, 390], [667, 375]]) {
    g = await t.boot({ lean: true, slug: 'ronin', w, h, save: { bestBT: 7, lessonDone: true } });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
    await g.frames(5);
    const said = await g.ev(() => {
      const out = [], C = CanvasRenderingContext2D.prototype, f = C.fillText, s2 = C.strokeText; C.fillText = function (x, ...a) { out.push(String(x)); return f.call(this, x, ...a); }; C.strokeText = function (x, ...a) { out.push(String(x)); return s2.call(this, x, ...a); };
      const E = window.__engine; E.scene.render(document.querySelector('canvas').getContext('2d'), E); C.fillText = f; C.strokeText = s2; return out;
    });
    t.ok(`${w}x${h}: the title says RONIN and tap to begin, and no number (the best bullet time, 7, is still saved)`, said.includes('RONIN') && said.includes('tap to begin') && !said.some((x) => /\d/.test(x)) && (await g.ev(() => window.__engine.save.get('bestBT', 0))) === 7, JSON.stringify(said));
  }

  // 9 (v0.14.3): no edge of the painting at dawn. Night 2's forest and night 3's pass at 874 x 402 (the designer's phone), settled after the
  // rise (92 units: the painting's top stands 26 below the screen's top, so 118 px down at the settled dawn). The top rows hold painting or sky, not a
  // black bar; and no row in the band the painting's top crosses differs from the one above it in the way a layer's edge does.
  for (const n of [2, 3]) {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 874, h: 402, save: { lessonDone: true } });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
    await g.ev((n) => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(n); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; }, n);
    await g.frames(20);
    await P(g, () => { S.fighters = []; S.clock = 0.01; S.struck = true; return 1; }); // v0.26: struck, so this dawn earns no UNTOUCHED and no light is laid behind its moon: the rows measured are the place and the sky alone
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && !!S.dawn; }, 600);
    await P(g, () => { const d = S.dawn, c = T.dawn.cam; d.t = Math.max(d.readyAt || 0, c[1] + 3); return 1; }); await g.frames(12);
    const m = await g.ev(() => {
      const c = document.querySelector('canvas'), d = window.__engine.dpr, im = c.getContext('2d').getImageData(0, 0, c.width, Math.round(180 * d)), W = c.width, D = im.data;
      const L = (x, y) => { const o = (y * W + x) * 4; return 0.3 * D[o] + 0.6 * D[o + 1] + 0.1 * D[o + 2]; };
      let top = 0, n0 = 0, step = 0, at = 0; const x0 = Math.round(225 * d), x1 = Math.round(275 * d), y1 = Math.round(8 * d); // x 225 to 275: the fog between the left trunks and the moon
      for (let y = 0; y < y1; y++) for (let x = 0; x < W; x++) { n0++; if (L(x, y) < 3) top++; }
      for (let y = Math.round(100 * d); y < Math.round(140 * d); y++) { let a = 0; for (let x = x0; x < x1; x++) a += Math.abs(L(x, y) - L(x, y - 1)); a /= x1 - x0; if (a > step) { step = a; at = y / d; } }
      return { black: top / n0, step, at };
    });
    t.ok(`night ${n} at 874x402, settled dawn: the top rows are painting or sky, not black bars (black share ${m.black.toFixed(3)})`, m.black < 0.5, JSON.stringify(m));
    t.ok(`night ${n} at 874x402, settled dawn: no layer edge across the rows the painting's top crosses (largest row-to-row step ${m.step.toFixed(1)} at y ${Math.round(m.at)})`, m.step < (n === 2 ? 12 : 2), JSON.stringify(m)); // v0.33: the forest's top piece paints bamboo leaves through the sampled fog (step 11.0 at y 108, ten rows above the edge, no edge: tops.mjs measures the join), so night 2's limit is 12
    await g.close();
  }

  // a waiting panel under a held finger and a drag; a reload mid-scene; a tap begun in the sheathe; taps kept up after a later dawn
  g = await open(t);
  await clear1(g);
  const waiting = () => g.until(() => { const q = window.__engine.game.scenes.play.geo.scene(); return q && q.wait && q.wait.u > 0.05; }, 900);
  t.ok('a first panel waits', await waiting());
  const first = (await sc(g)).wait.i;
  await g.down(420, 200); await g.frames(90); await g.up(420, 200); await g.frames(2);
  await g.stroke(200, 200, [[0, 0, 0], [8, 300, 20]]); await g.frames(2);
  s = await sc(g);
  t.ok('a finger held 1.5 s and lifted, and a drag, turn no panel', !!s.wait && s.wait.i === first, JSON.stringify(s.wait));
  const mid = await g.ev(() => JSON.parse(JSON.stringify(window.__engine.save.data)));
  for (let i = 0; i < 3000; i++) { s = await sc(g); if (s.t > s.cues.face) break; if (s.wait && s.wait.u > 0.2) await g.tap(420, 200); else await g.frames(4); }
  await g.until(() => { const q = window.__engine.game.scenes.play.geo.scene(); return q.t > q.cues.end - 0.3; }, 3000);
  await g.down(420, 200); await g.until(() => window.__engine.game.scenes.play.geo.scene().done, 120); await g.frames(4); await g.up(420, 200); await g.frames(2);
  t.ok('a tap begun in the untouchable sheathe and lifted just after the scene does not skip the dawn after it', !(await P(g, () => !!S.dawn.skip)));
  t.eq('no console errors (held, dragged, sheathe)', g.errors(), []);
  await g.close();
  g = await open(t, { raw: { __v: 999, data: mid } });
  await clear1(g);
  t.ok('reloaded mid-scene, the next won night 1 tells the whole scene again, from its first panel', (await waiting()) && !(await sc(g)).short && (await sc(g)).wait.i === first);
  await g.close();
  // v0.28.1: "again" wakes no later with a thumb tapping on than with none
  g = await open(t);
  const wakeAfter = async (keep) => {
    await P(g, () => { E.save.set('lessonDone', true); geo.pickNight(2); E.setScene('play'); return 1; }); await g.frames(3);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; S.shots = []; S.clock = 0.01; S.line = null; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > window.__engine.game.TUNING.dawn.lock + 0.2; }, 600);
    await g.tap(g.w * 0.5, g.h * 0.5); let n = 0;
    for (; n < 240; n += 4) { if (await P(g, () => S.over && S.now - S.overAt > T.over.wait)) break; if (keep) await g.tap(g.w * (n % 8 ? 0.3 : 0.65), g.h * 0.5); else await g.frames(3); await g.frames(1); }
    return { n, skip: await P(g, () => !!S.dawn.skip) };
  };
  const calm = await wakeAfter(false), busy = await wakeAfter(true);
  t.ok('taps kept up after a dawn: "again" wakes no later than with no taps', calm.skip && busy.skip && calm.n < 240 && busy.n <= calm.n + 4, JSON.stringify({ calm, busy }));
  t.eq('no console errors (taps kept up)', g.errors(), []);
  await g.close();
}
