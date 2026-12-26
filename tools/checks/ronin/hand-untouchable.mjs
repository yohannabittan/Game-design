// Verifier, v0.8, rewritten to the rule (prd-v0.4 A1c, prd-v0.8 2b): a man who has been disarmed is untouchable until he is gone, from the
// moment the weapon leaves his hand (he reels) through his run off the roof: strokes pass through him, he cannot be cut, and nothing of his
// blocks. Every kind, the two ninjas and the five, the armoured men's plates and sash included; real strokes across him (level through the
// chest, down through the middle, and along the sash), both facings, both sizes.
import { duel } from './_kit.mjs';

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    for (const kit of ['throw', 'throw', 'slash', 'spear', 'brute', 'armor', 'heavy']) for (const s of [1, -1]) for (const st of ['reel', 'flee']) {
      const p = await g.ev(([kit, s, st]) => {
        const P = window.__engine.game.scenes.play, S = P.state, G = P.geo;
        S.fighters = []; S.parts = []; S.rn.exp = 0; S.inv = 99; S.hs = 0;
        const e = G.spawn({ kit, s }); e.x = 437 + s * 190; e.speed = 0; e.gt = 99; e.marked = true; e.disarmed = true; e.state = st; e.st = 0.05; e.ph = 1.2; e.x0 = e.x - 1;
        const b = G.bodySeg(e), y = b[1] + (b[3] - b[1]) * 0.55, sh = G.sash(e), lines = [[[e.x + e.f * 70, y], [e.x - e.f * 70, y]], [[e.x, b[1] - 60], [e.x, b[3] + 40]]];
        if (sh) lines.push([[sh[0] - 60, sh[1]], [sh[0] + 60, sh[1]]]);
        return { id: e.id, lines: lines.map(([a, c]) => [G.toScreen(a[0], a[1]), G.toScreen(c[0], c[1])]) };
      }, [kit, s, st]);
      const out = [];
      for (const [a, c] of p.lines) {
        await g.stroke(a.x, a.y, [[0, 0, 0], [3, c.x - a.x, c.y - a.y], [3, c.x - a.x, c.y - a.y]]); await g.frames(3);
        out.push(await g.ev((id) => { const S = window.__engine.game.scenes.play.state, e = S.fighters.find((q) => q.id === id); return { dead: !e || !!e.dead, exp: S.rn.exp > 0 }; }, p.id));
      }
      t.ok(`${w}x${h}: strokes through a disarmed ${kit} as he ${st === 'reel' ? 'reels' : 'runs off'} (facing ${s}) pass through him`, out.length >= 2 && out.every((r) => !r.dead && !r.exp), JSON.stringify(out));
    }
    await g.close();
  }
}
