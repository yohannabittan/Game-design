// v0.41 (prd-v0.41 item 6, acceptance 5 to 8): the second button in bullet time. Real taps (a thumb down and up on the button), real strokes,
// the real E key. Set up directly (and said here): the save, the night picked, the waves off where men are placed, a side's path his and its
// filling full, the shuriken full, men placed, the invulnerability. Stage units unless said.
import { night, p2, tapP2, tapShu, key, fill, man, marks, flick, line, put, rect2 } from './_verify-v67-kit.mjs';

const open = async (g) => { await g.S(() => { S.focus = 1; return 1; }); await g.frames(2); await tapShu(g); await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 120); };
const pk = (g) => g.S(() => ({ ph: S.pk && S.pk.ph, t: S.pk && S.pk.t, marks: S.pk ? S.pk.marks.length : -1, ts: S.ts, limit: S.pk && S.pk.limit }));
const end = async (g) => { await tapShu(g); await g.until(() => !window.__engine.game.scenes.play.state.pk, 600); await g.frames(4); };

export default async function (t) {
  // 5. corrosion in bullet time, by a tap and by E. Proof it is the corrosion: after bullet time ends (nothing marked in it), an ordinary stroke
  // across where his chest plate was cuts him with no bounce; the control, the same with no tap, bounces off the plate (he lives, the ronin is exposed).
  for (const how of ['tap', 'E', 'control']) {
    const g = await night(t, 4);
    await fill(g, 'blood', 1);
    const a = await put(g, { kit: 'armor', dx: 150 });
    await open(g);
    const p0 = await pk(g);
    if (how === 'tap') await tapP2(g); else if (how === 'E') await key(g, 'e');
    await g.frames(2);
    const q = await p2(g), p1 = await pk(g);
    if (how !== 'control') t.ok(`${how}: in bullet time the full bloodlusty button is used (corrode 1, filling 0), bullet time still open, its clock and its marks untouched`, q.n.cor === 1 && q.blood === 0 && p1.ph === 'draw' && p1.marks === p0.marks && Math.abs(p1.t - p0.t - 0.0333) < 0.1, JSON.stringify({ q, p0, p1 }));
    await end(g);
    const ex0 = await g.S(() => S.exposures || 0), ma = await marks(g, a);
    await flick(g, ma.chest, [-1, 0.15]); await g.frames(4);
    const ra = await man(g, a), ex1 = await g.S(() => S.exposures || 0);
    if (how === 'control') t.ok('control, no corrosion: an ordinary stroke across his chest plate after bullet time bounces (he lives, the ronin is exposed)', !ra.dead && !ra.gone && ex1 === ex0 + 1, JSON.stringify({ ra, ex0, ex1 }));
    else t.ok(`${how}: after bullet time ends, an ordinary stroke across where his chest plate was cuts him with no bounce`, (ra.dead || ra.gone) && ex1 === ex0, JSON.stringify({ ra, ex0, ex1 }));
    t.eq(`${how}: no console errors`, g.errors(), []); await g.close();
  }
  // corrosion's clock waits while bullet time is open: used outside, bullet time 3 s, about 4 s remain after it
  {
    const g = await night(t, 4);
    await fill(g, 'blood', 1);
    await put(g, { kit: 'slash', dx: 200 });
    await tapP2(g); await g.frames(60);
    const c0 = (await p2(g)).cor ?? await g.S(() => S.p2.cor);
    await open(g); await g.frames(180); const mid_ = await g.S(() => S.p2.cor);
    await end(g); const c1 = await g.S(() => S.p2.cor);
    t.ok('corrosion used outside, bullet time open 3 s: its clock waited for it (about 4 s left when it ends)', c0 > 3.9 && c0 < 4.1 && Math.abs(mid_ - c0) < 0.1 && c1 > 3.5 && c1 <= c0, JSON.stringify({ c0, mid_, c1 }));
    await g.close();
  }
  // 6. stasis in bullet time
  {
    const g = await night(t, 4);
    await fill(g, 'mercy', 1);
    const a = await put(g, { kit: 'slash', dx: 150, move: true }), b = await put(g, { kit: 'throw', dx: -200, tell: 0.05 });
    await g.S(() => { S.waves = [{ items: [{ kit: 'slash', s: 1, arr: 'walk', d: 0, j: 0.5, seed: 77 }], gap: 5 }]; S.wi = 0; S.wtimer = 50; return 1; });
    await open(g);
    await tapP2(g); await g.frames(2);
    const q = await p2(g), p1 = await pk(g), wt = await g.S(() => S.wtimer);
    t.ok('stasis in bullet time: used, bullet time still open, the next wave called at once (its timer 0)', q.n.stz === 1 && q.mercy === 0 && p1.ph === 'draw' && wt <= 0, JSON.stringify({ q, p1, wt }));
    const x0 = (await man(g, a)).x;
    await end(g); const left = (await p2(g)).stz, ra = await man(g, a);
    await g.frames(60);
    const ra2 = await man(g, a), rb2 = await man(g, b);
    t.ok('when bullet time ends the men are stopped for what is left of its 4 s', left > 3.9 && ra.held && Math.abs(ra2.x - ra.x) < 1 && rb2.held, JSON.stringify({ left, ra, ra2, rb2, x0 }));
    t.eq('no console errors (stasis)', g.errors(), []); await g.close();
  }
  // 8. not full: nothing, no mark, bullet time on; the shuriken's tap still sheathes; a stroke begun on the button is a stroke; the other order
  {
    const g = await night(t, 4);
    await fill(g, 'blood', 0.4);
    const a = await put(g, { kit: 'armor', dx: 150 });
    await open(g);
    const p0 = await pk(g); await tapP2(g); await g.frames(2); const p1 = await pk(g), q = await p2(g);
    t.ok('not full: a tap on it in bullet time does nothing (no use, no mark, bullet time on, its filling kept)', q.n.cor === 0 && Math.abs(q.blood - 0.4) < 1e-6 && p1.ph === 'draw' && p1.marks === 0, JSON.stringify({ q, p0, p1 }));
    const ma = await marks(g, a); await flick(g, ma.head, [1, 0.1]); await g.frames(2);
    t.ok('a mark can still be laid', (await pk(g)).marks === 1);
    await end(g);
    t.ok('a tap on the shuriken\'s button still sheathes', !(await g.S(() => S.pk)), '');
    t.eq('no console errors (not full)', g.errors(), []); await g.close();
  }
  {
    const g = await night(t, 4);
    await fill(g, 'blood', 1);
    const a = await put(g, { kit: 'slash', dx: 150 });
    await open(g);
    const r = await rect2(g), m = await marks(g, a);
    // a stroke that begins on the button and moves is a stroke: no use
    const A = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    await g.down(A.x, A.y, 5); await g.frames(1); await g.move(A.x + 40, A.y + 20, 5); await g.frames(1); await g.move(A.x + 80, A.y + 40, 5); await g.frames(1); await g.up(A.x + 80, A.y + 40, 5); await g.frames(2);
    t.eq('a stroke that begins on the button and moves does not use it', (await p2(g)).n.cor, 0);
    await g.close();
  }
  {
    const g = await night(t, 4);
    await fill(g, 'blood', 1);
    await put(g, { kit: 'slash', dx: 150 });
    await tapP2(g); await g.frames(2);
    await g.S(() => { S.focus = 1; return 1; }); await tapShu(g);
    t.ok('the other order: the power first, then the shuriken\'s button: both on', (await p2(g)).n.cor === 1 && !!(await g.S(() => S.pk)), '');
    await g.close();
  }
}
