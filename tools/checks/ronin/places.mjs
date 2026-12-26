// v0.14 (prd-v0.14 acceptance 2 to 6 and 8): night 2 in the forest, night 3 on the pass. The places on nights 2 and 3 only, at both sizes;
// every arrival from both sides winds up at its rooftop distance (the rooftop's own numbers, measured with the places blocked); a man
// waiting to drop crouches on the bough or ledge; a kunai from either side cut from the air by a stroke begun after it left the hand;
// a man before a dark mass is rimmed in the drawn frame; the pass's four lanterns stand on its posts, go out on time and the dark hides and
// shows men as on the rooftop; each night fought by a scripted player reaches dawn with cuts, heads, three-stroke kills, disarms and parries;
// a frame's place work is a few small draws; with a place's images blocked its night is the rooftop and plays; night 1 as it was and night 4 on the road (v0.17),
// and a version-7 save loads unchanged.
import { put, cut, into } from './_kit.mjs';

const geo = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function open(t, { w = 844, h = 390, n = 2, waves = false, block = null, raw } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw });
  if (block) { await g.page.route(`**/assets/${block}-*.webp`, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  if (n) await night(g, n, waves);
  return g;
}
const night = async (g, n, waves = false) => { await g.ev(([n, waves]) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } S.inv = 99; }, [n, waves]); await g.frames(3); };
// where each arrival winds up on the rooftop (stage units from him, - left), the same on nights 2 and 3; measured with the places blocked
// v0.32 (prd-v0.32 6): a thrower who climbs or drops comes down at least his range plus 30 from him (arrive.clear), so he walks in and winds
// up at his range, as a walker does (before: climb 120, drop 102 and 231, beam 80 and 150)
const ROOF = { 'walk-1:0': -287, 'walk-1:1': -286, 'walk1:0': 287, 'walk1:1': 286, 'climb-1:0': -286, 'climb-1:1': -286, 'climb1:0': 286, 'climb1:1': 286,
  'drop-1:0': -285, 'drop-1:1': -284, 'drop1:0': 285, 'drop1:1': 284, 'beam-1:0': 285, 'beam-1:1': 284, 'beam1:0': -285, 'beam1:1': -284 };
const PERCH = { 2: [[226, 123], [692, 146]], 3: [[108, 146], [778, 146]] };
const POSTS = [[270, 278], [378, 289], [487, 282], [605, 288]];
// how many of the rim's (dyed green) pixels the frame has in a box about the man (screen px)
const rim = (g, box) => g.ev((b) => { const c = document.querySelector('canvas'), x = c.getContext('2d'), d = window.__engine.dpr, im = x.getImageData(Math.round(b[0] * d), Math.round(b[1] * d), Math.round(b[2] * d), Math.round(b[3] * d)).data; let n = 0; for (let i = 0; i < im.length; i += 4) if (im[i + 1] > 140 && im[i] < 110 && im[i + 2] < 110) n++; return n; }, box);

// how many pixels (screen px, box about the man) differ between the frame as drawn and the same frame without window.__b
const differs = (g, box) => g.ev((b) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, c = document.querySelector('canvas'), x = c.getContext('2d'), d = E.dpr, r = b.map((v) => Math.round(v * d)), keep = S.fighters;
  P.render(x, E); const A = x.getImageData(r[0], r[1], r[2], r[3]).data;
  S.fighters = keep.filter((f) => f !== window.__b); P.render(x, E); const B = x.getImageData(r[0], r[1], r[2], r[3]).data; S.fighters = keep;
  let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 30) n++;
  return n;
}, box);

export default async function (t) {
  // 1. the places: the forest on night 2 and the pass on night 3, at both sizes; the hermitage on night 1; night 4 the road down (v0.17, roaddown.mjs)
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await open(t, { w, h }); const on = [];
    for (const n of [1, 2, 3, 4]) { await night(g, n); await g.frames(6); on.push([(await geo(g, () => geo.herm())).on, (await geo(g, () => geo.place())).on]); }
    t.eq(`${w}x${h}: night 1 at the hermitage, night 2 in the forest, night 3 on the pass, night 4 on the road down (v0.17)`, JSON.stringify(on), JSON.stringify([[true, null], [false, 'forest'], [false, 'pass'], [false, 'down']]));
    t.eq(`${w}x${h}: the places: no console errors`, g.errors(), []);
    await g.close();
  }

  // 2. every arrival winds up at its rooftop distance, on both sides; a man waiting to drop crouches on the bough or ledge, in view
  for (const n of [2, 3]) {
    const g = await open(t, { n }), bad = [], dist = {}, perch = [];
    for (const arr of ['walk', 'climb', 'drop', 'beam']) for (const s of [-1, 1]) for (const j of [0, 1]) {
      await geo(g, () => { S.fighters = []; S.shots = []; window.__b = geo.spawn({ kit: 'throw', s: arg[1], arr: arg[0], j: arg[2] }); return 1; }, [arr, s, j]);
      let r = null;
      for (let i = 0; i < 900; i++) {
        await g.frames(1); r = await geo(g, () => { const b = window.__b; return { st: b.state, x: Math.round(b.x), y: Math.round(b.y), hid: geo.hid(b) }; });
        if (r.st === 'cr' && !perch.some((q) => q.k === `${arr}${s}:${j}`)) perch.push({ k: `${arr}${s}:${j}`, x: r.x, y: r.y, hid: r.hid });
        if (r.st === 'tell') break;
      }
      if (r.st !== 'tell') bad.push({ arr, s, j, r }); else dist[`${arr}${s}:${j}`] = r.x - 437;
    }
    const off = Object.keys(ROOF).filter((k) => dist[k] == null || Math.abs(dist[k] - ROOF[k]) > 3);
    t.ok(`night ${n}: every arrival from both sides winds up where the rooftop's does (within 3)`, !bad.length && !off.length, JSON.stringify({ bad: bad.slice(0, 3), off: off.map((k) => [k, dist[k], ROOF[k]]) }));
    const P = PERCH[n], perchOk = perch.length === 8 && perch.every((q) => { const p = q.k.startsWith('beam') ? (q.k.includes('-1:') ? P[1] : P[0]) : (q.k.includes('-1:') ? P[0] : P[1]); return q.x === p[0] && q.y === p[1] && q.hid === (n === 3 && p[0] < 200); }); // v0.37: the pass's left ledge (x 108) lies under the shuriken's button at 844x390: a man crouched there is untouchable (shuHid)
    t.ok(`night ${n}: a man about to drop crouches on the ${n === 2 ? 'bough' : 'ledge'} (a roof beam's runner on the far one), in view${n === 3 ? ' (v0.37: untouchable on the left ledge, under the shuriken\'s button)' : ''}`, perchOk, JSON.stringify(perch));
    await g.close();
  }

  // 3. a kunai from either side, cut by a stroke begun after it left the hand: a parry, on both nights
  for (const n of [2, 3]) {
    const g = await open(t, { n }); const res = [];
    for (const s of [-1, 1]) {
      await night(g, n); await geo(g, () => { S.clock = S.night.secs - 1; window.__b = geo.spawn({ kit: 'throw', s: arg, arr: 'walk', j: 0.5 }); return 1; }, s);
      let q = null; for (let i = 0; i < 900 && !q; i++) { await g.frames(1); q = await geo(g, () => { const k = S.shots.find((s) => !s.dead); return k && Math.abs(k.x - 437) < 110 ? [k.x, k.y, k.age] : null; }); }
      if (q) { await cut(g, [q[0], q[1]], Math.PI / 2, 60, 3); await g.frames(4); }
      res.push({ s, q, ...(await geo(g, () => ({ kc: S.kunaiCut, home: S.disarms, c: geo.calls().map((c) => c.str) }))) });
    }
    t.ok(`night ${n}: a kunai from the left and one from the right, each cut from the air after it left the hand: PARRY`, res.every((r) => r.q && r.q[2] > 0 && r.kc === 1 && r.c.includes('PARRY')), JSON.stringify(res));
    await g.close();
  }

  // 4. a man before a dark mass is rimmed in the drawn frame at 667 x 375 (his weapon with him); one in the open middle is not
  for (const [n, cases] of [[2, [[-295, 'the left trunks'], [295, 'the right trunks by the lit stone lantern']]], [3, [[-300, 'the left flank and pine'], [305, 'the bridge post and right flank']]]]) {
    const g = await open(t, { w: 667, h: 375, n }); const res = [];
    for (const [dx, what] of cases) {
      await night(g, n); await geo(g, () => { S.clock = S.night.secs - 1; return 1; });
      await put(g, { kit: 'slash', dx, tell: 0.5 }); await g.frames(4);
      const box = await geo(g, () => { const e = S.fighters[0], a = geo.toScreen(e.x - 60, e.y - 130), b = geo.toScreen(e.x + 60, e.y + 4); return [a.x, a.y, b.x - a.x, b.y - a.y]; });
      await geo(g, () => { const R = T.place[geo.place().on].rim; window.__r = [R.col, R.warm]; R.col = '#00ff00'; if (R.warm) R.warm = '#00ff00'; return 1; }); await g.frames(2); // the rim, dyed green to be counted
      const green = await rim(g, box); await geo(g, () => { const R = T.place[geo.place().on].rim; [R.col, R.warm] = window.__r; if (!R.warm) delete R.warm; return 1; });
      res.push({ what, green, zone: await geo(g, () => geo.place().zone(437 + arg), dx) });
    }
    const mid = await geo(g, () => geo.place().zone(437 + 150));
    t.ok(`night ${n}, 667x375: a man before ${cases.map((c) => c[1]).join(' and before ')} is rimmed in the drawn frame (his rim, dyed green, counted about him); the open middle is not rim country`, res.every((r) => r.zone > 0.85 && r.green > 60) && mid === 0, JSON.stringify({ res, mid }));
    await g.close();
  }

  // 4b. v0.15.1: a man climbing up over the edge is drawn from his first frame, both sides, both nights: the frame drawn with him and again, in
  // the same instant, without him differs above the edge about him on every frame of the climb, the first included; he stays untouchable (and a
  // stroke across his visible tip kills no one) until he is up, as on the rooftop
  for (const n of [2, 3]) {
    const g = await open(t, { n }); const res = [];
    for (const s of [-1, 1]) {
      await night(g, n); await geo(g, () => { S.clock = S.night.secs - 1; return 1; });
      await geo(g, () => { window.__b = geo.spawn({ kit: 'throw', s: arg, arr: 'climb', j: 0.5 }); window.__b.speed = 0; return 1; }, s);
      const frames = [];
      for (let i = 0; i < 120; i++) {
        await g.frames(1);
        const q = await geo(g, () => { const b = window.__b, a = geo.toScreen(b.x - 70, b.y - 140), c = geo.toScreen(b.x + 70, b.y - 5); return { st: b.state, hid: geo.hid(b), box: [a.x, a.y, c.x - a.x, c.y - a.y] }; });
        if (q.st !== 'climb') break;
        frames.push({ hid: q.hid, green: await differs(g, q.box) });
      }
      const hidden = frames.filter((f) => f.hid);
      // a stroke across the visible tip, begun while he is still under the edge: nobody is cut
      await night(g, n); await geo(g, () => { S.clock = S.night.secs - 1; window.__b = geo.spawn({ kit: 'throw', s: arg, arr: 'climb', j: 0.5 }); window.__b.speed = 0; return 1; }, s);
      await g.frames(6); const tip = await geo(g, () => { const b = window.__b; return [b.x, b.y - 14]; });
      await cut(g, tip, Math.PI / 2, 60, 3); await g.frames(2);
      const after = await geo(g, () => ({ dead: !!window.__b.dead, kills: S.kills, st: window.__b.state, hid: geo.hid(window.__b) }));
      res.push({ s, n: frames.length, hidN: hidden.length, first: frames[0]?.green, minHid: Math.min(...hidden.map((f) => f.green)), after });
    }
    t.ok(`night ${n}: a man climbing up over the ${n === 2 ? 'roots' : 'rock face'} from either side is drawn above the edge on his first frame and on every frame while he is still under it (a long hidden climb), and a stroke across what shows cuts nobody`,
      res.every((r) => r.n > 40 && r.hidN > 15 && r.first > 20 && r.minHid > 20 && !r.after.dead && r.after.kills === 0 && r.after.st === 'climb' && r.after.hid), JSON.stringify(res));
    await g.close();
  }

  // 5. night 3: the four lanterns stand on the painted posts and cairns, go out on time, and the dark hides and shows men as on the rooftop
  {
    const g = await open(t, { n: 3 });
    const L = await geo(g, () => geo.place().lanterns);
    t.ok('night 3: four lanterns, each standing on a painted post or cairn (its foot on the post\'s top)', L.length === 4 && L.every(([x, y], i) => x === POSTS[i][0] && y + 34 === POSTS[i][1]), JSON.stringify(L));
    const sch = await geo(g, () => { const out = [], ord = geo.place().order; for (let i = 0; i < 4; i++) { const at = T.shadow.out[ord[i]]; S.clock = S.night.secs - (at - T.shadow.gutter - 0.05); const a = geo.lanternLit(i); S.clock = S.night.secs - (at + T.shadow.die + 0.05); out.push([at, a, geo.lanternLit(i)]); } S.clock = S.night.secs - 1; return out; });
    t.ok('night 3: each lantern burns until its time (5, 19, 40 and 12 s: the outermost first, the first at 5 s, as on the rooftop) and is out just after', sch.every(([, a, b]) => a === 1 && b === 0) && sch.map((s) => s[0]).join() === '5,19,40,12', JSON.stringify(sch));
    await put(g, { kit: 'slash', dx: 270 - 437 }); await put(g, { kit: 'slash', dx: -300 }); await put(g, { kit: 'slash', dx: 70 }); await g.frames(2);
    const lit = await geo(g, () => S.fighters.map((e) => +geo.nightDim(e).toFixed(2)));
    await geo(g, () => { S.clock = S.night.secs - (Math.max(...T.shadow.out) + 1); return 1; }); await g.frames(4);
    const out = await geo(g, () => S.fighters.map((e) => +geo.nightDim(e).toFixed(2)));
    t.ok('night 3: a man at a lit lantern stands in its light, one before the far flank in the dark; with every lantern out the first is darker (only the moon\'s edge on him), the second dark, one near him lit', lit[0] > 0.9 && lit[1] < 0.1 && out[0] < lit[0] - 0.3 && out[1] < 0.1 && out[2] > 0.9, JSON.stringify({ lit, out }));
    await g.close();
  }

  // 6. each night, played by a scripted thumb with real strokes, reaches dawn: cuts, heads, a man cut three times, a hand, kunai from the air
  for (const n of [2, 3]) {
    const g = await open(t, { n, waves: true }); const kinds = new Set(); let f = 0, act = 0;
    await geo(g, () => { S.clock = 24; return 1; });
    const scr = (p) => geo(g, () => geo.toScreen(arg[0], arg[1]), p);
    const swipe = async (a, b, fr = 4) => { const A = await scr(a), B = await scr(b); await g.stroke(A.x, A.y, [[0, 0, 0], [fr, B.x - A.x, B.y - A.y]]); };
    while (!(await geo(g, () => !!S.dawn)) && f < 4000) {
      await g.frames(3); f += 3;
      for (const c of await geo(g, () => geo.calls())) kinds.add(c.kind + ':' + c.str);
      const st = await geo(g, () => ({ pk: !!S.pk, shots: S.shots.filter((q) => !q.dead).map((q) => [q.x, q.y, q.vx, q.vy]), men: S.fighters.filter((e) => !e.dead && !e.disarmed && !geo.hid(e) && e.state === 'tell' && e.st > e.wt * 0.2 && e.x > 40 && e.x < 834 && !(e.kit === 'throw' && e.id % 2)).map((e) => ({ id: e.id, x: e.x, m: geo.marks(e) })) }));
      if (st.pk) continue;
      const k = st.shots.find((q) => Math.abs(q[0] - 437) < 110);
      if (k) { await cut(g, [k[0], k[1]], Math.PI / 2, 60, 3); continue; } // half the throwers are let throw: their kunai cut from the air
      if (st.shots.length) continue;
      const m = st.men[0]; if (!m) continue;
      const s = m.x > 437 ? 1 : -1, kind = act++ % 4;
      if (kind === 0) await into(g, [m.m.head[0] - 50 * s, m.m.head[1] - 6], m.m.head, 40, 3);
      else if (kind === 1 && m.m.hand) await cut(g, m.m.hand, Math.PI / 2, 40, 3);
      else { await into(g, [m.m.chest[0] - 50 * s, m.m.chest[1] - 30], m.m.chest, 40, 3); if (kind === 3) for (const dy of [10, 20]) { await g.frames(3); await into(g, [m.m.chest[0], m.m.chest[1] + dy - 50], [m.m.chest[0], m.m.chest[1] + dy], 40, 3); } }
    }
    const end = await geo(g, () => ({ dawn: !!S.dawn, kills: S.kills, dis: S.disarms, kc: S.kunaiCut, place: geo.place().on }));
    const ks = [...kinds].map((k) => k.split(':')[0]);
    t.ok(`night ${n} (${end.place}), played by real strokes, reaches dawn with CUT, BEHEADED, BUTCHERED, a disarm and kunai cut from the air`, end.dawn && end.place && ['cut', 'behead', 'butcher'].every((k) => ks.includes(k)) && end.dis >= 1 && end.kc >= 1, JSON.stringify({ end, kinds: [...kinds] }));
    t.eq(`night ${n}: played to dawn: no console errors`, g.errors(), []);
    await g.close();
  }

  // 8. a frame's own place work: the world as one kept picture plus a handful of small draws (night 2: three swaying strips, the leaves,
  // the lantern's glow; night 3: the four lanterns and the snow), against the rooftop's
  const work = {};
  for (const [n, b] of [[2, null], [2, 'forest'], [3, null], [3, 'pass']]) {
    const g = await open(t, { n, block: b }); await g.frames(20);
    const c = await g.ev(() => {
      const C = { draws: 0, images: 0, big: 0 }, P = CanvasRenderingContext2D.prototype, main = document.querySelector('canvas'), keep = {};
      for (const k of ['drawImage', 'fillRect', 'fill', 'stroke']) { keep[k] = P[k]; P[k] = function (...a) { if (this.canvas === main) { C.draws++; if (k === 'drawImage') { C.images++; const w = a.length >= 9 ? a[7] : a.length >= 5 ? a[3] : a[0].width, h = a.length >= 9 ? a[8] : a.length >= 5 ? a[4] : a[0].height, m = this.getTransform(); if (Math.abs(m.a * m.d) * w * h >= main.width * main.height * 0.5) C.big++; } } return keep[k].apply(this, a); }; }
      window.__engine.game.scenes.play.render(main.getContext('2d'), window.__engine); for (const k in keep) P[k] = keep[k]; return C;
    });
    work[`${n}${b ? ' rooftop' : ' place'}`] = { ...c, fx: (await geo(g, () => geo.place())).fx };
    await g.close();
  }
  console.log('    a frame, empty but for him (draw calls on the screen): ' + JSON.stringify(work));
  t.ok('a night-2 frame in the forest: one kept picture and at most 20 small place draws (strips, leaves, glow); a night-3 frame on the pass: at most 40 (four lanterns and the snow)', work['2 place'].big <= 1 && work['3 place'].big <= 1 && work['2 place'].fx > 0 && work['2 place'].fx <= 20 && work['3 place'].fx > 0 && work['3 place'].fx <= 40, JSON.stringify(work));

  // 5 (fallback). with a place's images blocked, its night is the rooftop and plays; nothing errors but the blocked requests
  for (const [n, b] of [[2, 'forest'], [3, 'pass']]) {
    const g = await open(t, { n, block: b });
    const st = await geo(g, () => ({ on: geo.place().on, bad: geo.art()[arg].bad, lanterns: geo.place().lanterns.length }), b);
    const id = await put(g, { kit: 'throw', dx: -160, tell: 0.3 });
    const m = await geo(g, () => geo.marks(S.fighters.find((e) => e.id === arg)), id);
    await cut(g, m.chest, Math.PI / 2 + 0.3, 70); await g.frames(3);
    const kills = await geo(g, () => S.kills), errs = g.errors().filter((e) => !String(e).includes(b + '-'));
    t.ok(`night ${n} with the ${b}'s images blocked: the rooftop${n === 3 ? ' (its six lanterns)' : ''}, and a man is cut as ever`, st.on === null && st.bad && st.lanterns === (n === 3 ? 6 : 2) && kills === 1, JSON.stringify({ st, kills }));
    t.eq(`night ${n} blocked: no console errors but the blocked images`, errs, []);
    await g.close();
  }

  // 6. night 1 as it was, night 4 on the road down with no lanterns (v0.17; its rooftop fallback is checked in roaddown.mjs); a version-7 save loads unchanged
  {
    const V7 = { __v: 7, data: { lessonDone: true, dawnSeen: true, last: 3, nights: { 1: { best: 1200, seals: { fire: 'sword', void: 'wind' } }, 2: { best: 300, seals: { earth: 'earth' } }, 3: { best: 0, seals: {} } } } };
    const g = await open(t, { n: 0, raw: V7 });
    const sv = await geo(g, () => [geo.nightSave(1).best, geo.nightSave(1).seals.void, geo.nightSave(2).seals.earth, E.save.get('last')]);
    await night(g, 4); const n4 = await geo(g, () => ({ herm: geo.herm().on, place: geo.place().on, lanterns: geo.place().lanterns.length }));
    await night(g, 1); const n1 = await geo(g, () => ({ herm: geo.herm().on, place: geo.place().on, lanterns: geo.place().lanterns.length }));
    t.ok('night 1 as it was (the hermitage, no lanterns), night 4 on the road down (v0.17: no lanterns; the rooftop and its two are the fallback); a version-7 save keeps its nights and seals', n1.herm && !n1.place && n1.lanterns === 0 && !n4.herm && n4.place === 'down' && n4.lanterns === 0 && JSON.stringify(sv) === '[1200,"wind","earth",3]', JSON.stringify({ n1, n4, sv }));
    await g.close();
  }
}
