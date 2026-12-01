// v0.10.1 (prd-v0.10.1 section 4 and its amendment): a ninja's kunai parry is about twice as forgiving, in time (his window opens at
// T.kunaiLead of his wind-up, not T.parryLead) and in space (T.cut.kunaiParry, not kunaiHit, once he swings); a stroke before his window, or
// well clear of his kunai, still does not parry; other fighters' windows are as they were. A thrown kunai cut from the air is a parry: PARRY,
// pale, one tick and +1 once for each man who throws; his later ones grey and moving nothing.
import { duel, put, shape, noLesson } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const quiet = (g) => P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
// a stroke straight down `off` units to the ronin's side of segment s (through it when off is 0)
async function past(g, s, off) {
  const near = s[0] > 437 ? Math.min(s[0], s[2]) : Math.max(s[0], s[2]), m = [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2], x = off ? near + (s[0] > 437 ? -off : off) : m[0];
  const v = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, [[x, m[1] - 40], [x, m[1] + 40]]);
  await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [4, v[1].x - v[0].x, v[1].y - v[0].y]]);
}
export default async function (t) {
  const tries = [ // [kit, share of wind-up, units clear of his steel, parries?]
    ['throw', 0.3, 0, true], ['throw', 0.1, 0, false], ['throw', 0.3, 8, true], ['throw', 0.3, 16, false], ['throw', 0.7, 3, true], ['throw', 0.7, 8, true],
    ['slash', 0.4, 0, false], ['slash', 0.7, 0, true],
  ];
  const got = [];
  for (const [kit, tell, off, want] of tries) {
    const g = await duel(t, {}); await noLesson(g); await quiet(g);
    const id = await put(g, { kit, dx: 120, tell });
    const e = (await shape(g, id, 'edges'))[0];
    const p0 = await P(g, () => S.parries);
    await past(g, e.s, off); await g.frames(3);
    const p = (await P(g, () => S.parries)) - p0;
    got.push([kit, tell, off, p === 1]);
    t.ok(`${kit} at ${tell} of his wind-up, a stroke ${off} units clear of his steel: ${want ? 'a parry' : 'no parry'}`, (p === 1) === want, JSON.stringify({ p, e }));
    await g.close();
  }
  // the numbers, before and after
  const g = await duel(t, {}); await noLesson(g); await quiet(g);
  t.eq('the kunai\'s window and reach: from 0.2 of his wind-up (0.6 before, and for every other fighter), 10 units (5 before)', await P(g, () => [T.kunaiLead, T.parryLead, T.cut.kunaiParry, T.cut.kunaiHit]), [0.2, 0.6, 10, 5]);
  // a thrower's kunai, cut from the air twice
  const id = await put(g, { kit: 'throw', dx: 230 });
  const calls = [];
  for (let n = 0; n < 2; n++) {
    await P(g, () => { const b = S.fighters.find((f) => f.id === arg); b.state = 'tell'; b.wt = T.attacks.throw.wind; b.st = 0; b.done = false; b.thrown = 0; b.held = false; return 1; }, id);
    await g.until(() => { const k = window.__engine.game.scenes.play.geo.shots()[0]; return k && Math.abs(k.x - 437) < 120; }, 200);
    const k = (await P(g, () => geo.shots()))[0], b0 = await P(g, () => S.bal);
    const v = await g.ev(([x, y]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(x, y - 30), G.toScreen(x, y + 30)]; }, [k.x, k.y]);
    await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [3, 0, v[1].y - v[0].y]]); await g.frames(3);
    const r = await P(g, () => ({ c: geo.calls().at(-1), d: S.bal - arg, cut: S.kunaiCut, by: arg }), b0); calls.push(r);
    await P(g, () => { S.fighters.find((f) => f.id === arg).state = 'adv'; return 1; }, id); await g.frames(30);
  }
  t.ok('a thrown kunai cut from the air: PARRY, pale, one tick, +1', calls[0].c.str === 'PARRY' && calls[0].c.ink === 'void' && calls[0].c.ticks === 1 && calls[0].d === 1, JSON.stringify(calls[0]));
  t.ok('his second kunai cut from the air: PARRY in grey, no tick, nothing moved', calls[1].c.str === 'PARRY' && calls[1].c.ink === 'none' && calls[1].c.ticks === 0 && calls[1].d === 0 && calls[1].cut === 2, JSON.stringify(calls[1]));
}
