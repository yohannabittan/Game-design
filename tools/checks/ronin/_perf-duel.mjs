// v0.30 (prd acceptance 13): what a frame costs in the duel against a night 4 fight, at 4x CPU throttle on the same machine. The same strokes
// each round (a zigzag across the middle, lifted and pressed again every 24 frames), 300 frames, rounds alternated three times so the machine's
// noise lands on both. Each frame's own work in the page (update and render, then a 1-pixel readback that forces it to rasterise). Set up
// directly (and said): the save (lessons passed), his invulnerability on the night (so its fight lasts) and in the duel (so it does not end).
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const p95 = (v) => [...v].sort((x, y) => x - y)[Math.floor(v.length * 0.95)];
const ALL = ['parry', 'white', 'plate', 'body', 'tap', 'sweep', 'thrust', 'feint', 'knife', 'knife2', 'cross', 'leap'];

export default async function (t) {
  const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 13, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 4, nights: {}, wear: { sword: 'e1' }, duels: {}, duelSeen: ALL } } });
  await g.ev(() => window.__engine.setScene('play'));
  await g.until(() => { const a = window.__engine.game.scenes.play.geo.art(); return a.down.ok && a.five.spear.ok && a.ron.ok; }, 900);
  const cdp = await g.page.context().newCDPSession(g.page);
  const res = { night: [], duel: [] };
  for (let round = 0; round < 3; round++) for (const k of ['night', 'duel']) {
    await g.ev((k) => { const E = window.__engine, P = E.game.scenes.play; if (k === 'duel') E.setScene('play', { duel: true }); else { E.setScene('play'); P.state.inv = 1e9; } }, k);
    await g.frames(k === 'night' ? 400 : 60); // the night's first waves in; the duel's first blow coming
    await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.inv = 1e9; });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const r = await g.ev(() => { const R = window.__replay, ctx = document.querySelector('canvas').getContext('2d'), work = []; let down = false;
      for (let f = 0; f < 300; f++) {
        const k = f % 24, x = 200 + (f % 48 < 24 ? k : 24 - k) * 20, y = 160 + 50 * Math.sin(f / 5);
        if (k === 0) { if (down) R.fire('up', x, y, 7); R.fire('down', x, y, 7); down = true; } else R.fire('move', x, y, 7);
        const t0 = performance.mark('a').startTime; R.frame([]); ctx.getImageData(0, 0, 1, 1); work.push(performance.mark('b').startTime - t0);
      }
      R.fire('up', 300, 200, 7); return work.slice(20); });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    res[k].push(...r);
  }
  const out = { night: { ms: +mean(res.night).toFixed(2), p95: +p95(res.night).toFixed(2) }, duel: { ms: +mean(res.duel).toFixed(2), p95: +p95(res.duel).toFixed(2) } };
  console.log('frame work at 4x throttle (ms):', JSON.stringify(out));
  t.ok(`the duel's frame no worse than a night 4 fight's mean (duel ${out.duel.ms} ms, night ${out.night.ms} ms; p95 ${out.duel.p95} / ${out.night.p95})`, out.duel.ms <= out.night.ms * 1.05, JSON.stringify(out));
  await g.close();
}
