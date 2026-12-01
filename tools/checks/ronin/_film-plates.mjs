// The still for prd-v0.8 2c: the armoured samurai and the heavy in guard at game size, each plate's capsule outlined and, filled, the part of it
// a stroke can meet (on his painted pixels, within cut.plate).   node tools/checks/ronin/_film-plates.mjs [out.png]
import { boot } from '../exact.mjs';

const OUT = process.argv[2] || 'docs/games/ronin/frames-v08/plates.png';
const g = await boot({ slug: 'ronin', w: 844, h: 390, dpr: 2 });
await g.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; });
await g.frames(2);
await g.ev(() => {
  const P = window.__engine.game.scenes.play, S = P.state; S.fighters = []; S.wtimer = 1e9; S.inv = 99;
  for (const [kit, dx] of [['armor', 175], ['heavy', -185]]) { const e = P.geo.spawn({ kit, s: dx < 0 ? -1 : 1 }); e.x = 437 + dx; e.speed = 0; e.gt = 99; e.state = 'adv'; e.ph = 1.2; e.x0 = e.x; e.marked = true; }
});
await g.frames(2);
await g.ev(() => {
  const E = window.__engine, P = E.game.scenes.play, G = P.geo, c = E.ctx, v = P.view, T = E.game.TUNING;
  const col = { helm: '#3cf', mask: '#3cf', padF: '#fc3', padR: '#f6c', chest: '#6f6' };
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const d = c.canvas.width / E.w; c.scale(d, d); c.translate(v.ox, v.oy); c.scale(v.s, v.s);
  for (const e of P.state.fighters) {
    const caps = G.plateCaps(e);
    for (const k of caps) {
      c.fillStyle = col[k.id]; c.globalAlpha = 0.55;
      const x0 = Math.min(k.s[0], k.s[2]) - k.r, x1 = Math.max(k.s[0], k.s[2]) + k.r, y0 = Math.min(k.s[1], k.s[3]) - k.r, y1 = Math.max(k.s[1], k.s[3]) + k.r;
      for (let y = y0; y <= y1; y += 0.5) for (let x = x0; x <= x1; x += 0.5) {
        const r = G.paintTest(e, [x, y], [x, y]), dx = k.s[2] - k.s[0], dy = k.s[3] - k.s[1], L2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((x - k.s[0]) * dx + (y - k.s[1]) * dy) / L2));
        if (Math.hypot(x - k.s[0] - dx * u, y - k.s[1] - dy * u) <= k.r && r.sd <= T.cut.plate) c.fillRect(x - 0.25, y - 0.25, 0.5, 0.5);
      }
      c.globalAlpha = 1; c.strokeStyle = col[k.id]; c.lineWidth = 0.6; c.setLineDash([2, 1.5]);
      const a = Math.atan2(k.s[3] - k.s[1], k.s[2] - k.s[0]); c.beginPath(); c.arc(k.s[2], k.s[3], k.r, a - Math.PI / 2, a + Math.PI / 2); c.arc(k.s[0], k.s[1], k.r, a + Math.PI / 2, a + 3 * Math.PI / 2); c.closePath(); c.stroke(); c.setLineDash([]);
    }
  }
  c.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.scale(c.canvas.width / E.w, c.canvas.width / E.w); c.font = '12px sans-serif'; c.fillStyle = '#fff';
  c.fillText('filled: where a stroke meets the plate (painted pixels, within cut.plate)   dashed: the capsule naming the plate', 12, E.h - 12);
  [['helm / mask', '#3cf'], ['front pauldron', '#fc3'], ['rear pauldron', '#f6c'], ['chest', '#6f6']].forEach(([n, k], i) => { c.fillStyle = k; c.fillRect(12 + i * 120, E.h - 34, 10, 10); c.fillStyle = '#fff'; c.fillText(n, 26 + i * 120, E.h - 25); });
  c.restore();
});
await g.page.screenshot({ path: OUT });
await g.close();
console.log(OUT);
