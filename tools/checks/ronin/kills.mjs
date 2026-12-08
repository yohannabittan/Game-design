// v0.11 A: the three kinds of kill (CUT -1, BEHEADED -2, BUTCHERED -3 for three strokes on one man), a CUT counting at any depth (v0.14.3), bullet time's three marks on every kind of fighter and what each stroke of it becomes, and throwers that never leap or throw unseen.
import { duel, put, into, cut as cutStroke } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo, T = window.__engine.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const marks = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); const m = geo.marks(e); return { head: m.head, r: m.r, chest: m.chest, hand: m.hand }; }, id);
const state = (g) => P(g, () => ({ bal: S.bal, calls: geo.calls().map((c) => [c.kind, c.ticks]), dead: S.kills, pieces: geo.pieces() }));
const ninja = async (g, dx = 150) => { const id = await put(g, { kit: 'throw', dx, tell: 0.05 }); await P(g, () => { S.inv = 99; S.bal = 0; S.calls = []; return 1; }); return id; };
const flick = (g, p, dir, len = 70) => into(g, [p[0] - dir[0] * len, p[1] - dir[1] * len], p, len, 3);

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    // 1. a body stroke is CUT, one tick, -1
    let g = await duel(t, { w, h }); let id = await ninja(g); let m = await marks(g, id);
    await flick(g, m.chest, [1, 0.15]); await g.frames(2); let r = await state(g);
    t.ok(`${w}x${h}: a stroke through his body calls CUT with one red tick and moves the number by -1`, r.dead === 1 && r.bal === -1 && r.calls.length === 1 && r.calls[0][0] === 'cut' && r.calls[0][1] === 1, JSON.stringify(r));
    // one further stroke through the falling body changes nothing but takes a piece
    const p0 = r.pieces; await g.frames(4); await flick(g, [m.chest[0], m.chest[1] + 10], [0, 1]); await g.frames(2); r = await state(g);
    t.ok(`${w}x${h}: one further stroke through him takes a piece and changes nothing else`, r.bal === -1 && r.calls.length === 1 && r.calls[0][0] === 'cut' && r.pieces > p0, JSON.stringify({ r, p0 }));
    // a third: BUTCHERED replaces the CUT, three ticks, -3 in all
    await g.frames(4); await flick(g, [m.chest[0], m.chest[1] + 20], [1, -0.4]); await g.frames(2); r = await state(g);
    t.ok(`${w}x${h}: a third stroke on the same man: BUTCHERED with three ticks replaces his CUT, -3 in all`, r.bal === -3 && r.calls.length === 1 && r.calls[0][0] === 'butcher' && r.calls[0][1] === 3, JSON.stringify(r));

    // 2. a stroke through his head is BEHEADED, two ticks, -2
    g = await duel(t, { w, h }); id = await ninja(g, -160); m = await marks(g, id);
    await flick(g, m.head, [-1, 0.1]); await g.frames(2); r = await state(g);
    t.ok(`${w}x${h}: a stroke through his head calls BEHEADED with two ticks, -2`, r.bal === -2 && r.calls.length === 1 && r.calls[0][0] === 'behead' && r.calls[0][1] === 2, JSON.stringify(r));
    // beheaded, then two more: BUTCHERED, -3 in all (not -2 - 3)
    await g.frames(3); await flick(g, m.chest, [0, 1]); await g.frames(3); await flick(g, [m.chest[0], m.chest[1] + 15], [1, 0.2]); await g.frames(2); r = await state(g);
    t.ok(`${w}x${h}: beheaded and then two more strokes: BUTCHERED, -3 in all`, r.bal === -3 && r.calls.length === 1 && r.calls[0][0] === 'butcher', JSON.stringify(r));
  }

  // 3. not by accident: further strokes after the body has fallen away do nothing, and a quick thumb's three in under the window do
  {
    const g = await duel(t, {}); const id = await ninja(g); const m = await marks(g, id);
    await flick(g, m.chest, [1, 0.15]); await g.frames(40); await flick(g, m.chest, [0, 1]); await g.frames(10); await flick(g, m.chest, [1, -0.3]); await g.frames(2);
    const r = await state(g);
    t.ok('two strokes where he was, after his body has fallen (0.7 s and more), do nothing: still CUT', r.bal === -1 && !r.calls.some((c) => c[0] === 'butcher'), JSON.stringify(r));
    const win = await P(g, () => T.kill.window);
    t.ok('the window for a further cut is short (about 0.6 s from the last cut; v0.24, 0.45 before)', win > 0.25 && win <= 0.62, String(win));
  }

  // 4. a night of CUTs alone ends no deeper than the sword (night 1's first number); beheadings and butchery go on to blood and fire
  {
    const g = await duel(t, {});
    const r = await P(g, () => { geo.pickNight(2); return 1; }); void r; // v0.27: night 2 (night 1 has no red side now)
    await g.ev(() => window.__engine.setScene('play')); await g.frames(2);
    const out = await P(g, () => { S.waves = []; S.pending = []; S.bal = 0; for (let i = 0; i < 40; i++) geo.act('cut', null); const cut = S.bal; for (let i = 0; i < 10; i++) geo.act('behead', null); const deep = S.bal; for (let i = 0; i < 8; i++) geo.act('butcher', null); return { cut, deep, deeper: S.bal, lv: geo.NIGHTS[1].lv.fire, level: geo.balance().level }; });
    t.ok('night 2 (v0.14.3; v0.27: was night 1): forty CUTs reach -40, past the first number; beheadings and butchery carry it on to fire', out.cut === -40 && out.deep < -out.lv[1] && out.deeper <= -out.lv[2] && out.level === -3, JSON.stringify(out));
  }

  // 5. bullet time's three marks: on every kind of fighter in every pose the head mark is on his head (above his chest, inside his painting)
  // and the chest mark on his body
  {
    const g = await duel(t, {});
    const bad = await P(g, () => {
      const out = [], poses = { adv: { state: 'adv' }, walk: { state: 'adv', x0: 0, ph: 4.4 }, tell: { state: 'tell', wt: 100, st: 50 }, strike: { state: 'strike', st: 0.01, done: true }, reel: { state: 'reel', st: 0 }, recover: { state: 'recover', st: 0, rec: 99 } };
      for (const kit of ['throw', 'slash', 'spear', 'brute', 'armor', 'heavy']) for (const s of [1, -1]) for (const pn in poses) {
        S.fighters = []; const e = geo.spawn({ kit, s }); e.x = 437 + s * 180; Object.assign(e, poses[pn]); if (pn === 'walk') e.x0 = e.x - 1;
        const m = geo.marks(e), sh = m.sd(m.head), sc = m.sd(m.chest);
        if (!(sh < 2 && sc < 0 && m.head[1] < m.chest[1] - m.r)) out.push(`${kit} ${s} ${pn}: head ${sh.toFixed(1)} chest ${sc.toFixed(1)} dy ${(m.chest[1] - m.head[1]).toFixed(1)}`);
      }
      return out;
    });
    t.ok('the head mark sits on his head and the body mark on his body, for all six kinds, both facings, six poses each', bad.length === 0, bad.slice(0, 6).join('; '));
  }

  // 6. bullet time: what each stroke touches is his mark; three strokes across one man BUTCHERED; a touched hand is never downgraded
  {
    const g = await duel(t, {});
    const ids = [await put(g, { kit: 'throw', dx: -170, tell: 0.05 }), await put(g, { kit: 'slash', dx: 160, tell: 0.05 }), await put(g, { kit: 'throw', dx: 280, tell: 0.05 })];
    const ms = []; for (const id of ids) ms.push(await marks(g, id));
    await P(g, () => { S.inv = 99; S.focus = 1; S.bal = 0; return 1; });
    const c = await g.ev(() => ({ x: window.__engine.w / 2, y: 30 })); await g.tap(c.x, c.y);
    await g.until(() => { const pk = window.__engine.game.scenes.play.state.pk; return pk && pk.ph === 'draw'; }, 120);
    await flick(g, ms[0].head, [-1, 0.1], 25); // through the first one's head, from in front (his raised hand is behind it)
    for (const d of [[1, 0.2], [0, 1], [1, -0.5]]) await flick(g, ms[1].chest, d, 40); // three across the swordsman
    await flick(g, ms[2].hand, [0, 1], 25); await flick(g, ms[2].chest, [1, 0], 40); // the third's hand, then his body
    const k = await P(g, () => S.pk.marks.map((m) => [m.e.id, m.k, m.kind, m.lines.length]));
    const by = (id) => k.find((q) => q[0] === id) || [];
    t.ok('in bullet time: a stroke through the head marks BEHEADED, three across a man BUTCHERED, his hand then his body stays sent home', by(ids[0])[2] === 'behead' && by(ids[1])[2] === 'butcher' && by(ids[2])[1] === 'dis', JSON.stringify(k));
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return !p || p.ph === 'fall'; }, 900); await g.frames(20);
    const r = await state(g);
    t.ok('they resolve by the table when bullet time ends: -2, -3 and +2', r.bal === -3 && ['behead', 'butcher', 'disarm'].every((q) => r.calls.some((c) => c[0] === q)), JSON.stringify(r));
  }

  // 7. a night of throwers: nobody leaves the ground to attack, and every kunai flies after a wind-up on screen (night 1, 20 s, nobody cut)
  {
    const g = await duel(t, { w: 667, h: 375 });
    await P(g, () => { geo.pickNight(1); return 1; }); await g.ev(() => window.__engine.setScene('play')); await g.frames(2);
    await P(g, () => {
      S.inv = 1e9; window.__log = { fly: 0, bad: [], shots: 0 }; const seen = new Set(), tell = {}, L = window.__log, raf = window.requestAnimationFrame;
      const f = () => { const S = window.__engine.game.scenes.play.state; for (const e of S.fighters) { if (e.state === 'fly' || (e.state === 'strike' && e.y < 325)) L.fly++; tell[e.id] = e.state === 'tell' ? (tell[e.id] || 0) + 1 : e.state === 'strike' ? tell[e.id] : 0; if (e.state === 'tell' && !geo.inView(e)) L.bad.push(['unseen', e.id, Math.round(e.x)]); }
        for (const k of S.shots) if (!seen.has(k)) { seen.add(k); L.shots++; if ((tell[k.by.id] || 0) < 0.68 * 60 * 0.97) L.bad.push(['short', k.by.id, tell[k.by.id]]); } raf(f); };
      raf(f); return 1;
    });
    await g.frames(1200);
    const L = await g.ev(() => window.__log);
    t.ok('night 1, twenty seconds: no ninja leaves the ground to strike, every kunai after a whole wind-up seen on screen', L.fly === 0 && L.bad.length === 0 && L.shots >= 5, JSON.stringify({ fly: L.fly, shots: L.shots, bad: L.bad.slice(0, 5) }));
  }

  // the join with v0.11 B (the pause). 8: paused while a just-killed body is held between cuts, his window is neither lost nor extended
  {
    const E = (g, fn) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo; return (${fn})(); })()`);
    const tapR = (g, r) => g.tap(r.x + r.w / 2, r.y + r.h / 2);
    const body = (g) => P(g, () => { const cp = S.halves.length && S.halves[0].cp; return JSON.stringify(cp ? { t: cp.t, hold: cp.hold, n: cp.n, kind: cp.kind, h: S.halves.map((h) => [h.x, h.y, h.r]) } : null); });
    for (const late of [false, true]) {
      const g = await duel(t, {}); const id = await ninja(g); const m = await marks(g, id);
      await flick(g, m.chest, [1, 0.15]); await g.frames(3); await flick(g, [m.chest[0], m.chest[1] + 10], [0, 1]); await g.frames(1);
      const b0 = JSON.parse(await body(g));
      await tapR(g, await E(g, () => geo.pauseRect(E)));
      const s0 = await body(g); await g.frames(120); const s1 = await body(g);
      t.ok(`pause on a body held between cuts (${late ? 'then wait' : 'then cut'}): two seconds paused, his hold, window and pieces do not move`, b0 && b0.n === 2 && b0.hold > 0 && (await E(g, () => geo.paused())) && s0 === s1, JSON.stringify({ b0: { t: b0 && b0.t, hold: b0 && b0.hold, n: b0 && b0.n }, s0: s0.slice(0, 60), s1: s1.slice(0, 60) }));
      await tapR(g, (await E(g, () => geo.pauseRows(E)))[0]); await g.frames(1);
      const left = JSON.parse(s1);
      if (!late) { // not lost: two seconds paused is far past the 0.6 s window (v0.24), and the third stroke still lands
        await flick(g, [m.chest[0], m.chest[1] + 20], [1, -0.4]); await g.frames(2); const r = await state(g);
        t.ok('resumed at once, the third stroke still lands: BUTCHERED, -3', r.bal === -3 && r.calls.length === 1 && r.calls[0][0] === 'butcher', JSON.stringify(r));
      } else { // not extended: after the hold and window he had left (plus 0.2 s), unpaused, the third stroke does nothing
        await g.frames(Math.ceil((left.hold + 0.6 - left.t + 0.2) * 60)); const w = JSON.parse(await body(g));
        t.ok('resumed, his window runs on from where it stood: 0.2 s past it after the hold and window he had left', w.hold <= 0 && w.t > 0.6 && w.t < 0.6 + 0.3, JSON.stringify({ t: w.t, hold: w.hold }));
        await flick(g, [m.chest[0], m.chest[1] + 20], [1, -0.4]); await g.frames(2); const r = await state(g);
        t.ok('then a third stroke does nothing: not BUTCHERED, still -1', r.bal === -1 && !r.calls.some((q) => q[0] === 'butcher') && r.pieces === w.h.length, JSON.stringify(r));
      }
      t.eq('no console errors', g.errors(), []);
      await g.close();
    }

    // 9: paused in bullet time with the thumb down, the seconds left (the ring's size and the bar's length) stay as they were
    {
      const g = await duel(t, {}); await ninja(g, 170);
      await P(g, () => { S.focus = 1; return 1; });
      const c = await g.ev(() => ({ x: window.__engine.w / 2, y: 30 })); await g.tap(c.x, c.y);
      await g.until(() => { const pk = window.__engine.game.scenes.play.state.pk; return pk && pk.ph === 'draw'; }, 120);
      await g.down(200, 200, 3); await g.frames(1); await g.move(230, 230, 3); await g.frames(20);
      const left = () => P(g, () => ({ rem: geo.btLeft(), ph: S.pk && S.pk.ph, t: S.pk && S.pk.t, lim: S.pk && S.pk.limit, down: S.down }));
      // v0.17: the button pauses on a tap (the lift), so the seconds are read once the second thumb is down and before it lifts
      const r = await E(g, () => geo.pauseRect(E)); await g.down(r.x + r.w / 2, r.y + r.h / 2, 4); await g.frames(1);
      const a = await left(); await g.up(r.x + r.w / 2, r.y + r.h / 2, 4);
      const b = await left(); await g.frames(240); const c2 = await left();
      t.ok('paused in bullet time, four seconds: the seconds left (ring and bar) are exactly where they were', a.ph === 'draw' && a.rem > 0.2 && a.rem < 1 && b.rem === a.rem && c2.rem === a.rem && b.t === a.t && c2.t === a.t, JSON.stringify({ a, b, c2 }));
      await g.up(260, 240, 3);
      await tapR(g, (await E(g, () => geo.pauseRows(E)))[0]);
      const d = await left();
      t.ok('resumed: bullet time carries on from there, one frame on (no seconds lost or given)', d.ph === 'draw' && Math.abs(a.rem - d.rem - (1 / 60) / a.lim) < 1e-9, JSON.stringify({ a, d }));
      await g.down(300, 200, 3); await g.frames(2);
      const e2 = await left();
      t.ok('a fresh touch shows the ring again at the size the seconds left give it', e2.down && e2.rem > 0 && e2.rem <= d.rem && d.rem - e2.rem < 4 / 60 / a.lim, JSON.stringify(e2));
      await g.up(300, 200, 3);
      t.eq('no console errors', g.errors(), []);
      await g.close();
    }

    // 10: a night with a BUTCHERED man: at dawn a stray touch does nothing, the seal opens the seven seals, again and journey work
    {
      const g = await duel(t, {}); await g.ev(() => { window.__engine.save.set('lessonDone', true); });
      const id = await ninja(g); const m = await marks(g, id);
      await flick(g, m.chest, [1, 0.15]); await g.frames(3); await flick(g, [m.chest[0], m.chest[1] + 10], [0, 1]); await g.frames(3); await flick(g, [m.chest[0], m.chest[1] + 20], [1, -0.4]); await g.frames(2);
      const r = await state(g);
      t.ok('the night has a BUTCHERED man', r.dead === 1 && r.calls.some((q) => q[0] === 'butcher'), JSON.stringify(r));
      await P(g, () => { S.bal -= 4; S.fighters = []; S.shots = []; S.waves = []; S.pending = []; S.clock = 0.01; return 1; });
      await g.until(() => window.__engine.game.scenes.play.state.over, 120);
      await P(g, () => { const D = S.dawn; D.skip = true; D.t = Math.max(D.t, D.readyAt); S.hs = 0; S.overAt = S.now - T.over.wait + 0.3; return 1; });
      await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.now - S.overAt > window.__engine.game.TUNING.over.wait + 0.35; }, 1500);
      const D = await E(g, () => ({ R: geo.dawnRects(E), s: geo.sealRect(E), cas: S.dawn.cas, ways: S.dawn.ways }));
      t.ok('at dawn: he is counted as fallen, and a seal is shown', D.cas === 1 && D.s && D.ways.length > 0, JSON.stringify({ cas: D.cas, ways: D.ways, s: !!D.s }));
      await g.tap(422, 195); await g.frames(2);
      t.ok('a touch off the buttons and the seal does nothing', await E(g, () => E.sceneName === 'play' && S.over && !geo.card()), '');
      await tapR(g, D.s); await g.frames(2);
      t.ok('the seal opens the seven seals', await E(g, () => geo.card()), '');
      await tapR(g, D.R.again); await g.frames(2);
      t.ok('a touch closes them and does nothing else', await E(g, () => !geo.card() && S.over && E.sceneName === 'play'), '');
      await tapR(g, D.R.journey); await g.frames(2);
      t.eq('"journey" goes to the journey', await E(g, () => E.sceneName), 'journey');
      t.eq('no console errors', g.errors(), []);
      await g.close();
    }
  }

  // 11 (v0.14.3): real strokes on nights 2 and 4 from a number already below the first level (-15): a CUT is -1 with its red tick, a
  // disarm +2, BEHEADED -2, BUTCHERED -3. (Night 1's brush, where a body is MARKED and nothing moves, is pinned in hermitage.mjs.)
  for (const night of [2, 4]) {
    const g = await duel(t, {}); await g.ev(() => { window.__engine.save.set('lessonDone', true); });
    await P(g, () => { geo.pickNight(arg); window.__engine.setScene('play'); return 1; }, night); await g.frames(2);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
    const one = async (dx, how) => {
      const id = await put(g, { kit: 'throw', dx, tell: 0.05 }); await P(g, () => { S.inv = 99; S.bal = -15; S.calls = []; return 1; });
      const m = await marks(g, id);
      if (how === 'cut') await flick(g, m.chest, [1, 0.15]);
      if (how === 'head') await flick(g, m.head, [-1, 0.1]);
      if (how === 'butcher') { await flick(g, m.chest, [1, 0.15]); await g.frames(3); await flick(g, [m.chest[0], m.chest[1] + 10], [0, 1]); await g.frames(3); await flick(g, [m.chest[0], m.chest[1] + 20], [1, -0.4]); }
      await g.frames(3);
      const r = await P(g, () => ({ bal: S.bal, calls: geo.calls().map((c) => [c.kind, c.ticks, c.ink]), kills: S.kills }));
      await P(g, () => { S.fighters = []; S.calls = []; return 1; }); await g.frames(10);
      return r;
    };
    let r = await one(150, 'cut');
    t.ok(`night ${night}, from -15: a CUT moves it to -16, red with one tick`, r.bal === -16 && r.calls.length === 1 && r.calls[0].join() === 'cut,1,fire', JSON.stringify(r));
    r = await one(-160, 'head');
    t.ok(`night ${night}, from -15: BEHEADED moves it to -17`, r.bal === -17 && r.calls[0][0] === 'behead', JSON.stringify(r));
    r = await one(150, 'butcher');
    t.ok(`night ${night}, from -15: BUTCHERED is -3 in all, to -18`, r.bal === -18 && r.calls.length === 1 && r.calls[0][0] === 'butcher', JSON.stringify(r));
    const id = await put(g, { kit: 'slash', dx: -110 }); await P(g, () => { S.inv = 99; S.bal = -15; S.calls = []; return 1; });
    const hd = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id);
    await cutStroke(g, hd, Math.PI / 2 + 0.5, 70); await g.frames(4);
    r = await P(g, () => ({ bal: S.bal, dis: S.disarms, call: geo.calls().at(-1) }));
    t.ok(`night ${night}, from -15: a disarm moves it +2, to -13, pale`, r.dis === 1 && r.bal === -13 && r.call.ink === 'void', JSON.stringify(r));
    t.eq(`night ${night}: no console errors`, g.errors(), []);
    await g.close();
  }
}
