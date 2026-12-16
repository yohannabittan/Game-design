// Helpers for the lesson's checks and its filming script (v0.7): start it as a fresh player does, read where the lesson's ninja is, and
// stroke at his body, his kunai or his hand, in stage units.
import { into } from './_kit.mjs';
import { startNight } from './_road.mjs';

export const L = (g) => g.ev(() => window.__engine.game.scenes.play.geo.lesson());
export const scene = (g) => g.ev(() => window.__engine.sceneName);
export const menuReady = async (g) => { for (let i = 0; i < 100 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) { await new Promise((r) => setTimeout(r, 30)); await g.frames(1); } };
// the title, the journey, night 1's rooftop: a fresh save meets the lesson here
export async function toNight1(g) {
  await menuReady(g);
  await g.tap(g.w / 2, g.h / 2); await g.frames(12);
  await tapRoof1(g);
}
export async function tapRoof1(g) {
  await startNight(g, 1); await g.frames(2); // v0.13: night 1's stop on the road (he walks there if he stands elsewhere)
}
// wait until lesson i is set up and not between steps
export const waitStep = (g, i, max = 900) => g.until((i) => { const l = window.__engine.game.scenes.play.geo.lesson(); return l && l.i === i && (i >= 5 || (!l.busy && (i >= 4 || l.e != null))); }, max, i);
export const waitFree = (g, max = 600) => g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return !l || !l.busy; }, max);
// where the lesson's man is: his body's middle, his hand, his kunai, his steel edges (a swordsman's blade), his state
export const man = (g, id) => g.ev((id) => {
  const P = window.__engine.game.scenes.play, S = P.state, G = P.geo, e = S.fighters.find((f) => f.id === (id == null ? G.lesson().e : id)); if (!e) return null;
  const pts = G.paintPts(e, 400), h = G.handW(e), k = G.nKunai(e);
  const ys = pts.map((p) => p[1]).sort((a, b) => a - b), top = ys[0], bot = ys[ys.length - 1];
  const band = pts.filter((p) => Math.abs(p[1] - (top + (bot - top) * 0.5)) < 6), cx = band.reduce((a, p) => a + p[0], 0) / Math.max(1, band.length);
  return { id: e.id, x: e.x, f: e.f, state: e.state, held: !!e.held, body: [cx, top + (bot - top) * 0.5], top, bot, hand: h, kunai: k && k.s, steel: G.steelEdges(e).map((q) => q.s) };
}, id);
// a cut down through his belly, from above to below, well clear of a hand held out or raised (lesson 1, 2's "go round it")
export async function cutBody(g, m, frames = 5) { const y = m.top + (m.bot - m.top) * 0.62, x = m.body[0] - m.f * 6; await into(g, [x + 30, y - 55], [x - 10, y + 45], 30, frames); }
// a stroke from the ronin's side across his kunai's blade, beyond his fist
export async function cutKunai(g, m, frames = 4, u = 0.8, lead = 0) { const s = m.kunai, p = [s[0] + (s[2] - s[0]) * u + lead, s[1] + (s[3] - s[1]) * u]; await into(g, [p[0], p[1] - 40], p, 40, frames); }
// v0.37.1, lesson 2: a stroke from above across the swordsman's blade at u of its first edge (0 his guard, 1 the tip)
export async function cutSteel(g, m, u = 0.8, frames = 4) { const s = m.steel[0], p = [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u]; await into(g, [p[0], p[1] - 40], p, 40, frames); }
// a short stroke straight through his fist, from above
export async function cutHand(g, m, frames = 4) { const h = m.hand; await into(g, [h[0] + 4, h[1] - 40], [h[0], h[1]], 30, frames); }
export const tapScreen = (g, x, y) => g.tap(x, y);
// a stroke from above straight across his kunai at u of its length, 0 being his fist (lessons 2 and 4: steel, fist included)
export async function cutAcross(g, m, u, frames = 5) { const s = m.kunai, p = [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u]; await into(g, [p[0], p[1] - 25], p, 25, frames); }
// v0.10.1, lesson 4: the kunai in the air (null if none), and a short stroke straight down through it, `lead` units ahead of it along x
export const shot = (g) => g.ev(() => window.__engine.game.scenes.play.geo.shots()[0] || null);
export async function cutShotAt(g, k, frames = 3, lead = 0) { await into(g, [k.x + lead, k.y - 30], [k.x + lead, k.y], 30, frames); }
