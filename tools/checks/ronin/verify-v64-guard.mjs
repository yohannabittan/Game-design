// Verifier, v64 (prd-v0.35 as amended): acceptance 1, 3 and amendments A and C through real strokes. A bat throws him back at least
// duel.throw and opens nothing while a mark is left; the bat that takes the last mark opens him; three strokes in the break count and a
// fourth does nothing; a PERFECT takes two; a blow taken gives one back; a stroke lifted before the slowing does nothing; a stroke begun before
// the slowing and still down when it begins bats; one long stroke over fist, plate and body in a break does one thing; a buzz at each bat
// (25 ms), at the break (45) and at a blow taken (60); after the break he comes from the other side with the ronin facing him.
// Set up directly: the save (every lesson passed, the new rule's line seen), and his string (plan) so each blow is the overhead.
import { D, save, ALL, enterDuel, spyBuzz, set, line, bat, inAt, mid, untilD } from './_verify-v64-kit.mjs';
const swingAt = (g, sr) => untilD(g, `(d) => d.ph === 'swing' && d.sr >= ${sr}`, 900);
export default async function (t) {
  const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: save({ seen: ALL }) });
  await enterDuel(g); await spyBuzz(g);
  await set(g, { plan: ['chop', 'chop', 'chop', 'chop', 'chop', 'chop'] });
  let d = await D(g);
  t.eq('the fight begins with his guard at 3 marks (stage 1)', [d.guard, d.gmax, d.stage], [3, 3, 1]);
  // a stroke on his weapon lifted while he rushes: nothing
  await untilD(g, `(d) => d.ph === 'rush'`, 900); d = await D(g);
  if (d.pole) { const [a, b] = bat(d); await line(g, a, b, 2); }
  d = await D(g); t.ok('a stroke across his weapon as he rushes (before the slowing) takes no mark and exposes nothing', d.guard === 3 && !(d.exp > 0), JSON.stringify({ g: d.guard, exp: d.exp, ph: d.ph }));
  // first bat, mid-window
  await swingAt(g, 0.3); d = await D(g);
  t.ok('in his swing time is slowed to 0.25', Math.abs(d.ts - 0.25) < 1e-6, d.ts);
  const x0 = Math.abs(d.x - 437); const [a1, b1] = bat(d); await line(g, a1, b1, 2); // x0: where his body stood as the bat began (his lunge counted)
  d = await D(g);
  const P = () => g.ev(() => { const S = window.__engine.game.scenes.play.state; return { shake: S.shake, hs: S.hs, flash: S.flash }; });
  const fx = await P();
  t.eq('a bat: one mark out, no opening, he is thrown', [d.guard, d.open > 0, d.ph], [2, false, 'thrown']);
  await g.until(() => window.__engine.game.scenes.play.state.hs <= 0, 60); await g.frames(1); const dts = await D(g);
  t.ok('a bat: time back to full speed once the hit-stop is over', dts.ts === 1, dts.ts);
  t.ok('a bat shakes the screen a little (PRD 9: "a spark and a small shake at each parry") ', fx.shake > 2, JSON.stringify(fx));
  let maxX = 0; for (let i = 0; i < 40; i++) { await g.frames(1); const q = await D(g); if (q.ph !== 'thrown' && i > 2) break; maxX = Math.max(maxX, Math.abs(q.x - 437)); }
  t.ok('thrown back duel.throw (130) from where he was batted (within the 2 frames the bat takes to draw)', maxX - x0 >= 130 - 3, `from ${x0.toFixed(1)} to ${maxX.toFixed(1)}`);
  // a stroke begun before the slowing, held, carried across his blade once it slows
  await untilD(g, `(d) => d.ph === 'rush'`, 900);
  d = await D(g); const sAt = d.s;
  const hold = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), [437 + sAt * 150, 120]);
  await g.down(hold.x, hold.y); await g.frames(1); await g.move(hold.x + 2, hold.y + 2); // under the tap's distance: still a touch, not yet a stroke
  await untilD(g, `(d) => d.ph === 'swing' && d.sr >= 0.15`, 300); d = await D(g);
  const [a2, b2] = bat(d);
  const A2 = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), a2), B2 = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), b2);
  for (let i = 1; i <= 4; i++) { await g.move(hold.x + (A2.x - hold.x) * i / 4, hold.y + (A2.y - hold.y) * i / 4); await g.frames(1); }
  for (let i = 1; i <= 3; i++) { await g.move(A2.x + (B2.x - A2.x) * i / 3, A2.y + (B2.y - A2.y) * i / 3); await g.frames(1); }
  await g.up(B2.x, B2.y); await g.frames(1);
  d = await D(g); t.eq('a stroke begun as he rushed and carried across his blade once time slows bats it', [d.guard, d.ph], [1, 'thrown']);
  const bz0 = await g.ev(() => window.__buzz.slice());
  t.eq('a buzz of 25 ms at each bat', bz0.filter((m) => m === 25).length, 2);
  // a blow taken gives no mark back (v0.35.1)
  await untilD(g, `(d) => d.ph === 'strike'`, 900); await g.frames(2); d = await D(g);
  t.eq('a blow that lands takes a heart and gives him no mark back', [d.lives, d.guard], [2, 1]);
  t.ok('a buzz of 60 ms at a blow taken', (await g.ev(() => window.__buzz)).includes(60));
  // a PERFECT: two marks, and so the break
  await set(g, { inv: 0 }); await swingAt(g, 0); d = await D(g);
  await untilD(g, `(d) => d.ph === 'swing' && d.swR - d.sr <= 0.12`, 300); d = await D(g);
  const [a3, b3] = bat(d); await line(g, a3, b3, 2); d = await D(g);
  t.eq('a PERFECT (in the last 0.19 s) takes two marks: from 2 it breaks him', [d.guard, d.open > 0, d.ph, d.openKind], [0, true, 'open', 'break']);
  t.ok('a break made by a PERFECT lasts 1.5 x 2.2 s', Math.abs(d.openDur - 3.3) < 1e-6, d.openDur);
  t.ok('a buzz of 45 ms at the break', (await g.ev(() => window.__buzz)).includes(45));
  const side0 = d.s;
  // the break: three strokes count, a fourth does nothing
  await untilD(g, `(d) => d.openT > 0.3`, 120);
  const strike = async (what) => { const q = await D(g), c = q.body ? mid(q.body) : [q.x, 250]; let a, b; if (what === 'hand') [a, b] = inAt(q.hand, c, 60, 8); else { const pm = mid(q.plateAt[1].s), sd = Math.sign(q.x - 437) || 1; [a, b] = [[pm[0] + sd * 55, pm[1] - 25], [pm[0] - sd * 4, pm[1] + 2]]; } await line(g, a, b, 3); await g.frames(8); return D(g); };
  d = await strike('hand'); t.eq('break stroke 1 on his fist: white +2', [d.white, d.bs], [2, 1]);
  d = await strike('plate'); t.eq('break stroke 2 on his chest plate: it cracks (2 to 1)', [d.plates[1].hp, d.bs], [1, 2]);
  d = await strike('hand'); t.eq('break stroke 3 on his fist: white +2 more', [d.white, d.bs], [4, 3]);
  d = await strike('hand'); t.eq('a fourth stroke does nothing', [d.white, d.bs, d.plates[1].hp], [4, 3, 1]);
  // he crosses: from the other side, the ronin facing him before the next slowing
  await untilD(g, `(d) => d.ph === 'rush' || d.ph === 'swing'`, 600); d = await D(g);
  t.ok('after the break he comes from the other side', d.s === -side0, `${side0} -> ${d.s}`);
  t.ok('the ronin faces him before his next blow begins', d.face === d.s, `face ${d.face}, his side ${d.s}`);
  t.eq('his guard is whole again', d.guard, 3);
  // one long stroke over fist, plate and body in a break: one thing
  await set(g, { guard: 1 }); await swingAt(g, 0.3); d = await D(g); { const [a, b] = bat(d); await line(g, a, b, 2); }
  await untilD(g, `(d) => d.openT > 0.3`, 120); d = await D(g);
  const c = mid(d.body), pts = [d.hand, mid(d.plateAt[1].s), mid(d.plateAt[2].s)];
  const w0 = d.white, hp0 = d.plates.map((p) => p.hp);
  const far = [pts[0][0] + (pts[0][0] - c[0]) * 1.2, pts[0][1] + (pts[0][1] - c[1]) * 1.2];
  { const S = []; for (const p of [far, ...pts]) S.push(await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p)); await g.stroke(S[0].x, S[0].y, S.map((p, i) => [i * 2, p.x - S[0].x, p.y - S[0].y])); }
  await g.frames(4); d = await D(g);
  const did = (d.white !== w0 ? 1 : 0) + d.plates.filter((p, i) => p.hp !== hp0[i]).length;
  t.eq('one long stroke over his fist, a plate and his body in a break does one thing and counts once', [did, d.bs], [1, 1]);
}
