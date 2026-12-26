// Verifier v70 (prd-v0.42 acceptance 6 and 9): a stroke on a shadow, by real strokes through the input path, with theatre.cut 1 and 0 (set
// directly, said here). One man is put on his screen by the night's own arrival (geo.spawn with a screen), the waves off; also set directly:
// a power reached (VOID, FIRE), the practice sword worn, the shuriken full. Not sharp: paper only; sharp: felled (a CUT, nobody steps out),
// never sent home, not at VOID nor with the practice sword; with 0 never felled; a long stroke through a shadow and a man on the stage; two
// shadows in one stroke; bullet time does not count or mark a shadow.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function night7(t, { w = 874, h = 402, cut = 1, pre } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  await g.ev((cut) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); E.game.TUNING.theatre.cut = cut; P.geo.pickNight(7); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.wtimer = 1e9; }, cut);
  await g.until(() => window.__engine.game.scenes.play.geo.theatre().on, 300);
  await g.frames(2);
  return g;
}
const shade = (g, kit, s, door) => P(g, () => { const [kit, s, door] = arg; const b = geo.spawn({ kit, s, door, j: 0.5, seed: 5, d: 0 }); return b.id; }, [kit, s, door]);
const look = (g) => P(g, () => { const th = geo.theatre(); return { kills: S.kills, home: S.disarms, bal: S.bal, chain: S.chain, focus: S.focus, score: S.score, shades: th.shades.map((q) => ({ id: q.id, st: q.st, ripe: q.ripe })), men: th.men.map((m) => ({ id: m.id, state: m.state, hid: m.hid, dead: m.dead })), slits: th.slits.length, blots: th.blots.length, door: th.doors }; });
// a stroke across doorway i at heights a and b (shares of the doorway from its top), over n frames
async function across(g, i, a = 0.35, b = 0.75, n = 5, pad = 20) {
  const [p, q] = await P(g, () => { const [i, a, b, pad] = arg, D = geo.theatre().doors[i]; return [geo.toScreen(D[0] - pad, D[1] + (D[3] - D[1]) * a), geo.toScreen(D[2] + pad, D[1] + (D[3] - D[1]) * b)]; }, [i, a, b, pad]);
  await g.stroke(p.x, p.y, [[0, 0, 0], [n, q.x - p.x, q.y - p.y]]);
}
const doorOf = (s, d) => (s < 0 ? 2 - d : 3 + d);
const stepTo = (g, id, secs) => g.until((a) => { const th = window.__engine.game.scenes.play.geo.theatre(); const q = th.shades.find((x) => x.id === a[0]); return !q || q.st >= a[1]; }, 200, [id, secs]);

export default async function (t) {
  for (const [w, h] of [[874, 402], [667, 375]]) {
    // not sharp: paper only, with the switch on
    { const g = await night7(t, { w, h, cut: 1 }); const id = await shade(g, 'slash', -1, 0); await stepTo(g, id, 0.2);
      await across(g, doorOf(-1, 0)); const r = await look(g);
      t.ok(`${w}x${h} cut 1: a stroke on a shadow not yet sharp slits the paper and fells nobody`, r.kills === 0 && r.slits > 0 && r.shades.length === 1, JSON.stringify(r));
      await g.until(() => window.__engine.game.scenes.play.geo.theatre().men.some((m) => m.state !== 'door'), 200);
      const r2 = await look(g); t.ok(`${w}x${h} cut 1: ...and he steps out and fights`, r2.men.length === 1 && r2.men[0].state !== 'door', JSON.stringify(r2.men)); await g.close(); }
    // sharp: felled, a CUT, nobody steps out
    { const g = await night7(t, { w, h, cut: 1 }); const id = await shade(g, 'slash', 1, 1); await stepTo(g, id, 0.7);
      const a = await look(g); await across(g, doorOf(1, 1)); const r = await look(g); await g.frames(90); const r3 = await look(g);
      t.ok(`${w}x${h} cut 1: a stroke across a sharp shadow fells the man (kills +1, number -1, a blot, a slit)`, r.kills === 1 && r.bal === a.bal - 1 && r.home === 0 && r.blots === 1 && r.slits > 0, JSON.stringify({ a, r }));
      t.ok(`${w}x${h} cut 1: nobody steps out after`, r3.men.length === 0 && r3.shades.length === 0, JSON.stringify(r3)); await g.close(); }
    // the switch off: sharp, paper only
    { const g = await night7(t, { w, h, cut: 0 }); const id = await shade(g, 'brute', -1, 1); await stepTo(g, id, 0.75);
      await across(g, doorOf(-1, 1)); const r = await look(g);
      t.ok(`${w}x${h} cut 0: a stroke across a sharp shadow slits the paper only`, r.kills === 0 && r.slits > 0 && r.home === 0, JSON.stringify(r)); await g.close(); }
  }
  // sharp shadow at VOID and with the practice sword: paper only, nobody sent home
  for (const way of ['void', 'fire']) {
    const g = await night7(t, { cut: 1 });
    await P(g, () => { const w = arg; if (w === 'blunt') { E.save.set('wear', { sword: 'w0' }); } else S.pw.at[w] = 0; return 1; }, way);
    const id = await shade(g, 'slash', -1, 1); await stepTo(g, id, 0.75);
    await across(g, doorOf(-1, 1)); const r = await look(g);
    if (way === 'fire') t.ok('cut 1 at FIRE: a sharp shadow is felled as a CUT', r.kills === 1 && r.home === 0, JSON.stringify(r));
    else t.ok(`cut 1 ${way === 'void' ? 'at VOID' : 'with the practice sword (if one is worn: see detail)'}: a sharp shadow is not felled nor sent home`, r.kills === 0 && r.home === 0 && r.slits > 0, JSON.stringify({ r, blunt: await P(g, () => E.save.get('wear')) }));
    await g.close();
  }
  // one long stroke through a sharp shadow and a man on the stage between him and the ronin
  { const g = await night7(t, { cut: 1 }); const id = await shade(g, 'slash', -1, 1); await stepTo(g, id, 0.75);
    const mid = await P(g, () => { const b = geo.spawn({ kit: 'slash', s: -1, j: 0.5, seed: 9, d: 0 }); b.state = 'adv'; b.x = T.stage.ronin - 120; b.speed = 0; b.gt = 99; b.touchAt = -9; S.th.shades = S.th.shades.filter((q) => q !== b); if (!S.fighters.includes(b)) S.fighters.push(b); return b.id; });
    await g.frames(1);
    const [p, q] = await P(g, () => { const D = geo.theatre().doors[1]; const m = S.fighters.find((f) => f.id === arg), s = geo.bodySeg(m); return [geo.toScreen(D[0] - 10, D[1] + (D[3] - D[1]) * 0.45), geo.toScreen(T.stage.ronin - 60, (s[1] + s[3]) / 2 + 10)]; }, mid);
    const a = await look(g); await g.stroke(p.x, p.y, [[0, 0, 0], [6, q.x - p.x, q.y - p.y]]); const r = await look(g);
    t.ok('cut 1: one stroke through a sharp shadow and on through a man on the stage fells both', r.kills === a.kills + 2, JSON.stringify({ a: a.kills, r }));
    await g.close(); }
  // two sharp shadows on one wing, one stroke across both screens
  { const g = await night7(t, { cut: 1 }); const i1 = await shade(g, 'slash', 1, 0); const i2 = await shade(g, 'slash', 1, 1); await stepTo(g, i2, 0.75);
    const [p, q] = await P(g, () => { const th = geo.theatre(), A = th.doors[3], B = th.doors[4]; return [geo.toScreen(A[0] - 10, A[1] + (A[3] - A[1]) * 0.45), geo.toScreen(B[2] + 10, B[1] + (B[3] - B[1]) * 0.55)]; });
    await g.stroke(p.x, p.y, [[0, 0, 0], [6, q.x - p.x, q.y - p.y]]); const r = await look(g);
    t.ok('cut 1: one stroke across two sharp shadows on one wing fells both', r.kills === 2, JSON.stringify(r)); await g.close(); }
  // bullet time: a shadow is not counted among the men; a line across it marks nothing and fells nobody
  { const g = await night7(t, { cut: 1 }); await P(g, () => { S.focus = 1; return 1; });
    await P(g, () => { const b = geo.spawn({ kit: 'slash', s: 1, j: 0.5, seed: 9, d: 0 }); b.state = 'adv'; b.x = T.stage.ronin + 150; b.speed = 0; b.gt = 99; b.touchAt = -9; S.th.shades = S.th.shades.filter((q) => q !== b); if (!S.fighters.includes(b)) S.fighters.push(b); return b.id; });
    const id = await shade(g, 'slash', -1, 1); await stepTo(g, id, 0.65);
    const r0 = await P(g, () => geo.shu()); await g.tap(r0.x + r0.w / 2, r0.y + r0.h / 2); await g.frames(3);
    const bt = await P(g, () => S.pk ? { total: S.pk.total, ph: S.pk.ph } : null);
    await across(g, doorOf(-1, 1), 0.4, 0.6, 8);
    const bt2 = await P(g, () => S.pk ? { total: S.pk.total, marks: S.pk.marks.length, ph: S.pk.ph } : null);
    t.ok('bullet time on a shadow: it is not counted (of 1: the man on the stage) and a line across it marks nothing', bt && bt.total === 1 && bt2 && bt2.marks === 0, JSON.stringify({ bt, bt2 }));
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); const r = await look(g);
    t.ok('bullet time on a shadow: after it, the shadow was not felled by the line', !r.blots, JSON.stringify(r)); await g.close(); }
}
