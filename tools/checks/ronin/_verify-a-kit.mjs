// The verifier's A helpers (skipped as a check file): a fighter of each kind held in one pose, and a stroke at a stage point, judged by what he did.
import { boot } from '../exact.mjs';
export const RX = 437;
export const KITS = ['hop', 'throw', 'slash', 'spear', 'brute', 'armor', 'heavy'];

export async function open(t, w = 844, h = 390, dpr = 1) {
  const g = await t.boot({ slug: 'ronin', w, h, dpr });
  await g.ev(() => {
    const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = [];
    window.__pin = null; const P = E.game.scenes.play, raf = window.requestAnimationFrame;
    const f = () => { const S = P.state, p = window.__pin; if (S && p) { const e = S.fighters.find((q) => q.id === p.id); if (e && !e.dead && !e.disarmed && e.state === p.v.state) Object.assign(e, p.v); } raf(f); };
    raf(f);
  });
  await g.frames(2);
  g.S = (fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
  return g;
}
// poses: name -> fields set and held every frame
export const POSES = {
  'walk-a': () => ({ state: 'adv', ph: 1.2, hopping: false, far: 1 }),
  'walk-b': () => ({ state: 'adv', ph: 4.3, hopping: false, far: 1 }),
  'hop-up': () => ({ state: 'adv', ph: 1.2, hopping: true, yUp: 40, vy: -60, far: 1 }),
  'tell-early': (T, k) => ({ state: 'tell', wt: T.attacks[T.fighters[k].atk].wind, st: T.attacks[T.fighters[k].atk].wind * 0.25 }),
  'tell-glint': (T, k) => ({ state: 'tell', wt: T.attacks[T.fighters[k].atk].wind, st: T.attacks[T.fighters[k].atk].wind * 0.85 }),
  'strike': (T, k) => { const A = T.attacks[T.fighters[k].atk]; return k === 'hop' ? { state: 'fly', st: 0.15, done: false, vx: 0, vy: -100, yUp: 30 } : { state: 'strike', st: Math.max(0.001, A.hit * 0.5), done: false }; },
  'recover': () => ({ state: 'recover', st: 0, rec: 99, vx: 0, vy: 0 }),
};
// a fighter of kit, at dx from the ronin, held in pose; returns his id and hand (stage) or null
export const place = (g, kit, dx, pose) => g.S(() => {
  S.fighters = []; S.rn.exp = 0; S.rn.stag = 0; S.inv = 1e9; S.lives = 9; S.hs = 0; S.pk = null; S.shots = []; S.over = false; S.clock = 60;
  const e = geo.spawn({ kit: arg.kit, s: arg.dx < 0 ? -1 : 1 }), A = T.attacks[e.atk]; e.speed = 0; e.gt = 1e9;
  e.x = 437 + (Math.abs(arg.dx) > 1 ? arg.dx : arg.dx * (arg.v.far ? A.range * e.sc + 70 : Math.min(A.range * e.sc, 160)));
  const v = { ...arg.v }; delete v.far; if (v.yUp) { v.y = e.y - v.yUp; delete v.yUp; } Object.assign(e, v); v.x = e.x; v.y = e.y; window.__pin = { id: e.id, v };
  return e.id;
}, { kit, dx, v: pose });
export const hand = (g, id) => g.S(() => { const e = S.fighters.find((f) => f.id === arg); return e ? geo.handW(e) : null; }, id);
export const info = (g, id) => g.S(() => { const e = S.fighters.find((f) => f.id === arg); return e ? { st: e.state, dis: !!e.disarmed, dead: !!e.dead, f: e.f, x: e.x, y: e.y, h: geo.handW(e), body: geo.bodySeg(e), steel: geo.steelEdges(e).map((q) => q.s), wa: geo.weaponOf(e).a, plates: geo.plateCaps(e).map((c) => [...c.s, c.r]) } : null; }, id);
// a stroke from stage point a to b over n frames, then the outcome for fighter id
export async function strokeAt(g, id, a, b, n = 3) {
  const p = await g.S(() => [geo.toScreen(arg[0][0], arg[0][1]), geo.toScreen(arg[1][0], arg[1][1])], [a, b]);
  await g.stroke(p[0].x, p[0].y, [[0, 0, 0], [n, p[1].x - p[0].x, p[1].y - p[0].y]]);
  await g.frames(2);
  return outcome(g, id);
}
export const outcome = (g, id) => g.S(() => {
  const e = S.fighters.find((f) => f.id === arg);
  if (!e || e.dead) return 'kill';
  if (e.disarmed) return 'disarm';
  if (e.state === 'knock') return 'parry';
  if (S.rn.exp > 0) return 'block';
  return 'miss';
}, id);
