// v0.43 (prd-v0.43): the faults a fresh read found (REVIEW-2026-12-21.md). Real strokes, taps and keys sent between frames; literals only.
// Set up directly (said here): a man put in range and the shuriken filled (bullet time), the incense clock run down (a dawn), the exposure set
// (`S.rn.exp`), the viewport turned and the engine's resize called (upright), the engine's own `onPause` for a hidden page (a real
// visibilitychange trips the harness itself), image requests held or refused by the page's router (a slow link).
import { duel, put, shape, S as SS, tapShu } from './_kit.mjs';
import { readFileSync } from 'node:fs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
const turn = async (g, w, h) => { await g.page.setViewportSize({ width: w, height: h }); await g.ev(() => window.__engine.resize()); await g.frames(3); };
async function open(t, w = 844, h = 390, save = { lessonDone: true }) { const g = await t.boot({ lean: true, slug: 'ronin', w, h, save }); await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600); return g; }
async function night(g, o) { await g.ev((o) => { const E = window.__engine; E.setScene('play', o || undefined); const S = E.game.scenes.play.state; if (!o) { S.waves = []; S.pending = []; } }, o || null); await g.frames(3); }

// 1. a stroke begun as bullet time opens is judged as drawn
async function ramp(t, delay, how, lift = false) {
  const g = await duel(t, { w: 874, h: 402, save: { lessonDone: true } });
  const id = await put(g, { kit: 'slash', dx: 150 }); await g.frames(3);
  await SS(g, (S) => { S.focus = 1; });
  const edges = await shape(g, id, 'edges');
  const xs = edges.flatMap((e) => [e.s[0], e.s[2]]), ys = edges.flatMap((e) => [e.s[1], e.s[3]]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys);
  const big = edges.slice().sort((a, b) => Math.hypot(b.s[2] - b.s[0], b.s[3] - b.s[1]) - Math.hypot(a.s[2] - a.s[0], a.s[3] - a.s[1]))[0].s, my = (big[1] + big[3]) / 2;
  const A = [x0 - 35, my], C = [x1 + 35, my], pts = how === 'curve' ? [A, [x0 - 35, y0 - 40], [x1 + 35, y0 - 40], C] : [A, C];
  const sp = []; for (const p of pts) sp.push(await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p));
  await tapShu(g); await g.frames(delay);
  const ph0 = await SS(g, (S) => S.pk && S.pk.ph);
  await g.down(sp[0].x, sp[0].y, 7);
  for (let i = 1; i < sp.length; i++) for (let k = 1; k <= 3; k++) { await g.frames(1); await g.move(sp[i - 1].x + (sp[i].x - sp[i - 1].x) * k / 3, sp[i - 1].y + (sp[i].y - sp[i - 1].y) * k / 3, 7); }
  if (lift) await g.up(sp[sp.length - 1].x, sp[sp.length - 1].y, 7);
  await g.frames(30);
  const r = await SS(g, (S) => ({ ph: S.pk && S.pk.ph, clangs: S.pk ? S.pk.clangs.length : -1, marks: S.pk ? S.pk.marks.map((m) => m.k) : null, focus: S.focus }));
  if (!lift) await g.up(sp[sp.length - 1].x, sp[sp.length - 1].y, 7);
  await g.frames(1);
  await g.close(); return { ph0, ...r };
}

export default async function (t) {
  // ---- 1
  for (const delay of [30, 0, 6]) {
    const c = await ramp(t, delay, 'curve');
    t.ok(`1. a curve drawn round a blade, begun ${delay} frames after the tap (${delay < 21 ? 'in' : 'after'} the opening): the man is marked cut, no clang, bullet time goes on`, c.ph === 'draw' && c.clangs === 0 && c.marks.length === 1 && c.marks[0] === 'cut' && c.ph0 === (delay < 21 ? 'in' : 'draw'), JSON.stringify(c));
  }
  // a stroke begun and lifted wholly inside the opening is judged when drawing begins, as the same stroke drawn just after it: its mark, or its clang
  for (const how of ['curve', 'straight']) {
    const a = await ramp(t, 0, how, true), b = await ramp(t, 30, how, true), { ph0, ...ra } = a, { ph0: p1, ...rb } = b;
    t.ok(`1. a ${how} stroke begun and lifted in the opening (${ph0}) ends as the same stroke lifted after it (${p1})`, ph0 === 'in' && p1 === 'draw' && JSON.stringify(ra) === JSON.stringify(rb) && (how === 'curve' ? ra.marks.length === 1 : ra.clangs >= 1), JSON.stringify({ a, b }));
  }
  { const c = await ramp(t, 0, 'straight');
    t.ok('1. a straight stroke through his blade begun in the opening still clangs and ends bullet time', c.ph !== 'draw' && c.clangs >= 1 && c.focus < 1, JSON.stringify(c)); }

  // ---- 2. a slow first visit
  for (const mode of ['slow', 'fail']) {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, save: { lessonDone: true } });
    const held = [];
    await g.page.route('**/assets/*.webp', (r) => (mode === 'slow' ? held.push(r) : r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })));
    await g.page.reload({ waitUntil: 'commit' }); await new Promise((r) => setTimeout(r, 1500)); await g.page.waitForFunction(() => !!window.__engine && !!window.__replay, null, { polling: 100 });
    // the harness waits for every request to settle between frames; held ones never do, so the frames here are sent raw
    const raw = (n) => g.ev((n) => { for (let i = 0; i < n; i++) window.__replay.frame([]); }, n);
    await raw(330); // past paint.wait (4 s)
    const art = () => P(g, () => { const a = geo.art(); return { ron: [a.ron.ok, a.ron.bad, !!a.ron.late, !!a.ron.arrived], nin: [a.nin.ok, a.nin.bad, !!a.nin.late], herm: [a.herm.ok, a.herm.bad] }; });
    await raw(30); const ready = await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine));
    const a0 = await art();
    t.ok(`2. ${mode}: after the wait the title is ready and the figures are the fallback`, ready && !a0.ron[0] && a0.ron[1], JSON.stringify(a0));
    await g.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; }); await raw(3);
    if (mode === 'slow') {
      for (const r of held.splice(0)) await r.continue();
      for (let i = 0; i < 300 && !(await art()).ron[3]; i++) { await raw(2); await g.page.waitForTimeout(40); }
      await g.page.waitForTimeout(500);
      const a1 = await art();
      t.ok('2. slow: the set arrives late, in the middle of the first night: it is held, not taken up', a1.ron[3] && !a1.ron[0] && a1.ron[1] && a1.ron[2], JSON.stringify(a1));
      let same = true; for (let i = 0; i < 6; i++) { await g.frames(600); const a = await art(); same = same && !a.ron[0] && a.ron[1]; }
      const over = await P(g, () => ({ over: !!S.over, now: Math.round(S.now) }));
      t.ok('2. slow: the night is fought on the fallback to the end (3,600 frames, no change of figures)', same && over.over, JSON.stringify(over));
      await g.ev(() => window.__engine.setScene('journey')); await g.frames(3);
      const a2 = await art();
      t.ok('2. slow: the next scene takes the arrived set up: painted', a2.ron[0] && !a2.ron[1] && !a2.ron[2] && a2.nin[0], JSON.stringify(a2));
      await night(g); const a3 = await art();
      t.ok('2. slow: the next night is painted', a3.ron[0] && a3.nin[0], JSON.stringify(a3));
    } else {
      await raw(120); await g.ev(() => window.__engine.setScene('journey')); await raw(3); await g.ev(() => window.__engine.setScene('play')); await raw(300);
      const a1 = await art();
      t.ok('2. fail: with the files refused the fallback stays, scene after scene', !a1.ron[0] && a1.ron[1] && !a1.ron[2] && !a1.herm[0], JSON.stringify(a1));
    }
    t.eq(`2. ${mode}: no console errors`, g.errors(), []);
    await g.close();
  }

  // ---- 3. upright pauses
  { const g = await open(t); await night(g);
    await g.frames(30); const c0 = await P(g, () => Math.round(S.clock * 100));
    await turn(g, 390, 844);
    const a = await P(g, () => ({ paused: !!S.pause, clock: Math.round(S.clock * 100) }));
    await g.frames(120); await turn(g, 844, 390); await g.frames(120);
    const b = await P(g, () => ({ paused: !!S.pause, clock: Math.round(S.clock * 100) }));
    t.ok('3. the view made upright mid-night pauses it; turned back, nothing moves until the player resumes', a.paused && b.paused && a.clock === b.clock && a.clock <= c0, JSON.stringify({ c0, a, b }));
    const row = await P(g, () => geo.pauseRows(E).find((q) => q.k === 'resume')); await g.tap(...mid(row)); await g.frames(30);
    const c = await P(g, () => ({ paused: !!S.pause, clock: Math.round(S.clock * 100) }));
    t.ok('3. RESUME: the night goes on', !c.paused && c.clock < b.clock, JSON.stringify({ b, c }));
    await g.close(); }
  { const g = await open(t); await night(g, { duel: true }); await g.frames(10);
    await turn(g, 390, 844); const a = await P(g, () => ({ paused: !!S.pause, duel: !!S.duel }));
    t.ok('3. in the duel: upright pauses as the pause button does', a.paused && a.duel, JSON.stringify(a)); await g.close(); }
  { const g = await open(t, 844, 390, {}); await night(g, { lesson: true }); await g.frames(10);
    await turn(g, 390, 844); const a = await P(g, () => ({ paused: !!S.pause, lesson: !!S.lesson }));
    t.ok('3. in the lesson (it has no pause button): upright does not pause it, as before', !a.paused && a.lesson, JSON.stringify(a)); await g.close(); }

  for (const when of [3, 40]) { const g = await open(t, 874, 402); await night(g); await put(g, { kit: 'slash', dx: 170, tell: 0.3 }); await P(g, () => { S.focus = 1; return 1; }); await tapShu(g); await g.frames(when);
    await turn(g, 402, 874); const b0 = await P(g, () => S.pk && +S.pk.t.toFixed(5)); await g.frames(30); await turn(g, 874, 402); await g.frames(30);
    const b1 = await P(g, () => ({ t: S.pk && +S.pk.t.toFixed(5), paused: !!S.pause }));
    t.ok(`3. upright in bullet time (${when} frames in): paused, its clock still`, b1.paused && b0 != null && b1.t === b0, JSON.stringify({ b0, b1 }));
    await g.tapRect(await P(g, () => { const r = geo.pauseRows(E).find((q) => q.k === 'resume'); return r.r || r; })); await g.frames(5);
    t.ok('3. and RESUME lets bullet time run on', await P(g, () => !S.pause && (!S.pk || S.pk.t > arg), b0)); await g.close(); }
  // ---- 4. audio resumes whenever not running
  { const sk = readFileSync(new URL('../../../skeleton/src/engine.js', import.meta.url), 'utf8'), ro = readFileSync(new URL('../../../games/ronin/src/engine.js', import.meta.url), 'utf8');
    t.ok("4. the skeleton's engine and Ronin's carry the same audio resume line", sk.includes("this.ctx.state !== 'running'") && ro.includes("this.ctx.state !== 'running'"));
    const g = await open(t);
    const n = await g.ev(() => { const A = window.__engine.audio, out = []; for (const st of ['interrupted', 'suspended', 'running']) { let k = 0; A.ctx = { state: st, resume() { k++; } }; A.unlock(); out.push([st, k]); } return out; });
    t.eq('4. resumed from interrupted and suspended, not when running', n, [['interrupted', 1], ['suspended', 1], ['running', 0]]); await g.close(); }

  // ---- 5. the lesson cannot be left deaf to touches
  { const g = await open(t, 844, 390, {}); await night(g, { lesson: true }); await g.frames(20);
    await g.down(300, 200, 7); await g.frames(3);
    const a = await P(g, () => ({ down: S.down, lesson: !!S.lesson }));
    await g.ev(() => { const E = window.__engine; E.save.flush(); E.scene.onPause(E); }); await g.frames(3);
    await g.down(320, 210, 8); await g.frames(2);
    const b = await P(g, () => ({ down: S.down, pid: S.pid }));
    t.ok('5. a touch held while the page hides in a lesson (no lift): the next touch is taken', a.down && a.lesson && b.down && b.pid === 8, JSON.stringify({ a, b }));
    await g.up(320, 210, 8); await g.close(); }

  // ---- 6. a second finger does nothing
  { const g = await open(t); await night(g);
    const r = await P(g, () => geo.pauseRect(E)), [px, py] = mid(r);
    await g.down(px, py, 1); await g.frames(1); await g.down(300, 200, 2); await g.frames(1); await g.up(px, py, 1); await g.frames(2);
    t.ok('6. a touch down on the pause button, a second elsewhere, the first lifted on the button: the night pauses', await P(g, () => !!S.pause)); await g.up(300, 200, 2); await g.close(); }
  for (const which of ['again', 'journey']) {
    const g = await open(t); await night(g);
    await P(g, () => { S.clock = 0.05; return 1; });
    await g.until(() => { const D = window.__engine.game.scenes.play.state.dawn; return D && D.t > 14; }, 2400);
    const r = await P(g, () => geo.dawnRects(E)), [px, py] = mid(r[which]);
    await g.down(px, py, 1); await g.frames(1); await g.down(200, 120, 2); await g.frames(1); await g.up(px, py, 1); await g.frames(3);
    const sc = await P(g, () => E.sceneName);
    t.eq(`6. the dawn's ${which.toUpperCase()}, a second finger down elsewhere between: it answers`, sc, which === 'again' ? 'play' : 'journey');
    if (which === 'again') t.ok('6. AGAIN began a new night', await P(g, () => !S.over && !S.dawn && S.now < 2));
    await g.up(200, 120, 2); await g.close();
  }

  // ---- 7. a refused tap is refused
  async function spy(g) { await g.ev(() => { window.__sq = 0; const Ac = window.AudioContext || window.webkitAudioContext, o = Ac.prototype.createOscillator; Ac.prototype.createOscillator = function () { const os = o.call(this), s = os.start.bind(os); os.start = (...a) => { if (os.type === 'square') window.__sq++; return s(...a); }; return os; }; }); }
  for (const full of [true, false]) {
    const g = await duel(t, { w: 874, h: 402, save: { lessonDone: true } });
    await put(g, { kit: 'slash', dx: 150 }); await g.frames(3); await spy(g);
    await g.tap(40, 380); await g.frames(2); // the first touch makes the audio (a stroke, not a tap on a button)
    await g.ev(() => { window.__sq = 0; });
    await SS(g, (S) => { S.focus = S.focus; }); await g.ev((full) => { const S = window.__engine.game.scenes.play.state; S.focus = full ? 1 : 0.3; S.rn.exp = 1; S.deadId = -1; }, full);
    await tapShu(g); await g.frames(3);
    const r = await SS(g, (S) => ({ pk: !!S.pk }));
    const sq = await g.ev(() => window.__sq);
    if (full) t.ok('7. exposed, the shuriken full: a tap on its button opens bullet time and no refusal is heard', r.pk && sq === 0, JSON.stringify({ r, sq }));
    else t.ok('7. exposed, the shuriken not full: the tap is refused and the refusal is heard once', !r.pk && sq === 1, JSON.stringify({ r, sq }));
    await g.close();
  }

  // ---- 8. the numbers moved into TUNING keep their values
  { const g = await open(t);
    const v = await P(g, () => ({ cut: [T.cut.trailCap, T.cut.whiffLen, T.cut.duelMiss, T.cut.underShu], bt: [T.bt.rest, T.bt.fall], move: [T.move.climbOff, T.move.climbAt], eave: T.place.gate.eave.down }));
    t.eq('8. trail cap 700, whiff 45, duel miss 30, underShu [60, 160]; the replay: click 1.18, end 1.5; the fall: hold 0.45, slow 0.16, end 1.5; climb 74/17 at 0.28/0.84; the eave 22',
      v, { cut: [700, 45, 30, [60, 160]], bt: [{ click: 1.18, end: 1.5 }, { hold: 0.45, slow: 0.16, end: 1.5 }], move: [[74, 17], [0.28, 0.84]], eave: 22 });
    await g.close(); }

  // ---- 9. a pending tap at the dawn, the seal and the duel's card is settled only by the lift of the finger that owns it, in either order
  // set up directly (said here): the duel's end (S.duel.over, its clock past the card's wake), the incense clock run down (a dawn)
  for (const [what, order] of [['AGAIN', 'other first'], ['ROAD', 'other first'], ['AGAIN', 'button first'], ['ROAD', 'button first']]) {
    const g = await open(t, 874, 402, { lessonDone: true, dawnSeen: true });
    await g.ev(() => { const E = window.__engine; E.setScene('play', { duel: true }); }); await g.frames(3);
    await P(g, () => { S.duel.over = 'lost'; S.duel.overT = 99; return 1; }); await g.frames(2);
    const R = await P(g, () => geo.dawnRects(E)), at = mid(what === 'AGAIN' ? R.again : R.journey), n0 = await P(g, () => S.now);
    await g.down(at[0], at[1], 51); await g.frames(1); await g.down(437, 150, 52); await g.frames(2);
    if (order === 'other first') { await g.up(437, 150, 52); await g.frames(1); await g.up(at[0], at[1], 51); } else { await g.up(at[0], at[1], 51); await g.frames(1); await g.up(437, 150, 52); }
    await g.frames(3);
    const r = await g.ev(([n0]) => { const E = window.__engine, S = E.game.scenes.play.state; return E.scene !== E.game.scenes.play ? 'left' : S.now < n0 ? 'new duel' : 'stayed'; }, [n0]);
    t.ok(`9. the duel's card, ${what}, a second finger, ${order}: ${what === 'AGAIN' ? 'a new duel' : 'the road'}`, r === (what === 'AGAIN' ? 'new duel' : 'left'), r);
    await g.close();
  }
  for (const order of ['other first', 'button first']) {
    const g = await open(t, 874, 402, { lessonDone: true, dawnSeen: true });
    await night(g); await P(g, () => { S.clock = 0.2; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.now - S.overAt > window.__engine.game.TUNING.over.wait + 0.35; }, 3000);
    await P(g, () => { const D = S.dawn; D.skip = true; D.t = Math.max(D.t, D.readyAt); S.hs = 0; S.overAt = S.now - T.over.wait + 0.3; return 1; }); await g.frames(60);
    const sr = await P(g, () => geo.sealRect(E)); if (!sr) { t.ok('9. the dawn has its seal', false); await g.close(); continue; }
    const at = mid(sr);
    await g.down(at[0], at[1], 53); await g.frames(1); await g.down(437, 150, 54); await g.frames(2);
    if (order === 'other first') { await g.up(437, 150, 54); await g.frames(1); await g.up(at[0], at[1], 53); } else { await g.up(at[0], at[1], 53); await g.frames(1); await g.up(437, 150, 54); }
    await g.frames(3);
    t.ok(`9. the dawn's seal, a second finger, ${order}: the seven seals open`, await P(g, () => !!geo.card()));
    await g.close();
  }
}
