// The verifier's bullet-time checks for v0.4 A3: rings on every weapon hand; the hand wins in either order; a clang ends it at once; nothing
// resolves early; "no blood" only when earned; a man already disarmed is not part of it (v0.32: one arriving mid-way is); and how long it lasts
// once nothing is left to do.
import { run, RX, mid, across } from './_verify-kit.mjs';

const bt = (g) => g.S(() => S.pk ? { ph: S.pk.ph, t: +S.pk.t.toFixed(3), total: S.pk.total, marks: S.pk.marks.map((m) => [m.e.id, m.k]), dead: S.fighters.filter((e) => e.dead).length, dis: S.fighters.filter((e) => e.disarmed).length, rings: S.fighters.filter((e) => e.peak && geo.handW(e)).map((e) => e.id), noBlood: S.noBlood } : { ph: null, noBlood: S.noBlood, dis: S.disarms, kills: S.kills });
async function start(g) { await g.full(); await g.press(RX, 60); await g.until(() => window.__engine.game.scenes.play.state.pk && window.__engine.game.scenes.play.state.pk.ph === 'draw', 60); }
const hand = (g, id) => g.S(() => geo.handW(S.fighters.find((e) => e.id === arg)), id);
// a stroke through a disc at p, across, approaching from above (vertical, 50 long)
const down = (p) => [[p[0], p[1] - 25], [p[0], p[1] + 25]]; // short: a longer chop clangs on the brute's raised club

export default async function (t) {
  // 1. rings on every weapon hand on the roof, and the hand wins in both orders; nothing resolves early
  {
    const g = await run(t);
    const a = await g.put('slash', RX + 150, { still: true }), b = await g.put('brute', RX - 170, { still: true }), c = await g.put('throw', RX + 290, { still: true });
    await g.frames(5); await start(g);
    let s = await bt(g);
    t.ok('in bullet time every fighter on the roof has a weapon hand with a ring', s.rings.length === 3, JSON.stringify(s));
    // a: body first (low, below his hand), then his hand: cut, then upgraded
    const fa = await g.f(a), ha = await hand(g, a);
    const low = [fa.body[0], Math.max(fa.body[1], fa.body[3]) - 12];
    await g.cut([[low[0] - 30, low[1]], [low[0] + 30, low[1]]], 3);
    s = await bt(g); const first = s.marks.find((m) => m[0] === a);
    await g.cut(down(ha), 3);
    s = await bt(g); const then = s.marks.find((m) => m[0] === a);
    t.ok('body then hand: a cut mark upgraded to disarmed', first && first[1] === 'cut' && then && then[1] === 'dis', JSON.stringify({ first, then }));
    // b: hand first, then his body: stays disarmed
    const hb = await hand(g, b), fb = await g.f(b);
    await g.cut(down(hb), 3);
    const lb = [fb.body[0], Math.max(fb.body[1], fb.body[3]) - 12];
    await g.cut([[lb[0] - 30, lb[1]], [lb[0] + 30, lb[1]]], 3);
    s = await bt(g); const mb = s.marks.find((m) => m[0] === b);
    t.ok('hand then body: the disarmed mark is never downgraded', mb && mb[1] === 'dis', JSON.stringify(s.marks));
    t.ok('nothing resolves while bullet time runs', s.ph === 'draw' && s.dead === 0 && s.dis === 0, JSON.stringify(s));
    // c: the ninja's hand too: all three disarmed, nobody cut -> "no blood"
    await g.cut(down(await hand(g, c)), 3);
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900);
    const end = await bt(g);
    t.ok('all three disarmed, nobody cut: no blood, and all run', end.noBlood > 0 && end.dis === 3 && end.kills === 0, JSON.stringify(end));
  }
  // 2. a clang ends it on the frame it happens
  {
    const g = await run(t);
    const a = await g.put('slash', RX + 150, { still: true }); await g.put('throw', RX - 200, { still: true });
    await g.frames(5); await start(g);
    const fa = await g.f(a), m = mid(fa.sw);
    const sp = await g.S(() => [geo.toScreen(arg[0] - 40, arg[1]), geo.toScreen(arg[0] + 10, arg[1])], m);
    await g.down(sp[0].x, sp[0].y); await g.frames(1); await g.move(sp[1].x, sp[1].y);
    const s = await bt(g);
    t.ok('a clang ends bullet time at once (nothing marked: it fizzles)', s.ph === 'fall' || s.ph === null, JSON.stringify(s));
    await g.up(sp[1].x, sp[1].y);
  }
  // 3. one dis + one cut: no "no blood"
  {
    const g = await run(t);
    const a = await g.put('slash', RX + 150, { still: true }), b = await g.put('spear', RX - 170, { still: true }), c = await g.put('armor', RX + 280, { still: true });
    await g.frames(5); await start(g);
    await g.cut(down(await hand(g, a)), 3); await g.cut(down(await hand(g, b)), 3);
    const fc = await g.f(c), lc = [fc.body[0], Math.max(fc.body[1], fc.body[3]) - 4];
    await g.cut([[lc[0] - 2, lc[1] - 60], [lc[0] + 2, lc[1] + 5]], 3); // whatever he is marked, if anything
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900);
    const end = await bt(g);
    t.ok('"no blood" is not shown unless every man on the roof was disarmed', !(end.noBlood > 0) || end.kills === 0 && end.dis === 3, JSON.stringify(end));
  }
  // 4. a man already disarmed and running is not caught, has no ring and doesn't count; v0.32: one who arrives mid-way is
  {
    const g = await run(t);
    const a = await g.put('slash', RX + 120, { still: true }), b = await g.put('throw', RX - 200, { still: true });
    await g.frames(5);
    await g.cut(down(await hand(g, a)), 3); await g.frames(2);
    const fa = await g.f(a);
    t.ok('(setup) the swordsman is disarmed', fa && fa.disarmed, JSON.stringify(fa));
    await g.frames(30); await start(g);
    let s = await bt(g);
    t.ok('a man already running is not part of bullet time: one on the roof, one ring', s.total === 1 && s.rings.length === 1 && s.rings[0] === b, JSON.stringify(s));
    const n = await g.put('heavy', RX + 330); await g.frames(3);
    s = await bt(g);
    t.ok('v0.32 (prd-v0.32 1): a man arriving mid-way is caught: two, two rings', s.total === 2 && s.rings.includes(n), JSON.stringify(s));
  }
  // 5. once everyone is cut, nothing is left to do: how long until the replay?
  for (const kits of [['throw'], ['throw', 'slash', 'brute']]) {
    const g = await run(t);
    const ids = []; for (const [i, k] of kits.entries()) ids.push(await g.put(k, RX + (i % 2 ? -1 : 1) * (150 + 60 * i), { still: true }));
    await g.frames(5); await start(g);
    for (const id of ids) { const f = await g.f(id), l = [f.body[0], Math.max(f.body[1], f.body[3]) - 12]; await g.cut([[l[0] - 30, l[1]], [l[0] + 30, l[1]]], 3); }
    const s0 = await bt(g), t0 = await g.S(() => S.now);
    await g.press(RX, 60); // the player has drawn what they want: a tap sheathes at once (A1d)
    await g.until(() => window.__engine.game.scenes.play.state.pk.ph !== 'draw', 1200);
    const t1 = await g.S(() => S.now);
    t.ok(`${kits.length} on the roof, all cut, none disarmed: a tap and the replay follows within a second (it waited ${(t1 - t0).toFixed(1)} s)`, t1 - t0 < 1 && s0.marks.length === kits.length, JSON.stringify(s0.marks));
  }
}
