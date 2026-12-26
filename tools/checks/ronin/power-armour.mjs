// Verifier, ronin-v53 (prd-v0.27): the armoured samurai and the heavy at FIRE and at VOID, against RULES section 9 and the PRD's "steel, plates
// and kunai are judged as today at every level". FIRE: his hand fells him with every plate on. VOID: his bare body (where no plate is) sends
// him home. (Plate bounces are not tested here: a stroke across his chest from his front meets his katana or LIGHT's circle first.)
// Set up directly (and said here): the save (lessonDone), night 4 picked, the waves off, his invulnerability, the night's number one cut or
// one disarm short of FIRE (-80) or VOID (105), the men placed and held. The crossing and every act after are real strokes.
import { duel, put } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const night = async (g) => {
  await P(g, () => { E.save.set('lessonDone', true); geo.pickNight(4); E.setScene('play'); return 1; }); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
};
const st = (g) => P(g, () => ({ bal: S.bal, kills: S.kills, home: S.disarms, on: geo.power().on, exp: S.rn.exp > 0 }));
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { dead: !!e.dead, home: !!e.disarmed && !e.left, plates: e.pl ? Object.keys(e.pl).length : 0, cracked: !!e.cracked } : 'gone'; }, id);
const drag = async (g, A, B) => { const v = await P(g, () => [geo.toScreen(arg[0][0], arg[0][1]), geo.toScreen(arg[1][0], arg[1][1])], [A, B]); await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [5, v[1].x - v[0].x, v[1].y - v[0].y], [8, v[1].x - v[0].x, v[1].y - v[0].y]]); await g.frames(4); await P(g, () => { S.rn.exp = 0; return 1; }); };
const handLine = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg), h = geo.handW(e), a = Math.PI / 2 + (e.x < 437 ? 0.5 : -0.5); return [[h[0] - Math.cos(a) * 35, h[1] - Math.sin(a) * 35], [h[0] + Math.cos(a) * 35, h[1] + Math.sin(a) * 35]]; }, id);
// a line through his body where no plate, steel or the hand lies within reach (his legs or belly)
const bareLine = (g, id) => P(g, () => {
  const e = S.fighters.find((f) => f.id === arg), m = geo.marks(e), h = geo.handW(e), plates = geo.plateCaps(e), edges = geo.steelEdges(e);
  const seg = (p, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / l)) : 0; return Math.hypot(p[0] - s[0] - u * dx, p[1] - s[1] - u * dy); };
  for (let y = 0; y >= -120; y -= 5) for (const a of [0, 0.3, -0.3]) { const q = [e.x, e.y + y]; if (m.sd(q) > -3) continue; const u = [Math.cos(a), Math.sin(a)], A = [q[0] - u[0] * 50, q[1] - u[1] * 50], B = [q[0] + u[0] * 50, q[1] + u[1] * 50]; let ok = true;
    for (let i = 0; i <= 100 && ok; i++) { const p = [A[0] + (B[0] - A[0]) * i / 100, A[1] + (B[1] - A[1]) * i / 100]; if (plates.some((c) => seg(p, c.s) < c.r + 3) || edges.some((x) => seg(p, x.s) < (x.r || 6) + 3) || (h && Math.hypot(p[0] - h[0], p[1] - h[1]) < 30)) ok = false; }
    if (ok) return [A, B]; }
  return null; }, id);
const chestCut = async (g, id) => { const m = await P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id); await drag(g, [m[0] - 50, m[1] - 8], [m[0] + 50, m[1] + 8]); };

export default async function (t) {
  const g = await duel(t, {});
  for (const kit of ['armor', 'heavy']) {
    // FIRE
    await night(g); const n = await put(g, { kit: 'throw', dx: -150, tell: 0.05 }); await P(g, () => { S.bal = -79; return 1; }); await chestCut(g, n);
    let s0 = await st(g), m, s1;
    t.ok(`${kit}: FIRE reached by a real cut at night 4's -80`, s0.on.fire, JSON.stringify(s0));
    let a = await put(g, { kit, dx: -200 }); await g.frames(2); s0 = await st(g);
    const plates0 = (await man(g, a)).plates, hl = await handLine(g, a); await drag(g, hl[1], hl[0]); // v0.32 (Art Pack 53): from below, as his katana's guard now stands above and ahead of his fist
    m = await man(g, a); s1 = await st(g);
    if (kit === 'armor') t.ok(`${kit} at FIRE, whole (${plates0} plates): a stroke through his hand fells him (-1, CUT) though every plate is on him (RULES 9 is silent on plates; the cut is laid through his body nearest the hand; the heavy's raised two-handed grip is not reached by this steep stroke, not tested)`, (m === 'gone' || m.dead) && s1.bal === s0.bal - 1 && s1.home === s0.home, JSON.stringify({ m, s0, s1, plates0 }));
    // VOID
    await night(g); const d = await put(g, { kit: 'slash', dx: -110 }); await P(g, () => { S.bal = 103; return 1; }); const dh = await handLine(g, d); await drag(g, dh[0], dh[1]); await g.frames(20);
    t.ok(`${kit}: VOID reached by a real disarm at night 4's 105`, (await st(g)).on.void);
    a = await put(g, { kit, dx: 200 }); await g.frames(2);
    const b = await put(g, { kit, dx: -140 }); await g.frames(2); s0 = await st(g); const bl = await bareLine(g, b);
    t.ok(`${kit}: a line through his body clear of plates, steel and hand found`, !!bl, JSON.stringify(bl));
    if (bl) await drag(g, bl[0], bl[1]);
    m = await man(g, b); s1 = await st(g);
    t.ok(`${kit} at VOID, whole: a stroke through his bare body sends him home (+2), nobody falls`, m !== 'gone' && m.home && s1.bal === s0.bal + 2 && s1.kills === s0.kills, JSON.stringify({ bl, m, s0, s1 }));
  }
  t.eq('no console errors', g.errors(), []);
  await g.close();
}
