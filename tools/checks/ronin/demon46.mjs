// v0.46 (prd-v0.46.md), the oni masks: looks only. The night's own frames at EARTH and on the mercy road are the same with the look on and off; the
// same strokes make the same night, frame for frame, at EARTH, BLOOD and FIRE; each man's mask is settled and mixed; masks sit on heads and are not
// cut off; shadows only where the look has them and never over a man; the shogun's demon; what is kept prepared; the switch; the lesson and the duel.
// Set directly (said here): the switch demon.on, the number (bal) for a level, men placed and their poses held, his invulnerability, the clock. Strokes
// in the nights compared are real pointer events (order.mjs's player and recorder).
import { open, arm, reap, same } from './order.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const hash = (g) => g.ev(() => { const c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; });
const enter = (g, id, on, quiet = true) => P(g, () => { T.demon.on = arg[1]; geo.pickNight(arg[0]); E.setScene('play'); const S = P.state; if (arg[2]) { S.waves = []; S.pending = []; S.wtimer = 1e9; } S.inv = 1e9; return 1; }, [id, on, quiet]);
const cast = (g, list) => P(g, () => { S.fighters.length = 0; for (const [kit, dx, st, m] of arg) { const b = geo.spawn({ kit, s: dx < 0 ? -1 : 1 }); b.x = T.stage.ronin + dx; b.speed = 0; b.gt = 99; b.held = true; b.touchAt = -9; if (m != null) b.oni = m; if (st === 'tell') { b.state = 'tell'; b.wt = 100; b.st = 60; } } return 1; }, list);
const MEN = [['throw', -330, 'walk'], ['slash', -190, 'tell'], ['armor', -95, 'walk'], ['spear', 130, 'walk'], ['brute', 235, 'tell'], ['heavy', 345, 'walk']];
const bal = (g, lv) => P(g, () => { const t = arg < 0 ? S.night.lv.fire : S.night.lv.void, k = Math.abs(arg); S.bal = !arg ? 0 : Math.sign(arg) * (k < 1 ? t[0] - 1 : t[k - 1] + 1); return S.bal; }, lv);

export default async function (t) {
  // 1. EARTH (the number leaning red too, short of SWORD) and every mercy level: the same frames with the look on and off
  for (const id of [3, 6]) for (const lv of [0, -0.5, 1, 2, 3]) {
    const got = []; for (const on of [1, 0]) { const g = await open(t); await enter(g, id, on); await cast(g, MEN); await bal(g, lv); const h = []; for (const n of [5, 40, 60]) { await g.frames(n); h.push(await hash(g)); } got.push(h); await g.close(); }
    t.eq(`night ${id} at ${lv === 0 ? 'EARTH' : lv < 0 ? 'EARTH, one short of SWORD' : ['WIND', 'LIGHT', 'VOID'][lv - 1]}: the same pictures with the look on and off, three moments`, got[0], got[1]);
  }
  // 9. the same recorded strokes, look on and off
  for (const [id, lv] of [[3, 0], [3, -2], [3, -3], [6, -2], [6, -3]]) {
    const run = async (on, script) => { const g = await open(t); await enter(g, id, on, false); await P(g, () => { S.inv = 0; return 1; }); await bal(g, lv); await arm(g, script, 2); await g.frames(1100); const r = await reap(g), d = await P(g, () => geo.demon()); await g.close(); return { ...r, d }; };
    const a = await run(1, null), b = await run(0, a.ev), r = same(t, '', a, b);
    t.ok(`night ${id} from ${['EARTH', '', 'BLOOD', 'FIRE'][-lv]}: 1100 frames of recorded strokes, taps and all, are the same night with the look off`, r.ok && a.end.kills + a.end.home > 3 && Object.keys(a.ev).length > 30, r.detail || JSON.stringify(a.end));
    if (lv) t.ok(`  and the look was on in the first (${a.d.kept} masks kept), off in the second`, a.d.lv > 0 && a.d.kept > 5 && b.d.lv === 0 && b.d.made === 0, JSON.stringify([a.d.lv, b.d.lv, b.d.made]));
  }
  { // 3. dealt as the night is made: both of a kind's masks among any three of it in a row, the same each time the night is made
    const g = await open(t), deal = async (id) => { await enter(g, id, 1, false); return P(g, () => geo.demonDealt()); };
    for (const id of [2, 3, 4, 5, 6, 7]) {
      const a = await deal(id); await deal(id === 2 ? 3 : 2); const b = await deal(id), by = {}; a.flat().forEach(([k, m]) => (by[k] ||= []).push(m));
      const bad = Object.entries(by).filter(([, v]) => v.some((_, i) => i + 2 < v.length && v[i] === v[i + 1] && v[i] === v[i + 2]));
      t.ok(`night ${id}: every man has mask 0 or 1, never three alike running in a kind, and the same again when the night is made again`, JSON.stringify(a) === JSON.stringify(b) && a.flat().every(([, m]) => m === 0 || m === 1) && !bad.length && a.flat().length > 20, JSON.stringify(bad));
    }
    await enter(g, 4, 1, false); await g.frames(400);
    const worn = await P(g, () => { const d = geo.demonDealt().flat(), n = {}; return S.fighters.concat(S.halves.map((h) => h.snap)).filter((e, i, l) => l.findIndex((q) => q.id === e.id) === i).map((e) => [e.id, e.kit, e.oni]); });
    t.ok('the men who have walked on wear a mask each', worn.length > 0 && worn.every((w) => w[2] === 0 || w[2] === 1), JSON.stringify(worn)); await g.close();
  }
  { // 2. every kind, both masks, in walk, guard, wind-up, strike and reel, at the three levels, both ways round: the mask's eye is on his painting, turns with him, and no mask picture is cut off at its edge
    const g = await open(t); await enter(g, 4, 1); const off = [], n = { pics: 0 };
    for (const lv of [-1, -2, -3]) {
      await bal(g, lv); await cast(g, []); await g.frames(120);
      for (const kit of ['throw', 'slash', 'spear', 'brute', 'armor', 'heavy']) for (const st of ['walk', 'guard', 'tell', 'strike', 'reel']) {
        await cast(g, [[kit, -200, 'walk', 0], [kit, 200, 'walk', 1]]);
        const r = await P(g, () => { const [a, b] = S.fighters; b.sc = a.sc; a.f = 1; b.f = -1; for (const e of [a, b]) { e.ph = 1; if (e.kit !== 'throw') e.pose = arg; else if (arg === 'tell') { e.state = 'tell'; e.wt = 100; e.st = 50; } else if (arg === 'strike') { e.state = 'strike'; e.st = 0; } else if (arg === 'reel') { e.state = 'reel'; e.st = 0; } else if (arg === 'guard') e.ph = 4; }
          const A = geo.demonMan(a), B = geo.demonMan(b); return { mir: Math.abs((A.eye[0] - a.x) + (B.eye[0] - b.x)) + Math.abs(A.eye[1] - B.eye[1]), sd: geo.marks(a).sd(A.eye), lv: A.lv }; }, st);
        await g.frames(1); if (r.mir > 0.01 || r.sd > 5 || r.lv !== -lv) off.push([kit, st, lv, r]);
      }
    }
    t.eq('the mask\'s eye is on or within 5 units of his painting in every pose, mirrored when he turns, at each level', off, []);
    const cut = await P(g, () => { const bad = []; let n = 0; for (const [k, p] of geo.demonPics()) { n++; const w = p.c.width, h = p.c.height, d = p.c.getContext('2d').getImageData(0, 0, w, h).data; let e = 0; for (let i = 0; i < w; i++) e = Math.max(e, d[i * 4 + 3], d[((h - 1) * w + i) * 4 + 3]); for (let j = 0; j < h; j++) e = Math.max(e, d[j * w * 4 + 3], d[(j * w + w - 1) * 4 + 3]); if (e > 20) bad.push([k, e]); } return { n, bad }; });
    t.ok(`no mask picture has paint at its edge: no horn is cut off (${cut.n} pictures)`, cut.n > 60 && !cut.bad.length, JSON.stringify(cut.bad)); await g.close();
  }
  { // 5, part: at FIRE the fist's ring, his weapon and the wind-up's eyes add light, on every kind. 6. shadows
    const g = await open(t, { w: 874, h: 402 }); await enter(g, 4, 1); await cast(g, MEN);
    const seen = {}; for (const lv of [0, -1, -2, -3]) { await bal(g, lv); await g.frames(140); seen[lv] = await P(g, () => geo.demon().shades); }
    t.eq('a shadow for each of the six men at SWORD and BLOOD, none at EARTH or FIRE', seen, { 0: 0, '-1': 6, '-2': 6, '-3': 0 });
    await bal(g, 0); await g.frames(120); await bal(g, -1); await g.frames(140);
    const at = () => P(g, () => { E.game.scenes.play.render(E.ctx, E); const c = document.querySelector('canvas'), x = c.getContext('2d'), k = c.width / E.w; return S.fighters.flatMap((e) => { const m = geo.marks(e); return [m.chest].map((q) => { const p = geo.toScreen(q[0], q[1]); return [...x.getImageData(Math.round(p.x * k), Math.round(p.y * k), 1, 1).data].slice(0, 3).join(); }); }); });
    const a = await at(); await P(g, () => { T.demon.shadow.a = [0, 0]; return 1; }); const b = await at();
    const far = a.map((c, i) => Math.max(...c.split(',').map((v, k) => Math.abs(v - b[i].split(',')[k])))); // his painting lets a hair of what is behind him through
    t.ok('at SWORD each man\'s chest is the same colour with the shadows and without (within 3 of 255): none lies over a man', far.length === 6 && far.every((v) => v <= 3), JSON.stringify([a, b]));
    await P(g, () => { T.demon.shadow.a = [0.34, 0.2]; const e = S.fighters[2]; e.disarmed = true; const c = S.fighters[3]; c.state = 'climb'; c.st = 0.9; return 1; }); await g.frames(1);
    t.eq('a man sent home and a man climbing have none', await P(g, () => geo.demon().shades), 4); await g.close();
    const h = await open(t, { w: 874, h: 402 }); await enter(h, 4, 1); await cast(h, MEN.map(([k, x]) => [k, x, 'walk'])); await bal(h, -3); await h.frames(150);
    const lum = await P(h, () => { const c = document.querySelector('canvas'), x = c.getContext('2d'), k = c.width / E.w, look = () => S.fighters.map((e) => { const q = geo.marks(e).hand, p = geo.toScreen(q[0], q[1]), r = Math.ceil(7 * k), d = x.getImageData(Math.round(p.x * k) - r, Math.round(p.y * k) - r, 2 * r, 2 * r).data; return d; });
      E.game.scenes.play.render(E.ctx, E); const on = look(), w = T.demon.hand.r; T.demon.hand.r = [0, 0]; E.game.scenes.play.render(E.ctx, E); const off = look(); T.demon.hand.r = w; return on.map((d, i) => { let s = 0; for (let j = 0; j < d.length; j += 4) if (Math.abs(d[j] - off[i][j]) + Math.abs(d[j + 1] - off[i][j + 1]) + Math.abs(d[j + 2] - off[i][j + 2]) > 120) s++; return s; }); });
    t.ok('at FIRE every kind\'s weapon hand carries its bone ring', lum.every((v) => v > 4), JSON.stringify(lum)); await h.close();
  }
  { // 8. the shogun: plain down to SWORD, the demon from BLOOD, in his three poses; 10. a palace night at FIRE, then everything already prepared
    const g = await open(t); await enter(g, 6, 1); const got = {};
    for (const lv of [0, -1, -2, -3]) { await bal(g, lv); await g.frames(130); got[lv] = []; for (const way of [null, 'rope', 'L', 'R']) { await P(g, () => { S.pal = { sigs: arg ? [{ way: arg, at: S.now, first: null, n: 1 }] : [], ropes: [] }; return 1; }, way); await g.frames(1); got[lv].push(await P(g, () => geo.demon().lordFile)); } }
    const plain = ['lord-seated', 'lord-raise', 'lord-point', 'lord-point'], oni = plain.map((f) => f.replace('lord-', 'lord-oni-'));
    t.eq('the shogun is the plain man at EARTH and SWORD, the demon at BLOOD and FIRE, seated, raising and pointing', got, { 0: plain, '-1': plain, '-2': oni, '-3': oni }); await g.close();
    const h = await open(t); await enter(h, 6, 1, false); await bal(h, -1); await arm(h, null, 2); await h.frames(500); await bal(h, -2); await h.frames(700); await bal(h, -3); await h.frames(1900); const a = await P(h, () => geo.demon());
    t.ok(`a palace night down to FIRE keeps no more than the ceiling of ${a.keep} masks (${a.kept} kept, ${Math.round(a.px * 4 / 1e6 * 10) / 10} MB at this size), and none was made twice`, a.kept <= a.keep && a.kept > 40 && a.made <= a.keep && a.made === a.kept, JSON.stringify([a.kept, a.made]));
    await h.frames(300); const b = await P(h, () => geo.demon()); t.eq('five more seconds at FIRE prepare nothing', [b.made, b.left], [a.made, 0]); await h.close();
  }
  { // 12. the switch within a night: off, the next frame is the frame of a night that never had it; and its row in the TUNE panel
    const pic = []; for (const on of [1, 0]) { const g = await open(t); await enter(g, 4, on); await cast(g, MEN); await bal(g, -3); await g.frames(200); const first = await hash(g); await P(g, () => { T.demon.on = 0; return 1; }); await g.frames(3); pic.push([first, await hash(g)]);
      if (on) { await P(g, () => { T.demon.on = 1; return 1; }); await g.frames(3); t.eq('switched on again it is worn again', await P(g, () => S.fighters.map((e) => geo.demonMan(e).lv)), [3, 3, 3, 3, 3, 3]);
        t.eq('the TUNE panel holds it: 0 or 1, on as shipped', await g.ev(() => { const r = window.__engine.game.experiments.find((q) => q.key === 'demon.on'); return [r.min, r.max, r.step, window.__engine._tune.find((q) => q.key === 'demon.on').def]; }), [0, 1, 1, 1]); }
      await g.close(); }
    t.ok('switched off at FIRE the picture is the one of a night without it, and not before', pic[0][1] === pic[1][1] && pic[0][0] !== pic[1][0], JSON.stringify(pic));
  }
  { // 13. the lesson and the duel stay as they were; bullet time and stasis show every man in his mask
    const g = await open(t); await P(g, () => { E.setScene('play', { lesson: true }); return 1; }); await g.frames(10); t.eq('in the lesson, leaned red by hand, nothing of it', await P(g, () => { const on = !!S.lesson; S.lv = -3; return [on, geo.demon().lv]; }), [true, 0]);
    await P(g, () => { E.setScene('play', { duel: true }); return 1; }); await g.frames(10); t.eq('in the duel the same', await P(g, () => { const on = !!S.duel; S.lv = -3; return [on, geo.demon().lv]; }), [true, 0]);
    await enter(g, 4, 1); await cast(g, MEN); await bal(g, -3); await g.frames(130); await P(g, () => { S.focus = 1; return 1; }); await g.frames(2); const r = await P(g, () => geo.shu()); await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(40);
    t.eq('in bullet time at FIRE each man has his mask, no shadow', await P(g, () => [!!S.pk, S.fighters.map((e) => geo.demonMan(e).lv).join(), geo.demon().shades]), [true, '3,3,3,3,3,3', 0]);
    await enter(g, 1, 1); await g.frames(5); t.eq('night 1, the brush: nothing of it whatever the number', await P(g, () => { S.lv = -3; return geo.demon().lv; }), 0); await g.close();
  }
}
