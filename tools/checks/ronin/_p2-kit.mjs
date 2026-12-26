// The v67 verifier's helpers (Ronin v0.38, the second button). Skipped by the suite (leading _). Every tap, stroke and key is a real event
// through the input path; the page is touched only to set a moment up (said at each use in the check files).
import { put, mid, into, shape } from './_kit.mjs';
export { put, mid, into, shape };
export const SIZES = [[667, 375], [844, 390], [874, 402]];
export const OUT = '/home/user/wt-ronin78/docs/games/ronin/frames-v38/';
export const SAVE = { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5, 6], crestSeen: true, dawn4Seen: true, roadSeen: [2, 3, 4, 5, 6] };

// a night opened from the menu as the builder's checks do; waves off unless asked; inv: his invulnerability in seconds; safe: an inset (px)
export async function night(t, n, { w = 844, h = 390, waves = false, inv = 99, safe = null, save = SAVE, lean = true } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, save, lean });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  await g.ev(([n, waves, inv, safe]) => { const E = window.__engine, P = E.game.scenes.play; if (safe) E._safe = safe; P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } S.kneel = null; S.inv = inv; }, [n, waves, inv, safe]);
  await g.frames(2);
  g.S = (fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
  return g;
}
export const p2 = (g) => g.ev(() => window.__engine.game.scenes.play.geo.p2());
export const rect2 = (g) => g.ev(() => window.__engine.game.scenes.play.geo.p2Rect());
export const shuR = (g) => g.ev(() => window.__engine.game.scenes.play.geo.shu());
// a tap: down, `hold` frames, up, after moving jx, jy
export async function tap(g, x, y, { hold = 2, jx = 0, jy = 0, id = 9 } = {}) { await g.down(x, y, id); await g.frames(hold); if (jx || jy) { await g.move(x + jx, y + jy, id); await g.frames(1); } await g.up(x + jx, y + jy, id); await g.frames(1); }
export async function tapP2(g, o = {}) { const r = await rect2(g); await tap(g, r.x + r.w / 2 + (o.dx || 0), r.y + r.h / 2 + (o.dy || 0), o); }
export async function tapShu(g, o = {}) { const r = await shuR(g); await tap(g, r.x + r.w / 2 + (o.dx || 0), r.y + r.h / 2 + (o.dy || 0), o); }
export async function key(g, k) { await g.page.keyboard.down(k); await g.frames(1); await g.page.keyboard.up(k); await g.frames(1); }
// set up by hand: a side's path his, its filling as given, and the side shown
export const fill = (g, side, f = 1) => g.S(() => { S.p2[arg.side] = { f: arg.f, at: 0 }; S.p2.show = arg.side; if (arg.side === 'blood' && S.bal >= 0) S.bal = -25; if (arg.side === 'mercy' && S.bal <= 0) S.bal = 25; return 1; }, { side, f });
export const man = (g, id) => g.S(() => { const e = S.fighters.find((f) => f.id === arg); return e ? { x: e.x, y: e.y, state: e.state, st: e.st, wt: e.wt, dead: !!e.dead, disarmed: !!e.disarmed, ...geo.p2Man(e) } : { gone: true }; }, id);
export const marks = (g, id) => g.S(() => { const e = S.fighters.find((f) => f.id === arg), m = geo.marks(e); return { head: m.head, chest: m.chest, hand: m.hand }; }, id);
export const flick = (g, p, dir, len = 70) => into(g, [p[0] - dir[0] * len, p[1] - dir[1] * len], p, len, 3);
// a real stroke from stage point a to b over n frames
export async function line(g, a, b, n = 4, id = 7) {
  const A = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), a), B = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), b);
  await g.down(A.x, A.y, id); for (let k = 1; k <= n; k++) { await g.frames(1); await g.move(A.x + (B.x - A.x) * k / n, A.y + (B.y - A.y) * k / n, id); } await g.frames(1); await g.up(B.x, B.y, id); await g.frames(1);
}
export const cutChest = async (g, id, dir = [1, 0.15]) => { const m = await marks(g, id); await flick(g, m.chest, dir); await g.frames(3); };
export const disarmHand = async (g, id) => { const m = await marks(g, id); await flick(g, m.hand, [0, 1], 40); await g.frames(3); };
export const still = async (g, name) => { await g.page.screenshot({ path: OUT + name, type: 'jpeg', quality: 80 }); };
