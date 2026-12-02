// v0.14.1 (prd-v0.14.1.md): a thrower whose kunai is cut goes home when that stroke ends or about a fifth of a second after the cut, whichever
// comes first, if the stroke has not judged him by then. A thumb left on the glass (or one long drag) no longer keeps him there to throw again.
import { duel, put, shape, mid, into, noLesson } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function night(t, id) {
  const g = await duel(t, { w: 844, h: 390 }); await noLesson(g);
  await P(g, () => { E.save.set('nights', { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'blood', void: 'light' } }, 3: { seals: { fire: 'sword', void: 'wind' } } }); geo.pickNight(arg); E.setScene('play'); return 1; }, id); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
  return g;
}
const winds = (g, id) => P(g, () => { const b = S.fighters.find((f) => f.id === arg); b.state = 'tell'; b.wt = T.attacks.throw.wind; b.st = 0; b.done = false; b.thrown = 0; b.held = false; return 1; }, id);
const kunai = async (g, near) => {
  await g.until((n) => { const k = window.__engine.game.scenes.play.geo.shots()[0]; return k && Math.abs(k.x - 437) < n; }, 300, near);
  return (await P(g, () => geo.shots()))[0];
};
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { disarmed: !!e.disarmed, dead: !!e.dead, state: e.state, thrown: e.thrown } : { gone: true }; }, id);
const snap = (g) => P(g, () => ({ kills: S.kills, home: S.disarms, cut: S.kunaiCut, shots: S.shots.length, calls: geo.calls().map((c) => c.str) }));

export default async function (t) {
  // 1: the thumb stays down after the cut, three seconds; nights 1, 2 and 4
  for (const id of [1, 2, 4]) {
    const g = await night(t, id);
    const m = await put(g, { kit: 'throw', dx: id === 2 ? -230 : 230 }); await winds(g, m);
    const k = await kunai(g, 110);
    const v = await g.ev(([x, y]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(x, y - 30), G.toScreen(x, y + 30)]; }, [k.x, k.y]);
    await g.down(v[0].x, v[0].y);
    for (let i = 1; i <= 3; i++) { await g.frames(1); await g.move(v[0].x, v[0].y + (v[1].y - v[0].y) * i / 3); }
    const c0 = await P(g, () => S.now);
    let home = -1;
    for (let i = 0; i < 180; i++) { // three seconds, thumb resting, a tremor each frame
      await g.frames(1); await g.move(v[1].x + (i % 2), v[1].y);
      if (home < 0 && (await man(g, m)).disarmed) home = (await P(g, () => S.now)) - c0;
    }
    const e = await man(g, m), r = await snap(g);
    t.ok(`night ${id}: thumb held after the cut: running home within a quarter second (${home.toFixed(2)} s)`, home >= 0 && home <= 0.25 + 1 / 30, JSON.stringify({ home, e }));
    t.ok(`night ${id}: he never winds up again, throws nothing more, went home once`, r.cut === 1 && r.home === 1 && r.shots === 0 && (e.gone || (e.disarmed && e.thrown <= 1)), JSON.stringify({ r, e }));
    await g.up(v[1].x, v[1].y); await g.frames(3);
    t.eq(`night ${id}: lifting the thumb changes nothing`, (await snap(g)).home, 1);
    await g.close();
  }
  // 2: one fast stroke through kunai and man: he is judged by it (MARKED on night 1), not sent home
  {
    const g = await night(t, 1);
    const m = await put(g, { kit: 'throw', dx: 230 }); await winds(g, m);
    const k = await kunai(g, 190), body = await shape(g, m, 'body');
    await into(g, [k.x, k.y], mid(body), 25, 4); await g.frames(6);
    const r = await snap(g);
    t.ok('one fast stroke through the kunai and the man: MARKED, not sent home', r.cut === 1 && r.home === 0 && r.calls.includes('MARKED') && r.kills === 1, JSON.stringify(r));
    await g.close();
  }
  // 3: a slow drag: cuts the kunai, pauses longer than the moment, then crosses him as he runs: nothing happens to him
  {
    const g = await night(t, 1);
    const m = await put(g, { kit: 'throw', dx: 230 }); await winds(g, m);
    const k = await kunai(g, 110);
    const v = await g.ev(([x, y]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(x, y - 30), G.toScreen(x, y + 30)]; }, [k.x, k.y]);
    await g.down(v[0].x, v[0].y);
    for (let i = 1; i <= 3; i++) { await g.frames(1); await g.move(v[0].x, v[0].y + (v[1].y - v[0].y) * i / 3); }
    for (let i = 0; i < 30; i++) { await g.frames(1); await g.move(v[1].x + (i % 2), v[1].y); }
    const r0 = await snap(g), e0 = await man(g, m);
    t.ok('slow drag: he is running home after the pause', r0.home === 1 && e0.disarmed, JSON.stringify({ r0, e0 }));
    const body = await shape(g, m, 'body'), c = mid(body);
    const a = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), [c[0] - 70, c[1]]), b = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), [c[0] + 70, c[1]]);
    for (let i = 1; i <= 6; i++) { await g.frames(1); await g.move(a.x + (b.x - a.x) * i / 6, a.y + (b.y - a.y) * i / 6); }
    await g.up(b.x, b.y); await g.frames(3);
    const r1 = await snap(g);
    t.ok('and the drag across him does nothing: no kill, no second count', r1.kills === 0 && r1.home === 1, JSON.stringify(r1));
    await g.close();
  }
}
