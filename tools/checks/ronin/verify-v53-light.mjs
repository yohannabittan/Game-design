// Verifier, ronin-v53 (prd-v0.27): LIGHT's circle is the hand, for each of the six kinds of men, at 844x390 and 667x375. A stroke that only
// crosses the circle's outer part (never nearer the fist than today's hand target) sends him home; a stroke plainly meant for his body or head
// (kept well away from the fist) still cuts him at LIGHT, not stolen by the bigger hand; the circle is drawn where it counts.
// Set up directly (and said here): the save (lessonDone), night 4 picked, the waves off, his invulnerability, the night's number set one
// disarm short of LIGHT (the crossing is a real disarm), the men placed and held (a thrower held early in his wind-up). The line of each stroke
// is found from the man's painting, hand, steel and plates; every act is a real stroke through the input path.
import { duel, put } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const night = async (g, id = 4) => {
  await P(g, () => { E.save.set('lessonDone', true); geo.pickNight(arg); E.setScene('play'); return 1; }, id); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
};
const st = (g) => P(g, () => ({ bal: S.bal, kills: S.kills, home: S.disarms, on: geo.power().on, circles: geo.power().circles.map((c) => c.id) }));
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { dead: !!e.dead, home: !!e.disarmed && !e.left, state: e.state } : 'gone'; }, id);
const drag = async (g, A, B) => { const v = await P(g, () => [geo.toScreen(arg[0][0], arg[0][1]), geo.toScreen(arg[1][0], arg[1][1])], [A, B]); await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [5, v[1].x - v[0].x, v[1].y - v[0].y], [8, v[1].x - v[0].x, v[1].y - v[0].y]]); await g.frames(4); };
// geometry read from the man as he stands: the stroke to look for. ring: a chord across the circle at 19..22 from the fist's centre (v0.32: 23..26 on the armoured samurai and the heavy), touching
// nothing else of him before it (no steel, no plate, never inside his body; a graze on the way waits for the hand, as always). body: a straight line through his body (or head),
// never nearer the fist than 30, touching no steel or plate.
const find = (g, id, what) => P(g, () => {
  const e = S.fighters.find((f) => f.id === arg.id), h = geo.handW(e), m = geo.marks(e), edges = geo.steelEdges(e), plates = geo.plateCaps(e);
  const seg = (p, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / l)) : 0; return Math.hypot(p[0] - s[0] - u * dx, p[1] - s[1] - u * dy); };
  const hard = (q) => edges.some((x) => seg(q, x.s) < (x.r || 6) + 3) || plates.some((c) => seg(q, c.s) < c.r + 3);
  if (!h) return null;
  if (arg.what === 'ring') {
    const o = ['armor', 'heavy'].includes(e.kit) ? 4 : 0; // v0.32: their hand is 20 and their circle 28
    for (const d of [20, 21, 19, 22].map((x) => x + o)) for (let k = 0; k < 72; k++) { const a = k * Math.PI / 36, n = [Math.cos(a), Math.sin(a)], t = [-n[1], n[0]], c = [h[0] + n[0] * d, h[1] + n[1] * d];
      const A = [c[0] - t[0] * 40, c[1] - t[1] * 40], B = [c[0] + t[0] * 40, c[1] + t[1] * 40]; let ok = true, inC = false;
      for (let i = 0; i <= 80 && ok; i++) { const q = [A[0] + (B[0] - A[0]) * i / 80, A[1] + (B[1] - A[1]) * i / 80], dh = Math.hypot(q[0] - h[0], q[1] - h[1]);
        if (dh < 24 + o) inC = true; if (inC) break; if (hard(q) || m.sd(q) < 2) ok = false; }
      if (ok && inC) return { A, B, d }; }
    return null;
  }
  const pts = []; for (let y = -140; y <= 0; y += 6) for (let x = -24; x <= 24; x += 6) { const q = [e.x + x, e.y + y]; if (m.sd(q) < -3) pts.push(q); }
  for (const q of pts) for (const a of [0, 0.3, -0.3, 0.6, -0.6, Math.PI / 2, 1.2, -1.2]) { const u = [Math.cos(a), Math.sin(a)], A = [q[0] - u[0] * 60, q[1] - u[1] * 60], B = [q[0] + u[0] * 60, q[1] + u[1] * 60]; let ok = true, near = 1e9;
    for (let i = 0; i <= 120 && ok; i++) { const p = [A[0] + (B[0] - A[0]) * i / 120, A[1] + (B[1] - A[1]) * i / 120]; near = Math.min(near, Math.hypot(p[0] - h[0], p[1] - h[1])); if (hard(p) || near < 30) ok = false; }
    if (ok) return { A, B, near }; }
  return null;
}, { id, what });

const KINDS = ['throw', 'slash', 'spear', 'armor', 'heavy', 'brute'];
export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    for (const kit of KINDS) {
      const at = (dx = 130) => (kit === 'throw' ? { kit, dx, tell: 0.05 } : { kit, dx });
      // control: before LIGHT the ring's chord sends nobody home
      await night(g); let id = await put(g, at()); await g.frames(2);
      const r0 = await find(g, id, 'ring'); const c0 = await st(g);
      if (r0) await drag(g, r0.A, r0.B);
      const m0 = await man(g, id);
      // LIGHT (night 4: 65) reached by a real disarm of another man, from 63
      await night(g); id = await put(g, at()); const helper = await put(g, { kit: 'slash', dx: -110 }); await g.frames(2);
      await P(g, () => { S.bal = 63; return 1; });
      const hd = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), helper); const a = Math.PI / 2 + 0.5;
      await drag(g, [hd[0] - Math.cos(a) * 35, hd[1] - Math.sin(a) * 35], [hd[0] + Math.cos(a) * 35, hd[1] + Math.sin(a) * 35]); await g.frames(30);
      const s1 = await st(g), r = await find(g, id, 'ring');
      t.ok(`${w}x${h} ${kit}: LIGHT reached, a circle on him`, s1.on.light && s1.circles.includes(id), JSON.stringify(s1));
      t.ok(`${w}x${h} ${kit}: a chord across the circle's outer part, clear of his steel, plates and body, found`, !!r, JSON.stringify(r));
      if (r) {
        await drag(g, r.A, r.B);
        const m1 = await man(g, id), s2 = await st(g);
        t.ok(`${w}x${h} ${kit}: that chord (${r.d} from the fist) sends him home at LIGHT (+2); before LIGHT the same chord ${m0.home ? 'sent him home too (!)' : 'did not'}`, m1.home && s2.bal === s1.bal + 2 && (!m0.home || kit === 'spear'), JSON.stringify({ m0, m1, s1, s2, c0 }));
      }
      // a stroke plainly meant for his body (never within 30 of the fist): still a cut at LIGHT
      id = await put(g, at(-150)); await g.frames(25); // on the other side, clear of the first
      const b = await find(g, id, 'body'), s3 = await st(g);
      t.ok(`${w}x${h} ${kit}: a stroke through his body or head that keeps 30 from the fist found (circle on him: ${s3.circles.includes(id)})`, !!b && s3.circles.includes(id), JSON.stringify(b));
      if (b) {
        await drag(g, b.A, b.B);
        const m2 = await man(g, id), s4 = await st(g);
        t.ok(`${w}x${h} ${kit}: at LIGHT that stroke still cuts him (a kill, not stolen by the circle)`, (m2 === 'gone' || m2.dead) && s4.kills === s3.kills + 1 && s4.home === s3.home, JSON.stringify({ b, m2, s3, s4 }));
      }
    }
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }
}
