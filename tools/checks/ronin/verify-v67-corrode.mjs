// Verifier v67 (prd-v0.38, acceptance 6): corrosion on every night with a red side, at its edges. Set up by hand (said at each use): the
// night with no waves, the blood path full, men placed (held still), a plate struck off first by a real stroke. The power is a real tap.
import { night, p2, tapP2, tapShu, fill, put, man, marks, flick, still } from './_verify-v67-kit.mjs';

const kinds = (g) => g.S(() => S.waves.length);
export default async function (t) {
  // nights 2 to 6: the armoured samurai and the heavy lose every plate and fall to one stroke through the chest, no bounce
  for (const n of [2, 3, 5, 6]) {
    const g = await night(t, n);
    await fill(g, 'blood', 1);
    const ar = await put(g, { kit: 'armor', dx: -150 }), hv = await put(g, { kit: 'heavy', dx: 160 }); await g.frames(3);
    const p0 = [await man(g, ar), await man(g, hv)];
    await tapP2(g); await g.frames(3);
    const p1 = [await man(g, ar), await man(g, hv)];
    const mh = await marks(g, hv); await flick(g, mh.chest, [-1, 0.2], 60); await g.frames(3); const e1 = await g.S(() => S.rn.exp);
    await g.frames(40);
    const ma = await marks(g, ar); await flick(g, ma.chest, [1, 0.2], 60); await g.frames(3); const e2 = await g.S(() => S.rn.exp);
    const r = [await man(g, ar), await man(g, hv)], q = await p2(g);
    t.ok(`night ${n}: both lose every plate`, p0.every((m) => m.plates >= 4) && p1.every((m) => m.plates === 0 && m.corr), JSON.stringify({ p0, p1 }));
    t.ok(`night ${n}: one stroke at each chest cuts him (at the gate it may take the hand in front of it), no bounce; corrodeMen 2`, r.every((m) => m.gone || m.dead || m.disarmed) && e1 === 0 && e2 === 0 && q.n.corMen === 2, JSON.stringify({ r, e1, e2, n: q.n }));
    t.eq(`night ${n}: no console errors (corrosion)`, g.errors(), []); await g.close();
  }
  // the edges of its time: arriving in its fifth second, and the frame after it ends
  {
    const g = await night(t, 4);
    await fill(g, 'blood', 1); await tapP2(g); await g.frames(1);
    await g.until(() => window.__engine.game.scenes.play.geo.p2().cor < 0.1, 400);
    const z = (await p2(g)).cor; const late = await put(g, { kit: 'heavy', dx: 300 }); await g.frames(1);
    await g.until(() => window.__engine.game.scenes.play.geo.p2().cor <= 0, 60);
    const after = await put(g, { kit: 'armor', dx: -300 }); await g.frames(3);
    const a = await man(g, late), b = await man(g, after);
    t.ok(`a heavy arriving with ${z.toFixed(2)} s left comes bare; an armoured man arriving the frame after it ends keeps his armour`, a.plates === 0 && a.corr && b.plates >= 4 && !b.corr, JSON.stringify({ z, a, b }));
    t.eq('no console errors (its edges)', g.errors(), []); await g.close();
  }
  // a plate struck off by a real stroke first (the rest cracked): corrosion takes the rest, he is counted once; used again, nobody is counted twice
  {
    const g = await night(t, 4);
    const ar = await put(g, { kit: 'armor', dx: -150 }); await g.frames(2);
    const pl = await g.S(() => { const e = S.fighters.find((f) => f.id === arg); return geo.plateCaps(e).map((c) => ({ id: c.id, s: c.s })); }, ar);
    const ch = pl.find((p) => p.id === 'chest'); await flick(g, [(ch.s[0] + ch.s[2]) / 2, (ch.s[1] + ch.s[3]) / 2], [1, 0.1], 60); await g.frames(40);
    const m0 = await man(g, ar);
    await fill(g, 'blood', 1); await tapP2(g); await g.frames(3);
    const m1 = await man(g, ar); await fill(g, 'blood', 1); await tapP2(g); await g.frames(3);
    const q = await p2(g);
    t.ok('a man with a plate already struck off: corrosion takes what is left; used twice, he is counted once', m0.plates < 4 && m1.plates === 0 && q.n.cor === 2 && q.n.corMen === 1, JSON.stringify({ m0, m1, n: q.n }));
    t.eq('no console errors (cracked first)', g.errors(), []); await g.close();
  }
  // bullet time in corrosion: the armoured man's head is a mark (no helm hides it); a still of the melt
  {
    const g = await night(t, 4, { w: 874, h: 402 });
    await fill(g, 'blood', 1); await g.S(() => { S.focus = 1; return 1; });
    const ar = await put(g, { kit: 'armor', dx: 150, tell: 0.05 }), hv = await put(g, { kit: 'heavy', dx: -170, tell: 0.05 });
    await tapP2(g); await g.frames(14); await still(g, 'verify-corrode-melt.jpg');
    await tapShu(g); await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const m = await marks(g, ar); await flick(g, m.head, [-1, 0.05], 40); await g.frames(2);
    const k = await g.S(() => S.pk.marks.map((q) => q.k));
    t.ok('bullet time in corrosion: a line across the armoured man\'s head marks it', k.length >= 1 && !k.includes('plate'), JSON.stringify(k));
    t.eq('no console errors (corrosion and bullet time, head)', g.errors(), []); await g.close();
  }
  // the waves on: corrosion on nights 3 and 5 with their own men, nobody left with a plate while it lasts
  for (const n of [3, 5]) {
    const g = await night(t, n, { waves: true, inv: 1e9 });
    await g.frames(60 * 10);
    await fill(g, 'blood', 1); await tapP2(g);
    let worst = 0; for (let f = 0; f < 280; f += 10) { await g.frames(10); const c = await g.S(() => S.fighters.filter((e) => !e.dead && e.pl && Object.keys(e.pl).length).length); worst = Math.max(worst, c); }
    const q = await p2(g);
    t.ok(`night ${n}, its own waves: while it lasts no man on stage keeps a plate (${q.n.corMen} melted)`, worst === 0, JSON.stringify({ worst, n: q.n }));
    t.eq(`night ${n}: no console errors (the waves)`, g.errors(), []); await g.close();
  }
}
