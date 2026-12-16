// v0.7, prd-v0.7.md section 2b: no step is left with nobody to act on (every step's man killed, disarmed or taken off the roof at every phase);
// v0.37.1: lesson 2 is a swordsman (his blade clanks and opens the ronin, as in a night), every ninja in the lesson is disarmed by a stroke on his fist
// or his kunai in it, as in a night, and no ninja is steel; lesson 5's tap waits for its three men, who show no glint; skip at any moment in
// lessons 2 and 4 leaves the night as it is.
import { into, tapShu } from './_kit.mjs';
import { menuReady, toNight1, man, cutKunai, cutSteel, shot, cutShotAt } from './_lesson-kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const start = async (t) => { const g = await t.boot({ slug: 'ronin', w: 844, h: 390 }); await menuReady(g); await toNight1(g); await g.frames(30); return g; };
const lesson = (g) => P(g, () => geo.lesson());
// the step's man, alive and in reach, with nothing pending: the lesson is never stuck with an empty roof
const someone = (g, i) => g.until((i) => { const P = window.__engine.game.scenes.play, S = P.state, l = P.geo.lesson(); return l && (l.i > i || (l.i === i && !l.busy && S.fighters.some((f) => f === S.lesson.e && !f.dead && !f.disarmed && !f.gone))); }, 700, i);
// what happens to him: killed or disarmed (counted, as the fight counts them) or simply gone from the roof (counted as nothing)
const doTo = (g, how) => P(g, () => { const e = S.lesson.e; if (!e) return 'none'; if (arg === 'kill') { e.dead = true; S.kills++; } else if (arg === 'dis') { e.disarmed = true; S.disarms++; } else S.fighters = S.fighters.filter((f) => f !== e); return e.state; }, how);
// a stroke from the ronin's side and above, straight across his kunai at u of its length (0: through his fist)
const across = async (g, m, u) => { const s = m.kunai, p = [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u]; await stroke(g, [p[0], p[1] - 25], [p[0], p[1] + 25]); };
const stroke = async (g, a, b, frames = 4) => { const p = await P(g, () => [geo.toScreen(arg[0], arg[1]), geo.toScreen(arg[2], arg[3])], [...a, ...b]); await g.stroke(p[0].x, p[0].y, [[0, 0, 0], [frames, p[1].x - p[0].x, p[1].y - p[0].y]]); };

export default async function (t) {
  // 1. every step, every phase, every way of losing him
  {
    const g = await start(t); const bad = [];
    const cases = [[0, null, [1, 25]], [1, null, [1, 25]], [2, null, [1, 25]], [3, 'held', [1, 6, 12, 40]], [3, 'full', [1, 12, 40, 90]]];
    for (const [i, sub, phases] of cases) for (const ph of phases) for (const how of ['kill', 'dis', 'gone']) {
      await P(g, () => geo.lessonGo(arg), i); await g.frames(1);
      if (sub === 'full') { // cut his held kunai from the air, as a player does, then lose him at the easy speed
        await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.lesson.f.held; }, 300);
        await cutShotAt(g, await shot(g)); await g.frames(2);
        if ((await lesson(g)).sub !== 'full') { bad.push([i, sub, 'no full']); continue; }
      }
      await g.frames(ph); const st = await doTo(g, how);
      const ok = await someone(g, i); if (!ok) bad.push([i, sub, ph, how, st, await lesson(g)]);
    }
    t.eq('every lesson step, killed, disarmed or emptied at every phase, brings a man back (or moves on)', bad, []);
    await g.close();
  }

  // 2. v0.37.1: lesson 2's man is a swordsman, the ninja's kunai in his fist is his hand in every step; a clank in 2 is the sword's
  {
    const g = await start(t);
    const kits = [];
    for (const i of [0, 1, 2, 3]) { await P(g, () => geo.lessonGo(arg), i); await g.frames(i === 3 ? 30 : 2); kits.push(await P(g, () => S.lesson.e.kit)); }
    t.eq('the lesson draws a ninja in lessons 1, 3 and 4 and a swordsman in 2', kits, ['throw', 'slash', 'throw', 'throw']);

    for (const u of [0.3, 0.6, 0.9]) { // lesson 2: along his sword
      await P(g, () => geo.lessonGo(1)); await g.frames(2);
      const m = await man(g), d0 = await P(g, () => [S.disarms, S.exposures || 0]);
      await cutSteel(g, m, u, 5); await g.frames(10);
      const r = await P(g, () => ({ d: S.disarms - arg[0], x: (S.exposures || 0) - arg[1], line: S.lesson.line.str }), d0);
      t.ok(`lesson 2: a stroke across his sword at ${u} of its length clanks, never disarms`, r.d === 0 && r.x === 1 && r.line === 'STEEL BLOCKS. YOU ARE OPEN.', JSON.stringify(r));
    }
    {
      await P(g, () => geo.lessonGo(1)); await g.frames(2);
            await cutSteel(g, await man(g), 0.7, 5); await g.frames(150);
      const r = await P(g, () => ({ lives: S.lives, hurts: S.lesson.hurts }));
      t.ok('lesson 2: the opened ronin is swung at and nothing is lost', r.lives === 3 && r.hurts >= 1, JSON.stringify(r));
    }
    for (const u of [0, 0.5, 1]) for (const i of [2, 3]) { // lessons 3 and 4: a stroke on his kunai in the fist is his hand: he is disarmed, no clank
      await P(g, () => geo.lessonGo(arg), i); await g.frames(i === 3 ? 4 : 2);
      const m = await man(g), d0 = await P(g, () => [S.disarms, S.exposures || 0]);
      await across(g, m, u); await g.frames(10);
      const r = await P(g, () => ({ d: S.disarms - arg[0], x: (S.exposures || 0) - arg[1] }), d0);
      t.ok(`lesson ${i + 1}: a stroke across his kunai at ${u} of its length disarms him, no clank`, r.d === 1 && r.x === 0, JSON.stringify(r));
    }
    for (const lead of [-8, 0, 8]) { // lesson 4 (v0.10.1), held: a stroke through the kunai in the air, a little either side of it, parries
      await P(g, () => geo.lessonGo(3)); await g.until(() => window.__engine.game.scenes.play.state.lesson.f.held, 300);
      const p0 = await P(g, () => [S.kunaiCut, S.disarms]);
      await cutShotAt(g, await shot(g), 3, lead); await g.frames(3);
      const r = await P(g, () => ({ p: S.kunaiCut - arg[0], d: S.disarms - arg[1], l: geo.lesson() }), p0);
      t.ok(`lesson 4: a stroke ${lead ? `${Math.abs(lead)} units ${lead < 0 ? 'before' : 'past'}` : 'straight through'} the held kunai cuts it from the air: a parry`, r.p === 1 && r.d === 0 && r.l.sub === 'full' && r.l.line === 'AGAIN, IN TIME.', JSON.stringify(r));
    }
    // lesson 4 held: "meet the blade, not the man" follows a cut through his body, and nothing else
    await P(g, () => geo.lessonGo(3)); await g.until(() => window.__engine.game.scenes.play.state.lesson.f.held, 300);
    { const m = await man(g); await stroke(g, [m.body[0] + 30, m.top - 20], [m.body[0] - 20, m.bot + 10], 5); await g.frames(3); }
    const nm = await P(g, () => ({ k: S.kills, l: geo.lesson() }));
    t.ok('lesson 4: a cut through his body says "the kunai, not the man"', nm.l.line === 'THE KUNAI, NOT THE MAN.' || nm.l.next === 'THE KUNAI, NOT THE MAN.', JSON.stringify(nm));
    // lesson 2: a reset always says something: a cut round his blade before the clank asks for the blade
    await P(g, () => geo.lessonGo(1)); await g.frames(2);
    { const m = await man(g); await stroke(g, [m.body[0] + 30, m.top - 20], [m.body[0] - 20, m.bot + 10], 5); await g.frames(3); }
    const l2 = await lesson(g);
    t.ok('lesson 2: a cut round his blade first is answered in words', (l2.next || l2.line) === 'NOW STRIKE HIS BLADE.', JSON.stringify(l2));
    await g.close();
  }

  // 3. lesson 5: a tap before the three are held does nothing and spends nothing; the held men show no glint; then the tap works
  {
    const g = await start(t);
    await P(g, () => geo.lessonGo(4)); await g.frames(2);
    await tapShu(g); await g.frames(3); // v0.37: the shuriken is the button
    const early = await P(g, () => ({ pk: !!S.pk, focus: S.focus, again: !!S.lesson.f.again, bt: !!S.lesson.f.bt }));
    t.eq('lesson 5: a tap before the men are held starts nothing and spends nothing', early, { pk: false, focus: 1, again: false, bt: false });
    await g.until(() => window.__engine.game.scenes.play.state.fighters.filter((f) => f.held).length === 3, 900);
    const gl = await P(g, () => S.fighters.map((f) => f.state === 'tell' && f.wt > 0 && f.st >= f.wt * T.kunaiLead));
    t.eq('lesson 5: the held men show no parry glint', gl, [false, false, false]);
    await tapShu(g); await g.frames(3); // v0.37: the shuriken is the button
    t.ok('lesson 5: once they are held, the tap begins bullet time on all three', await P(g, () => !!S.pk && S.pk.total === 3), '');
    await g.close();
  }

  // 4. skip at any moment of lessons 2 and 4, then night 1's men all offer the hand
  {
    const g = await start(t); const leaks = [];
    for (const [i, wait, act] of [[1, 0, null], [1, 2, null], [1, 30, null], [1, 2, 'clank'], [1, 2, 'body'], [3, 0, null], [3, 6, null], [3, 30, null], [3, 30, 'parry']]) {
      await P(g, () => { if (!S.lesson) { E.setScene('play', { lesson: true }); } return 1; }); await g.frames(3);
      await P(g, () => geo.lessonGo(arg), i); await g.frames(wait);
      if (act === 'clank') await cutKunai(g, await man(g), 4, 0.5);
      if (act === 'parry') { const k = await shot(g); if (k) await cutShotAt(g, k); }
      if (act === 'body') { const m = await man(g); await stroke(g, [m.body[0] + 30, m.top - 20], [m.body[0] - 20, m.bot + 10], 5); }
      await g.frames(2);
      const r = await P(g, () => geo.lessonSkip(E)); await g.tapRect(r); await g.frames(2);
      let n = 0;
      for (let k = 0; k < 6; k++) { await g.frames(60); const q = await P(g, () => ({ lesson: !!S.lesson, armed: S.fighters.filter((f) => !f.dead && !f.disarmed && !geo.hid(f) && f.state === 'adv').map((f) => !!geo.handW(f)) })); if (q.lesson) leaks.push([i, wait, act, q]); n += q.armed.filter(Boolean).length; }
      if (!n) leaks.push([i, wait, act, 'no man in the night offered a hand']);
    }
    t.eq('skip at any moment in lessons 2 and 4: every man in night 1 offers his hand', leaks, []);
    await g.close();
  }
}
