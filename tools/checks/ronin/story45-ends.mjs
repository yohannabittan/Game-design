// v0.45 (prd-v0.45.md, acceptance 4, 6, 7): the first dawn's own lines, the student spared and cut down, the three endings and their count. Real
// taps turn the panels, a real parry and real strokes end the duel. Set up directly: the save, the night, its number, its incense run down, and in
// the duel his bar near full with one mark left on his guard.
import { P, OPEN, SIZES, sized, winOn, endOn, rd, toRun, waits, ready, turnAll, duelWin, scene, sceneWaits, mems } from './_story45-kit.mjs';
import { CONFESSION, FALLEN, ENDS, FIRST, UNWRAP, PAST } from './_story45-words.mjs';
import * as blows from './duel.mjs';
import { turn, hide } from './_friends-kit.mjs';
const rows = (R) => R && R.Q.map((f, i) => [f, R.caps[i]]);
const again = async (g) => { await g.tapRect(await P(g, () => P.againRect(E))); await g.frames(3); };
const inside = (g, b) => P(g, () => { const v = P.view, s = E.safe; return arg.filter((q) => v.ox + q[0] * v.s < s.left || v.ox + q[2] * v.s > E.w - s.right || v.oy + q[1] * v.s < s.top || v.oy + q[3] * v.s > E.h - s.bottom); }, b);

export default async function (t) {
  // 4: night 1's first won dawn, on a small phone and a notched one
  for (const [tag, w, h, safe] of [SIZES[0], SIZES[2]]) { const T = `${tag} first dawn`;
    const g = await sized(t, w, h, safe, { ...OPEN, dawnSeen: false, readings: {} }); await winOn(g, 1, 0); await g.frames(5); const s0 = await scene(g);
    t.eq(`${T}: his three lines, then the thirteen with their captions`, s0.cues.panels, [...FIRST.map((q) => [null, q]), ...PAST.map((p) => [p[0], p[1]])]);
    t.eq(`${T}: the three lines at the sword`, s0.cues.says, UNWRAP); t.eq(`${T}: no other panels`, await rd(g), null);
    const seen = []; let taps = 0;
    for (let k = 0; k < 40 && !(await P(g, () => S.dawn.sc.done)); k++) { if (!await sceneWaits(g)) break; await g.frames(4);
      const q = await P(g, () => { const C = S.dawn.sc, p = C.w.p; return { cap: p.cap, box: p.box && p.box.lines, wrapped: C.t < C.Q.unwrap[0], drawn: C.kat, pose: S.rn.g.p }; }); seen.push([q.cap, q.wrapped, q.drawn]);
      t.eq(`${T}: "${q.cap.slice(0, 24)}" is whole, inside the safe area`, [q.box.length > 0, await inside(g, q.box)], [true, []]); await g.tap(w / 2, h / 2); taps++; await g.frames(3); }
    t.eq(`${T}: each waits for its tap, in order`, seen.map((q) => q[0]), [...FIRST, ...PAST.map((p) => p[1]).filter(Boolean), ...UNWRAP]);
    t.eq(`${T}: the first at the sword while it is still wrapped, the others after, all before the draw`, seen.slice(-3).map((q) => q.slice(1)), [[true, false], [false, false], [false, false]]);
    t.ok(`${T}: then the draw, and the scene ends of itself`, await g.until(() => window.__engine.game.scenes.play.state.dawn.sc.done, 900)); t.ok(`${T}: the dawn goes on to its buttons`, await ready(g));
    t.eq(`${T}: TWENTY YEARS AGO is his`, await P(g, () => [E.save.get('dawnSeen'), JSON.stringify(E.save.get('readings'))]), [true, '{}']);
    await again(g); await endOn(g, 0); await g.frames(5); t.eq(`${T}: won again, the short form`, (await scene(g)).short, true); t.eq(`${T}: no console errors`, g.errors(), []); await g.close(); }

  // 6: the student
  for (const [how, road, want] of [['spared', 'mercy', CONFESSION], ['fell', 'blood', FALLEN]]) { const g = await sized(t, 874, 402, SIZES[0][3], { ...OPEN, last: 4 });
    t.eq(`${how}: the real strokes end it`, await duelWin(g, how, blows.ALL, blows), how); t.eq(`${how}: his card is up before the panels, its buttons not yet`, [await g.until(() => window.__engine.game.scenes.play.geo.duel().overT > 1.65, 300), await P(g, () => geo.duel().ready)], [true, false]);
    t.ok(`${how}: they come`, await toRun(g)); t.eq(`${how}: his words`, rows(await rd(g)), want);
    for (let i = 0; i < want.length; i++) { await waits(g); await g.frames(30); const r = await rd(g); t.eq(`${how}: panel ${i + 1} is whole, inside the safe area`, [r.wait.i, await inside(g, r.boxes[i].lines)], [i, []]); t.eq(`${how}: no button under it`, await P(g, () => geo.duel().ready), false); const B = await P(g, () => geo.dawnRects(E).again); await g.tapRect(B); await g.frames(3); }
    t.ok(`${how}: then AGAIN and ROAD`, await ready(g)); await g.frames(4); t.eq(`${how}: the duel is still over (the taps on AGAIN's place began none)`, await P(g, () => !!S.duel.over), true);
    t.eq(`${how}: A MEMORY RETURNS, THE FIRST STUDENT`, await P(g, () => S.memNote && S.memNote.m.name), 'THE FIRST STUDENT'); t.eq('kept', await P(g, () => JSON.stringify(E.save.get('readings').student)), JSON.stringify({ [road]: 'seen' }));
    await again(g); t.eq(`${how}: AGAIN begins the duel, with no line over it`, await P(g, () => [!!S.duel && !S.duel.over, S.line || null]), [true, null]);
    t.eq(`${how} a second time`, await duelWin(g, how, blows.ALL, blows), how); t.eq('no panels', await rd(g), null); t.ok('its buttons as before', await ready(g));
    await g.tapRect(await P(g, () => P.menuRect(E))); await g.frames(10); const M = await mems(g); t.eq(`${how}: his scroll is on the road`, M.list.filter((m) => m.key === 'student').map((m) => [m.got, m.stop]), [[true, 3]]); t.eq('its one reading', M.tells.student, [road]);
    t.eq('no console errors', g.errors(), []); await g.close(); }
  { const g = await sized(t, 844, 390, null, { ...OPEN, last: 4 }); await g.tap(422, 195); await g.frames(30); t.eq('neither yet: the road has no such scroll', (await mems(g)).list.filter((m) => m.out).map((m) => m.key), ['twenty', 'forest', 'pass', 'down', 'gate', 'hall', 'theatre']); await g.close(); }

  // the gate on mercy keeps to the earth panels until the confession is heard, then has its own three
  { const g = await sized(t, 844, 390, null, { ...OPEN, last: 4 }); await winOn(g, 5, 32); await toRun(g); t.eq('the gate on mercy, no confession: the earth panels', (await rd(g)).Q, ['gate-earth-2', 'gate-earth-3', 'gate-earth-1']); await turnAll(g, 3); await ready(g);
    t.eq('his confession heard after', await duelWin(g, 'spared', blows.ALL, blows), 'spared');
    // held upright on his card, hidden and a second finger on a panel: every panel still turns, one at a time
    await turn(g, 390, 844); await g.frames(120); await turn(g, 844, 390); t.ok('upright on his card, back: the confession comes', await toRun(g));
    const i = () => P(g, () => { const R = geo.story().rd; return R.wait ? R.wait.i : -1; }); await turnAll(g, 2); await waits(g); await hide(g, true); await g.frames(3); await hide(g, false); await g.frames(3); t.eq('hidden on the third: no pause, still there', [await P(g, () => !!S.pause), await i()], [false, 2]);
    await turn(g, 390, 844); await g.tap(195, 400); await g.frames(200); await turn(g, 844, 390); t.eq('upright on the third: still there', await i(), 2);
    await g.down(300, 200, 1); await g.down(500, 200, 2); await g.frames(2); await g.up(500, 200, 2); await g.up(300, 200, 1); await g.frames(3); await waits(g); t.eq('two fingers: one panel', await i(), 3); await turnAll(g, 4); t.ok('the buttons wake', await ready(g));
    await winOn(g, 5, 32); await toRun(g); t.eq('the confession heard, on mercy again: its three', (await rd(g)).Q, ['gate-mercy-1', 'gate-mercy-2', 'gate-mercy-3']); t.eq('no console errors', g.errors(), []); await g.close(); }

  // 7: the endings, one after another on one save, each at its own size
  { const COUNT = ['2 ENDINGS LEFT TO DISCOVER.', '1 ENDING LEFT TO DISCOVER.', 'ALL THREE ENDINGS FOUND.'], NAME = { mercy: 'THE BRUSH', blood: 'THE MIRROR', earth: 'THE QUESTION' }; let k = 0, data = { ...OPEN, last: 6 };
    for (const [road, bal] of [['mercy', 32], ['blood', -32], ['earth', 0]]) { const [tag, w, h, safe] = SIZES[k], T = `${tag} ${NAME[road]}`, g = await sized(t, w, h, safe, data); await winOn(g, 6, bal); await toRun(g); const R = await rd(g), n = ENDS[road].length;
      t.eq(`${T}: its pictures and words`, rows(R), ENDS[road]); t.eq(`${T}: the count, under the last alone`, R.counts, [...Array(n - 1).fill(null), COUNT[k]]);
      for (let i = 0; i < n; i++) { await waits(g); await g.frames(50); const r = await rd(g); t.eq(`${T}: panel ${i + 1} waits, its picture up, inside the safe area`, [r.wait.i, r.pics[i], await inside(g, [...r.boxes[i].lines, r.boxes[i].pic])], [i, true, []]); if (i === n - 1) { const L = r.boxes[i].lines, a = L.at(-1), b = L.at(-2); t.ok(`${T}: the count stands under the words, smaller`, a[1] >= b[3] - 0.5 && a[3] - a[1] < b[3] - b[1], JSON.stringify([a, b])); } await g.tap(w / 2, h / 2); await g.frames(3); }
      await ready(g); await g.frames(4); t.eq(`${T}: earned, as any memory`, await P(g, () => E.save.get('readings').palace[arg], road), 'seen');
      await again(g); await endOn(g, bal); await g.frames(5); t.eq(`${T}: won so again: none`, await rd(g), null); t.eq(`${T}: no console errors`, g.errors(), []);
      data = await g.ev(() => { window.__engine.save.flush(); return JSON.parse(localStorage.getItem('game:ronin')).data; }); await g.close(); k++; }
    const g = await sized(t, 844, 390, null, data); await g.tap(422, 195); await g.frames(60); const M = await mems(g); t.eq('all three on the road at the palace', M.list.filter((m) => m.got && m.stop === 5).map((m) => m.key), ['hall', 'brush', 'mirror', 'question']); await g.close(); }
}
