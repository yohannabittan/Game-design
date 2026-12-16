// Verifier, v64 (prd-v0.35 as amended): the feint. A bat at a feint's slowed swing is FOOLED (exposed 0.8 s); the true blow follows. How
// much of the true blow's window is left once the exposure ends, and can a stroke begun then still bat it? Stages 2 and 3. Set up directly:
// the save, the stage, his string (plan: the feint), inv (so the try goes on).
import { D, save, ALL, enterDuel, set, line, bat, untilD } from './_verify-v64-kit.mjs';
export default async function (t) {
  const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: save({ seen: ALL }) });
  await enterDuel(g);
  const res = [];
  for (const st of [2, 3]) {
    await g.ev(() => window.__engine.setScene('play', { duel: true })); await g.frames(1);
    await set(g, { stage: st, plan: ['feint', 'chop'] }); await set(g, { guard: 2 });
    await untilD(g, `(d) => d.ph === 'feint' && d.fs === 0 && d.sr > 0.25`, 900); let d = await D(g);
    { const [a, b] = bat(d); await line(g, a, b, 2); }
    d = await D(g);
    t.eq(`stage ${st}: being fooled gives him one guard mark back (2 then 3)`, d.guard, 3);
    t.ok(`stage ${st}: a bat at the feint's swing is FOOLED and exposes`, d.n.fooled === 1 && d.exp > 0, JSON.stringify({ fooled: d.n.fooled, exp: d.exp }));
    let f = 0, expEnd = null, swingStart = null, land = null;
    for (; f < 200; f++) { await g.frames(1); const q = await D(g); if (expEnd == null && !(q.exp > 0)) expEnd = f; if (swingStart == null && q.ph === 'swing') swingStart = f; if (q.ph === 'strike') { land = f; break; } if (expEnd != null && q.ph === 'swing') break; }
    d = await D(g);
    const left = (swingStart != null && expEnd != null) ? d.swR - d.sr : null;
    // a stroke begun now, as soon as the exposure is over
    let batted = false;
    if (d.ph === 'swing') { const [a, b] = bat(d); await line(g, a, b, 2); const q = await D(g); batted = q.n.parries === 1; }
    res.push({ st, expEnd, swingStart, leftWhenFree: left && +left.toFixed(3), swR: +d.swR.toFixed(3), batted });
    t.ok(`stage ${st}: once FOOLED, a stroke begun as the exposure ends still bats the true blow`, batted, JSON.stringify(res[res.length - 1]));
  }
  console.log('VERIFY feint ' + JSON.stringify(res));
}
