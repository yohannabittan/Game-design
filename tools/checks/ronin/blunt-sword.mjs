// Verifier v60 (prd-v0.32 item 7, acceptance 11 and 12): the practice sword (w0) cuts nobody, by every road a stroke takes to a kill, and
// everything else still works. Real strokes and taps through the input path; the katana (e1) is the control.
// Set up directly (and said here): the save (lessonDone, lines seen, nights 1 to 4 sealed so w0 is open, wear.sword), the night picked
// (geo.pickNight), the waves off, the men placed (_kit.put), his hearts held (S.inv), the shuriken set (S.focus), and for VOID the power given
// (S.pw.at.void, as reaching it would); for the dawn, the incense put out (S.clock) once three men are disarmed.
import { put, tapShu } from './_kit.mjs';

const ALL = { 1: { seals: { void: 'void', earth: 'earth' } }, 2: { seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 3: { seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 4: { seals: { void: 'void', earth: 'earth', fire: 'fire' } } };
const save = (wear) => ({ __v: 13, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4, 5], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 2, nights: ALL, wear: { sword: wear }, duels: {}, duelSeen: [] } });
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, G = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function line(g, pts, fr = 4, hold = 0) {
  const S = []; for (const p of pts) S.push(await P(g, () => G.toScreen(arg[0], arg[1]), p));
  const per = Math.max(1, Math.round(fr / (pts.length - 1))), keys = [[0, 0, 0]];
  for (let i = 1; i < pts.length; i++) keys.push([per * i, S[i].x - S[0].x, S[i].y - S[0].y]);
  if (hold) keys.push([keys.at(-1)[0] + hold, keys.at(-1)[1], keys.at(-1)[2]]);
  await g.stroke(S[0].x, S[0].y, keys);
}
async function night(g, id) {
  await P(g, () => { G.pickNight(arg); E.setScene('play'); return 1; }, id);
  await g.until(() => !!window.__engine.game.scenes.play.state, 300); await g.frames(2);
  await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.inv = 999; return 1; });
}
const st = (g) => P(g, () => ({ kills: S.kills, disarms: S.disarms, score: S.score, bal: G.balance().bal, focus: +S.focus.toFixed(3), dead: S.fighters.filter((e) => e.dead).length, home: S.fighters.filter((e) => e.disarmed).length }));
const body = (g, id) => P(g, () => { const e = S.fighters.find((q) => q.id === arg); const m = G.marks(e); return { b: G.bodySeg(e), head: m.head, chest: m.chest, hand: m.hand }; }, id);
const clear = (g) => P(g, () => { S.fighters = []; S.halves = []; S.rn.exp = 0; S.inv = 999; return 1; });
// across his body below the chest, from the side away from his hand (no steel, no hand on the way)
async function bodyStroke(g, id, at = 'chest') {
  const q = await body(g, id), p = at === 'head' ? q.head : at === 'low' ? [(q.b[0] * 0.3 + q.b[2] * 0.7), (q.b[1] * 0.3 + q.b[3] * 0.7)] : q.chest;
  const away = Math.sign(p[0] - q.hand[0]) || 1;
  await line(g, [[p[0] + away * 45, p[1] - 30], [p[0] - away * 6, p[1] + 4]], 4); await g.frames(8);
}

export default async function (t) {
  const w = 874, h = 402, res = {};
  for (const sw of ['w0', 'e1']) {
    const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw: save(sw) });
    await P(g, () => { E.setScene('journey'); return 1; }); await g.until((s) => window.__engine.game.scenes.play.geo.art().kat.ok, 600, sw);
    await night(g, 2);
    await P(g, () => { S.focus = 0.5; return 1; });
    const s0 = await st(g);
    // ten men in a row: a stroke through the body of each, every other one through the head instead
    for (let i = 0; i < 10; i++) { await clear(g); const id = await put(g, { kit: i % 3 === 2 ? 'throw' : 'slash', dx: (i % 2 ? -1 : 1) * (120 + i * 8) }); await g.frames(2); await bodyStroke(g, id, i % 2 ? 'head' : 'low'); }
    const s1 = await st(g);
    // one stroke through three men standing close
    await clear(g); const ids = [await put(g, { kit: 'slash', dx: 110 }), await put(g, { kit: 'slash', dx: 150 }), await put(g, { kit: 'throw', dx: 190 })]; await g.frames(2);
    const b1 = await body(g, ids[0]), b3 = await body(g, ids[2]);
    await line(g, [[b1.chest[0] - 50, b1.chest[1] + 25], [b3.chest[0] + 30, b3.chest[1] + 30]], 6); await g.frames(8);
    const s2 = await st(g);
    // a graze: the thumb runs along just past his back and pauses there (the halo is settled by the pause), then lifts
    await clear(g); const gz = await put(g, { kit: 'slash', dx: 140 }); await g.frames(2);
    const bz = await body(g, gz); const sd = await P(g, () => { const e = S.fighters.find((q) => q.id === arg); return G.marks(e).sd; }, gz);
    await line(g, [[bz.chest[0] + 60, bz.chest[1] - 60], [bz.chest[0] + 22, bz.chest[1] - 8]], 4, 14); await g.frames(8);
    const s3 = await st(g);
    // a hand: disarmed, +1 sent home
    await clear(g); const hd = await put(g, { kit: 'slash', dx: 140 }); await g.frames(2); const bh = await body(g, hd);
    await line(g, [[bh.hand[0] + 10, bh.hand[1] - 45], [bh.hand[0] - 3, bh.hand[1] + 12]], 4); await g.frames(8);
    const s4 = await st(g);
    // bullet time: one line across three bodies, then a touch on one hand
    await clear(g); const bt = [await put(g, { kit: 'slash', dx: 120 }), await put(g, { kit: 'slash', dx: -130 }), await put(g, { kit: 'throw', dx: 200 })]; await g.frames(2);
    await P(g, () => { S.focus = 1; return 1; }); await tapShu(g); // v0.37: the shuriken is the button
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.pk && S.pk.ph === 'draw'; }, 120);
    const q = []; for (const id of bt) q.push(await body(g, id));
    // re-aimed by the v0.32.1 builder (prd-v0.32.1 acceptance): at 0.7 of the way from hip to eye this line ran within a swordsman's hand disc
    // and marked hands; low on the body, by the hips, it crosses bodies only
    const lowY = (b) => b.b[1] * 0.85 + b.b[3] * 0.15, lowX = (b) => b.b[0] * 0.85 + b.b[2] * 0.15;
    await line(g, [[lowX(q[1]) - 30, lowY(q[1])], [lowX(q[1]) + 10, lowY(q[1]) + 2], [lowX(q[0]) - 10, lowY(q[0])], [lowX(q[0]) + 10, lowY(q[0])], [lowX(q[2]) - 10, lowY(q[2])], [lowX(q[2]) + 25, lowY(q[2])]], 10); await g.frames(2);
    const m1 = await P(g, () => S.pk ? S.pk.marks.map((m) => m.k) : 'ended');
    const hq = q[0].hand; await line(g, [[hq[0] + 10, hq[1] - 40], [hq[0] - 3, hq[1] + 10]], 4); await g.frames(2);
    const m2 = await P(g, () => S.pk ? S.pk.marks.map((m) => m.k) : 'ended');
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await g.frames(10);
    const s5 = await st(g);
    // VOID given: a body sends him home
    await clear(g); await P(g, () => { S.pw.at.void = S.now; return 1; }); const vd = await put(g, { kit: 'slash', dx: 140 }); await g.frames(2); await bodyStroke(g, vd, 'low');
    const s6 = await st(g); await P(g, () => { delete S.pw.at.void; return 1; });
    res[sw] = { s0, s1, s2, s3, s4, m1, m2, s5, s6 };
    // the dawn: three disarmed, nobody killed (a fresh night 2)
    await night(g, 2);
    for (let i = 0; i < 3; i++) { await clear(g); const id = await put(g, { kit: 'slash', dx: i % 2 ? -140 : 140 }); await g.frames(2); const b = await body(g, id); await line(g, [[b.hand[0] + 10, b.hand[1] - 45], [b.hand[0] - 3, b.hand[1] + 12]], 4); await g.frames(30); }
    await P(g, () => { S.clock = 0.05; S.inv = 0; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.marks; }, 1800);
    res[sw].dawn = await P(g, () => ({ kills: S.kills, disarms: S.disarms, marks: S.dawn && S.dawn.marks, struck: !!S.struck }));
    await g.close();
  }
  const W = res.w0, K = res.e1;
  t.ok(`w0: ten men struck through body or head: none killed, number and score unchanged, nothing lost from the shuriken (${JSON.stringify([W.s0, W.s1])})`, W.s1.kills === 0 && W.s1.dead === 0 && W.s1.bal === W.s0.bal && W.s1.score === W.s0.score && W.s1.focus >= W.s0.focus, JSON.stringify([W.s0, W.s1]));
  t.ok(`e1: the same ten strokes kill (control: ${K.s1.kills})`, K.s1.kills >= 8, JSON.stringify(K.s1));
  t.ok(`w0: one stroke through three men kills none`, W.s2.kills === 0, JSON.stringify(W.s2));
  t.ok(`e1: the same stroke kills (control ${K.s2.kills - K.s1.kills})`, K.s2.kills - K.s1.kills >= 2, JSON.stringify([K.s1, K.s2]));
  t.ok(`w0: a paused graze kills none (control e1 kills ${K.s3.kills - K.s2.kills})`, W.s3.kills === 0, JSON.stringify(W.s3));
  t.ok(`w0: a stroke on a hand sends him home (+1)`, W.s4.disarms === W.s3.disarms + 1, JSON.stringify([W.s3, W.s4]));
  t.ok(`w0: in bullet time a line across three bodies marks none, then a hand marks one (${JSON.stringify([W.m1, W.m2])}; e1 ${JSON.stringify([K.m1, K.m2])})`, Array.isArray(W.m1) && W.m1.length === 0 && Array.isArray(W.m2) && W.m2.length === 1 && W.m2[0] === 'dis', JSON.stringify([W.m1, W.m2]));
  t.ok(`w0: after that bullet time nobody is dead`, W.s5.kills === 0, JSON.stringify(W.s5));
  t.ok(`w0 at VOID: a body sends him home, as with any sword (w0 ${W.s6.disarms - W.s5.disarms}, e1 ${K.s6.disarms - K.s5.disarms})`, W.s6.disarms === W.s5.disarms + 1 && W.s6.kills === 0, JSON.stringify([W.s5, W.s6]));
  t.ok(`w0: a night won with nobody killed shows no BLOODLESS (${JSON.stringify(W.dawn)})`, Array.isArray(W.dawn.marks) && !W.dawn.marks.includes('bloodless'), JSON.stringify(W.dawn));
  t.ok(`e1: the same night shows BLOODLESS (${JSON.stringify(K.dawn)})`, Array.isArray(K.dawn.marks) && K.dawn.marks.includes('bloodless'), JSON.stringify(K.dawn));
}
