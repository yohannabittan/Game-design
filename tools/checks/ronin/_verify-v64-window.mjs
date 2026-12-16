// Verifier, v64 (prd-v0.35 as amended): acceptance 4 (amendment D) and 9 at every stage, both sides, every blow kind, at 667x375, 844x390 and
// 874x402. Nobody bats: the ronin is made untouchable (duelSet inv) so every blow lands and the strings run on. For every swing, the real time
// from the first frame the world is slowed with his fist and blade both on screen to the frame the blow lands (must be >= minWind 0.55 s);
// for every frame of a swing, whether his blade, pole, fist or guard marks come under the pause button, the shuriken (its ready ring) or the
// hearts, and whether both men stay in the view. Set up directly: the save (all lessons passed), the stage and his side at the start, inv.
// Long (about 3 minutes): run by name.
import { save, ALL, enterDuel, set, SIZES, OUT } from './_verify-v64-kit.mjs';
const install = (g) => g.ev(() => {
  const E = window.__engine, P = E.game.scenes.play, G = P.geo; window.__w = []; window.__shots = window.__shots || {};
  const u = P.update; P.update = function (dt, E2) { u.call(this, dt, E2); const S = P.state, D = S && S.duel; if (!D) return; const d = G.duel();
    const v = P.view, sc = (p) => G.toScreen(p[0], p[1]), pr = G.pauseRect(E), hud = v.hud;
    const sOn = (d.ph === 'swing' && !D.resolved) || (d.ph === 'feint' && d.fs === 0);
    const row = { f: window.__w.length, ph: d.ph, tk: d.tk, bn: D.bn, feint: d.feint, fs: d.fs, sOn, ts: d.ts, hs: d.hs, s: d.s, st: d.stage, x: d.x, kn: d.kn.map((k) => k[0]), kslow: d.kn.some((k) => Math.abs(k[0] - 437) < 110) };
    if (sOn || d.ph === 'rush' || d.ph === 'tellK' || d.ph === 'strike') {
      const pts = []; if (d.pole) for (let i = 0; i <= 8; i++) pts.push(['pole', [d.pole[0] + (d.pole[2] - d.pole[0]) * i / 8, d.pole[1] + (d.pole[3] - d.pole[1]) * i / 8]]);
      if (d.tip) pts.push(['tip', d.tip]); if (d.hand) pts.push(['fist', d.hand]); d.marks.forEach((m) => pts.push(['mark', m]));
      const shu = sc([hud.l + 28, hud.t + 66]), shR = 24 * 1.6 * v.s, hb = { x0: sc([hud.l + 3, 0]).x, x1: sc([hud.l + 81, 0]).x, y0: sc([0, hud.t + 5]).y, y1: sc([0, hud.t + 27]).y };
      const bad = [];
      for (const [k, p] of pts) { const q = sc(p);
        if (q.x < 0 || q.x > E.w || q.y < 0 || q.y > E.h) { bad.push(k + ':off'); row.off = row.off || []; row.off.push([k, Math.round(q.x), Math.round(q.y), Math.round(pr.x), Math.round(pr.y + pr.h)]); }
        else if (q.x >= pr.x - 4 && q.x <= pr.x + pr.w + 4 && q.y >= pr.y - 4 && q.y <= pr.y + pr.h + 4) bad.push(k + ':pause');
        else if (Math.hypot(q.x - shu.x, q.y - shu.y) <= shR + 4) bad.push(k + ':shuriken');
        else if (q.x >= hb.x0 && q.x <= hb.x1 && q.y >= hb.y0 && q.y <= hb.y1) bad.push(k + ':hearts'); }
      const tipOn = d.tip && (() => { const q = sc(d.tip); return q.x >= 0 && q.x <= E.w && q.y >= 0 && q.y <= E.h; })(), fistOn = d.hand && (() => { const q = sc(d.hand); return q.x >= 0 && q.x <= E.w; })();
      const body = d.body ? [sc([d.body[0], d.body[1]]), sc([d.body[2], d.body[3]])] : [], ron = sc([437, 300]);
      row.bad = [...new Set(bad)]; row.vis = !!(tipOn && fistOn); row.manIn = body.every((q) => q.x >= 0 && q.x <= E.w); row.ronIn = ron.x > 20 && ron.x < E.w - 20;
    }
    window.__w.push(row); };
});
export default async function (t) {
  const sum = [];
  for (const [w, h] of SIZES) {
    const g = await t.boot({ slug: 'ronin', w, h, raw: save({ seen: ALL }) });
    await enterDuel(g); await install(g);
    for (const st of [1, 2, 3]) for (const side of [1, -1]) {
      await g.ev(() => { window.__engine.setScene('play', { duel: true }); window.__w = []; }); await g.frames(1);
      await set(g, { stage: st, side, inv: 999 }); await g.frames(1);
      const shot = {};
      for (let k = 0; k < 40; k++) { // 40 s of his fight, a still at the middle of the first swing of each kind on each side (at 667 and 874)
        await g.frames(60);
        if (w !== 844) { const r = await g.ev(() => window.__w[window.__w.length - 1]); if (r.sOn && !shot[r.bn + (r.feint ? 'F' : '')]) { shot[r.bn + (r.feint ? 'F' : '')] = 1; await g.page.screenshot({ path: `${OUT}win-${w}-s${st}-${side > 0 ? 'R' : 'L'}-${r.feint ? 'feint' : r.bn}.png` }); } }
      }
      const W = await g.ev(() => window.__w);
      // each swing: frames from slowed + visible to the landing
      const swings = []; let cur = null;
      for (const r of W) {
        if (r.sOn && !cur) cur = { kn0: r.kn.length, bn: r.feint ? 'feint' : r.bn, s: r.s, st: r.st, f0: r.f, fVis: r.vis && r.ts <= 0.2501 ? r.f : null, slowOK: true, bad: new Set() };
        if (cur) { if (r.sOn && cur.fVis == null && r.vis && r.ts <= 0.2501) cur.fVis = r.f; if (r.sOn && r.ts > 0.2501) cur.slowOK = false; for (const b of r.bad || []) cur.bad.add(b); if (r.off) { cur.offN = (cur.offN || 0) + 1; cur.off = cur.off || r.off; } if (r.manIn === false) cur.bad.add('man:off'); if (r.ronIn === false) cur.bad.add('ronin:off'); }
        if (cur && !r.sOn) { cur.end = r.ph; cur.f1 = r.f; cur.real = cur.fVis == null ? 0 : (r.f - cur.fVis) / 60; swings.push(cur); cur = null; }
      }
      const tag = `${w}x${h} stage ${st} ${side > 0 ? 'right' : 'left'}`;
      const blows = swings.filter((s) => s.end === 'strike'), feints = swings.filter((s) => s.bn === 'feint');
      const minB = Math.min(...blows.map((s) => s.real)), kinds = [...new Set(swings.map((s) => s.bn + (s.s > 0 ? 'R' : 'L')))];
      t.ok(`${tag}: every blow that landed gave >= 0.55 s of real time slowed and on screen (${blows.length} blows, least ${minB.toFixed(3)} s)`, blows.length > 3 && minB >= 0.55 - 1e-6, JSON.stringify(blows.filter((s) => s.real < 0.55).map((s) => [s.bn, s.real])));
      t.ok(`${tag}: every feint's slowed swing >= 0.55 s`, feints.every((s) => s.real >= 0.55 - 1e-6), JSON.stringify(feints.map((s) => s.real)));
      t.ok(`${tag}: time is slowed for the whole of every swing`, swings.every((s) => s.slowOK));
      const bad = swings.filter((s) => s.bad.size);
      t.ok(`${tag}: in every swing his blade, pole, fist and marks clear of pause, shuriken and hearts, both men in view`, !bad.length, JSON.stringify(bad.slice(0, 3).map((s) => [s.bn, s.s, [...s.bad], s.offN, s.off])));
      // knives: from the glint (tellK) to a knife reaching the ronin, and the time a knife is slowed
      sum.push({ tag, kinds, n: swings.length, minB: +minB.toFixed(3), byKind: Object.fromEntries([...new Set(swings.map((s) => s.bn))].map((k) => [k, +Math.min(...swings.filter((s) => s.bn === k).map((s) => s.real)).toFixed(3)])), bad: bad.length, swingWithKnife: swings.filter((s) => s.kn0).length, offFrames: swings.reduce((a, s) => a + (s.offN || 0), 0) });
    }
    await g.close();
  }
  console.log('VERIFY window ' + JSON.stringify(sum, null, 0));
}
