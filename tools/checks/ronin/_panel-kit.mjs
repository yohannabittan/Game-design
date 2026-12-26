// The v74 verifier's helpers (Ronin v0.45, the story told by road). Touches are pointer events through the input path; the page is touched
// otherwise only to set a moment up (a night's number and its incense run down) or to read. A watcher in the page writes down, every frame, which
// panel was up and for how long it had been.
export const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, M = E.game.scenes.menu, geo = P.geo, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
export const NOTCH = { top: 0, left: 62, right: 62, bottom: 20 };
export const SIZES = [['874', 874, 402, NOTCH], ['844', 844, 390, { top: 0, left: 47, right: 47, bottom: 21 }], ['667', 667, 375, null]];
export const FR = { stars: 0, enjoy: [], spoil: [], again: '', offers: 2, refused: 0, answered: false, seen: true };
export const VET = { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5, 6, 7], roadSeen: [2, 3, 4, 5, 6, 7], untouchedSeen: true, bloodlessSeen: true, nights: {}, wear: { sword: 'e1' }, duels: {}, duelSeen: [], memGlow: [], readings: {}, friends: FR };
export async function open(t, { w = 844, h = 390, safe = null, data = VET, v = 15, raw } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, ...(raw === null ? {} : { raw: raw || { __v: v, data } }) });
  if (safe) await P(g, () => { E._safe = arg; return 1; }, safe);
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 900); await g.frames(5); await watch(g); return g;
}
// every frame: the panel now up in the dawn's (or the duel's) run and in the first dawn's scene, and the longest each was on show
export const watch = (g) => g.ev(() => {
  if (window.__seen) return; window.__seen = {}; window.__trail = [];
  const raf = window.requestAnimationFrame, note = (k, u) => { if (window.__seen[k] == null) window.__trail.push(k); window.__seen[k] = Math.max(window.__seen[k] || 0, u); };
  const f = () => { const S = window.__engine.game.scenes.play.state; raf(f); if (!S) return;
    const R = S.rd; if (R && R.on) { const i = R.Q.findLastIndex((q) => R.t >= q.at); if (i >= 0) note(`${R.key}/${R.road}/${i}`, R.t - R.Q[i].at + (R.w ? R.w.u : 0)); }
    const C = S.dawn && S.dawn.sc; if (C && !C.done && C.Q.reads) { const i = C.Q.reads.findLastIndex((q) => C.t >= q.at && C.t < q.at + q.hold + 1); if (i >= 0) note(`scene/${i}`, C.t - C.Q.reads[i].at + (C.w ? C.w.u : 0)); } };
  raf(f); });
export const seen = (g) => g.ev(() => ({ ...window.__seen }));
export const trail = (g) => g.ev(() => window.__trail.slice());
export const clear = (g) => g.ev(() => { window.__seen = {}; window.__trail = []; });
export async function win(g, id, bal = 0) { await P(g, () => { geo.pickNight(arg); E.setScene('play', { story: true }); return 1; }, id); await g.frames(6); await end(g, bal); }
export async function end(g, bal = 0) { await P(g, () => { S.line = null; S.waves = []; S.pending = []; S.fighters = []; S.shots = []; S.wtimer = 1e9; S.kneel = null; S.inv = 99; S.bal = arg; S.clock = 0.02; return 1; }, bal); await g.frames(5); }
export const rd = (g) => P(g, () => geo.story() && geo.story().rd);
export const rows = (R) => R && R.Q.map((f, i) => [f, R.caps[i]]);
export const begun = (g, max = 1500) => g.until(() => { const S = window.__engine.game.scenes.play.state; return !!(S.rd && S.rd.on); }, max);
export const waits = (g, max = 900) => g.until(() => { const R = window.__engine.game.scenes.play.state.rd; return !!(R && R.on && R.w && R.w.u > 0.05); }, max);
export const at = (g) => P(g, () => { const R = geo.story().rd; return !R ? null : R.done ? 'done' : R.wait ? R.wait.i : -1; });
export const ready = (g, max = 2500) => g.until(() => { const S = window.__engine.game.scenes.play.state; return S.duel ? window.__engine.game.scenes.play.geo.duel().ready : S.over && S.now - S.overAt > 0.8; }, max);
export async function turnAll(g, n) { for (let i = 0; i < n; i++) { await waits(g); await g.tap(g.w / 2, g.h / 2); await g.frames(3); } }
export const btns = (g) => P(g, () => geo.dawnRects(E));
export const sceneName = (g) => g.ev(() => window.__engine.sceneName);
export const stored = (g) => g.ev(() => { window.__engine.save.flush(); return JSON.parse(localStorage.getItem(window.__engine.save.key)); });
export async function turn(g, w, h) { await g.page.setViewportSize({ width: w, height: h }); for (let i = 0; i < 60; i++) { await g.frames(1); if (await g.ev(() => window.__engine.w) === w) break; } await g.frames(2); }
export const hide = (g, on) => g.ev((on) => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (on ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => on }); if (on) document.dispatchEvent(new Event('visibilitychange')); }, on);
// a person mashing: a tap every few frames at the same or changing places, until cond or max frames
export async function mash(g, cond, { gap = 6, pts, max = 4000 } = {}) { let n = 0; for (let k = 0; k < max; k += gap + 3) { if (await g.ev(cond)) return n; const [x, y] = pts[n % pts.length]; await g.tap(x, y); await g.frames(gap); n++; } return -1; }
// each panel's words and picture as drawn, in screen px: outside the safe area, over the buttons' places, over each other
export const placed = (g) => P(g, () => { const R = geo.story().rd, v = P.view, s = E.safe, bad = [], px = (q) => [v.ox + q[0] * v.s, v.oy + q[1] * v.s, v.ox + q[2] * v.s, v.oy + q[3] * v.s];
  R.boxes.forEach((b, i) => { if (!b) { bad.push([i, 'never drawn']); return; } const L = b.lines.map(px), pic = b.pic && px(b.pic);
    for (const q of [...L, ...(pic ? [pic] : [])]) if (q[0] < s.left - 0.5 || q[2] > E.w - s.right + 0.5 || q[1] < s.top - 0.5 || q[3] > E.h - s.bottom + 0.5) bad.push([i, 'outside', q.map(Math.round)]);
    L.forEach((q, j) => { if (pic && q[1] < pic[3]) bad.push([i, 'words over the picture']); if (j && q[1] < L[j - 1][3]) bad.push([i, 'lines overlap', j]); }); });
  return bad; });
