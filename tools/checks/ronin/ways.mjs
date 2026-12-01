// v0.4 B, the three ways (prd-v0.4.md, B acceptance 1 to 4): the incense shows the time left and never flashes; when it is out nobody new
// comes and the ones on the roof are let finish; the roof clearing brings the dawn, a lost night the snapped stick; each way is earned by its
// rule and they stack; the seals survive a reload and an old save loads; the moon reddens with each casualty; the ending's words, seals and
// menu button never overlap, at both phone sizes; a tap in the first second does nothing, one after it finishes the ending, then one goes again.
import { duel, put, boot, S } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const ready = (g) => g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.now - S.overAt > window.__engine.game.TUNING.over.wait; }, 1500);
const dawn = (g) => P(g, () => S.dawn && { t: S.dawn.t, lost: S.dawn.lost, ways: S.dawn.ways, top: S.dawn.top, strokes: +S.dawn.strokes.toFixed(3), brushAt: S.dawn.brushAt, readyAt: S.dawn.readyAt, skip: !!S.dawn.skip });
// a night that ends now: the score and kills given, the roof cleared (or the last heart lost)
async function night(g, { score = 0, kills = 0, dis = 0, lost = false }) {
  await P(g, () => { S.score = arg.score; S.kills = arg.kills; S.disarms = arg.dis; S.fighters = []; if (arg.lost) { S.lives = 1; S.inv = 0; } else S.clock = 0.01; return 1; }, { score, kills, dis, lost });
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
    await g.frames(240);
    const n1 = await P(g, () => ({ wi: S.wi, pending: S.pending.length, n: S.fighters.length, over: S.over, ids: S.fighters.map((e) => e.id) }));
    t.ok('the incense out: no new fighters, the ones on the roof stay, the night is not over', n0.n > 0 && !n1.over && n1.wi === n0.wi && n1.pending === 0 && n1.n <= n0.n, JSON.stringify({ n0, n1 }));
    await P(g, () => { S.fighters = []; return 1; }); await g.frames(2);
    const d = await dawn(g);
    t.ok('the roof clear: the night is over and the dawn begins', d && !d.lost && d.ways[0] === 'ronin', JSON.stringify(d));
    const at = await P(g, () => ({ brush: S.dawn.brushAt, bell: T.dawn.bell }));
    t.ok('the dawn moment takes two to three and a half seconds before the brush', at.brush >= 2 && at.brush <= 3.5 && at.bell < 1, JSON.stringify(at));
  }
  // each way by its rule, stacked; the strokes by the score. v0.5 (prd-v0.5.md 2b): the sword saint is 70% of those dealt with disarmed and the
  // samurai's score (was: no casualties); a lost night's ink goes as far as its score (was: one grey stroke)
  const S1 = 7500; // TUNING.ways.samurai
  for (const [what, o, ways, top, strokes] of [
    ['a low score with kills: the ronin only, one stroke', { score: 0, kills: 4 }, ['ronin'], 'ronin', 1],
    // v0.6: night 4 now brushes 道, twelve strokes spread from 0 to 7500 (was 月's four)
    ['half the samurai score with kills: the ronin, six and a half strokes', { score: 3750, kills: 4 }, ['ronin'], 'ronin', 6.5],
    ['just short of the samurai: eleven strokes and a dry twelfth', { score: S1 - 1, kills: 4 }, ['ronin'], 'ronin', 11.999],
    ['the samurai score with kills: the ronin and the samurai, the whole character', { score: S1, kills: 4 }, ['ronin', 'samurai'], 'samurai', 12],
    ['all disarmed, nobody dead, below the score: the ronin only, no saint', { score: S1 - 1, kills: 0, dis: 12 }, ['ronin'], 'ronin', 11.999],
    ['70% disarmed and the samurai score: all three', { score: S1, kills: 3, dis: 7 }, ['ronin', 'samurai', 'saint'], 'saint', 12],
    ['69% disarmed and the samurai score: no saint', { score: S1 + 500, kills: 31, dis: 69 }, ['ronin', 'samurai'], 'samurai', 12],
    ['nobody dealt with at all, the samurai score: no saint', { score: S1 + 500, kills: 0, dis: 0 }, ['ronin', 'samurai'], 'samurai', 12],
    ['the hearts lost with the samurai score: no way, the whole character in ink', { score: S1 + 500, kills: 0, lost: true }, [], 'lost', 12],
    ['the hearts lost above the first threshold: more than one stroke', { score: 3000, kills: 5, lost: true }, [], 'lost', 5.4],
  ]) {
    const g = await duel(t, {});
    const d = await night(g, o);
    t.ok(what, d && JSON.stringify(d.ways) === JSON.stringify(ways) && d.top === top && Math.abs(d.strokes - strokes) < 0.002 && d.lost === !!o.lost, JSON.stringify(d));
  }
  // the seals are kept, the best of them; they survive a reload; an old (v0.3) save loads and keeps its best
  {
    const g = await duel(t, {});
    await night(g, { score: 100, kills: 0 }); await ready(g); await g.tap(422, 120); await g.frames(3);
    await night(g, { score: S1, kills: 3, dis: 9 });
    const seals = await g.ev(() => window.__engine.save.get('nights', {})[4].seals); // v0.6: per night
    t.eq('the best seals stack across nights', seals, { ronin: true, samurai: true, saint: true });
    const stored = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
    t.ok('the save is version 4 (v0.6)', stored.__v === 4, JSON.stringify(stored.__v));
    const g2 = await boot({ slug: 'ronin', w: 844, h: 390, raw: stored });
    t.eq('the seals survive a reload', await g2.ev(() => window.__engine.save.get('nights', {})[4].seals), { ronin: true, samurai: true, saint: true });
    t.eq('no console errors after the reload', g2.errors(), []);
    await g2.close();
    const g3 = await boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 2, data: { best: 2342, bestBT: 4, __muted: true } } });
    const d3 = await g3.ev(() => ({ ...window.__engine.save.data }));
    t.ok('a v0.3 save loads: its best kept, no seals yet, impact frames on', d3.nights[4].best === 2342 && d3.bestBT === 4 && d3.__muted === true && JSON.stringify(d3.nights[4].seals) === '{}' && d3.impact === true, JSON.stringify(d3));
    await g3.frames(60); t.eq('and the menu shows it without an error', g3.errors(), []);
    await g3.close();
  }
  // the moon: pale with no casualties, redder with each, a blood moon at TUNING.moon.full
  {
    const g = await duel(t, {});
    const m = async (k) => P(g, () => { S.kills = arg; return geo.moon(); }, k);
    const [m0, m1, m5, m20, m40] = [await m(0), await m(1), await m(5), await m(20), await m(40)];
    const ch = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    t.ok('the moon is pale with no casualties, and each casualty reddens it, to a full blood moon', m0 === '#fdf0e1' && ch(m1)[1] < ch(m0)[1] && ch(m5)[1] < ch(m1)[1] && m20 === '#c4252e' && m40 === m20, JSON.stringify([m0, m1, m5, m20, m40]));
  }
  // the ending at both phone sizes: nothing overlaps the words, the seals or the menu button; all inside the screen
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    await night(g, { score: S1 + 1, kills: 0, dis: 71 }); await ready(g); await g.frames(2);
    const L = await P(g, () => { const E = window.__engine, r = P.menuRect(E), b = S.dawn.boxes.map((q) => { const a = geo.toScreen(q[0], q[1]), c = geo.toScreen(q[2], q[3]); return [a.x, a.y, c.x, c.y]; }); return { b, menu: [r.x, r.y, r.x + r.w, r.y + r.h], w: E.w, h: E.h }; });
    const all = [...L.b, L.menu], hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    const bad = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (hit(all[i], all[j])) bad.push([i, j]);
    t.ok(`${w}x${h}: the way, the score, the counts, three seals, "tap to go again" and the menu button: none overlap`, L.b.length === 7 && !bad.length, JSON.stringify({ bad, all }));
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
    t.ok('then a tap goes again', await P(g, () => !S.over && !S.dawn && S.clock > 59), '');
  }
}
