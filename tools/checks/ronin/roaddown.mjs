// v0.17 (prd-v0.17 acceptance 2 to 5): night 4 on the road down. The place on night 4 at both sizes, nights 1 to 3 where they were; every
// arrival from both sides winds up at its rooftop distance (the rooftop's own numbers, measured on night 4 with the road's images blocked);
// a man waiting to drop crouches on the pine's bough or the guard post's eave, in view and rimmed; a man before the rock shoulder, before
// the guard post, or up on the bough is rimmed in the drawn frame, one in the open middle is not; a climber shows over the wall from his first
// frame and can't be cut until up; a kunai from either side cut from the air; the village's lit windows are laid each frame, go out at a fall in
// the lanterns' beat and pale at a won dawn; the night fought by real strokes reaches dawn with every kind of kill; a frame's draws against the
// rooftop's; with the road's images blocked night 4 is the rooftop and plays.
import { put, cut, into } from './_kit.mjs';

const geo = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const ROAD = '**/assets/road-{back,mid,ground}.webp';
async function open(t, { w = 844, h = 390, n = 4, waves = false, block = false } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h });
  if (block) { await g.page.route(ROAD, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  if (n) await night(g, n, waves);
  return g;
}
const night = async (g, n, waves = false) => { await g.ev(([n, waves]) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } S.inv = 99; }, [n, waves]); await g.frames(3); };
// where each arrival winds up on night 4's rooftop (stage units from him, - left), measured with the road's images blocked (section 2 measures them again)
// v0.32 (prd-v0.32 6): a thrower who climbs or drops comes down at least his range plus 30 from him (arrive.clear), so he walks in and winds
// up at his range, as a walker does (before: climb 120, drop 102 and 231, beam 80 and 150)
const ROOF = { 'walk-1:0': -287, 'walk-1:1': -286, 'walk1:0': 287, 'walk1:1': 286, 'climb-1:0': -286, 'climb-1:1': -286, 'climb1:0': 286, 'climb1:1': 286,
  'drop-1:0': -285, 'drop-1:1': -284, 'drop1:0': 285, 'drop1:1': 284, 'beam-1:0': 285, 'beam-1:1': 284, 'beam1:0': -285, 'beam1:1': -284 };
const PERCH = [[264, 124], [762, 125]];
const KITS = ['throw', 'slash', 'spear', 'armor', 'heavy', 'brute'];
// v0.17.1: the box of everything drawn for him (screen px, from the frame rendered with and without him), or null when nothing is
const drawnBox = (g) => g.ev(() => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, c = document.querySelector('canvas'), x = c.getContext('2d'), d = E.dpr, W = c.width, H = c.height, keep = S.fighters;
  P.render(x, E); const A = x.getImageData(0, 0, W, H).data; S.fighters = keep.filter((f) => f !== window.__b); P.render(x, E); const B = x.getImageData(0, 0, W, H).data; S.fighters = keep;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const i = (yy * W + xx) * 4; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 30) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; } }
  return x1 < 0 ? null : [x0 / d, y0 / d, x1 / d, y1 / d];
});
// v0.17.1: the painting's top edge at stage x, measured from the place's layers themselves (the first row a nearer layer covers), in stage units
const surface = (g, x) => g.ev(async (x) => {
  const T = window.__engine.game.TUNING, k = T.herm.k, c = document.createElement('canvas'); c.width = 1536; c.height = 707; const q = c.getContext('2d');
  for (const f of ['road-mid', 'road-ground']) { const im = new Image(); im.src = `assets/${f}.webp`; await im.decode(); q.drawImage(im, 0, 0); }
  const px = Math.round(x / k), col = q.getImageData(px, 0, 1, 707).data; let y = 0; while (y < 707 && col[y * 4 + 3] <= 128) y++;
  return T.stage.ground - T.herm.row * k + y * k;
}, x);
const rim = (g, box) => g.ev((b) => { const c = document.querySelector('canvas'), x = c.getContext('2d'), d = window.__engine.dpr, im = x.getImageData(Math.round(b[0] * d), Math.round(b[1] * d), Math.round(b[2] * d), Math.round(b[3] * d)).data; let n = 0; for (let i = 0; i < im.length; i += 4) if (im[i + 1] > 140 && im[i] < 110 && im[i + 2] < 110) n++; return n; }, box);
const differs = (g, box) => g.ev((b) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, c = document.querySelector('canvas'), x = c.getContext('2d'), d = E.dpr, r = b.map((v) => Math.round(v * d)), keep = S.fighters;
  P.render(x, E); const A = x.getImageData(r[0], r[1], r[2], r[3]).data;
  S.fighters = keep.filter((f) => f !== window.__b); P.render(x, E); const B = x.getImageData(r[0], r[1], r[2], r[3]).data; S.fighters = keep;
  let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 30) n++;
  return n;
}, box);
// how bright the village's windows are in the frame as drawn: the mean green at each window's middle (screen px; the wall about them is dim in green)
const amber = (g) => geo(g, () => { const c = document.querySelector('canvas'), x = c.getContext('2d'), d = E.dpr; P.render(x, E); let s = 0; for (const [wx, wy, ww, wh] of T.place.down.lights) { const p = geo.toScreen(wx + ww / 2, wy + wh / 2), q = x.getImageData(Math.round(p.x * d), Math.round(p.y * d), 1, 1).data; s += q[1]; } return Math.round(s / T.place.down.lights.length); });
async function arrive(g, arr, s, j) { // spawns one, follows him to his wind-up; returns where he waited to drop (if he did) and where he winds up
  await geo(g, () => { S.fighters = []; S.shots = []; window.__b = geo.spawn({ kit: 'throw', s: arg[1], arr: arg[0], j: arg[2] }); return 1; }, [arr, s, j]);
  let r = null, perch = null;
  for (let i = 0; i < 900; i++) {
    await g.frames(1, { quiet: true }); r = await geo(g, () => { const b = window.__b; return { st: b.state, x: Math.round(b.x), y: Math.round(b.y), hid: geo.hid(b), zone: geo.place().on ? +geo.place().zoneOf(b).toFixed(2) : null }; });
    if (r.st === 'cr' && !perch) perch = r;
    if (r.st === 'tell') break;
  }
  return { perch, end: r.st === 'tell' ? r.x - 437 : null, r };
}

export default async function (t) {
  // 1. night 4 on the road down at both sizes; nights 1 to 3 where they were
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await open(t, { w, h, n: 0 }); const on = [];
    for (const n of [1, 2, 3, 4]) { await night(g, n); await g.frames(6); on.push([(await geo(g, () => geo.herm())).on, (await geo(g, () => geo.place())).on]); }
    t.eq(`${w}x${h}: night 1 at the hermitage, night 2 in the forest, night 3 on the pass, night 4 on the road down`, JSON.stringify(on), JSON.stringify([[true, null], [false, 'forest'], [false, 'pass'], [false, 'down']]));
    t.eq(`${w}x${h}: the places: no console errors`, g.errors(), []);
    await g.close();
  }

  // 2. the rooftop's numbers, measured again with the road blocked; then on the road every arrival from both sides winds up there, and a man
  // waiting to drop crouches on the bough or the eave (a roof beam's runner on the far one), in view and rimmed
  {
    const dist = { roof: {}, road: {} }, perch = [], bad = [];
    for (const block of [true, false]) {
      const g = await open(t, { block }), k = block ? 'roof' : 'road';
      for (const arr of ['walk', 'climb', 'drop', 'beam']) for (const s of [-1, 1]) for (const j of [0, 1]) {
        const a = await arrive(g, arr, s, j); if (a.end == null) bad.push({ k, arr, s, j, r: a.r }); else dist[k][`${arr}${s}:${j}`] = a.end;
        if (!block && a.perch) perch.push({ k: `${arr}${s}:${j}`, ...a.perch });
      }
      await g.close();
    }
    t.eq('night 4 with the road blocked: every arrival winds up where the literals say (the rooftop\'s numbers)', JSON.stringify(dist.roof), JSON.stringify(ROOF));
    const off = Object.keys(ROOF).filter((k) => dist.road[k] == null || Math.abs(dist.road[k] - ROOF[k]) > 3);
    t.ok('night 4 on the road: every arrival from both sides winds up where the rooftop\'s does (within 3)', !bad.length && !off.length, JSON.stringify({ bad: bad.slice(0, 3), off: off.map((k) => [k, dist.road[k], ROOF[k]]) }));
    const ok = perch.length === 8 && perch.every((q) => { const p = q.k.startsWith('beam') ? (q.k.includes('-1:') ? PERCH[1] : PERCH[0]) : (q.k.includes('-1:') ? PERCH[0] : PERCH[1]); return q.x === p[0] && q.y === p[1] && !q.hid && q.zone === 1; });
    t.ok('night 4: a man about to drop crouches on the pine\'s bough or the guard post\'s eave (a roof beam\'s runner on the far one), in view and rimmed', ok, JSON.stringify(perch));
  }

  // 2b (v0.17.1). every kind that can come from above, both perches, both sizes: the thrower walks out along the bough or the eave, waits
  // crouched and drops, his whole drawn figure inside the screen from his first drawn frame until he lands, standing within 3 of the painting's
  // measured top edge; the other five, too tall for the sky above a perch, come up over the wall instead; a perched man is cut only where drawn
  {
    const res = [], five = [], stand = [];
    for (const [w, h] of [[844, 390], [667, 375]]) {
      const g = await open(t, { w, h });
      for (const kit of KITS) for (const arr of ['drop', 'beam']) for (const s of [-1, 1]) {
        await geo(g, () => { S.fighters = []; S.shots = []; window.__b = geo.spawn({ kit: arg[0], s: arg[1], arr: arg[2], j: 0.5 }); return 1; }, [kit, s, arr]);
        const sts = new Set(); let top = 1e9, edge = 1e9, perch = null, n = 0;
        for (let i = 0; i < 400; i++) {
          const q = await geo(g, () => { const b = window.__b; return { st: b.state, x: b.x, y: b.y }; }); sts.add(q.st);
          if (!['walkh', 'run', 'cr', 'leap', 'climb'].includes(q.st)) break;
          if (q.st === 'cr' && !perch) { perch = q; const B = await drawnBox(g); if (B) edge = Math.min(B[0], w - B[2], B[1]); }
          if (i % (kit === 'throw' ? 3 : 8) === 0) { const B = await drawnBox(g); if (B) { n++; top = Math.min(top, B[1]); } }
          await g.frames(1, { quiet: true }); // drawnBox renders for itself
        }
        if (kit === 'throw') { res.push({ w, arr, s, top: Math.round(top), edge: Math.round(edge), n, perch: perch && [Math.round(perch.x), Math.round(perch.y)], sts: [...sts] }); if (perch && w === 844) stand.push({ x: perch.x, y: perch.y, surf: await surface(g, perch.x) }); }
        else five.push({ w, kit, arr, s, top: Math.round(top), n, sts: [...sts] });
      }
      await g.close();
    }
    t.ok('night 4 at 844x390 and 667x375: a thrower from above, on the bough or the eave, is whole on screen (6 px clear of the top, and of every edge while he waits) from his first drawn frame until he lands',
      res.length === 8 && res.every((r) => r.perch && r.n > 20 && r.top >= 6 && r.edge >= 6 && r.sts.includes('cr') && r.sts.includes('leap')), JSON.stringify(res));
    t.ok('night 4: the swordsman, halberdier, armoured samurai, heavy and brute never wait up on a perch; their drop or beam comes up over the wall, whole on screen (6 px clear of the top)',
      five.length === 40 && five.every((r) => r.sts[0] === 'climb' && !r.sts.some((k) => ['walkh', 'run', 'cr', 'leap'].includes(k)) && r.n > 3 && r.top >= 6), JSON.stringify(five.filter((r) => !(r.top >= 6)).slice(0, 4)));
    t.ok('night 4: a thrower waiting to drop stands within 3 units of the painting\'s top edge there (the bough, the eave), measured from the layers', stand.length === 4 && stand.every((q) => Math.abs(q.y - q.surf) <= 3), JSON.stringify(stand));
  }
  // 2c (v0.17.1). a thrower waiting on either perch is cut only where he is drawn: a stroke passing just beyond his drawn head's reach cuts nobody (where the standing man's chest was); one across his
  // drawn middle cuts him
  {
    const g = await open(t), res = [];
    for (const s of [-1, 1]) {
      await night(g, 4);
      await geo(g, () => { S.fighters = []; window.__b = geo.spawn({ kit: 'throw', s: arg, arr: 'drop', j: 0.5 }); return 1; }, s);
      for (let i = 0; i < 400 && (await geo(g, () => window.__b.state)) !== 'cr'; i++) await g.frames(1);
      await geo(g, () => { window.__b.wt = 1e9; return 1; }); await g.frames(1);
      const B = await drawnBox(g), v = await geo(g, () => P.view), st = (x, y) => [(x - v.ox) / v.s, (y - v.oy) / v.s];
      const reach = await geo(g, () => T.cut.paint), above = st((B[0] + B[2]) / 2, B[1]), body = st((B[0] + B[2]) / 2, (B[1] + B[3]) / 2);
      above[1] -= reach + 6; // just beyond the reach a painted man is cut at (T.cut.paint)
      await cut(g, above, 0, 120, 3); await g.frames(3);
      const a = await geo(g, () => ({ dead: !!window.__b.dead, kills: S.kills }));
      await g.frames(30); await cut(g, body, 0, 120, 3); await g.frames(3);
      const b = await geo(g, () => ({ dead: !!window.__b.dead, kills: S.kills }));
      res.push({ s, a, b, above: above.map(Math.round), body: body.map(Math.round) });
    }
    t.ok('night 4: a thrower crouched on the bough or the eave is cut only where he is drawn (a stroke passing just out of reach over his head misses, one across his middle kills)', res.every((r) => !r.a.dead && r.a.kills === 0 && r.b.dead), JSON.stringify(res));
    await g.close();
  }

  // 3. a kunai from either side, cut by a stroke begun after it left the hand: a parry
  {
    const g = await open(t); const res = [];
    for (const s of [-1, 1]) {
      await night(g, 4); await geo(g, () => { S.clock = S.night.secs - 1; window.__b = geo.spawn({ kit: 'throw', s: arg, arr: 'walk', j: 0.5 }); return 1; }, s);
      let q = null; for (let i = 0; i < 900 && !q; i++) { await g.frames(1); q = await geo(g, () => { const k = S.shots.find((s) => !s.dead); return k && Math.abs(k.x - 437) < 110 ? [k.x, k.y, k.age] : null; }); }
      if (q) { await cut(g, [q[0], q[1]], Math.PI / 2, 60, 3); await g.frames(4); }
      res.push({ s, q, ...(await geo(g, () => ({ kc: S.kunaiCut, c: geo.calls().map((c) => c.str) }))) });
    }
    t.ok('night 4: a kunai from the left and one from the right, each cut from the air after it left the hand: PARRY', res.every((r) => r.q && r.q[2] > 0 && r.kc === 1 && r.c.includes('PARRY')), JSON.stringify(res));
    await g.close();
  }

  // 4. at 667 x 375 a man before the rock shoulder, before the guard post, and up on the bough is rimmed in the drawn frame; the middle is not
  {
    const g = await open(t, { w: 667, h: 375 }); const res = [];
    for (const [dx, y, what] of [[-300, 0, 'the rock shoulder'], [320, 0, 'the guard post'], [258 - 437, 99, 'the bough'], [762 - 437, 98, 'the eave']]) {
      await night(g, 4); await geo(g, () => { S.clock = S.night.secs - 1; return 1; });
      const id = await put(g, { kit: y ? 'throw' : 'slash', dx, tell: y ? null : 0.5 });
      if (y) await geo(g, () => { const b = S.fighters.find((e) => e.id === arg[0]); b.y = b.gy = arg[1]; b.held = true; return 1; }, [id, y]);
      await g.frames(4);
      const box = await geo(g, () => { const e = S.fighters[0], a = geo.toScreen(e.x - 60, e.y - 130), b = geo.toScreen(e.x + 60, e.y + 4); return [a.x, a.y, b.x - a.x, b.y - a.y]; });
      await geo(g, () => { window.__r = T.place.down.rim.col; T.place.down.rim.col = '#00ff00'; return 1; }); await g.frames(2);
      const green = await rim(g, box); await geo(g, () => { T.place.down.rim.col = window.__r; return 1; });
      res.push({ what, green, zone: await geo(g, () => geo.place().zoneOf(S.fighters[0])) });
    }
    const mid = await geo(g, () => geo.place().zone(437 + 150));
    t.ok('night 4, 667x375: a man before the rock shoulder, before the guard post, on the bough and on the eave is rimmed in the drawn frame (dyed green, counted about him); the open middle is not rim country', res.every((r) => r.zone > 0.85 && r.green > 60) && mid === 0, JSON.stringify({ res, mid }));
    await g.close();
  }

  // 4b. a man climbing up over the retaining wall is drawn from his first frame, both sides, and can't be cut until he is up
  {
    const g = await open(t); const res = [];
    for (const s of [-1, 1]) {
      await night(g, 4); await geo(g, () => { S.clock = S.night.secs - 1; window.__b = geo.spawn({ kit: 'throw', s: arg, arr: 'climb', j: 0.5 }); window.__b.speed = 0; return 1; }, s);
      const frames = [];
      for (let i = 0; i < 120; i++) {
        await g.frames(1);
        const q = await geo(g, () => { const b = window.__b, a = geo.toScreen(b.x - 70, b.y - 140), c = geo.toScreen(b.x + 70, b.y - 5); return { st: b.state, hid: geo.hid(b), box: [a.x, a.y, c.x - a.x, c.y - a.y] }; });
        if (q.st !== 'climb') break;
        frames.push({ hid: q.hid, green: await differs(g, q.box) });
      }
      const hidden = frames.filter((f) => f.hid);
      await night(g, 4); await geo(g, () => { S.clock = S.night.secs - 1; window.__b = geo.spawn({ kit: 'throw', s: arg, arr: 'climb', j: 0.5 }); window.__b.speed = 0; return 1; }, s);
      await g.frames(6); const tip = await geo(g, () => { const b = window.__b; return [b.x, b.y - 14]; });
      await cut(g, tip, Math.PI / 2, 60, 3); await g.frames(2);
      const after = await geo(g, () => ({ dead: !!window.__b.dead, kills: S.kills, st: window.__b.state, hid: geo.hid(window.__b) }));
      res.push({ s, n: frames.length, hidN: hidden.length, first: frames[0]?.green, minHid: Math.min(...hidden.map((f) => f.green)), after });
    }
    t.ok('night 4: a man climbing up over the wall from either side is drawn above the edge from his first frame, and a stroke across what shows cuts nobody',
      res.every((r) => r.n > 40 && r.hidN > 15 && r.first > 20 && r.minHid > 20 && !r.after.dead && r.after.kills === 0 && r.after.st === 'climb' && r.after.hid), JSON.stringify(res));
    await g.close();
  }

  // 5. the village's lights: twelve windows laid each frame; at a fall they go out in the rooftop lanterns' beat; at a won dawn they pale
  for (const lost of [true, false]) {
    const g = await open(t); await g.frames(4);
    const night4 = await amber(g), lights = await geo(g, () => geo.place().lights);
    await geo(g, () => { S.fighters = []; S.clock = 0.01; if (arg) S.lives = 0; return 1; }, lost); await g.until(() => !!window.__engine.game.scenes.play.state.dawn, 300); await g.frames(2);
    const L = await geo(g, () => T.dawn.lost);
    const at = async (tt) => { await geo(g, () => { S.dawn.t = arg; return 1; }, tt); return amber(g); };
    const r = lost ? { before: await at(L.lanterns[0] - 0.05), mid: await at((L.lanterns[0] + L.lanterns[1]) / 2 + L.lanternOut / 2), after: await at(L.lanterns[1] + L.lanternOut + 0.02) } : { before: await at(0.1), after: await at(await geo(g, () => T.dawn.light[1] + 0.5)) };
    const D = await geo(g, () => ({ lost: S.dawn.lost, fall: !!S.dawn.fall }));
    if (lost) t.ok('night 4, a fall: the village\'s twelve lit windows burn until the rooftop lanterns\' moment, one after another, then are dark (lit windows are bright in green, the wall about them is not)', lights === 12 && night4 > 180 && D.lost && D.fall && r.before > 180 && r.mid < r.before - 15 && r.after < r.mid - 15 && r.after < r.before - 50, JSON.stringify({ lights, night4, D, r }));
    else t.ok('night 4, a won dawn: the windows burn, then pale with the light', !D.lost && r.before > 180 && r.after < r.before - 15, JSON.stringify({ D, r }));
    t.eq(`night 4 ${lost ? 'fall' : 'dawn'}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 6. night 4, played by a scripted thumb with real strokes, reaches dawn: cuts, heads, a man cut three times, a hand, kunai from the air
  {
    const g = await open(t, { waves: true }); const kinds = new Set(); let f = 0, act = 0;
    await geo(g, () => { S.clock = 24; return 1; });
    while (!(await geo(g, () => !!S.dawn)) && f < 4000) {
      await g.frames(3); f += 3;
      for (const c of await geo(g, () => geo.calls())) kinds.add(c.kind + ':' + c.str);
      const st = await geo(g, () => ({ pk: !!S.pk, shots: S.shots.filter((q) => !q.dead).map((q) => [q.x, q.y]), men: S.fighters.filter((e) => !e.dead && !e.disarmed && !geo.hid(e) && e.state === 'tell' && e.st > e.wt * 0.2 && e.x > 40 && e.x < 834 && !(e.kit === 'throw' && e.id % 2)).map((e) => ({ id: e.id, x: e.x, m: geo.marks(e) })) }));
      if (st.pk) continue;
      const k = st.shots.find((q) => Math.abs(q[0] - 437) < 110);
      if (k) { await cut(g, [k[0], k[1]], Math.PI / 2, 60, 3); continue; }
      if (st.shots.length) continue;
      const m = st.men[0]; if (!m) continue;
      const s = m.x > 437 ? 1 : -1, kind = act++ % 4;
      if (kind === 0) await into(g, [m.m.head[0] - 50 * s, m.m.head[1] - 6], m.m.head, 40, 3);
      else if (kind === 1 && m.m.hand) await cut(g, m.m.hand, Math.PI / 2, 40, 3);
      else { await into(g, [m.m.chest[0] - 50 * s, m.m.chest[1] - 30], m.m.chest, 40, 3); if (kind === 3) for (const dy of [10, 20]) { await g.frames(3); await into(g, [m.m.chest[0], m.m.chest[1] + dy - 50], [m.m.chest[0], m.m.chest[1] + dy], 40, 3); } }
    }
    const end = await geo(g, () => ({ dawn: !!S.dawn, kills: S.kills, dis: S.disarms, kc: S.kunaiCut, place: geo.place().on }));
    const ks = [...kinds].map((k) => k.split(':')[0]);
    t.ok('night 4 (the road down), played by real strokes, reaches dawn with CUT, BEHEADED, BUTCHERED, a disarm and kunai cut from the air', end.dawn && end.place === 'down' && ['cut', 'behead', 'butcher'].every((k) => ks.includes(k)) && end.dis >= 1 && end.kc >= 1, JSON.stringify({ end, kinds: [...kinds] }));
    t.eq('night 4: played to dawn: no console errors', g.errors(), []);
    await g.close();
  }

  // 7. a frame's draws on the road against the rooftop's (night 4 with the road blocked), empty but for him
  const work = {};
  for (const block of [false, true]) {
    const g = await open(t, { block }); await g.frames(20);
    const c = await g.ev(() => {
      const C = { draws: 0, images: 0, big: 0 }, P = CanvasRenderingContext2D.prototype, main = document.querySelector('canvas'), keep = {};
      for (const k of ['drawImage', 'fillRect', 'fill', 'stroke']) { keep[k] = P[k]; P[k] = function (...a) { if (this.canvas === main) { C.draws++; if (k === 'drawImage') { C.images++; const w = a.length >= 9 ? a[7] : a.length >= 5 ? a[3] : a[0].width, h = a.length >= 9 ? a[8] : a.length >= 5 ? a[4] : a[0].height, m = this.getTransform(); if (Math.abs(m.a * m.d) * w * h >= main.width * main.height * 0.5) C.big++; } } return keep[k].apply(this, a); }; }
      window.__engine.game.scenes.play.render(main.getContext('2d'), window.__engine); for (const k in keep) P[k] = keep[k]; return C;
    });
    work[block ? 'rooftop' : 'road'] = { ...c, fx: (await geo(g, () => geo.place())).fx };
    await g.close();
  }
  console.log('    night 4, a frame empty but for him (draw calls on the screen): ' + JSON.stringify(work));
  t.ok('a night-4 frame on the road: one kept picture and at most 24 small place draws (the twelve windows and their glow); within 26 draws of the rooftop\'s', work.road.big <= 1 && work.road.fx > 0 && work.road.fx <= 24 && work.road.draws <= work.rooftop.draws + 26, JSON.stringify(work));

  // 8. with the road's images blocked night 4 is the rooftop (its two lanterns) and plays; nothing errors but the blocked requests
  {
    const g = await open(t, { block: true });
    const st = await geo(g, () => ({ on: geo.place().on, bad: geo.art().down.bad, lanterns: geo.place().lanterns.length }));
    const id = await put(g, { kit: 'throw', dx: -160, tell: 0.3 });
    const m = await geo(g, () => geo.marks(S.fighters.find((e) => e.id === arg)), id);
    await cut(g, m.chest, Math.PI / 2 + 0.3, 70); await g.frames(3);
    const kills = await geo(g, () => S.kills), errs = g.errors().filter((e) => !/road-(back|mid|ground)/.test(String(e)));
    t.ok('night 4 with the road\'s images blocked: the rooftop (its two lanterns), and a man is cut as ever', st.on === null && st.bad && st.lanterns === 2 && kills === 1, JSON.stringify({ st, kills }));
    t.eq('night 4 blocked: no console errors but the blocked images', errs, []);
    await g.close();
  }

  // 9. v0.17.1: climbers keep apart. Whole nights 2, 3 and 4 hands-off and unhurtable: no two men begin a climb within 60 units and 1.2 s of each other,
  // and every man who was to climb still arrives (the count by side, the verifier's table: night 2 climbs 8 left and 6 right; night 3, 17 and 6; night 4, 11 and 15)
  {
    const want = { 2: [8, 6], 3: [17, 6], 4: [11, 15] }, res = {};
    await Promise.all([2, 3, 4].map(async (n) => { // the three nights at once: stepping a whole night is most of the time
      const g = await open(t, { n: 0 }); await night(g, n, true);
      await geo(g, () => { S.__seen = new Set(); S.__cl = []; return 1; });
      await g.until(() => { const S = window.__engine.game.scenes.play.state; S.inv = 1e9; for (const f of S.fighters) if (f.state === 'climb' && !S.__seen.has(f.id)) { S.__seen.add(f.id); S.__cl.push({ x: f.x, t: S.night.secs - S.clock }); } return S.clock <= 0 && !S.pending.length; }, 60 * 400);
      res[n] = await geo(g, () => ({ cl: S.__cl, left: S.pending.length, ctr: T.stage.ronin }));
      await g.close();
    }));
    for (const n of [2, 3, 4]) {
      const cl = res[n].cl, close = [];
      for (let i = 0; i < cl.length; i++) for (let j = i + 1; j < cl.length; j++) if (Math.abs(cl[i].x - cl[j].x) < 60 && Math.abs(cl[i].t - cl[j].t) < 1.2 - 1e-6) close.push([cl[i], cl[j]]);
      const L = cl.filter((c) => c.x < res[n].ctr).length, R = cl.length - L;
      t.ok(`night ${n}, played through: no two men begin a climb within 60 units and 1.2 s of each other`, close.length === 0, JSON.stringify(close.slice(0, 3)));
      t.ok(`night ${n}, played through: every man who was to climb arrives (${want[n][0]} left, ${want[n][1]} right)`, L === want[n][0] && R === want[n][1], JSON.stringify({ L, R }));
    }
  }
}
