// v0.44, the friends' kit (prd-v0.44, acceptance 1 to 9): the about scroll, the feedback card, what SEND IT hands the share sheet, the
// dawn's small card, "tutorial" and the save. Real taps through the input path. Set up by hand (said at each use): the save, navigator.share and
// navigator.standalone replaced, the safe area's CSS values, the waves off and the incense run down to make a dawn, the turned view.
// Set FRIENDS_SHOTS=<dir> for stills.

const SHOTS = process.env.FRIENDS_SHOTS;
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, G = E.game.scenes, S = G.play.state, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const scene = (g) => g.ev(() => window.__engine.sceneName);
const shot = async (g, name) => { if (SHOTS) await g.page.screenshot({ path: `${SHOTS}/${name}-${g.w}x${g.h}.png` }); };
const cardRects = (g) => P(g, () => (E.sceneName === 'friends' ? G.friends.rects(E) : G.play.cardRects(E)));
const cardNow = (g) => P(g, () => (E.sceneName === 'friends' ? G.friends.state() : G.play.card()));
const kept = (g) => P(g, () => G.friends.kept());
const touch = async (g, r, id = 9) => { await g.tap(r.x + r.w / 2, r.y + r.h / 2, id); await g.frames(2); };
const press = async (g, key) => { const r = (await cardRects(g))[key]; if (!r) throw new Error(`no ${key} on the card: ${Object.keys(await cardRects(g))}`); await touch(g, r); };
const overlap = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
const SAVE = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4, 5, 6, 7], linesSeen: [1, 2, 3, 4, 5, 6, 7], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 2,
  nights: { 1: { best: 5, seals: { void: 'light', earth: 'earth' } }, 2: { best: 5, seals: { fire: 'blood' } } }, wear: { sword: 'e1' }, duels: {}, duelSeen: [] };
const NEW = { stars: 0, enjoy: [], spoil: [], again: '', offers: 0, refused: 0, answered: false, seen: false };

async function title(t, w, h, data = SAVE, o = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, raw: { __v: 14, data: { ...data, ...o } } });
  await g.until(() => window.__engine.game.scenes.menu.ready(window.__engine), 900); await g.frames(3);
  return g;
}
const openAbout = async (g) => { await touch(g, await P(g, () => G.menu.aboutRect(E))); await g.frames(3); };
// the words drawn on the canvas over the next frames, the scroll drawn again (its kept picture thrown away by a turned-off-and-on safe value)
const words = (g) => g.ev(() => new Promise((done) => {
  const P2 = CanvasRenderingContext2D.prototype, real = P2.fillText, seen = [];
  P2.fillText = function (s, ...a) { seen.push(String(s)); return real.call(this, s, ...a); };
  window.__words = { seen, stop: () => { P2.fillText = real; } }; done(true);
})).then(async () => { await g.ev(() => { window.__engine._safe = { top: 0, bottom: 0.01, left: 0, right: 0 }; }); await g.frames(2); return g.ev(() => { window.__words.stop(); window.__engine._safe = null; return window.__words.seen.join('|'); }); });
// a night run out by hand (no waves, the incense at its end), to the dawn's buttons
async function dawn(g, { lost = false, night = 2 } = {}) {
  await P(g, () => { G.play.geo.pickNight(arg); E.setScene('play'); return 1; }, night); await g.frames(3);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.clock = 0.02; if (arg) S.lives = 0; return 1; }, lost);
  await g.until(() => window.__engine.game.scenes.play.state.over, 200);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.now - S.overAt > window.__engine.game.TUNING.over.wait && !(S.memNote); }, 3000);
  await g.frames(90); // the card has been up long enough to count as offered
}
const strip = (g) => P(g, () => G.play.stripRects(E));
const dawnBtns = (g) => P(g, () => ({ again: G.play.againRect(E), journey: G.play.menuRect(E) }));

export default async function (t) {
  for (const [w, h] of [[874, 402], [844, 390], [667, 375]]) {
    const tag = `${w}x${h}`;
    // 1, 2: the title's button and the about scroll
    {
      const g = await title(t, w, h);
      const R = await P(g, () => ({ a: G.menu.aboutRect(E), s: G.menu.soundRect(E), f: G.play.geo.impactRect(E) }));
      t.ok(`${tag}: ABOUT is 44 px tall, beside Sound, over neither Sound nor Flashes`, R.a.h >= 44 && R.a.w >= 44 && !overlap(R.a, R.s) && !overlap(R.a, R.f) && R.a.y === R.s.y && R.s.x - (R.a.x + R.a.w) <= 10, JSON.stringify(R));
      await shot(g, 'title');
      await openAbout(g); await g.frames(10);
      t.eq(`${tag}: a tap on ABOUT opens the scroll`, await scene(g), 'friends');
      await shot(g, 'about');
      const tab = await words(g);
      t.ok(`${tag}: in a browser tab it says what the game is and how to keep it`, /KEEP IT ON YOUR PHONE/.test(tab) && /TAP SHARE/.test(tab) && /IT PLAYS WITHOUT A CONNECTION/.test(tab) && /TELL US HOW IT WAS/.test(tab) && /TWENTY YEARS/.test(tab) && /STILL BEING/.test(tab), tab);
      for (const [x, y] of [[w / 2, h / 2], [w * 0.75, h * 0.45], [w - 30, h - 8]]) { await g.tap(x, y); await g.frames(3); }
      t.eq(`${tag}: taps on the scroll's paper do not begin the game`, await scene(g), 'friends');
      const A = await cardRects(g);
      t.ok(`${tag}: "back" and TELL US are 44 px touches, apart`, A.back.h >= 44 && A.back.w >= 44 && A.tell.h >= 44 && !overlap(A.back, A.tell), JSON.stringify(A));
      await press(g, 'back'); await g.frames(12);
      t.eq(`${tag}: "back" returns to the title, and that touch begins nothing`, await scene(g), 'menu');
      const m0 = await P(g, () => [E.audio.muted, E.save.get('impact', true)]);
      await touch(g, await P(g, () => G.menu.soundRect(E))); await touch(g, await P(g, () => G.play.geo.impactRect(E)));
      t.eq(`${tag}: Sound and Flashes still work, and stay on the title`, [await P(g, () => [E.audio.muted, E.save.get('impact', true)]), await scene(g)], [[!m0[0], !m0[1]], 'menu']);
      await g.tap(w / 2, h / 2); await g.frames(3);
      t.eq(`${tag}: a tap elsewhere still begins`, await scene(g), 'journey');
      t.eq(`${tag}: no console errors (about)`, g.errors(), []); await g.close();
    }
    for (const how of ['standalone', 'display-mode']) {
      const g = await title(t, w, h);
      await g.ev((how) => { if (how === 'standalone') Object.defineProperty(navigator, 'standalone', { value: true, configurable: true }); else { const real = window.matchMedia.bind(window); window.matchMedia = (q) => (/standalone/.test(q) ? { matches: true } : real(q)); } }, how);
      await openAbout(g); await g.frames(5);
      await shot(g, 'about-home');
      const s = await words(g);
      t.ok(`${tag}: run from the home screen (faked ${how}), no KEEP IT part; the rest and TELL US stay`, !/KEEP IT|TAP SHARE|ADD TO|WITHOUT A CONNECTION/.test(s) && /TWENTY YEARS AGO/.test(s) && /STILL BEING/.test(s) && /TELL US HOW IT WAS/.test(s), s);
      await g.close();
    }
    // 3, 4, 5: the card, and what is sent
    {
      const g = await title(t, w, h);
      await P(g, () => { window.__sent = []; navigator.share = (d) => { window.__sent.push(d.text); return Promise.resolve(); }; E.ledger.add('result', { night: 3, lv: 0, score: 9, kills: 12, disarms: 4, secs: 60 }); return 1; });
      await openAbout(g); await press(g, 'tell'); await g.frames(3);
      const sizes = async (label) => {
        const L = await cardRects(g), ids = Object.keys(L).filter((k) => k !== 'bye'), bad = [];
        for (const a of ids) { if (L[a].w < 43.9 || L[a].h < 43.9 || L[a].x < 0 || L[a].y < 0 || L[a].x + L[a].w > w || L[a].y + L[a].h > h) bad.push([a, L[a]]); for (const b of ids) if (a < b && overlap(L[a], L[b])) bad.push([a, b]); }
        t.ok(`${tag}: ${label}: every touch 44 px or more, on the screen, none over another`, !bad.length, JSON.stringify(bad)); await shot(g, label.replace(/\W+/g, '-'));
      };
      await sizes('stars');
      const red = async () => { const L = await cardRects(g); return g.ev((L) => [1, 2, 3, 4, 5].map((i) => { const r = L['star' + i], d = window.__engine.ctx.getImageData(Math.round(r.x + r.w / 2), Math.round(r.y + r.h / 2), 1, 1).data; return d[0] > 180 && d[1] < 80 ? 1 : 0; }), L); };
      const s4 = (await cardRects(g)).star4;
      await g.tap(s4.x + s4.w / 2, s4.y + s4.h / 2); await g.frames(2);
      t.eq(`${tag}: a touch on the fourth star fills four`, [await red(), (await cardNow(g)).level], [[1, 1, 1, 1, 0], 'stars']);
      await g.frames(8); t.eq(`${tag}: still on the stars at 0.2 s`, (await cardNow(g)).level, 'stars');
      await g.frames(14); t.eq(`${tag}: question 1 after the wait`, (await cardNow(g)).level, 'q1');
      t.eq(`${tag}: kept: four stars, answered`, await kept(g), { ...NEW, stars: 4, answered: true, seen: true });
      await sizes('q1');
      await press(g, 'send'); await g.frames(3);
      t.eq(`${tag}: SEND IT with only stars sends no line for what was not answered`, await P(g, () => window.__sent), [`Ronin dev (dev), ${w}x${h}\nstars: 4 of 5\nseals: night 1 light, night 2 blood\nlast night: 3, earth, 12 fell, 4 sent home, 60 s`]);
      t.eq(`${tag}: and ends on THANK YOU`, (await cardNow(g)).level, 'bye');
      await g.tap(w / 2, h / 2); await g.frames(3);
      t.eq(`${tag}: a touch on the end returns to the about scroll it was opened from`, [await scene(g), (await cardNow(g)).view], ['friends', 'about']);
      await press(g, 'tell'); await press(g, 'star2'); await g.frames(30);
      await sizes('q1 again');
      for (const i of [0, 1, 2]) await press(g, 'chip' + i);
      await press(g, 'chip3');
      t.eq(`${tag}: a fourth chip drops the first chosen`, (await cardNow(g)).enjoy, ['DISARMING THEM', 'SLOWING TIME', 'THE POWERS']);
      await press(g, 'chip1'); t.eq(`${tag}: a chosen chip touched again is let go`, (await cardNow(g)).enjoy, ['SLOWING TIME', 'THE POWERS']);
      await press(g, 'next'); await sizes('q2');
      await press(g, 'chip0'); await press(g, 'chip3'); await press(g, 'chip6');
      t.eq(`${tag}: NOTHING clears the others`, (await cardNow(g)).spoil, ['NOTHING']);
      await press(g, 'chip4'); t.eq(`${tag}: another chip clears NOTHING`, (await cardNow(g)).spoil, ['IT GOT REPETITIVE']);
      await press(g, 'chip0'); await press(g, 'next'); await sizes('q3');
      await press(g, 'chip1'); await g.frames(30);
      t.eq(`${tag}: one touch on question 3 moves on`, [(await cardNow(g)).level, (await cardNow(g)).again], ['send', 'MAYBE']);
      await sizes('send');
      await P(g, () => { window.__sent = []; navigator.share = (d) => { window.__sent.push(d.text); return new Promise((r) => { window.__done = r; }); }; return 1; });
      await press(g, 'send'); await press(g, 'send');
      t.eq(`${tag}: SEND IT calls the sheet once (a second touch while it is open does nothing), with exactly the answers`, await P(g, () => window.__sent), [`Ronin dev (dev), ${w}x${h}\nstars: 2 of 5\nenjoyed: slowing time, the powers\nspoiled it: it got repetitive, too hard\nagain: maybe\nseals: night 1 light, night 2 blood\nlast night: 3, earth, 12 fell, 4 sent home, 60 s`]);
      await P(g, () => { window.__done(); return 1; }); await g.frames(3); t.eq(`${tag}: sent: THANK YOU`, (await cardNow(g)).level, 'bye'); await shot(g, 'bye');
      // back up the card, and "skip" on each leaves its answer empty
      await g.tap(w / 2, h / 2); await g.frames(3); await press(g, 'tell'); await press(g, 'star5'); await g.frames(30);
      await press(g, 'chip0'); await press(g, 'skip'); await press(g, 'chip0'); await press(g, 'skip'); await press(g, 'skip');
      const q = await cardNow(g);
      t.eq(`${tag}: "skip" on each leaves that answer empty`, [q.level, q.enjoy, q.spoil, q.again, (await kept(g)).enjoy], ['send', [], [], '', []]);
      const up = [];
      for (let i = 0; i < 4; i++) { await press(g, 'back'); up.push((await cardNow(g)).level); }
      await press(g, 'back'); up.push((await cardNow(g)).view);
      t.eq(`${tag}: "back" steps up the card and out to the about scroll`, up, ['q3', 'q2', 'q1', 'stars', 'about']);
      // a closed sheet, a refused one, and none
      await press(g, 'tell'); await press(g, 'star3'); await g.frames(30);
      await P(g, () => { navigator.share = () => Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' })); return 1; });
      await press(g, 'send'); await g.frames(3);
      t.eq(`${tag}: a closed sheet leaves the card where it was`, [await scene(g), (await cardNow(g)).level], ['friends', 'q1']);
      const text = `Ronin dev (dev), ${w}x${h}\nstars: 3 of 5\nseals: night 1 light, night 2 blood\nlast night: 3, earth, 12 fell, 4 sent home, 60 s`;
      for (const [how, set] of [['no share sheet', 'navigator.share = undefined'], ['a refused share sheet', "navigator.share = () => Promise.reject(Object.assign(new Error('x'), { name: 'NotAllowedError' }))"], ['a share sheet that throws', "navigator.share = () => { throw new Error('x'); }"]]) {
        await g.ev(set); await press(g, 'send'); await g.frames(4);
        const pan = await P(g, () => ({ s: E.sceneName, text: E.scene.text, ta: document.querySelector('textarea') && document.querySelector('textarea').value }));
        t.eq(`${tag}: with ${how} the copy panel opens with the same text`, pan, { s: '__export', text, ta: text });
        await g.tap(16 + 42, 30); await g.frames(3);
        t.eq(`${tag}: ${how}: its Back returns to the card as it was, nothing taken`, [await scene(g), (await cardNow(g)).level, await P(g, () => !!document.querySelector('textarea'))], ['friends', 'q1', false]);
      }
      await g.ev('navigator.share = undefined'); await press(g, 'send'); await g.frames(4); await shot(g, 'copy');
      await g.tap(w / 2, h - 40); await g.frames(3); await g.tap(16 + 42, 30); await g.frames(3);
      t.eq(`${tag}: copied in the panel, then Back: THANK YOU`, [await scene(g), (await cardNow(g)).level], ['friends', 'bye']);
      await g.tap(w / 2, h / 2); await g.frames(3); await press(g, 'tell'); await press(g, 'star1'); await g.frames(30); for (const id of ['skip', 'skip', 'skip', 'done']) await press(g, id);
      t.eq(`${tag}: "done" leaves without a thank you, to where it was opened from`, [await scene(g), (await cardNow(g)).view], ['friends', 'about']);
      t.eq(`${tag}: no console errors (card)`, g.errors(), []); await g.close();
    }
    // 6: the dawn's strip
    {
      const g = await title(t, w, h, SAVE);
      await dawn(g);
      const R = await strip(g), B = await dawnBtns(g);
      t.ok(`${tag}: a won dawn, never answered: the strip is up with the buttons`, !!R && (await kept(g)).offers === 1, JSON.stringify(await kept(g)));
      const parts = [R.star1, R.star2, R.star3, R.star4, R.star5, R.notnow];
      t.ok(`${tag}: its touches are 44 px, none over another, the stars' inside the paper`, parts.every((r) => r.w >= 44 && r.h >= 44 && r.x >= R.paper.x && r.x + r.w <= R.paper.x + R.paper.w) && parts.slice(0, 5).every((r) => r.y >= R.paper.y && r.y + r.h <= R.paper.y + R.paper.h) && parts.every((r, i) => parts.every((q, j) => i === j || !overlap(r, q))), JSON.stringify(R));
      t.ok(`${tag}: it covers neither AGAIN nor JOURNEY`, !overlap(R.paper, B.again) && !overlap(R.paper, B.journey), JSON.stringify({ R: R.paper, B }));
      
      await g.tap(R.paper.x + 12, R.paper.y + 10); await g.frames(3);
      t.ok(`${tag}: its bare paper does nothing`, !!(await strip(g)) && (await scene(g)) === 'play' && !(await cardNow(g)), '');
      // two fingers, both lift orders: whichever went down first owns the dawn
      const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
      for (const order of ['first first', 'second first']) {
        await g.down(...mid(R.star3), 1); await g.frames(2); await g.down(...mid(B.journey), 2); await g.frames(2);
        const lift = [[mid(B.journey), 2], [mid(R.star3), 1]]; if (order === 'first first') lift.reverse();
        for (const [p, id] of lift) { await g.up(...p, id); await g.frames(2); }
        const c = await cardNow(g);
        t.ok(`${tag}: a finger on a star, a second on JOURNEY, lifted ${order}: the card opens, JOURNEY does not`, (await scene(g)) === 'play' && c && c.stars === 3 && c.level === 'q1', JSON.stringify([await scene(g), c]));
        await press(g, 'back');
        t.ok(`${tag}: "back" returns to the same dawn`, (await scene(g)) === 'play' && !(await cardNow(g)) && (await P(g, () => S.over && !!S.dawn)), '');
        await P(g, () => { E.save.set('friends', { stars: 0, enjoy: [], spoil: [], again: '', offers: 1, refused: 0, answered: false }); S.dawn.strip = true; return 1; }); await g.frames(3);
      }
      await g.close();
      for (const order of ['first first', 'second first']) {
        const g2 = await title(t, w, h, SAVE); await dawn(g2);
        const R2 = await strip(g2), B2 = await dawnBtns(g2);
        await g2.down(...mid(B2.journey), 1); await g2.frames(2); await g2.down(...mid(R2.star2), 2); await g2.frames(2);
        const lift = [[mid(R2.star2), 2], [mid(B2.journey), 1]]; if (order === 'first first') lift.reverse();
        for (const [p, id] of lift) { await g2.up(...p, id); await g2.frames(2); }
        t.eq(`${tag}: a finger on JOURNEY, a second on a star, lifted ${order}: the journey, no card, nothing answered`, [await scene(g2), (await kept(g2)).answered], ['journey', false]);
        await g2.close();
      }
    }
    {
      const g = await title(t, w, h, SAVE);
      await dawn(g);
      let B = await dawnBtns(g);
      await touch(g, (await strip(g)).notnow);
      t.eq(`${tag}: "not now" folds it away, once refused`, [await strip(g), (await kept(g)).refused, await scene(g)], [null, 1, 'play']);
      await touch(g, B.again); await g.frames(3);
      t.ok(`${tag}: AGAIN goes again as before`, (await scene(g)) === 'play' && !(await P(g, () => S.over)), '');
      await dawn(g); t.ok(`${tag}: the next won dawn offers it once more`, !!(await strip(g)) && (await kept(g)).offers === 2, JSON.stringify(await kept(g)));
      await touch(g, (await strip(g)).notnow);
      await dawn(g); t.eq(`${tag}: "not now" twice: never again`, [await strip(g), await kept(g)], [null, { ...NEW, offers: 2, refused: 2 }]);
      B = await dawnBtns(g); await touch(g, B.journey); await g.frames(3); t.eq(`${tag}: JOURNEY as before`, await scene(g), 'journey');
      await g.close();
    }
    {
      const g = await title(t, w, h, SAVE);
      await dawn(g, { lost: true });
      t.eq(`${tag}: a lost night: no strip, none counted`, [await strip(g), (await kept(g)).offers], [null, 0]);
      for (const [n, button] of [[1, 'again'], [2, 'journey']]) {
        await dawn(g); t.ok(`${tag}: offer ${n} is up`, !!(await strip(g)) && (await kept(g)).offers === n, JSON.stringify(await kept(g)));
        await touch(g, (await dawnBtns(g))[button]); await g.frames(3);
        t.eq(`${tag}: left untouched, ${button.toUpperCase()} still answers`, [await scene(g), await P(g, () => !!S.over)], button === 'again' ? ['play', false] : ['journey', true]);
      }
      await dawn(g); t.eq(`${tag}: left untouched twice: never again`, [await strip(g), await kept(g)], [null, { ...NEW, offers: 2 }]);
      await g.close();
      const g2 = await title(t, w, h, SAVE);
      await dawn(g2); await touch(g2, (await strip(g2)).star5); await g2.frames(3);
      t.eq(`${tag}: a star on the strip: question 1 with five, kept`, [(await cardNow(g2)).level, (await cardNow(g2)).stars, await kept(g2)], ['q1', 5, { ...NEW, stars: 5, offers: 1, answered: true }]);
      await shot(g2, 'card-over-dawn');
      await press(g2, 'back');
      t.eq(`${tag}: "back" returns to the dawn, the strip gone`, [await scene(g2), await cardNow(g2), await strip(g2)], ['play', null, null]);
      await touch(g2, (await dawnBtns(g2)).again); await dawn(g2);
      t.eq(`${tag}: after an answer it is never offered again`, await strip(g2), null);
      t.eq(`${tag}: no console errors (dawn)`, g2.errors(), []); await g2.close();
    }
    // the card's ground: on a won dawn of nights 1, 2, 4 and 7 (and the gate, 5, where it stands right) it meets nothing of the dawn's.
    // Stage rects for the words, the seal and its name, the marks (the game's own boxes), the character's brush points, and him: his place is
    // by hand (x the ronin's, 50 left and 70 right of it for his blade; 140 up from the ground the dawn's crane has lowered).
    for (const night of [1, 2, 4, 5, 7]) {
      const g = await title(t, w, h, SAVE);
      await dawn(g, { night }); await g.frames(600);
      const R = await strip(g);
      const bad = R && await P(g, () => {
        const D = S.dawn, T = E.game.TUNING, gate = arg.night === 5, rx = gate ? T.place.gate.rx : T.stage.ronin, fy = gate ? T.place.gate.crane : T.ending.crane;
        const scr = (x0, y0, x1, y1) => { const a = G.play.geo.toScreen(x0, y0), b = G.play.geo.toScreen(x1, y1); return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y }; };
        const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
        const P0 = arg.R.paper, mine = [{ x: P0.x - 4, y: P0.y - 5, w: P0.w + 8, h: P0.h + 10 }]; // the card as drawn: the paper and its rods
        const things = { him: scr(rx - 50, T.stage.ground + fy - 140, rx + 70, T.stage.ground + fy), again: G.play.againRect(E), journey: G.play.menuRect(E), seal: G.play.geo.sealRect(E) };
        (D.boxes || []).forEach((b, i) => { things['words' + i] = scr(...b); }); (D.markBoxes || []).forEach((b, i) => { things['mark' + i] = scr(...b); });
        (D.ink.full || []).forEach((B, i) => B.P.forEach((p, j) => { things[`ink${i}.${j}`] = scr(p.x - p.w / 2, p.y - p.w / 2, p.x + p.w / 2, p.y + p.w / 2); }));
        const out = [];
        for (const [name, r] of Object.entries(things)) if (r && mine.some((m) => hit(m, r))) out.push([name, r]);
        if (!(D.boxes || []).length || !(D.ink.full || []).length) out.push(['nothing to measure', D.boxes]);
        if (P0.x < 0 || P0.y < 0 || P0.x + P0.w > E.w || P0.y + P0.h > E.h) out.push(['off the screen', P0]);
        return out.slice(0, 6);
      }, { night, R });
      t.ok(`${tag}: night ${night}: the card is up and meets no one of him, the character, the seal, the words, the marks, JOURNEY, AGAIN`, !!R && !bad.length, JSON.stringify({ R: R && R.paper, bad }));
      if (night !== 5) await shot(g, `dawn-card-${night}`);
      await g.close();
    }
    // 9: held upright over each, then turned back
    for (const where of ['about', 'card', 'dawn card']) {
      const g = await title(t, w, h, SAVE);
      if (where === 'dawn card') { await dawn(g); await touch(g, (await strip(g)).star4); }
      else { await openAbout(g); if (where === 'card') { await press(g, 'tell'); await press(g, 'star4'); await g.frames(30); await press(g, 'chip2'); } }
      const before = await cardNow(g), at = await cardRects(g), key = where === 'about' ? 'tell' : 'back';
      await g.page.setViewportSize({ width: h, height: w }); for (let i = 0; i < 120 && (await g.ev(() => window.__engine.w)) !== h; i++) await g.frames(1);
      await g.frames(3);
      const s = await words(g); await g.tap(at[key].x + at[key].w / 2, at[key].y + at[key].h / 2); await g.tap(h / 2, w / 2); await g.frames(3);
      t.ok(`${tag}: ${where}: held upright the turn card covers it, and taps do nothing`, /TURN THE PHONE/.test(s) && !/TELL US|THANK YOU|ENJOY/.test(s) && JSON.stringify(await cardNow(g)) === JSON.stringify(before), s);
      await shot(g, 'upright-' + where.replace(' ', '-'));
      await g.page.setViewportSize({ width: w, height: h }); for (let i = 0; i < 120 && (await g.ev(() => window.__engine.w)) !== w; i++) await g.frames(1);
      await g.frames(3);
      t.eq(`${tag}: ${where}: turned back, it is where it was`, [await cardNow(g), await cardRects(g)], [before, at]);
      await g.close();
    }
    // 7: the road's button
    {
      const g = await title(t, w, h, SAVE);
      await g.tap(w / 2, h / 2); await g.frames(30);
      const s = await words(g);
      t.ok(`${tag}: the road's button reads "tutorial", not "lesson"`, /tutorial/.test(s) && !/\|lesson\|/.test(`|${s}|`), s);
      await shot(g, 'road');
      await touch(g, await P(g, () => G.play.geo.jLesson(E))); await g.frames(5);
      t.ok(`${tag}: and it opens the lesson`, (await scene(g)) === 'play' && (await P(g, () => !!S.lesson)), '');
      await g.close();
    }
  }
  // the page hidden under a finger (faked visibility), over the strip: the finger is forgotten, the buttons answer the next
  {
    const g = await title(t, 844, 390, SAVE); await dawn(g);
    const R = await strip(g), B = await dawnBtns(g);
    await g.down(R.star2.x + 20, R.star2.y + 20, 1); await g.frames(2);
    await g.ev(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await g.ev(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); Object.defineProperty(document, 'hidden', { value: false, configurable: true }); }); await g.frames(2);
    await touch(g, B.journey, 2); await g.frames(3);
    t.eq('the page hidden under a finger on a star: JOURNEY still answers the next touch', await scene(g), 'journey');
    await g.close();
  }
  // the safe area of a notched phone (faked CSS insets): the card, and the strip between the buttons
  {
    const g = await title(t, 874, 402, SAVE);
    await g.ev(() => { const s = document.documentElement.style; s.setProperty('--sal', '62px'); s.setProperty('--sar', '62px'); s.setProperty('--sab', '20px'); window.__engine._safe = null; });
    await openAbout(g); await press(g, 'tell');
    const inside = async () => Object.values(await cardRects(g)).every((r) => r.x >= 62 && r.x + r.w <= 812 && r.y + r.h <= 382 && r.w >= 43.9 && r.h >= 43.9);
    t.ok('notched 874x402: the stars are inside the safe area, 44 px', await inside(), JSON.stringify(await cardRects(g)));
    await press(g, 'star4'); await g.frames(30); await shot(g, 'safe-q1');
    t.ok('notched 874x402: question 1 too', await inside(), JSON.stringify(await cardRects(g)));
    await P(g, () => { E.save.set('friends', { stars: 0, enjoy: [], spoil: [], again: '', offers: 0, refused: 0, answered: false }); return 1; });
    await dawn(g);
    const R = await strip(g), B = await dawnBtns(g);
    t.ok('notched 874x402: the card is in the top-left corner, inside the safe area, clear of both buttons', R && R.paper.x >= 66 && R.paper.x < 120 && R.paper.y >= 5 && R.paper.y + R.paper.h < B.journey.y && !overlap(R.paper, B.again), JSON.stringify({ R, B }));
    await shot(g, 'safe-dawn');
    await g.close();
  }
  // 8: the save. A version-13 save, dev and release, and a fresh one
  {
    const V13 = { ...SAVE, roadSeen: [2, 3, 4], last: 4, bestBT: 7, wear: { sword: 'e6' }, impact: false, nights: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [i, { best: i, seals: { void: 'light', earth: 'earth', fire: 'blood' } }])), duels: { 4: true }, duelSeen: ['parry'], __tune: { 'bt.secs': 6 } };
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 13, data: V13 } });
    await g.frames(3);
    const d = await P(g, () => { E.save.set('probe', 1); return JSON.parse(localStorage.getItem('game:ronin')); });
    t.ok('a version-13 save loads as 15 (v0.45) with everything it had and the empty answers', d.__v === 15 && Object.entries(V13).filter(([k]) => k !== 'crestSeen' && k !== 'dawn4Seen').every(([k, v]) => JSON.stringify(d.data[k]) === JSON.stringify(v)) && JSON.stringify(d.data.friends) === JSON.stringify(NEW), JSON.stringify(d));
    const rel = await P(g, () => { localStorage.setItem('game:ronin.release', JSON.stringify({ __v: 13, data: arg })); const R = new E.save.constructor('ronin', E.game.saveVersion, E.game.migrate, 'release'); R.set('probe', 1); return JSON.parse(localStorage.getItem('game:ronin.release')); }, V13);
    t.ok("the release channel's save the same", rel.__v === 15 && Object.entries(V13).filter(([k]) => k !== 'crestSeen' && k !== 'dawn4Seen').every(([k, v]) => JSON.stringify(rel.data[k]) === JSON.stringify(v)) && JSON.stringify(rel.data.friends) === JSON.stringify(NEW), JSON.stringify(rel));
    await g.close();
    const f = await t.boot({ slug: 'ronin', w: 844, h: 390, save: {} });
    await f.until(() => window.__engine.game.scenes.menu.ready(window.__engine), 900);
    t.eq('a fresh save: nothing answered', await kept(f), NEW);
    await f.tap(422, 195); await f.frames(30);
    await touch(f, await P(f, () => G.journey.stopRect(0, E))); await f.until(() => window.__engine.sceneName === 'play', 900); await f.frames(3);
    t.ok('and it boots to the lesson as before', await P(f, () => !!S.lesson), '');
    t.eq('no console errors (save)', f.errors(), []); await f.close();
  }
}
