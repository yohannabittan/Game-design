// Verifier, v0.8 (PRD 2026-12-01 amendment, "open while he climbs"): a heavy hauling himself over the roof's edge has no plates, and a cut
// across his body there kills, as it does for the painted swordsman, spearman and brute. A stroke across the visible part of each climber,
// level through his chest, from in front (the spearman holds his pole behind him in this pose), at both sizes and both facings.
import { duel } from './_kit.mjs';

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    for (const kit of ['slash', 'spear', 'brute', 'heavy']) for (const s of [1, -1]) {
      const p = await g.ev(([kit, s]) => {
        const P = window.__engine.game.scenes.play, S = P.state, G = P.geo, T = window.__engine.game.TUNING;
        S.fighters = []; S.parts = []; S.rn.exp = 0; S.inv = 99; S.hs = 0;
        const e = G.spawn({ kit, s, arr: 'climb' }); e.st = 0.9 * T.move.climb; e.marked = true;
        const b = G.bodySeg(e), y = b[1] + (b[3] - b[1]) * 0.6; // chest height on his painting, above the roof's edge
        return { id: e.id, hid: G.hid(e), fig: G.figP(e), y, x: e.x, f: e.f, a: G.toScreen(e.x + e.f * 70, y), b: G.toScreen(e.x - e.f * 25, y) };
      }, [kit, s]);
      await g.stroke(p.a.x, p.a.y, [[0, 0, 0], [3, p.b.x - p.a.x, p.b.y - p.a.y]]); await g.frames(3);
      const r = await g.ev((id) => { const S = window.__engine.game.scenes.play.state, e = S.fighters.find((q) => q.id === id); return { dead: !e || !!e.dead, exp: S.rn.exp > 0 }; }, p.id);
      t.ok(`${w}x${h}: a level cut through the chest of a painted ${kit} climbing over the edge (facing ${s}) kills him`, p.fig && !p.hid && r.dead && !r.exp, JSON.stringify({ p, r }));
    }
    await g.close();
  }
}
