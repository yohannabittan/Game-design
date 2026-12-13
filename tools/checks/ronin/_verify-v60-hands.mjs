// Run by name: [V_ROOT=<base dir>] [V_OUT=<file.json>] node tools/checks/run.mjs ronin _verify-v60-hands --jobs 1
// Verifier v60 (prd-v0.32 item 4, acceptance 4): strokes meant for the hand of the heavy, the armoured samurai and (as a control) the swordsman,
// through the real input path (g.stroke at screen points), in guard, walking, in the wind-up and in the strike. Each stroke is aimed at the
// game's own hand point (geo.marks(e).hand, which is the painted front fist on this build) from 16 directions, in seven kinds:
//   clean8: from 45 out to 27 past the fist, eight units to one side of its centre (acceptance 4: both sides)
//   scatter: as clean, with the whole stroke shifted 10 to 14 units in a random direction (a thumb's error)
//   long: from 45 out to 90 past the fist (overshooting into arm, body or head)
//   curve: three legs bending 25 units round the fist
//   bodyIn: starting on his chest point, ending 10 past the fist
//   toHead: starting 20 out beyond the fist, through it, ending on his head point
//   fast: clean, drawn in 2 frames
// Outcome read after the stroke: disarm, kill (with the call's kind), bounce (he is exposed), parry, nothing.
// Set up directly (and said here): night 4's ground with the waves off (_kit.duel), one man placed at a time (_kit.put) 150 units to the right
// or left; in the wind-up held at 0.5 of a 100 s wind-up; walking: a man 300 out walking in, put back each frame so he walks on the spot; in the
// strike: his strike timer held at 0.05 s each frame; his blows never land (hearts held by S.inv = 99 each frame). The power is none (a fresh night).
// Re-aimed by the v0.32.1 builder: the night's number and its powers are reset for each man (S.bal = 0, S.pw.at = {}). Before, the disarms of the
// table's own earlier rows raised the number to VOID partway through, after which a stroke on the body also sends him home and counts as a disarm
// (how far into the table that happened differed between builds). And the heavy's and armoured samurai's lines hold the PRD's aims (prd-v0.32.1).
import { writeFileSync } from 'node:fs';
import { put } from './_kit.mjs';

const HOLD = `(() => { if (window.__holdOn) return; window.__holdOn = 1; const raf = window.requestAnimationFrame;
  const f = () => { const S = window.__engine.game.scenes.play.state, H = window.__hold; if (S) { S.inv = 99; if (H) { const e = S.fighters.find((q) => q.id === H.id); if (e && !e.dead && !e.disarmed) { if (H.x != null) { e.x = H.x; e.gt = 99; } if (H.st != null && e.state === 'strike') { e.st = H.st; e.done = false; } } } } raf(f); }; raf(f); })()`;

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

async function oneMan(g, kit, pose, side) {
  await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.fighters = []; S.halves = []; S.calls = []; S.shots = []; S.rn.exp = 0; window.__hold = null; S.focus = 0; S.clock = 60; S.over = false; S.bal = 0; S.pw.at = {}; });
  const dx = side * (pose === 'walk' ? 300 : 150);
  const id = await put(g, { kit, dx, tell: pose === 'tell' ? 0.5 : null, move: pose === 'walk' });
  if (pose === 'walk') await g.ev(([id, x]) => { const S = window.__engine.game.scenes.play.state, e = S.fighters.find((q) => q.id === id); e.gt = 99; window.__hold = { id, x: e.x }; }, [id, 0]);
  if (pose === 'strike') await g.ev((id) => { const S = window.__engine.game.scenes.play.state, e = S.fighters.find((q) => q.id === id); e.state = 'strike'; e.st = 0.05; e.done = false; window.__hold = { id, st: 0.05 }; }, id);
  await g.frames(3);
  return id;
}
const info = (g, id) => g.ev((id) => { const P = window.__engine.game.scenes.play, S = P.state, G = P.geo, e = S.fighters.find((q) => q.id === id); const m = G.marks(e); return { hand: m.hand, head: m.head, chest: m.chest, s: P.view.s, pose: G.fpn ? G.fpn(e) : e.state, st: e.state, x: e.x }; }, id);
const scr = (g, p) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p);

async function strokeStage(g, pts, frames) {
  const S = []; for (const p of pts) S.push(await scr(g, p));
  const keys = [[0, 0, 0]]; const per = Math.max(1, Math.round(frames / (pts.length - 1)));
  for (let i = 1; i < pts.length; i++) keys.push([per * i, S[i].x - S[0].x, S[i].y - S[0].y]);
  await g.stroke(S[0].x, S[0].y, keys);
}
async function outcome(g, id, before) {
  let exp = false;
  for (let i = 0; i < 20; i++) { await g.frames(1); if (await g.ev(() => window.__engine.game.scenes.play.state.rn.exp > 0)) { exp = true; break; } }
  return g.ev(([id, exp, b]) => { const S = window.__engine.game.scenes.play.state, e = S.fighters.find((q) => q.id === id), c = S.calls[S.calls.length - 1];
    if (S.disarms > b.d) return 'disarm'; if (S.kills > b.k) return 'kill:' + (c ? c.kind : '?'); if (e && e.pl && Object.keys(e.pl).length < b.pl) return 'plate'; if (exp) return 'bounce'; if (e && e.parry >= 0) return 'parry'; return 'nothing'; }, [id, exp, before]);
}
const counts = (g) => g.ev(() => { const S = window.__engine.game.scenes.play.state; return { d: S.disarms, k: S.kills, pl: Math.max(0, ...S.fighters.map((e) => e.pl ? Object.keys(e.pl).length : 0)) }; });

export default async function (t) {
  const root = process.env.V_ROOT || undefined, out = process.env.V_OUT, w = 874, h = 402;
  const gg = await t.boot({ slug: 'ronin', w, h, ...(root ? { root } : {}) });
  await gg.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; }); await gg.frames(2);
  await gg.ev(HOLD);
  await gg.until(() => { const A = window.__engine.game.scenes.play.geo.art(); return Object.values(A).every((a) => !a || a.ok !== false); }, 300);
  const table = {}, detail = [], R = rng(17), kinds = ['clean8', 'scatter', 'long', 'curve', 'bodyIn', 'toHead'];
  for (const kit of ['heavy', 'armor', 'slash']) for (const pose of ['guard', 'walk', 'tell', 'strike']) for (const kind of kinds) {
    const key = `${kit}|${pose}|${kind}`; table[key] = {};
    for (let k = 0; k < 16; k++) for (const side of [1, -1]) {
      if (kind !== 'clean8' && side === -1 && k % 2) continue; // the left side at half the angles
      const id = await oneMan(gg, kit, pose, side), I = await info(gg, id), H = I.hand; if (!H) { table[key].nohand = (table[key].nohand || 0) + 1; continue; }
      const a = k * Math.PI / 8, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]];
      let pts, fr = 4;
      if (kind === 'clean8' || kind === 'fast') { const o = (k % 2 ? 8 : -8); pts = [[H[0] + u[0] * 45 + n[0] * o, H[1] + u[1] * 45 + n[1] * o], [H[0] - u[0] * 27 + n[0] * o, H[1] - u[1] * 27 + n[1] * o]]; if (kind === 'fast') fr = 2; }
      else if (kind === 'scatter') { const b = R() * 6.283, r = 10 + 4 * R(), e = [Math.cos(b) * r, Math.sin(b) * r]; pts = [[H[0] + u[0] * 45 + e[0], H[1] + u[1] * 45 + e[1]], [H[0] - u[0] * 27 + e[0], H[1] - u[1] * 27 + e[1]]]; }
      else if (kind === 'long') pts = [[H[0] + u[0] * 45, H[1] + u[1] * 45], [H[0] - u[0] * 90, H[1] - u[1] * 90]];
      else if (kind === 'curve') { pts = [[H[0] + u[0] * 45 + n[0] * 20, H[1] + u[1] * 45 + n[1] * 20], [H[0] + u[0] * 10 + n[0] * 8, H[1] + u[1] * 10 + n[1] * 8], [H[0] - u[0] * 15 + n[0] * 3, H[1] - u[1] * 15 + n[1] * 3], [H[0] - u[0] * 40 + n[0] * 15, H[1] - u[1] * 40 + n[1] * 15]]; fr = 6; }
      else if (kind === 'bodyIn') { const C = I.chest, L = Math.hypot(H[0] - C[0], H[1] - C[1]) || 1; pts = [[C[0], C[1]], [H[0] + (H[0] - C[0]) / L * 10, H[1] + (H[1] - C[1]) / L * 10]]; }
      else { const Hd = I.head, L = Math.hypot(H[0] - Hd[0], H[1] - Hd[1]) || 1; pts = [[H[0] + (H[0] - Hd[0]) / L * 20, H[1] + (H[1] - Hd[1]) / L * 20], [Hd[0], Hd[1]]]; }
      if (kind === 'bodyIn' || kind === 'toHead') { if (k >= 6) continue; const j = (k - 2.5) * 3; pts = pts.map((p) => [p[0] + j, p[1] - j]); } // one per man per side: these don't turn with the angle
      const before = await counts(gg);
      await strokeStage(gg, pts, fr);
      const o = await outcome(gg, id, before);
      table[key][o] = (table[key][o] || 0) + 1; detail.push([key, k, side, o]);
    }
  }
  if (out) { writeFileSync(out, JSON.stringify(table, null, 1)); writeFileSync(out.replace(/\.json$/, '') + '-detail.json', JSON.stringify(detail)); }
  const sum = (key, o) => table[key][o] || 0, tot = (key) => Object.values(table[key]).reduce((a, b) => a + b, 0);
  for (const kit of ['heavy', 'armor']) for (const pose of ['guard', 'walk', 'tell']) { // prd-v0.32.1: the heavy in guard 80% and no kill; the armoured samurai 90% in guard, walk and wind-up
    const key = `${kit}|${pose}|clean8`, aim = kit === 'armor' ? 0.9 : pose === 'guard' ? 0.8 : 0;
    if (!aim) continue;
    t.ok(`${kit} ${pose}: clean strokes eight off the fist's centre disarm at least ${aim * 100}%${kit === 'heavy' ? ', none kills' : ''} (${JSON.stringify(table[key])})`, sum(key, 'disarm') >= aim * tot(key) && (kit !== 'heavy' || !Object.keys(table[key]).some((o) => o.startsWith('kill'))), JSON.stringify(table[key]));
  }
  t.ok(`table (${root ? 'base' : 'cand'}): ${Object.entries(table).map(([k, v]) => k + ' ' + JSON.stringify(v)).join('; ')}`, true);
  await gg.close();
}
