// v0.34, the deep looks (prd-v0.34.md): his painted figure is never drawn over, the beam's rules at VOID, no man hidden by a look, and where
// each look is worn. Every comparison renders the same instant twice in the page (E._render: nothing steps between) with the looks on and with
// TUNING.wild.on = 0, so nothing but the looks can differ. Set up directly (and said here): a fresh save, the night picked, the number, the
// men placed and held, his invulnerability, the screen shake off; every cut is a real stroke. The cost is in the build's report (tools/perf.mjs
// cannot hold a level), and a stroke's result with the looks on and off is marks-play.mjs's.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const LEN = 900; // TUNING.wild.void.beam.len, pinned: how far a beam's light reaches
async function night(t, bal, o = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w: o.w || 844, h: o.h || 390 });
  await g.ev(([id]) => { const E = window.__engine; E.save.set('lessonDone', true); E.game.scenes.play.geo.pickNight(id); E.setScene('play'); }, [o.id || 4]);
  await g.frames(2); await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = arg; return 1; }, bal);
  await g.frames(o.wait || 240); // eased three levels, and FIRE's poses baked (one frame a frame)
  for (const [kit, dx] of o.men || []) await P(g, () => { const b = geo.spawn({ kit: arg[0], s: arg[1] < 0 ? -1 : 1 }); b.x = 437 + arg[1]; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = 100; b.st = 5; return 1; }, [kit, dx]);
  await g.frames(4);
  return g;
}
const scr = (g, p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
async function stroke(g, a, b, o = {}) { // a real stroke from a to b (stage units) in four moves; o.hold: leave the finger down at the end
  const A = await scr(g, a), B = await scr(g, b);
  await g.down(A.x, A.y); for (let i = 1; i <= 4; i++) { await g.frames(1); await g.move(A.x + (B.x - A.x) * i / 4, A.y + (B.y - A.y) * i / 4); }
  if (!o.hold) { await g.frames(1); await g.up(B.x, B.y); }
}
// in the page: render this instant with the looks on and off; the pixels of his painting (shrunk by `in` stage units, his blade, sword arm and
// sash tails cut out) that differ; and, given men's ids, the pixels of each man (where he is drawn, shrunk by 2 px) that differ
const COMPARE = (arg) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, T = E.game.TUNING, c = document.querySelector('canvas'), q = c.getContext('2d'), W = c.width, H = c.height;
  S.shake = 0; const grab = () => { E._render(); return q.getImageData(0, 0, W, H).data; };
  const on = grab(); T.wild.on = 0; const off = grab();
  const r = W / c.getBoundingClientRect().width, a = P.geo.toScreen(0, 0), b = P.geo.toScreen(1, 0), s = (b.x - a.x) * r, stage = (x) => x.setTransform(s, 0, 0, s, a.x * r, a.y * r);
  const mk = () => { const m = document.createElement('canvas'); m.width = W; m.height = H; return [m, m.getContext('2d')]; };
  const [m, x] = mk(); stage(x); const G = P.geo.ronSil(x), [e, y] = mk(); y.drawImage(m, 0, 0); y.globalCompositeOperation = 'destination-in';
  const R = arg.in * s; for (let i = 0; i < 16; i++) y.drawImage(m, Math.cos(i * Math.PI / 8) * R, Math.sin(i * Math.PI / 8) * R);
  y.globalCompositeOperation = 'destination-out'; stage(y); y.lineCap = 'round'; const kd = P.geo.kd(), line = (p, q, w) => { y.lineWidth = w; y.beginPath(); y.moveTo(p[0], p[1]); y.lineTo(q[0], q[1]); y.stroke(); };
  if (kd && kd.painted) line(kd.gd, kd.tip, 14); if (G.sF) line(G.sF, G.H, 14); for (const ch of P.geo.cloth() || []) for (let i = 1; i < ch.length; i++) line(ch[i - 1], ch[i], 12);
  const md = y.getImageData(0, 0, W, H).data, diff = (A, B, o) => Math.abs(A[o] - B[o]) > 2 || Math.abs(A[o + 1] - B[o + 1]) > 2 || Math.abs(A[o + 2] - B[o + 2]) > 2;
  let n = 0, d = 0; for (let o = 0; o < md.length; o += 4) if (md[o + 3] > 200) { n++; if (diff(on, off, o)) d++; }
  const men = {}; for (const id of arg.men || []) { // where he is drawn: the frame (looks off) with and without him
    const i = S.fighters.findIndex((f) => f.id === id), f = S.fighters[i]; S.fighters.splice(i, 1); const gone = grab(); S.fighters.splice(i, 0, f);
    const [u, z] = mk(), im = z.createImageData(W, H); for (let o = 0; o < off.length; o += 4) if (diff(off, gone, o)) im.data[o + 3] = 255; z.putImageData(im, 0, 0);
    const [v, w] = mk(); w.drawImage(u, 0, 0); w.globalCompositeOperation = 'destination-in'; for (let k = 0; k < 8; k++) w.drawImage(u, Math.round(Math.cos(k * Math.PI / 4) * 2), Math.round(Math.sin(k * Math.PI / 4) * 2));
    const vd = w.getImageData(0, 0, W, H).data; let mn = 0, md2 = 0; for (let o = 0; o < vd.length; o += 4) if (vd[o + 3] > 200) { mn++; if (diff(on, off, o)) md2++; } men[id] = [mn, md2];
  }
  T.wild.on = 1; E._render();
  return { n, d, men, p: G.p, looks: P.geo.looks() };
};
const compare = (g, o) => g.ev(COMPARE, o);

export default async function (t) {
  // 1 (acceptance 2): his painting's own pixels, away from his edge, are the same with each look on as with the looks off: at rest and mid-cut,
  // at each level, on nights 2 and 4 (his blade, his sword arm and the sash tails aside: the blade and arm are BLOOD's and VOID's to colour)
  for (const id of [2, 4]) for (const [lv, bal] of [['sword', -30], ['blood', -50], ['fire', -90], ['wind', 40], ['light', 70], ['void', 110]]) {
    const g = await night(t, bal, { id });
    const rest = await compare(g, { in: 10 });
    await stroke(g, [600, 140], [700, 300], { hold: true }); const cut = await compare(g, { in: 10 });
    t.ok(`night ${id}, ${lv} (${bal}): inside his outline nothing of a look is drawn on him, at rest (${rest.d} of ${rest.n} pixels differ, ${rest.p}) and mid-cut (${cut.d} of ${cut.n}, ${cut.p})`, rest.n > 800 && cut.n > 500 && rest.d === 0 && cut.d === 0, JSON.stringify({ rest: [rest.n, rest.d], cut: [cut.n, cut.d] }));
    if (lv === 'fire') t.ok(`night ${id}: FIRE is worn and its poses are baked`, rest.looks.wf === 1 && rest.looks.baked.ready === 16 && cut.looks.baked[cut.p] === 16, JSON.stringify(cut.looks.baked));
    t.eq(`night ${id}, ${lv}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 2 (acceptance 3): at VOID three quick cuts show three beams, each from his blade's guard along his blade as he cuts (either way he faces),
  // each reaching the screen's edge; a fourth takes the oldest out, and no beam's strength drops by more than a third in a frame
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await night(t, 110, { w, h }), seen = [];
    for (const [a, b] of [[[600, 120], [720, 280]], [[280, 110], [160, 280]], [[540, 300], [690, 150]]]) {
      await stroke(g, a, b, { hold: true });
      seen.push(await P(g, () => { const L = geo.looks(), B = L.beams[L.beams.length - 1], G = geo.ronSil(document.createElement('canvas').getContext('2d')); return { f: G.f, d: Math.hypot(B.gd[0] - G.gd[0], B.gd[1] - G.gd[1]), da: Math.abs(Math.atan2(Math.sin(B.al - G.al), Math.cos(B.al - G.al))), lit: L.lit }; }));
      const B = await scr(g, b); await g.frames(1); await g.up(B.x, B.y); await g.frames(6);
    }
    t.ok(`${w}x${h}: each beam leaves from his blade's guard along his blade while he cuts, facing right and left, and the blade is light`, seen.every((q) => q.d < 0.01 && q.da < 0.001 && q.lit > 0.3) && new Set(seen.map((q) => q.f)).size === 2, JSON.stringify(seen));
    const three = await g.ev(() => { const E = window.__engine, P = E.game.scenes.play, c = document.querySelector('canvas'), q = c.getContext('2d'), r = c.width / c.getBoundingClientRect().width, T = E.game.TUNING;
      const L = P.geo.looks(), a = P.geo.toScreen(0, 0), b = P.geo.toScreen(1, 0), s = (b.x - a.x), vw = { l: -a.x / s, t: -a.y / s, r: (E.w - a.x) / s, b: (E.h - a.y) / s };
      P.state.shake = 0; E._render(); const on = q.getImageData(0, 0, c.width, c.height).data; T.wild.on = 0; E._render(); const off = q.getImageData(0, 0, c.width, c.height).data; T.wild.on = 1; E._render();
      return L.beams.map((B) => { const d = [Math.cos(B.al), Math.sin(B.al)], ts = [d[0] > 0 ? (vw.r - B.gd[0]) / d[0] : d[0] < 0 ? (vw.l - B.gd[0]) / d[0] : 1e9, d[1] > 0 ? (vw.b - B.gd[1]) / d[1] : d[1] < 0 ? (vw.t - B.gd[1]) / d[1] : 1e9], k = Math.min(...ts) - 4;
        const p = [B.gd[0] + d[0] * k, B.gd[1] + d[1] * k], px = P.geo.toScreen(p[0], p[1]), o = (Math.round(px.y * r) * c.width + Math.round(px.x * r)) * 4, lum = (D) => D[o] + D[o + 1] + D[o + 2];
        return { a: +B.a.toFixed(2), edge: +k.toFixed(0), lit: lum(on) - lum(off) }; }); });
    t.ok(`${w}x${h}: three quick cuts show three beams, each reaching the screen's edge (lit there, within ${LEN} units)`, three.length === 3 && three.every((q) => q.a > 0.5 && q.edge < LEN && q.lit > 6), JSON.stringify(three));
    await stroke(g, [330, 300], [200, 140], { hold: true });
    const trace = []; for (let i = 0; i < 24; i++) { trace.push(await P(g, () => Object.fromEntries(geo.looks().beams.map((b) => [b.sid, b.a])))); await g.frames(1); }
    let worst = 0, gone = 0; for (let i = 1; i < trace.length; i++) for (const k of Object.keys(trace[i - 1])) { const was = trace[i - 1][k], now = trace[i][k] ?? 0; worst = Math.max(worst, was - now); if (!(k in trace[i])) gone = Math.max(gone, was); }
    t.ok(`${w}x${h}: a fourth cut takes the oldest out by a fade (largest drop in a frame ${worst.toFixed(2)}, gone from ${gone.toFixed(2)}), then three show`, worst <= 1 / 3 && Object.keys(trace[0]).length === 4 && Object.keys(trace[trace.length - 1]).length === 3, JSON.stringify([trace[0], trace[trace.length - 1]]));
    t.eq(`${w}x${h}: beams: no console errors`, g.errors(), []);
    await g.close();
  }

  // 3 (acceptance 5): no man is hidden: a man standing in a beam, in the mist, beside the flame, among the motes: his pixels are what they are
  // with the looks off (he is drawn over every look but the ronin's blade, which stays clear of him here)
  for (const [lv, bal, men, cut] of [['void', 110, [['slash', 210], ['throw', -230]], [[560, 140], [660, 200]]], ['blood', -50, [['slash', 120], ['throw', -125]], null], ['fire', -90, [['slash', 95], ['spear', -110]], null], ['light', 70, [['slash', 100], ['throw', -110]], null]]) {
    const g = await night(t, bal, { men });
    if (cut) await stroke(g, cut[0], cut[1]);
    await g.frames(cut ? 3 : 1);
    const ids = await P(g, () => S.fighters.map((e) => e.id)), r = await compare(g, { in: 10, men: ids });
    const beamOn = lv !== 'void' || r.looks.beams.length > 0;
    t.ok(`${lv}: the men beside him (${Object.values(r.men).map((q) => q.join(' px, ') + ' differ').join('; ')}) are drawn exactly as with the looks off`, beamOn && Object.values(r.men).every(([n, d]) => n > 400 && d === 0), JSON.stringify(r.men));
    await g.close();
  }

  // 4 (acceptance 7): where each is worn: night 1 never wears FIRE (nor bakes it), wild.on 0 wears none
  {
    const g = await night(t, -90, { id: 1, wait: 200 }), L = await P(g, () => geo.looks());
    t.ok('night 1 at -90: no FIRE, no BLOOD, nothing baked', L.wf === 0 && L.wb === 0 && L.rb === 0 && !Object.keys(L.baked).length, JSON.stringify(L));
    await g.close();
    for (const bal of [-90, 110]) {
      const o = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390 });
      await o.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.game.TUNING.wild.on = 0; E.game.scenes.play.geo.pickNight(4); E.setScene('play'); });
      await o.frames(2); await P(o, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = arg; return 1; }, bal); await o.frames(200); await stroke(o, [600, 140], [700, 300]); await o.frames(4);
      const z = await P(o, () => geo.looks());
      t.ok(`wild.on 0 at ${bal}: no look's strength, no beam, nothing baked`, ['wb', 'wf', 'wl', 'wv', 'rb', 'rl', 'mist', 'hand', 'motes', 'lit'].every((k) => z[k] === 0) && !z.beams.length && !Object.keys(z.baked).length && !z.cuts, JSON.stringify(z));
      await o.close();
    }
  }

  // 5 (v0.34.1): FIRE's flame is baked before FIRE arrives, spread thin: on night 4, a plain approach (the number to the red side, held a few
  // seconds, then on to FIRE) has the standing pose and the three cut poses ready before the fire look first passes 0; night 1 bakes nothing;
  // and no two frames running each bake one
  {
    const total = (b) => Object.values(b).reduce((a, n) => a + n, 0);
    for (const id of [4, 1]) {
      const g = await night(t, 0, { id, wait: 4 }); await P(g, () => { S.bal = arg; return 1; }, -50);
      let first = null, prev = 0, prevBake = false, run = 0, early = null;
      for (let i = 0; i < 520; i++) {
        if (i === 260) await P(g, () => { S.bal = arg; return 1; }, -90);
        await g.frames(1); const L = await P(g, () => geo.looks()), n = total(L.baked), bake = n > prev; prev = n;
        if (bake && prevBake) run++; prevBake = bake;
        if (first == null && L.wf > 0) { first = i; early = L.baked; }
      }
      const L = await P(g, () => geo.looks());
      if (id === 1) t.ok('night 1: the number on the red side bakes nothing', total(L.baked) === 0 && L.wf === 0, JSON.stringify(L.baked));
      else {
        t.ok(`night 4: FIRE arrives at frame ${first}, and by then ${JSON.stringify(early)} are baked: the standing pose and the three cut poses are ready`, first != null && early && early.ready === 16 && early.across === 16 && early.down === 16 && Object.values(early).filter((n) => n === 16).length >= 4, JSON.stringify(early));
        t.ok(`night 4: no two frames running each bake a frame (${run})`, run === 0);
      }
      await g.close();
    }
  }
}
