// Verifier, ronin-v47 (prd-v0.25.md 1): a leaving thrower in the states he can be caught in, by real strokes and Space.
import { noLesson } from './_kit.mjs';

const OPEN = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'blood', void: 'light' } }, 3: { seals: { fire: 'sword', void: 'wind' } } };
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function night(t, id) {
  const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390 });
  await noLesson(g);
  await P(g, () => { E.save.set('nights', arg.open); E.save.set('linesSeen', [1, 2, 3, 4]); E.save.set('crestSeen', true); geo.pickNight(arg.id); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.wtimer = 1e9; return 1; }, { id, open: OPEN });
  await g.frames(2);
  return g;
}
const thrower = (g, dx) => P(g, () => { const b = geo.spawn({ kit: 'throw', s: arg < 0 ? -1 : 1 }); b.x = 437 + arg; return b.id; }, dx);
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { left: !!e.left, dis: !!e.disarmed, dead: !!e.dead, st: e.state, peak: !!e.peak, thrown: !!e.thrown, marked: !!e.marked, hand: geo.handW(e) } : { gone: true }; }, id);
const tally = (g) => P(g, () => ({ home: S.disarms, kills: S.kills, bal: S.bal, score: S.score, lives: S.lives, focus: S.focus, pk: S.pk ? { ph: S.pk.ph, total: S.pk.total, marks: S.pk.marks.map((m) => m.k) } : null }));
const strokeStage = async (g, a, b, n = 3) => { const p = await P(g, () => [geo.toScreen(arg[0][0], arg[0][1]), geo.toScreen(arg[1][0], arg[1][1])], [a, b]); await g.stroke(p[0].x, p[0].y, [[0, 0, 0], [n, p[1].x - p[0].x, p[1].y - p[0].y]]); };
const space = async (g) => { await g.page.keyboard.down(' '); await g.frames(1); await g.page.keyboard.up(' '); await g.frames(1); };
const kunaiNear = (g, d) => g.until((d) => { const k = window.__engine.game.scenes.play.geo.shots()[0]; return k && Math.abs(k.x - 437) < d; }, 900, d);

export default async function (t) {
  // 1: his kunai in the air as Space starts bullet time; nobody else on the roof. He is in it; his kunai lands in it; he leaves it.
  {
    const g = await night(t, 2);
    await P(g, () => { S.inv = 1e9; return 1; });
    const id = await thrower(g, 340);
    await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 900);
    await P(g, () => { S.focus = 1; return 1; }); await space(g);
    const a = await man(g, id), ta = await tally(g);
    t.ok('kunai in the air as Space starts it: the thrower is in it (one to mark)', ta.pk && a.peak && ta.pk.total === 1, JSON.stringify({ a, ta }));
    await g.until(() => window.__engine.game.scenes.play.state.shots.length === 0, 1200); await g.frames(2);
    const b = await man(g, id), tb = await tally(g);
    // v0.25.1 (prd-v0.25.1 3): with nobody left in it, bullet time ends at once, the shuriken as it was (the v0.25 check asked it to run to a fizzle)
    t.ok('his kunai lands in bullet time: he leaves it and, nobody left in it, it ends at once', b.left && !b.peak && !tb.pk, JSON.stringify({ b, tb }));
    t.ok(`the shuriken is as it was (focus ${tb.focus}), nothing counted`, tb.focus === 1 && tb.home === 0 && tb.score === 0, JSON.stringify(tb));
    await g.close();
  }
  // 2: in bullet time, after he has thrown, a stroke across his empty hand marks no disarm; a cut mark holds him (he does not leave) and he falls at the replay
  {
    const g = await night(t, 2);
    await P(g, () => { S.inv = 1e9; return 1; });
    const id = await thrower(g, 320);
    await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 900);
    await P(g, () => { S.focus = 1; return 1; }); await space(g);
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const fist = await P(g, () => { const e = S.fighters.find((f) => f.id === arg); const P_ = geo.marks(e); return { hand: P_.hand, body: geo.bodySeg(e) }; }, id);
    t.ok(`thrown, his hand is empty in bullet time: no hand to touch (${JSON.stringify(fist.hand)})`, fist.hand == null, JSON.stringify(fist));
    const body = fist.body, m = [(body[0] + body[2]) / 2, (body[1] + body[3]) / 2];
    await strokeStage(g, [m[0] - 40, m[1]], [m[0] + 40, m[1]]);
    const tm = await tally(g);
    t.ok('a line across him marks him cut', tm.pk && tm.pk.marks.join() === 'cut', JSON.stringify(tm));
    await g.until(() => window.__engine.game.scenes.play.state.shots.length === 0, 1200); await g.frames(2);
    const b = await man(g, id);
    t.ok('marked, his kunai landing does not take him out of it (he does not leave)', b.marked && !b.left, JSON.stringify(b));
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await g.frames(2);
    const te = await tally(g);
    t.ok('the replay cuts him: CUT, -1, counted fell, not went home', te.kills === 1 && te.home === 0 && te.bal === -1, JSON.stringify(te));
    await g.close();
  }
  // 3: two throwers' kunai cut by one stroke: two PARRYs, two went home, each counted once, nobody leaves unpaid
  {
    const g = await night(t, 2);
    await P(g, () => { S.inv = 1e9; return 1; });
    const a = await thrower(g, 280), b = await thrower(g, 290);
    await P(g, () => { for (const e of S.fighters) { e.speed = 0; e.state = 'tell'; e.wt = 0.7; e.st = 0; } return 1; }); // both throw on the same frame
    await g.until(() => window.__engine.game.scenes.play.state.shots.length >= 2, 900);
    await kunaiNear(g, 120);
    const ks = await P(g, () => geo.shots().map((k) => [k.x, k.y]));
    const t0 = await tally(g);
    const xs = ks.map((k) => k[0]), ys = ks.map((k) => k[1]);
    await strokeStage(g, [Math.min(...xs) - 20, Math.min(...ys) - 40], [Math.max(...xs) + 20, Math.max(...ys) + 40], 2); await g.frames(30);
    const t1 = await tally(g), ma = await man(g, a), mb = await man(g, b);
    t.ok(`one stroke across ${ks.length} kunai: both throwers sent home, counted once each, +1 each`, t1.home === t0.home + 2 && t1.bal === t0.bal + 2 && ma.dis && mb.dis && !ma.left && !mb.left, JSON.stringify({ ks, t0, t1, ma, mb }));
    await g.frames(400);
    const t2 = await tally(g);
    t.eq('and nothing more is counted as they run off', t2.home, t1.home);
    await g.close();
  }
  // 4: his kunai cut with the finger held down: he does not leave in the hold; sent home 0.2 s after, once
  {
    const g = await night(t, 2);
    await P(g, () => { S.inv = 1e9; return 1; });
    const id = await thrower(g, 330);
    await kunaiNear(g, 150);
    const k = (await P(g, () => geo.shots()))[0], t0 = await tally(g);
    const p = await P(g, () => [geo.toScreen(arg[0], arg[1] - 40), geo.toScreen(arg[0], arg[1] + 40)], [k.x, k.y]);
    await g.down(p[0].x, p[0].y); await g.frames(1); await g.move(p[0].x, (p[0].y + p[1].y) / 2); await g.frames(1); await g.move(p[1].x, p[1].y); await g.frames(3);
    const h1 = await man(g, id);
    await g.frames(20); const h2 = await man(g, id), th = await tally(g);
    await g.up(p[1].x, p[1].y); await g.frames(5);
    const t1 = await tally(g);
    t.ok('kunai cut, finger held: at once he neither leaves nor is home; 0.2 s later he is home, counted once, not "left"', !h1.left && !h1.dis && h2.dis && !h2.left && th.home === t0.home + 1 && t1.home === t0.home + 1, JSON.stringify({ h1, h2, t0, th, t1 }));
    await g.close();
  }
  // 5: a leaving thrower: a stroke already moving across his path as he turns, and strokes after, do nothing
  {
    const g = await night(t, 2);
    const id = await thrower(g, 300);
    await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 900);
    const body = await P(g, () => geo.bodySeg(S.fighters.find((f) => f.id === arg)), id);
    const m = [(body[0] + body[2]) / 2, (body[1] + body[3]) / 2];
    const sp = await P(g, () => [geo.toScreen(arg[0] - 60, arg[1]), geo.toScreen(arg[0] + 60, arg[1])], m);
    await g.down(sp[0].x - 200, sp[0].y); // a touch held away from him until his kunai lands, then dragged across where he is
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.shots.length === 0; }, 900);
    const t0 = await tally(g);
    for (let i = 1; i <= 8; i++) { await g.move(sp[0].x - 200 + (sp[1].x - sp[0].x + 200) * i / 8, sp[0].y); await g.frames(1); }
    await g.up(sp[1].x, sp[1].y); await g.frames(3);
    const t1 = await tally(g), e = await man(g, id);
    t.ok('a stroke across a man whose kunai has just landed (begun at once, crossing him over 8 frames): nothing (no kill, no home, no number)', t1.kills === t0.kills && t1.home === t0.home && t1.bal === t0.bal && (e.gone || e.left), JSON.stringify({ t0, t1, e }));
    await g.close();
  }
  // 5b: the window: his kunai lands (a heart, a 0.1 s hit-stop); a stroke across him f frames later
  for (const f of [0, 3, 6, 8]) {
    const g = await night(t, 2);
    const id = await thrower(g, 300);
    await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 900);
    await g.until(() => window.__engine.game.scenes.play.state.shots.length === 0, 900);
    await g.frames(f);
    const e0 = await man(g, id), body = await P(g, () => { const e = S.fighters.find((q) => q.id === arg); return e ? geo.bodySeg(e) : null; }, id);
    const t0 = await tally(g);
    if (body) { const m = [(body[0] + body[2]) / 2, (body[1] + body[3]) / 2]; await strokeStage(g, [m[0] - 50, m[1]], [m[0] + 50, m[1]], 2); }
    const t1 = await tally(g);
    t.ok(`his kunai landed (a heart lost), a stroke across him ${f} frames later (${e0.left ? 'leaving' : 'not yet leaving: ' + e0.st}): nothing`, t1.kills === t0.kills && t1.bal === t0.bal, JSON.stringify({ e0, t0, t1 }));
    await g.close();
  }
  // 6: paused while his kunai flies: he does not leave in the pause; after it, he does, and the night ends with the incense
  {
    const g = await night(t, 1);
    await P(g, () => { S.inv = 1e9; return 1; });
    const id = await thrower(g, 330);
    await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 900);
    await P(g, () => { P.pauseNow(); return 1; }); await g.frames(300);
    const a = await man(g, id), sh = await P(g, () => S.shots.length);
    await P(g, () => { S.pause = null; S.clock = 0.5; return 1; });
    await g.until(() => window.__engine.game.scenes.play.state.over, 1200);
    const b = await P(g, () => ({ over: S.over, home: S.disarms }));
    t.ok('paused with his kunai in the air: he waits; after, he leaves, and with the incense out the dawn comes', !a.left && sh === 1 && b.over && b.home === 0, JSON.stringify({ a, sh, b }));
    await g.close();
  }
}
