// What you see is what you cut, on the two armoured men (prd-v0.8 2b): the armoured samurai and the heavy, in every pose he is drawn in while
// he still holds his weapon (his guard, walk, wind-up, swing, strike, knocked back, climbing over the edge at three heights, and with his
// armour cracked), both facings, both sizes. He is drawn alone on the roof and the frame compared with the empty roof: the pixels that changed
// and lie inside his painting are what the eye sees of his body. A seeded fan of strokes is fired through him; a stroke that crosses his visible
// body and does nothing (no steel, plate, hand or body) is a hole. Then the plates themselves: while he climbs he has none, and one that is on him
// still blocks.
import { duel } from './_kit.mjs';

const POSES = {
  guard: "e.state = 'adv'; e.ph = 1.2; e.x0 = e.x",
  walk: "e.state = 'adv'; e.ph = 4.3; e.x0 = e.x - 1",
  tell: "e.state = 'tell'; e.wt = 100; e.st = 20",
  swing: "e.state = 'tell'; e.wt = 100; e.st = 80",
  strike: "e.state = 'strike'; e.st = 0.02; e.done = false",
  knocked: "e.state = 'knock'; e.st = 0.1",
  climbLow: "e.state = 'climb'; e.st = 0.55 * T.move.climb",
  climbMid: "e.state = 'climb'; e.st = 0.65 * T.move.climb",
  climbTop: "e.state = 'climb'; e.st = 0.9 * T.move.climb",
  cracked: "e.state = 'adv'; e.ph = 1.2; e.x0 = e.x; delete e.pl.chest; e.cracked = true",
};

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    for (const kit of ['armor', 'heavy']) for (const s of [1, -1]) for (const [pn, src] of Object.entries(POSES)) {
      await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.fighters = []; S.parts = []; S.shots = []; S.rn.exp = 0; S.inv = 99; S.hs = 0; S.wtimer = 1e9; });
      await g.frames(1);
      await g.ev(() => { const c = window.__engine.ctx.canvas; window.__bg = window.__engine.ctx.getImageData(0, 0, c.width, c.height).data.slice(); });
      await g.ev(([kit, s, src]) => { const P = window.__engine.game.scenes.play, T = window.__engine.game.TUNING, e = P.geo.spawn({ kit, s }); e.x = 437 + s * 190; e.speed = 0; e.gt = 99; e.marked = true; (0, eval)(`(e, T) => { ${src}; }`)(e, T); }, [kit, s, src]);
      await g.frames(1);
      const r = await g.ev(() => {
        const E = window.__engine, P = E.game.scenes.play, S = P.state, G = P.geo, c = E.ctx.canvas, d = c.width / E.w, e = S.fighters[0];
        const fg = E.ctx.getImageData(0, 0, c.width, c.height).data, bg = window.__bg, vis = [];
        for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) {
          const i = (y * c.width + x) * 4; if (Math.abs(fg[i] - bg[i]) + Math.abs(fg[i + 1] - bg[i + 1]) + Math.abs(fg[i + 2] - bg[i + 2]) <= 60) continue;
          const q = G.toStage({ x: x / d, y: y / d }); if (G.paintTest(e, [q.x, q.y], [q.x, q.y]).sd <= 0) vis.push([q.x, q.y]);
        }
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of vis) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
        let sd = 4242; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        const tally = {}, holes = [];
        for (let i = 0; i < 160; i++) {
          const cx_ = x0 + rnd() * (x1 - x0), cy_ = y0 + rnd() * (y1 - y0), a = rnd() * Math.PI, ax = cx_ - Math.cos(a) * 70, ay = cy_ - Math.sin(a) * 70, bx = cx_ + Math.cos(a) * 70, by = cy_ + Math.sin(a) * 70;
          const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; let n = 0;
          for (const q of vis) { const u = Math.max(0, Math.min(1, ((q[0] - ax) * dx + (q[1] - ay) * dy) / L2)); if (Math.hypot(q[0] - ax - dx * u, q[1] - ay - dy * u) < 1.5) n++; }
          if (n < 4) continue;
          S.strokeId = 1e6 + i; const tt = G.firstTouch(e, ax, ay, bx, by, false); let k = 'none', best = 9; for (const q of ['plate', 'steel', 'hand', 'body']) if (tt[q] && tt[q].u < best) { best = tt[q].u; k = q; }
          tally[k] = (tally[k] || 0) + 1; if (k === 'none') holes.push([ax, ay, bx, by].map(Math.round));
        }
        return { vis: vis.length, pose: G.fpn(e), plates: G.plateCaps(e).length, tally, holes: holes.slice(0, 3), nh: holes.length };
      });
      const tag = `${w}x${h}: the ${kit} ${pn} facing ${s}`;
      t.ok(`${tag}: no stroke across his visible body does nothing`, r.vis > 40 && r.nh === 0 && Object.values(r.tally).reduce((a, b) => a + b, 0) > 40, JSON.stringify(r));
      if (pn.startsWith('climb')) t.ok(`${tag}: he has no plates while he climbs, and strokes across him kill`, r.plates === 0 && (r.tally.body || 0) > 40, JSON.stringify(r));
      if (pn === 'guard') t.ok(`${tag}: his plates are on him and some of those strokes meet them`, r.plates === 4 && (r.tally.plate || 0) > 5 && (r.tally.body || 0) > 5, JSON.stringify(r));
    }
    await g.close();
  }
}
