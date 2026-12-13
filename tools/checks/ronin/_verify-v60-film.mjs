// Run by name: V_DIR=<dir> [V_ROOT=<base dir>] node tools/checks/run.mjs ronin _verify-v60-film --jobs 1
// Verifier v60: stills of the heavy and the armoured samurai in guard, walking (several frames), the wind-up and the strike, zoomed on the fists
// and the sword, with the game's hand disc drawn by the screenshot (not the game); and frames of a climber who comes up near and waits
// (hop in place) for a GIF.
// Set up directly (and said here): night 4's ground with the waves off; the men placed (_kit.put) and held in each pose; his hearts held.
import { mkdirSync } from 'node:fs';
import { put } from './_kit.mjs';

export default async function (t) {
  const root = process.env.V_ROOT || undefined, dir = process.env.V_DIR, w = 874, h = 402;
  mkdirSync(dir, { recursive: true });
  const g = await t.boot({ slug: 'ronin', w, h, dpr: 2, ...(root ? { root } : {}) });
  await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.inv = 999; });
  await g.frames(30);
  const ring = async (id) => g.ev((id) => { const P = window.__engine.game.scenes.play, S = P.state, G = P.geo, e = S.fighters.find((q) => q.id === id); const hd = G.marks(e).hand, r = G.handR ? G.handR(e) : 20, p = G.toScreen(hd[0], hd[1]);
    const c = document.querySelector('canvas'), x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const k = c.width / window.innerWidth; x.strokeStyle = '#ff0'; x.lineWidth = 2; x.beginPath(); x.arc(p.x * k, p.y * k, r * P.view.s * k, 0, 7); x.stroke(); x.restore(); return p; }, id);
  for (const kit of ['heavy', 'armor']) for (const pose of ['guard', 'walk', 'tell', 'strike']) {
    await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.fighters = []; S.inv = 999; });
    const id = await put(g, { kit, dx: pose === 'walk' ? 260 : 150, tell: pose === 'tell' ? 0.5 : null, move: pose === 'walk' });
    if (pose === 'strike') await g.ev((id) => { const e = window.__engine.game.scenes.play.state.fighters.find((q) => q.id === id); e.state = 'strike'; e.st = 0.05; window.__sid = id; }, id);
    const n = pose === 'walk' ? 6 : 1;
    for (let i = 0; i < n; i++) {
      await g.frames(pose === 'walk' ? 7 : 2);
      if (pose === 'strike') await g.ev(() => { const e = window.__engine.game.scenes.play.state.fighters.find((q) => q.id === window.__sid); e.st = 0.05; });
      const p = await ring(id);
      await g.page.screenshot({ path: `${dir}/${root ? 'base' : 'cand'}-${kit}-${pose}${n > 1 ? '-' + i : ''}.png`, clip: { x: Math.max(0, p.x - 170), y: Math.max(0, p.y - 150), width: 300, height: 260 } });
    }
  }
  // a climber who comes up within reach of where he waits: frames for a GIF
  await g.ev(() => { const P = window.__engine.game.scenes.play, S = P.state; S.fighters = []; S.inv = 999; const b = P.geo.spawn({ kit: 'slash', s: 1, arr: 'climb', j: 0 }); window.__cid = b.id; });
  mkdirSync(`${dir}/climb-${root ? 'base' : 'cand'}`, { recursive: true });
  for (let i = 0; i < 70; i++) { await g.frames(2); await g.page.screenshot({ path: `${dir}/climb-${root ? 'base' : 'cand'}/f${String(i).padStart(3, '0')}.png`, clip: { x: 437, y: 120, width: 437, height: 282 } }); }
  t.ok('filmed', true);
  await g.close();
}
