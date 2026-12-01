// The painted figures' look (v0.3, second round): the hop strike is a leap (drawn well above the roof, tilted along its path, landing in a crouch)
// with his blow on the same frame as before; the sash tails hang from his back, never fold, never rise past the hip, settle calmly; the menu
// says "tap to begin" only when a tap will begin; the focus meter is the painted shuriken, and the drawn one if its painting will not load.
import { duel } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);

export default async function (t) {
  // 1. the hop's leap: frame by frame from his wind-up to his landing
  const g = await duel(t, {});
  await P(g, () => { S.inv = 99; const b = geo.spawn({ kit: 'hop', s: 1 }); b.x = 437 + 220; return 1; });
  await g.until(() => { const e = window.__engine.game.scenes.play.state.fighters[0]; return e && e.state === 'fly'; }, 600);
  const fr = [];
  for (let i = 0; i < 40; i++) {
    const r = await P(g, () => { const e = S.fighters[0]; if (!e) return null; const pts = geo.paintPts(e, 300); return { k: e.sc / 1.18, st: e.state, t: e.st, x: e.x, vy: e.vy, done: e.done, rot: geo.nrot(e), pose: geo.npose(e), low: Math.max(...pts.map((q) => q[1])) }; });
    if (!r) break; fr.push(r); if (r.st !== 'fly') break;
    await g.frames(1);
  }
  const fly = fr.filter((r) => r.st === 'fly'), lift = 326 - Math.min(...fly.map((r) => r.low));
  t.ok('the hop strike is drawn as a leap: his painting clears the roof by more than 30 units at the top of it', lift > 30, `highest lowest pixel ${lift.toFixed(1)} above the roof`);
  const rise = fly.filter((r) => r.vy < -60 && r.pose === 'strike'), fall = fly.filter((r) => r.vy > 60 && r.pose === 'strike');
  t.ok('rising he is tilted nose up, falling nose down (he leaps from the right, facing left)', rise.length > 2 && fall.length > 2 && rise.every((r) => r.rot > 0.05) && fall.every((r) => r.rot < -0.05), JSON.stringify(fly.map((r) => r.rot.toFixed(2))));
  t.ok('his feet meet the roof in the landing crouch', fr[fr.length - 1].pose === 'tell' && fly[fly.length - 1].pose === 'tell', JSON.stringify(fr.slice(-3).map((r) => r.pose)));
  const hitAt = fr.findIndex((r) => r.done);
  const r44 = fr[0].k * 44; // 44 units at his size (each man is within a few percent of his kind's)
  t.ok('his blow lands where it always did: on the first frame he is within 44 units (at his size) of the ronin', hitAt > 0 && Math.abs(fr[hitAt].x - 437) <= r44 + 0.01 && Math.abs(fr[hitAt - 1].x - 437) > r44, JSON.stringify(fr.map((r) => [Math.round(r.x), r.done])));

  // 2. the sash through every pose: cuts each way, the hold after each (v0.9: no follow-through painting), exposed, and a sheathe
  const c = await duel(t, {});
  await P(c, () => { S.inv = 99; return 1; });
  const scr = (p) => c.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p);
  let rise2 = 0, fold = 9, seen = new Set(), worst = '';
  const sample = async () => {
    const r = await P(c, () => ({ p: S.rn.g.p, cl: geo.cloth(), pins: geo.clothPins() }));
    seen.add(r.p);
    r.cl.forEach((ch, j) => {
      ch.forEach((q) => { const up = r.pins[j][1] - q[1]; if (up > rise2) { rise2 = up; worst = r.p; } });
      for (let i = 2; i < ch.length; i++) fold = Math.min(fold, Math.hypot(ch[i][0] - ch[i - 2][0], ch[i][1] - ch[i - 2][1]) / 7);
    });
  };
  const run = async (n) => { for (let i = 0; i < n; i++) { await c.frames(1); await sample(); } };
  await run(30);
  for (const [a, b] of [[[480, 170], [520, 300]], [[480, 300], [520, 170]], [[450, 240], [600, 245]], [[400, 170], [360, 300]]]) {
    const A = await scr(a), B = await scr(b);
    await c.down(A.x, A.y); for (let k = 1; k <= 4; k++) { await c.frames(1); await sample(); await c.move(A.x + (B.x - A.x) * k / 4, A.y + (B.y - A.y) * k / 4); }
    await c.frames(1); await sample(); await c.up(B.x, B.y); await run(40);
  }
  await P(c, () => { S.rn.exp = 0.4; S.rn.expMax = 0.5; return 1; }); await run(40);
  t.ok('the sash tails never rise more than 5 units above where they are pinned, in any pose', rise2 <= 5.01 && seen.has('down') && seen.has('up') && seen.has('across') && seen.has('exposed'), `${rise2.toFixed(2)} in ${worst}; poses ${[...seen]}`);
  t.ok('the sash tails bend but never fold back on themselves', fold >= 1.7, `closest across a joint ${fold.toFixed(2)} segments`);
  const calm = await P(c, () => { const out = []; for (let i = 0; i < 200; i++) { window.__engine.game.scenes.play.update(1 / 60, window.__engine); if (i > 140) out.push(geo.cloth()); } return out; });
  let jit = 0; for (let i = 1; i < calm.length; i++) calm[i].forEach((ch, j) => ch.forEach((q, k) => { jit = Math.max(jit, Math.hypot(q[0] - calm[i - 1][j][k][0], q[1] - calm[i - 1][j][k][1])); }));
  t.ok('three seconds after the last cut the tails have settled (no point moves a unit a frame)', jit < 1, `largest move ${jit.toFixed(2)}`);

  // 3. the menu: no "tap to begin" while a painting is on its way and taps are ignored; the prompt once a tap will work
  const m = await duel(t, {});
  await m.page.route('**/assets/shuriken.webp', async (r) => { await new Promise((res) => setTimeout(res, 1500)); await r.continue(); });
  await m.page.addInitScript(() => { const f = CanvasRenderingContext2D.prototype.fillText; window.__said = []; CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { window.__said.push(String(s)); return f.call(this, s, ...a); }; });
  await m.page.reload({ waitUntil: 'domcontentloaded' }); await m.page.waitForFunction(() => !!window.__engine); // not 'load': that waits for the slow painting
  // frames run straight in the page, so the harness does not wait for the slow painting as it does in m.frames
  const wait = await m.ev(() => { for (let i = 0; i < 20; i++) window.__replay.frame([]); const E = window.__engine, r = { art: E.game.scenes.play.geo.art().shu, scene: E.scene === E.game.scenes.menu, ready: E.game.scenes.play.geo.menuReady(E), said: window.__said.includes('tap to begin') }; window.__said = []; return r; });
  t.ok('while a painting is on its way the menu ignores taps and does not say "tap to begin"', wait.scene && !wait.ready && !wait.said, JSON.stringify(wait));
  for (let i = 0; i < 100 && !(await m.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) { await new Promise((r) => setTimeout(r, 40)); await m.frames(1); }
  await m.ev(() => { window.__said = []; }); await m.frames(3);
  const go = await m.ev(() => ({ ready: window.__engine.game.scenes.play.geo.menuReady(window.__engine), said: window.__said.includes('tap to begin'), art: window.__engine.game.scenes.play.geo.art() }));
  t.ok('once the paintings are in, the menu says "tap to begin"', go.ready && go.said && go.art.shu.ok, JSON.stringify(go));

  // 4. the shuriken painting blocked: the drawn meter, and the night plays
  const b = await duel(t, {});
  await b.page.route('**/assets/shuriken.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' }));
  await b.page.reload(); await b.page.waitForFunction(() => !!window.__engine);
  for (let i = 0; i < 100 && !(await b.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) { await new Promise((r) => setTimeout(r, 30)); await b.frames(1); }
  const cc = await b.ev(() => ({ x: window.__engine.w / 2, y: window.__engine.h / 2 })); await b.tap(cc.x, cc.y); await b.frames(10); await b.tap(cc.x, cc.y); await b.until(() => window.__engine.sceneName !== 'journey', 90); // v0.9 B: he leaps there first; v0.6: the title, then a rooftop on the journey
  await b.ev(() => { window.__engine.game.scenes.play.state.focus = 0.5; }); await b.frames(3);
  const bs = await b.ev(() => ({ art: window.__engine.game.scenes.play.geo.art(), play: window.__engine.scene === window.__engine.game.scenes.play }));
  t.ok('with the shuriken\'s painting blocked, the meter is drawn as before and the night begins', bs.art.shu.bad && bs.art.ron.ok && bs.play, JSON.stringify(bs));
}
