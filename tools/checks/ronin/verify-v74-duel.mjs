// Verifier, v0.45: after the student's duel, his confession (or the man who stepped over him) under impatient and interrupted hands: every panel
// seen, no button reached under one, and the card's two buttons working after. A real parry and real strokes end the duel; his bar is set near full.
import { P, VET, NOTCH, open, rd, begun, waits, at, ready, turnAll, btns, sceneName, stored, turn, hide, mash, seen, trail, win } from './_verify-v74-kit.mjs';
import { ALL, parry, strikeHand, strikeAt, line } from './duel.mjs';
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2], over = () => { const S = window.__engine.game.scenes.play.state; return !S.duel || !S.duel.over || !S.rd || S.rd.done; };
const VOW = ['"WE WANTED THE BOY DEAD. YOU STOOD BETWEEN US AND HIM."', '"YOU TOOK OUR SWORDS IN FRONT OF THE ENEMY, AND LEFT US ALIVE TO CARRY IT."', '"THE SHOGUN MADE US PAY FOR YOUR MERCY. THEN HE GAVE US YOUR NAME TO HATE."', '"HE SENT US. I WAS BLIND WITH IT. I SEE NOW. THE OTHERS DO NOT."', 'IT WAS NEVER THE BOY.', "I SPARED A STRANGER'S SON, AND LEFT MY OWN SONS TO PAY FOR IT.", 'I CALLED IT HONOUR. IT WAS PRIDE.'];
const FELL = 'THIS ONE WAS GOOD. HIS FEET WERE RIGHT. SOMEONE HAD TAUGHT HIM PROPERLY.\nHE FOUGHT AS A MAN FIGHTS WHO HAS HATED FOR YEARS. IT MADE HIM SLOW.\nHE WAS TRYING TO SPEAK WHEN I STEPPED OVER HIM.';
async function duel(g, how) {
  await P(g, () => { E.save.set('duelSeen', arg); if (E.sceneName !== 'play' || !S.duel || S.duel.over) E.setScene('play', { duel: true, story: true }); return 1; }, ALL); await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(2);
  await P(g, () => { if (arg === 'spared') S.duel.white = 34; else { S.duel.red = 34; S.duel.plates.forEach((q) => { q.on = false; }); } geo.duelSet({ guard: 1 }); return 1; }, how); await parry(g); await g.frames(3);
  const D = () => P(g, () => geo.duel()), body = (d) => [(d.body[0] + d.body[2]) / 2, (d.body[1] + d.body[3]) / 2];
  if (how === 'spared') await strikeHand(g); else { let d = await D(); await strikeAt(g, body(d)); await g.frames(6); d = await D(); const b = body(d); await line(g, [b[0] + d.s * 60, b[1] - 70], [b[0] - d.s * 30, b[1] + 50], 3); }
  return (await D()).over;
}
export default async function (t) {
  // spared, mashed on both buttons' places; then ROAD; then cut down on the same save: its own panel, then AGAIN
  { const g = await open(t, { w: 874, h: 402, safe: NOTCH, data: { ...VET, last: 4 } }); t.eq('spared by real strokes', await duel(g, 'spared'), 'spared'); const B = await btns(g);
    const n = await mash(g, over, { gap: 5, pts: [mid(B.again), [437, 200], mid(B.journey)], max: 6000 }), s = await seen(g); t.ok('mashed: the confession ends', n > 0, n); t.eq('mashed: all seven, in order', await trail(g), Array.from({ length: 7 }, (_, i) => `student/mercy/${i}`)); t.ok('mashed: none passed before its words were in', Object.values(s).every((u) => u >= 1.5), JSON.stringify(s));
    t.eq('mashed: the words', (await rd(g)).caps, VOW); t.eq('mashed: still his card', await P(g, () => [E.sceneName, S.duel.over]), ['play', 'spared']); t.ok('mashed: the buttons wake', await ready(g)); await g.frames(3); await g.tapRect((await btns(g)).journey); await g.frames(5); t.eq('ROAD goes to the road', await sceneName(g), 'journey');
    t.eq('cut down after', await duel(g, 'fell'), 'fell'); t.ok('his fall comes', await begun(g)); await waits(g); const R = await rd(g); t.eq('one panel', R.Q.map((f, i) => [f, R.caps[i]]), [['duel-fallen', FELL]]); await g.tap(437, 200); await g.frames(3); t.ok('and the buttons wake', await ready(g)); await g.frames(3); await g.tapRect((await btns(g)).again); await g.frames(5); t.eq('AGAIN begins the duel', await P(g, () => [E.sceneName, !!S.duel, !!S.duel.over]), ['play', true, false]);
    t.eq('both kept', (await stored(g)).data.readings.student, { mercy: 'seen', blood: 'seen' });
    await win(g, 5, 32); await begun(g); t.eq('the gate on mercy, the confession heard: its own three', (await rd(g)).Q, ['gate-mercy-1', 'gate-mercy-2', 'gate-mercy-3']); await turnAll(g, 3); t.ok('and its buttons', await ready(g)); await g.close(); }
  // the gate on mercy first, the confession after, the gate on mercy again
  { const g = await open(t, { data: { ...VET, last: 4 } }); await win(g, 5, 32); await begun(g); t.eq('the gate on mercy, no confession: the earth panel', (await rd(g)).Q, ['gate-earth-1']); await turnAll(g, 1); await ready(g); await win(g, 5, 32); await g.frames(5); t.eq('again: none', await rd(g), null);
    await duel(g, 'spared'); await begun(g); await turnAll(g, 7); await ready(g); await win(g, 5, 32); await begun(g); t.eq('the confession heard, on mercy again: its three', (await rd(g)).Q, ['gate-mercy-1', 'gate-mercy-2', 'gate-mercy-3']); await g.close(); }
  // upright, hidden and a second finger during the confession
  { const g = await open(t, { data: { ...VET, last: 4 } }); await duel(g, 'spared'); await turn(g, 390, 844); await g.frames(120); await turn(g, 844, 390); t.ok('upright on his card, back: the confession comes', await begun(g));
    await turnAll(g, 2); await waits(g); await hide(g, true); await g.frames(3); await hide(g, false); await g.frames(3); t.eq('hidden on the third: no pause, still there', [await P(g, () => !!S.pause), await at(g)], [false, 2]); await turn(g, 390, 844); await g.tap(195, 400); await g.frames(200); await turn(g, 844, 390); t.eq('upright on the third: still there', await at(g), 2);
    await g.down(300, 200, 1); await g.down(500, 200, 2); await g.frames(2); await g.up(500, 200, 2); await g.up(300, 200, 1); await g.frames(3); await waits(g); t.eq('two fingers: one panel', await at(g), 3); await turnAll(g, 4); t.ok('the buttons wake', await ready(g)); t.eq('all seven seen', (await trail(g)).length, 7); await g.frames(3); await g.tapRect((await btns(g)).again); await g.frames(5); t.eq('AGAIN begins the duel', await P(g, () => !!S.duel.over), false); await g.close(); }
}
