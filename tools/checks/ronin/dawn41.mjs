// v0.41 (prd-v0.41 items 1 to 5, acceptance 1 to 4): the won dawn's character at FIRE (an ember edge creeping along each stroke, black cracked ink,
// a slow glow) and at BLOOD (the ink turning wet, a sheen, a few runs that hang and fall); no splat and no flame tongue; the whole character seen
// at every dawn (nothing of the place drawn over its ink), at three sizes; the title's scrolls dressed the same way, still.
// Set up directly (and said here): the save, the night picked, the waves off, the night's number set to a level, the clock run down, the
// invulnerability. The dawn itself is the game's, stepped by frames; pixels are read from the rendered canvas; the page's draw data (the runs)
// is read where a count is the thing (how many runs, where). Nothing here reads the game's judging.
import { night } from './_p2-kit.mjs';

const TH = { 2: [15, 35, 65], 3: [15, 35, 70], 4: [20, 45, 80], 5: [25, 55, 95], 6: [25, 55, 100] };
const LV = { earth: (n) => 0, blood: (n) => -(TH[n][1] + 4), fire: (n) => -(TH[n][2] + 5) };
const toDawn = async (g, n, level) => {
  await g.frames(20);
  await g.S(() => { S.bal = arg; S.fighters = []; S.shots = []; S.clock = 0.01; S.inv = 99; return 1; }, LV[level](n));
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn; }, 900);
  return g.S(() => ({ top: S.dawn.top, lv: S.dawn.lv, changeAt: S.dawn.changeAt, nameAt: S.dawn.nameAt }));
};
const runTo = (g, sec) => g.S(() => { const need = arg - S.dawn.t; return need; }, sec).then(async (need) => { if (need > 0) await g.frames(Math.ceil(need * 60)); });
// the pixels, read in one render: ink centreline samples (stage points the stroke's middle passes), and counts in the character's square
const look = (g) => g.S(() => {
  const E = window.__engine, c = document.querySelector('canvas'), x = c.getContext('2d'), v = P.view, d = E.dpr, D = S.dawn, W = c.width, H = c.height; P.render(x, E);
  const A = x.getImageData(0, 0, W, H).data, at = (X, Y) => { const sx = Math.round((v.ox + X * v.s) * d), sy = Math.round((v.oy + Y * v.s) * d); if (sx < 0 || sy < 0 || sx >= W || sy >= H) return null; const i = (sy * W + sx) * 4; return [A[i], A[i + 1], A[i + 2]]; };
  const rx = T.stage.ronin + S.rn.x + S.rstep, pts = [], per = [];
  (D.ink && D.ink.full || []).forEach((B, bi) => { let n = 0; for (let j = 4; j < B.P.length - 4; j += 5) { const p = B.P[j]; if (p.w < 5 || (p.x > rx - 50 && p.x < rx + 100 && p.y > T.stage.ground - 115)) continue; const q = at(p.x, p.y); if (q) { pts.push(q); n++; } } per.push(n); });
  const { X0, Y0, Z } = D.box; let orange = 0, redfill = 0, wet = 0, ink = 0;
  for (let Y = Y0; Y < Y0 + Z; Y += 2) for (let X = X0; X < X0 + Z; X += 2) { if (X > rx - 60 && X < rx + 110 && Y > T.stage.ground - 130) continue; const q = at(X, Y); if (!q) continue; const [r, gg, b] = q;
    if (r > 190 && gg > 50 && gg < 170 && b < 90) orange++; if (r > 232 && gg < 70 && b < 75) redfill++; if (r > 60 && r < 150 && gg < 30 && b < 45) wet++; if (r + gg + b < 150) ink++; }
  return { pts, per, orange, redfill, wet, ink, t: D.t, ch: D.ch ? { runs: D.ch.runs ? D.ch.runs.map((q) => ({ x: q.x, y: q.y, ts: q.ts })) : null, still: D.ch.still } : null, rx, ground: T.stage.ground, drips: T.wild.blood.drips };
});
const lum = (q) => 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2];
const share = (pts, f) => (pts.length ? pts.filter(f).length / pts.length : 0);

export default async function (t) {
  // the numbers the PRD names for a phone: a crack's glow at least 1.5 stage px wide, a spark at least 2 (its core's radius)
  {
    const g = await night(t, 3, { lean: true, w: 874, h: 402 });
    const c = await g.S(() => ({ line: T.ending.char.fire.line, r: T.ending.char.fire.sparks.r, fall: T.wild.blood.fall }));
    t.ok('a crack glows at least 1.5 stage px wide, a spark is at least 2', c.line[1] >= 1.5 && c.r[0] >= 2, JSON.stringify(c)); await g.close();
  }
  // FIRE and BLOOD at 874x402, nights 2, 3 and 6: the brush, the change, the settled look
  for (const n of [2, 3, 6]) {
    {
      const g = await night(t, n, { lean: true, w: 874, h: 402 }); const I = await toDawn(g, n, 'fire');
      t.ok(`night ${n} FIRE: the dawn changes the ink`, I.top === 'samurai' && I.lv === -3, JSON.stringify(I));
      await runTo(g, I.changeAt - 0.2); const L0 = await look(g);
      await runTo(g, I.changeAt + 0.5); const L1 = await look(g);
      await runTo(g, I.changeAt + 2.5); const L2 = await look(g);
      await runTo(g, I.changeAt + 6); const L3 = await look(g);
      t.ok(`night ${n} FIRE: before the change no ember; the edge and cracks begin; they are on the ink after it, black stays black, no red fill`, L0.orange <= 2 && L1.orange > L0.orange + 5 && L2.orange > 10 && L3.orange > 5 && L3.redfill <= 3 && share(L3.pts, (q) => lum(q) < 80) >= 0.55, JSON.stringify([L0.orange, L1.orange, L2.orange, L3.orange, L3.redfill, share(L3.pts, (q) => lum(q) < 80)]));
      t.ok(`night ${n} FIRE: sparse, not stripes: lit crack pixels stay under a fifth of the ink's`, L3.orange < 0.2 * L3.ink && L3.ink > 1000, JSON.stringify({ o: L3.orange, ink: L3.ink }));
      await runTo(g, I.changeAt + 6.5); const L4 = await look(g);
      t.ok(`night ${n} FIRE: it breathes on (the lit count moves a little, the ink does not)`, L3.orange !== L4.orange && Math.abs(L3.ink - L4.ink) < 0.05 * L3.ink, JSON.stringify([L3.orange, L4.orange, L3.ink, L4.ink]));
      if (n === 6) {
        const G = await g.S(() => { const E = window.__engine, c = document.querySelector('canvas'), x = c.getContext('2d'), v = P.view, d = E.dpr, D = S.dawn; P.render(x, E); const made = D.glow && D.glow.made, A = x.getImageData(0, 0, c.width, c.height).data; let pale = 0, n = 0;
          for (const B of D.ink.full) for (let j = 6; j < B.P.length - 6; j += 6) { const p = B.P[j]; if (p.w < 8) continue; const sx = Math.round((v.ox + (p.x + p.nx * (p.w * 0.5 + 5)) * v.s) * d), sy = Math.round((v.oy + (p.y + p.ny * (p.w * 0.5 + 5)) * v.s) * d), i = (sy * c.width + sx) * 4; n++; if (A[i] + A[i + 1] + A[i + 2] > 420) pale++; }
          return { made, per: D.glow && D.glow.per.length, strokes: D.ink.full.length, pale, n }; });
        t.ok('night 6 FIRE: the glow is behind the ink (the roof beside the thick strokes is pale), one per stroke and made once over all those frames', G.made === 1 && G.per === G.strokes && G.n > 10 && G.pale >= 0.7 * G.n, JSON.stringify(G));
      }
      t.eq(`night ${n} FIRE: no console errors`, g.errors(), []); await g.close();
    }
    {
      const g = await night(t, n, { lean: true, w: 874, h: 402 }); const I = await toDawn(g, n, 'blood');
      t.ok(`night ${n} BLOOD: the dawn changes the ink`, I.top === 'samurai' && I.lv === -2, JSON.stringify(I));
      await runTo(g, I.changeAt - 0.2); const L0 = await look(g);
      await runTo(g, I.changeAt + 0.9); const L1 = await look(g);
      await runTo(g, I.changeAt + 8); const L3 = await look(g);
      const ch = L3.ch, bad = (ch.runs || []).filter((q) => q.x > L3.rx - 42 && q.x < L3.rx + 93 && q.y > L3.ground - 98);
      t.ok(`night ${n} BLOOD: wet by the end (dark red ink, no bright red fill, no flame); wetting from the top: partway, some red, not yet all`, L0.wet < 20 && L1.wet > 20 && L1.wet < L3.wet && L3.wet > 150 && L3.redfill <= 3 && L3.orange < 30, JSON.stringify([L0.wet, L1.wet, L3.wet, L3.redfill, L3.orange]));
      t.ok(`night ${n} BLOOD: three or four runs, apart, none where he stands in front; they finish, and it is still`, ch.runs.length >= 3 && ch.runs.length <= L3.drips && bad.length === 0 && ch.still < 8, JSON.stringify({ runs: ch.runs, bad, still: ch.still }));
      await runTo(g, I.changeAt + 8.5); const L4 = await look(g);
      t.ok(`night ${n} BLOOD: still (a half second later the picture is the same)`, Math.abs(L4.wet - L3.wet) <= 2 && Math.abs(L4.ink - L3.ink) <= 2, JSON.stringify([L3.wet, L4.wet, L3.ink, L4.ink]));
      t.eq(`night ${n} BLOOD: no console errors`, g.errors(), []); await g.close();
    }
  }
  // the title's scrolls: night 2's scroll with EARTH, then BLOOD, then FIRE held (the save set between, a real redraw each time): the same
  // paper and sky, so what differs is the character: BLOOD adds wet red and no lit crack, FIRE adds lit cracks (a still of each: _film-dress41)
  for (const [w, h] of [[874, 402], [667, 375]]) {
    const g = await t.boot({ lean: true, slug: 'ronin', w, h, save: { lessonDone: true, dawnSeen: true, last: 2, nights: { 1: { best: 9, seals: { earth: 'earth' } }, 2: { best: 9, seals: { fire: 'earth' } } } } });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); await g.frames(20);
    for (const k of ['sword', 'blood', 'fire']) {
      await g.ev((k) => { const E = window.__engine; E.save.set('nights', { 1: { best: 9, seals: { earth: 'earth' } }, 2: { best: 9, seals: { fire: k } } }); }, k); await g.frames(8);
      await g.ev((k) => { const E = window.__engine, m = E.game.scenes.menu, p = m.scrollPt(1, E), c = document.querySelector('canvas'), x = c.getContext('2d'), d = E.dpr, r = 19 * d; (window.__sc = window.__sc || {})[k] = x.getImageData(Math.max(0, p.x * d - r), Math.max(0, (p.y - 30) * d), 2 * r, 55 * d).data.slice(); }, k);
    }
    const out = await g.ev(() => { const A = window.__sc, lit = (a, i) => a[i] > 140 && a[i + 1] > 0.3 * a[i] && a[i + 1] < 0.66 * a[i] && a[i + 2] < 80; let diffB = 0, diffF = 0, litB = 0, litF = 0, redB = 0;
      for (let i = 0; i < A.sword.length; i += 4) { const dB = Math.abs(A.blood[i] - A.sword[i]) + Math.abs(A.blood[i + 1] - A.sword[i + 1]) + Math.abs(A.blood[i + 2] - A.sword[i + 2]), dF = Math.abs(A.fire[i] - A.sword[i]) + Math.abs(A.fire[i + 1] - A.sword[i + 1]) + Math.abs(A.fire[i + 2] - A.sword[i + 2]);
        if (dB > 40) diffB++; if (dF > 40) diffF++; if (lit(A.blood, i) && !lit(A.sword, i)) litB++; if (lit(A.fire, i) && !lit(A.sword, i)) litF++; if (A.blood[i] > 50 && A.blood[i] < 120 && A.blood[i + 1] < 20 && A.blood[i + 2] < 40) redB++; } return { diffB, diffF, litB, litF, redB }; });
    t.ok(`${w}x${h}: the title's scroll changes with the character: BLOOD's differs and has wet dark red, FIRE's differs and has lit cracks`, out.diffB > 20 && out.diffF > 20 && out.redB > 10 && out.litF >= 6, JSON.stringify(out));
    t.eq(`${w}x${h}: no console errors (title)`, g.errors(), []); await g.close();
  }
  // the whole character is seen: nothing of the place is drawn over its ink (BLOOD's dark red cannot be mistaken for the place's black), at every
  // night's dawn, at three sizes
  for (const [w, h] of [[874, 402], [844, 390], [667, 375]]) for (const n of (w === 874 ? [2, 3, 4, 5, 6] : [5, 6])) {
    const g = await night(t, n, { lean: true, w, h }); const I = await toDawn(g, n, 'blood');
    await runTo(g, I.changeAt + 8); const L = await look(g), red = (q) => q[0] > 40 && q[0] > 2 * q[1];
    t.ok(`night ${n} dawn at ${w}x${h}: every sampled point of the character's ink shows its ink (${L.pts.length} points over ${L.per.length} strokes)`, L.pts.length > 40 && share(L.pts, red) >= 0.97, JSON.stringify({ share: share(L.pts, red), n: L.pts.length, bad: L.pts.filter((q) => !red(q)).slice(0, 4) }));
    await g.close();
  }
}
