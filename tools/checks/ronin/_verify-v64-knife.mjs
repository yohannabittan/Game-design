// Verifier, v64 (prd-v0.35 as amended): the knives. (1) From the glint at his fist to the knife reaching the ronin, and how long of that the
// world is slowed (amendment A: "knives in the air are slowed the same way when they near him"), at stages 2 and 3, one knife and two.
// (2) Can the ronin be hurt in a break? Two knives with his guard at one mark: the first cut (a real stroke) breaks him; the second is still
// in the air. Set up directly: the save, the stage, his string (plan), his guard, inv in part (1).
import { D, save, ALL, enterDuel, set, line, untilD } from './_verify-v64-kit.mjs';
export default async function (t) {
  const g = await t.boot({ slug: 'ronin', w: 874, h: 402, raw: save({ seen: ALL }) });
  await enterDuel(g);
  const res = [];
  for (const st of [2, 3]) for (const tk of ['knife', 'knife2']) {
    await g.ev(() => window.__engine.setScene('play', { duel: true })); await g.frames(1);
    await set(g, { stage: st, inv: 99, plan: [tk] });
    await untilD(g, `(d) => d.ph === 'tellK'`, 900);
    let f = 0, first = null, launched = null, slowF = 0, reached = [], n0 = 0;
    for (; f < 400; f++) { const d = await D(g); if (first == null) first = f; if (d.kn.length && launched == null) launched = f; if (d.kn.some((k) => Math.abs(k[0] - 437) < 110)) slowF++;
      if (d.kn.length < n0) reached.push(f); n0 = d.kn.length; if (launched != null && !d.kn.length && d.ph !== 'tellK') break; await g.frames(1); }
    res.push({ st, tk, glintToLaunch: (launched - first) / 60, glintToReach: reached.map((r) => +((r - first) / 60).toFixed(3)), slowedSecs: +(slowF / 60).toFixed(3) });
  }
  console.log('VERIFY knives ' + JSON.stringify(res));
  t.ok('from the glint to a knife reaching him: at least 0.55 s for every knife', res.every((r) => r.glintToReach.every((x) => x >= 0.55)), JSON.stringify(res));
  // (2) the break and a knife still in the air
  await g.ev(() => window.__engine.setScene('play', { duel: true })); await g.frames(1);
  await set(g, { stage: 3, plan: ['knife2'], guard: 1 }); await set(g, { guard: 1 });
  await untilD(g, `(d) => d.kn.length === 2 && d.kn.some((k) => Math.abs(k[0] - 437) < 80)`, 900); // both knives in the air, the first near
  let d = await D(g); const k = d.kn.find((q) => Math.abs(q[0] - 437) < 80), ah = [k[0] + k[2] * 0.03, k[1] + k[3] * 0.03];
  await line(g, [ah[0], ah[1] - 45], [ah[0], ah[1] + 45], 2); d = await D(g);
  const inAir = d.kn.length;
  t.ok('the first knife cut with his guard at one breaks him', d.open > 0 && d.ph === 'open', JSON.stringify({ ph: d.ph, open: d.open, g: d.guard }));
  const lives0 = d.lives; let hitInBreak = false; const trace = [];
  for (let i = 0; i < 240; i++) { await g.frames(1); const q = await D(g); if (i % 6 === 0) trace.push([q.ph, q.kn.map((k) => Math.round(k[0])), q.lives, +q.inv.toFixed(2)]); if (q.lives < lives0 && q.open > 0) { hitInBreak = true; break; } if (!(q.open > 0)) break; }
  t.ok('a knife still in the air does not take a heart in the break he is in (reported v64: the second of two knives lands in the break)', !hitInBreak, `knives in the air at the break: ${inAir}`); console.log('VERIFY break-knife ' + JSON.stringify({ inAir, lives0, trace }));
}
