// v0.11.3 (prd-v0.11.3.md): a stroke that cuts a thrower's kunai AND reaches him judges him as it did before: he is cut (or marked in bullet
// time and cut when it settles), with PARRY for the kunai; he goes home only when that stroke did nothing else to him.
import { duel, put, shape, mid, into, tapStage, noLesson } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function night(t, w = 844, h = 390) {
  const g = await duel(t, { w, h }); await noLesson(g);
  await P(g, () => { E.save.set('nights', { 1: { seals: { fire: 'fire', void: 'void' } } }); geo.pickNight(1); E.setScene('play'); return 1; }); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
  return g;
}
const winds = (g, id) => P(g, () => { const b = S.fighters.find((f) => f.id === arg); b.state = 'tell'; b.wt = T.attacks.throw.wind; b.st = 0; b.done = false; b.thrown = 0; b.held = false; return 1; }, id);
const kunai = async (g, near) => { // wait for his kunai, once it is within `near` of his x; returns it
  await g.until((n) => { const k = window.__engine.game.scenes.play.geo.shots()[0]; return k && k.x - 437 < n; }, 300, near);
  return (await P(g, () => geo.shots()))[0];
};
const snap = (g) => P(g, () => ({ kills: S.kills, home: S.disarms, cut: S.kunaiCut, calls: geo.calls().map((c) => c.str), marks: S.pk ? S.pk.marks.length : 0 }));
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { disarmed: !!e.disarmed, dead: !!e.dead, marked: !!e.marked, state: e.state } : { gone: true }; }, id);

export default async function (t) {
  // (a) one stroke: his kunai, then his body
  {
    const g = await night(t);
    const m = await put(g, { kit: 'throw', dx: 230 }); await winds(g, m);
    const k = await kunai(g, 190), body = await shape(g, m, 'body');
    await into(g, [k.x, k.y], mid(body), 25, 4); await g.frames(6);
    const r = await snap(g);
    t.ok('one stroke through the kunai then the body: one kill, nobody went home, PARRY and MARKED called (v0.12: night 1 is fought with the brush)', r.kills === 1 && r.home === 0 && r.cut === 1 && r.calls.includes('PARRY') && r.calls.includes('MARKED'), JSON.stringify(r));
    await g.close();
  }
  // (b) one stroke through the kunai only
  {
    const g = await night(t);
    const m = await put(g, { kit: 'throw', dx: 230 }); await winds(g, m);
    const k = await kunai(g, 110);
    const v = await g.ev(([x, y]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(x, y - 30), G.toScreen(x, y + 30)]; }, [k.x, k.y]);
    await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [3, 0, v[1].y - v[0].y]]); await g.frames(4);
    const r = await snap(g), e = await man(g, m);
    t.ok('one stroke through the kunai only: he goes home once, no kill', r.kills === 0 && r.home === 1 && r.cut === 1 && e.disarmed, JSON.stringify({ r, e }));
    await g.close();
  }
  // (c) bullet time: one sweep through the kunai and his body
  {
    const g = await night(t);
    const m = await put(g, { kit: 'throw', dx: 230 }); await winds(g, m);
    await kunai(g, 190);
    await P(g, () => { S.focus = 1; return 1; }); await tapStage(g, [437, 120]);
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const k = (await P(g, () => geo.shots()))[0], body = await shape(g, m, 'body');
    await into(g, [k.x, k.y], mid(body), 25, 6);
    const r = await snap(g), e = await man(g, m);
    t.ok('bullet time, one sweep through kunai and body: he carries a body mark, is not sent home', r.marks === 1 && r.home === 0 && r.cut === 1 && e.marked && !e.disarmed, JSON.stringify({ r, e }));
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return !S.pk; }, 900);
    await g.frames(30);
    const a = await snap(g);
    t.ok('and he is cut when it settles, not sent home', a.kills === 1 && a.home === 0, JSON.stringify(a));
    await g.close();
  }
  // (d) bullet time: the kunai only
  {
    const g = await night(t);
    const m = await put(g, { kit: 'throw', dx: 230 }); await winds(g, m);
    await kunai(g, 190);
    await P(g, () => { S.focus = 1; return 1; }); await tapStage(g, [437, 120]);
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const k = (await P(g, () => geo.shots()))[0];
    const v = await g.ev(([x, y]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(x, y - 30), G.toScreen(x, y + 30)]; }, [k.x, k.y]);
    await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [4, 0, v[1].y - v[0].y]]); await g.frames(2);
    const r = await snap(g), e = await man(g, m);
    t.ok('bullet time, kunai only: he goes home once, unmarked', r.home === 1 && r.cut === 1 && r.marks === 0 && e.disarmed && !e.marked, JSON.stringify({ r, e }));
    await g.close();
  }
}
