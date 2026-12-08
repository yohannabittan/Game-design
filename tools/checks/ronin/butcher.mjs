// v0.24: butchery by one hand. A sharp turn within one touch begins a new cut on a falling body (and nothing else); a falling body can be cut
// for T.kill.window after the cut before; the second cut shows an empty third place under his call-out.
import { duel } from './_kit.mjs';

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
  for (let i = 0; i < moves.length; i++) { if (i % perFrame === 0) await g.frames(1); await g.move(moves[i][0], moves[i][1], id); }
  await g.frames(1);
  if (!keep) { const l = moves.at(-1) || pts[0]; await g.up(l[0], l[1], id); await g.frames(1); }
}
// a quiet night (waves off) with one ninja held in his wind-up at dx; the number and calls cleared
async function one(t, { w = 844, h = 390, night = 4, dx = 150, kit = 'throw', save } = {}) {
  const g = await duel(t, { w, h, save });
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
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390 });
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
    t.eq('night 4, sixteen touches shaped like a roof (each a turn of 123 to 128 degrees between men on either leg) over its waves: kills, went home, number, score, chain and hearts as the same touches gave before the turn rule (literals retaken at ronin-v47: a thrower now throws once, so the men of the night differ; v43 gave 7, 1, -5, 303, 7, 7, 3)', r, { over: false, kills: 4, home: 2, bal: 0, score: 234, chain: 2, best: 3, hearts: 3 });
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
    const pts = []; for (const p of [[m.head[0] - 40, m.head[1] - 6], [m.head[0] + 40, m.head[1] + 6], [m.chest[0], m.chest[1] + 40]]) { const q = await scr(g, p); pts.push([q.x, q.y]); }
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

  // blood held at blood: the one-touch butchery gives a heart, as three touches do
  {
    const { g, m } = await one(t, { night: 2, save: undefined });
    await P(g, () => { window.__engine.save.set('nights', { 2: { seals: { fire: 'blood' } } }); geo.pickNight(2); window.__engine.setScene('play'); return 1; }); await g.frames(1);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = -50; S.lives = 2; return 1; }); await g.frames(70);
    const id = await P(g, () => { const b = geo.spawn({ kit: 'throw', s: 1 }); b.x = T.stage.ronin + 150; b.speed = 0; b.gt = 99; b.held = true; b.state = 'tell'; b.wt = 100; b.st = 5; return b.id; });
    await g.frames(2); const m2 = await P(g, () => ({ chest: geo.marks(S.fighters.find((f) => f.id === arg)).chest }), id); void m;
    await scribble(g, m2, 3); const b = await state(g); await g.frames(90);
    const r = await P(g, () => ({ lives: S.lives, given: geo.power().given }));
    t.ok('blood held at -50 with two hearts: the one-touch butchery gives the third, as today', b.calls.some((c) => c[0] === 'butcher') && r.lives === 3 && r.given === 1, JSON.stringify({ r, b }));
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
    const g = await duel(t, {});
    const ids = [], ms = [];
    for (const dx of [-170, 170]) { const id = await P(g, () => { const b = geo.spawn({ kit: 'throw', s: arg < 0 ? -1 : 1 }); b.x = T.stage.ronin + arg; b.speed = 0; b.gt = 99; b.held = true; b.state = 'tell'; b.wt = 100; b.st = 5; return b.id; }, dx); ids.push(id); }
    await g.frames(2);
    for (const id of ids) ms.push(await P(g, () => ({ chest: geo.marks(S.fighters.find((f) => f.id === arg)).chest }), id));
    await P(g, () => { S.inv = 99; S.focus = 1; S.bal = 0; return 1; });
    const c = await g.ev(() => ({ x: window.__engine.w / 2, y: 30 })); await g.tap(c.x, c.y);
    await g.until(() => { const pk = window.__engine.game.scenes.play.state.pk; return pk && pk.ph === 'draw'; }, 120);
    await scribble(g, ms[0], 3);
    for (const d of [[1, 0.2], [0, 1], [1, -0.5]]) { const a = await scr(g, [ms[1].chest[0] - d[0] * 40, ms[1].chest[1] - d[1] * 40]), b = await scr(g, [ms[1].chest[0] + d[0] * 40, ms[1].chest[1] + d[1] * 40]); await touch(g, [[a.x, a.y], [b.x, b.y]]); }
    const k = await P(g, () => S.pk.marks.map((q) => [q.e.id, q.kind, q.lines.length]));
    const by = (id) => k.find((q) => q[0] === id) || [];
    t.ok('bullet time: a three-leg zig-zag in one line across a man is one mark (not BUTCHERED); three lines across the other are', by(ids[0])[1] !== 'butcher' && by(ids[0])[2] === 1 && by(ids[1])[1] === 'butcher', JSON.stringify(k));
    await g.close();
  }
}
