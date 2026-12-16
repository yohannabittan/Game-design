// Verifier v67 (prd-v0.38, acceptance 7, "nothing judged under either"): nights 2, 4 and 6 played untouched with the second button shown from
// the first frame, at 667x375 (where the corner covers most) and 874x402. Each frame, in the page: any man not dead, not sent home and not
// untouchable (geo.hid) with his head, chest or hand mark inside the second button's square (geo.shub2, stage units), and any kunai in flight
// inside it. Set up by hand: the mercy path given at the start (empty), his invulnerability. About three minutes.
import { night } from './_verify-v67-kit.mjs';

export default async function (t) {
  for (const [w, h] of [[667, 375], [874, 402]]) for (const n of [2, 4, 6]) {
    const g = await night(t, n, { w, h, waves: true, inv: 1e9 });
    await g.S(() => { S.p2.mercy = { f: 0, at: 0 }; S.p2.show = 'mercy'; return 1; });
    await g.ev(() => {
      const P = window.__engine.game.scenes.play, G = P.geo; window.__under = { men: 0, kunai: 0, ids: {}, frames: 0 };
      const u = P.update; P.update = function (dt, E) { u.call(this, dt, E); const S = P.state; if (!S || S.over || S.pk) return; const B = G.shub2(), U = window.__under; U.frames++;
        const inB = (p) => p && p[0] >= B[0] && p[0] <= B[2] && p[1] >= B[1] && p[1] <= B[3];
        for (const e of S.fighters) { if (e.dead || e.disarmed || G.hid(e)) continue; const m = G.marks(e); if (inB(m.head) || inB(m.chest) || inB(m.hand)) { U.men++; U.ids[e.id] = (U.ids[e.id] || 0) + 1; } }
        for (const k of S.shots) if (!k.dead && inB([k.x, k.y])) U.kunai++; };
      return 1;
    });
    for (let i = 0; i < 60 * 150 / 600; i++) { await g.frames(600); if (await g.S(() => !!S.over || (!S.clock && !S.fighters.length))) break; }
    const U = await g.ev(() => window.__under);
    t.ok(`${w}x${h}, night ${n}: no man touchable with a mark under the second button, no kunai in flight there (${U.frames} frames)`, U.men === 0 && U.kunai === 0, JSON.stringify(U));
    t.eq(`${w}x${h}, night ${n}: no console errors`, g.errors(), []); await g.close();
  }
}
