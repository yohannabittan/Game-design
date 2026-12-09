// Verifier, v56 (prd-v0.29): what the cut line costs a frame. A crowded night 2 (its waves on, six more men placed at the start), the same
// continuous strokes every round (a zigzag across the upper screen, lifted and pressed again every 24 frames), at 4x CPU throttle, wearing his
// katana, the top of each ladder (black stone, the blade of light, burning iron) and the flame blade, rounds alternated three times so the
// machine's noise lands on all. Measured in the page: each frame's own work (update and render, then a 1-pixel readback that forces it to
// rasterise), mean and 95th percentile. Set up directly (and said here): the save (wear.sword, seals to open it), the night picked and entered,
// his invulnerability (so the fight lasts), the six placed men. The strokes are real pointer events between frames. Takes about two minutes.
const IDS = ['e1', 'e8', 'w6', 'r4', 'r3'];
const ALL = { 1: { seals: { void: 'void', earth: 'earth' } }, 2: { seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 3: { seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 4: { seals: { void: 'void', earth: 'earth', fire: 'fire' } } };
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const p95 = (v) => [...v].sort((x, y) => x - y)[Math.floor(v.length * 0.95)];

export default async function (t) {
  const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 12, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 2, nights: ALL, wear: { sword: 'e1' } } } });
  await g.ev(() => window.__engine.setScene('smith'));
  await g.until(() => window.__engine.game.scenes.smith.geo.rows().every((r) => r.art) && window.__engine.game.scenes.play.geo.art().forest.ok, 900);
  const cdp = await g.page.context().newCDPSession(g.page);
  const res = Object.fromEntries(IDS.map((id) => [id, []])), seen = {};
  for (let round = 0; round < 3; round++) for (const id of IDS) {
    await g.ev((id) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('wear', { sword: id }); P.geo.pickNight(2); E.setScene('play'); const S = P.state; S.inv = 1e9;
      for (const [kit, dx] of [['slash', 260], ['slash', -260], ['throw', 340], ['throw', -340], ['spear', 200], ['slash', -190]]) { const b = P.geo.spawn({ kit, s: dx < 0 ? -1 : 1 }); b.x = E.game.TUNING.stage.ronin + dx; } }, id);
    await g.frames(30);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const r = await g.ev(() => { const R = window.__replay, P = window.__engine.game.scenes.play, ctx = document.querySelector('canvas').getContext('2d'), work = [], fams = {};
      let down = false;
      for (let f = 0; f < 300; f++) {
        const k = f % 24, x = 160 + (f % 48 < 24 ? k : 24 - k) * 22, y = 70 + 60 * Math.sin(f / 5);
        if (k === 0) { if (down) R.fire('up', x, y, 7); R.fire('down', x, y, 7); down = true; } else R.fire('move', x, y, 7);
        const t0 = performance.mark('a').startTime; R.frame([]); ctx.getImageData(0, 0, 1, 1); work.push(performance.mark('b').startTime - t0); // marks keep the real clock (the harness fakes performance.now)
        const L = P.geo.cutLine(); if (L) fams[L.fam + L.lv] = (fams[L.fam + L.lv] || 0) + 1;
      }
      if (down) R.fire('up', 500, 100, 7); R.frame([]); performance.clearMarks();
      return { work, fams, men: P.state.fighters.filter((e) => !e.dead).length };
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    res[id].push(...r.work.slice(20)); seen[id] = r.fams; seen[id + 'men'] = r.men;
  }
  const out = Object.fromEntries(IDS.map((id) => [id, { mean: +mean(res[id]).toFixed(2), p95: +p95(res[id]).toFixed(2) }]));
  console.log('frame work ms at 4x throttle, 844x390:', JSON.stringify(out), 'lines seen:', JSON.stringify(seen));
  t.ok('every sword drew its own line in these rounds', seen.e1.plain0 && seen.e8.earth6 && seen.w6.white6 && seen.r4.red3 && seen.r3.red2, JSON.stringify(seen));
  for (const id of IDS.slice(1)) {
    t.ok(`${id}: mean frame within 1 ms of his katana's (${out[id].mean} vs ${out.e1.mean} ms)`, out[id].mean - out.e1.mean < 1, JSON.stringify(out));
    // the katana's own 95th percentile moves by up to 5 ms between two runs on a quiet machine, so this line only catches a spike
    t.ok(`${id}: 95th-percentile frame within 6 ms of his katana's (${out[id].p95} vs ${out.e1.p95} ms)`, out[id].p95 - out.e1.p95 < 6, JSON.stringify(out));
  }
  t.eq('no console errors', g.errors(), []);
  await g.close();
}
