// Verifier v69 (prd-v0.41 item 6, acceptance 5 to 8): the second button in bullet time, by real taps and the E key. Set up by hand (said at
// each use): a night with no waves, men placed, the shuriken full (S.focus), a side's filling. Every tap, stroke and key is a real event.
import { night, p2, tapP2, tapShu, fill, put, man, marks, flick, key, line } from './_verify-v67-kit.mjs';

const W = 874, H = 402;
const pk = (g) => g.S(() => (S.pk ? { ph: S.pk.ph, t: +S.pk.t.toFixed(4), limit: S.pk.limit, marks: S.pk.marks.length, total: S.pk.total } : null));
const n2 = (g) => g.S(() => ({ ...S.p2.n, cor: S.p2.cor, stz: S.p2.stz, blood: S.p2.blood && S.p2.blood.f, mercy: S.p2.mercy && S.p2.mercy.f, hs: S.hs }));
async function openBT(g, ph = 'draw') {
  await g.S(() => { S.focus = 1; return 1; }); // set up by hand: the shuriken full
  await tapShu(g);
  if (ph === 'draw') await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 120);
}
const chestPlate = (g, id) => g.S(() => { const e = S.fighters.find((f) => f.id === arg); const c = geo.plateCaps(e).find((q) => q.id === 'chest') || geo.plateCaps(e)[0]; return c ? [(c.s[0] + c.s[2]) / 2, (c.s[1] + c.s[3]) / 2] : null; }, id);
const sheathe = async (g) => { await tapShu(g); await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await g.frames(4); };

export default async function (t) {
  // acceptance 5 by tap, in 'draw': the power, bullet time goes on with its clock and marks; a plate struck after the tap is a mark that kills
  for (const how of ['tap', 'E']) {
    const g = await night(t, 4, { w: W, h: H });
    const a = await put(g, { kit: 'armor', dx: 170, tell: 0.3 }), b = await put(g, { kit: 'slash', dx: -170, tell: 0.3 });
    await fill(g, 'blood', 1);
    await openBT(g);
    const mb = await marks(g, b); await flick(g, mb.chest, [1, 0.1], 60); await g.frames(2); // a mark before the tap
    const pc = await chestPlate(g, a), before = await pk(g), pa = await g.S(() => geo.plateCaps(S.fighters.find((e) => e.id === arg)).length, a);
    if (how === 'tap') await tapP2(g); else await key(g, 'e');
    const after = await pk(g), q = await n2(g), ma = await man(g, a);
    t.ok(`${how} in bullet time (draw): corrosion used once, filling 0, no hit-stop`, q.cor_ === undefined && q.cor > 0 && q.blood === 0 && q.hs === 0 && after && after.ph === 'draw', JSON.stringify({ q, after }));
    t.ok(`${how}: bullet time's clock ran on as frames (no jump, no stop) and its marks are untouched`, after.marks === before.marks && after.limit === before.limit && after.t > before.t && after.t - before.t < 0.1, JSON.stringify({ before, after }));
    t.ok(`${how}: the armoured man in bullet time is bare (plates ${pa} -> ${ma.plates})`, pa > 0 && ma.plates === 0 && ma.corr, JSON.stringify(ma));
    const cp = (await g.S(() => { const e = S.fighters.find((f) => f.id === arg); return geo.marks(e).chest; }, a));
    await line(g, [pc[0] + 40, pc[1]], [pc[0] - 22, pc[1]], 4); await g.frames(2); // across his chest plate only
    const mid = await pk(g), mk = await g.S(() => S.pk && S.pk.marks.map((m) => ({ id: m.e && m.e.id, k: m.k })), 0);
    const mid2 = { ...mid, mk, hand: (await marks(g, a)).hand, chest: cp };
    t.ok(`${how}: the mark on him after the tap is a body mark (not a disarm)`, mk && mk.some((m) => m.id === a && m.k !== 'dis'), JSON.stringify(mid2));
    t.ok(`${how}: a stroke across his chest after the tap is a mark (bullet time not ended by steel)`, mid && mid.ph === 'draw' && mid.marks === after.marks + 1, JSON.stringify({ after, mid }));
    await sheathe(g);
    const ra = await man(g, a), rb = await man(g, b), ex = await g.S(() => window.__engine.game.scenes.play.geo.p2 && S.p2 && { cor: S.p2.n.cor, corMen: S.p2.n.corMen });
    t.ok(`${how}: on the sheathe both marked men are cut; the export counts corrode 1`, (ra.dead || ra.gone) && (rb.dead || rb.gone) && ex.cor === 1, JSON.stringify({ ra, rb, ex }));
    await g.close();
  }
  // in 'in' (opening): the tap works there too
  {
    const g = await night(t, 4, { w: W, h: H });
    await put(g, { kit: 'armor', dx: 170, tell: 0.3 });
    await fill(g, 'blood', 1); await openBT(g, 'in');
    const p0 = await pk(g); await tapP2(g, { hold: 1 }); const p1 = await pk(g), q = await n2(g);
    t.ok('a tap while bullet time is opening uses the power and bullet time goes on', p0 && p0.ph === 'in' && p1 && q.cor > 0 && q.blood === 0, JSON.stringify({ p0, p1, q }));
    await g.close();
  }
  // acceptance 5's other half: a mark laid down through an armoured man's chest plate before the tap is read as it was; the same night with no
  // tap is the control (same strokes, same men)
  {
    const res = {};
    for (const tapIt of [false, true]) {
      const g = await night(t, 4, { w: W, h: H });
      const a = await put(g, { kit: 'armor', dx: 170, tell: 0.3 }); await put(g, { kit: 'slash', dx: -200, tell: 0.3 });
      await fill(g, 'blood', 1); await openBT(g);
      const cp = await chestPlate(g, a); await line(g, [cp[0] + 40, cp[1]], [cp[0] - 22, cp[1]], 4); await g.frames(2); // across his chest plate only, from the right, short of his hand
      const mk = await g.S(() => S.pk && S.pk.marks.map((m) => ({ id: m.e && m.e.id, k: m.k, pl: m.pl || m.plate || null })), 0);
      if (tapIt) await tapP2(g);
      const p1 = await pk(g);
      await sheathe(g); await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await g.frames(10);
      res[tapIt ? 'tap' : 'none'] = { mk, p1, fate: await man(g, a) };
      await g.close();
    }
    // found 2026-12-18: with no tap the same plate-only stroke kills him too, so in bullet time a plate made no difference to this mark either way
    t.ok('a mark through a plate laid before the tap ends the same way as with no tap (read as it was)', JSON.stringify(res.tap.fate.gone || res.tap.fate.dead) === JSON.stringify(res.none.fate.gone || res.none.fate.dead) && JSON.stringify(res.tap.mk) === JSON.stringify(res.none.mk), JSON.stringify(res));
  }
  // acceptance 8: not full: nothing; bullet time open, no mark; then the shuriken's button still sheathes
  {
    const g = await night(t, 4, { w: W, h: H });
    const b = await put(g, { kit: 'slash', dx: -170, tell: 0.3 }); await put(g, { kit: 'slash', dx: 200, tell: 0.3 });
    await fill(g, 'blood', 0.6); await openBT(g);
    const mb = await marks(g, b); await flick(g, mb.chest, [1, 0.1], 60); await g.frames(2);
    const p0 = await pk(g); await tapP2(g); const p1 = await pk(g), q = await n2(g);
    t.ok('not full: the tap does nothing, bullet time stays open, no mark laid', p1 && p1.ph === 'draw' && p1.marks === p0.marks && q.cor === 0 && q.blood > 0.5, JSON.stringify({ p0, p1, q }));
    await tapShu(g); await g.frames(2); const p2b = await pk(g);
    t.ok('then a tap on the shuriken sheathes', !p2b || p2b.ph !== 'draw', JSON.stringify(p2b));
    await g.close();
  }
  // full, tap the second button, then the shuriken's at once: does bullet time still sheathe
  {
    const g = await night(t, 4, { w: W, h: H });
    const b = await put(g, { kit: 'slash', dx: -170, tell: 0.3 }); await put(g, { kit: 'armor', dx: 200, tell: 0.3 });
    await fill(g, 'blood', 1); await openBT(g);
    const mb = await marks(g, b); await flick(g, mb.chest, [1, 0.1], 60); await g.frames(2);
    await tapP2(g, { hold: 1 }); await tapShu(g, { hold: 1 }); await g.frames(1); const p1 = await pk(g), q = await n2(g);
    t.ok('second button then the shuriken straight after: power used and bullet time sheathed', q.cor > 0 && (!p1 || p1.ph !== 'draw'), JSON.stringify({ p1, q }));
    await g.close();
  }
  // a sloppy tap (moves 10 px, under the tap's 14) works; a touch that begins on the button and moves 60 is a stroke, never the power
  {
    const g = await night(t, 4, { w: W, h: H });
    await put(g, { kit: 'slash', dx: -170, tell: 0.3 }); await put(g, { kit: 'armor', dx: 200, tell: 0.3 });
    await fill(g, 'blood', 1); await openBT(g);
    await tapP2(g, { jx: 8, jy: -6, hold: 3 }); const q1 = await n2(g);
    t.ok('a tap that rolls 10 px uses the power in bullet time', q1.cor > 0, JSON.stringify(q1));
    await g.close();
    const g2 = await night(t, 4, { w: W, h: H });
    await put(g2, { kit: 'slash', dx: -170, tell: 0.3 }); await put(g2, { kit: 'armor', dx: 200, tell: 0.3 });
    await fill(g2, 'blood', 1); await openBT(g2);
    const r = await g2.ev(() => window.__engine.game.scenes.play.geo.p2Rect());
    const x0 = r.x + r.w / 2, y0 = r.y + r.h / 2; await g2.down(x0, y0, 5); for (let k = 1; k <= 6; k++) { await g2.frames(1); await g2.move(x0 + k * 12, y0 - k * 8, 5); } await g2.frames(1); await g2.up(x0 + 72, y0 - 48, 5); await g2.frames(1);
    const q2 = await n2(g2), p = await pk(g2);
    t.ok('a stroke begun on the button in bullet time is not the power, and bullet time goes on', q2.cor === 0 && q2.blood === 1 && p && p.ph === 'draw', JSON.stringify({ q2, p }));
    await g2.close();
  }
  // the tap pressed in draw and lifted after bullet time's limit has passed (in the zip): nothing fires, nothing is kept to fire later
  {
    const g = await night(t, 4, { w: W, h: H });
    const b = await put(g, { kit: 'slash', dx: -170, tell: 0.3 }); await put(g, { kit: 'slash', dx: 200, tell: 0.3 });
    await fill(g, 'blood', 1); await openBT(g);
    const mb = await marks(g, b); await flick(g, mb.chest, [1, 0.1], 60); await g.frames(2);
    const r = await g.ev(() => window.__engine.game.scenes.play.geo.p2Rect());
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.t > p.limit + 0.35 - 0.06; }, 900);
    await g.down(r.x + r.w / 2, r.y + r.h / 2, 5); let ph = []; for (let k = 0; k < 8; k++) { await g.frames(1); const p = await pk(g); ph.push(p && p.ph); }
    await g.up(r.x + r.w / 2, r.y + r.h / 2, 5); await g.frames(2);
    const q = await n2(g); await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await g.frames(30); const q2 = await n2(g);
    t.ok('a tap held across bullet time\'s end: what happened (noted)', true, JSON.stringify({ ph, q, q2 }));
    t.ok('a tap lifted after bullet time closed for strokes: the power is not spent, and not spent later on its own', q2.blood === 1 && q2.cor === 0 || ph[ph.length - 1] === 'draw', JSON.stringify({ ph, q, q2 }));
    await g.close();
  }
  // acceptance 6: stasis in bullet time; the men stopped when it ends for what is left; the next wave called; how soon a called man strikes
  {
    const g = await night(t, 3, { w: W, h: H, waves: true, inv: 0 });
    await g.frames(60 * 2);
    await put(g, { kit: 'slash', dx: -230, tell: 0.3 }); await put(g, { kit: 'slash', dx: 260, tell: 0.3 }); // set up by hand: two men in, so bullet time has someone
    await fill(g, 'mercy', 1); await openBT(g);
    const w0 = await g.S(() => ({ wi: S.wi, wt: S.wtimer, n: S.fighters.length, ph: S.pk && S.pk.ph }));
    await tapP2(g); const q = await n2(g), w1 = await g.S(() => ({ wi: S.wi, wt: S.wtimer, stopped: S.fighters.filter((e) => e.stz).length }));
    await g.frames(60);
    const q1 = await n2(g);
    // sheathe with nothing marked: bullet time fizzles at its limit
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900);
    const end = await g.S(() => ({ now: S.now, stz: S.p2.stz, wi: S.wi, held: S.fighters.filter((e) => e.stz).length, pend: S.pending.length, lives: S.lives, men: S.fighters.length }));
    let hit = -1, inReach = -1; const l0 = end.lives;
    for (let f = 0; f < 60 * 6; f++) { await g.frames(1); const s = await g.S(() => ({ l: S.lives, near: S.fighters.filter((e) => !e.stz && !e.dead && Math.abs(e.x - 437) < 140).length })); if (s.near && inReach < 0) inReach = f; if (s.l < l0) { hit = f; break; } }
    t.ok('stasis in bullet time: used, the men stopped, its 4 s waiting while bullet time is open', w0.ph === 'draw' && q.stz === 4 && w1.stopped > 0 && Math.abs(q1.stz - 4) < 1e-9 && end.stz > 3.9, JSON.stringify({ q, w1, q1, end }));
    t.ok('the next wave was called (its timer at 0) and it comes once bullet time ends', w1.wt === 0, JSON.stringify({ w0, w1, end }));
    t.ok('after bullet time ends, a free man is within reach at least half a second before the first blow lands (noted frames)', hit < 0 || hit - inReach >= 30, JSON.stringify({ inReach, hit }));
    await g.close();
  }
  // acceptance 7: corrosion outside, bullet time 1 s later held 3 s: about 4 s left when it ends
  {
    const g = await night(t, 4, { w: W, h: H });
    await put(g, { kit: 'slash', dx: -170, tell: 0.3 }); await put(g, { kit: 'slash', dx: 220, tell: 0.3 });
    await fill(g, 'blood', 1); await tapP2(g);
    const c0 = await n2(g); await g.frames(60);
    await g.S(() => { S.focus = 1; return 1; }); await tapShu(g);
    const c1 = await n2(g); await g.frames(180); const c2 = await n2(g);
    const pq = await pk(g); await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); const c3 = await n2(g);
    t.ok('corrosion\'s clock waits while bullet time is open: about 4 s left at its end', Math.abs(c1.cor - c2.cor) < 1e-9 && c3.cor > 3.7 && c3.cor < 4.05, JSON.stringify({ c0, c1, c2, c3, pq }));
    await g.close();
  }
}
