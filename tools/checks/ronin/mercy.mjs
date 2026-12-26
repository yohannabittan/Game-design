// v0.32 (prd-v0.32, "mercy within reach"): bullet time takes in a man who comes up while it is open (the count grows, his hand can be
// marked); a breath of bt.grace after it resolves (a blow wound up again, a kunai passes); only a blade ends it (a line over a plate goes on
// and marks nothing there; a line that marked a man's hand goes on past his own blade); the heavy's and the armoured samurai's hands are
// hand.big and beat the body in the same piece; nights 3 and 4 bring one more thrower a wave after the opening, walking in; nobody comes
// down inside his own range plus arrive.clear, and nobody winds up sooner than arrive.rest after he can first be touched.
// v0.32.1 (prd-v0.32.1), section 14: a man is in bullet time only with a hand, and can be marked disarmed there climbing, crouched, dropping,
// at night 5's doorway and at its eave; the heavy's and the armoured samurai's guard is hand (a fight and bullet time), their blade is steel;
// a stroke begun on the heavy's body still kills; no blow inside arrive.rest by stepIn; with the practice sword the duel's red bar is put out
// and the lessons go parry, white, fight.
const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const space = async (g) => { await g.page.keyboard.down(' '); await g.frames(1); await g.page.keyboard.up(' '); await g.frames(1); };
const drawing = () => { const p = window.__engine.game.scenes.play.state.pk; return !!p && p.ph === 'draw'; };
async function open(t, { w = 844, h = 390, n = 4, waves = false, sword = null } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h });
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  await g.ev(([n, waves, sword]) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); E.save.set('linesSeen', [1, 2, 3, 4]); E.save.set('crestSeen', true); E.save.set('untouchedSeen', true); E.save.set('bloodlessSeen', true);
    if (sword) { E.save.set('nights', { 3: { seals: { void: 'wind' } } }); E.save.set('wear', { sword }); } // the save that opens the practice sword (WIND on one night) and wears it, set directly
    P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } }, [n, waves, sword]);
  await g.frames(3);
  return g;
}
// a man of kit at dx, standing (held off his range unless tell is given: then held at that share of a 100 s wind-up)
const put = (g, kit, dx, o = {}) => P(g, () => {
  const b = geo.spawn({ kit: arg.kit, s: arg.dx < 0 ? -1 : 1 }); b.x = 437 + arg.dx; b.speed = 0; b.gt = 1e9; b.touchAt = -9;
  if (arg.o.tell != null) { b.state = 'tell'; b.wt = 100; b.st = 100 * arg.o.tell; } else if (arg.o.stand) { b.state = 'recover'; b.st = 0; b.rec = 1e9; }
  return b.id;
}, { kit, dx, o });
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { st: e.state, x: e.x, dead: !!e.dead, dis: !!e.disarmed, peak: !!e.peak, hid: geo.hid(e), hand: geo.handW(e), r: geo.handR(e.id), t: e.st } : null; }, id);
const toS = (g, p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
// a straight thumb line between two stage points, over n frames
async function line(g, a, b, n = 4) { const A = await toS(g, a), B = await toS(g, b); await g.stroke(A.x, A.y, [[0, 0, 0], [n, B.x - A.x, B.y - A.y]]); }
// a thumb path through several stage points, n frames a leg
async function poly(g, pts, n = 3) { const Q = []; for (const p of pts) Q.push(await toS(g, p)); await g.stroke(Q[0].x, Q[0].y, Q.map((q, i) => [i * n, q.x - Q[0].x, q.y - Q[0].y])); }

export default async function (t) {
  // 1. bullet time opened while a man is mid-climb: once his head clears the edge he is in it, the count grows, and his hand can be marked
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await open(t, { w, h });
    await P(g, () => { S.inv = 1e9; return 1; });
    const a = await put(g, 'slash', 200, { tell: 0.05 });
    const c = await P(g, () => { const b = geo.spawn({ kit: 'slash', s: -1, arr: 'climb', j: 0.2 }); return b.id; });
    await g.frames(12);
    const c0 = await man(g, c);
    await P(g, () => { S.focus = 1; return 1; }); await space(g);
    await g.until(drawing, 60);
    const t0 = await P(g, () => ({ total: S.pk.total, peak: S.fighters.find((f) => f.id === arg).peak }), c);
    t.ok(`1, ${w}x${h}: bullet time opens with the climber still under the edge, not in it ("of 1")`, c0.st === 'climb' && c0.hid && t0.total === 1 && !t0.peak, JSON.stringify({ c0, t0 }));
    await g.until(() => { const S = window.__engine.game.scenes.play.state, e = S.fighters.find((f) => f.kit === 'slash' && f.s < 0); return !window.__engine.game.scenes.play.geo.hid(e); }, 400);
    await g.frames(1);
    const t1 = await P(g, () => ({ ph: S.pk && S.pk.ph, total: S.pk && S.pk.total, peak: S.fighters.find((f) => f.id === arg).peak }), c);
    t.eq(`1, ${w}x${h}: when his head clears the edge he is in it and the count reads "of 2"`, t1, { ph: 'draw', total: 2, peak: true });
    await g.until(() => { const S = window.__engine.game.scenes.play.state, e = S.fighters.find((f) => f.kit === 'slash' && f.s < 0); return e.state !== 'climb'; }, 400);
    await g.frames(2);
    const hm = await man(g, c);
    await line(g, [hm.hand[0] - 30, hm.hand[1] + 8], [hm.hand[0] + 30, hm.hand[1] + 8], 4); await g.frames(2);
    const t2 = await P(g, () => ({ ph: S.pk && S.pk.ph, marks: S.pk ? S.pk.marks.map((m) => [m.e.id === arg, m.k]) : null }), c);
    t.eq(`1, ${w}x${h}: a touch on the late man's hand marks him disarmed, bullet time still drawing`, t2, { ph: 'draw', marks: [[true, 'dis']] });
    await P(g, () => { S.pk.limit = 0; return 1; });
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 400);
    const t3 = await man(g, c), a3 = await man(g, a);
    t.ok(`1, ${w}x${h}: at its end the late man goes home; the one left unmarked fights on`, t3.dis && !t3.dead && a3 && !a3.dis && !a3.dead, JSON.stringify({ t3, a3 }));
    await g.close();
  }
  // 2. the breath after bullet time: a blow due 0.2 s after it resolves is wound up again and takes nothing; a kunai due 0.2 s after passes;
  // a blow due 0.7 s after lands
  {
    const g = await open(t);
    await P(g, () => { S.inv = 1e9; return 1; });
    await put(g, 'throw', 300, { stand: true });
    await P(g, () => { S.focus = 1; return 1; }); await space(g);
    await g.until(drawing, 60);
    await P(g, () => { S.pk.limit = 0; return 1; });
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 400);
    const set = await P(g, () => {
      S.inv = 0; S.lives = 3; const A = T.attacks.slash, mk = (dx, due) => { const b = geo.spawn({ kit: 'slash', s: dx < 0 ? -1 : 1 }); b.x = 437 + dx; b.speed = 0; b.touchAt = -9; b.state = 'tell'; b.wt = A.wind; b.st = A.wind - (due - A.hit); return b; };
      const a = mk(60, 0.2), b = mk(-60, 0.7), th = S.fighters.find((f) => f.kit === 'throw'); th.thrown = 1;
      S.shots.push({ by: th, x: 437 + 15 + T.move.kunai * 0.2, y: 326 - 58, vx: -T.move.kunai, vy: 0, s: 1, age: 0, path: null });
      return { a: a.id, b: b.id, grace: T.bt.grace };
    });
    await g.frames(21); // 0.35 s
    const r1 = await P(g, () => ({ lives: S.lives, a: (({ state, st }) => ({ state, st: +st.toFixed(2) }))(S.fighters.find((f) => f.id === arg.a)), shot: S.shots.map((k) => ({ pass: !!k.pass, past: k.x < 437 - 15 })) }), set);
    t.eq('2: bt.grace is 0.5 s', set.grace, 0.5);
    t.ok('2: a blow due 0.2 s after bullet time resolves does not land; its man winds up again; hearts 3', r1.lives === 3 && r1.a.state === 'tell' && r1.a.st < 0.2, JSON.stringify(r1));
    t.eq('2: a kunai due 0.2 s after passes him and flies on', r1.shot, [{ pass: true, past: true }]);
    await g.frames(27); // 0.8 s
    const r2 = await P(g, () => ({ lives: S.lives }));
    t.eq('2: a blow due 0.7 s after lands (hearts 2)', r2.lives, 2);
    await g.close();
  }
  // 3. an armoured man in bullet time, held in his guard: a line over his chest plate and on to his hand keeps it open and marks only the
  // hand; a line into his blade ends it; a line that marks his hand and then crosses his blade does not; no plate is lit, his blade is
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const geom = async (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg), pl = geo.plateCaps(e), ch = pl.find((c) => c.id === 'chest'), bl = geo.weaponCaps(e); return { hand: geo.handW(e), chest: ch ? [(ch.s[0] + ch.s[2]) / 2, (ch.s[1] + ch.s[3]) / 2] : null, plates: pl.length, caps: bl.length, capIds: bl.filter((c) => c.id).length, blade: bl.length ? [(bl[3].s[0] + bl[3].s[2]) / 2, (bl[3].s[1] + bl[3].s[3]) / 2] : null }; }, id);
    const st = (g) => P(g, () => ({ ph: S.pk && S.pk.ph, clangs: S.pk ? S.pk.clangs.length : -1, marks: S.pk ? S.pk.marks.map((m) => m.k) : null }));
    const begin = async () => { const g = await open(t, { w, h }); await P(g, () => { S.inv = 1e9; return 1; }); const id = await put(g, 'armor', 170, { stand: true }); await put(g, 'throw', -300, { stand: true }); await P(g, () => { S.focus = 1; return 1; }); await space(g); await g.until(drawing, 60); await g.frames(1); return [g, id]; };
    let [g, id] = await begin();
    const G = await geom(g, id);
    const lit = await P(g, () => { const E = window.__engine, c = E.ctx.canvas, d = c.width / E.w, px = E.ctx.getImageData(0, 0, c.width, c.height).data, on = (p) => { const q = geo.toScreen(p[0], p[1]), sx = Math.round(q.x * d), sy = Math.round(q.y * d); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = ((sy + j) * c.width + sx + i) * 4; if (px[k] < 150 && px[k + 1] > 170 && px[k + 2] > 190) return true; } return false; }; return { chest: on(arg.chest), blade: on(arg.blade) }; }, G);
    t.ok(`3, ${w}x${h}: in bullet time the plates are not lit and not among what ends it; his blade is`, G.plates === 4 && G.capIds === 0 && G.caps > 0 && !lit.chest && lit.blade, JSON.stringify({ G, lit }));
    const L = Math.hypot(G.hand[0] - G.chest[0], G.hand[1] - G.chest[1]), u = [(G.hand[0] - G.chest[0]) / L, (G.hand[1] - G.chest[1]) / L];
    await line(g, [G.chest[0] - u[0] * 30, G.chest[1] - u[1] * 30], [G.hand[0] + u[0] * 6, G.hand[1] + u[1] * 6], 5); await g.frames(2);
    t.eq(`3, ${w}x${h}: a line across his chest plate and on to his hand: still drawing, his hand marked, nothing else`, await st(g), { ph: 'draw', clangs: 0, marks: ['dis'] });
    await g.close();
    [g, id] = await begin();
    await line(g, [G.blade[0], G.blade[1] - 40], [G.blade[0], G.blade[1] + 40], 4); await g.frames(1);
    const s2 = await st(g);
    t.ok(`3, ${w}x${h}: a line into his blade clangs and ends it`, s2.ph !== 'draw' && s2.clangs === 1, JSON.stringify(s2));
    await g.close();
    [g, id] = await begin();
    const H = G.hand;
    await poly(g, [[H[0], H[1] + 35], [H[0], H[1] - 18], [G.blade[0], H[1] - 18], [G.blade[0], G.blade[1] + 25]], 3); await g.frames(2);
    t.eq(`3, ${w}x${h}: a line that marks his hand and then crosses his blade does not end it`, await st(g), { ph: 'draw', clangs: 0, marks: ['dis'] });
    await g.close();
  }
  // 4. the two kinds' hands: hand.big (20; the swordsman 16), and LIGHT's circle four more on them
  {
    const g = await open(t);
    const ids = { armor: await put(g, 'armor', 150, { stand: true }), heavy: await put(g, 'heavy', -170, { stand: true }), slash: await put(g, 'slash', 260, { stand: true }) };
    const r = {}; for (const k in ids) r[k] = (await man(g, ids[k])).r;
    t.eq('4: the hand is 20 on the armoured samurai and the heavy, 16 on a swordsman', r, { armor: 20, heavy: 20, slash: 16 });
    await P(g, () => { S.pw.at.light = true; return 1; }); await g.frames(1);
    const l = {}; for (const k in ids) l[k] = (await man(g, ids[k])).r;
    t.eq('4: at LIGHT the circle is 28 on them, 24 on a swordsman', l, { armor: 28, heavy: 28, slash: 24 });
    await g.close();
  }
  // 4. a stroke aimed at the painted fist from each of the four sides (from the left, the right, above, below), eight units off its centre,
  // beginning 45 units out and running 30 past it, in his guard and early in his wind-up. A side is tried with the offset on whichever side
  // keeps the approach clear of his painting, plates and steel (a thumb that starts on his body or his blade is not aiming at his fist); a
  // side with no clear approach is listed as "blocked". Every side tried disarms and never kills or beheads; on the heavy and the armoured
  // samurai (Art Pack 53) at least three sides are open in his guard and two in his wind-up (the raised blade closes the top; ronin-v58's
  // swordsman has two in each). The swordsman is pinned as ronin-v58 gives it.
  const SLASH58 = { guard: [['left', 'disarmed'], ['right', 'blocked'], ['up', 'disarmed'], ['down', 'blocked']], tell: [['left', 'disarmed'], ['right', 'blocked'], ['up', 'disarmed'], ['down', 'blocked']] }; // measured on ronin-v58
  for (const kit of ['heavy', 'armor', 'slash']) for (const pose of ['guard', 'tell']) {
    const res = [];
    for (const dir of ['left', 'right', 'up', 'down']) {
      const g = await open(t);
      await P(g, () => { S.inv = 1e9; return 1; });
      const id = await put(g, kit, kit === 'heavy' ? 175 : 120, pose === 'tell' ? { tell: 0.05 } : { stand: true });
      const [ux, uy] = { left: [1, 0], right: [-1, 0], up: [0, 1], down: [0, -1] }[dir];
      const a = await P(g, () => { const e = S.fighters.find((f) => f.id === arg.id), h = geo.handW(e), m = geo.marks(e), st = geo.steelEdges(e), pl = geo.plateCaps(e), hr = geo.handR(e.id);
        const seg = (p, c) => { const dx = c[2] - c[0], dy = c[3] - c[1], l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - c[0]) * dx + (p[1] - c[1]) * dy) / l)); return Math.hypot(p[0] - c[0] - dx * u, p[1] - c[1] - dy * u); };
        for (const side of [1, -1]) { const c = [h[0] - arg.uy * 8 * side, h[1] + arg.ux * 8 * side]; let ok = true;
          for (let i = 0; i <= 90 && ok; i++) { const q = [c[0] - arg.ux * (45 - i * 0.5), c[1] - arg.uy * (45 - i * 0.5)]; if (Math.hypot(q[0] - h[0], q[1] - h[1]) <= hr) break; if (m.sd(q) < 0 || st.some((k) => seg(q, k.s) <= (k.r || 6)) || pl.some((k) => seg(q, k.s) <= k.r)) ok = false; }
          if (ok) return c; }
        return null; }, { id, ux, uy });
      if (!a) { res.push([dir, 'blocked']); await g.close(); continue; }
      await line(g, [a[0] - ux * 45, a[1] - uy * 45], [a[0] + ux * 30, a[1] + uy * 30], 4); await g.frames(3);
      const r = await P(g, () => ({ kills: S.kills, home: S.disarms, calls: geo.calls().map((c) => c.str), exp: S.rn.exp > 0 }));
      res.push([dir, r.home === 1 && r.kills === 0 ? 'disarmed' : r.kills ? r.calls.join('+') : r.exp ? 'bounced' : 'nothing']);
      await g.close();
    }
    const tag = `${kit} in his ${pose === 'tell' ? 'wind-up' : 'guard'}`;
    if (kit === 'slash') { t.ok(`4: the swordsman, ${tag.slice(6)}: the same strokes give ${JSON.stringify(res)}`, JSON.stringify(res) === JSON.stringify(SLASH58[pose]), JSON.stringify({ v58: SLASH58[pose] })); continue; }
    const tried = res.filter((q) => q[1] !== 'blocked');
    t.ok(`4: the ${tag}: a stroke at his fist from each open side, 8 off its centre, disarms (${res.map((q) => q.join(' ')).join(', ')})`, tried.length >= (pose === 'guard' ? 3 : 2) && tried.every((q) => q[1] === 'disarmed'), JSON.stringify(res));
  }
  // 4. one piece that runs along his forearm (his painted body) to his fist: on the two kinds the hand wins, on a swordsman the body, as before
  {
    const g = await open(t);
    const out = {};
    for (const [kit, dx] of [['heavy', 175], ['armor', 120], ['slash', -120]]) {
      const id = await put(g, kit, dx, { stand: true });
      out[kit] = await P(g, () => { const e = S.fighters.find((f) => f.id === arg), h = geo.handW(e), sd = geo.marks(e).sd, pls = geo.plateCaps(e), onPl = (q) => pls.some((c) => { const dx = c.s[2] - c.s[0], dy = c.s[3] - c.s[1], l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((q[0] - c.s[0]) * dx + (q[1] - c.s[1]) * dy) / l)); return Math.hypot(q[0] - c.s[0] - dx * u, q[1] - c.s[1] - dy * u) <= c.r + 3; }); let best = null;
        for (let k = 0; k < 24 && !best; k++) { const a = k / 24 * 2 * Math.PI, p = [h[0] + Math.cos(a) * 11, h[1] + Math.sin(a) * 11], q = [h[0] + Math.cos(a) * 26, h[1] + Math.sin(a) * 26]; if (sd(q) < 0 && !onPl(q)) best = [q, p]; }
        if (!best) return 'no arm';
        const t_ = geo.firstTouch(e, best[0][0], best[0][1], best[1][0], best[1][1], false);
        return t_.body && t_.hand && t_.body.u < t_.hand.u ? 'body first' : 'no';
      }, id);
      await P(g, () => { S.fighters = []; return 1; });
    }
    t.eq('4: a probe piece from inside his arm out to his fist meets the body first on each', out, { heavy: 'body first', armor: 'body first', slash: 'body first' });
    const res = {};
    for (const [kit, dx] of [['heavy', 175], ['armor', 120], ['slash', -120]]) {
      await P(g, () => { S.fighters = []; S.kills = 0; S.disarms = 0; S.rn.exp = 0; return 1; });
      const id = await put(g, kit, dx, { stand: true });
      const pq = await P(g, () => { const e = S.fighters.find((f) => f.id === arg), h = geo.handW(e), sd = geo.marks(e).sd, pls = geo.plateCaps(e), onPl = (q) => pls.some((c) => { const dx = c.s[2] - c.s[0], dy = c.s[3] - c.s[1], l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((q[0] - c.s[0]) * dx + (q[1] - c.s[1]) * dy) / l)); return Math.hypot(q[0] - c.s[0] - dx * u, q[1] - c.s[1] - dy * u) <= c.r + 3; }); for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * Math.PI, q = [h[0] + Math.cos(a) * 26, h[1] + Math.sin(a) * 26]; if (sd(q) < 0 && !onPl(q)) return [q, [h[0] - Math.cos(a) * 4, h[1] - Math.sin(a) * 4]]; } return null; }, id);
      await line(g, pq[0], pq[1], 1); await g.frames(3);
      res[kit] = await P(g, () => (S.disarms ? 'disarmed' : S.kills ? 'killed' : 'nothing'));
    }
    t.eq('4: so a stroke from his arm into his fist in one piece disarms the heavy and the armoured samurai and kills the swordsman', res, { heavy: 'disarmed', armor: 'disarmed', slash: 'killed' });
    await g.close();
  }
  // 5. nights 3 and 4: every wave after the opening is the old wave (ronin-v58, literal) plus one thrower who walks in; the opening is unchanged
  {
    const OLD = {
      3: ['throw+walk', 'slash-walk', 'throw-walk slash+walk', 'throw+walk throw-climb', 'slash+walk throw-drop throw-walk', 'throw+walk slash-drop throw+climb',
        'throw+climb slash-walk throw-climb throw-climb', 'throw+beam slash-walk slash+walk throw-walk', 'throw+walk slash+walk throw-walk throw+beam',
        'slash+climb slash-drop slash-drop throw+climb throw-climb', 'throw-drop throw+drop throw+drop throw+walk slash+drop', 'throw+beam slash-climb throw-beam throw-climb throw+drop'],
      4: ['throw+walk', 'throw-walk throw+climb', 'slash+walk', 'throw-walk throw+drop', 'spear+walk throw-beam slash-walk', 'armor-walk throw+drop throw+climb slash+walk',
        'spear+walk armor-walk throw-beam throw+drop throw-climb', 'heavy-walk slash+walk throw+drop spear-walk throw+climb', 'brute+walk armor-walk throw-beam throw+drop slash+climb throw-climb',
        'slash+beam throw+walk spear+beam throw-beam heavy+climb', 'throw+climb armor+beam spear+walk throw+walk heavy-walk brute+beam', 'brute+walk throw+walk heavy+beam throw-climb throw+drop slash-walk'] };
    const OPEN = { 3: 5, 4: 9 };
    for (const n of [3, 4]) {
      const g = await open(t, { n, waves: true });
      const now = await P(g, () => S.waves.slice(0, 12).map((w) => w.items.map((i) => `${i.kit}${i.s > 0 ? '+' : '-'}${i.arr}`)));
      const bad = [];
      now.forEach((w, i) => {
        if (i < OPEN[n]) { if (w.join(' ') !== OLD[n][i]) bad.push(`opening ${i}: ${w.join(' ')}`); return; }
        const extra = w[w.length - 1], rest = w.slice(0, -1).join(' ');
        if (rest !== OLD[n][i] || !/^throw[+-]walk$/.test(extra)) bad.push(`wave ${i}: ${w.join(' ')}`);
      });
      t.ok(`5: night ${n}: the opening as on ronin-v58; waves ${OPEN[n]} to 11 each as on ronin-v58 plus one thrower walking in`, !bad.length, bad.join(' | '));
      await g.close();
    }
    // played untouched: night 3's sixth wave (old: a thrower walking from the right, a swordsman, a thrower climbing) brings him walking in from beyond the left edge
    const g = await open(t, { n: 3, waves: true });
    await P(g, () => { S.inv = 1e9; window.__first = []; const raf = window.requestAnimationFrame, seen = new Set(), f = () => { const S = window.__engine.game.scenes.play.state; for (const e of S.fighters) if (!seen.has(e.id)) { seen.add(e.id); window.__first.push({ wi: S.wi, kit: e.kit, st: e.state, x: Math.round(e.x), view: geo.inView(e) }); } raf(f); }; raf(f); return 1; });
    await g.until(() => window.__engine.game.scenes.play.state.wi >= 7, 3000);
    const w6 = (await P(g, () => window.__first)).filter((q) => q.wi === 6);
    t.ok('5: night 3, played untouched: the sixth wave is four men, and the added thrower walks in from beyond the left edge', w6.length === 4 && w6.some((q) => q.kit === 'throw' && q.st === 'adv' && q.x < 437 && !q.view), JSON.stringify(w6));
    await g.close();
  }
  // 6. nights 2, 3 and 4 played untouched: no climber or dropper comes down within his own range plus arrive.clear of the ronin, and no man
  // begins a wind-up sooner than arrive.rest after he could first be touched
  for (const n of [2, 3, 4]) {
    const g = await open(t, { n, waves: true });
    await P(g, () => {
      S.inv = 1e9; S.lives = 99; const geo_ = geo, T_ = T; window.__seen = {}; window.__bad = []; window.__cnt = { down: 0, wind: 0 };
      const raf = window.requestAnimationFrame, f = () => {
        const S = window.__engine.game.scenes.play.state, now = S.now;
        for (const e of S.fighters) {
          const r = window.__seen[e.id] || (window.__seen[e.id] = { kit: e.kit, first: e.state, at: null, st: e.state, wind: false });
          if (r.at == null && !geo_.hid(e) && e.state !== 'walkh' && e.state !== 'run' && e.state !== 'cr' && e.state !== 'leap') {
            r.at = now; const d = Math.abs(e.x - 437), need = geo_.rangeOf(e) + T_.arrive.clear;
            if (r.first === 'climb' || r.first === 'walkh' || r.first === 'run') { window.__cnt.down++; if (d < need - 0.5) window.__bad.push(`${e.kit} ${r.first} down at ${d.toFixed(0)} < ${need.toFixed(0)}`); }
          }
          if (!r.wind && e.state === 'tell') { r.wind = true; window.__cnt.wind++; const t0 = r.touch ?? r.at; if (t0 == null || now - t0 < T_.arrive.rest - 1e-6) window.__bad.push(`${e.kit} ${r.first} wound up ${t0 == null ? 'untouchable' : (now - t0).toFixed(2) + ' s'} after he could be touched`); }
          if (r.touch == null && !geo_.hid(e)) r.touch = now;
        }
        raf(f);
      };
      raf(f); return 1;
    });
    await g.frames(60 * 40);
    const r = await P(g, () => ({ bad: window.__bad, cnt: window.__cnt }));
    t.ok(`6: night ${n}, 40 s untouched: ${r.cnt.down} climbers and droppers came down clear of their range plus 30, ${r.cnt.wind} wind-ups none sooner than 0.4 s`, !r.bad.length && r.cnt.down >= 3 && r.cnt.wind >= 5, r.bad.slice(0, 6).join(' | '));
    await g.close();
  }

  // 11. night 2 with the practice sword (w0) worn: strokes through ten men's bodies and heads kill nobody and move neither the number nor the
  // score, and are no whiff; a stroke on a hand disarms; in bullet time lines across three bodies mark none, a touch on a hand marks one. The
  // same strokes with his katana: ten killed, three marked
  for (const sword of ['w0', 'e1']) {
    const g = await open(t, { n: 2, sword });
    await P(g, () => { S.inv = 1e9; return 1; });
    t.eq(`11 (${sword}): worn`, await P(g, () => geo.worn()), sword);
    for (let i = 0; i < 10; i++) {
      const id = await put(g, 'throw', i % 2 ? -150 : 150, { stand: true });
      const m = await P(g, () => { const e = S.fighters.find((f) => f.id === arg), b = geo.bodySeg(e), k = geo.marks(e); return { mid: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], head: k.head }; }, id);
      const p = i % 3 === 2 ? m.head : m.mid;
      await line(g, [p[0] - 6, p[1] - 45], [p[0] + 6, p[1] + 45], 3); await g.frames(4);
      await P(g, () => { const e = S.fighters.find((f) => f.id === arg); if (e && !e.dead) { e.gone = true; } return 1; }, id);
      await g.frames(1);
    }
    const r = await P(g, () => ({ kills: S.kills, bal: geo.balance().bal, score: S.score, focus: +S.focus.toFixed(3), chain: S.chain }));
    if (sword === 'w0') t.eq('11 (w0): ten men struck through body or head: nobody killed, the number and the score unmoved, the shuriken unspent', r, { kills: 0, bal: 0, score: 0, focus: 0, chain: 0 });
    else t.ok('11 (katana): the same ten strokes kill ten', r.kills === 10 && r.bal < 0 && r.score > 0, JSON.stringify(r));
    const hid_ = await put(g, 'throw', 150, { stand: true });
    const hh = (await man(g, hid_)).hand; await line(g, [hh[0] - 30, hh[1] - 30], [hh[0] + 10, hh[1] + 10], 3); await g.frames(3);
    const r2 = await P(g, () => ({ home: S.disarms, bal: geo.balance().bal - arg }), r.bal);
    t.eq(`11 (${sword}): a stroke on a hand disarms (one sent home, +2)`, r2, { home: 1, bal: 2 });
    await P(g, () => { S.fighters = []; return 1; });
    const ids = [await put(g, 'throw', -200, { stand: true }), await put(g, 'throw', 120, { stand: true }), await put(g, 'throw', 260, { stand: true })];
    await P(g, () => { S.focus = 1; return 1; }); await space(g); await g.until(drawing, 60); await g.frames(1);
    for (const id of ids) { const m = await P(g, () => { const b = geo.bodySeg(S.fighters.find((f) => f.id === arg)); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + 10]; }, id); await line(g, [m[0] - 40, m[1]], [m[0] + 40, m[1]], 3); await g.frames(1); }
    const b1 = await P(g, () => ({ ph: S.pk && S.pk.ph, marks: S.pk ? S.pk.marks.length : -1 }));
    t.eq(`11 (${sword}): in bullet time lines across three bodies mark ${sword === 'w0' ? 'none' : 'three'}`, b1, { ph: 'draw', marks: sword === 'w0' ? 0 : 3 });
    if (sword === 'w0') { const h3 = (await man(g, ids[1])).hand; await line(g, [h3[0] - 30, h3[1] - 30], [h3[0] + 10, h3[1] + 10], 3); await g.frames(1);
      t.eq('11 (w0): a touch on a hand marks one, disarmed', await P(g, () => S.pk.marks.map((m) => m.k)), ['dis']); }
    await g.close();
  }
  // 12. a night won with nobody killed: with the practice sword worn no BLOODLESS; with his katana, BLOODLESS
  for (const sword of ['w0', 'e1']) {
    const g = await open(t, { n: 2, sword });
    const id = await put(g, 'throw', 150, { stand: true });
    await P(g, () => { S.clock = 0.4; S.inv = 1e9; return 1; });
    const hh = (await man(g, id)).hand; await line(g, [hh[0] - 30, hh[1] - 30], [hh[0] + 10, hh[1] + 10], 3);
    await g.until(() => { const m = window.__engine.game.scenes.play.geo.dawnMarks(); return m && m.t > 0.5; }, 1500);
    const mk = await P(g, () => ({ marks: geo.dawnMarks().marks, kills: S.kills, home: S.disarms }));
    t.eq(`12 (${sword}): won with one sent home and none killed: the marks`, mk, { marks: sword === 'w0' ? ['untouched'] : ['untouched', 'bloodless'], kills: 0, home: 1 });
    await g.close();
  }
  // 13. the duel with the practice sword worn: in an opening, a stroke on a plate and on his body change neither bar and crack nothing; his hand adds 2 white
  {
    const ALL = ['parry', 'white', 'plate', 'body', 'tap', 'sweep', 'thrust', 'feint', 'knife', 'knife2', 'cross', 'leap'];
    const raw = { __v: 13, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, wear: { sword: 'w0' }, nights: { 3: { best: 5, seals: { void: 'wind' } } }, last: 4, duels: {}, duelSeen: ALL } };
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw });
    const D = () => P(g, () => { const d = geo.duel(); if (d) delete d.log; return d; });
    const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
    const waitWin = () => g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.win && !d.open && d.ph === 'swing' && d.toBlow > 0.12; }, 900);
    const waitOpenEnd = () => g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return !d.open && d.ph !== 'open' && d.ph !== 'leap'; }, 900); // v0.35 (builder): the break and his cross (was 'knock')
    const parry = async () => { if (!await waitWin()) return false; await P(g, () => geo.duelSet({ guard: 1 })); const d = await D(), m = mix(d.grip, d.tip, 0.55), u = unit(d.grip, d.tip), n = [-u[1], u[0]]; await line(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45], 3); await g.frames(2); return (await D()).open > 0; }; // v0.35 (builder): his guard set to one mark directly, so the parry breaks him
    await P(g, () => { E.setScene('play', { duel: true }); return 1; }); await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(2);
    await P(g, () => geo.duelSet({ plan: ['chop', 'chop', 'chop', 'chop'], inv: 99 }));
    const bars = (d) => ({ white: d.white, red: d.red, plates: JSON.stringify(d.plates) });
    const o1 = await parry(); let d0 = await D();
    const c = d0.plateAt[1].s, pm = mix([c[0], c[1]], [c[2], c[3]], 0.5); await line(g, [pm[0] + d0.s * 75, pm[1] - 10], pm, 3); await g.frames(2);
    const d1 = await D();
    t.ok('13: in an opening a stroke on his chest plate: neither bar moves, nothing cracks', o1 && JSON.stringify(bars(d1)) === JSON.stringify(bars(d0)), JSON.stringify({ o1, before: bars(d0), after: bars(d1) }));
    await waitOpenEnd(); const o2 = await parry(); d0 = await D();
    const b = d0.body, bl = mix([b[0], b[1]], [b[2], b[3]], 0.25); await line(g, [bl[0] + d0.s * 80, bl[1] - 40], bl, 3); await g.frames(2);
    const d2 = await D();
    t.ok('13: in an opening a stroke on his body: neither bar moves', o2 && JSON.stringify(bars(d2)) === JSON.stringify(bars(d0)), JSON.stringify({ o2, before: bars(d0), after: bars(d2) }));
    await waitOpenEnd(); const o3 = await parry(); d0 = await D();
    await line(g, [d0.hand[0] - d0.s * 50, d0.hand[1] + 40], d0.hand, 3); await g.frames(2);
    const d3 = await D();
    t.ok('13: his hand adds 2 white', o3 && d3.white - d0.white === 2 && d3.red === d0.red, JSON.stringify({ o3, w: [d0.white, d3.white], r: [d0.red, d3.red] }));
    await g.close();
  }
  // 14a. bullet time and a man coming in: in it only with a hand, every frame; then a line on his hand marks him disarmed. The scenes are set up
  // directly (said here): the waves off, an anchor swordsman held in his wind-up at -230, the man spawned by geo.spawn, bullet time opened by a
  // filled shuriken and Space about 25 frames before the moment wanted (measured on a dry run of the same spawn).
  const probe = (g, id) => P(g, () => { const e = S.fighters.find((q) => q.id === arg), h = geo.handW(e); if (!h) return null; let best = null, bs = -9; const caps = geo.weaponCaps(e);
    const sd = (x, y, c) => { const s = c.s, dx = s[2] - s[0], dy = s[3] - s[1], L = dx * dx + dy * dy, u = L ? Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / L)) : 0; return Math.hypot(x - s[0] - u * dx, y - s[1] - u * dy); };
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, A = [h[0] + Math.cos(a) * 36, h[1] + Math.sin(a) * 36], B = [h[0] - Math.cos(a) * 10, h[1] - Math.sin(a) * 10], t = geo.firstTouch(e, A[0], A[1], B[0], B[1], true);
      if (!t.hand) continue; let o = t.body ? t.body.u : 2; for (let i = 0; i <= 60; i++) { const u = i / 60; if (caps.some((c) => sd(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, c) <= c.r)) { o = Math.min(o, u); break; } }
      if (o - t.hand.u > bs) { bs = o - t.hand.u; best = [A, B]; } }
    return best; }, id);
  for (const [n, spec, want, name] of [[4, { kit: 'heavy', s: 1, arr: 'climb', j: 0.3 }, 'touch', 'night 4, a heavy climbing'], [4, { kit: 'throw', s: 1, arr: 'drop', j: 0.3 }, 'cr', 'night 4, a thrower crouched on the bough'],
    [4, { kit: 'throw', s: -1, arr: 'drop', j: 0.6 }, 'leap', 'night 4, a thrower dropping'], [5, { kit: 'slash', s: 1, arr: 'walk', j: 0.3 }, 'touch', 'night 5, a swordsman stepping out of the doorway'],
    [5, { kit: 'throw', s: 1, arr: 'drop', j: 0.3 }, 'touch', 'night 5, a thrower crouched at the eave']]) {
    const g = await open(t, { w: 874, h: 402, n });
    await P(g, () => { S.inv = 1e9; return 1; }); await put(g, 'slash', -230, { tell: 0.05 });
    const at = (id) => P(g, () => { const e = S.fighters.find((q) => q.id === arg.id); return !!e && (arg.want === 'touch' ? !geo.hid(e) : e.state === arg.want); }, { id, want });
    const d = await P(g, () => geo.spawn(arg).id, spec); let f = 0; while (f < 1500 && !(await at(d))) { await g.frames(1); f++; }
    await P(g, () => { S.fighters = S.fighters.filter((q) => q.id !== arg); return 1; }, d);
    const c = await P(g, () => geo.spawn(arg).id, spec); await g.frames(Math.max(0, f - 25));
    await P(g, () => { S.focus = 1; return 1; }); await space(g);
    let bad = 0, joined = -1;
    for (let i = 0; i < 700; i++) { const m = await man(g, c); if (!m) break; if (m.peak && !m.hand) bad++; if (m.peak && joined < 0) joined = i; if (joined >= 0 && (await at(c)) && (await g.ev(drawing))) break; await g.frames(1); }
    const m0 = await man(g, c), pk0 = await P(g, () => S.pk && S.pk.ph);
    t.ok(`14a ${name}: in bullet time only with a hand (frames in it without one: ${bad}), and in it at the moment wanted (${m0 && m0.st}, ${pk0})`, bad === 0 && m0 && m0.peak && !!m0.hand && pk0 === 'draw', JSON.stringify({ f, joined, m0, pk0 }));
    const L = await probe(g, c); if (L) await line(g, L[0], L[1], 4); await g.frames(2);
    const mk = await P(g, () => S.pk ? S.pk.marks.filter((q) => q.e.id === arg).map((q) => q.k) : null, c);
    t.ok(`14a ${name}: a line on his hand marks him disarmed`, !!mk && mk.includes('dis'), JSON.stringify({ L, mk }));
    await g.close();
  }
  // 14b. the heavy and the armoured samurai held early in his wind-up (before his swing): a stroke through the sword's guard disarms; one across the blade's middle bounces; in
  // bullet time the guard is not lit and a line through it marks him disarmed and goes on; a line into the blade ends it
  for (const kit of ['heavy', 'armor']) {
    const g = await open(t, { w: 874, h: 402 });
    await P(g, () => { S.inv = 1e9; return 1; });
    const gx = async (id) => P(g, () => { const e = S.fighters.find((q) => q.id === arg), W = geo.fWeapon(e); return { g: W.g, st: W.steel, hand: geo.handW(e) }; }, id);
    const across = (p, q, at, half) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], m = [p[0] + u[0] * at, p[1] + u[1] * at]; return [[m[0] - u[1] * half, m[1] + u[0] * half], [m[0] + u[1] * half, m[1] - u[0] * half]]; };
    let id = await put(g, kit, 150, { tell: 0.05 }); let W = await gx(id);
    const gd = mix(W.st[0], W.st[1], 0.5), tip = W.st[W.st.length - 1], gL = across(gd, tip, 0, 22);
    await line(g, gL[0], gL[1], 3); await g.frames(4);
    let m = await man(g, id);
    t.ok(`14b ${kit}: a stroke across the sword's round guard disarms him`, m && m.dis && !m.dead, JSON.stringify(m));
    await P(g, () => { S.fighters = []; S.rn.exp = 0; return 1; });
    id = await put(g, kit, 150, { tell: 0.05 }); W = await gx(id);
    const bL = across(W.st[0], tip, Math.hypot(tip[0] - W.st[0][0], tip[1] - W.st[0][1]) * 0.55, 22);
    await line(g, bL[0], bL[1], 3); await g.frames(4);
    m = await man(g, id); const ex = await P(g, () => S.rn.exp > 0 || S.exposures > 0);
    t.ok(`14b ${kit}: a stroke across his blade's middle bounces (he stands, armed; the ronin exposed)`, m && !m.dis && !m.dead && ex, JSON.stringify({ m, ex }));
    await P(g, () => { S.fighters = []; S.rn.exp = 0; return 1; }); await g.frames(70);
    id = await put(g, kit, 150, { tell: 0.05 }); await P(g, () => { S.focus = 1; return 1; }); await space(g); await g.until(drawing, 120); W = await gx(id);
    const lit = await P(g, () => { const e = S.fighters.find((q) => q.id === arg), W = geo.fWeapon(e), G = W.steel[0]; return geo.weaponCaps(e).some((c) => Math.hypot((c.s[0] + c.s[2]) / 2 - G[0], (c.s[1] + c.s[3]) / 2 - G[1]) < 3); }, id);
    t.ok(`14b ${kit}: in bullet time the guard is not lit`, !lit);
    const gL2 = across(mix(W.st[0], W.st[1], 0.5), tip, 0, 22); await line(g, gL2[0], gL2[1], 3); await g.frames(2);
    let b = await P(g, () => S.pk && { ph: S.pk.ph, mk: S.pk.marks.map((q) => q.k) });
    t.ok(`14b ${kit}: in bullet time a line through his guard marks him disarmed and it stays open`, b && b.ph === 'draw' && b.mk.includes('dis'), JSON.stringify(b));
    W = await gx(id); const t3 = W.st[W.st.length - 1], bL3 = across(W.st[0], t3, Math.hypot(t3[0] - W.st[0][0], t3[1] - W.st[0][1]) * 0.55, 22);
    await line(g, bL3[0], bL3[1], 3); await g.frames(2);
    b = await P(g, () => S.pk && { ph: S.pk.ph });
    t.ok(`14b ${kit}: in bullet time a new line into his blade (not its guard) ends it`, !b || b.ph !== 'draw', JSON.stringify(b));
    await g.close();
  }
  // 14c. a stroke begun on the heavy's body (his chest point) and ending on his fist still kills
  {
    const g = await open(t, { w: 874, h: 402 });
    await P(g, () => { S.inv = 1e9; return 1; });
    const id = await put(g, 'heavy', 150, { stand: true });
    const q = await P(g, () => { const e = S.fighters.find((x) => x.id === arg), m = geo.marks(e); return { c: m.chest, h: m.hand }; }, id);
    const L = Math.hypot(q.h[0] - q.c[0], q.h[1] - q.c[1]); await line(g, q.c, [q.h[0] + (q.h[0] - q.c[0]) / L * 8, q.h[1] + (q.h[1] - q.c[1]) / L * 8], 4); await g.frames(4);
    const m = await man(g, id);
    t.ok('14c: a stroke begun on the heavy\'s body and ending on his fist kills him', m === null || m.dead, JSON.stringify(m));
    await g.close();
  }
  // 14d. nobody strikes inside arrive.rest: a swordsman spawned in reach (60 units out, hops off), touchable at once; at 0.2 s a stroke bounces
  // off his blade (the ronin exposed: stepIn). Before v0.32.1 he struck at once; now nothing before 0.4 s (24 frames), then a full wind-up
  {
    const g = await open(t, { w: 874, h: 402 });
    await P(g, () => { S.inv = 1e9; return 1; });
    const id = await P(g, () => { const b = geo.spawn({ kit: 'slash', s: 1 }); b.x = 437 + 60; b.gt = 1e9; return b.id; });
    await g.frames(12);
    const W = await P(g, () => { const e = S.fighters.find((q) => q.id === arg); return geo.fWeapon(e).steel; }, id), tip = W[W.length - 1], m = mix(W[0], tip, 0.55);
    await line(g, [m[0] - 4, m[1] - 24], [m[0] + 4, m[1] + 24], 2);
    const ex = await P(g, () => S.exposures || 0);
    let struck = -1; for (let i = 14; i < 60; i++) { const q = await man(g, id); if (q && q.st === 'strike') { struck = i; break; } await g.frames(1); }
    t.ok(`14d: a man in reach of an exposed ronin 0.2 s after he could be touched does not strike before 0.4 s (struck ${struck} frames after he came; exposed ${ex})`, ex > 0 && (struck < 0 || struck >= 24), JSON.stringify({ ex, struck }));
    await g.close();
  }

  // 14e. a first duel with the practice sword worn, at the three sizes: the lessons go parry, white, fight (the opening asks HAND OR POLE, never
  // ARMOUR), and the red bar is put out and struck through (a still of the bars at each size, frames-v32/duel-w0-bars-<w>.png). The save is set
  // directly (w0 open by WIND on night 3 and worn, no duel seen), the duel entered with setScene('play', { duel: true }) as its stop does.
  for (const [w, h] of [[874, 402], [844, 390], [667, 375]]) {
    const raw = { __v: 13, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, wear: { sword: 'w0' }, nights: { 3: { best: 5, seals: { void: 'wind' } } }, last: 4, duels: {}, duelSeen: [] } };
    const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw });
    const D = () => P(g, () => { const d = geo.duel(); if (d) delete d.log; return d; });
    const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
    const waitWin = () => g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.win && !d.open && d.ph === 'swing' && d.toBlow > 0.12; }, 1500);
    const parry = async () => { if (!await waitWin()) return false; const d = await D(), m = mix(d.grip, d.tip, 0.55), u = unit(d.grip, d.tip), n = [-u[1], u[0]]; await line(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45], 3); await g.frames(2); return (await D()).open > 0; };
    await P(g, () => { E.setScene('play', { duel: true }); return 1; }); await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(2);
    await P(g, () => geo.duelSet({ inv: 99 }));
    await g.frames(30);
    await g.page.screenshot({ path: new URL(`../../../docs/games/ronin/frames-v32/duel-w0-bars-${w}.png`, import.meta.url).pathname });
    await parry(); const o1 = await parry(); const d1 = await D(); // v0.35 (builder): the lessons' guard has two marks: the second parry breaks him
    const asks = new Set(); for (let i = 0; i < 60; i++) { const L = (await D()).line; if (L) asks.add(L[0]); await g.frames(1); } const ask = [...asks];
    const dd = await D(); await line(g, [dd.hand[0] - dd.s * 50, dd.hand[1] + 40], dd.hand, 3); await g.frames(4);
    const d2 = await D();
    t.ok(`14e ${w}x${h}: with the practice sword a first duel's lessons go parry, white, fight (the opening said ${JSON.stringify(ask)})`, o1 && d1.seen.parry && ask.includes('HAND OR POLE') && !ask.includes('ARMOUR') && !ask.includes('THE BODY') && d2.seen.white && !d2.seen.plate && !d2.seen.body && d2.fightUp, JSON.stringify({ o1, ask, seen: d2.seen, fightUp: d2.fightUp }));
    const saved = await g.ev(() => window.__engine.save.get('duelSeen', []));
    t.ok(`14e ${w}x${h}: plate and body are not saved as learnt`, !saved.includes('plate') && !saved.includes('body'), JSON.stringify(saved));
    await g.close();
  }

}
