// v0.46, acceptance 11: the frame's work with the demon look on and off, by tools/perf.mjs's own measure (from the frame's start to the end of a 1-pixel
// readback, the CPU slowed 2x (this rig rasters in software: 4x is half a second a frame), a fresh browser a round, on and off in turn): the pass and the palace at FIRE, eight men, first walking, then held by
// stasis. Reported, never judged.   node tools/checks/ronin/_perf-demon46.mjs [rounds]
// Set by hand: the number, the men and their places, his invulnerability, the stasis (its button's effect: each man held, its clock).
import { open } from '../../drive.mjs';
const ROUNDS = +(process.argv[2] || 4), res = {};
for (let r = 0; r < ROUNDS; r++) for (const id of [3, 6]) for (const on of r % 2 ? [0, 1] : [1, 0]) {
  const g = await open('ronin', { w: 874, h: 402, save: { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5, 6, 7], roadSeen: [2, 3, 4, 5, 6, 7] } });
  await g.page.waitForFunction(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), null, { timeout: 20000 });
  await g.eval(([id, on]) => { const E = window.__engine, P = E.game.scenes.play, T = E.game.TUNING; T.demon.on = on; P.geo.pickNight(id); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 1e9; S.bal = -90;
    ['throw', 'slash', 'armor', 'heavy', 'spear', 'brute', 'slash', 'heavy'].forEach((kit, i) => { const s = i % 2 ? 1 : -1, b = P.geo.spawn({ kit, s }); b.x = T.stage.ronin + s * (110 + 38 * i); b.speed = 0; b.gt = 99; b.held = true; b.touchAt = -9; if (kit !== 'throw') b.pose = 'walk'; }); }, [id, on]);
  await g.wait(9000); // the look eased in, FIRE's own flame baked
  const cdp = await g.ctx.newCDPSession(g.page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.THROTTLE || 2) });
  for (const what of ['men', 'stasis']) {
    if (what === 'stasis') { await g.eval(() => { const S = window.__engine.game.scenes.play.state; for (const e of S.fighters) e.stz = true; S.p2.show = 'mercy'; S.p2.mercy = { f: 0, at: 0 }; S.p2.stz = 1e6; }); await g.wait(1200); }
    const w = await g.eval(() => new Promise((done) => { const x = document.querySelector('canvas').getContext('2d'), out = []; let n = 0; const f = (t) => { x.getImageData(0, 0, 1, 1); if (n++ > 8) out.push(performance.now() - t); if (out.length < 30) requestAnimationFrame(f); else done(out); }; requestAnimationFrame(f); }));
    if (process.env.LOG) console.log(id, on, what, w.slice(0, 6).map((v) => v.toFixed(0)).join());
    w.sort((a, b) => a - b); (res[`night ${id} ${what} ${on ? 'on ' : 'off'}`] ||= []).push([w[15], w[28]]);
  }
  if (g.errors().length) console.log(g.errors()); await g.close();
}
for (const [k, v] of Object.entries(res).sort()) { const m = v.map((q) => q[0]).sort((a, b) => a - b), p = v.map((q) => q[1]).sort((a, b) => a - b); console.log(`${k}  median ${((m[(m.length - 1) >> 1] + m[m.length >> 1]) / 2).toFixed(1)} ms (${m[0].toFixed(1)}-${m.at(-1).toFixed(1)}), p95 ${p[p.length >> 1].toFixed(1)}`); }
