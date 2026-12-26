// v0.38 (prd-v0.38.md): the second button beside the shuriken, stasis for mercy and corrosion for blood, and BLOOD's eaten heart.
// Acceptance 1 to 7, 9 (the key), 10 and 10a with real taps, strokes and keys through the input path. Set up directly (and said here): the
// save, the night picked, the waves off where men are placed, men placed and held (a wind-up, a swing, a speed of 0), the night's number one
// act short of a level (the crossing is a real act), the number moved back (to show the path is kept), a filling set full where the fill
// itself is not what is checked, a kunai put in the air, the shuriken filled, his hearts, his invulnerability, the eaten heart's painting
// marked missing. Stage units unless said.
import { put, shape, mid, cut, into, tapStage, tapShu, S } from './_kit.mjs';

const SIZES = [[874, 402], [844, 390], [667, 375]];
const SAVE = { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5, 6], crestSeen: true, dawn4Seen: true, roadSeen: [2, 3, 4, 5, 6] };
async function night(t, n, { w = 844, h = 390, waves = false, inv = 99 } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, save: SAVE });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  await g.ev(([n, waves, inv]) => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } S.kneel = null; S.inv = inv; }, [n, waves, inv]);
  await g.frames(2);
  return g;
}
const p2 = (g) => g.ev(() => window.__engine.game.scenes.play.geo.p2());
const tapP2 = async (g, dx = 0, dy = 0) => { const r = await g.ev(() => window.__engine.game.scenes.play.geo.p2Rect()); await g.tap(r.x + r.w / 2 + dx, r.y + r.h / 2 + dy); };
const marks = (g, id) => g.ev((id) => { const P = window.__engine.game.scenes.play, e = P.state.fighters.find((f) => f.id === id), m = P.geo.marks(e); return { head: m.head, chest: m.chest, hand: m.hand }; }, id);
const flick = (g, p, dir, len = 70) => into(g, [p[0] - dir[0] * len, p[1] - dir[1] * len], p, len, 3);
const man = (g, id) => g.ev((id) => { const P = window.__engine.game.scenes.play, e = P.state.fighters.find((f) => f.id === id); return e ? { x: e.x, y: e.y, state: e.state, st: e.st, dead: !!e.dead, disarmed: !!e.disarmed, ...P.geo.p2Man(e) } : { gone: true }; }, id);
const disarmOne = async (g, dx) => { const id = await put(g, { kit: 'slash', dx }), h = await g.ev((id) => { const P = window.__engine.game.scenes.play; return P.geo.handW(P.state.fighters.find((e) => e.id === id)); }, id); await cut(g, h, Math.PI / 2 + (dx < 0 ? 0.5 : -0.5), 70); await g.frames(4); return man(g, id); }; // a real stroke through a swordsman's weapon hand
const cutNinja = async (g, dx = 150) => { const id = await put(g, { kit: 'throw', dx, tell: 0.05 }), m = await marks(g, id); await flick(g, m.chest, [1, 0.15]); await g.frames(3); return man(g, id); };
const behead = async (g, dx = -160) => { await g.frames(60); const id = await put(g, { kit: 'throw', dx, tell: 0.05 }), m = await marks(g, id); await flick(g, m.head, [-1, 0.1]); await g.frames(3); return g.ev(() => window.__engine.game.scenes.play.geo.calls().map((c) => c.kind).at(-1)); };
const bal = (g, b) => g.ev((b) => { window.__engine.game.scenes.play.state.bal = b; }, b);
const near = (a, b, e = 1e-6) => a != null && Math.abs(a - b) < e;

export default async function (t) {
  // 1. the path: none at EARTH; WIND gives the merciful icon, SWORD the bloodlusty one; each kept with its filling whatever the number does
  {
    const g = await night(t, 4);
    let q = await p2(g); const r = await g.ev(() => window.__engine.game.scenes.play.geo.p2Rect());
    t.ok('EARTH: no second button', !q.shown && q.mercy === null && q.blood === null, JSON.stringify(q));
    await bal(g, 28); const d1 = await disarmOne(g, 150);
    q = await p2(g);
    t.ok('a real disarm reaches WIND: the merciful icon shows, the disarm that reached it already in it (1/6)', d1.disarmed && q.shown && q.show === 'mercy' && near(q.mercy, 1 / 6) && q.blood === null, JSON.stringify({ d1, q }));
    await disarmOne(g, -150); await disarmOne(g, 160);
    q = await p2(g); t.ok('three disarms: half full', near(q.mercy, 0.5), JSON.stringify(q));
    for (const b of [0, -10]) { await bal(g, b); await g.frames(3); q = await p2(g); t.ok(`the number taken to ${b}: the merciful icon still shows, still half full`, q.shown && q.show === 'mercy' && near(q.mercy, 0.5), JSON.stringify(q)); }
    await bal(g, -19); await cutNinja(g); q = await p2(g);
    t.ok('then SWORD reached by a real cut: the bloodlusty icon shows, empty (a plain cut fills nothing)', q.show === 'blood' && q.blood === 0 && near(q.mercy, 0.5), JSON.stringify(q));
    await bal(g, 5); await g.frames(2); q = await p2(g);
    t.ok('back across zero: the merciful one shows, still half full; the blood path is kept, empty', q.show === 'mercy' && near(q.mercy, 0.5) && q.blood === 0, JSON.stringify(q));
    await bal(g, 0); await g.frames(2); q = await p2(g);
    t.eq('at 0 with both: the last one shown stays', q.show, 'mercy');
    t.ok('its square is where the geometry says: beside the shuriken, 72 screen px', r.w === 72 && r.h >= 72, JSON.stringify(r));
    t.eq('no console errors (the path)', g.errors(), []); await g.close();
  }
  {
    const g = await night(t, 1);
    await bal(g, -60); await cutNinja(g); await cutNinja(g, -150); await g.frames(3);
    const q = await p2(g);
    t.ok('night 1: marks never show the bloodlusty icon', !q.shown && q.blood === null, JSON.stringify(q));
    t.eq('no console errors (night 1)', g.errors(), []); await g.close();
  }

  // 2. it fills only from its own side's acts
  {
    const g = await night(t, 4);
    await bal(g, 40); await disarmOne(g, 150); // past WIND: the path is taken by this disarm (1/6)
    const f0 = (await p2(g)).mercy;
    await cutNinja(g, -150); const f1 = (await p2(g)).mercy;
    const sw = await put(g, { kit: 'slash', dx: 100, tell: 0.97 }); // in his swing: a stroke on his blade parries
    await S(g, (S) => { const e = S.fighters.at(-1); e.wt = 0.65; e.st = 0.6; return 1; });
    const s = await shape(g, sw, 'sword'); await flick(g, mid(s, 0.6), [0.2, 1], 40); await g.frames(3);
    const pr = await S(g, (S) => S.parries);
    await S(g, (S) => { S.shots.push({ x: 300, y: 250, vx: 300, vy: 0, s: -1, age: 0 }); return 1; }); await g.frames(1);
    const k = await S(g, (S) => [S.shots[0].x, S.shots[0].y]); await flick(g, [k[0] + 6, k[1]], [0, 1], 40); await g.frames(3);
    const f2 = (await p2(g)).mercy, kc = await S(g, (S) => S.kunaiCut);
    t.ok('mercy: a cut, a parry and a kunai cut from the air fill nothing', near(f0, 1 / 6) && near(f1, f0) && near(f2, f0) && pr >= 1 && kc >= 1, JSON.stringify({ f0, f1, f2, pr, kc }));
    for (let i = 0; i < 4; i++) await disarmOne(g, i % 2 ? -150 - 10 * i : 150 + 10 * i);
    let q = await p2(g); t.ok('five disarms: not yet full', near(q.mercy, 5 / 6) && !q.full, JSON.stringify(q));
    await disarmOne(g, 200); q = await p2(g); t.ok('six disarms fill the merciful one', q.mercy === 1 && q.full, JSON.stringify(q));
    t.eq('no console errors (mercy fills)', g.errors(), []); await g.close();
  }
  {
    const g = await night(t, 4);
    await bal(g, -18); const k0 = await behead(g); // reaches SWORD (-20): the path, and this beheading in it (1/5)
    let q = await p2(g); const f0 = q.blood;
    await cutNinja(g, 150); await disarmOne(g, -150); q = await p2(g);
    t.ok('blood: the beheading that reached SWORD counts (1/5); a plain cut and a disarm fill nothing', k0 === 'behead' && near(f0, 0.2) && near(q.blood, 0.2), JSON.stringify({ k0, f0, q }));
    for (let i = 0; i < 3; i++) await behead(g, -160 + i * 5);
    q = await p2(g); t.ok('four beheadings: not yet full', near(q.blood, 0.8, 1e-9) && !q.full, JSON.stringify(q));
    await behead(g, -150); q = await p2(g); t.ok('five beheadings fill the bloodlusty one', q.blood === 1 && q.full, JSON.stringify(q));
    t.eq('no console errors (blood fills)', g.errors(), []); await g.close();
  }
  {
    const g = await night(t, 4);
    await bal(g, -19); const id = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }), m = await marks(g, id);
    await flick(g, m.chest, [1, 0.15]); await g.frames(4); const a = (await p2(g)).blood; // a CUT reaches SWORD: the path, nothing in it
    await flick(g, [m.chest[0], m.chest[1] + 10], [0, 1]); await g.frames(4);
    await flick(g, [m.chest[0], m.chest[1] + 20], [1, -0.4]); await g.frames(3);
    const b = (await p2(g)).blood, c = await g.ev(() => window.__engine.game.scenes.play.geo.calls().map((c) => c.kind));
    t.ok('a butchery fills a third (three fill it)', a === 0 && near(b, 1 / 3) && c.includes('butcher'), JSON.stringify({ a, b, c }));
    t.eq('no console errors (butchery)', g.errors(), []); await g.close();
  }

  // 3. not full, a tap on it does nothing; full, a tap in the field does nothing, a tap on it uses it and empties it; E does what the tap does
  {
    const g = await night(t, 4);
    await bal(g, 28); await disarmOne(g, 150);
    await tapP2(g); await g.frames(3); let q = await p2(g);
    t.ok('not full: a tap on it does nothing', near(q.mercy, 1 / 6) && q.stz === 0 && q.n.stz === 0, JSON.stringify(q));
    await S(g, (S) => { S.p2.mercy.f = 1; return 1; }); await g.frames(2); // full, directly
    await put(g, { kit: 'slash', dx: 200 });
    await tapStage(g, [437, 150]); await tapStage(g, [300, 250]); await tapShu(g); await g.frames(3); q = await p2(g);
    t.ok('full: taps in the field and on the shuriken do nothing to it', q.mercy === 1 && q.stz === 0 && q.n.stz === 0, JSON.stringify(q));
    await tapP2(g, 30, 30); await g.frames(2); q = await p2(g);
    t.ok('a tap on it (near its corner) uses it and empties it', q.mercy === 0 && q.stz > 3.9 && q.n.stz === 1, JSON.stringify(q));
    await S(g, (S) => { S.p2.mercy.f = 1; return 1; }); await g.frames(2);
    await g.page.keyboard.down('e'); await g.frames(1); await g.page.keyboard.up('e'); await g.frames(2); q = await p2(g);
    t.ok('E does what a tap on it does', q.mercy === 0 && q.n.stz === 2, JSON.stringify(q));
    t.eq('no console errors (taps)', g.errors(), []); await g.close();
  }

  // 4 and 5. stasis, quiet: a blow in mid-swing does not land, a kunai hangs, the stopped can be disarmed and cut, nobody's blow lands in the
  // breath after; bullet time in it, and its clock waiting for it
  {
    const g = await night(t, 4, { inv: 0 });
    await bal(g, 28); await disarmOne(g, 150);
    const sw = await put(g, { kit: 'slash', dx: 70 }); // in his swing at the moment it is used, his blow just before it lands
    await S(g, (S) => { const e = S.fighters.at(-1); e.state = 'strike'; e.st = 0.05; e.done = false; S.p2.mercy.f = 1; S.shots.push({ x: 230, y: 262, vx: 330, vy: 0, s: -1, age: 0 }); return 1; });
    const a = await put(g, { kit: 'throw', dx: -200, tell: 0.05 }), b = await put(g, { kit: 'slash', dx: -120, move: true });
    await tapP2(g); await g.frames(1);
    const m0 = { sw: await man(g, sw), a: await man(g, a), b: await man(g, b), k: await S(g, (S) => [S.shots[0].x, S.shots[0].y]) };
    let moved = 0, kmoved = 0; const lives0 = await S(g, (S) => S.lives);
    for (let i = 0; i < 60; i++) { await g.frames(2); const s = await man(g, sw), bb = await man(g, b), k = await S(g, (S) => S.shots[0] && [S.shots[0].x, S.shots[0].y]); moved = Math.max(moved, Math.abs(s.x - m0.sw.x), Math.abs(bb.x - m0.b.x)); if (k) kmoved = Math.max(kmoved, Math.hypot(k[0] - m0.k[0], k[1] - m0.k[1])); }
    const s2 = await man(g, sw);
    t.ok('stasis, 2 s: the stopped men stay within 1 unit, a blow in mid-swing does not land, a kunai in the air does not move', moved <= 1 && kmoved <= 1 && (await S(g, (S) => S.lives)) === lives0 && s2.state === 'strike' && s2.held, JSON.stringify({ moved, kmoved, s2 }));
    const ma = await marks(g, a); await flick(g, ma.hand, [0, 1], 40); await g.frames(3);
    const mb = await marks(g, b); await flick(g, mb.chest, [1, 0.2]); await g.frames(3);
    const ra = await man(g, a), rb = await man(g, b);
    t.ok('a stopped man can be disarmed (and runs home), another cut', ra.disarmed && !ra.held && (rb.dead || rb.gone), JSON.stringify({ ra, rb }));
    await S(g, (S) => { S.focus = 1; return 1; });
    await tapShu(g); const z0 = (await p2(g)).stz; await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const tot = await S(g, (S) => S.pk.total);
    await g.frames(30); await tapShu(g); await g.until(() => !window.__engine.game.scenes.play.state.pk, 600);
    const z1 = (await p2(g)).stz;
    t.ok('bullet time in it takes the stopped man in; the stasis\'s time left is the same when it ends as when it began', tot >= 1 && Math.abs(z0 - z1) < 0.02, JSON.stringify({ tot, z0, z1 }));
    await g.until(() => window.__engine.game.scenes.play.geo.p2().stz <= 0, 400);
    const l1 = await S(g, (S) => S.lives); let hit = false;
    for (let i = 0; i < 30; i++) { await g.frames(1); if ((await S(g, (S) => S.lives)) < l1) hit = true; }
    const s3 = await man(g, sw);
    t.ok('when it ends nobody\'s blow lands within 0.5 s; the swing begins again from its wind-up', !hit && !s3.held && ['tell', 'strike'].includes(s3.state), JSON.stringify({ hit, s3, l1 }));
    t.eq('no console errors (stasis)', g.errors(), []); await g.close();
  }
  // 4. stasis in a real night: the next wave comes at once and its men move while the stopped stand
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await night(t, 3, { w, h, waves: true, inv: 1e9 });
    await g.frames(60 * 9);
    await S(g, (S) => { S.p2.mercy = { f: 1 }; S.p2.show = 'mercy'; return 1; }); await g.frames(1); // the path and its filling, directly
    const before = await S(g, (S) => ({ wi: S.wi, ids: S.fighters.filter((e) => !e.dead && !e.disarmed).map((e) => e.id) }));
    await tapP2(g); await g.frames(1);
    const st = await S(g, (S) => S.fighters.filter((e) => e.stz).map((e) => [e.id, e.x, e.y]));
    let firstIn = -1, worst = 0, newMoved = 0; const seen = {};
    for (let f = 0; f < 230; f++) {
      await g.frames(1);
      const now = await S(g, (S, T, P) => S.fighters.map((e) => [e.id, e.x, e.y, !!e.stz, !e.dead && !P.geo.hid(e) && e.x > 0 && e.x < 874]));
      for (const [id, x, y, stz, inV] of now) {
        const s0 = st.find((q) => q[0] === id);
        if (s0 && stz) worst = Math.max(worst, Math.abs(x - s0[1]), Math.abs(y - s0[2]));
        if (!before.ids.includes(id) && !s0) { if (seen[id] && Math.hypot(x - seen[id][0], y - seen[id][1]) > 2) newMoved++; seen[id] = seen[id] || [x, y]; if (inV && firstIn < 0) firstIn = f; }
      }
    }
    const wi = await S(g, (S) => S.wi);
    t.ok(`${w}x${h}: night 3, stasis: ${st.length} men stopped stay within 1 unit for 3.8 s`, st.length >= 1 && worst <= 1, JSON.stringify({ n: st.length, worst }));
    t.ok(`${w}x${h}: the next wave is called at once; its first man is touchable on screen within 1.5 s, and the arrivals move`, wi > before.wi && firstIn >= 0 && firstIn <= 90 && newMoved > 0, JSON.stringify({ wi, was: before.wi, firstIn, newMoved }));
    t.eq(`${w}x${h}: no console errors (a night's stasis)`, g.errors(), []); await g.close();
  }

  // 6. corrosion: armour melts, blades do not
  {
    const g = await night(t, 4);
    await bal(g, -30); await S(g, (S) => { S.p2.blood = { f: 1 }; S.p2.show = 'blood'; return 1; }); // the path and its filling, directly
    const ar = await put(g, { kit: 'armor', dx: -150 }), hv = await put(g, { kit: 'heavy', dx: 170 });
    await g.frames(3); const p0 = [await man(g, ar), await man(g, hv)];
    await tapP2(g); await g.frames(3);
    const p1 = [await man(g, ar), await man(g, hv)];
    t.ok('corrosion: the armoured man and the heavy lose every plate and helm', p0.every((m) => m.plates >= 4) && p1.every((m) => m.plates === 0 && m.corr), JSON.stringify({ p0, p1 }));
    const mh = await marks(g, hv); await flick(g, mh.chest, [-1, 0.2], 60); await g.frames(3);
    const ma = await marks(g, ar); await flick(g, ma.head, [1, 0.05], 50); await g.frames(3);
    const exp = await S(g, (S) => S.rn.exp), calls = await g.ev(() => window.__engine.game.scenes.play.geo.calls().map((c) => c.kind));
    t.ok('one stroke through the heavy\'s body cuts him, one through the armoured man\'s head beheads him, no bounce', (await man(g, hv)).dead !== false && (await man(g, ar)).dead !== false && calls.includes('behead') && exp === 0, JSON.stringify({ calls, exp, hv: await man(g, hv), ar: await man(g, ar) }));
    const nw = await put(g, { kit: 'heavy', dx: 300 }); await g.frames(2);
    t.ok('a man arriving while it lasts comes bare', (await man(g, nw)).plates === 0, JSON.stringify(await man(g, nw)));
    const ar2 = await put(g, { kit: 'armor', dx: 160 }); await g.frames(2); // arriving while it lasts too
    const s = await shape(g, ar2, 'sword'); await flick(g, mid(s, 0.6), [0.2, 1], 40); await g.frames(2);
    const e2 = await S(g, (S) => S.rn.exp), m2 = await man(g, ar2);
    t.ok('a stroke on a corroded man\'s sword still bounces (he lives, the ronin is exposed)', e2 > 0 && !m2.dead, JSON.stringify({ e2, m2 }));
    await g.until(() => window.__engine.game.scenes.play.geo.p2().cor <= 0, 400); await g.frames(60);
    const late = await put(g, { kit: 'armor', dx: -260 }); await g.frames(2);
    t.ok('a man arriving after it has his armour', (await man(g, late)).plates >= 4, JSON.stringify(await man(g, late)));
    t.eq('no console errors (corrosion)', g.errors(), []); await g.close();
  }
  // 6, with bullet time: started during corrosion it finds the armoured man bare (his chest a mark, no plate between)
  {
    const g = await night(t, 4);
    await bal(g, -30); await S(g, (S) => { S.p2.blood = { f: 1 }; S.p2.show = 'blood'; S.focus = 1; return 1; });
    const ar = await put(g, { kit: 'armor', dx: 150, tell: 0.05 });
    await tapP2(g); await g.frames(10); await tapShu(g); await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const m = await marks(g, ar); await into(g, [m.chest[0] + 50, m.chest[1] - 5], m.chest, 8, 3); await g.frames(2); // from behind him, clear of his hand
    const k = await S(g, (S) => S.pk.marks.map((q) => q.k));
    t.ok('bullet time in corrosion: a line across the armoured man\'s chest marks him (no plate in the way)', k.includes('cut'), JSON.stringify(k));
    t.eq('no console errors (corrosion and bullet time)', g.errors(), []); await g.close();
  }

  // 7. both buttons and the hearts whole and apart, each at least 64 x 64, at three sizes
  for (const [w, h] of SIZES) {
    const g = await night(t, 4, { w, h });
    await S(g, (S) => { S.p2.mercy = { f: 0.5 }; S.p2.show = 'mercy'; return 1; }); await g.frames(2);
    const L = await S(g, (S, T, P) => { const E = window.__engine, v = P.view; return { a: P.geo.shu(), b: P.geo.p2Rect(), W: E.w, H: E.h, safe: E.safe, heart: (v.hud.t + 25) * v.s + v.oy, icon: [(v.hud.t + 66) * v.s + v.oy], pause: E.w - T.pause.w - T.pause.pad - E.safe.right }; });
    const { a, b } = L;
    t.ok(`${w}x${h}: the two buttons are at least 64 x 64, apart, inside the safe area, below the hearts, clear of the pause button`,
      a.w >= 64 && a.h >= 64 && b.w >= 64 && b.h >= 64 && a.x + a.w <= b.x && b.x >= L.safe.left && b.y >= L.safe.top && b.x + b.w < L.pause && b.y > L.heart && b.y + b.h < L.H / 2, JSON.stringify(L));
    t.eq(`${w}x${h}: no console errors (layout)`, g.errors(), []); await g.close();
  }

  // 10a. the duel: with the shuriken full a tap in the field starts nothing; a tap on the shuriken slows time and breaks his guard
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: { __v: 13, data: { ...SAVE, nights: { 3: { best: 5, seals: { void: 'wind' } } }, last: 4, duels: {}, duelSeen: ['parry', 'white', 'plate', 'body', 'tap', 'sweep', 'thrust', 'feint', 'knife', 'knife2', 'cross', 'leap', 'knifecut', 'guard'] } } });
    await g.ev(() => { window.__engine.setScene('play', { duel: true }); }); await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(2);
    await g.ev(() => window.__engine.game.scenes.play.geo.duelSet({ focus: 1, inv: 99, plan: ['chop', 'chop', 'chop'] }));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'idle', 300);
    await tapStage(g, [437, 200]); await g.frames(4);
    let d = await g.ev(() => { const d = window.__engine.game.scenes.play.geo.duel(); return { slow: d.slow, focus: d.focus, guard: d.guard, open: d.open }; });
    t.ok('the duel, full: a tap in the field starts nothing', !d.slow && d.focus === 1 && d.open === 0, JSON.stringify(d));
    await tapShu(g); await g.frames(24);
    d = await g.ev(() => { const d = window.__engine.game.scenes.play.geo.duel(); return { slow: d.slow, ts: d.ts, focus: d.focus, guard: d.guard, open: d.open, kind: d.openKind }; });
    t.ok('a tap on the shuriken slows time and breaks his guard', d.slow && d.ts < 0.5 && d.open > 0 && d.kind === 'break' && d.guard === 0 && d.focus === 0, JSON.stringify(d));
    t.eq('no console errors (duel)', g.errors(), []); await g.close();
  }

  // 10. BLOOD with one heart left: the heart rises from the man who fell, he eats it, three hearts by its end; a blow timed to land in it does
  // not; the fight goes on at once after; with the painted pose missing it still plays
  for (const blocked of [false, true]) {
    const g = await night(t, 4, { inv: 0 });
    if (blocked) await g.ev(() => { const A = window.__engine.game.scenes.play.geo.eatArt(); A.ok = false; A.bad = true; });
    await S(g, (S) => { S.lives = 1; S.bal = -44; return 1; });
    const sw = await put(g, { kit: 'slash', dx: 70 });
    await S(g, (S) => { const e = S.fighters.at(-1); e.state = 'tell'; e.wt = 0.65; e.st = 0.55; return 1; }); // his blow lands about 0.2 s of world time from now
    await cutNinja(g, -150);
    const a = await g.ev(() => { const P = window.__engine.game.scenes.play; return { eat: P.geo.eat(), lives: P.state.lives, fly: P.geo.power().fly, blood: P.geo.power().on.blood, ts: P.state.ts }; });
    let low = 9, grace = true, fed = -1;
    for (let f = 0; f < 70; f++) { await g.frames(1); const s = await g.ev(() => { const P = window.__engine.game.scenes.play; return { eat: P.geo.eat(), lives: P.state.lives, fly: P.geo.power().fly, ts: P.state.ts, grace: P.geo.grace() }; }); if (!s.eat) break; low = Math.min(low, s.lives); if (!s.grace) grace = false; if (s.eat.fed && fed < 0) fed = f; }
    const b = await g.ev(() => { const P = window.__engine.game.scenes.play; return { eat: P.geo.eat(), lives: P.state.lives, fly: P.geo.power().fly, ts: P.state.ts }; });
    t.ok(`${blocked ? 'painting missing' : 'painted'}: BLOOD at one heart: he eats (the world slowed), three hearts counted, two filling as he eats`, a.blood && a.eat && a.eat.art === !blocked && a.lives === 3 && a.fly === 2 && fed > 0, JSON.stringify({ a, fed }));
    t.ok(`${blocked ? 'painting missing' : 'painted'}: nothing hurts him while it plays; three hearts at its end; the world back to full speed`, low === 3 && grace && !b.eat && b.lives === 3 && b.fly === 0 && b.ts === 1, JSON.stringify({ low, grace, b }));
    let hit = false; for (let f = 0; f < 90 && !hit; f++) { await g.frames(1); if ((await S(g, (S) => S.lives)) < 3) hit = true; }
    t.ok(`${blocked ? 'painting missing' : 'painted'}: the fight goes on: his blow lands after it`, hit, JSON.stringify(await man(g, sw)));
    t.eq(`no console errors (the heart eaten${blocked ? ', painting missing' : ''})`, g.errors(), []); await g.close();
  }

  // 9b. a tap on the full button while he eats the heart is kept: it fires once as the eating ends, not if the night is over by then
  for (const over of [false, true]) {
    const g = await night(t, 4, { inv: 0 });
    await S(g, (S) => { S.lives = 2; S.bal = -44; return 1; });
    const id = await put(g, { kit: 'throw', dx: -150, tell: 0.05 }), m = await marks(g, id); await flick(g, m.chest, [-1, 0.15]);
    await g.until(() => window.__engine.game.scenes.play.geo.eat(), 60);
    await S(g, (S) => { S.p2.blood = { f: 1 }; S.p2.show = 'blood'; return 1; });
    await tapP2(g); await g.frames(1); const a = await p2(g);
    if (over) await S(g, (S) => { S.over = true; return 1; });
    await g.until(() => !window.__engine.game.scenes.play.geo.eat(), 200); await g.frames(3); const z = await p2(g);
    t.ok(over ? 'the night over before the eating ends: the kept tap does nothing' : 'a tap during the eaten heart does nothing then, and fires once as it ends (a real tap)', over ? z.n.cor === 0 : a.n.cor === 0 && z.n.cor === 1 && z.blood === 0, JSON.stringify({ a, z }));
    t.eq('no console errors (tap while eating)', g.errors(), []); await g.close();
  }

  // 10 (the export): each power's uses tonight and the men in them, on the night's result line
  {
    const g = await night(t, 4);
    await S(g, (S) => { S.p2.mercy = { f: 1 }; S.p2.show = 'mercy'; return 1; });
    await put(g, { kit: 'slash', dx: 150 }); await put(g, { kit: 'throw', dx: -200, tell: 0.05 });
    await tapP2(g); await g.frames(2);
    await S(g, (S) => { S.p2.blood = { f: 1 }; S.bal = -30; return 1; }); await g.frames(2);
    await put(g, { kit: 'armor', dx: -120 }); await tapP2(g); await g.frames(2);
    await S(g, (S) => { S.fighters = []; S.clock = 0.01; return 1; }); await g.frames(10);
    const r = await g.ev(() => { const L = window.__engine.ledger.entries.filter((e) => e.k === 'result'); return L.at(-1); });
    const d = r && (r.d || r.data || r);
    t.ok('the night\'s result line says how many times each power was used and how many men were in each', d && d.stasis === 1 && d.stasisMen === 2 && d.corrode === 1 && d.corrodeMen === 1, JSON.stringify(r));
    t.eq('no console errors (export)', g.errors(), []); await g.close();
  }
}
