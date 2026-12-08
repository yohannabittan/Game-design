// Verifier, ronin-v53 (prd-v0.27): a level crossed part-way through one act. One stroke through two men whose first act crosses FIRE or
// VOID must judge the second man by the new rule; a bullet-time replay whose earlier mark crosses must read the later marks by it; a kunai cut
// from the air at FIRE and at VOID moves the number the right way (never up at FIRE, never down at VOID).
// Set up directly (and said here): the save (lessonDone), night 2 picked, the waves off, his invulnerability, the night's number set one act
// short of the threshold, the men placed and held, the shuriken filled, a thrower let go to throw. The line of each stroke is found from the
// men's paintings (where their bodies, hands and steel are); every act is a real stroke through the input path.
import { duel, put } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const night = async (g, id = 2) => {
  await P(g, () => { E.save.set('lessonDone', true); geo.pickNight(arg); E.setScene('play'); return 1; }, id); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
};
const st = (g) => P(g, () => ({ bal: S.bal, level: geo.balance().level, kills: S.kills, home: S.disarms, halves: S.halves.length, on: geo.power().on, calls: geo.calls().map((c) => c.kind) }));
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { dead: !!e.dead, home: !!e.disarmed && !e.left, left: !!e.left, state: e.state } : 'gone'; }, id);
const fell = (m) => m === 'gone' || m.dead;
// one touch through stage points (the legs between them), a few frames a leg, then lifted
const path = async (g, pts, per = 3) => { const v = await P(g, () => arg.map((q) => geo.toScreen(q[0], q[1])), pts); const keys = [[0, 0, 0]]; let f = 0;
  for (let i = 1; i < v.length; i++) { f += per; keys.push([f, v[i].x - v[0].x, v[i].y - v[0].y]); } keys.push([f + 3, v[v.length - 1].x - v[0].x, v[v.length - 1].y - v[0].y]); await g.stroke(v[0].x, v[0].y, keys); await g.frames(4); };
// the legs of a clean stroke on one man: across his chest (body), or steeply down through his hand (as the builder's hand strokes), and where it starts high above
const legs = (g, id, k) => P(g, () => { const e = S.fighters.find((f) => f.id === arg.id); if (arg.k === 'body') { const c = geo.marks(e).chest, sd = e.x < 437 ? -1 : 1; return [[c[0] + sd * 50, c[1] - 8], [c[0] - sd * 50, c[1] + 8]]; }
  const h = geo.handW(e), a = Math.PI / 2 + (e.x < 437 ? 0.5 : -0.5), u = [Math.cos(a), Math.sin(a)]; return [[h[0] - u[0] * 35, h[1] - u[1] * 35], [h[0] + u[0] * 35, h[1] + u[1] * 35]]; }, { id, k });
// one stroke: man a's legs, up over everyone's heads, across, and down into man b's legs
const through = async (g, a, ka, b, kb) => { const A = await legs(g, a, ka), B = await legs(g, b, kb); await path(g, [A[0], A[1], [A[1][0], 30], [B[0][0], 30], B[0], B[1]]); };
const bt = async (g, fn) => { await P(g, () => { S.focus = 1; return 1; }); const c = await P(g, () => geo.toScreen(437, 110)); await g.tap(c.x, c.y);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.pk && S.pk.ph === 'draw'; }, 60); await fn(); await g.frames(2); await g.tap(c.x, c.y);
  await g.until(() => !window.__engine.game.scenes.play.state.pk, 240); await g.frames(4); };

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    // 1: FIRE crossed by the first man of one stroke: the second man's hand, met after, must fell him (not send him home, not +2)
    await night(g, 2);
    let A = await put(g, { kit: 'throw', dx: -110, tell: 0.05 }), B = await put(g, { kit: 'slash', dx: 120 });
    await P(g, () => { S.bal = -64; return 1; }); await g.frames(2);
    await through(g, A, 'body', B, 'hand');
    let s = await st(g);
    t.ok(`${w}x${h}: one stroke, a body at -64 then a hand: FIRE reached by the first, the second man felled by his hand (-1), nobody home, the number never up`,
      s.on.fire && fell(await man(g, A)) && fell(await man(g, B)) && s.home === 0 && s.bal === -66, JSON.stringify({ s, a: await man(g, A), b: await man(g, B) }));
    // 2: VOID crossed by the first man's hand: the second man's body, met after, must send him home (+2), nobody falls
    await night(g, 2);
    A = await put(g, { kit: 'slash', dx: -110 }); B = await put(g, { kit: 'throw', dx: 120, tell: 0.05 });
    await P(g, () => { S.bal = 84; return 1; }); await g.frames(2);
    await through(g, A, 'hand', B, 'body');
    s = await st(g);
    t.ok(`${w}x${h}: one stroke, a hand at 84 then a body: VOID reached by the first, the second sent home (+2), nobody fell, no blood`,
      s.on.void && (await man(g, A)).home && (await man(g, B)).home && s.kills === 0 && s.bal === 88 && s.halves === 0, JSON.stringify({ s, a: await man(g, A), b: await man(g, B) }));
    // 3: bullet time, FIRE crossed part-way through the replay: a body marked first (-64 to -65), a hand marked after: he must fall, not go home
    await night(g, 2);
    A = await put(g, { kit: 'throw', dx: 120, tell: 0.05 }); B = await put(g, { kit: 'slash', dx: -120 });
    await P(g, () => { S.bal = -64; return 1; }); await g.frames(2);
    const body = async (id) => { const m = await P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id); const v = await P(g, () => [geo.toScreen(arg[0] - 50, arg[1] - 8), geo.toScreen(arg[0] + 50, arg[1] + 8)], m); await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [5, v[1].x - v[0].x, v[1].y - v[0].y], [7, v[1].x - v[0].x, v[1].y - v[0].y]]); await g.frames(2); };
    const hand = async (id, dx) => { const hd = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id), a = Math.PI / 2 + (dx < 0 ? 0.5 : -0.5); const v = await P(g, () => [geo.toScreen(arg.h[0] - Math.cos(arg.a) * 35, arg.h[1] - Math.sin(arg.a) * 35), geo.toScreen(arg.h[0] + Math.cos(arg.a) * 35, arg.h[1] + Math.sin(arg.a) * 35)], { h: hd, a }); await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [5, v[1].x - v[0].x, v[1].y - v[0].y], [7, v[1].x - v[0].x, v[1].y - v[0].y]]); await g.frames(2); };
    await bt(g, async () => { await body(A); await hand(B, -120); });
    s = await st(g);
    t.ok(`${w}x${h}: bullet time at -64, a body marked then a hand: the replay crosses FIRE at the first, the hand's mark falls the second (no one home, the number never up)`,
      s.on.fire && fell(await man(g, A)) && fell(await man(g, B)) && s.home === 0 && s.bal < -65, JSON.stringify({ s, a: await man(g, A), b: await man(g, B) }));
    // control: the same marks the other way round (the hand first, at -64): the hand sends him home, no FIRE
    await night(g, 2);
    A = await put(g, { kit: 'throw', dx: 120, tell: 0.05 }); B = await put(g, { kit: 'slash', dx: -120 });
    await P(g, () => { S.bal = -64; return 1; }); await g.frames(2);
    await bt(g, async () => { await hand(B, -120); await body(A); });
    s = await st(g);
    t.ok(`${w}x${h}: control: the hand marked first, then the body: he goes home, the other falls, no FIRE`, !s.on.fire && (await man(g, B)).home && fell(await man(g, A)), JSON.stringify(s));
    // 4: bullet time, VOID crossed part-way: a hand marked first (84 to 86), a body marked after: he must go home, nobody falls
    await night(g, 2);
    A = await put(g, { kit: 'slash', dx: -120 }); B = await put(g, { kit: 'throw', dx: 120, tell: 0.05 });
    await P(g, () => { S.bal = 84; return 1; }); await g.frames(2);
    await bt(g, async () => { await hand(A, -120); await body(B); });
    s = await st(g);
    t.ok(`${w}x${h}: bullet time at 84, a hand marked then a body: the replay crosses VOID at the first, the body's mark sends the second home, nobody falls`,
      s.on.void && (await man(g, A)).home && (await man(g, B)).home && s.kills === 0 && s.bal >= 88, JSON.stringify({ s, a: await man(g, A), b: await man(g, B) }));
    // 5: a kunai cut from the air at FIRE: the number does not rise, the thrower leaves (not sent home)
    for (const [bal, pw] of [[-64, 'fire'], [84, 'void']]) {
      await night(g, 2);
      const X = await put(g, { kit: 'throw', dx: pw === 'fire' ? 110 : -110, tell: 0.05 }), Y = await put(g, { kit: 'throw', dx: pw === 'fire' ? -200 : 200, tell: 0.05 });
      await P(g, () => { S.bal = arg; return 1; }, bal);
      if (pw === 'fire') await body(X); else await hand(X, -110);
      const s0 = await st(g), k0 = await P(g, () => S.kunaiCut);
      await P(g, () => { const e = S.fighters.find((f) => f.id === arg); e.held = false; e.st = e.wt - 0.02; return 1; }, Y);
      await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 60); await g.frames(6);
      const k = await P(g, () => geo.shots()[0]);
      if (k) { const v = await P(g, () => [geo.toScreen(arg.x, arg.y - 40), geo.toScreen(arg.x, arg.y + 40)], k); await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [3, 0, v[1].y - v[0].y], [6, 0, v[1].y - v[0].y]]); }
      await g.frames(30);
      const s1 = await st(g), y = await man(g, Y);
      t.ok(`${w}x${h}: at ${pw.toUpperCase()} a kunai cut from the air: it is cut (a parry), the number ${pw === 'fire' ? 'does not rise' : 'does not fall'}, ${pw === 'fire' ? 'its thrower leaves, not sent home' : 'its thrower goes home'}`,
        s0.on[pw] && !!k && (await P(g, () => S.kunaiCut)) === k0 + 1 && (pw === 'fire' ? s1.bal === s0.bal && y.left && s1.home === s0.home : s1.bal >= s0.bal && y.home && s1.home === s0.home + 1), JSON.stringify({ s0, s1, k, y }));
    }
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }
}
