// v0.24: butchery by one hand. A sharp turn within one touch begins a new cut on a falling body (and nothing else); a falling body can be cut
// for T.kill.window after the cut before; the second cut shows an empty third place under his call-out. v0.24.1: a later leg of the same touch
// must come back within T.kill.near of where he was cut, is given T.kill.windowSame, and cuts no falling body once it has struck a living man.
import { duel, tapShu } from './_kit.mjs';
import * as V from './_scribble-kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo, T = window.__engine.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const scr = (g, p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
// one touch along screen points, `perFrame` moves a frame (1: 60 Hz input, 2: 120 Hz), `px` screen px a move at most; lifted unless keep
async function touch(g, pts, { perFrame = 1, px = 9, keep = false, id = 7 } = {}) {
  const moves = [];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / px));
    for (let k = 1; k <= n; k++) moves.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  await g.down(pts[0][0], pts[0][1], id);
  for (let i = 0; i < moves.length; i++) { if (i % perFrame === 0) await g.frames(1, { quiet: true }); await g.move(moves[i][0], moves[i][1], id); }
  await g.frames(1);
  if (!keep) { const l = moves.at(-1) || pts[0]; await g.up(l[0], l[1], id); await g.frames(1); }
}
// a quiet night (waves off) with one ninja held in his wind-up at dx; the number and calls cleared
async function one(t, { w = 844, h = 390, night = 4, dx = 150, kit = 'throw', save } = {}) {
  const g = await duel(t, { w, h, save, lean: true });
  await P(g, () => { window.__engine.save.set('lessonDone', true); geo.pickNight(arg); window.__engine.setScene('play'); return 1; }, night); await g.frames(2);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = 0; S.calls = []; return 1; });
  const id = await P(g, () => { const b = geo.spawn({ kit: arg.kit, s: arg.dx < 0 ? -1 : 1 }); b.x = T.stage.ronin + arg.dx; b.speed = 0; b.gt = 99; b.held = true; b.state = 'tell'; b.wt = 100; b.st = 5; return b.id; }, { kit, dx });
  await g.frames(2);
  const m = await P(g, () => { const e = S.fighters.find((f) => f.id === arg); return { chest: geo.marks(e).chest, head: geo.marks(e).head }; }, id);
  return { g, id, m };
}
const state = (g) => P(g, () => ({ bal: S.bal, score: S.score, kills: S.kills, calls: geo.calls().map((c) => [c.kind, c.ticks, c.empty || 0]), cps: [...new Set(S.halves.map((h) => h.cp))].map((c) => c.n) }));

export default async function (t) {
  // literals from ronin-v43: zig-zag touches over night 4's first waves, across the living men on each side (turns, never back over a falling body)
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390 });
    await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.game.scenes.play.geo.pickNight(4); E.setScene('play'); }); await g.frames(2);
    await P(g, () => { S.inv = 1e9; return 1; }); // he cannot be hurt, so every touch is made
    const seen = [];
    for (let k = 0; k < 16; k++) {
      await g.frames(40);
      const x0 = k % 2 ? 394 : 90, top = (k % 3) * 15;
      await touch(g, [[x0, 385], [x0 + 180, top], [x0 + 360, 385]], { perFrame: 1 + (k % 2), px: 16 });
      seen.push(await P(g, () => Math.max(0, ...S.halves.map((h) => h.cp.n))));
    }
    await g.frames(30);
    const r = await P(g, () => ({ over: S.over, kills: S.kills, home: S.disarms, bal: S.bal, score: S.score, chain: S.chain, best: S.bestChain, hearts: S.lives }));
    t.eq('night 4, sixteen touches shaped like a roof (each a turn of 123 to 128 degrees between men on either leg) over its waves: kills, went home, number, score, chain and hearts as the same touches gave before the turn rule (literals retaken at ronin-v47: a thrower now throws once, so the men of the night differ; v43 gave 7, 1, -5, 303, 7, 7, 3; retaken at v0.17: night 4 is on the road down, its drops and beam runs leave from the bough and the eave, so men reach the touches at other moments; v47 gave 4, 2, 0, 234, 2, 3, 3; retaken at v0.17.1: the perches lowered to the painting\'s edge and the five climb there instead, v0.17 gave 4, 1, -2, 168, 1, 3, 3; retaken at v0.32: arrivals come down outside their reach and a thrower more walks in each wave, so the score differs by 3; v0.17.1 gave 5, 1, -3, 199, 2, 3, 3)', r, { over: false, kills: 5, home: 2, bal: -1, score: 277, chain: 2, best: 5, hearts: 3 }); // v0.43: retaken once (the night's time in ticks of 1/3600 s moves every whole-frame timer by a frame; before it gave 4, 3, 2, 315, 2, 5, 3); v0.37: retaken: these touches cross throwers' kunai in their fists, which now disarm instead of bouncing; v0.32 gave 5, 1, -3, 196, 2, 3, 3
    t.ok('...and none of them cut a falling body twice (so the turn changed nothing)', seen.every((n) => n <= 1), JSON.stringify(seen));
  }

  // the turn itself, counted (S.cutId rises once a touch-down and once a turn), through the real input path at 60 and 120 Hz, in stage units
  {
    const { g } = await one(t, { dx: 300 });
    const sv = await P(g, () => geo.toScreen(0, 0).x - geo.toScreen(-1, 0).x);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const at = (x, y) => [422 + x * sv, 150 + y * sv]; // well clear of every man
    const arc = (r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return at(r * Math.cos(a), r * Math.sin(a)); });
    const turnBy = (deg, l1 = 60, l2 = 60) => { const a = deg * Math.PI / 180; return [at(-l1, 0), at(0, 0), at(l2 * Math.cos(a), -l2 * Math.sin(a))]; };
    const shaky = () => { const out = []; for (let i = 0; i <= 30; i++) out.push(at(-120 + i * 8 + (rnd() - 0.5) * 5, (rnd() - 0.5) * 7)); return out; };
    const zig = (legs, len = 70, w = 25) => Array.from({ length: legs + 1 }, (_, i) => at(-60 + i * w * 0.6 + (i % 2 ? len * 0.3 : 0), i % 2 ? len : 0));
    const uTurn = (r) => [at(-80, -r), at(0, -r), ...arc(r, -Math.PI / 2, Math.PI / 2, 12).slice(1), at(-80, r)];
    const cases = [
      ['a straight stroke', [at(-100, -20), at(100, 30)], 0], ['a gentle curve (a quarter circle)', arc(90, Math.PI, Math.PI * 1.5), 0],
      ['a curved slash (half a circle)', arc(60, Math.PI * 0.75, Math.PI * 1.75), 0], ['a shaky thumb, going one way', shaky(), 0],
      ['a 100 degree bend', turnBy(100), 0], ['a 125 degree turn', turnBy(125), 1], ['back on itself after 18 units', turnBy(170, 18), 0], ['back on itself after 32 units', turnBy(170, 32), 1],
      ['a rounded U-turn (radius 15)', uTurn(15), 1], ['a scribble of three legs', zig(3), 2], ['a scribble of five legs', zig(5), 4],
    ];
    for (const hz of [1, 2]) for (const [name, pts, want] of cases) {
      const c0 = await P(g, () => S.cutId);
      await touch(g, pts, { perFrame: hz, px: hz === 2 ? 5 : 10 }); await g.frames(2);
      t.eq(`${hz * 60} Hz: ${name}: ${want} turn${want === 1 ? '' : 's'}`, (await P(g, () => S.cutId)) - c0 - 1, want);
    }
  }

  // one touch: across a standing man, back through his falling body, across again: BUTCHERED, -3 in all, his CUT replaced; at both sizes, nights 2 and 4
  const scribble = async (g, m, legs = 3, o = {}, along = false) => { // legs across his chest (or along his body), about 100 units each, back and forth, drifting
    const pts = []; for (let i = 0; i <= legs; i++) { const s = i % 2 ? 50 : -50, d = (i - legs / 2) * 5; pts.push(await scr(g, along ? [m.chest[0] + d * 0.6, m.chest[1] + 10 + s * 0.9] : [m.chest[0] + s, m.chest[1] + d])); }
    await touch(g, pts.map((q) => [q.x, q.y]), o);
  };
  const seps = async (g, m) => { // three separate touches, as today
    for (const [i, d] of [[0, [1, 0.15]], [1, [0, 1]], [2, [1, -0.4]]]) {
      const a = await scr(g, [m.chest[0] - d[0] * 60, m.chest[1] + i * 8 - d[1] * 60]), b = await scr(g, [m.chest[0] + d[0] * 60, m.chest[1] + i * 8 + d[1] * 60]);
      await touch(g, [[a.x, a.y], [b.x, b.y]], { px: 12 }); await g.frames(3);
    }
  };
  for (const night of [2, 4]) for (const [w, h] of [[844, 390], [667, 375]]) {
    let { g, m } = await one(t, { w, h, night });
    await seps(g, m); await g.frames(2); const sep = await state(g); await g.close();
    t.ok(`night ${night}, ${w}x${h}: three separate touches: BUTCHERED, -3, as today`, sep.bal === -3 && sep.calls.length === 1 && sep.calls[0][0] === 'butcher' && sep.calls[0][1] === 3, JSON.stringify(sep));
    for (const [hz, px, along, kit] of [[1, 10, false, 'throw'], [2, 5, false, 'throw'], [1, 5, false, 'slash'], [1, 18, false, 'brute'], [2, 3, false, 'throw'], [1, 10, true, 'throw']]) {
      ({ g, m } = await one(t, { w, h, night, kit }));
      await scribble(g, m, 3, { perFrame: hz, px }, along); await g.frames(2); const r = await state(g);
      t.ok(`night ${night}, ${w}x${h}, ${hz * 60} Hz, ${px * hz * 60} px/s${along ? ', along his body' : ''}, a ${kit}: one touch of three legs through one man: one BUTCHERED with three ticks, -3 in all, his CUT replaced, scored as three touches are`, r.bal === -3 && r.kills === 1 && r.calls.length === 1 && r.calls[0][0] === 'butcher' && r.calls[0][1] === 3 && (kit !== 'throw' || r.score === sep.score), JSON.stringify({ r, sep: sep.score }));
      await g.close();
    }
    // the finger left resting on the glass after the third leg: already BUTCHERED
    ({ g, m } = await one(t, { w, h, night }));
    await scribble(g, m, 3, { keep: true }); await g.frames(3); const k = await state(g);
    t.ok(`night ${night}, ${w}x${h}: the thumb still down after the third leg: BUTCHERED already`, k.bal === -3 && k.calls.length === 1 && k.calls[0][0] === 'butcher', JSON.stringify(k));
    await g.close();
  }

  // straight through: CUT; one turn back through him: still CUT, -1, the empty third place shown, gone once he can no longer be cut
  {
    let { g, m } = await one(t, {});
    await scribble(g, m, 1); await g.frames(2); let r = await state(g);
    t.ok('one touch straight through: CUT, one tick, -1, no empty place', r.bal === -1 && r.calls.length === 1 && r.calls[0][0] === 'cut' && r.calls[0][1] === 1 && r.calls[0][2] === 0 && r.cps[0] === 1, JSON.stringify(r));
    await g.close();
    ({ g, m } = await one(t, {}));
    await scribble(g, m, 2); await g.frames(2); r = await state(g);
    t.ok('one touch with one turn back through him: still CUT, -1, cut twice; his ticks show two and a third place, empty', r.bal === -1 && r.calls.length === 1 && r.calls[0][0] === 'cut' && r.calls[0][1] === 2 && r.calls[0][2] === 1 && r.cps[0] === 2, JSON.stringify(r));
    const win = await P(g, () => T.kill.window + T.kill.hold);
    await g.frames(Math.ceil(win * 60) + 4); r = await state(g);
    t.ok('his window over: the empty place goes and CUT shows its one tick again', r.calls.length === 1 && r.calls[0][0] === 'cut' && r.calls[0][1] === 1 && r.calls[0][2] === 0 && r.bal === -1, JSON.stringify(r));
    await g.close();
    // beheaded, then one more leg in the same touch: two ticks and the empty third
    ({ g, m } = await one(t, {}));
    // v0.24.1: the way back crosses his head again (where he was cut); v0.24's way back, from the head's far side down below his chest, passes
    // more than T.kill.near from that point, and the PRD's rule 1 makes it no further cut
    const pts = []; for (const p of [[m.head[0] - 40, m.head[1] - 6], [m.head[0] + 40, m.head[1] + 6], [m.head[0] - 30, m.head[1] + 16]]) { const q = await scr(g, p); pts.push([q.x, q.y]); }
    await touch(g, pts); await g.frames(2); r = await state(g);
    t.ok('beheaded, then turned back down through him in the same touch: BEHEADED, -2, two ticks and the empty third', r.bal === -2 && r.calls.length === 1 && r.calls[0][0] === 'behead' && r.calls[0][1] === 2 && r.calls[0][2] === 1, JSON.stringify(r));
    await g.close();
    // a turn shorter than the least travel: the way back is not a new cut
    ({ g, m } = await one(t, {}));
    const a = await scr(g, [m.chest[0], m.chest[1] - 9]), b = await scr(g, [m.chest[0] + 2, m.chest[1] + 9]), c = await scr(g, [m.chest[0] + 4, m.chest[1] - 40]);
    await touch(g, [[a.x, a.y], [b.x, b.y], [c.x, c.y]], { px: 4 }); await g.frames(2); r = await state(g);
    t.ok('cut on a leg of 18 units, then straight back through him: no second cut', r.bal === -1 && r.cps[0] === 1 && r.calls[0][2] === 0, JSON.stringify(r));
    await g.close();
    // a second touch after the window: nothing
    ({ g, m } = await one(t, {}));
    await scribble(g, m, 1); await g.frames(Math.ceil((await P(g, () => T.kill.window)) * 60) + 3);
    const q0 = await scr(g, [m.chest[0] - 10, m.chest[1] - 40]), q1 = await scr(g, [m.chest[0] + 10, m.chest[1] + 60]);
    await touch(g, [[q0.x, q0.y], [q1.x, q1.y]]); await g.frames(2); r = await state(g);
    t.ok('a second touch after the window: nothing (still one cut, CUT, -1)', r.bal === -1 && (r.cps[0] || 1) === 1 && r.calls.every((c) => c[0] === 'cut' && c[2] === 0), JSON.stringify(r));
    await g.close();
  }

  // v0.24.1: a scribble over one man with a second living man close behind; a loop; the same-touch window's edges; pause, the last heart
  // and the night's end in the middle of a slow butchery
  {
    const g = await V.night(t, { w: 844, h: 390, n: 4 });
    const scrib = async (ms, sh, o = { px: 10 }) => { const c = sh.phi ? [ms[0].chest[0], ms[0].chest[1] + 12] : ms[0].chest; await V.touch(g, await V.toScr(g, V.scribble(c, sh)), o); await g.frames(3); return V.state(g); };
    // 40 units behind him, the second man is under the scribble's first leg too: both are scribbled across three times, both BUTCHERED (-6)
    let ms = await V.place(g, [{ kit: 'brute', dx: 150 }, { kit: 'brute', dx: 190 }]);
    let r = await scrib(ms, {});
    t.ok('a scribble across one man (legs 50 each way), a second man 40 behind him and under the same legs: both killed by the first leg, both cut three times, both BUTCHERED, -6', r.kills === 2 && r.bal === -6 && r.calls.filter((c) => c[0] === 'butcher').length === 2, JSON.stringify(r));
    await g.frames(100);
    // a scribble along the first man's body, the second 110 behind and clear of it: only the first is butchered (at 40 to 70 behind, in this
    // setup, the first leg kills the man behind as well, at the front man's place: noted in the v0.24.1 builder's report, not chased here)
    ms = await V.place(g, [{ kit: 'brute', dx: 150 }, { kit: 'brute', dx: 260 }]);
    r = await scrib(ms, { phi: Math.PI / 2, amps: [45, 45, 45, 45], drift: 2 });
    let alive = await V.P(g, () => S.fighters.filter((f) => !f.dead).map((f) => f.id));
    t.ok('a scribble along one man\'s body, a second man 110 behind him: the first BUTCHERED, -3; the second untouched and standing', r.kills === 1 && r.bal === -3 && r.calls.length === 1 && r.calls[0][0] === 'butcher' && alive.includes(ms[1].id), JSON.stringify({ r, alive }));
    await g.frames(100);
    // the legs reach the man behind only on their far ends: each leg that strikes him then cuts no falling body, so the one in front is cut by
    // the legs that strike nobody (a scribble of five legs: kill, a leg that kills the second man, then back, out, back)
    ms = await V.place(g, [{ kit: 'brute', dx: 150 }, { kit: 'brute', dx: 205 }]);
    r = await scrib(ms, { amps: [40, 10, 40, 75, 40, 75] });
    t.ok('a scribble over one man whose far ends reach a second man behind: the first BUTCHERED by the legs that struck nobody, the second killed once and never by a leg that struck the first', r.kills === 2 && r.calls.some((c) => c[0] === 'butcher') && r.bal <= -4 && r.bal >= -6, JSON.stringify(r));
    await g.frames(100);
    // a spiral of one and a half loops over him: a loop comes back on itself but is no turn, so no butchery
    for (const R of [40, 30]) {
      const [m] = await V.place(g, [{ kit: 'throw', dx: 150 }]);
      const c = m.chest, pts = Array.from({ length: 55 }, (_, i) => { const a = Math.PI * 3 * i / 54, rr = R * (1 - 0.5 * i / 54); return [c[0] + rr * Math.cos(a + Math.PI), c[1] + rr * Math.sin(a + Math.PI)]; });
      const c0 = await V.P(g, () => S.cutId);
      await V.touch(g, await V.toScr(g, pts), { px: 10 }); await g.frames(3); r = await V.state(g);
      const turns = (await V.P(g, () => S.cutId)) - c0 - 1;
      t.ok(`a spiral of one and a half loops (radius ${R} closing to ${R / 2}) over one man: no turn, not BUTCHERED`, turns === 0 && !r.calls.some((q) => q[0] === 'butcher') && r.kills === 1, JSON.stringify({ r, turns }));
      await g.frames(100);
    }
    // the window for a further leg of the same touch: the finger rests at the corner after the second cut, then comes back across him in one move
    for (const [name, early, want] of [['just inside', -3, true], ['on the last frame of', 3, true], ['just outside', 4, false]]) {
      const [m] = await V.place(g, [{ kit: 'brute', dx: 150 }]);
      const p = await V.toScr(g, [[m.chest[0] - 50, m.chest[1]], [m.chest[0] + 50, m.chest[1] + 4], [m.chest[0] - 50, m.chest[1] + 8], [m.chest[0] + 50, m.chest[1] + 12]]);
      await g.down(p[0][0], p[0][1], 7);
      for (const [a, b] of [[p[0], p[1]], [p[1], p[2]]]) for (let k = 1; k <= 10; k++) { await g.frames(1); await g.move(a[0] + (b[0] - a[0]) * k / 10, a[1] + (b[1] - a[1]) * k / 10, 7); }
      await g.frames(1);
      const t0 = await V.P(g, () => { const cp = S.halves[0] && S.halves[0].cp; return cp ? { t: cp.t, hold: cp.hold, n: cp.n, w: T.kill.windowSame } : null; });
      const wait = Math.round((t0.w - t0.t + Math.max(0, t0.hold)) * 60) + early; // the hold after a cut stops his clock; v0.43: with the night's time in ticks the third leg at +3 lands exactly on the window's end, which counts as inside; +4 is outside
      await g.frames(Math.max(0, wait - 1));
      await g.move(p[3][0], p[3][1], 7); await g.frames(2);
      r = await V.state(g); await g.up(p[3][0], p[3][1], 7); await g.frames(2);
      const got = r.calls.some((c) => c[0] === 'butcher');
      t.ok(`a third leg of the same touch ${name} T.kill.windowSame after the second cut: ${want ? 'BUTCHERED, -3' : 'nothing, CUT, -1'}`, t0.n === 2 && got === want && r.bal === (want ? -3 : -1), JSON.stringify({ t0, wait, r }));
      await g.frames(100);
    }
    // pause in the middle of a slow butchery (after two cuts): the touch ends as if lifted; nothing more is cut, the number stays, no error
    {
      const [m] = await V.place(g, [{ kit: 'brute', dx: 150 }]);
      const pts = await V.toScr(g, V.scribble(m.chest, {}));
      await V.touch(g, pts.slice(0, 3), { px: 3, keep: true });
      const a = await V.state(g);
      await V.P(g, () => { window.__engine.game.scenes.play.pauseNow(); return 1; }); await g.frames(30);
      const b = await V.state(g);
      await V.P(g, () => { S.pause = null; return 1; });
      await g.move(pts[3][0], pts[3][1], 7); await g.frames(2); await g.up(pts[3][0], pts[3][1], 7); await g.frames(60);
      const c = await V.state(g);
      t.ok('a slow butchery paused after its second cut: paused, nothing moves on him and nothing is lost; the touch ends there, so no BUTCHERED, and the number stays -1 after', a.cuts[0] === 2 && b.cuts[0] === 2 && JSON.stringify(a.cuts) === JSON.stringify(b.cuts) && !c.calls.some((q) => q[0] === 'butcher') && c.bal === -1, JSON.stringify({ a, b, c }));
      await g.frames(100);
    }
    await g.close();
  }
  // the last heart lost, and the night's end, in the middle of a slow butchery: the dawn comes and its number is the number of the night
  for (const how of ['the last heart', 'the incense out']) {
    const g = await V.night(t, { w: 844, h: 390, n: 4 });
    const [m, k] = await V.place(g, how === 'the last heart' ? [{ kit: 'brute', dx: 150 }, { kit: 'slash', dx: -70, tell: 0.995 }] : [{ kit: 'brute', dx: 150 }]);
    const pts = await V.toScr(g, V.scribble(m.chest, {}));
    await V.touch(g, pts.slice(0, 3), { px: 3, keep: true });
    if (how === 'the last heart') await V.P(g, () => { S.inv = 0; S.lives = 1; const e = S.fighters.find((f) => f.id === arg); e.held = false; e.st = e.wt - 0.01; return 1; }, k.id); // the man on his other side strikes now
    else await V.P(g, () => { S.clock = 0.01; return 1; });
    await g.until(() => window.__engine.game.scenes.play.state.over, 240).catch(() => {});
    await V.touch(g, [pts[2], pts[3]], { px: 3, keep: true }).catch(() => {});
    await g.frames(60);
    const r = await V.P(g, () => { const res = window.__engine.ledger.entries.filter((e) => e.k === 'result').at(-1); return { over: S.over, bal: S.bal, res: res && res.d.bal, calls: geo.calls().map((c) => c.kind) }; });
    t.ok(`${how} in the middle of a slow butchery: the night ends, and the dawn's number is the night's number (-1 if the end came before the third cut, -3 if after)`, r.over && r.res === r.bal && (r.bal === -1 || r.bal === -3), JSON.stringify(r));
    await g.close();
  }

  // v0.27: the one-touch butchery that takes the number into BLOOD gives the hearts back, as three touches would (was: blood held, a heart for
  // a butchered man, as v0.18 had it)
  {
    const { g, m } = await one(t, { night: 2, save: undefined });
    await P(g, () => { window.__engine.save.set('nights', { 2: { seals: { fire: 'blood' } } }); geo.pickNight(2); window.__engine.setScene('play'); return 1; }); await g.frames(1);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = -32; S.lives = 2; return 1; }); await g.frames(70);
    const id = await P(g, () => { const b = geo.spawn({ kit: 'throw', s: 1 }); b.x = T.stage.ronin + 150; b.speed = 0; b.gt = 99; b.held = true; b.state = 'tell'; b.wt = 100; b.st = 5; return b.id; });
    await g.frames(2); const m2 = await P(g, () => ({ chest: geo.marks(S.fighters.find((f) => f.id === arg)).chest }), id); void m;
    await scribble(g, m2, 3); const b = await state(g); await g.frames(90);
    const r = await P(g, () => ({ lives: S.lives, given: geo.power().given }));
    t.ok('at -32 on night 2 with two hearts: the one-touch butchery (-3) reaches BLOOD (-35) and gives the third', b.calls.some((c) => c[0] === 'butcher') && r.lives === 3 && r.given === 1, JSON.stringify({ r, b }));
    await g.close();
  }

  // night 1, the brush: a scribble marks him and nothing more
  {
    const { g, m } = await one(t, { night: 1 });
    await scribble(g, m, 3); await g.frames(2); const r = await state(g);
    t.ok('night 1: a three-leg scribble through a man puts him down once and nothing more (no second cut, no butchery)', r.kills === 1 && r.cps[0] === 1 && !r.calls.some((c) => c[0] === 'butcher') && r.bal === 0, JSON.stringify(r));
    await g.close();
  }

  // bullet time: a zig-zag inside one line is one mark; three lines across one man still butcher
  {
    const g = await duel(t, { lean: true });
    const ids = [], ms = [];
    for (const dx of [-170, 170]) { const id = await P(g, () => { const b = geo.spawn({ kit: 'throw', s: arg < 0 ? -1 : 1 }); b.x = T.stage.ronin + arg; b.speed = 0; b.gt = 99; b.held = true; b.state = 'tell'; b.wt = 100; b.st = 5; return b.id; }, dx); ids.push(id); }
    await g.frames(2);
    for (const id of ids) ms.push(await P(g, () => ({ chest: geo.marks(S.fighters.find((f) => f.id === arg)).chest }), id));
    await P(g, () => { S.inv = 99; S.focus = 1; S.bal = 0; return 1; });
    await tapShu(g); // v0.37: the shuriken is the button
    await g.until(() => { const pk = window.__engine.game.scenes.play.state.pk; return pk && pk.ph === 'draw'; }, 120);
    await scribble(g, ms[0], 3);
    for (const d of [[1, 0.2], [0, 1], [1, -0.5]]) { const a = await scr(g, [ms[1].chest[0] - d[0] * 40, ms[1].chest[1] - d[1] * 40]), b = await scr(g, [ms[1].chest[0] + d[0] * 40, ms[1].chest[1] + d[1] * 40]); await touch(g, [[a.x, a.y], [b.x, b.y]]); }
    const k = await P(g, () => S.pk.marks.map((q) => [q.e.id, q.kind, q.lines.length]));
    const by = (id) => k.find((q) => q[0] === id) || [];
    t.ok('bullet time: a three-leg zig-zag in one line across a man is one mark (not BUTCHERED); three lines across the other are', by(ids[0])[1] !== 'butcher' && by(ids[0])[2] === 1 && by(ids[1])[1] === 'butcher', JSON.stringify(k));
    await g.close();
  }
}
