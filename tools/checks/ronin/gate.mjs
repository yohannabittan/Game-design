// v0.31 (prd-v0.31 acceptance 1 to 9): night 5, the city gate, one way in. The fifth stop on the road (open after a seal on night 4, a
// small unlit moon without one, in the release channel); the first arrival's painting, A MEMORY RETURNS, the night's line; the place at three
// sizes and the rooftop when its paintings are blocked; the whole seeded night untouched: nobody from the left, walkers out of the doorway,
// throwers along the eave, climbers up the bank on the gate's side, the hand-written opening and the column's gaps; a walker untouchable until
// wholly in front of the doorway's light; a thrower on the eave whole on screen; the levels and the seal in night 5's place; the tellings; the
// rims; nights 1 to 4 played by the same strokes end as on ronin-v57 (the literals were measured on v57: `node tools/checks/ronin/_film-gate.mjs base`).
// Set up directly (and said here): saves, the channel, the night picked, the waves off where one man is placed, his invulnerability where a
// night must run untouched, the clock run down for a dawn, the night's number set for the levels' seals. Every cut is a real stroke through the
// input path; every tap on the road is a real tap.
import { cut } from './_kit.mjs';
import { moonAt } from './_road.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, J = E.game.scenes.journey, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const SIZES = [[874, 402], [844, 390], [667, 375]];
const NIGHTS4 = { 1: { best: 10, seals: { void: 'wind' } }, 2: { best: 10, seals: { fire: 'sword' } }, 3: { best: 10, seals: { earth: 'earth' } } };
const SAVE = (n4, extra = {}) => ({ __v: 12, data: { lessonDone: true, dawnSeen: true, last: 4, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, wear: { sword: 'e1' }, nights: n4 ? { ...NIGHTS4, 4: { best: 10, seals: { fire: 'fire' } } } : NIGHTS4, ...extra } });
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
const scene = (g) => g.ev(() => window.__engine.sceneName);
// a night picked and entered directly (not the player's way: no story beats), the waves off unless asked
async function night(g, n, waves = false) {
  await g.ev(([n, waves]) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } }, [n, waves]);
  await g.frames(2);
}
async function open(t, { w = 844, h = 390, raw, block = false } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, raw });
  if (block) { await g.page.route('**/assets/gate-{back,mid,ground}.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  await ready(g); return g;
}
// the box of everything drawn for one man (screen px), from the frame rendered with and without him; null when nothing is
const drawnBox = (g, id) => g.ev((id) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, c = document.querySelector('canvas'), x = c.getContext('2d'), d = E.dpr, W = c.width, H = c.height, keep = S.fighters;
  P.render(x, E); const A = x.getImageData(0, 0, W, H).data; S.fighters = keep.filter((f) => f.id !== id); P.render(x, E); const B = x.getImageData(0, 0, W, H).data; S.fighters = keep;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const i = (yy * W + xx) * 4; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 30) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; } }
  return x1 < 0 ? null : [x0 / d, y0 / d, x1 / d, y1 / d];
}, id);
// in one man's drawn box: how many pixels turn pale (a rim) and how many turn black, with him against without
const inkOf = (g, id) => g.ev((id) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, c = document.querySelector('canvas'), x = c.getContext('2d'), W = c.width, H = c.height, keep = S.fighters;
  P.render(x, E); const A = x.getImageData(0, 0, W, H).data; S.fighters = keep.filter((f) => f.id !== id); P.render(x, E); const B = x.getImageData(0, 0, W, H).data; S.fighters = keep;
  let pale = 0, black = 0; const L = (D, i) => 0.3 * D[i] + 0.59 * D[i + 1] + 0.11 * D[i + 2];
  for (let i = 0; i < A.length; i += 4) { const a = L(A, i), b = L(B, i); if (a > 150 && a - b > 60) pale++; if (a < 30 && b - a > 60) black++; }
  return { pale, black };
}, id);
// one man spawned by the night's own arrival, the others cleared
const one = (g, kit, arr, j = 0.5) => P(g, () => { S.fighters = []; S.shots = []; const b = geo.spawn({ kit: arg[0], s: 1, arr: arg[1], j: arg[2] }); return b.id; }, [kit, arr, j]);
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { st: e.state, x: e.x, y: e.y, dead: !!e.dead || !!e.disarmed, hid: geo.hid(e), door: !!e.door, eave: !!e.eave } : null; }, id);

// The bot that plays a night the same way on any build: every 24 frames a stroke straight down through the first man (by id) who can be cut and is
// in view, real pointer events between frames, to dawn or 7000 frames. Returns what the night ended with.
export async function botNight(g, n) {
  await night(g, n, true);
  return g.ev(() => {
    const E = window.__engine, P = E.game.scenes.play, R = window.__replay, G = P.geo; let st = null;
    for (let i = 0; i < 7000; i++) {
      const S = P.state; if (S.dawn) break;
      if (st) { st.k++; R.fire('move', st.x, Math.round(st.y + st.k * 22 * P.view.s), 7); if (st.k === 5) { R.fire('up', st.x, Math.round(st.y + 110 * P.view.s), 7); st = null; } }
      else if (i % 24 === 0) {
        const e = S.fighters.find((f) => !f.dead && !f.disarmed && !f.gone && !f.left && !G.hid(f) && G.inView(f));
        if (e) { const b = G.bodySeg(e), p = G.toScreen((b[0] + b[2]) / 2, (b[1] + b[3]) / 2 - 55); st = { k: 0, x: Math.round(p.x), y: Math.round(p.y) }; R.fire('down', st.x, st.y, 7); }
      }
      R.frame([]);
    }
    const S = P.state; return { n: S.night.id, bal: S.bal, kills: S.kills, home: S.disarms, lives: S.lives, dawn: !!S.dawn };
  });
}
// measured on ronin-v57 (git HEAD before this build) with botNight, 844x390
// v0.43 retook nights 2 to 4 once, with the night's time counted in ticks of 1/3600 s (they now agree with palace.mjs's); before: 2: bal -52, kills 58, home 3; 3: -56, 66, 5; 4: -71, 76, 3 (all lives 3)
const V57 = { 1: { n: 1, bal: 10, kills: 46, home: 5, lives: 3, dawn: true }, 2: { n: 2, bal: -53, kills: 59, home: 3, lives: 3, dawn: true }, // v0.38 moved night 2 on purpose (once SWORD gives the second button, a thrower on the bough under it cannot be struck): was bal -55, kills 59, home 2, lives 3 // v0.32 moved nights 1, 3 and 4 on purpose (arrivals outside reach, the breath after bullet time, one more thrower a wave): these are v0.32's own results, a pin against later change
  3: { n: 3, bal: -58, kills: 68, home: 5, lives: 3, dawn: true }, 4: { n: 4, bal: -65, kills: 74, home: 5, lives: 3, dawn: true } }; // v0.39 moved night 4 on purpose (a walking man is judged on the walking painting drawn, walk2 and walk3 among them, never his guard): was bal -65, kills 74, home 5. // v0.37 moved nights 3 and 4 on purpose (a stroke through a thrower's kunai in his fist disarms him instead of bouncing; a man up high under the shuriken's button cannot be struck): were 3: bal -62, kills 68, home 3, lives 3; 4: bal -75, kills 77, home 2, lives 2. // v0.32.1 moved night 4 on purpose (the heavy's and armoured samurai's guard is hand, a stroke into their body waits for it): was bal -80, kills 79, home 0

export default async function (t) {
  // 1. the road: the fifth stop open after a seal on night 4, with 門 and GATE; without one a small unlit moon a tap leaves alone; nights 1 to 4
  // as before in both; the first arrival: his walk, the painting and its line, A MEMORY RETURNS, then the night and its line, once
  {
    const res = {};
    for (const n4 of [true, false]) {
      const g = await open(t, { raw: SAVE(n4) }); await g.ev(() => { window.__engine.channel = 'release'; });
      await g.tap(422, 195); await g.until(() => window.__engine.sceneName === 'journey', 60); await g.frames(20);
      const r = { open: await P(g, () => [1, 2, 3, 4, 5].map((id) => geo.nightOpen(id))) };
      const [x, y] = await moonAt(g, 4); await g.frames(2);
      r.moon = await g.ev(([x, y]) => { const c = document.querySelector('canvas'), q = c.getContext('2d').getImageData(Math.round(x) - 30, Math.round(y) - 30, 60, 60).data; let n = 0; for (let i = 0; i < q.length; i += 4) if (0.3 * q[i] + 0.59 * q[i + 1] + 0.11 * q[i + 2] > 190) n++; return n; }, [x, y]);
      await g.tap(x, y); await g.frames(3);
      r.after = { scene: await scene(g), walk: await P(g, () => { const w = J.road().walk; return w && { to: w.to, past: w.past }; }) };
      if (n4) {
        for (let k = 0; k < 400 && (await P(g, () => !!J.road().walk)); k++) await g.frames(5); // he walks the road there
        r.show = await P(g, () => J.road().show && J.road().show.i);
        r.line = await P(g, () => T.road.stops[4].past);
        await g.tap(x, y); await g.frames(2);
        r.note = await P(g, () => J.note && { key: J.note.m.key, i: J.note.i });
        for (let k = 0; k < 6 && (await scene(g)) === 'journey'; k++) { await g.tap(x, y); await g.frames(3); }
        r.play = await P(g, () => E.sceneName === 'play' && { id: S.night.id, story: geo.story().line && geo.story().line.str, rx: geo.gate().rx, on: geo.gate().on });
        r.seen = await P(g, () => ({ road: E.save.get('roadSeen'), lines: E.save.get('linesSeen'), gate: J.mems().list.find((m) => m.key === 'gate').got }));
        await P(g, () => { E.setScene('journey'); return 1; }); await g.frames(10); await P(g, () => { geo.pickNight(5); E.setScene('play', { story: true }); return 1; }); await g.frames(2);
        r.again = await P(g, () => !!geo.story().line);
      }
      res[n4 ? 'seal' : 'none'] = r;
      t.eq(`night 4 ${n4 ? 'sealed' : 'unsealed'}: no console errors`, g.errors(), []);
      await g.close();
    }
    t.eq('release, a seal on night 4: nights 1 to 5 open', res.seal.open, [true, true, true, true, true]);
    t.eq('release, no seal on night 4: nights 1 to 4 open, the fifth shut', res.none.open, [true, true, true, true, false]);
    t.ok('the fifth stop open shows its lit moon (pale pixels about its moon), shut a small unlit one', res.seal.moon > 600 && res.none.moon < 60, JSON.stringify([res.seal.moon, res.none.moon]));
    t.ok('shut: a tap on it does nothing (still the road, no walk)', res.none.after.scene === 'journey' && res.none.after.walk === null, JSON.stringify(res.none.after));
    t.eq('open: a tap walks him to the fifth stop, its painting the gate\'s', res.seal.after.walk, { to: 4, past: 'past-gate' });
    t.eq('on arrival the painting of the gate shows, with its line', [res.seal.show, res.seal.line], [4, ['past-gate', 'THEY LOWERED THEIR EYES AS I MARCHED OUT.']]);
    t.eq('then A MEMORY RETURNS: the gate\'s', res.seal.note, { key: 'gate', i: 4 });
    t.eq('then the night: night 5, the night\'s line, on the gate\'s place, he stands at x 300', res.seal.play, { id: 5, story: 'THE GATE I MARCHED OUT OF, TO WAR.', rx: 300, on: true });
    t.eq('saved: the gate\'s painting seen (5), its line seen, THE GATE earned', res.seal.seen, { road: [2, 3, 4, 5], lines: [1, 2, 3, 4, 5], gate: true });
    t.eq('the night\'s line shows once', res.seal.again, false);
  }

  // 2. the place at three sizes; the paintings blocked: the rooftop, and the night still runs to a won dawn
  for (const [w, h] of SIZES) {
    const g = await open(t, { w, h }); await night(g, 5);
    t.eq(`${w}x${h}: night 5 on the gate's place, he at x 300; night 4 on the road down at x 437`, [await P(g, () => [geo.gate().on, geo.place().on, geo.gate().rx])].concat([await (async () => { await night(g, 4); return P(g, () => [geo.gate().on, geo.place().on, geo.gate().rx]); })()]), [[true, 'gate', 300], [false, 'down', 437]]);
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }
  {
    const g = await open(t, { block: true }); await night(g, 5, true);
    await P(g, () => { S.inv = 1e9; S.clock = 8; return 1; });
    const r = await (async () => { await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.clock <= 0; }, 900); return P(g, () => ({ on: geo.place().on, n: S.fighters.filter((e) => !e.dead && !e.gone).length })); })();
    const end = await (async () => { for (let k = 0; k < 400 && !(await P(g, () => !!S.dawn)); k++) { const p = await P(g, () => { const e = S.fighters.find((f) => !f.dead && !f.disarmed && !f.gone && !f.left && !geo.hid(f) && geo.inView(f)); if (!e) return null; const b = geo.bodySeg(e); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }); if (p) await cut(g, p, Math.PI / 2, 110, 4); await g.frames(p ? 6 : 20); } return P(g, () => ({ dawn: !!S.dawn, won: S.dawn && !S.dawn.fall, lives: S.lives })); })();
    t.ok('the gate\'s paintings blocked: night 5 is the rooftop, men came, and it runs to a won dawn', r.on === null && r.n > 0 && end.dawn && end.won, JSON.stringify({ r, end }));
    t.eq('blocked: no console errors but the refused images', g.errors().filter((e) => !/gate-|Failed to load/.test(e)), []);
    await g.close();
  }

  // 3. the whole seeded night, nobody touched, hearts kept: every man's first frame, by side and way; the opening, by kind; the column's gaps
  {
    const g = await open(t); await night(g, 5, true);
    await P(g, () => { S.inv = 1e9; window.__seen = {}; return 1; });
    await g.until(() => {
      const P = window.__engine.game.scenes.play, S = P.state, G = P.geo, seen = window.__seen;
      for (const e of S.fighters) if (!seen[e.id]) seen[e.id] = { kit: e.kit, s: e.s, st: e.state, x: Math.round(e.x * 10) / 10, y: Math.round(e.y), door: !!e.door, eave: !!e.eave, hid: G.hid(e), t: Math.round(S.now * 600) / 600, wi: S.wi - 1, cut: G.gate().cut(e.id) };
      return S.clock <= 0;
    }, 4200);
    const r = await P(g, () => ({ seen: Object.values(window.__seen), lives: S.lives, rx: geo.gate().rx, waves: S.waves.slice(0, 9).map((w) => w.items.map((i) => `${i.kit}:${i.arr}:${i.d}`)), gaps: S.waves.map((w) => w.items.filter((i) => i.arr === 'walk' || (i.arr === 'beam' && i.kit !== 'throw')).map((i) => i.d)), T: T.place.gate }));
    const all = r.seen, left = all.filter((m) => m.s < 0 || m.x < r.rx + 60), door = all.filter((m) => m.door), eave = all.filter((m) => m.eave), climb = all.filter((m) => m.st === 'climb');
    t.ok(`the whole night: ${all.length} men, hearts kept`, all.length >= 60 && r.lives === 3, JSON.stringify({ n: all.length, lives: r.lives }));
    t.eq('count by side: left 0 (every man from the right, none arriving at or left of him)', left.length, 0);
    t.ok('every man came out of the doorway, along the eave or up the bank, and no other way', door.length + eave.length + climb.length === all.length && door.length > 30 && eave.length >= 5 && climb.length > 10, JSON.stringify({ door: door.length, eave: eave.length, climb: climb.length }));
    t.ok('walkers first appear in the doorway: behind its right leaf (x 877, less his first step), untouchable, drawn only left of the leaf (847)', door.every((m) => m.x > 870 && m.x <= 877 && m.st === 'adv' && m.hid && m.cut === 847), JSON.stringify(door.filter((m) => !(m.x > 870 && m.hid)).slice(0, 3)));
    t.ok('throwers from above only along the eave: from behind the gatehouse (x 712, less his first step, on its tiles), untouchable there; only throwers', eave.every((m) => m.kit === 'throw' && m.x > 705 && m.x <= 712 && m.st === 'walkh' && m.hid && m.cut === 688) && all.every((m) => m.st !== 'walkh' || m.eave), JSON.stringify(eave.slice(0, 2)));
    t.ok('climbers only up the moat\'s bank on the gate\'s side (x 645 to 775, never nearer him than 345)', climb.every((m) => m.x >= 645 && m.x <= 775), JSON.stringify(climb.filter((m) => m.x < 645 || m.x > 775).slice(0, 3)));
    t.eq('the first nine waves are the hand-written ones, in order, by kind and way', r.waves, [
      ['slash:walk:0', 'slash:walk:0.7'], ['slash:walk:0', 'spear:walk:0.7'], ['armor:walk:0', 'throw:drop:1.6'], ['heavy:walk:0'], ['brute:walk:0', 'throw:walk:0.8', 'throw:drop:0.6'],
      ['slash:walk:0', 'spear:walk:0.6', 'armor:walk:1.3', 'throw:beam:0.9'], ['armor:walk:0', 'slash:walk:0.7', 'spear:walk:1.3', 'throw:walk:2.1'],
      ['heavy:walk:0', 'slash:walk:0.8', 'spear:walk:1.5', 'slash:climb:1'], ['brute:walk:0', 'armor:walk:0.8', 'spear:walk:1.5', 'slash:walk:2.2', 'throw:drop:1.2']]);
    const planned = r.gaps.flatMap((d) => d.slice(1).map((v, i) => v - d[i]));
    t.ok(`the column as planned: every doorway man ${planned.length} times leaves 0.5 to 0.9 s after the one before`, planned.length > 100 && planned.every((v) => v >= 0.5 - 1e-9 && v <= 0.9 + 1e-9), JSON.stringify(planned.filter((v) => v < 0.5 || v > 0.9).slice(0, 4)));
    const byWave = {}; for (const m of door) (byWave[m.wi] = byWave[m.wi] || []).push(m.t);
    const met = Object.values(byWave).flatMap((ts) => ts.sort((a, b) => a - b).slice(1).map((v, i) => +(v - ts[i]).toFixed(3)));
    t.ok(`the column as played: ${met.length} gaps between doorway men of one wave, each 0.5 to 0.9 s (to the frame)`, met.length >= 15 && met.every((v) => v >= 0.5 - 1 / 60 - 1e-6 && v <= 0.9 + 1 / 60 + 1e-6), JSON.stringify(met.filter((v) => v < 0.48 || v > 0.92).slice(0, 4)));
    t.eq('the whole night: no console errors', g.errors(), []);
    await g.close();
  }

  // 4. a walker can't be struck until his whole figure is in front of the doorway's light, and can be from then on (a real stroke through
  // what is drawn of him each time); a thrower on the eave, crouched and dropping, is whole on screen at 844x390 and 667x375
  {
    const g = await open(t); await night(g, 5);
    const res = [];
    for (const [x, want] of [[836, false], [823, false], [820, true]]) {
      const id = await one(g, 'slash', 'walk'); await P(g, () => { const e = S.fighters[0]; e.x = arg; e.speed = 0; e.gt = 99; return 1; }, x); await g.frames(1);
      const before = (await man(g, id)).hid, B = await drawnBox(g, id), v = await P(g, () => P.view), mx = ((Math.min(B[2], 847 * v.s + v.ox) + B[0]) / 2 - v.ox) / v.s;
      await cut(g, [want ? x : Math.max(mx, x - 6), 280], Math.PI / 2, 90, 4); await g.frames(3);
      const m = await man(g, id); res.push({ x, hid: before, dead: !m || m.dead, want }); // struck: killed (and gone) or disarmed
      await g.frames(20);
    }
    t.ok('a walker half behind the leaf (836) or just short of it (823) is not cut by a stroke through what shows of him; wholly out (820) he is', res.every((r) => r.dead === r.want && r.hid === !r.want), JSON.stringify(res));
    await g.close();
    const eave = [];
    for (const [w, h] of [[844, 390], [667, 375]]) {
      const q = await open(t, { w, h }); await night(q, 5);
      const id = await one(q, 'throw', 'drop'); let top = 1e9, edge = 1e9, n = 0, walkTouch = 0, crHid = 0, perch = null;
      for (let i = 0; i < 300; i++) {
        const m = await man(q, id); if (!m || !['walkh', 'cr', 'leap'].includes(m.st)) break;
        if (m.st === 'walkh' && !m.hid) walkTouch++; if (m.st === 'cr' && m.hid) crHid++; // v0.31.1: untouchable all the way down the eave; touchable crouched at its tip
        if (m.st !== 'walkh' && i % 3 === 0) { const B = await drawnBox(q, id); if (B) { n++; top = Math.min(top, B[1]); edge = Math.min(edge, B[0], w - B[2]); } if (m.st === 'cr' && !perch) perch = [Math.round(m.x), Math.round(m.y)]; }
        await q.frames(1);
      }
      eave.push({ w, h, top: Math.round(top), edge: Math.round(edge), n, perch, walkTouch, crHid });
      await q.close();
    }
    t.ok('a thrower on the eave: untouchable all his walk down it (his head runs off the top there), touchable once crouched at its tip (568, 98), and whole on screen while he waits and as he drops (6 px clear of the top and the sides) at 844x390 and 667x375',
      eave.every((r) => r.n > 10 && r.top >= 6 && r.edge >= 6 && r.walkTouch === 0 && r.crHid === 0 && r.perch && r.perch[0] === 568 && r.perch[1] === 98), JSON.stringify(eave));
  }

  // 5. the levels on night 5 and the seal saved in its place; a BLOOD seal opens the gate's blood telling, a LIGHT seal its mercy's
  {
    const g = await open(t, { raw: SAVE(true, { roadSeen: [2, 3, 4, 5] }) }); await night(g, 5);
    t.eq('night 5\'s thresholds', await P(g, () => geo.NIGHTS[4].lv), { fire: [25, 55, 95], void: [25, 55, 90] });
    t.eq('night 5: -24 -25 -55 -95 and 24 25 55 90 give EARTH SWORD BLOOD FIRE and EARTH WIND LIGHT VOID', await P(g, () => [-24, -25, -55, -95, 24, 25, 55, 90].map((b) => geo.levelOf(b, 5))), [0, -1, -2, -3, 0, 1, 2, 3]);
    t.eq('before: the gate\'s memory told plain only', await P(g, () => geo.tells('gate')), ['plain']);
    const seals = [];
    for (const [bal, side, want, tell] of [[-55, 'fire', 'blood', 'blood'], [90, 'void', 'void', null], [55, 'void', 'light', 'mercy']]) {
      await night(g, 5); await P(g, () => { S.bal = arg; S.clock = 0.05; S.story = true; return 1; }, bal);
      await g.until(() => !!window.__engine.game.scenes.play.state.dawn, 120); await g.frames(5);
      seals.push({ bal, seal: await P(g, () => (E.save.get('nights', {})[5] || {}).seals), tells: await P(g, () => geo.story().tells) });
    }
    t.eq('a dawn at -55 saves BLOOD, at +90 VOID, in night 5\'s place for its side (a LIGHT after VOID keeps VOID)', seals.map((s) => s.seal), [{ fire: 'blood' }, { fire: 'blood', void: 'void' }, { fire: 'blood', void: 'void' }]);
    t.eq('the dawn that earns BLOOD says ANOTHER TELLING OPENS for the gate\'s blood telling; VOID for its mercy', seals.slice(0, 2).map((s) => s.tells), [['gate:blood'], ['gate:mercy']]);
    t.eq('the gate\'s memory now told three ways, the blood and mercy words on its panel', await P(g, () => [geo.tells('gate'), geo.memCaps('gate', 'plain'), geo.memCaps('gate', 'blood'), geo.memCaps('gate', 'mercy')]),
      [['plain', 'blood', 'mercy'], ['THEY LOWERED THEIR EYES AS I MARCHED OUT.'], ['THEY LOWERED THEIR EYES. THEY KNEW WHO I WAS.'], ['THEY LOWERED THEIR EYES. THEY KNEW WHAT I WAS BEING SENT TO DO.']]);
    t.eq('levels and seals: no console errors', g.errors(), []);
    await g.close();
  }

  // 6. the scroll at the fifth stop replays the painting (a real tap on it)
  {
    const g = await open(t, { raw: SAVE(true, { roadSeen: [2, 3, 4, 5], last: 5 }) });
    await g.tap(422, 195); await g.until(() => window.__engine.sceneName === 'journey', 60); await g.frames(30);
    const r = await P(g, () => { const m = J.mems().list.find((q) => q.key === 'gate'); return m; });
    const rect = await P(g, () => { const E_ = E, k = E_.h / 402, M = T.mem, s = T.road.stops[4].at, x = s[0] + M.at[0], y = s[1] + M.at[1]; return [(x - J.off) * k, y * k]; });
    await g.tap(rect[0], rect[1]); await g.frames(10);
    const p = await P(g, () => { const M = J.mems().play; return M && { key: M.key, L: M.L }; });
    t.ok('THE GATE is kept at the fifth stop, earned; a tap on its scroll replays the gate\'s painting', r.got && r.stop === 4 && p && p.key === 'gate' && p.L[0] === 'past-gate', JSON.stringify({ r, p, rect }));
    await g.close();
  }

  // 7. rims: a man before the left wall, before the gatehouse's footing, and climbing the bank is rimmed (pale pixels about him); one in the
  // doorway is a black figure on its light (no rim, his black over the amber); one in the open middle is not rimmed
  for (const [w, h] of SIZES) {
    const g = await open(t, { w, h }); await night(g, 5);
    const r = {};
    for (const [k, x, arr] of [['wall', 110, 'walk'], ['footing', 650, 'walk'], ['doorway', 784, 'walk'], ['middle', 440, 'walk'], ['bank', 700, 'climb']]) {
      const id = await one(g, 'armor', arr); await P(g, () => { const e = S.fighters[0]; e.x = arg[0]; e.door = 0; e.speed = 0; e.gt = 99; if (arg[1] === 'climb') e.st = 0.75; return 1; }, [x, arr]); await g.frames(1);
      r[k] = { zone: await P(g, () => +geo.place().zoneOf(S.fighters[0]).toFixed(2)), ...(await inkOf(g, id)) };
    }
    t.ok(`${w}x${h}: rimmed before the left wall, the footing and on the bank; black on the doorway's light, unrimmed; unrimmed in the middle`,
      r.wall.zone === 1 && r.wall.pale > 40 && r.footing.zone === 1 && r.footing.pale > 40 && r.bank.zone === 1 && r.bank.pale > 15 && r.doorway.zone === 0 && r.doorway.black > 1500 && r.middle.zone === 0, JSON.stringify(r));
    await g.close();
  }

  // 8. nights 1 to 4, each played by the same strokes (botNight), end as they did on ronin-v57
  {
    const g = await open(t, { raw: SAVE(true) }), got = {};
    for (const n of [1, 2, 3, 4]) got[n] = await botNight(g, n);
    t.eq('nights 1 to 4 played by the same strokes end with the same number, kills, sent home and hearts as pinned (v57 until v0.32 moved them on purpose)', got, V57);
    await g.close();
  }
}
