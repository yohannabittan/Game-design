// Verifier v67 (prd-v0.38, acceptance 4 and 5): stasis at its edges. Set up by hand (said at each use): the night with no waves, the mercy path
// full, men placed (and held in a wind-up or a swing), a kunai put in the air, the shuriken filled. The power is used by a real tap.
import { cut } from './_kit.mjs';
import { night, p2, tapP2, tapShu, fill, put, man, marks, flick, cutChest, disarmHand } from './_verify-v67-kit.mjs';

const lives = (g) => g.S(() => S.lives);
export default async function (t) {
  // its end: a blow one frame from landing, a wind-up nearly done, a kunai hanging close and one far; what lands, and when
  {
    const g = await night(t, 4, { inv: 0 });
    await fill(g, 'mercy', 1);
    const a = await put(g, { kit: 'slash', dx: 70 }), b = await put(g, { kit: 'slash', dx: -75 });
    await g.S(() => { const [A, B] = S.fighters.slice(-2); A.state = 'strike'; A.st = 0.05; A.done = false; B.state = 'tell'; B.wt = 0.65; B.st = 0.62; S.shots.push({ x: 437 - 40, y: 262, vx: 330, vy: 0, s: -1, age: 0 }); S.shots.push({ x: 437 + 260, y: 262, vx: -330, vy: 0, s: 1, age: 0 }); return 1; });
    await tapP2(g); await g.frames(1);
    const l0 = await lives(g);
    await g.until(() => window.__engine.game.scenes.play.geo.p2().stz <= 0, 400);
    let first = -1; const st = [];
    for (let f = 0; f < 150; f++) { await g.frames(1); const s = await g.S(() => ({ l: S.lives, a: S.fighters.map((e) => e.state + ':' + (+e.st).toFixed(2)) })); st.push(s.a.join(' ')); if (s.l < l0 && first < 0) first = f; if (first >= 0) break; }
    t.ok('stasis ends: nothing lands on him within 0.5 s (30 frames)', first < 0 || first >= 30, JSON.stringify({ first, at: st[Math.max(0, first)] }));
    t.ok('the far kunai (hanging 260 away) lands after the breath, as it was flying (not before 0.5 s)', first >= 30, JSON.stringify({ first }));
    t.eq('no console errors (its end)', g.errors(), []); await g.close();
  }
  // stopped men struck as always: a hand sends home, a body is cut; each counts, and the night's tallies move
  {
    const g = await night(t, 4);
    await fill(g, 'mercy', 1);
    const a = await put(g, { kit: 'slash', dx: -150 }), b = await put(g, { kit: 'armor', dx: -260, tell: 0.4 }), c = await put(g, { kit: 'throw', dx: 150, tell: 0.05 });
    await tapP2(g); await g.frames(2);
    const t0 = await g.S(() => ({ k: S.kills, d: S.disarms, bal: S.bal }));
    const h = await g.S(() => geo.handW(S.fighters.find((e) => e.id === arg)), a); await cut(g, h, Math.PI / 2 + 0.5, 70); await g.frames(4); await cutChest(g, c); await g.frames(20);
    const ra = await man(g, a), rc = await man(g, c), t1 = await g.S(() => ({ k: S.kills, d: S.disarms, bal: S.bal, m: S.p2.mercy.f }));
    t.ok('a stopped swordsman disarmed runs home and counts; a stopped thrower cut dies and counts; the disarm fills the merciful one again', ra.disarmed && !ra.held && (rc.dead || rc.gone) && t1.d === t0.d + 1 && t1.k === t0.k + 1 && t1.m > 0, JSON.stringify({ ra, rc, t0, t1 }));
    // a stopped armoured man: a stroke on his plate still bounces (stasis takes no armour), and he stays stopped
    const pl = await g.S(() => { const e = S.fighters.find((f) => f.id === arg); return geo.plateCaps(e).map((c) => ({ id: c.id, s: c.s })); }, b);
    const ch = pl.find((p) => p.id === 'chest') || pl[0]; const m = [(ch.s[0] + ch.s[2]) / 2, (ch.s[1] + ch.s[3]) / 2];
    await flick(g, m, [1, 0.1], 60); await g.frames(4);
    const rb = await man(g, b), ex = await g.S(() => S.rn.exp);
    t.ok('a stopped armoured man struck on a plate: the plate takes it, he stays stopped', !rb.dead && rb.held, JSON.stringify({ rb, ex, pl: ch.id }));
    t.eq('no console errors (stopped men struck)', g.errors(), []); await g.close();
  }
  // bullet time in stasis, sheathed: the marked stopped men die or go home on the replay, nobody is left stopped for ever
  {
    const g = await night(t, 4);
    await fill(g, 'mercy', 1); await g.S(() => { S.focus = 1; return 1; });
    const ids = [await put(g, { kit: 'slash', dx: 140, tell: 0.3 }), await put(g, { kit: 'slash', dx: -140, tell: 0.3 }), await put(g, { kit: 'throw', dx: 230, tell: 0.3 })];
    await tapP2(g); await g.frames(3); await tapShu(g);
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const total = await g.S(() => S.pk.total);
    for (const id of ids) { const m = await marks(g, id); await flick(g, m.chest, [1, 0.1], 60); await g.frames(2); }
    const nm = await g.S(() => S.pk && S.pk.marks.length);
    await tapShu(g); await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await g.frames(10);
    const after = await Promise.all(ids.map((id) => man(g, id)));
    t.ok('bullet time in stasis: all three stopped men in it, marked, and gone after the sheathe', total === 3 && nm >= 3 && after.every((m) => m.gone || m.dead), JSON.stringify({ total, nm, after }));
    t.eq('no console errors (bullet time in stasis)', g.errors(), []); await g.close();
  }
  // used again while it lasts: its time starts again; the men who came in since are stopped too; another wave is called
  {
    const g = await night(t, 3, { waves: true, inv: 1e9 });
    await g.frames(60 * 6);
    await fill(g, 'mercy', 1); await tapP2(g); await g.frames(1);
    const a = await g.S(() => ({ wi: S.wi, stopped: S.fighters.filter((e) => e.stz).length, z: S.p2.stz }));
    await g.frames(120);
    const mid = await g.S(() => ({ wi: S.wi, free: S.fighters.filter((e) => !e.stz && !e.dead && e.x > 0 && e.x < 874).length }));
    await fill(g, 'mercy', 1); await tapP2(g); await g.frames(1);
    const b = await g.S(() => ({ wi: S.wi, stopped: S.fighters.filter((e) => e.stz).length, z: S.p2.stz, n: S.p2.n }));
    t.ok('used again in a stasis: its clock back to 4 s, the newcomers stopped now too', b.z > 3.9 && b.stopped >= a.stopped && b.n.stz === 2, JSON.stringify({ a, mid, b }));
    await g.until(() => window.__engine.game.scenes.play.geo.p2().stz <= 0, 400); await g.frames(2);
    const c = await g.S(() => ({ left: S.fighters.filter((e) => e.stz).length, shots: S.shots.filter((k) => k.stz).length }));
    t.ok('when it ends no man or kunai is still marked stopped', c.left === 0 && c.shots === 0, JSON.stringify(c));
    t.eq('no console errors (used twice)', g.errors(), []); await g.close();
  }
  // nights 4, 5 and 6 with their waves, used three times each: men in a leap, on a bough, on a rope or a stair, in the gate's column
  for (const n of [4, 5, 6]) {
    const g = await night(t, n, { waves: true, inv: 1e9 });
    const seen = new Set(); let worst = 0, stuck = 0, errsBefore = 0; const rows = [];
    for (const at of [7, 16, 26]) {
      await g.until(`() => window.__engine.game.scenes.play.state.now >= ${at}`, 60 * 30);
      await fill(g, 'mercy', 1); await tapP2(g); await g.frames(1);
      const s0 = await g.S(() => S.fighters.filter((e) => e.stz && !e.dead).map((e) => [e.id, e.x, e.y, e.state, e.rope ? 'rope' : '', geo.hid(e) ? 'hid' : '']));
      for (const r of s0) seen.add(r[3] + (r[4] ? '/' + r[4] : '') + (r[5] ? '/' + r[5] : ''));
      for (let f = 0; f < 200; f += 10) { await g.frames(10); const s = await g.S(() => S.fighters.filter((e) => e.stz && !e.dead && !e.disarmed).map((e) => [e.id, e.x, e.y])); for (const [id, x, y] of s) { const o = s0.find((q) => q[0] === id); if (o) worst = Math.max(worst, Math.hypot(x - o[1], y - o[2])); } }
      await g.until(() => window.__engine.game.scenes.play.geo.p2().stz <= 0, 400);
      const before = await g.S(() => S.fighters.filter((e) => !e.dead && !e.disarmed).map((e) => [e.id, e.x, e.y, e.state, e.st]));
      await g.frames(150);
      const after = await g.S(() => S.fighters.filter((e) => !e.dead && !e.disarmed).map((e) => [e.id, e.x, e.y, e.state, e.st]));
      const was = new Set(s0.map((r) => r[0]));
      const frozen = after.filter((r) => was.has(r[0]) && before.some((q) => q[0] === r[0] && q[1] === r[1] && q[2] === r[2] && q[3] === r[3] && q[4] === r[4]));
      stuck += frozen.length; rows.push({ at, stopped: s0.length, frozen: frozen.map((r) => r[3]) });
    }
    const pal = n === 6 ? await g.ev(() => window.__engine.game.scenes.play.geo.palace().sigs.length) : null;
    t.ok(`night ${n}: three stases with the waves on: every stopped man held within 1 unit (states seen: ${[...seen].join(', ')})`, worst <= 1, JSON.stringify({ worst, rows }));
    t.ok(`night ${n}: every man stopped is moving again 2.5 s after it ends (none stuck in his pose)`, stuck === 0, JSON.stringify({ rows, pal }));
    t.eq(`night ${n}: no console errors (stasis with the waves)`, g.errors().slice(errsBefore), []); await g.close();
  }
}
