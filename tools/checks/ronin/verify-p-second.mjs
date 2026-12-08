// Second verifier (prd-v0.8 2b; joined the suite with 2c), the two armoured men: drawn alone on the roof in poses the builder's armour.mjs does not stage (on the higher
// roof, dropping from it, springing back in the air, low on the climb) as well as his own, a seeded fan of strokes; none that crosses his
// visible body does nothing, none that stays clear of everything drawn kills, blocks or disarms, and a plate is only met where pixels are drawn.
// "Clear" is measured past the stated tolerances, not loosened silently (prd-v0.8 2c): steel is met within cut.steel of its painted edge (2b,
// "steel, plate (v0.8): this far outside a painted weapon's steel, or a painted plate, still meets it"); a plate within cut.plate; a body with
// no plates on him (cracked, or climbing, when 2b takes his plates) within cut.paint, the near miss that still cuts (v0.3, kept by 2c: "a near
// miss never punishes"); with his plates on there is no near miss (2b). On top, the fan's own sampling: drawn pixels are found every 2 canvas
// px, so up to 1.5 sample spacings (`slack`, about 3 stage units at 844 wide, 4 at 667) are added, never less than v0.8's verifier allowed (8).
// Then the same judgement through the thumb: real strokes, judged by what happens to the man.
import { duel } from './_kit.mjs';

const POSES = {
  guard: "e.state = 'adv'; e.ph = 1.2; e.x0 = e.x",
  walk: "e.state = 'adv'; e.ph = 4.3; e.x0 = e.x - 1",
  tell: "e.state = 'tell'; e.wt = 100; e.st = 20",
  strike: "e.state = 'strike'; e.st = 0.02; e.done = false",
  knockAir: "e.state = 'knock'; e.st = 0.1; e.y = e.gy - 24; e.vy = -40; e.vx = 0",
  climbLow: "e.state = 'climb'; e.st = 0.35 * T.move.climb",
  climbTop: "e.state = 'climb'; e.st = 0.9 * T.move.climb",
  high: "e.state = 'walkh'; e.y = e.gy = P.state.__py; e.tx = e.x",
  // on the road down, standing where he crouches before the drop: the pine's bough (from the left), the guard post's eave (from the right)
  perch: "const pp = T.place.down.perch[e.s < 0 ? 0 : 1]; e.state = 'walkh'; e.x = e.tx = pp[0]; e.y = e.gy = pp[1]",
  leap: "e.state = 'leap'; e.st = 0.15; e.y = (P.state.__py + e.gy) / 2; e.vx = 0; e.vy = 0; e.land = e.x",
  cracked: "e.state = 'adv'; e.ph = 1.2; e.x0 = e.x; delete e.pl.chest; delete e.pl.padF; e.cracked = true",
};

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    await g.ev(() => { const P = window.__engine.game.scenes.play, e = P.geo.spawn({ kit: 'slash', s: 1, arr: 'drop', j: 0 }, 0, 844); P.state.__py = e.y; });
    for (const kit of ['armor', 'heavy']) for (const s of [1, -1]) for (const [pn, src] of Object.entries(POSES)) {
      await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.fighters = []; S.parts = []; S.shots = []; S.rn.exp = 0; S.inv = 99; S.hs = 0; S.wtimer = 1e9; });
      await g.frames(1);
      await g.ev(([kit, s, src]) => { const P = window.__engine.game.scenes.play, T = window.__engine.game.TUNING, e = P.geo.spawn({ kit, s }); e.x = 437 + s * 190; e.speed = 0; e.gt = 99; e.marked = true; (0, eval)(`(e, T, P) => { ${src}; }`)(e, T, P); }, [kit, s, src]);
      await g.frames(1);
      const r = await g.ev(() => {
        const E = window.__engine, P = E.game.scenes.play, S = P.state, G = P.geo, c = E.ctx.canvas, d = c.width / E.w, e = S.fighters[0], C = E.game.TUNING.cut, slack = 1.5 * 2 / (d * P.view.s);
        // drawn: the same instant rendered with him and without him, so nothing but he differs. Up on the road's perches a black man stands against
        // its near-black sky at the screen's top, seen by his rim: inside it his ink differs from the sky by 7 to 30 (sum of RGB); in the open by 40 or more
        P.render(E.ctx, E); const fg = E.ctx.getImageData(0, 0, c.width, c.height).data; S.fighters = []; P.render(E.ctx, E); const bg = E.ctx.getImageData(0, 0, c.width, c.height).data; S.fighters = [e]; P.render(E.ctx, E);
        const vis = [], all = [];
        for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) {
          const i = (y * c.width + x) * 4; if (Math.abs(fg[i] - bg[i]) + Math.abs(fg[i + 1] - bg[i + 1]) + Math.abs(fg[i + 2] - bg[i + 2]) <= 6) continue;
          const q = G.toStage({ x: x / d, y: y / d }); all.push([q.x, q.y]); if (G.paintTest(e, [q.x, q.y], [q.x, q.y]).sd <= 0) vis.push([q.x, q.y]);
        }
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of all) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
        x0 -= 40; x1 += 40; y0 -= 40; y1 += 40;
        const segD = (q, ax, ay, dx, dy, L2) => { const u = Math.max(0, Math.min(1, ((q[0] - ax) * dx + (q[1] - ay) * dy) / L2)); return Math.hypot(q[0] - ax - dx * u, q[1] - ay - dy * u); };
        let sd = 777; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        // a thumb's stroke lies on the screen: each is clipped to it (on the road's perches a tall man reaches above its top, where nothing is drawn or can be touched)
        const tl = G.toStage({ x: 0, y: 0 }), br = G.toStage({ x: E.w, y: E.h });
        const clip = (ax, ay, bx, by) => { let u0 = 0, u1 = 1; const dx = bx - ax, dy = by - ay;
          for (const [p, q] of [[-dx, ax - tl.x], [dx, br.x - ax], [-dy, ay - tl.y], [dy, br.y - ay]]) { if (!p) { if (q < 0) return null; continue; } const r = q / p; if (p < 0) u0 = Math.max(u0, r); else u1 = Math.min(u1, r); }
          return u1 - u0 > 0.05 ? [ax + dx * u0, ay + dy * u0, ax + dx * u1, ay + dy * u1] : null; };
        const tally = {}, holes = [], air = [], plAir = [];
        for (let i = 0; i < 260; i++) {
          const cx_ = x0 + rnd() * (x1 - x0), cy_ = y0 + rnd() * (y1 - y0), a = rnd() * Math.PI, sg = clip(cx_ - Math.cos(a) * 60, cy_ - Math.sin(a) * 60, cx_ + Math.cos(a) * 60, cy_ + Math.sin(a) * 60);
          if (!sg) { tally.off = (tally.off || 0) + 1; continue; }
          const [ax, ay, bx, by] = sg, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; let n = 0, near = 1e9;
          for (const q of vis) if (segD(q, ax, ay, dx, dy, L2) < 1.5) n++;
          for (const q of all) near = Math.min(near, segD(q, ax, ay, dx, dy, L2));
          S.strokeId = 2e6 + i; const tt = G.firstTouch(e, ax, ay, bx, by, false); let k = 'none', best = 9; for (const q of ['plate', 'steel', 'hand', 'body']) if (tt[q] && tt[q].u < best) { best = tt[q].u; k = q; }
          tally[k] = (tally[k] || 0) + 1;
          const seg = [ax, ay, bx, by].map(Math.round);
          if (k === 'none' && n >= 4) holes.push(seg);
          const tol = k === 'hand' ? 17 : Math.max(8, slack + (k === 'steel' ? C.steel : k === 'plate' ? C.plate : k === 'body' && tt.body.halo ? C.paint : 0));
          if (k !== 'none' && near > tol) air.push([k, Math.round(near), ...seg]);
          if (k === 'plate') { const h = tt.plate.h; let m = 1e9; for (const q of vis) m = Math.min(m, Math.hypot(q[0] - h.hx, q[1] - h.hy)); if (m > C.plate + Math.max(3, slack)) plAir.push([Math.round(m), Math.round(h.hx), Math.round(h.hy)]); }
        }
        const sh = G.sash(e); let sashK = 'none'; // his sash is cloth: a stroke through it from behind meets no plate (prd-v0.8 2c, v0.2's waist)
        if (sh && G.plateCaps(e).length) { S.strokeId++; const tt = G.firstTouch(e, sh[0] - e.f * 60, sh[1], sh[0] + e.f * 20, sh[1], false); let best = 9; for (const q of ['plate', 'steel', 'hand', 'body']) if (tt[q] && tt[q].u < best) { best = tt[q].u; sashK = q; } }
        return { sashK, vis: vis.length, state: e.state, y: Math.round(e.y), plates: G.plateCaps(e).length, tally, nh: holes.length, holes: holes.slice(0, 2), na: air.length, air: air.slice(0, 2), np: plAir.length, plAir: plAir.slice(0, 2) };
      });
      const tag = `${w}x${h}: the ${kit} ${pn} facing ${s}`;
      if (r.vis === 0) continue; // still hidden below the edge: the game skips him (hid), firstTouch does not; the thumb cases below cover it
      t.ok(`${tag}: drawn, and no stroke across his visible body does nothing`, r.vis > 40 && r.nh === 0, JSON.stringify(r));
      t.ok(`${tag}: no stroke clear of everything drawn kills, blocks or disarms`, r.na === 0, JSON.stringify(r));
      t.ok(`${tag}: a plate is only met where he is drawn`, r.np === 0, JSON.stringify(r));
      t.ok(`${tag}: a stroke through his sash from behind meets no plate`, r.sashK !== 'plate', r.sashK);
    }
    await g.close();
  }
  // through the thumb: each case is a man posed as above and one real stroke (stage a to b); judged by what became of him
  const CASES = [
    ['armor', 1, 'guard', [669, 237], [769, 304], 'nothing', 'a stroke 10 units clear of the drawn samurai, where only his plate capsule reaches'],
    ['armor', -1, 'walk', [98, 165], [211, 204], 'nothing', 'the same, walking, facing left'],
    ['armor', 1, 'knockAir', [706, 183], [806, 250], 'nothing', 'springing back, 8 clear of his drawn helmet'],
    ['armor', 1, 'climbTop', [617, 350], [736, 364], 'nothing', 'climbing: a stroke across the roof face below the edge, where he is hidden'],
    ['heavy', 1, 'climbTop', [617, 350], [736, 364], 'nothing', 'the heavy climbing: the same stroke below the edge'],
    ['armor', 1, 'climbLow', [524, 343], [643, 357], 'nothing', 'climbing, still hidden: a stroke through where he will appear'],
  ];
  const g = await duel(t, { w: 844, h: 390 });
  for (const [kit, s, pn, a, b, want, what] of CASES) {
    await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.fighters = []; S.parts = []; S.rn.exp = 0; S.rn.expMax = 1; S.inv = 99; S.hs = 0; S.wtimer = 1e9; });
    await g.ev(([kit, s, src]) => { const P = window.__engine.game.scenes.play, T = window.__engine.game.TUNING, e = P.geo.spawn({ kit, s }); e.x = 437 + s * 190; e.speed = 0; e.gt = 99; e.marked = true; (0, eval)(`(e, T, P) => { ${src}; }`)(e, T, P); }, [kit, s, POSES[pn]]);
    await g.frames(1);
    const v = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, [a, b]);
    await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [3, v[1].x - v[0].x, v[1].y - v[0].y]]); await g.frames(3);
    const r = await g.ev(() => { const S = window.__engine.game.scenes.play.state, e = S.fighters[0]; return { dead: !e || !!e.dead || !!e.gone, pl: e && e.pl ? Object.keys(e.pl).length : 0, dis: !!(e && e.disarmed), exp: S.rn.exp > 0, expMax: S.rn.expMax, state: e && e.state }; });
    const got = r.dead ? 'killed' : r.dis ? 'disarmed' : r.pl < 4 || r.exp ? 'blocked' : 'nothing';
    t.ok(`real stroke, the ${kit} ${pn}: ${what}: ${want}`, got === want, JSON.stringify({ got, ...r }));
  }
  await g.close();
}
