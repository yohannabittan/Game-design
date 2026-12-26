// Ronin check helpers: a duel with the waves switched off, fighters placed and held, and strokes aimed at stage points.
// A fighter held in his wind-up gets a 100 s wind-up, so the share of it done (what the pose and the parry window read) barely moves.
import { boot } from '../exact.mjs';

export async function duel(t, { w = 844, h = 390, save, raw, waves = false, dpr, lean } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, save, raw, dpr, lean });
  await g.ev((waves) => { const E = window.__engine; E.setScene('play'); if (!waves) { const S = E.game.scenes.play.state; S.waves = []; S.pending = []; } }, waves);
  await g.frames(2);
  return g;
}
export { boot };
// v0.7: a fresh save meets the lesson when it first starts night 1; a check about the night itself marks it done first
export const noLesson = (g) => g.ev(() => { window.__engine.save.set('lessonDone', true); });
export const S = (g, fn) => g.ev(`(${fn})(window.__engine.game.scenes.play.state, window.__engine.game.TUNING, window.__engine.game.scenes.play)`);
// a fighter of `kit` at dx from the ronin (stage units, + is right), standing still unless move; tell: hold him at that share of his wind-up
export const put = (g, o) => g.ev((o) => {
  const P = window.__engine.game.scenes.play, T = window.__engine.game.TUNING;
  const b = P.geo.spawn({ kit: o.kit, s: o.dx < 0 ? -1 : 1 });
  b.x = T.stage.ronin + o.dx; b.touchAt = -9; // v0.32: placed as one who could be touched long ago (arrive.rest)
  if (!o.move) { b.speed = 0; b.gt = 99; if (o.kit === 'throw' && o.tell == null && Math.abs(o.dx) < 250) b.held = true; } // v0.11: a thrower inside his range winds up at once; held, he stands
  if (o.tell != null) { b.state = 'tell'; b.wt = 100; b.st = 100 * o.tell; }
  return b.id;
}, o);
export const fighter = (g, id) => g.ev((id) => { const S = window.__engine.game.scenes.play.state; const e = S.fighters.find((f) => f.id === id); return e ? { state: e.state, x: e.x, dead: !!e.dead, cracked: !!e.cracked, plates: e.pl ? Object.keys(e.pl).length : 0, disarmed: !!e.disarmed, marked: !!e.marked, st: e.st, wt: e.wt } : null; }, id);
// a shape of fighter id, in stage units: body, sword, pole, edges (steel in hand), plates
export const shape = (g, id, what) => g.ev(([id, what]) => {
  const P = window.__engine.game.scenes.play, e = P.state.fighters.find((f) => f.id === id), G = P.geo;
  if (what === 'body') return G.bodySeg(e);
  if (what === 'sword') return G.swordWorld(e);
  if (what === 'pole') return G.poleWorld(e);
  if (what === 'edges') return G.steelEdges(e).map((x) => ({ s: x.s, w: x.w }));
  if (what === 'plates') return G.plateCaps(e).map((c) => ({ id: c.id, s: c.s, r: c.r }));
  return null;
}, [id, what]);
export const mid = (s, u = 0.5) => [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u];
// a thumb stroke through stage point p, along angle ang (radians), len stage units long, over `frames` frames
export async function cut(g, p, ang = Math.PI / 2, len = 80, frames = 4) {
  const v = await g.ev(([x, y]) => { const P = window.__engine.game.scenes.play; return { ...P.geo.toScreen(x, y), s: P.view.s }; }, p);
  const dx = Math.cos(ang) * len * v.s / 2, dy = Math.sin(ang) * len * v.s / 2;
  await g.stroke(v.x - dx, v.y - dy, [[0, 0, 0], [frames, 2 * dx, 2 * dy]]);
}
// a stroke that comes in from outside, from `from` toward the stage point `to`, and runs `past` beyond it
export async function into(g, from, to, past = 10, frames = 4) {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]), u = [(to[0] - from[0]) / L, (to[1] - from[1]) / L];
  const b = [to[0] + u[0] * past, to[1] + u[1] * past];
  const v = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, [from, b]);
  await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [frames, v[1].x - v[0].x, v[1].y - v[0].y]]);
}
// a point d stage units beyond p, on the line from the body's middle through p
export const outside = (body, p, d = 50) => { const m = mid(body), L = Math.hypot(p[0] - m[0], p[1] - m[1]) || 1; return [p[0] + (p[0] - m[0]) / L * d, p[1] + (p[1] - m[1]) / L * d]; };
export const tapStage = async (g, p) => { const v = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p); await g.tap(v.x, v.y); };
// v0.11: the dawn's "again" button, tapped (a touch anywhere else no longer goes again)
export const again = async (g) => { const r = await g.ev(() => window.__engine.game.scenes.play.againRect(window.__engine)); await g.tap(r.x + r.w / 2, r.y + r.h / 2); };
// v0.37: bullet time starts (and sheathes early) only by a tap on the shuriken (top left): its button's middle, or a point dx, dy px from it
export const tapShu = async (g, dx = 0, dy = 0) => { const r = await g.ev(() => window.__engine.game.scenes.play.geo.shu()); await g.tap(r.x + r.w / 2 + dx, r.y + r.h / 2 + dy); };
