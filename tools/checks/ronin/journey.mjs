// v0.6, the journey (prd-v0.6.md, acceptance 1 to 8): four nights, each started from the journey and played to its ending; who arrives on
// each; night 4 is the v0.5 night stroke for stroke; the wind's gusts are seen before they bend a kunai, its path is fixed at the throw and a
// kunai cut from the air is a deflect; the lanterns go out on time and a fighter in the dark is rim, eyes and glint, his glint drawn; unlocking
// in the release channel; seals and bests per night across a reload, a v0.5 save on night 4; each ending's character; the export line.
import { createHash } from 'node:crypto';
import { boot, put, noLesson, tapShu } from './_kit.mjs';
import { moonAt, startNight } from './_road.mjs'; // v0.13: the journey is the road

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const menuReady = async (g) => { for (let i = 0; i < 100 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) { await new Promise((r) => setTimeout(r, 30)); await g.frames(1); } };
const roofAt = (g, i) => moonAt(g, i); // v0.13: a night's stop on the road (its moon)
async function play(t, n, { w = 844, h = 390, raw, rel } = {}) { // boot, the title, the journey, the night's rooftop
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw });
  await menuReady(g); await noLesson(g); // v0.7: the lesson has its own checks (lesson.mjs)
  if (rel) await g.ev(() => { window.__engine.channel = 'release'; });
  await g.tap(w / 2, h / 2); await g.frames(12);
  await startNight(g, n); // v0.13: he walks there first (a second tap skips the walk)
  return g;
}
const pixel = (g, x, y) => g.ev(([x, y]) => { const E = window.__engine, P = E.game.scenes.play, q = P.geo.toScreen(x, y), d = E.ctx.getImageData(Math.round(q.x * E.dpr), Math.round(q.y * E.dpr), 1, 1).data; return Math.max(d[0], d[1], d[2]); }, [x, y]);

export default async function (t) {
  // 1, 7, 8: every night from the journey, at both sizes: it plays, it ends on its own character, its line names it
  const COUNT = { 1: 4, 2: 12, 3: 15, 4: 12 }; // v0.10: night 2 is 嵐, twelve strokes
  for (const [w, h] of [[844, 390], [667, 375]]) {
    for (const n of [1, 2, 3, 4]) {
      const g = await play(t, n, { w, h });
      const s = await P(g, () => ({ scene: E.sceneName, night: S.night.id }));
      t.ok(`${w}x${h}: the journey's stop ${n} starts night ${n}`, s.scene === 'play' && s.night === n, JSON.stringify(s));
      await P(g, () => { S.inv = 1e9; return 1; }); await g.frames(240); // four seconds of the night itself
      const top = await P(g, () => S.night.samurai);
      await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.shots = []; S.score = arg; S.clock = 0.02; return 1; }, top);
      const ok = await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t >= S.dawn.readyAt; }, 10500); // v0.12 B: night 1's dawn scene comes first (v0.28: each panel waits about 7 s untouched)
      const D = await P(g, () => ({ n: S.dawn.n, strokes: S.dawn.strokes, top: S.dawn.top, line: E.ledger.entries.filter((e) => e.k === 'result').at(-1).d }));
      t.ok(`${w}x${h}: night ${n} plays to its ending, its own character whole (${COUNT[n]} strokes), the ronin's change (v0.10: nobody dealt with, the balance at 0)`, ok && D.n === COUNT[n] && D.strokes === COUNT[n] && D.top === 'ronin', JSON.stringify(D));
      t.eq(`${w}x${h}: night ${n}'s export line names it`, D.line.night, n);
      t.eq(`${w}x${h}: night ${n}: no console errors`, g.errors(), []);
    }
  }

  // 2: who arrives on each night (the whole seeded night, every wave)
  {
    const g = await boot({ slug: 'ronin', w: 844, h: 390 });
    const k = await g.ev(() => { const G = window.__engine.game.scenes.play.geo, E = window.__engine, out = {}; for (const n of [1, 2, 3, 4]) { G.pickNight(n); E.setScene('play'); out[n] = [...new Set(E.game.scenes.play.state.waves.flatMap((w) => w.items.map((i) => i.kit)))].sort(); } return out; });
    t.eq('night 1: ninjas only (v0.11: every ninja throws)', k[1], ['throw']);
    t.eq('night 2: ninjas only, in the wind', k[2], ['throw']);
    t.eq('night 3: ninjas and swordsmen', k[3], ['slash', 'throw']);
    t.eq('night 4: all six kinds', k[4], ['armor', 'brute', 'heavy', 'slash', 'spear', 'throw']);
    await g.close();
  }
  // 2: night 4 is the v0.5 night, as v0.8 judges it: the same strokes on the same seeded night give the same night, frame by frame (the hash is v0.5's, taken
  // from the main checkout before v0.6 with this same script; it holds while the waves, the fighters and the judging are unchanged)
  {
    const g = await boot({ slug: 'ronin', w: 844, h: 390 });
    await g.ev(() => window.__engine.setScene('play')); await g.frames(2);
    const dumps = [];
    for (let k = 0; k < 140; k++) {
      const side = k % 2 ? 1 : -1, y = 390 * (0.45 + 0.2 * ((k * 7) % 5) / 5), x0 = 422 + side * 844 * 0.12, x1 = 422 + side * 844 * 0.34;
      await g.stroke(x0, y - 30, [[0, 0, 0], [3, x1 - x0, 60]]);
      await g.frames(12 + (k % 4) * 3);
      dumps.push(await g.ev(() => { const S = window.__engine.game.scenes.play.state, r = (v) => Math.round(v * 100) / 100; return [S.score, S.kills, S.disarms, S.lives, r(S.clock), S.wi, S.over ? 1 : 0, S.fighters.map((e) => [e.kit, r(e.x), r(e.y), e.state]), S.shots.map((s) => [r(s.x), r(s.y)])]; }));
      if (dumps.at(-1)[6]) break;
    }
    t.eq('night 4 plays exactly as v0.5 did for the same strokes', createHash('sha1').update(JSON.stringify(dumps)).digest('hex').slice(0, 12), 'ec200cafa104'); // v0.43: retaken once (the night's time in ticks of 1/3600 s), was e1bfc82789d0. // v0.37 moved night 4 on purpose (a stroke on a thrower's kunai in his fist disarms him instead of bouncing, and a thrower up high under the shuriken's button cannot be struck there): retaken, was bba9d042fbe6. // v0.32 moved night 4 on purpose (arrivals outside reach, the wind-up's rest, one more thrower a wave): retaken, was e269be2b91dc. // v0.17.1: the road's perches lowered to the painting's edge (f1b09da7cfba before) and the five there climb the wall instead of dropping, so those men reach the fight at other frames; v0.17: night 4 is on the road down: a drop or beam arrival now goes out along the pine's bough or the guard post's eave and leaps from there, not from the higher roof, so those men reach the fight at other frames (with the road's arrivals switched off the hash is v0.24's 022a133185be); v0.24: a falling body can be cut for 0.6 s, not 0.45, so one of these straight strokes now meets one (with the window at 0.45 the hash is v0.11's 587f7e08a348, the turn and reach changing nothing here); v0.11: every ninja throws and the kills have new names, so these strokes' night changes by design (v0.10's was 9ca698ca1ad8); v0.8: the painted five's hit zones change these strokes' night by design (v0.5's was 7686f121dbd1)
    await g.close();
  }

  // 3: the wind
  {
    const g = await boot({ slug: 'ronin', w: 844, h: 390 });
    await g.ev(() => { const E = window.__engine; E.game.scenes.play.geo.pickNight(2); E.setScene('play'); }); await g.frames(2);
    const gs = await P(g, () => { const out = []; for (const q of S.gusts) { let first = null; for (let x = q.t0; x < q.t1; x += 1 / 120) if (geo.gustAt(x, true)) { first = x; break; } out.push({ t0: q.t0, seen: geo.gustAt(q.t0 + 0.05, false), first }); } return out; });
    t.ok('every gust is seen at once and bends nothing before it has blown 0.6 s', gs.length >= 5 && gs.every((q) => q.seen !== 0 && (q.first === null || q.first - q.t0 >= 0.6 - 1e-6)), JSON.stringify(gs.slice(0, 3)));
    // a thrower on each side, in a held gust: each kunai's path is decided at the throw, the same on a replay; it bends gently; cut, it is a parry
    // v0.37: night 2's kunai fly straight (wind.bend 0); the bending stays in the code for a later night, so it is checked here turned on (bend 30, set directly)
    const throwPair = async (cut, bend = 30) => {
      const r = await boot({ slug: 'ronin', w: 844, h: 390 });
      await r.ev((bend) => { const E = window.__engine; E.game.TUNING.wind.bend = bend; E.game.scenes.play.geo.pickNight(2); E.setScene('play'); }, bend); await r.frames(2);
      await P(r, () => { const tau = geo.nightT(); S.waves = []; S.pending = []; S.gusts = [{ t0: tau, t1: tau + 9, d: 1 }]; return 1; });
      await r.frames(50);
      const ids = [await put(r, { kit: 'throw', dx: -255 }), await put(r, { kit: 'throw', dx: 255 })];
      await P(r, () => { for (const b of S.fighters) { b.state = 'tell'; b.wt = T.attacks.throw.wind; b.st = 0; } return 1; });
      await r.until(() => window.__engine.game.scenes.play.state.shots.length === 2, 120);
      const paths = await P(r, () => S.shots.map((k) => k.path && { A: k.path.A, p0: k.path.p0, p1: k.path.p1, dur: k.path.dur, pts: geo.windPts(k.path).length }));
      let res = null;
      if (cut) {
        await r.frames(14);
        const k = await P(r, () => { const k = S.shots.find((q) => q.s > 0); return k && [k.x - 20, k.y]; });
        const v = await r.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), k), s = await r.ev(() => window.__engine.game.scenes.play.view.s);
        const before = await P(r, () => ({ score: S.score, cut: S.kunaiCut }));
        await r.stroke(v.x + 20 * s, v.y - 50 * s, [[0, 0, 0], [3, -40 * s, 100 * s]]);
        res = { before, after: await P(r, () => ({ score: S.score, cut: S.kunaiCut, lives: S.lives })) };
      }
      t.eq('night 2 in a gust: no console errors', r.errors(), []);
      await r.close(); return { paths, res };
    };
    const a = await throwPair(true), b = await throwPair(false), z = await throwPair(false, 0);
    t.ok('v0.37: as shipped (wind.bend 0) in the same gust neither kunai has a path: both fly straight', z.paths.length === 2 && z.paths.every((p) => p === null), JSON.stringify(z.paths));
    t.ok('turned on (bend 30), in a gust both kunai bend, one up into the wind and one down with it, no more than TUNING.wind.bend', a.paths.every((p) => p && Math.abs(p.A) > 5 && Math.abs(p.A) <= 30.001) && Math.sign(a.paths[0].A) !== Math.sign(a.paths[1].A), JSON.stringify(a.paths));
    t.ok('the bend shifts where it arrives by less than the ronin\'s width', a.paths.every((p) => Math.abs(p.p1[1] - (326 - 58)) <= 30), JSON.stringify(a.paths.map((p) => p.p1)));
    t.eq('a kunai\'s path is decided at the throw: the same on a replay of the night', JSON.stringify(a.paths), JSON.stringify(b.paths));
    t.ok('a bent kunai cut from the air is a parry (v0.10.1)', a.res.after.cut === a.res.before.cut + 1 && a.res.after.score > a.res.before.score, JSON.stringify(a.res));
    await g.close();
  }

  // 4: the shadow
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await boot({ slug: 'ronin', w, h });
    await menuReady(g);
    await g.ev(() => { const E = window.__engine; E.game.scenes.play.geo.pickNight(3); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; }); await g.frames(2);
    const sch = await P(g, () => { const out = [], ord = geo.place().order; for (let i = 0; i < geo.place().lanterns.length; i++) { const at = T.shadow.out[ord[i]]; S.clock = S.night.secs - (at - T.shadow.gutter - 0.05); const a = geo.lanternLit(i); S.clock = S.night.secs - (at + T.shadow.die + 0.05); out.push([a, geo.lanternLit(i)]); } S.clock = S.night.secs; return out; });
    t.ok(`${w}x${h}: each lantern burns until its time and is out just after (v0.14: the pass's four, on its posts)`, sch.length === 4 && sch.every(([a, b]) => a === 1 && b === 0), JSON.stringify(sch));
    await P(g, () => { S.clock = S.night.secs - (Math.max(...T.shadow.out) + 1); return 1; }); // every lantern out
    const ids = { slash: await put(g, { kit: 'slash', dx: -265, tell: 0.9 }), hop: await put(g, { kit: 'throw', dx: 270 }), mid: await put(g, { kit: 'slash', dx: 75 }) };
    await g.frames(2);
    const dim = await P(g, () => S.fighters.map((e) => +geo.nightDim(e).toFixed(2)));
    t.ok(`${w}x${h}: with the lanterns out, a fighter beyond the moonlit middle is in the dark, one near the ronin in the light`, dim[0] < 0.1 && dim[1] < 0.1 && dim[2] > 0.9, JSON.stringify(dim));
    // the drawn frame: the dark man's body is dark, the glint of his blade in its swing is bright; nothing else is lit near his body
    const spot = await P(g, () => { const e = S.fighters[0], b = geo.bodySeg(e), sw = geo.swordWorld(e), W = geo.figP(e) && geo.fWeapon(e); return { body: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], tip: W ? W.steel[Math.round((W.steel.length - 1) * 0.6)] : [sw[2], sw[3]] }; }); // v0.8: a painted man's swing glints where it does by day, 0.6 down his steel
    const body = await pixel(g, ...spot.body), glint = await pixel(g, ...spot.tip), side = await pixel(g, 200, 110);  // v0.14: the dark sampled in the open sky left of the middle (the pass's flank at 80, 300 is black in any light)
    t.ok(`${w}x${h}: in the dark his body is dark and the glint on his blade, in its swing, is bright in the drawn frame`, body < 60 && glint > 200 && side < 40, JSON.stringify({ body, glint, side }));
    // bullet time lights the roof
    await P(g, () => { S.focus = 1; return 1; }); await tapShu(g); await g.frames(30); // v0.37: the shuriken is the button
    const bt = await P(g, () => ({ pk: !!S.pk, shade: geo.shadeAt(200, 110) })), sideBT = await pixel(g, 200, 110);
    t.ok(`${w}x${h}: bullet time lights the whole place (v0.14: sampled in the sky beyond the pass's left flank, not on the rooftop's roof)`, bt.pk && bt.shade === 0 && sideBT > side, JSON.stringify({ bt, side, sideBT }));
    t.eq(`${w}x${h}: night 3: no console errors`, g.errors(), []);
    await g.close();
  }

  // 5: unlocking. Release: a fresh save opens night 1 only; clearing a night opens the next. Dev: all open.
  {
    const g = await play(t, 2, { rel: true });
    t.eq('release, a fresh save: a tap on night 2 does not start it', await g.ev(() => window.__engine.sceneName), 'journey');
    const open = await P(g, () => [1, 2, 3, 4].map((n) => geo.nightOpen(n)));
    t.eq('release, a fresh save: only night 1 is open', open, [true, false, false, false]);
    const [x, y] = await roofAt(g, 0); await g.tap(x, y); await g.until(() => window.__engine.sceneName !== 'journey', 90);
    await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.score = 100; S.clock = 0.02; return 1; });
    await g.until(() => !!window.__engine.game.scenes.play.state.dawn, 200);
    t.eq('release: night 1 cleared opens night 2 and no further', await P(g, () => [1, 2, 3, 4].map((n) => geo.nightOpen(n))), [true, true, false, false]);
    await g.close();
    const d = await play(t, 3, {});
    t.ok('dev: every night is open, and night 3 starts from a fresh save', (await P(d, () => [1, 2, 3, 4].every((n) => geo.nightOpen(n)) && E.sceneName === 'play' && S.night.id === 3)), '');
    await d.close();
  }

  // 6: per night, across a reload; a v0.5 save's seals and best are night 4's
  {
    const g = await boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 3, data: { best: 6120, bestBT: 4, seals: { ronin: true, samurai: true }, impact: false } } });
    const d = await g.ev(() => ({ ...window.__engine.save.data }));
    t.ok('a v0.5 save: its best and seals move to night 4, the rest kept', d.nights && d.nights[4].best === 6120 && d.nights[4].seals.fire === 'sword' && d.nights[4].seals.earth === 'earth' && d.best === undefined && d.seals === undefined && d.bestBT === 4 && d.impact === false, JSON.stringify(d));
    await g.ev(() => { const E = window.__engine; E.game.scenes.play.geo.pickNight(2); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.score = 4700; S.kills = 1; S.disarms = 10; S.bal = 20; S.clock = 0.02; }); // v0.10: wind on night 2 (v0.27: its first white number 20, was 12)
    await g.until(() => !!window.__engine.game.scenes.play.state.dawn, 200);
    const stored = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
    await g.close();
    const g2 = await boot({ slug: 'ronin', w: 844, h: 390, raw: stored });
    const n = await g2.ev(() => window.__engine.save.get('nights', {}));
    t.ok('after a reload: night 2 keeps its own best and the wind seal only, night 4 its v0.5 ones (earth and sword)', stored.__v === 15 && n[2].best === 4700 && JSON.stringify(n[2].seals) === '{"void":"wind"}' && n[4].best === 6120 && n[4].seals.fire === 'sword' && n[4].seals.earth === 'earth' && !n[4].seals.void && !n[1] && !n[3], JSON.stringify(n));
    await g2.ev(() => { const E = window.__engine; E.game.scenes.play.geo.pickNight(2); E.setScene('play'); }); await g2.frames(2);
    t.eq('and night 2 shows its best in play', await P(g2, () => S.best), 4700);
    t.eq('reload: no console errors', g2.errors(), []);
    await g2.close();
    const g3 = await boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 4, data: { nights: { 2: 'x', 4: { best: 'lots', seals: [1] } } } } });
    await menuReady(g3); await g3.tap(422, 195); await g3.frames(10);
    t.ok('a hand-edited save still draws the journey, everything read as nothing kept', (await g3.ev(() => window.__engine.sceneName)) === 'journey' && g3.errors().length === 0, JSON.stringify(g3.errors()));
    await g3.close();
  }

  // 7: the strokes follow the score (v0.10: a lost night's, by the share of the night he survived); a character not checked brushes the circle, more or less closed by the score
  {
    const g = await boot({ slug: 'ronin', w: 844, h: 390 });
    const r = await g.ev(() => {
      const G = window.__engine.game.scenes.play.geo, N = G.NIGHTS, f = (n, s) => +G.strokesFor(s, N[n - 1]).toFixed(3);
      const a = { n1: [f(1, 0), f(1, 1000), f(1, 3000)], n2: [f(2, 0), f(2, 2250), f(2, 4500)], n3: [f(3, 3000), f(3, 6000)], n4: [f(4, 7500 * 5 / 11), f(4, 7500)] };
      G.GLYPH_OK.storm = false; a.circle = [G.glyphOf(N[1]).length, f(2, 0), f(2, 2250), f(2, 9000)]; G.GLYPH_OK.storm = true;
      return a;
    });
    t.eq('the strokes follow the score: spread from 0 to the night\'s samurai score over its character', r.n1.concat(r.n2, r.n3, r.n4), [1, 2, 4, 1, 6.5, 12, 8, 15, 6, 12]);
    t.eq('an unchecked character is one circle, closed as far as the score reaches', r.circle, [1, 0.15, 0.5, 1]);
    await g.close();
  }
}
