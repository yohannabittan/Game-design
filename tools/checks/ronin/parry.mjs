// v0.37: a kunai in the fist no longer parries; it is his hand (below). v0.10.1 (prd-v0.10.1 section 4 and its amendment): a ninja's kunai parry is about twice as forgiving, in time (his window opens at
// T.kunaiLead of his wind-up, not T.parryLead) and in space (T.cut.kunaiParry, not kunaiHit, once he swings); a stroke before his window, or
// well clear of his kunai, still does not parry; other fighters' windows are as they were. A thrown kunai cut from the air is a parry: PARRY,
// pale, one tick and +1 once for each man who throws; v0.11.3: and he goes home.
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
  // v0.37: a thrower's kunai in his fist is his hand: a stroke on it, before or in his window, within its reach (kunaiHit, kunaiParry once he
  // swings) disarms him and never parries (notes37.mjs); the swordsman's window is as it was
  const tries = [ // [kit, share of wind-up, units clear of his steel, parries? (a thrower: disarmed?)]
    ['throw', 0.3, 0, true], ['throw', 0.1, 0, true], ['throw', 0.3, 8, true], ['throw', 0.7, 3, true], ['throw', 0.7, 8, true],
    ['slash', 0.4, 0, false], ['slash', 0.7, 0, true],
  ];
  for (const [kit, tell, off, want] of tries) {
    const g = await duel(t, {}); await noLesson(g); await quiet(g);
    const id = await put(g, { kit, dx: 120, tell });
    const e = kit === 'throw' ? { s: await P(g, () => geo.nKunai(S.fighters.find((f) => f.id === arg)).s, id) } : (await shape(g, id, 'edges'))[0];
    const p0 = await P(g, () => [S.parries, S.disarms]);
    await past(g, e.s, off); await g.frames(3);
    const [p, d] = (await P(g, () => [S.parries, S.disarms])).map((v, i) => v - p0[i]);
    if (kit === 'throw') t.ok(`thrower at ${tell} of his wind-up, a stroke ${off} units clear of his kunai: disarmed, no parry`, d === 1 && p === 0, JSON.stringify({ p, d, e }));
    else t.ok(`${kit} at ${tell} of his wind-up, a stroke ${off} units clear of his steel: ${want ? 'a parry' : 'no parry'}`, (p === 1) === want, JSON.stringify({ p, e }));
    await g.close();
  }
  // the numbers, before and after
  const g = await duel(t, {}); await noLesson(g); await quiet(g);
  t.eq('the kunai\'s window and reach: from 0.2 of his wind-up (0.6 before, and for every other fighter), 10 units (5 before)', await P(g, () => [T.kunaiLead, T.parryLead, T.cut.kunaiParry, T.cut.kunaiHit]), [0.2, 0.6, 10, 5]);
  // a thrower's kunai, cut from the air: a parry, and (v0.11.3) he goes home; a second man parried at the wind's number moves nothing (parry-home.mjs)
  const id = await put(g, { kit: 'throw', dx: 230 });
  await P(g, () => { const b = S.fighters.find((f) => f.id === arg); b.state = 'tell'; b.wt = T.attacks.throw.wind; b.st = 0; b.done = false; b.thrown = 0; b.held = false; return 1; }, id);
  await g.until(() => { const k = window.__engine.game.scenes.play.geo.shots()[0]; return k && Math.abs(k.x - 437) < 120; }, 200);
  const k = (await P(g, () => geo.shots()))[0], b0 = await P(g, () => S.bal);
  const v = await g.ev(([x, y]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(x, y - 30), G.toScreen(x, y + 30)]; }, [k.x, k.y]);
  await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [3, 0, v[1].y - v[0].y]]); await g.frames(3);
  const r = await P(g, () => ({ c: geo.calls().at(-1), d: S.bal - arg[0], cut: S.kunaiCut, home: S.disarms, gone: S.fighters.find((f) => f.id === arg[1]).disarmed }), [b0, id]);
  t.ok('a thrown kunai cut from the air: PARRY, pale, one tick, +1, and he goes home', r.c.str === 'PARRY' && r.c.ink === 'void' && r.c.ticks === 1 && r.d === 1 && r.cut === 1 && r.home === 1 && r.gone, JSON.stringify(r));
}
