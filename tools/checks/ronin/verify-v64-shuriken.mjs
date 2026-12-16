// Verifier, v64 (prd-v0.35 as amended): PRD 7, the shuriken. Full, a real tap as he rushes slows time and breaks his guard at once; the
// break's strokes count; the break's last counted stroke ends the slowing early; the break buzzes (amendment C: "at the break (longer)").
// Strokes just after the break (as he leaps over) do nothing and expose nothing. Set up directly: the save, the shuriken full (focus 1).
import { D, save, ALL, enterDuel, set, line, inAt, mid, untilD, spyBuzz } from './_verify-v64-kit.mjs';
export default async function (t) {
  const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: save({ seen: ALL }) });
  await enterDuel(g); await spyBuzz(g);
  await set(g, { focus: 1 });
  await untilD(g, `(d) => d.ph === 'rush'`, 900);
  { const b = await g.ev(() => window.__engine.game.scenes.play.geo.shu()); await g.tap(b.x + b.w / 2, b.y + b.h / 2); } await g.frames(1); // v0.38: on the shuriken (8c; before, a tap in the field)
  let d = await D(g);
  t.ok('a tap with the shuriken full breaks him at once and slows time', d.ph === 'open' && d.guard === 0 && d.slow && d.focus === 0, JSON.stringify({ ph: d.ph, g: d.guard, slow: d.slow, focus: d.focus }));
  t.ok('the break buzzes as a parry\'s break does (45 ms) (reported v64: the shuriken break buzzes 30, a knife-cut break 14)', (await g.ev(() => window.__buzz)).includes(45), JSON.stringify(await g.ev(() => window.__buzz)));
  await untilD(g, `(d) => d.openT > 0.2`, 120);
  for (let k = 0; k < 3; k++) { const q = await D(g), c = mid(q.body); const [a, b] = inAt(q.hand, c, 60, 8); await line(g, a, b, 3); await g.frames(10); }
  d = await D(g); t.eq('three strokes count in it', [d.bs, d.white], [3, 6]);
  await untilD(g, `(d) => d.ph === 'leap'`, 240); d = await D(g);
  const s = Math.sign(d.x - 437) || 1, c = d.body ? mid(d.body) : [d.x, 250];
  await line(g, [c[0] - 40, c[1] - 30], [c[0] + 40, c[1] + 30], 3); d = await D(g);
  t.ok('a stroke through him as he leaps over does nothing and exposes nothing', !(d.exp > 0) && d.white === 6, JSON.stringify({ exp: d.exp, ph: d.ph, s }));
  await untilD(g, `(d) => !d.slow`, 400); d = await D(g); t.ok('the slowing is over by the time he lands', !d.slow);
}
