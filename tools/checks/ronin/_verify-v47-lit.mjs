// Run by hand (about ten minutes; not in the suite): node tools/checks/run.mjs ronin _verify-v47-lit   (LIT_KITS=spear,armor LIT_NIGHTS=4 LIT_SIZES=844x390 narrow it)
// Verifier, ronin-v47 (prd-v0.25.md 3): "what is lit is what ends it", judged from the screen, not from the game's geometry. For each armed
// kind, in each pose, whole and cracked plates, on the roof (night 4), the forest (night 2) and the dark pass (night 3): bullet time is
// started with Space, the cyan pixels on the man are found on the canvas, then
//   lit:   a short real stroke through a lit pixel ends bullet time;
//   unlit: a real stroke across his body that keeps clear of every lit pixel never does;
//   none:  outside bullet time nothing on him is cyan.
// The man is held in his pose every frame (as _verify-a-kit.mjs does); the strokes are g.stroke through the input path.
import { noLesson } from './_kit.mjs';

const OPEN = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'blood', void: 'light' } }, 3: { seals: { fire: 'sword', void: 'wind' } } };
const POSES = {
  walk: () => ({ state: 'adv', ph: 1.2, hopping: false }),
  glint: (A) => ({ state: 'tell', wt: A.wind, st: A.wind * 0.85 }),
  strike: (A) => ({ state: 'strike', st: Math.max(0.001, A.hit * 0.5), done: false }),
  recover: () => ({ state: 'recover', st: 0, rec: 99, vx: 0, vy: 0 }),
};
async function open(t, id, w, h) {
  const g = await t.boot({ slug: 'ronin', w, h });
  await noLesson(g);
  await g.ev(([id, open]) => {
    const E = window.__engine, P = E.game.scenes.play;
    E.save.set('nights', open); E.save.set('linesSeen', [1, 2, 3, 4]); E.save.set('crestSeen', true);
    P.geo.pickNight(id); E.setScene('play');
    const S = P.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = [];
    window.__pin = null; const raf = window.requestAnimationFrame;
    const f = () => { const S = P.state, p = window.__pin; if (S && p) { const e = S.fighters.find((q) => q.id === p.id); if (e && !e.dead && !e.disarmed) Object.assign(e, p.v); } raf(f); };
    raf(f);
  }, [id, OPEN]);
  await g.frames(2);
  if (id === 3) await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.clock = 15; });
  return g;
}
const place = (g, kit, dx, pose, cracked) => g.ev(([kit, dx, pose, cracked]) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, T = E.game.TUNING;
  S.fighters = []; S.rn.exp = 0; S.rn.stag = 0; S.inv = 1e9; S.lives = 9; S.hs = 0; S.pk = null; S.ts = 1; S.shots = []; S.over = false; S.down = false;
  const e = P.geo.spawn({ kit, s: dx < 0 ? -1 : 1 }), A = T.attacks[e.atk]; e.speed = 0; e.gt = 1e9; e.x = 437 + dx;
  const v = new Function('A', `return (${pose})(A)`)(A); v.x = e.x; v.y = e.y; Object.assign(e, v);
  if (cracked) e.cracked = true;
  window.__pin = { id: e.id, v };
  return e.id;
}, [kit, dx, pose.toString(), cracked]);
// cyan pixels (the lit colour #46f0ff) inside a box round the man, in screen px
const cyan = (g) => g.ev(() => {
  const E = window.__engine, P = E.game.scenes.play, e = P.state.fighters[0], c = E.ctx.canvas, d = c.width / E.w, px = E.ctx.getImageData(0, 0, c.width, c.height).data;
  const sx = e.x * P.view.s + P.view.ox, sy = e.y * P.view.s + P.view.oy, R = 190 * P.view.s, out = [];
  for (let y = Math.max(0, Math.round(sy - R)); y < Math.min(E.h, Math.round(sy + 20)); y++) for (let x = Math.max(0, Math.round(sx - R)); x < Math.min(E.w, Math.round(sx + R)); x++) {
    const k = (Math.round(y * d) * c.width + Math.round(x * d)) * 4; if (px[k] < 150 && px[k + 1] > 170 && px[k + 2] > 190) out.push([x, y]);
  }
  const b = P.geo.bodySeg(e), s = P.view.s, toS = (p) => [p[0] * s + P.view.ox, p[1] * s + P.view.oy];
  return { lit: out, body: b ? [...toS([b[0], b[1]]), ...toS([b[2], b[3]])] : null, s };
});
const bt = (g) => g.ev(() => { const S = window.__engine.game.scenes.play.state; return S.pk ? { ph: S.pk.ph, clangs: S.pk.clangs.length, marks: S.pk.marks.length } : { ph: null }; });
async function space(g) {
  await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.focus = 1; });
  await g.page.keyboard.down(' '); await g.frames(1); await g.page.keyboard.up(' ');
  await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
  await g.frames(1);
}
const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dy * u); };

export default async function (t) {
  const CASES = [];
  for (const [id, kits] of [[4, ['slash', 'armor', 'heavy', 'brute', 'spear']], [2, ['throw']], [3, ['slash', 'throw']]]) for (const kit of kits) for (const pose of Object.keys(POSES)) {
    CASES.push({ id, kit, pose, cracked: false });
    if ((kit === 'armor' || kit === 'heavy') && pose === 'walk') CASES.push({ id, kit, pose, cracked: true });
  }
  const sizes = (process.env.LIT_SIZES || '844x390,667x375').split(',').map((z) => z.split('x').map(Number)), onlyK = process.env.LIT_KITS && process.env.LIT_KITS.split(','), onlyN = process.env.LIT_NIGHTS && process.env.LIT_NIGHTS.split(',').map(Number);
  const bad = { litNoEnd: [], unlitEnds: [], outside: [] };
  let nLit = 0, nUnlit = 0;
  for (const [w, h] of sizes) for (const id of [4, 2, 3].filter((i) => !onlyN || onlyN.includes(i))) {
    const g = await open(t, id, w, h);
    for (const c of CASES.filter((c) => c.id === id && (!onlyK || onlyK.includes(c.kit)))) for (const dx of c.kit === 'spear' && c.pose === 'walk' ? [330, -330] : [150, -170]) { // a halberdier 150 off is inside his reach: the game starts his wind-up the next frame and draws it, while the pin below puts him back to 'adv' for the query (prd-v0.25.1 6): so a walking one is placed out of his reach
      const tag = `n${id} ${w}x${h} ${c.kit} ${c.pose}${c.cracked ? ' cracked' : ''} ${dx > 0 ? 'right' : 'left'}`;
      await place(g, c.kit, dx, POSES[c.pose], c.cracked); await g.frames(2);
      const out = await cyan(g);
      if (out.lit.length > 3 && !(id === 3 && out.lit.length <= 6)) bad.outside.push(`${tag}: ${out.lit.length} cyan px outside bullet time`);
      await space(g);
      const s0 = await bt(g);
      if (s0.ph !== 'draw') { bad.litNoEnd.push(`${tag}: bullet time did not start (${JSON.stringify(s0)})`); continue; }
      const L = await cyan(g), base = new Set(out.lit.map((p) => p.join()));
      L.lit = L.lit.filter((p) => !base.has(p.join())); // the scenery's own cyan (6 px on the pass, left) is not his
      if (c.kit === 'throw' && L.lit.length > 3) bad.unlitEnds.push(`${tag}: a thrower carries ${L.lit.length} cyan px`);
      // lit: up to four lit pixels, spread along the set
      const srt = L.lit.slice().sort((a, b) => a[0] + a[1] - b[0] - b[1]), picks = srt.length ? [0, 0.33, 0.66, 1].map((u) => srt[Math.round(u * (srt.length - 1))]) : [];
      for (const p of picks) {
        await place(g, c.kit, dx, POSES[c.pose], c.cracked); await g.frames(2); await space(g);
        await g.stroke(p[0] - 9, p[1] - 9, [[0, 0, 0], [2, 18, 18]]); await g.frames(1);
        const r = await bt(g); nLit++;
        if (r.ph === 'draw') bad.litNoEnd.push(`${tag}: a stroke through lit (${p}) left it running ${JSON.stringify(r)}`);
      }
      // unlit: horizontal and steep strokes across his body, every point at least 4 screen px from any lit pixel
      if (!L.body) continue;
      const [bx1, by1, bx2, by2] = L.body, cands = [];
      for (let u = 0.1; u <= 0.95; u += 0.12) { const m = [bx1 + (bx2 - bx1) * u, by1 + (by2 - by1) * u]; cands.push([[m[0] - 30 * L.s, m[1]], [m[0] + 30 * L.s, m[1]]]); cands.push([[m[0] - 12 * L.s, m[1] - 25 * L.s], [m[0] + 12 * L.s, m[1] + 25 * L.s]]); }
      for (const [a, b] of cands) {
        const dmin = L.lit.reduce((q, p) => Math.min(q, segD(p, a, b)), 1e9);
        if (dmin < 4) continue;
        await place(g, c.kit, dx, POSES[c.pose], c.cracked); await g.frames(2); await space(g);
        await g.stroke(a[0], a[1], [[0, 0, 0], [3, b[0] - a[0], b[1] - a[1]]]); await g.frames(1);
        const r = await bt(g); nUnlit++;
        if (r.ph !== 'draw' || r.clangs) bad.unlitEnds.push(`${tag}: a stroke ${dmin.toFixed(1)} px clear of every lit px ended it: ${JSON.stringify(r)} from ${a.map(Math.round)} to ${b.map(Math.round)}`);
      }
    }
    await g.close();
  }
  t.ok(`a stroke through anything lit ends bullet time (${nLit} strokes)`, bad.litNoEnd.length === 0, bad.litNoEnd.slice(0, 8).join(' | '));
  t.ok(`a stroke across a man clear of everything lit never ends it (${nUnlit} strokes)`, bad.unlitEnds.length === 0, `${bad.unlitEnds.length}: ` + bad.unlitEnds.slice(0, 10).join(' | '));
  t.ok('nothing on a man is lit outside bullet time', bad.outside.length === 0, bad.outside.slice(0, 6).join(' | '));
}
