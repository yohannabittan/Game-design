// v0.43 (prd-v0.43, item 8): the turn-your-phone card is a hanging scroll. Held upright at 402x874, 390x844 and 375x667 on the title, in a night
// and at a dawn: the paper scroll stands whole inside the safe area, its strokes are laid top to bottom in order and gone at the loop's end, and
// no pixel of the old red disc is drawn. Set up directly (said here): the dawn is reached by the incense clock run down in landscape, then the
// viewport is turned (an upright night does not step, so it cannot get there upright); pixels are read from the page's canvas.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);

// what the canvas shows: the paper's box, how far down the ink goes (a share of the paper's height), the old disc's red, the red of the seal
const look = (g) => g.ev(() => {
  const c = document.getElementById('game'), x = c.getContext('2d'), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h).data, E = window.__engine;
  let x0 = w, x1 = 0, y0 = h, y1 = 0, disc = 0, seal = 0;
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const o = (y * w + i) * 4, r = d[o], g2 = d[o + 1], b = d[o + 2];
    if (r > 190 && g2 > 150 && b > 100 && r - b > 50) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (Math.abs(r - 228) < 4 && Math.abs(g2 - 74) < 4 && Math.abs(b - 70) < 4) disc++;
    if (r > 200 && g2 < 60 && b < 70) seal++;
  }
  let ink = -1; const pad = 10;
  for (let y = y1 - pad; y > y0 + pad && ink < 0; y--) for (let i = x0 + pad; i < x1 - pad; i++) { const o = (y * w + i) * 4; if (d[o] < 60 && d[o + 1] < 60 && d[o + 2] < 60) { ink = (y - y0) / (y1 - y0); break; } }
  const s = E.safe;
  return { box: [x0, y0, x1, y1], ink, disc, seal, w, h, safe: [s.left, s.top, s.right, s.bottom], t: E.time };
});
// step until the card's loop (6.2 s) stands at tm seconds
const at = async (g, tm) => { const t0 = await g.ev(() => window.__engine.time), cur = t0 % 6.2; await g.frames(Math.max(1, Math.round(((tm - cur + 6.2) % 6.2) * 60))); };

async function scene(t, w, h, kind) {
  const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, save: { lessonDone: true, dawnSeen: true } });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  if (kind !== 'title') {
    await g.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; }); await g.frames(3);
    if (kind === 'dawn') { await P(g, () => { S.clock = 0.05; return 1; }); await g.until(() => { const D = window.__engine.game.scenes.play.state.dawn; return D && D.t > 14; }, 2400); }
  }
  await g.page.setViewportSize({ width: w, height: h }); await g.ev(() => window.__engine.resize()); await g.frames(3);
  return g;
}

// the paper's right edge just above its foot, and the lower rod's right rim (pale pixels in the rows below the paper): how far each is from the screen's middle
const hang = (g) => g.ev(() => {
  const c = document.getElementById('game'), x = c.getContext('2d'), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h).data, paper = (o) => d[o] > 190 && d[o + 1] > 150 && d[o + 2] > 100 && d[o] - d[o + 2] > 50;
  let y1 = 0; for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (paper((y * w + i) * 4)) y1 = Math.max(y1, y);
  let pr = 0; for (let i = 0; i < w; i++) if (paper(((y1 - 3) * w + i) * 4)) pr = i;
  let rr = 0; for (let y = y1 + 2; y < y1 + 22 && y < h; y++) for (let i = 0; i < w; i++) { const o = (y * w + i) * 4; if (d[o] > 100 && d[o + 1] > 90 && d[o + 2] > 80) rr = Math.max(rr, i); }
  return { pr, rr, t: window.__engine.time % 6.2 };
});

export default async function (t) {
  // the rods and the cord hang with the paper: at the sway's two ends the rod's rim moves as the paper's edge does
  { const g = await scene(t, 402, 874, 'title');
    await at(g, 2.325); const a = await hang(g); await at(g, 3.875); const b = await hang(g);
    t.ok('the paper sways, and the lower rod moves with it (its end keeps its distance from the paper\'s edge)', Math.abs(a.pr - b.pr) >= 2 && Math.abs((a.rr - a.pr) - (b.rr - b.pr)) <= 1, JSON.stringify({ a, b }));
    await g.close(); }
  for (const [w, h] of [[402, 874], [390, 844], [375, 667]]) {
    for (const kind of ['title', 'night', 'dawn']) {
      const g = await scene(t, w, h, kind), tag = `${w}x${h} ${kind}`;
      await at(g, 0.1); const a = await look(g);
      t.ok(`${tag}: held upright the paper scroll is whole inside the safe area`, a.box[0] >= a.safe[0] + 8 && a.box[2] <= a.w - a.safe[2] - 8 && a.box[1] >= a.safe[1] + 24 && a.box[3] <= a.h - a.safe[3] - 24 && a.box[3] - a.box[1] > a.h * 0.55, JSON.stringify(a));
      t.ok(`${tag}: at the loop's start nothing is brushed yet`, a.ink < 0.1 && a.seal < 20, JSON.stringify(a));
      await at(g, 1.2); const b = await look(g);
      await at(g, 2.3); const c = await look(g);
      await at(g, 3.7); const d = await look(g);
      await at(g, 5.0); const e = await look(g);
      t.ok(`${tag}: the strokes are laid in order, top to bottom: the upright phone, the arrow, the phone on its side, the words and the seal`, b.ink > 0.2 && b.ink < 0.42 && c.ink > 0.42 && c.ink < 0.58 && d.ink > 0.58 && d.ink < 0.76 && e.ink > 0.8 && e.seal > 300, JSON.stringify({ b: b.ink, c: c.ink, d: d.ink, e: [e.ink, e.seal] }));
      await at(g, 6.05); const f = await look(g);
      t.ok(`${tag}: at the loop's end the ink is gone, ready to be laid again`, f.ink < 0.1 && f.seal < 20, JSON.stringify(f));
      t.ok(`${tag}: no pixel of the old red disc is drawn`, [a, b, c, d, e, f].every((q) => q.disc === 0), JSON.stringify([a, b, c, d, e, f].map((q) => q.disc)));
      await g.close();
    }
  }
}
