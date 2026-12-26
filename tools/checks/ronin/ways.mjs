// v0.4 B, the three ways (prd-v0.4.md, B acceptance 1 to 4): the incense shows the time left and never flashes; when it is out nobody new
// comes and the ones on the roof are let finish; the roof clearing brings the dawn, a lost night the snapped stick; each way is earned by its
// rule and they stack (v0.10: one seal by the balance); the seals survive a reload and an old save loads; the moon follows the balance; the ending's words, seals and
// menu button never overlap, at both phone sizes; a tap in the first second does nothing, one after it finishes the ending, then (v0.11) only "again" goes again.
import { duel, put, boot, S, again } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const ready = (g) => g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.now - S.overAt > window.__engine.game.TUNING.over.wait; }, 1500);
const dawn = (g) => P(g, () => S.dawn && { t: S.dawn.t, lost: S.dawn.lost, ways: S.dawn.ways, top: S.dawn.top, strokes: +S.dawn.strokes.toFixed(3), brushAt: S.dawn.brushAt, readyAt: S.dawn.readyAt, skip: !!S.dawn.skip });
// a night that ends now: the score and kills given, the roof cleared (or the last heart lost)
async function night(g, { score = 0, kills = 0, dis = 0, bal = 0, lost = false, deep = 1, clock = null }) { // v0.10: bal, the night's number, decides the seal, as deep as the seals held open (deep)
  await P(g, () => { S.score = arg.score; S.kills = arg.kills; S.disarms = arg.dis; S.bal = arg.bal; S.deep = { fire: arg.deep, void: arg.deep }; S.fighters = []; if (arg.clock != null) S.clock = arg.clock; if (arg.lost) { S.lives = 1; S.inv = 0; } else S.clock = 0.01; return 1; }, { score, kills, dis, bal, lost, deep, clock });
  if (lost) { await put(g, { kit: 'slash', dx: 70, tell: 0.999 }); await P(g, () => { S.fighters[0].wt = 0.2; S.fighters[0].st = 0.2; return 1; }); }
  await g.until(() => window.__engine.game.scenes.play.state.over, 120);
  return dawn(g);
}

export default async function (t) {
  // the incense: its length is the time left; in the last seconds its ember pulses slowly, never a flash
  {
    const g = await duel(t, { w: 667, h: 375 });
    const len = async (c) => { await P(g, () => { S.clock = arg; return 1; }, c); await g.frames(1); return P(g, () => geo.incense()); };
    const a = await len(60), b = await len(30), c = await len(3);
    t.ok('667x375: the stick is full at the start of the night, half at 30 s, a stub near the end', Math.abs(a.len - 160) < 1 && Math.abs(b.len - 80) < 1 && c.len < 10 && c.len > 0, JSON.stringify([a.len, b.len, c.len]));
    const gl = []; await P(g, () => { S.clock = 9.5; return 1; });
    for (let i = 0; i < 150; i++) { await g.frames(1); gl.push((await P(g, () => geo.incense())).glow); }
    const jump = Math.max(...gl.slice(1).map((v, i) => Math.abs(v - gl[i]))), span = Math.max(...gl) - Math.min(...gl);
    t.ok('in the last ten seconds the ember pulses (it brightens and dims) but never jumps from one frame to the next', span > 0.1 && jump < 0.03, JSON.stringify({ span, jump }));
  }
  // out, with a fighter on the roof: nobody new comes, the night waits for him; when he is gone, the dawn
  {
    const g = await duel(t, { waves: true });
    await g.frames(200);
    await P(g, () => { S.clock = 0.02; S.inv = 99; return 1; }); await g.frames(5);
    const n0 = await P(g, () => ({ wi: S.wi, pending: S.pending.length, n: S.fighters.length, over: S.over }));
    // v0.25: a thrower who has thrown leaves, so the roof may empty by itself; the rule that holds is that the night never ends over a standing man
    let bad = 0, grew = 0, n1 = n0;
    for (let i = 0; i < 48 && !n1.over; i++) { await g.frames(5); const q = await P(g, () => ({ wi: S.wi, pending: S.pending.length, n: S.fighters.length, over: S.over })); if (q.n > n1.n) grew++; if (q.over && q.n > 0) bad++; n1 = q; }
    t.ok('the incense out: no new fighters, and the night is not over while a man is on the roof', n0.n > 0 && !n0.over && !bad && !grew && n1.wi === n0.wi && n1.pending === 0, JSON.stringify({ n0, n1 }));
    await P(g, () => { S.fighters = []; return 1; }); await g.frames(2);
    const d = await dawn(g);
    t.ok('the roof clear: the night is over and the dawn begins', d && !d.lost && d.ways[0] === 'earth', JSON.stringify(d));
    const at = await P(g, () => ({ brush: S.dawn.brushAt, bell: T.dawn.bell }));
    t.ok('the dawn moment takes two to three and a half seconds before the brush', at.brush >= 2 && at.brush <= 3.5 && at.bell < 1, JSON.stringify(at));
  }
  // v0.10: one seal a night, by the balance at dawn against night 4's numbers (v0.27: red 20, 45, 80; white 30, 65, 105; nothing locked, so
  // the seals held no longer cap it: changed to the new truth); a cleared night
  // brushed whole whatever the score; a lost night none, brushed as far as the night got (was: the ways stacked by the score and the share disarmed)
  for (const [what, o, ways, top, strokes] of [
    ['cleared with score 0, the balance at +4: earth, the whole character', { score: 0, kills: 4, bal: 4 }, ['earth'], 'ronin', 12],
    ['+29, one short of 30: earth', { score: 10, dis: 10, bal: 29 }, ['earth'], 'ronin', 12],
    ['+30: wind, the character white', { score: 0, dis: 10, bal: 30 }, ['wind'], 'saint', 12],
    ['-19: earth', { kills: 10, bal: -19 }, ['earth'], 'ronin', 12],
    ['-30: sword, the character red', { kills: 30, bal: -30 }, ['sword'], 'red', 12],
    ['-45: blood, the samurai\'s change', { kills: 23, bal: -45, deep: 2 }, ['blood'], 'samurai', 12],
    ['-80: fire', { kills: 40, bal: -80, deep: 3 }, ['fire'], 'samurai', 12],
    ['+65: light, the sword saint\'s change', { dis: 33, bal: 65 }, ['light'], 'saint', 12],
    ['+105: void', { dis: 53, bal: 105 }, ['void'], 'saint', 12],
    ['the hearts lost at -30 at once: no seal, one stroke', { score: 9000, kills: 15, bal: -30, lost: true }, [], 'lost', 1],
    ['the hearts lost half way through the night: six and a half strokes', { score: 0, kills: 5, lost: true, clock: 30 }, [], 'lost', 6.5],
  ]) {
    const g = await duel(t, {});
    const d = await night(g, o);
    t.ok(what, d && JSON.stringify(d.ways) === JSON.stringify(ways) && d.top === top && Math.abs(d.strokes - strokes) < (o.clock ? 0.05 : 0.002) && d.lost === !!o.lost, JSON.stringify(d));
  }
  // the seals are kept, the best of them; they survive a reload; an old (v0.3) save loads and keeps its best
  {
    const g = await duel(t, {});
    await night(g, { score: 100, kills: 0 }); await ready(g); await again(g); await g.frames(3); // v0.11: the dawn's "again"
    await night(g, { score: 7500, dis: 17, bal: 34 }); await ready(g); await again(g); await g.frames(3); // v0.27: wind is 30 on night 4 (was 20)
    await night(g, { score: 10, kills: 12, bal: -24 });
    const seals = await g.ev(() => window.__engine.save.get('nights', {})[4].seals); // v0.6: per night
    t.eq('the seals fill the night\'s three places across plays: earth, wind, sword', seals, { earth: 'earth', void: 'wind', fire: 'sword' });
    const stored = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
    t.ok('the save is version 15 (v0.10; v0.12 B: 7, the dawn scene seen; v0.13: 8, the road; v0.15: 9, the story seen; v0.16: 10, the scrolls\' glows; v0.19: 11, the marks; v0.29: 12, the smith; v0.30: 13, the duel; v0.44: 14, the friends\' answers; v0.45, the readings)', stored.__v === 15, JSON.stringify(stored.__v));
    const g2 = await boot({ slug: 'ronin', w: 844, h: 390, raw: stored });
    t.eq('the seals survive a reload', await g2.ev(() => window.__engine.save.get('nights', {})[4].seals), { earth: 'earth', void: 'wind', fire: 'sword' });
    t.eq('no console errors after the reload', g2.errors(), []);
    await g2.close();
    const g3 = await boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 2, data: { best: 2342, bestBT: 4, __muted: true } } });
    const d3 = await g3.ev(() => ({ ...window.__engine.save.data }));
    t.ok('a v0.3 save loads: its best kept, no seals yet, impact frames on', d3.nights[4].best === 2342 && d3.bestBT === 4 && d3.__muted === true && JSON.stringify(d3.nights[4].seals) === '{}' && d3.impact === true, JSON.stringify(d3));
    await g3.frames(60); t.eq('and the menu shows it without an error', g3.errors(), []);
    await g3.close();
  }
  // the moon (v0.10): it follows the fire side, pale at 0 and toward void, warmer through two steps, a blood moon at the third (every level open)
  {
    const g = await duel(t, {});
    const m = async (b) => { await P(g, () => { S.bal = arg; S.deep = { fire: 3, void: 3 }; return 1; }, b); await g.frames(150); return P(g, () => geo.moon()); };
    const [m0, m1, m2, m3, mw] = [await m(0), await m(-20), await m(-45), await m(-80), await m(80)];
    const ch = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    t.ok('the moon is pale at 0 and toward void, warmer at each step toward fire, a blood moon at the third', m0 === '#fdf0e1' && mw === m0 && ch(m1)[2] < ch(m0)[2] && ch(m2)[2] < ch(m1)[2] && m3 === '#c4252e', JSON.stringify([m0, m1, m2, m3, mw]));
  }
  // the ending at both phone sizes: nothing overlaps the words, the seals or the menu button; all inside the screen
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    await night(g, { score: 7501, kills: 0, dis: 71, bal: 34 }); await ready(g); await g.frames(2); // v0.27: wind, as the cap made 142 before (now 142 is void, with its first-time line)
    const L = await P(g, () => { const E = window.__engine, r = P.menuRect(E), a = P.againRect(E), b = S.dawn.boxes.map((q) => { const a = geo.toScreen(q[0], q[1]), c = geo.toScreen(q[2], q[3]); return [a.x, a.y, c.x, c.y]; }); return { b, menu: [r.x, r.y, r.x + r.w, r.y + r.h], again: [a.x, a.y, a.x + a.w, a.y + a.h], w: E.w, h: E.h }; });
    const all = [...L.b, L.menu, L.again], hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    const bad = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (hit(all[i], all[j])) bad.push([i, j]);
    t.ok(`${w}x${h}: the way by its seal, the counts, the seal, its name (v0.11), and the again and journey buttons: none overlap`, L.b.length === 4 && !bad.length, JSON.stringify({ bad, all }));
    t.ok(`${w}x${h}: and all are on the screen`, all.every((q) => q[0] >= 0 && q[1] >= 0 && q[2] <= L.w && q[3] <= L.h), JSON.stringify(all));
  }
  // taps: none in the first second; one after it finishes the ending at once; then one goes again
  {
    const g = await duel(t, {});
    await night(g, { score: 500, kills: 2 });
    await g.frames(20); await g.tap(422, 120); await g.frames(2);
    const a = await dawn(g);
    t.ok('a tap in the first second neither skips nor goes again', a && !a.skip && a.t < 1 && (await P(g, () => S.over)), JSON.stringify(a));
    await g.frames(50); await g.stroke(300, 120, [[0, 0, 0], [3, 200, 20]]);
    t.ok('a stroke after it does not skip', !(await dawn(g)).skip, '');
    await g.tap(422, 120); await g.frames(2);
    const b = await dawn(g);
    t.ok('a tap after it finishes the ending at once', b.skip && b.t >= b.readyAt && (await P(g, () => S.over)), JSON.stringify(b));
    await ready(g); await g.tap(422, 120); await g.frames(2);
    t.ok('then a tap that is not on a button does nothing (v0.11)', await P(g, () => S.over && !!S.dawn), '');
    await again(g);
    t.ok('and "again" goes again', await P(g, () => !S.over && !S.dawn && S.clock > 59), '');
  }
}
