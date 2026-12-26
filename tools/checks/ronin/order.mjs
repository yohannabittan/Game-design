// A night depends on its seed, the sword worn and the strokes, never on what the page did before it (ADR-0008; the v58 verifier's finding,
// 2026-12-13: "playing night 3 first changes night 4's result with the same strokes at the same frames").
// What was found (2026-12-21): no state of the game crosses from one night into the next. What crosses is the clock. The engine's dt is the
// difference of two clock readings, and the suite's clock steps by 1000/60 ms from 1000, so each dt carries, in its last bits, how long the
// page has been open. A timer set on a whole frame (the first wave's 0.7 s is 42 frames) then fires a frame sooner or later: a night begun in a
// page's first 24 frames gets its first man on its frame 42, one begun 100 or 640 frames in on its frame 43, one begun 4,000 frames in on 42
// again, and the strokes that follow meet different men. Waiting on the title is enough; nothing has to be played.
// So this file plays on a clock of its own (each frame's time a multiple of 2^-16 ms, so every dt is the same number wherever the night sits)
// and there a night must be the fresh page's, frame for frame: nights 3 and 4 in both orders in one page, night 4 after a wait on the title,
// night 4 begun again from its own pause, and night 4 under another Math.random seed (nothing judged reads it). The suite's own clock is the
// last part: the night's time is snapped to 1/3600 s at the top of `step` (v0.43), so it is the same night there too.
// Set up directly (and said here): the save, the night picked and entered by setScene as the road's tap would. The strokes, the taps on the
// shuriken, the pause and its rows are real pointer events between frames. One player records each night on a fresh page: every 24 frames a
// stroke down through the first man who can be cut, a tap on the shuriken when it is full and again once something is marked; every other
// run of that night replays its events on the same frames.
// Compared after every frame: the number, hearts, kills, men sent home, score, chain, focus, the incense, bullet time's phase and marks, the
// wave, his look, the second button, the powers reached, and every man (id, kind, side, state and its time, place, dead, sent home, held,
// plates, touchable) and every kunai in the air (place).
const NIGHTS = { 1: { best: 10, seals: { void: 'wind' } }, 2: { best: 10, seals: { fire: 'sword' } }, 3: { best: 10, seals: { earth: 'earth' } }, 4: { best: 10, seals: { fire: 'fire' } }, 5: { best: 10, seals: { fire: 'fire' } }, 6: { best: 10, seals: { fire: 'fire' } } };
export const SAVE = { __v: 13, data: { lessonDone: true, dawnSeen: true, last: 4, roadSeen: [2, 3, 4, 5, 6], linesSeen: [1, 2, 3, 4, 5, 6], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, wear: { sword: 'e1' }, nights: NIGHTS } };
const ROOT = process.env.ORDER_ROOT || undefined; // another checkout's game (a base build), by the same check

// in the page: the frame wrapped, so a run's events go in on their frames and every frame leaves a line; exact: this file's own clock
const install = (g, exact) => g.ev((exact) => {
  if (window.__ord) return;
  const R = window.__replay, orig = R.frame, E = window.__engine, P = E.game.scenes.play;
  const O = window.__ord = { on: false, f: 0, script: null, log: [], ev: {}, st: null, tap: null, bot: 0, k: 0, t: 4096, tick: null, n: { bt: 0, p2: 0 } };
  if (exact) { const STEP = 1092267 / 65536, raf = window.requestAnimationFrame; window.requestAnimationFrame = (cb) => raf(() => cb(O.t)); O.tick = () => { O.t += STEP; }; }
  const r = (v) => Math.round(v * 1000) / 1000;
  const line = () => {
    const S = P.state; if (E.sceneName !== 'play' || !S) return E.sceneName;
    const men = S.fighters.map((e) => `${e.id}${e.kit[0]}${e.s > 0 ? '+' : '-'}${e.state}:${r(e.st || 0)}@${r(e.x)},${r(e.y)}${e.dead ? 'D' : ''}${e.disarmed ? 'H' : ''}${e.gone ? 'G' : ''}${e.stz ? 'Z' : ''}${e.pl ? 'p' + Object.keys(e.pl).length : ''}${P.geo.hid(e) ? 'h' : ''}`).join(' ');
    const q = S.p2, pw = S.pw;
    return [r(S.bal), S.lives, S.kills, S.disarms, S.score, S.chain, r(S.focus), r(S.clock), (S.over ? 1 : 0) + (S.dawn ? 'd' : '') + (S.pk ? 'B' + S.pk.ph + S.pk.marks.length : ''), S.wi, r(S.lv), r(S.inv), S.parries, S.kunaiCut,
      q ? [q.show, q.stz ? 1 : 0, q.cor ? 1 : 0, JSON.stringify(q.n)].join(',') : '', pw ? JSON.stringify(pw.at) : '', r(S.ts), S.rn.mode, men, S.shots.map((k) => `${r(k.x)},${r(k.y)}`).join(' ')].join('|');
  };
  const put = (f, ev) => { (O.ev[f] = O.ev[f] || []).push(ev); R.fire(...ev); };
  // the player: bot 1 strokes down through the body; 2 also taps the shuriken (bullet time, and the sheathe) and the second button; 3 also
  // takes heads and hands in turn; 4 only hands; 5 only heads
  const bot = () => {
    const S = P.state, G = P.geo, f = O.f; if (S.dawn || S.over) return;
    if (O.st) { const st = O.st; st.k++; put(f, ['move', st.x, Math.round(st.y + st.k * 22 * P.view.s), 7]); if (st.k === 5) { put(f, ['up', st.x, Math.round(st.y + 110 * P.view.s), 7]); O.st = null; } return; }
    if (O.tap) { O.tap.k++; if (O.tap.k === 2) { put(f, ['up', O.tap.x, O.tap.y, 9]); O.tap = null; } return; }
    if (O.bot > 1 && f % 24 === 12) {
      const q = G.p2(); let rc = null;
      if (S.pk ? (S.pk.ph === 'draw' && S.pk.marks.length && f % 48 === 12) : S.focus >= 1) { rc = G.shu(); O.n.bt++; }
      else if (q && q.shown && q.full && f % 96 === 12) { rc = G.p2Rect(); O.n.p2++; }
      if (rc) { O.tap = { k: 0, x: Math.round(rc.x + rc.w / 2), y: Math.round(rc.y + rc.h / 2) }; put(f, ['down', O.tap.x, O.tap.y, 9]); return; }
    }
    if (f % 24 === 0) {
      const e = S.fighters.find((m) => !m.dead && !m.disarmed && !m.gone && !m.left && !G.hid(m) && G.inView(m)); if (!e) return;
      const b = G.bodySeg(e), kind = O.bot < 3 ? 0 : O.bot === 4 ? 2 : O.bot === 5 ? 1 : O.k++ % 3, M = kind ? G.marks(e) : null, w = kind === 1 ? M.head : kind === 2 ? M.hand : null;
      const p = w ? G.toScreen(w[0], w[1] - 55) : G.toScreen((b[0] + b[2]) / 2, (b[1] + b[3]) / 2 - 55);
      O.st = { k: 0, x: Math.round(p.x), y: Math.round(p.y) }; put(f, ['down', O.st.x, O.st.y, 7]);
    }
  };
  R.frame = (events) => {
    if (O.on) { if (O.script) { for (const e of O.script[O.f] || []) R.fire(...e); } else if (O.bot && E.sceneName === 'play') bot(); }
    if (O.tick) O.tick();
    orig(events);
    if (O.on) { O.log.push(line()); O.f++; }
  };
}, exact);

export async function open(t, { exact = true, seed = 1, w = 844, h = 390 } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw: SAVE, seed, root: ROOT }); await install(g, exact); await g.frames(20); return g;
}
export const arm = (g, script, bot) => g.ev(([script, bot]) => Object.assign(window.__ord, { on: true, f: 0, script, log: [], ev: {}, st: null, tap: null, bot, k: 0, n: { bt: 0, p2: 0 } }), [script, bot]).then(() => null);
export const reap = (g) => g.ev(() => { const O = window.__ord, E = window.__engine, S = E.game.scenes.play.state; O.on = false;
  const res = E.ledger.entries.filter((e) => e.k === 'result').map((e) => { const { fps, ms, slow, p95, worst, most, msBusy, slowN, msDark, darkN, slowDark, darkMost, re, slowRe, ...d } = e.d; return d; }).slice(-1)[0] || null;
  return { log: O.log, ev: O.ev, n: O.n, bt: O.log.filter((l) => /\|[01]d?B/.test(l)).length, end: { bal: S.bal, kills: S.kills, home: S.disarms, lives: S.lives, score: S.score, dawn: !!S.dawn }, res: S.dawn ? res : null }; });
// a night picked and entered, then `frames` of it: by the player (script null; its events are recorded) or by a recorded night's events
export async function night(g, id, { frames, script = null, bot = 2 }) {
  await g.ev((id) => { const E = window.__engine; E.game.scenes.play.geo.pickNight(id); E.setScene('play'); }, id);
  await arm(g, script, bot); await g.frames(frames); return reap(g);
}
// the night begun again from its pause (AGAIN lifted on), then `frames` of it
export async function again(g, { frames, script }) {
  const P = (fn) => g.ev(fn);
  await g.tapRect(await P(() => window.__engine.game.scenes.play.geo.pauseRect(window.__engine))); await g.frames(5);
  const r = (await P(() => window.__engine.game.scenes.play.geo.pauseRows(window.__engine)))[1], x = r.x + r.w / 2, y = r.y + r.h / 2;
  await g.down(x, y, 9); await g.frames(2); await arm(g, script, 0); await g.up(x, y, 9);
  await g.frames(frames); return reap(g);
}
// off the night to the road: JOURNEY on its pause, or on its dawn
export async function leave(g) {
  const sc = () => g.ev(() => window.__engine.sceneName);
  if (await g.ev(() => !!window.__engine.game.scenes.play.state.over)) {
    for (let i = 0; i < 60 && await sc() !== 'journey'; i++) { await g.frames(30); await g.tapRect(await g.ev(() => window.__engine.game.scenes.play.menuRect(window.__engine))); }
  } else {
    await g.tapRect(await g.ev(() => window.__engine.game.scenes.play.geo.pauseRect(window.__engine))); await g.frames(5);
    await g.tapRect((await g.ev(() => window.__engine.game.scenes.play.geo.pauseRows(window.__engine)))[2]); await g.frames(10);
  }
  return sc();
}
// the first frame two runs differ on (-1: none), and what each held there
export function same(t, what, base, got) {
  const a = base.log, b = got.log; let i = -1; for (let j = 0; j < Math.max(a.length, b.length); j++) if (a[j] !== b[j]) { i = j; break; }
  const cut = (s) => (s === undefined ? '(no frame)' : s.length > 420 ? s.slice(0, 420) + '...' : s);
  const detail = i < 0 ? '' : `first differs on frame ${i} of ${a.length}\n       fresh: ${cut(a[i])}\n       this:  ${cut(b[i])}\n       ends: fresh ${JSON.stringify(base.end)}, this ${JSON.stringify(got.end)}`;
  return { ok: i < 0 && a.length > 0, i, detail };
}
export const eq = (t, what, base, got) => { const r = same(t, what, base, got); t.ok(what, r.ok, r.detail); return r.ok; };

const F = 1500;
export default async function (t) {
  // each night on a fresh page, on this file's clock: the recording every other run replays
  const fresh = {};
  for (const id of [3, 4]) { const g = await open(t); fresh[id] = await night(g, id, { frames: F }); await g.close(); }
  t.ok('the player fought: strokes, kills and bullet time on both fresh nights', [3, 4].every((id) => Object.keys(fresh[id].ev).length > 60 && fresh[id].end.kills > 5 && fresh[id].bt > 60), JSON.stringify([3, 4].map((id) => ({ ...fresh[id].end, events: Object.keys(fresh[id].ev).length, btFrames: fresh[id].bt }))));
  // the two nights in both orders in one page, the first left from its pause
  for (const [a, b] of [[3, 4], [4, 3]]) {
    const g = await open(t);
    eq(t, `night ${a} first on its page, by its recorded strokes: the fresh page's night, frame for frame (${F} frames)`, fresh[a], await night(g, a, { frames: F, script: fresh[a].ev }));
    t.eq(`night ${a} left from its pause: the road`, await leave(g), 'journey');
    eq(t, `night ${b} after night ${a} in the same page: the fresh page's night, frame for frame`, fresh[b], await night(g, b, { frames: F, script: fresh[b].ev }));
    if (b === 4) eq(t, 'night 4 begun again from its pause (AGAIN): the fresh page\'s night, frame for frame', fresh[4], await again(g, { frames: F, script: fresh[4].ev }));
    await g.close();
  }
  { const g = await open(t); await g.frames(600);
    eq(t, 'night 4 after ten seconds on the title: the fresh page\'s night, frame for frame', fresh[4], await night(g, 4, { frames: F, script: fresh[4].ev })); await g.close(); }
  { const g = await open(t, { seed: 7 });
    eq(t, 'night 4 with Math.random seeded otherwise: the same night (nothing judged reads it)', fresh[4], await night(g, 4, { frames: F, script: fresh[4].ev })); await g.close(); }
  // the suite's own clock: the same night after a wait on the title
  { const g = await open(t, { exact: false }), base = await night(g, 4, { frames: F }); await g.close();
    const h = await open(t, { exact: false }); await h.frames(600); const r = same(t, '', base, await night(h, 4, { frames: F, script: base.ev })); await h.close();
    t.ok('on the suite\'s clock (1000/60 ms a frame from 1000): night 4 after ten seconds on the title is the fresh page\'s night', r.ok, r.detail); }
}
