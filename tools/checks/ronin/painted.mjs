// The painted ronin and ninja (PRD v0.3, section 5): painted from the first frame; a stroke puts him in a cut pose on the frame the finger
// moves; his forearms reach his sleeves; a stroke through any visible part of a painted ninja kills him in every pose and arrival, one that
// misses his painting by more than the cut radius does not; the kunai he holds is his hand (v0.37; it was steel); the cut splits along the stroke; the sash changes
// nothing about play; with a painting that will not load, the game plays with v0.2's drawn figure.
import { duel, S } from './_kit.mjs';

const geo = (g, fn, arg) => g.ev(`(() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo, T = window.__engine.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
// a ninja frozen in the pose of a state (marked: his update waits), at dx from the ronin
const pin = (g, o) => geo(g, () => {
  const e = geo.spawn({ kit: arg.kit || 'throw', s: arg.dx < 0 ? -1 : 1 }); e.x = 437 + arg.dx; e.speed = 0; e.gt = 99; e.marked = true; e.ph = arg.ph || 0;
  if (arg.state) { e.state = arg.state; e.st = arg.st || 0; e.wt = arg.wt || 100; if (arg.state === 'fly' || arg.state === 'leap') e.y = 290; }
  return e.id;
}, o);
async function stroke(g, a, b, frames = 3) {
  const p = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, [a, b]);
  await g.stroke(p[0].x, p[0].y, [[0, 0, 0], [frames, p[1].x - p[0].x, p[1].y - p[0].y]]);
}
const alive = (g, id) => geo(g, () => S.fighters.some((e) => e.id === arg && !e.dead), id);
const clear = (g) => geo(g, () => { S.fighters = []; S.shots = []; S.halves = []; S.rn.exp = 0; S.inv = 99; S.hs = 0; return 1; });

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { lean: true, w, h });
    // 1. painted from the first frame of a night
    const id0 = await pin(g, { dx: 150 });
    const first = await geo(g, () => ({ art: geo.art(), ron: geo.ron() && geo.ron().p, ninja: geo.painted(S.fighters[0]) }));
    t.ok(`${w}x${h}: the ronin and the ninja are painted from the first frame`, first.art.ron.ok && first.art.nin.ok && first.ron === 'ready' && first.ninja, JSON.stringify(first));
    void id0; await clear(g);
    // 2. the cut pose is on the frame the finger moves, chosen by the stroke's direction
    for (const [want, a, b] of [['down', [560, 150], [590, 260]], ['up', [560, 270], [590, 160]], ['across', [500, 220], [640, 228]], ['down', [320, 150], [290, 260]]]) {
      const p = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, [a, b]);
      await g.down(p[0].x, p[0].y); await g.move(p[1].x, p[1].y); await g.frames(1);
      const r = await geo(g, () => ({ p: geo.ron().p, mode: S.rn.mode, arms: geo.ron().arms }));
      t.ok(`${w}x${h}: a ${want} stroke shows the ${want} cut on the frame the finger moves`, r.p === want && r.mode === 'swing', JSON.stringify(r));
      t.ok(`${w}x${h}: in the ${want} cut his forearms reach his sleeves`, r.arms.every((l) => l < 34), JSON.stringify(r.arms));
      await g.up(p[1].x, p[1].y); await g.frames(40);
    }
  }

  const g = await duel(t, { lean: true });
  // 3. forearms meet the sleeves in every held pose: no longer than his forearm and fist at the painting's scale (34 stage units)
  const held = await geo(g, () => {
    const R = S.rn, out = {}, save = { exp: R.exp, stag: R.stag };
    R.exp = 0.4; R.expMax = 0.5; window.__engine.game.scenes.play.update(0.001, window.__engine); out.exposed = geo.ron().arms;
    R.exp = 0; R.stag = 0; window.__engine.game.scenes.play.update(0.5, window.__engine); out.ready = geo.ron().arms;
    Object.assign(R, save); return out;
  });
  t.ok('his forearms reach his sleeves when he stands and when he is exposed', Object.values(held).every((a) => a.every((l) => l < 34)), JSON.stringify(held));

  // 5. a stroke through any visible part kills, in every pose and arrival; a stroke wide of his painting by more than the cut radius does not
  const poses = [['run-1', { ph: 1.5 }], ['run-2', { ph: -1.5 }], ['tell', { state: 'tell', st: 1 }], ['strike', { state: 'strike', st: 0.01, done: true }], ['reel', { state: 'stagger' }], ['climbing', { state: 'climb', st: 0.95, wt: 1 }]];
  for (const [name, o] of poses) {
    await clear(g);
    const probe = await pin(g, { dx: 170, ...o });
    const pts = await geo(g, () => geo.paintPts(S.fighters.find((e) => e.id === arg), 7), probe);
    let killed = 0, tried = 0, disarmed = 0;
    for (const p of pts) {
      await clear(g);
      const id = await pin(g, { dx: 170, ...o });
      // a short stroke through the point, in the first of eight directions that keeps clear of the kunai in his fist
      const s = await geo(g, () => {
        const e = S.fighters.find((x) => x.id === arg.id), k = geo.nKunai(e), p = arg.p;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 8 + 0.2, A = [p[0] - Math.cos(a) * 20, p[1] - Math.sin(a) * 20], B = [p[0] + Math.cos(a) * 20, p[1] + Math.sin(a) * 20];
          if (!k) return [A, B];
          let near = 1e9; for (let j = 0; j <= 20; j++) { const x = A[0] + (B[0] - A[0]) * j / 20, y = A[1] + (B[1] - A[1]) * j / 20, s = k.s, dx = s[2] - s[0], dy = s[3] - s[1], l = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / l)); near = Math.min(near, Math.hypot(x - s[0] - dx * u, y - s[1] - dy * u)); }
          if (near > 9) return [A, B];
        }
        return null;
      }, { id, p });
      if (!s) continue;
      tried++;
      // v0.4 A1d: a stroke that reaches his hand disc before it truly crosses the painting disarms him instead; proved here from the geometry
      const first = await geo(g, () => { const e = S.fighters.find((x) => x.id === arg.id), [a, b] = arg.s; let p = a; for (let i = 1; i <= 80; i++) { const q = [a[0] + (b[0] - a[0]) * i / 80, a[1] + (b[1] - a[1]) * i / 80], f = geo.firstTouch(e, p[0], p[1], q[0], q[1], false); if (f.hand) return 'hand'; if (f.body && !f.body.halo) return 'body'; p = q; } return null; }, { id, s });
      await stroke(g, s[0], s[1], 2); await g.frames(2);
      const dis = await geo(g, () => S.fighters.some((e) => e.id === arg && e.disarmed), id);
      if (!(await alive(g, id))) killed++; else if (dis && first === 'hand') { killed++; disarmed++; }
    }
    t.ok(`a stroke through any visible part of the ninja kills him, or disarms him if it reaches his hand first (${name})`, tried >= 5 && killed === tried, `${killed} of ${tried} (${disarmed} disarmed)`);
    // wide: a flat stroke 27 units above his highest pixel
    await clear(g);
    const id = await pin(g, { dx: 170, ...o });
    const top = await geo(g, () => { const e = S.fighters.find((x) => x.id === arg), pts = geo.paintPts(e, 400); return [e.x, Math.min(...pts.map((q) => q[1]))]; }, id);
    await stroke(g, [top[0] - 60, top[1] - 27], [top[0] + 60, top[1] - 27], 3); await g.frames(2);
    t.ok(`a stroke wide of his painting by more than the cut radius does not cut him (${name})`, await alive(g, id) && (await S(g, (S) => S.rn.exp)) === 0);
  }

  // 6. v0.37: the kunai in his fist is his hand (it was steel: before the glint it bit back 0.3 s, in the swing it parried): a stroke onto its tip
  // disarms him, in his run, before the glint and in his swing, and never exposes the ronin
  for (const [name, o] of [['run-1', { ph: 1.5 }], ['run-2', { ph: -1.5 }], ['tell before the glint', { state: 'tell', st: 10 }], ['tell in the swing', { state: 'tell', st: 80 }]]) {
    await clear(g);
    const id = await pin(g, { dx: 170, ...o });
    const s = await geo(g, () => { const e = S.fighters.find((x) => x.id === arg), k = geo.nKunai(e).s, b = geo.bodySeg(e), m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], t = [k[2], k[3]], L = Math.hypot(t[0] - m[0], t[1] - m[1]); return [[t[0] + (t[0] - m[0]) / L * 45, t[1] + (t[1] - m[1]) / L * 45], [t[0] - (t[0] - m[0]) / L * 3, t[1] - (t[1] - m[1]) / L * 3]]; }, id);
    await geo(g, () => { const e = S.fighters[0]; e.marked = false; if (e.state === 'adv') e.held = true; return 1; }); // v0.11: a thrower this close winds up at once; held, he stays in his run
    await stroke(g, s[0], s[1], 3);
    const r = await geo(g, () => ({ exp: S.rn.expMax, open: S.rn.exp > 0, st: S.fighters[0] && S.fighters[0].state, dead: !S.fighters.length || S.fighters[0].dead }), id);
    t.ok(`a stroke onto the painted kunai (${name}) is his hand: disarmed, not exposed`, !r.dead && !r.open && r.st === 'reel', JSON.stringify(r));
    await g.frames(40);
  }

  // 7. the cut splits him along the stroke
  await clear(g);
  const sid = await pin(g, { dx: 170 });
  const b = await geo(g, () => geo.bodySeg(S.fighters[0]));
  const A = [b[0] - 40, (b[1] + b[3]) / 2 - 30], B = [b[0] + 40, (b[1] + b[3]) / 2 + 20];
  await stroke(g, A, B, 2);
  const hv = await geo(g, () => S.halves.map((h) => ({ px: h.clips[0].px, py: h.clips[0].py, dx: h.clips[0].ny, dy: -h.clips[0].nx }))); // v0.11: each piece keeps the lines it was cut along
  const dir = [(B[0] - A[0]) / Math.hypot(B[0] - A[0], B[1] - A[1]), (B[1] - A[1]) / Math.hypot(B[0] - A[0], B[1] - A[1])];
  t.ok('the cut ninja splits in two along the stroke', !(await alive(g, sid)) && hv.length === 2 && hv.every((h) => Math.abs(h.dx * dir[1] - h.dy * dir[0]) < 0.05 && Math.abs((h.px - A[0]) * dir[1] - (h.py - A[1]) * dir[0]) < 1.5), JSON.stringify({ hv, dir }));

  // 8. the sash: on the roof, never under it; still when he stands still; nothing about play changes with it off
  await clear(g);
  const c = await geo(g, () => { const out = []; for (let i = 0; i < 240; i++) { window.__engine.game.scenes.play.update(1 / 60, window.__engine); if (i > 200) out.push(geo.cloth()); } return out; });
  const low = Math.max(...c.flat(3).filter((_, i) => i % 2));
  let jit = 0; for (let i = 1; i < c.length; i++) c[i].forEach((ch, j) => ch.forEach((q, k) => { jit = Math.max(jit, Math.hypot(q[0] - c[i - 1][j][k][0], q[1] - c[i - 1][j][k][1])); }));
  t.ok('the sash tails never pass through the roof', low <= 327 + 0.01, `lowest y ${low}`);
  t.ok('the sash tails do not jitter while he stands', jit < 2, `largest move in a frame ${jit.toFixed(2)}`);
  const night = async (cloth) => {
    const n = await duel(t, { lean: true, waves: true });
    await n.ev((c) => { window.__engine.game.TUNING.paint.cloth = c; }, cloth);
    const keys = [[0, -120, -80], [4, 120, 60]];
    for (let i = 0; i < 16; i++) { await n.frames(28); const v = await n.ev(() => ({ x: window.__engine.w / 2, y: window.__engine.h / 2 })); await n.stroke(v.x + (i % 2 ? 90 : -90), v.y - 40, keys); }
    return n.ev(() => { const S = window.__engine.game.scenes.play.state; return JSON.stringify({ score: S.score, kills: S.kills, lives: S.lives, focus: S.focus, f: S.fighters.map((e) => [e.kit, e.state, Math.round(e.x * 100), Math.round(e.y * 100)]) }); });
  };
  const on = await night(true), off = await night(false);
  t.ok('the same strokes give the same night with the sash on or off', on === off && (JSON.parse(on).kills > 0 || JSON.parse(on).lives < 3), `${on} / ${off}`); // v0.25: throwers leave after one throw, so these fixed strokes may meet nobody; a night in which he was hit is still a night

  // 9. a painting that will not load: that figure is v0.2's drawing for the session, and the game plays
  const gb = await duel(t, { lean: true });
  await gb.page.route('**/assets/ninja-tell.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' }));
  await gb.page.reload(); await gb.page.waitForFunction(() => !!window.__engine); for (let i = 0; i < 100 && await gb.ev(() => window.__imgPending > 0 || !window.__engine.game.scenes.play.geo.art().nin.bad); i++) await new Promise((r) => setTimeout(r, 30));
  await gb.frames(2); await gb.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; }); await gb.frames(2);
  const art = await geo(gb, () => geo.art());
  const bid = await pin(gb, { dx: 160 });
  const drawn = await geo(gb, () => !geo.painted(S.fighters[0]));
  const bs = await geo(gb, () => geo.bodySeg(S.fighters[0]));
  await stroke(gb, [bs[0], (bs[1] + bs[3]) / 2 - 45], [bs[0], (bs[1] + bs[3]) / 2 + 45], 3); await gb.frames(3);
  t.ok('with the ninja\'s painting blocked, he is v0.2\'s drawn ninja, the ronin stays painted, and a body cut still kills', art.nin.bad && art.ron.ok && drawn && !(await alive(gb, bid)), JSON.stringify(art));
}
