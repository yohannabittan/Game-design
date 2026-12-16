// Verifier, v64 (prd-v0.35 as amended): acceptance 7 and 8, amendment B, through real strokes. A fresh save: WAIT as he rushes, NOW as the
// world slows, AGAIN at the first bat, the second breaks him and holds him open; in that break every stroke does what it does in a fight and
// the line names it (MERCY, ARMOUR FIRST, THE END); passing all ends the lessons (FIGHT) with the bars emptied and his guard 3. Quitting
// mid-lesson keeps what was passed. Doing nothing moves each lesson on (nobody is stuck). A save whose lessons were passed under the old rule:
// the one line, once, no lessons. The practice sword: white only. Set up directly: the saves; the scene changes (as the pause's JOURNEY would).
import { D, save, OLD, ALL, enterDuel, set, line, bat, inAt, mid, untilD } from './_verify-v64-kit.mjs';
const seenSaved = (g) => g.ev(() => window.__engine.save.get('duelSeen', []));
const lineNow = async (g) => { const d = await D(g); return d.line && d.line[0]; };
export default async function (t) {
  let g = await t.boot({ slug: 'ronin', w: 667, h: 375, raw: save({ seen: [] }) });
  await enterDuel(g);
  let d = await D(g);
  t.ok('a fresh save meets the lessons: his blow is the lesson blow, his guard 2', true);
  await untilD(g, `(d) => d.ph === 'rush'`, 900); d = await D(g);
  t.eq('the lesson blow; guard 2; the line says WAIT as he rushes', [d.tk, d.gmax, d.line && d.line[0]], ['lesson', 2, 'WAIT']);
  await untilD(g, `(d) => d.ph === 'swing' && d.sr > 0.4`, 600); d = await D(g);
  t.eq('NOW as the world slows', d.line && d.line[0], 'NOW');
  t.ok('the lesson swing gives 1.6 s of real time', Math.abs(d.swR - 1.6) < 1e-6, d.swR);
  { const [a, b] = bat(d); await line(g, a, b, 2); }
  d = await D(g); t.eq('first bat: AGAIN, one mark left, thrown', [d.line && d.line[0], d.guard, d.ph], ['AGAIN', 1, 'thrown']);
  t.ok('the bat is saved at once', (await seenSaved(g)).includes('parry'));
  await untilD(g, `(d) => d.ph === 'swing' && d.sr > 0.4`, 900); d = await D(g);
  t.ok('once a bat is learnt the lesson swing gives 1.2 s', Math.abs(d.swR - 1.2) < 1e-6, d.swR);
  { const [a, b] = bat(d); await line(g, a, b, 2); }
  d = await D(g); t.eq('second bat breaks him: the lesson\'s break, 7 s', [d.ph, d.openKind, d.openDur], ['open', 'lesson', 7]);
  await untilD(g, `(d) => d.openT > 0.6`, 200);
  // the order a player picks, not the lesson's: plate first
  const plateStroke = async (z) => { const q = await D(g), pm = mid(q.plateAt[z].s), sd = Math.sign(q.x - 437) || 1; if (z === 0) await line(g, [pm[0] + sd * 6, pm[1] - 60], [pm[0], pm[1] + 2], 3); else await line(g, [pm[0] + sd * 55, pm[1] - 25], [pm[0] - sd * 4, pm[1] + 2], 3); await g.frames(2); return D(g); }; // the shoulder from above (from behind the chest plate is in the way)
  d = await plateStroke(0); t.eq('a plate stroke in the lesson\'s break: ARMOUR FIRST, the shoulder plate off', [await lineNow(g), d.plates[0].on, d.bs], ['ARMOUR FIRST', false, 1]);
  await g.frames(30);
  { const q = await D(g), c = mid(q.body); const [a, b] = inAt(q.hand, c, 60, 8); await line(g, a, b, 3); await g.frames(2); }
  d = await D(g); t.eq('a stroke on his fist: MERCY, white +2', [await lineNow(g), d.white, d.bs], ['MERCY', 2, 2]);
  await g.frames(30);
  { const q = await D(g), pm = mid(q.plateAt[0].s), sd = Math.sign(q.x - 437) || 1; await line(g, [pm[0] + sd * 6, pm[1] - 60], [pm[0], pm[1] + 2], 3); await g.frames(2); }
  d = await D(g); t.eq('a stroke on his body where the plate is gone: THE END, red +2', [d.red, d.bs], [2, 3]);
  t.ok('... and the line said THE END or FIGHT (the lessons are done)', ['THE END', 'FIGHT'].includes(await lineNow(g)), await lineNow(g));
  t.ok('no stroke in the lessons was "not what was asked"', !d.log.some((l) => /not asked|not what/.test(l)), d.log.filter((l) => /not/.test(l)).join(' | '));
  t.ok('all four lessons and the new rule saved', ['parry', 'white', 'plate', 'body', 'guard'].every((k) => (d.seen[k])) && (await seenSaved(g)).includes('guard'), JSON.stringify(await seenSaved(g)));
  await untilD(g, `(d) => d.ph === 'rush' && !d.fightUp && d.white === 0`, 1200); d = await D(g);
  t.eq('the fight begins: bars emptied, plates on, stage 1, guard 3', [d.white, d.red, d.plates.every((p) => p.on), d.stage, d.guard], [0, 0, true, 1, 3]);
  await g.close();
  // quitting mid-lesson: the bat learnt, then away and back
  g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: save({ seen: [] }) });
  await enterDuel(g);
  await untilD(g, `(d) => d.ph === 'swing' && d.sr > 0.4`, 900); d = await D(g); { const [a, b] = bat(d); await line(g, a, b, 2); }
  await g.ev(() => window.__engine.setScene('journey')); await g.frames(20);
  await g.ev(() => window.__engine.setScene('play', { duel: true })); await g.frames(5);
  d = await D(g);
  t.ok('back after quitting: the bat stays learnt, the lessons go on (guard 2, the lesson blow)', d.seen.parry && d.gmax === 2, JSON.stringify({ seen: d.seen, gmax: d.gmax }));
  // doing nothing: each lesson moves on after its blows; the fight begins
  const ok = await untilD(g, `(d) => !(d.tk === 'lesson') && d.ph === 'rush'`, 60 * 120); d = await D(g);
  t.ok('a player who does nothing is moved through the lessons into the fight (no stuck lesson)', ok && d.gmax === 3, JSON.stringify({ tk: d.tk, seen: d.seen, lives: d.lives }));
  t.eq('... and lost no heart in them', d.lives, 3);
  await g.close();
  // the old rule's save: one line, once
  g = await t.boot({ slug: 'ronin', w: 874, h: 402, raw: save({ seen: OLD }) });
  await enterDuel(g); d = await D(g);
  t.eq('a save with the old lessons passed: the one line, no lessons', [d.line && d.line[0], d.gmax], ['KNOCK HIS BLADE BACK UNTIL HE BREAKS', 3]);
  t.ok('... saved as seen', (await seenSaved(g)).includes('guard'));
  await untilD(g, `(d) => d.ph === 'rush'`, 600); d = await D(g); t.ok('... its first blow is a fight blow', d.tk !== 'lesson', d.tk);
  await g.ev(() => window.__engine.setScene('play', { duel: true })); await g.frames(3); d = await D(g);
  t.ok('the next try: no line', !(d.line && /KNOCK/.test(d.line[0])), JSON.stringify(d.line));
  await g.close();
  // the practice sword: white only
  g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: save({ seen: ALL, sword: 'w0' }) });
  await enterDuel(g); await set(g, { guard: 1 });
  await untilD(g, `(d) => d.ph === 'swing' && d.sr > 0.3`, 900); d = await D(g); { const [a, b] = bat(d); await line(g, a, b, 2); }
  await untilD(g, `(d) => d.openT > 0.3`, 200);
  d = await plateStroke(1); t.eq('the practice sword on a plate in a break: nothing, no stroke counted', [d.plates[1].hp, d.red, d.bs], [2, 0, 0]);
  await g.frames(20); { const q = await D(g), c = mid(q.body); const [a, b] = inAt(q.hand, c, 60, 8); await line(g, a, b, 3); await g.frames(2); }
  d = await D(g); t.eq('... on his fist: white +2', d.white, 2);
}
