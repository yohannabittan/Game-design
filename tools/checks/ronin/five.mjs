// The other five, painted (PRD v0.8): painted from the first frame at both sizes; a stroke through the painted body kills, one that misses the
// painting by more than the tolerance does nothing; the low guard of the armoured samurai and the heavy meets a frontal stroke at chest
// height with the blade (or a plate); with one of a man's paintings blocked he is drawn in code, the others stay painted, and the night plays.
import { duel } from './_kit.mjs';

const KITS = ['slash', 'spear', 'brute', 'armor', 'heavy'];
const geo = (g, fn, arg) => g.ev(`(() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo, T = window.__engine.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
// a man held in his guard (marked: his update waits), at dx from the ronin
const pin = (g, o) => geo(g, () => { const e = geo.spawn({ kit: arg.kit, s: arg.dx < 0 ? -1 : 1 }); e.x = 437 + arg.dx; e.speed = 0; e.gt = 99; e.marked = true; e.ph = 1.2; return e.id; }, o);
async function stroke(g, a, b, frames = 3) {
  const p = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, [a, b]);
  await g.stroke(p[0].x, p[0].y, [[0, 0, 0], [frames, p[1].x - p[0].x, p[1].y - p[0].y]]);
}
const state = (g, id) => geo(g, () => { const e = S.fighters.find((q) => q.id === arg); return { gone: !e || !!e.dead, dis: !!(e && e.disarmed), exp: S.rn.exp > 0 }; }, id);
const clear = (g) => geo(g, () => { S.fighters = []; S.shots = []; S.halves = []; S.parts = []; S.rn.exp = 0; S.inv = 99; S.hs = 0; return 1; });

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    for (const kit of KITS) {
      await clear(g);
      const id = await pin(g, { kit, dx: 170 });
      const first = await geo(g, () => ({ ok: geo.art().five[arg.kit].ok, fig: geo.figP(S.fighters[0]), pose: geo.fpn(S.fighters[0]) }), { kit, id });
      t.ok(`${w}x${h}: the ${kit} is painted from the first frame`, first.ok && first.fig && first.pose === 'guard', JSON.stringify(first));
      // the body: a vertical stroke down his back half at the hip, through his painting
      const P = await geo(g, () => { const e = S.fighters[0], pts = geo.paintPts(e, 400), b = geo.bodySeg(e), y = b[1] - 12, back = pts.filter((p) => Math.abs(p[1] - y) < 10 && (p[0] - e.x) * e.f < 0);
        return { y, x: back.length ? back.reduce((s, p) => s + p[0], 0) / back.length : e.x, out: Math.max(...pts.map((p) => -(p[0] - e.x) * e.f)), f: e.f, ex: e.x, tol: T.cut.paint }; });
      // a miss: the same stroke beyond his back by more than the tolerance (no steel lies behind his guard)
      const mx = P.ex - P.f * (P.out + P.tol + 10);
      await stroke(g, [mx, P.y - 30], [mx, P.y + 30]); await g.frames(3);
      const m = await state(g, id);
      t.ok(`${w}x${h}: a stroke ${P.tol + 10} units behind the ${kit}'s painting does nothing`, !m.gone && !m.dis && !m.exp, JSON.stringify({ m, P }));
      // prd-v0.8 2b: the armoured men too: his coat is body, only a plate still on him stops a stroke
      await stroke(g, [P.x, P.y - 30], [P.x, P.y + 30]); await g.frames(3);
      const k = await state(g, id);
      t.ok(`${w}x${h}: a stroke through the ${kit}'s painted back kills him`, k.gone, JSON.stringify({ k, P }));
    }
    // the low guard (v0.4 A1d): in guard and walk a frontal stroke at the fist or just above it (chest height) meets the blade or a plate; from above the fist is open (verify-a-hand)
    for (const kit of ['armor', 'heavy']) for (const ph of [1.2, 4.3]) {
      await clear(g);
      const r = await geo(g, () => {
        const e = geo.spawn({ kit: arg.kit, s: 1 }); e.x = 437 + 200; e.speed = 0; e.gt = 99; e.marked = true; e.ph = arg.ph; e.x0 = arg.ph > 3 ? 0 : e.x;
        const h = geo.handW(e), b = geo.bodySeg(e), out = [];
        for (const y of [h[1], h[1] - 8, h[1] - 15]) { const t = geo.firstTouch(e, h[0] + e.f * 80, y, b[0] - e.f * 20, y, false); let k = 'none', u = 9; for (const q of ['steel', 'plate', 'hand', 'body']) if (t[q] && t[q].u < u) { u = t[q].u; k = q; } out.push(k); }
        return { pose: geo.fpn(e), out };
      }, { kit, ph });
      // moved by the v0.32.1 builder (prd-v0.32.1 item 2): the round guard in front of the fist is part of his hand now, so by the pose a frontal
      // stroke at the fist may meet the hand (the guard) first; what is pinned is that none reaches his body
      t.ok(`${w}x${h}: the ${kit}'s low guard (${r.pose}): frontal strokes at the fist and up to 15 units above it meet the blade, a plate or his hand (the guard), never his body`, r.out.every((k) => k === 'steel' || k === 'plate' || k === 'hand'), JSON.stringify(r));
    }
  }
  // a painting that will not load: that man is drawn in code with v0.4's hit tests for the session; the others stay painted; the night plays
  const gb = await duel(t, {});
  await gb.page.route('**/assets/heavy-tell.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' }));
  await gb.page.reload(); await gb.page.waitForFunction(() => !!window.__engine);
  for (let i = 0; i < 100 && await gb.ev(() => window.__imgPending > 0 || !window.__engine.game.scenes.play.geo.art().five.heavy.bad); i++) await new Promise((r) => setTimeout(r, 30));
  await gb.frames(2); await gb.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; }); await gb.frames(2);
  const art = await geo(gb, () => { const a = geo.art().five; return Object.fromEntries(Object.keys(a).map((k) => [k, a[k].ok ? 'painted' : a[k].bad ? 'drawn' : 'waiting'])); });
  const hid = await pin(gb, { kit: 'heavy', dx: 170 });
  const pl = await geo(gb, () => ({ fig: geo.figP(S.fighters[0]), plates: geo.plateCaps(S.fighters[0]).length }));
  await gb.frames(3);
  t.ok('with a heavy painting blocked, the heavy is drawn in code with his v0.4 plates; the other four stay painted', art.heavy === 'drawn' && ['slash', 'spear', 'brute', 'armor'].every((k) => art[k] === 'painted') && !pl.fig && pl.plates > 0, JSON.stringify({ art, pl }));
  void hid; await clear(gb);
  const sid = await pin(gb, { kit: 'slash', dx: 170 });
  const P = await geo(gb, () => { const e = S.fighters[0], b = geo.bodySeg(e); return { x: e.x - e.f * 6, y: b[1] - 12 }; });
  await stroke(gb, [P.x, P.y - 30], [P.x, P.y + 30]); await gb.frames(3);
  t.ok('and a body cut on a painted swordsman still kills', (await state(gb, sid)).gone);
  await gb.ev(() => { const E = window.__engine; E.setScene('play'); }); await gb.frames(240);
  t.ok('and a night begun with it plays', await gb.ev(() => { const S = window.__engine.game.scenes.play.state; return !S.over && S.fighters.length > 0; }));
  // the join with v0.6: every night's cast is drawn from the paintings; on night 3, every lantern out, a painted man in the dark is darkened
  // whole and the dark leaves his rim, his eye and his steel's glint, with no console error
  const gn = await duel(t, {});
  const cast = [];
  for (const n of [1, 2, 3, 4]) {
    cast.push(await geo(gn, () => { geo.pickNight(arg); window.__engine.setScene('play');
      const out = {}; for (const k of ['slash', 'spear', 'brute', 'armor', 'heavy']) { const e = geo.spawn({ kit: k, s: 1 }); out[k] = geo.figP(e); } return { n: arg, out }; }, n));
    await gn.frames(2);
  }
  t.ok('on every night, each of the five would be drawn from his paintings', cast.every((c) => Object.values(c.out).every(Boolean)), JSON.stringify(cast));
  await geo(gn, () => { geo.pickNight(3); window.__engine.setScene('play'); return 1; }); await gn.frames(2);
  await geo(gn, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; S.inv = 99; S.clock = S.night.secs - (Math.max(...T.shadow.out) + 1); return 1; });
  const dark = []; // his body: the median of seven points down it (the rim of a gap between plates may catch the moon)
  for (const kit of KITS) {
    await clear(gn); await pin(gn, { kit, dx: 270 }); await gn.frames(3);
    dark.push(await geo(gn, () => { const e = S.fighters[0], P = window.__engine, d = (x, y) => { const q = geo.toScreen(x, y), c = P.ctx.getImageData(Math.round(q.x * P.dpr), Math.round(q.y * P.dpr), 1, 1).data; return Math.max(c[0], c[1], c[2]); }, b = geo.bodySeg(e);
      return { kit: arg, dim: +geo.nightDim(e).toFixed(2), fig: geo.figP(e), body: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map((u) => d(b[0] + (b[2] - b[0]) * u, b[1] + (b[3] - b[1]) * u)).sort((x, y) => x - y)[3] }; }, kit));
  }
  t.ok('night 3, lanterns out: each of the five, beyond the moonlit middle, is painted and in the dark, his body dark in the drawn frame', dark.every((d) => d.fig && d.dim < 0.1 && d.body < 60), JSON.stringify(dark));
  t.eq('night 3 in the dark: no console errors', gn.errors(), []);
}
