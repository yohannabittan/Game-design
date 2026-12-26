// The v72 verifier's helpers (Ronin v0.44, the friends' kit). Every touch is a pointer event through the input path at a literal or at a
// drawn thing's own rectangle; the page is touched otherwise only to set a moment up (said where it is done) or to read.
export const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, F = E.game.scenes.friends, M = E.game.scenes.menu, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
export const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
export const SEEN = { lessonDone: true, dawnSeen: true, dawn4Seen: true, crestSeen: true, linesSeen: [1, 2, 3, 4, 5, 6, 7], roadSeen: [2, 3, 4, 5, 6, 7], untouchedSeen: true, bloodlessSeen: true, nights: {}, wear: { sword: 'e1' }, duels: {}, duelSeen: [], memGlow: [] };
export async function open(t, { w = 874, h = 402, data = SEEN, v = 13, raw } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, ...(data || raw ? { raw: raw || { __v: v, data } } : {}) });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600); return g;
}
export const stored = (g) => g.ev(() => { window.__engine.save.flush(); return JSON.parse(localStorage.getItem('game:ronin')); });
export const friends = async (g) => (await stored(g)).data.friends || null;
export const scene = (g) => g.ev(() => window.__engine.sceneName);
export const card = (g) => P(g, () => { const f = E.sceneName === 'friends' ? F.state() : P.card(); return f && { view: f.view, level: f.level, stars: f.stars, enjoy: f.enjoy, spoil: f.spoil, again: f.again }; });
export const rects = (g) => P(g, () => (E.sceneName === 'friends' ? F.rects(E) : P.cardRects(E)));
export async function press(g, id, { dx = 0, dy = 0, frames = 2, finger = 9 } = {}) {
  const r = (await rects(g))[id]; if (!r) throw new Error('no ' + id + ' on the card'); const [x, y] = mid(r);
  await g.down(x, y, finger); await g.frames(frames); if (dx || dy) await g.move(x + dx, y + dy, finger); await g.up(x + dx, y + dy, finger); await g.frames(1);
}
export const about = async (g) => { await g.tapRect(await P(g, () => M.aboutRect(E))); await g.frames(2); };
// a night begun and its clock run down, set up directly: the night, no waves, no harm to him, 0.02 s of incense left
export async function dawn(g, n = 2, wait = true, story = false) { // story: entered as from the road, so the story's beats run
  await P(g, () => { geo.pickNight(arg[0]); E.setScene('play', { story: arg[1] }); return 1; }, [n, story]); await g.frames(2); await endNight(g);
  if (wait) await up(g);
}
export const endNight = async (g) => { await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.shots = []; S.wtimer = 1e9; S.kneel = null; S.inv = 99; S.clock = 0.02; return 1; }); await g.frames(5); };
export const up = async (g) => { const ok = await g.until(() => window.__engine.game.scenes.play.geo.dawnReady ? window.__engine.game.scenes.play.geo.dawnReady() : (() => { const S = window.__engine.game.scenes.play.state; return S.over && S.now - S.overAt > 0.46; })(), 4000); await g.frames(90); return ok; }; // long enough for the card to count as offered (0.3 s fade, then T.friends.read)
export const strip = (g) => P(g, () => P.stripRects(E));
export const btns = (g) => P(g, () => geo.dawnRects(E));
export const again = async (g) => { await g.tapRect((await btns(g)).again); await g.frames(2); };
export const journey = async (g) => { await g.tapRect((await btns(g)).journey); await g.frames(2); };
// navigator.share replaced: what it was given, whether it was called inside a pointerup's own dispatch, and how it answers
export const share = (g, how = 'ok') => g.ev((how) => {
  window.__sent = window.__sent || []; window.__how = how;
  if (!window.__up) { window.__up = { on: false }; window.addEventListener('pointerup', () => { window.__up.on = true; }, true); window.addEventListener('pointerup', () => { window.__up.on = false; }, false); }
  Object.defineProperty(navigator, 'share', { configurable: true, value: how === 'none' ? undefined : (d) => {
    window.__sent.push({ keys: Object.keys(d), text: d.text, inUp: window.__up.on, active: navigator.userActivation ? navigator.userActivation.isActive : null });
    if (window.__how === 'throw') throw new TypeError('no');
    if (window.__how === 'closed') return Promise.reject(new DOMException('x', 'AbortError'));
    if (window.__how === 'refused') return Promise.reject(new DOMException('x', 'NotAllowedError'));
    if (window.__how === 'hang') return new Promise(() => {});
    return Promise.resolve();
  } });
}, how);
export const sent = (g) => g.ev(() => window.__sent || []);
export async function turn(g, w, h) { await g.page.setViewportSize({ width: w, height: h }); for (let i = 0; i < 60; i++) { await g.frames(1); if (await g.ev(() => window.__engine.w) === w) break; } await g.frames(2); }
// shown again, no event is sent: index.html's own handler asks a service worker the rig does not have; the engine listens for the hiding only
export const hide = (g, on) => g.ev((on) => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (on ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => on }); if (on) document.dispatchEvent(new Event('visibilitychange')); }, on);
