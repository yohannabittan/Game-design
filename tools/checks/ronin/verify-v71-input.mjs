// Verifier v71 (Ronin v0.43, prd-v0.43 items 1, 3, 6, 7): bullet time's opening, the pause upright, a second finger, the refused tap. Written
// from the acceptance list before reading the builder's checks. Set up by hand (said at each use): a night with no waves, men placed, the
// shuriken full (S.focus), him exposed (S.rn.exp), the incense nearly out (S.clock). Every tap, stroke and turn of the phone is a real event.
import { night, put, marks, tapShu, line, man, SAVE } from './_verify-v67-kit.mjs';

const W = 874, H = 402;
const PAUSE = [838, 28], RESUME = [437, 139], AGAIN = [798, 366], JOURNEY = [76, 366];
const pk = (g) => g.S(() => (S.pk ? { ph: S.pk.ph, marks: S.pk.marks.map((m) => m.k) } : null));
// the rig delivers the resize event between frames, late under load: step single frames until the engine sees it (at most a few frames of play)
const turn = async (g, up) => { const w = up ? H : W; await g.page.setViewportSize(up ? { width: H, height: W } : { width: W, height: H }); for (let i = 0; i < 60 && (await g.ev(() => window.__engine.w)) !== w; i++) { await g.frames(1); await g.page.evaluate(() => new Promise((r) => setTimeout(r, 0))); } await g.frames(1); };
// counts the refusal tone (a square wave at 170 Hz sliding to 110) as the audio graph is asked for it
const ear = (g) => g.ev(() => {
  if (window.__nope) return; window.__nope = { n: 0 };
  const sv = AudioParam.prototype.setValueAtTime, rp = AudioParam.prototype.exponentialRampToValueAtTime;
  AudioParam.prototype.setValueAtTime = function (v, t) { this.__f = v; return sv.call(this, v, t); };
  AudioParam.prototype.exponentialRampToValueAtTime = function (v, t) { if (this.__f === 170 && v === 110) window.__nope.n++; return rp.call(this, v, t); };
});
const nopes = (g) => g.ev(() => window.__nope.n);
// a night whose audio is unlocked by a real touch on the title first (as a player's first tap does)
async function loud(t, n) {
  const g = await t.boot({ slug: 'ronin', w: W, h: H, save: SAVE });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  await g.down(60, 300, 3); await g.frames(1); await g.up(60, 300, 3); await g.frames(2);
  await g.ev((n) => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(n); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.kneel = null; S.inv = 99; }, n);
  await g.frames(2);
  g.S = (fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
  await ear(g);
  return g;
}
const world = (g) => g.S(() => JSON.stringify({ now: +S.now.toFixed(5), clock: +S.clock.toFixed(5), men: S.fighters.map((e) => [e.id, +e.x.toFixed(3), +e.y.toFixed(3), e.state, +(e.st || 0).toFixed(4)]) }));

export default async function (t) {
  // item 1: the same chest stroke begun in the opening (5 frames in), after it, and held still through it; and one begun and lifted inside it
  {
    const res = {};
    for (const how of ['open', 'after', 'held', 'lifted', 'two']) {
      const g = await night(t, 4, { w: W, h: H });
      const a = await put(g, { kit: 'slash', dx: 170, tell: 0.3 });
      await g.S(() => { S.focus = 1; return 1; }); // set up by hand: the shuriken full
      await tapShu(g);
      const m = await marks(g, a), A = [m.chest[0] + 50, m.chest[1] - 70], B = [m.chest[0] - 10, m.chest[1] + 40];
      if (how === 'after') await g.until(() => window.__engine.game.scenes.play.state.pk.ph === 'draw', 60); else await g.frames(5);
      const ph0 = (await pk(g)).ph;
      if (how === 'held') { const P = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), A); await g.down(P.x, P.y); await g.frames(40); await g.up(P.x, P.y); await g.frames(1); await line(g, A, B, 6); }
      else if (how === 'lifted') await line(g, A, B, 3);
      else if (how === 'two') { await line(g, [A[0] + 80, A[1]], [A[0] + 120, A[1] + 30], 2); await line(g, A, B, 6); }
      else if (how === 'open') await line(g, A, B, 24);
      else await line(g, A, B, 6);
      await g.frames(30);
      res[how] = { ph0, after: await pk(g), trail: await g.S(() => S.trail.length), q: await g.S(() => S.btQ && S.btQ.length) };
      await g.close();
    }
    t.ok('a chest stroke begun in the opening (5 frames in, drawn over 24) marks him and bullet time goes on, as the same stroke after it', res.open.ph0 === 'in' && res.open.after && res.open.after.ph === 'draw' && res.open.after.marks.length === 1 && JSON.stringify(res.open.after) === JSON.stringify(res.after.after), JSON.stringify({ open: res.open, after: res.after }));
    t.ok('a finger held still through the opening, then the stroke: one mark, bullet time goes on', res.held.after && res.held.after.ph === 'draw' && res.held.after.marks.length === 1, JSON.stringify(res.held));
    t.ok('two quick strokes, the first in the opening: bullet time goes on, no queue left', res.two.after && res.two.after.ph === 'draw' && res.two.q === 0, JSON.stringify(res.two));
    t.ok('a quick flick begun and lifted inside the opening (0.05 s) is judged when drawing begins: one mark, as the same stroke after it', res.lifted.after && res.lifted.after.marks.length === 1, JSON.stringify(res.lifted));
  }

  // item 3: upright mid-night pauses; turned back nothing moves until RESUME; RESUME then upright at once pauses again; the pause button after
  {
    const g = await night(t, 3, { w: W, h: H, waves: true });
    await g.frames(150);
    await turn(g, true); await g.frames(20);
    const p1 = await g.S(() => !!S.pause);
    await turn(g, false);
    const w0 = await world(g); await g.frames(120); const w1 = await world(g);
    t.ok('upright mid-night: the night is paused, and turned back nothing moves for two seconds', p1 && w0 === w1 && (await g.S(() => !!S.pause)), JSON.stringify({ p1, w0, w1 }));
    await g.tap(...RESUME); await g.frames(3);
    const r1 = await g.S(() => !S.pause), w2 = await world(g); await g.frames(10); const w3 = await world(g);
    t.ok('RESUME: the night goes on', r1 && w2 !== w3, JSON.stringify({ r1 }));
    await turn(g, true); await g.frames(1); await turn(g, false);
    t.ok('upright again at once after RESUME: paused again', await g.S(() => !!S.pause));
    await g.tap(...RESUME); await g.frames(3);
    await g.tap(...PAUSE); await g.frames(2);
    t.ok('the pause button still pauses right after', await g.S(() => !!S.pause));
    await g.tap(...RESUME); await g.frames(3);
    // upright with a finger down in a stroke, lifted while upright, turned back: the stroke is closed, no tap or cut left hanging
    await g.down(500, 200, 21); await g.frames(2); await g.move(540, 220, 21); await g.frames(1);
    await turn(g, true); await g.up(560, 230, 21); await g.frames(5); await turn(g, false);
    t.ok('a stroke held while turned upright is closed, the night paused', await g.S(() => !S.down && !!S.pause), JSON.stringify(await g.S(() => ({ down: S.down, pause: !!S.pause }))));
    // upright, page hidden and shown, turned back: still paused, still nothing moves
    await turn(g, true);
    await g.ev(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
    await g.frames(10);
    await g.ev(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); }); // shown again (no event: the page's own 'visible' handler updates a service worker the rig has not got)
    await turn(g, false); const w4 = await world(g); await g.frames(60);
    t.ok('upright, hidden, shown, back: paused and still', (await g.S(() => !!S.pause)) && w4 === (await world(g)));
    await g.close();
  }
  // item 3 in bullet time: upright in the opening and in the draw; turned back the bullet time clock has not moved
  for (const when of [3, 40]) {
    const g = await night(t, 4, { w: W, h: H });
    await put(g, { kit: 'slash', dx: 170, tell: 0.3 });
    await g.S(() => { S.focus = 1; return 1; }); // set up by hand: the shuriken full
    await tapShu(g); await g.frames(when);
    await turn(g, true); await g.frames(1); const b0 = await g.S(() => S.pk && +S.pk.t.toFixed(5));
    await g.frames(30); await turn(g, false); await g.frames(30);
    const b1 = await g.S(() => S.pk && +S.pk.t.toFixed(5)), pz = await g.S(() => !!S.pause);
    t.ok(`upright in bullet time (${when} frames in): paused, its clock still`, pz && b0 === b1, JSON.stringify({ b0, b1, pz }));
    await g.tap(...RESUME); await g.frames(5);
    t.ok(`  and RESUME lets bullet time run on`, await g.S(() => !S.pause && (!S.pk || S.pk.t > arg)), b1);
    await g.close();
  }

  // item 6: a second finger on the pause button, in both lift orders, and a second finger that also lands on the button
  for (const order of ['first', 'second', 'both']) {
    const g = await night(t, 3, { w: W, h: H });
    await g.down(...PAUSE, 31); await g.frames(1);
    if (order === 'both') await g.down(PAUSE[0] - 10, PAUSE[1] + 6, 32); else await g.down(400, 250, 32);
    await g.frames(2);
    if (order === 'second') { await g.up(400, 250, 32); await g.frames(1); await g.up(...PAUSE, 31); }
    else { await g.up(...PAUSE, 31); await g.frames(1); await g.up(order === 'both' ? PAUSE[0] - 10 : 400, order === 'both' ? PAUSE[1] + 6 : 250, 32); }
    await g.frames(2);
    t.ok(`pause button with a second finger (${order} lifted last is the ${order === 'second' ? 'button' : 'other'}): paused`, await g.S(() => !!S.pause));
    await g.close();
  }
  // item 6 at the dawn: AGAIN and JOURNEY with a second finger, both lift orders
  for (const [name, at] of [['AGAIN', AGAIN], ['JOURNEY', JOURNEY]]) for (const order of ['button first', 'other first']) {
    const g = await night(t, 3, { w: W, h: H });
    await g.S(() => { S.clock = 0.2; return 1; }); // set up by hand: the incense nearly out
    const ok = await g.until(() => { const P = window.__engine.game.scenes.play, S = P.state; return S.over && S.now - S.overAt > 3; }, 2400);
    await g.frames(240);
    const sc0 = await g.ev(() => { const E = window.__engine; return E.scene === E.game.scenes.play ? 'play' : 'other'; });
    const n0 = await g.S(() => S.now);
    await g.down(...at, 41); await g.frames(1); await g.down(437, 200, 42); await g.frames(2);
    if (order === 'button first') { await g.up(...at, 41); await g.frames(1); await g.up(437, 200, 42); } else { await g.up(437, 200, 42); await g.frames(1); await g.up(...at, 41); }
    await g.frames(3);
    const left = await g.ev(([n0]) => { const E = window.__engine, S = E.game.scenes.play.state; return E.scene !== E.game.scenes.play ? 'left for another scene' : S.now < n0 ? 'a new night' : S.over ? 'still at the dawn' : 'other'; }, [n0]);
    const want = name === 'AGAIN' ? 'a new night' : 'left for another scene';
    t.ok(`dawn ${name}, a second finger, ${order} lifted: ${want}`, ok && sc0 === 'play' && left === want, JSON.stringify({ ok, sc0, left }));
    await g.close();
  }

  // item 7: exposed (set by hand), a tap on the shuriken's button: full opens bullet time with no refusal; not full is refused once; a
  // touch begun on it that becomes a stroke is refused once and cuts nothing; a touch held still on it past a tap's time, lifted
  for (const how of ['full', 'not full', 'stroke', 'long hold', 'held down']) {
    const g = await loud(t, 3);
    const a = await put(g, { kit: 'slash', dx: 170, tell: 0.3 });
    await g.S(() => { S.focus = arg === 'not full' || arg === 'long hold' ? 0.5 : 1; S.rn.exp = 1; S.rn.expMax = 1; return 1; }, how); // set up by hand: the shuriken, and him exposed
    const r = await g.ev(() => window.__engine.game.scenes.play.geo.shu());
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, n0 = await nopes(g);
    if (how === 'stroke') { const m = await marks(g, a); const P = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), m.chest); await g.down(cx, cy); for (let k = 1; k <= 8; k++) { await g.frames(1); await g.move(cx + (P.x - cx) * k / 8, cy + (P.y - cy) * k / 8); } await g.frames(1); await g.up(P.x, P.y); }
    else if (how === 'long hold') { await g.down(cx, cy); await g.frames(40); await g.up(cx, cy); }
    else if (how === 'held down') { await g.down(cx, cy); await g.frames(10); }
    else { await g.down(cx, cy); await g.frames(2); await g.up(cx, cy); }
    await g.frames(3);
    const n = (await nopes(g)) - n0, p = await pk(g), e = await man(g, a), audio = await g.ev(() => !!(window.__engine.audio.ctx));
    const want = { full: [0, true], 'not full': [1, false], stroke: [1, false], 'long hold': [1, false], 'held down': [0, false] }[how];
    t.ok(`exposed, ${how} on the shuriken: refusals heard ${want[0]}, bullet time ${want[1] ? 'opens' : 'does not open'}`, audio && n === want[0] && !!p === want[1] && !e.dead, JSON.stringify({ n, p, e: { dead: e.dead, gone: e.gone }, audio }));
    await g.close();
  }
  // a touch begun on the button while not exposed, then a stroke from it across a man: is a real cut swallowed?
  {
    const g = await loud(t, 3);
    const a = await put(g, { kit: 'slash', dx: 170, tell: 0.3 });
    await g.S(() => { S.focus = 0.5; return 1; }); // set up by hand: the shuriken half full
    const r = await g.ev(() => window.__engine.game.scenes.play.geo.shu()), m = await marks(g, a);
    const P = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), [m.chest[0] + 30, m.chest[1]]);
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    await g.down(cx, cy); for (let k = 1; k <= 10; k++) { await g.frames(1); await g.move(cx + (P.x - cx) * k / 10, cy + (P.y - cy) * k / 10); } await g.frames(1); await g.up(P.x, P.y); await g.frames(5);
    const e = await man(g, a);
    t.ok('a stroke begun on the shuriken (not exposed) across a man cuts him, no refusal heard', (e.dead || e.gone || e.state === 'dead') && (await nopes(g)) === 0, JSON.stringify(e));
    await g.close();
  }
}
