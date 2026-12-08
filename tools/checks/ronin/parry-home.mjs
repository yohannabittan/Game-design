// v0.11.3 (prd-v0.11.3.md): a thrower whose kunai is cut from the air goes home as a disarmed man does: PARRY, pale, one tick; he runs off
// untouchable and is counted among those who went home. Parries alone take the night's number no higher than its first number (the wind),
// the later ones grey and tickless; only the hand carries it on to light and void. A kunai not cut: v0.25, he leaves and is not counted
// (onethrow.mjs); until v0.25 he threw again. The lesson's thrower is held for its step (lesson.mjs).
import { duel, put, shape, mid, cut, noLesson } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const OPEN = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'blood', void: 'light' } }, 3: { seals: { fire: 'sword', void: 'wind' } } };
async function night(t, id, w = 844, h = 390) { // a quiet night: no waves, no hearts lost
  const g = await duel(t, { w, h }); await noLesson(g);
  await P(g, () => { E.save.set('nights', arg.open); geo.pickNight(arg.id); E.setScene('play'); return 1; }, { id, open: OPEN }); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
  return g;
}
const winds = (g, id) => P(g, () => { const b = S.fighters.find((f) => f.id === arg); b.state = 'tell'; b.wt = T.attacks.throw.wind; b.st = 0; b.done = false; b.thrown = 0; b.held = false; return 1; }, id);
async function cutKunai(g) { // a short stroke straight down through his kunai once it is near
  await g.until(() => { const k = window.__engine.game.scenes.play.geo.shots()[0]; return k && Math.abs(k.x - 437) < 110; }, 300);
  const k = (await P(g, () => geo.shots()))[0];
  const v = await g.ev(([x, y]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(x, y - 30), G.toScreen(x, y + 30)]; }, [k.x, k.y]);
  await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [3, 0, v[1].y - v[0].y]]); await g.frames(3);
}
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { disarmed: !!e.disarmed, dead: !!e.dead, gone: !!e.gone, state: e.state, x: e.x } : null; }, id);

export default async function (t) {
  // 1: nights 1, 2 and 4, both phone sizes: cut from the air, he goes home, and nothing touches him after
  for (const id of [1, 2, 4]) for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await night(t, id, w, h);
    const m = await put(g, { kit: 'throw', dx: id === 2 ? -230 : 230 });
    await winds(g, m); const b0 = await P(g, () => ({ bal: S.bal, home: S.disarms }));
    await cutKunai(g);
    const r = await P(g, () => ({ c: geo.calls().at(-1), bal: S.bal, home: S.disarms, cut: S.kunaiCut }));
    const e = await man(g, m);
    t.ok(`night ${id}, ${w}x${h}: his kunai cut from the air: PARRY, pale, one tick; he goes home (went home +1)`, r.cut === 1 && r.c.str === 'PARRY' && r.c.ink === 'void' && r.c.ticks === 1 && r.bal === b0.bal + 1 && r.home === b0.home + 1 && e.disarmed && e.state === 'reel', JSON.stringify({ r, e }));
    t.eq(`night ${id}, ${w}x${h}: he holds no steel to parry`, (await shape(g, m, 'edges')).length, 0);
    const body = await shape(g, m, 'body');
    await cut(g, mid(body), Math.PI / 2, 90); await g.frames(3); await cut(g, mid(body), Math.PI / 2 + 0.5, 90); await g.frames(3);
    const a = await P(g, () => ({ kills: S.kills, bal: S.bal, home: S.disarms }));
    t.ok(`night ${id}, ${w}x${h}: running, he cannot be cut or disarmed`, a.kills === 0 && a.bal === r.bal && a.home === r.home, JSON.stringify(a));
    await g.until((m) => { const e = window.__engine.game.scenes.play.state.fighters.find((f) => f.id === m); return !e || e.gone; }, 400, m);
    t.ok(`night ${id}, ${w}x${h}: he runs off the roof the way he came`, true, '');
    await g.close();
  }
  // 2: parries alone stop at the wind (night 1: 15, v0.27); the later ones grey with no tick; the hand carries it on to light and void
  {
    const g = await night(t, 1);
    await P(g, () => { S.bal = 14; return 1; });
    const a = await put(g, { kit: 'throw', dx: 230 }), b = await put(g, { kit: 'throw', dx: -230 });
    const got = [];
    for (const m of [a, b]) { await winds(g, m); await cutKunai(g); got.push(await P(g, () => ({ c: geo.calls().at(-1), bal: S.bal, home: S.disarms }))); await g.frames(20); }
    t.ok('at 14 a kunai cut from the air reaches the wind (15), pale with a tick; at the wind the next is PARRY grey, no tick, and still goes home', got[0].bal === 15 && got[0].c.ink === 'void' && got[0].c.ticks === 1 && got[1].bal === 15 && got[1].c.str === 'PARRY' && got[1].c.ink === 'none' && got[1].c.ticks === 0 && got[1].home === 2, JSON.stringify(got));
    const cs = await P(g, () => { S.bal = 0; S.calls = []; for (let i = 0; i < 30; i++) { const e = geo.spawn({ kit: 'slash', s: 1 }); e.x = 437 + 600; e.speed = 0; e.gt = 99; geo.act('parry', e.id); } return geo.calls(); });
    await g.frames(60);
    const p = { ...(await P(g, () => geo.balance())), calls: cs };
    t.ok('thirty men parried end at the wind seal: fifteen pale ticks, then grey', p.bal === 15 && p.level === 1 && p.calls[14].ink === 'void' && p.calls[15].ink === 'none' && p.calls[29].ticks === 0, JSON.stringify({ bal: p.bal, level: p.level }));
    await P(g, () => { for (let i = 0; i < 33; i++) geo.act('disarm', null); return 1; }); await g.frames(60);
    const d = await P(g, () => geo.balance());
    t.ok('the same night with men sent home goes on to light and void', d.bal === 81 && d.level === 3, JSON.stringify(d));
  }
  // 3: a kunai not cut: v0.25, he leaves, uncounted, and never throws again; a thrower disarmed before he throws goes home as before (DISARMED, +2)
  {
    const g = await night(t, 1);
    const m = await put(g, { kit: 'throw', dx: 230 });
    await winds(g, m);
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.shots.length === 0 && S.fighters.some((f) => f.thrown); }, 300);
    const again = await g.until((m) => { const e = window.__engine.game.scenes.play.state.fighters.find((f) => f.id === m); return !e || e.gone || e.state === 'tell' || e.state === 'strike'; }, 900, m);
    const e3 = await man(g, m);
    t.ok('a kunai that lands: he leaves without a second throw, not counted as sent home', again && (!e3 || e3.gone) && (await P(g, () => S.disarms)) === 0, JSON.stringify(e3));
    await g.close();
    const g2 = await night(t, 1);
    const n = await put(g2, { kit: 'throw', dx: 150, tell: 0.1 });
    const hd = await P(g2, () => geo.handW(S.fighters.find((e) => e.id === arg)), n);
    await cut(g2, hd, Math.PI / 2 + 0.5, 70); await g2.frames(4);
    const r = await P(g2, () => ({ c: geo.calls().at(-1), bal: S.bal, home: S.disarms }));
    t.ok('a thrower struck on the hand before he throws: DISARMED, +2, went home', r.c.str === 'DISARMED' && r.bal === 2 && r.home === 1, JSON.stringify(r));
  }
}
