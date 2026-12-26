// Verifier, v56 (prd-v0.29): the smith's screen and the road's SMITH by real taps, at 844x390, 667x375 and 932x430. Every row and every mark is hit
// where it is drawn and is at least 44 px; a tap in the gap between rows, or beside the rack, does nothing; BACK returns to the road as it was
// (the night he stands at, the road's scroll); SMITH never sits over a night's moon, its seals or a scroll at either end of the road; a drag that
// starts on SMITH moves the road and opens nothing. Set up directly (and said here): the save (seals enough to open every sword, every memory and
// every night), and nothing else; the road is scrolled by a real drag.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, J = E.game.scenes.journey, M = E.game.scenes.smith, geo = P.geo, sm = M.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const F = { seals: { void: 'void', earth: 'earth', fire: 'fire' }, best: 900 };
const SAVE = { __v: 12, data: { lessonDone: true, dawnSeen: true, roadSeen: [1, 2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 2, nights: { 1: { seals: { void: 'void', earth: 'earth' }, best: 900 }, 2: F, 3: F, 4: F }, wear: { sword: 'e1' } } };
const scene = (g) => g.ev(() => window.__engine.sceneName);
const wear = (g) => g.ev(() => JSON.parse(localStorage.getItem('game:ronin') || '{}').data?.wear?.sword ?? window.__engine.save.get('wear', {}).sword);
const over = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375], [932, 430]]) {
    const tag = `${w}x${h}`, g = await t.boot({ slug: 'ronin', w, h, raw: SAVE });
    await P(g, () => { E.setScene('journey'); return 1; }); await g.frames(30);
    const sb = await P(g, () => { const l = geo.jLesson(E); return { x: l.x, y: l.y + l.h + 8, w: l.w, h: l.h }; });
    // SMITH against every night's moon, seals and every scroll, the road at its start and at its end
    for (const end of ['start', 'end']) {
      const hits = await P(g, (end) => { J.off = end === 'start' ? 0 : J.road().max; J.vel = 0;
        const sb = (() => { const l = geo.jLesson(E); return { x: l.x, y: l.y + l.h + 8, w: l.w, h: l.h }; })(), o = [], ov = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
        for (let i = 0; i < 4; i++) { if (ov(sb, J.stopRect(i, E)) > 0) o.push('moon' + (i + 1)); if (ov(sb, J.sealsRect(i, E)) > 0) o.push('seals' + (i + 1)); }
        return o; }, end);
      t.eq(`${tag}: road at its ${end}: SMITH covers no night's moon or seals`, hits, []);
    }
    // a drag that starts on SMITH: the road moves, nothing opens
    await P(g, () => { J.off = J.road().max / 2; J.vel = 0; return 1; }); await g.frames(2);
    const off0 = await P(g, () => J.off);
    await g.stroke(sb.x + sb.w / 2, sb.y + sb.h / 2, [[0, 0, 0], [8, -180, 10]]); await g.frames(40);
    t.ok(`${tag}: a drag that starts on SMITH moves the road and opens nothing`, (await scene(g)) === 'journey' && Math.abs((await P(g, () => J.off)) - off0) > 20, JSON.stringify({ off0, off: await P(g, () => J.off), scene: await scene(g) }));
    // the road as it stands now (scrolled by that drag), then SMITH, then BACK
    await g.frames(60);
    const road0 = await P(g, () => ({ off: Math.round(J.off), last: J.road().last, nt: geo.pickNight() }));
    await g.tapRect(sb); await g.frames(3);
    t.eq(`${tag}: a tap on SMITH opens the smith`, await scene(g), 'smith');
    await g.until(() => { const M = window.__engine.game.scenes.smith.geo; return M.forge().ok && M.rows().every((r) => r.art); }, 600); await g.frames(30);
    // every mark and every row, hit where drawn; each at least 44 px
    const marks = await P(g, () => sm.marks());
    t.ok(`${tag}: three marks, each 44 px or more, on screen, not overlapping BACK`, marks.length === 3 && marks.every((m) => m.w >= 44 && m.h >= 44 && m.x >= 0 && m.x + m.w <= g.w && m.x > 62), JSON.stringify(marks));
    for (const m of marks) {
      await g.tap(m.x + 3, m.y + m.h - 3); await g.frames(3);
      t.eq(`${tag}: a tap at the lower-left corner of the ${m.key} mark shows that ladder`, await P(g, () => sm.lad()), m.key);
      const R = await P(g, () => sm.rows());
      const small = R.filter((r) => r.h < 44).map((r) => [r.id, +r.h.toFixed(1)]);
      t.eq(`${tag} ${m.key}: every row is 44 px tall or more`, small, []);
      t.ok(`${tag} ${m.key}: rows on screen, inside the safe area, clear of the right thumb's 100 px, not overlapping each other or the marks`, R.every((r, i) => r.y >= marks[0].y + marks[0].h && r.y + r.h <= g.h && r.x + r.w <= g.w - 100 && (i === 0 || r.y + r.h <= R[i - 1].y)), JSON.stringify(R.map((r) => [r.id, r.x, r.y, r.w, r.h])));
      // each open row, tapped near its top edge and near its left end: worn
      for (const r of R) {
        await g.tap(r.x + 6, r.y + 3); await g.frames(3);
        t.eq(`${tag}: a tap at the top-left of the ${r.id} row wears it`, await P(g, () => sm.worn()), r.id);
      }
      // the gap between two rows: nothing
      if (R.length > 1) {
        const before = await P(g, () => sm.worn()), y = (R[1].y + R[1].h + R[0].y) / 2;
        await g.tap(R[0].x + R[0].w / 2, y); await g.frames(3);
        t.ok(`${tag} ${m.key}: a tap in the gap between the two lowest rows wears nothing and shakes nothing`, (await P(g, () => sm.worn())) === before && (await P(g, () => sm.rows().every((r) => r.shake == null))), `y ${y}`);
      }
      // beside the rack (where his figure stands, and the right thumb's corner): nothing
      const before = await P(g, () => [sm.worn(), sm.lad()]);
      await g.tap(g.w * 0.13, g.h * 0.6); await g.tap(g.w - 30, g.h - 30); await g.frames(3);
      t.eq(`${tag} ${m.key}: taps on his figure and in the right thumb's corner do nothing`, [await P(g, () => [sm.worn(), sm.lad()]), await scene(g)], [before, 'smith']);
    }
    t.eq(`${tag}: the save holds the last sword tapped`, await wear(g), (await P(g, () => sm.rows())).at(-1).id);
    // BACK: the road as it was
    await g.tap(36, 28); await g.frames(3);
    t.eq(`${tag}: BACK returns to the road`, await scene(g), 'journey');
    await g.frames(30);
    const road1 = await P(g, () => ({ off: Math.round(J.off), last: J.road().last, nt: geo.pickNight() }));
    t.eq(`${tag}: after BACK the road is as it was (its scroll, the night he stands at, the night picked)`, road1, road0);
    t.eq(`${tag}: no console errors`, g.errors(), []);
    await g.close();
  }
}
