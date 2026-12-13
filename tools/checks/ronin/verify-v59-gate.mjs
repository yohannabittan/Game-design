// Verifier v59 (prd-v0.31, night 5, the city gate): his place after the night, the doorway's untouchable steps, the eave thrower on screen.
// Set up directly (and said here): the save (lessonDone, nights 1 to 4 sealed), the night picked, the night's waves replaced by one hand-made
// wave (a man of a kind and an arrival, as gateWaves writes them) so one man can be watched; the scene changed to the title or the smith where
// the road's BACK or SMITH would change it (the road's own buttons are not exposed). Every act on a man is a real stroke through the input path;
// pause and its ROAD are real taps. OUT=<dir> writes the stills.
import { join } from 'node:path';
import { cut } from './_kit.mjs';

const OPEN = { 1: { seals: { fire: 'fire' } }, 2: { seals: { fire: 'blood' } }, 3: { seals: { fire: 'sword' } }, 4: { seals: { fire: 'fire' } } };
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function night5(t, w = 844, h = 390, wave = null) {
  const g = await t.boot({ slug: 'ronin', w, h });
  await g.ev((o) => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('linesSeen', [1, 2, 3, 4, 5]); E.save.set('nights', o); E.game.scenes.play.geo.pickNight(5); E.setScene('play'); }, OPEN);
  await g.frames(2);
  if (wave) await P(g, () => { S.waves = [{ items: arg, gap: 99 }]; S.wi = 0; S.wtimer = 0; S.pending = []; S.lives = 99; return 1; }, wave);
  return g;
}
const one = (g) => P(g, () => { const e = S.fighters[0]; if (!e) return null; const m = geo.marks(e); return { id: e.id, x: Math.round(e.x), y: Math.round(e.y), st: e.state, dead: !!e.dead, hid: geo.hid(e), chest: m.chest, top: m.head ? Math.round(geo.toScreen(m.head[0], m.head[1] - m.r).y) : null }; });
const shot = (g, name) => process.env.OUT && g.page.screenshot({ path: join(process.env.OUT, name) });

export default async function (t) {
  // 1. his place after night 5: pause, ROAD (real taps), then the title as the road's BACK opens it; and the smith
  {
    const g = await night5(t);
    t.eq('night 5: he stands at 300', await P(g, () => geo.gate().rx), 300);
    const pr = await P(g, () => geo.pauseRect(E)); await g.tapRect(pr); await g.frames(3);
    const road = await P(g, () => geo.pauseRows(E).find((r) => r.k === 'journey')); await g.tapRect(road); await g.frames(10);
    t.eq('pause, ROAD: the road, and his place back at the middle', await P(g, () => [E.scene === E.game.scenes.journey || E.sceneName || null, geo.gate().rx]).then((r) => r[1]), 437);
    await g.ev(() => window.__engine.setScene('menu')); await g.frames(30); await shot(g, 'title-after-night5.png');
    t.eq('the title after night 5 (BACK from the road): he and RONIN at the middle, 437', await P(g, () => geo.gate().rx), 437);
    await g.ev(() => window.__engine.setScene('smith')); await g.frames(30); await shot(g, 'smith-after-night5.png');
    t.eq('the smith after night 5: his place 437', await P(g, () => geo.gate().rx), 437);
    await g.ev(() => window.__engine.setScene('menu')); await g.frames(30);
    t.eq('the title after the smith: 437', await P(g, () => geo.gate().rx), 437);
    await g.close();
  }
  // 2. the doorway: a swordsman out of the doorway can't be cut until his middle is left of 822, and can be from then
  {
    const g = await night5(t, 844, 390, [{ kit: 'slash', s: 1, arr: 'walk', d: 0, j: 0.5, seed: 7 }]);
    await g.until(() => { const e = window.__engine.game.scenes.play.state.fighters[0]; return e && e.x < 840; }, 600);
    const a = await one(g);
    t.ok(`a walker first seen in the doorway behind the leaf, untouchable (x ${a.x})`, a.x > 822 && a.hid, JSON.stringify(a));
    await g.until(() => { const e = window.__engine.game.scenes.play.state.fighters[0]; return e && e.x < 846; }, 600);
    await g.ev(() => { const S = window.__engine.game.scenes.play.state, G = window.__engine.game.scenes.play.geo, e = S.fighters[0]; window.__dx = null; const f = () => { if (e.dead && window.__dx == null) window.__dx = { x: Math.round(e.x), hid: G.hid(e) }; else { if (!e.dead) window.__last = { x: Math.round(e.x), hid: G.hid(e) }; requestAnimationFrame(f); } }; requestAnimationFrame(f); });
    const b = await one(g); await cut(g, b.chest, Math.PI / 2, 90, 2); await g.frames(4);
    const b2 = await one(g), k2 = await P(g, () => ({ diedAt: window.__dx, lastAlive: window.__last, kills: S.kills, n: S.fighters.length, wi: S.wi, pend: S.pending.length, halves: S.halves.length }));
    t.ok(`a stroke through his chest at x ${b.x} (inside the doorway) cuts nothing`, b2 && !b2.dead && b.hid && k2.kills === 0, JSON.stringify([b, b2, k2]));
    if (!b2) { await g.close(); return; }
    await g.until(() => { const e = window.__engine.game.scenes.play.state.fighters[0]; return e && e.x < 815; }, 600);
    const c = await one(g); await cut(g, c.chest, Math.PI / 2, 90); await g.frames(4);
    t.eq(`a stroke through his chest at x ${c.x} (in front of the light) kills him`, await P(g, () => S.kills), 1);
    await g.close();
  }
  // 3. the eave: a thrower who can be cut is whole on screen (prd-v0.31 acceptance 4), at the three sizes
  for (const [w, h] of [[844, 390], [874, 402], [667, 375]]) {
    const g = await night5(t, w, h, [{ kit: 'throw', s: 1, arr: 'drop', d: 0, j: 0.5, seed: 9 }]);
    let worst = 999, at = null, shotDone = false;
    for (let i = 0; i < 400; i++) {
      await g.frames(2);
      const e = await one(g); if (!e) continue;
      if (e.st === 'adv' || e.st === 'recover' || e.st === 'tell') break;
      if (!e.hid && e.top < worst) { worst = e.top; at = e; }
      if (!e.hid && !shotDone && e.x < 640) { shotDone = true; await shot(g, `eave-${w}x${h}.png`); }
    }
    t.ok(`${w}x${h}: the eave thrower, once he can be cut, has his head on screen (highest head top ${worst} px, at x ${at && at.x}, ${at && at.st})`, worst >= 0, JSON.stringify(at));
    if (w === 844) { // and he can be cut there, while his head is off the top
      const g2 = await night5(t, w, h, [{ kit: 'throw', s: 1, arr: 'drop', d: 0, j: 0.5, seed: 9 }]);
      await g2.until(() => { const P = window.__engine.game.scenes.play, e = P.state.fighters[0]; return e && e.eave && e.state === 'walkh' && e.x < 620; }, 900);
      const e = await one(g2); await cut(g2, e.chest, 0.3, 90); await g2.frames(4);
      const k = await P(g2, () => S.kills); // v0.31.1: was informational (he was cut); now asserted: walking down the eave he can't be
      t.ok(`844x390: a stroke through the eave thrower at x ${e.x}, head top ${e.top} px (off the screen): he is not cut (${k} kills)`, k === 0);
      await g2.close();
    }
    await g.close();
  }
}
