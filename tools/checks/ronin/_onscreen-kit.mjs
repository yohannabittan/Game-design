// The v51 verifier's helpers (ronin-v51, prd-v0.17): a night opened with its waves, him unhurtable, and per sample the box of everything
// drawn for each living man (the frame rendered with and without him), so "whole on screen" is what the screen shows, not what the code thinks.
export const geo = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
export const ROAD = '**/assets/road-{back,mid,ground}.webp';
export async function open(t, { w = 844, h = 390, n = 4, waves = true, block = false, inv = true, fresh = false } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h });
  if (block) { await g.page.route(ROAD, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  if (n) await night(g, n, { waves, inv });
  return g;
}
export const night = async (g, n, { waves = true, inv = true } = {}) => {
  await g.ev(([n, waves, inv]) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } if (inv) S.inv = 1e9; }, [n, waves, inv]);
  await g.frames(3);
};
// one sample: every man not dead or gone, with his drawn box (screen px) or null, his state, whether hid, his wind-up
export const sample = (g) => g.ev(() => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, c = document.querySelector('canvas'), x = c.getContext('2d'), d = E.dpr, W = c.width, H = c.height, keep = S.fighters;
  const live = keep.filter((f) => !f.dead && !f.gone);
  P.render(x, E); const A = x.getImageData(0, 0, W, H).data; const out = [];
  for (const b of live) {
    S.fighters = keep.filter((f) => f !== b); P.render(x, E); const B = x.getImageData(0, 0, W, H).data;
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let yy = 0; yy < H; yy += 1) for (let xx = 0; xx < W; xx += 1) { const i = (yy * W + xx) * 4; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 30) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; } }
    out.push({ id: b.id, kit: b.kit, st: b.state, t: +b.st.toFixed(3), wt: b.wt, x: Math.round(b.x), y: Math.round(b.y), hid: geo.hid(b), dis: !!b.disarmed, box: x1 < 0 ? null : [x0 / d, y0 / d, (x1 + 1) / d, (y1 + 1) / d] });
  }
  S.fighters = keep; P.render(x, E);
  return { now: S.now, clock: S.clock, dawn: !!S.dawn, men: out };
});
