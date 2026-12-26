// v0.45's check helpers: a save with every arrival and line behind it, a night won on a chosen road, and the panels turned by real taps.
import { DAWNS } from './_story45-words.mjs';
export const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
export const OPEN = { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5, 6, 7], roadSeen: [2, 3, 4, 5, 6, 7], untouchedSeen: true, bloodlessSeen: true, nights: {}, wear: { sword: 'e1' }, duels: {}, duelSeen: [], memGlow: [], readings: {},
  friends: { stars: 0, enjoy: [], spoil: [], again: '', offers: 2, refused: 0, answered: false, seen: true } };
export const SIZES = [['874', 874, 402, { top: 0, left: 62, right: 62, bottom: 20 }], ['844', 844, 390, null], ['667', 667, 375, null]];
export async function sized(t, w, h, safe, data = OPEN, v = 15) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw: { __v: v, data } });
  if (safe) await P(g, () => { E._safe = arg; return 1; }, safe);
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600); await g.frames(5); return g;
}
// the night entered as from the road, its number set (0 EARTH, 32 and -32 past the first level of either side), its incense run down
export async function winOn(g, id, bal, story = true) {
  await P(g, () => { geo.pickNight(arg[0]); E.setScene('play', { story: arg[1] }); return 1; }, [id, story]); await g.frames(8);
  await endOn(g, bal);
}
export async function endOn(g, bal) {
  await P(g, () => { S.line = null; S.waves = []; S.pending = []; S.fighters = []; S.shots = []; S.wtimer = 1e9; S.kneel = null; S.inv = 99; S.bal = arg; S.clock = 0.02; return 1; }, bal); await g.frames(5);
}
export const rd = (g) => P(g, () => geo.story().rd);
export const toRun = (g) => g.until(() => { const S = window.__engine.game.scenes.play.state; return !!(S.rd && S.rd.on && S.rd.t > S.rd.Q[0].at); }, 1500);
export const waits = (g) => g.until(() => { const R = window.__engine.game.scenes.play.state.rd; return !!(R && R.on && R.w && R.w.u > 0.05); }, 900);
export const ready = (g) => g.until(() => { const S = window.__engine.game.scenes.play.state; return S.duel ? window.__engine.game.scenes.play.geo.duel().ready : S.over && S.now - S.overAt > 0.8; }, 2500);
// n panels turned, each by a real tap in the middle of the screen once it waits
export async function turnAll(g, n) { for (let i = 0; i < n; i++) { await waits(g); await g.tap(g.w / 2, g.h / 2); await g.frames(3); } }
// the student's duel entered as from the road (its lessons behind him), his bar near full and one mark left on his guard set directly; then a real
// parry and the real strokes that end it: at his hand (spared), or at his body and once through him (fell)
export async function duelWin(g, how, ALL, { parry, strikeHand, strikeAt, line }) {
  await P(g, () => { E.save.set('duelSeen', arg); if (E.sceneName !== 'play' || !S.duel || S.duel.over) E.setScene('play', { duel: true, story: true }); return 1; }, ALL);
  await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(2);
  await P(g, () => { if (arg === 'spared') S.duel.white = 34; else { S.duel.red = 34; S.duel.plates.forEach((q) => { q.on = false; }); } geo.duelSet({ guard: 1 }); return 1; }, how);
  await parry(g); await g.frames(3);
  const D = () => P(g, () => geo.duel()), body = (d) => [(d.body[0] + d.body[2]) / 2, (d.body[1] + d.body[3]) / 2];
  if (how === 'spared') await strikeHand(g);
  else { let d = await D(); const b = body(d); await strikeAt(g, b); await g.frames(6); d = await D(); await line(g, [b[0] + d.s * 60, b[1] - 70], [b[0] - d.s * 30, b[1] + 50], 3); }
  return (await D()).over;
}
export const scene = (g) => P(g, () => { const s = geo.scene(); return s && { t: s.t, done: s.done, wait: s.wait, short: s.short, cues: { panels: s.cues.panels && s.cues.panels.map((p) => [p.f, p.cap]), says: s.cues.says && s.cues.says.map((p) => p.cap), unwrap: s.cues.unwrap, draw: s.cues.draw } }; });
export const sceneWaits = (g) => g.until(() => { const s = window.__engine.game.scenes.play.geo.scene(); return s && s.wait && s.wait.u > 0.05; }, 900);
// the road slid by real drags until a road point is in view; where it is on the screen
export async function onRoad(g, p) {
  const off = () => P(g, () => J.road().off);
  for (let k = 0; k < 8; k++) { const x = (p[0] - (await off())) * g.h / 402; if (x > 70 && x < g.w - 130) break; const dx = x < 70 ? g.w * 0.4 : -g.w * 0.4; await g.stroke(g.w / 2, g.h * 0.93, [[0, 0, 0], [20, dx, 0], [32, dx, 0]]); await g.frames(10); if ((await off()) >= (await P(g, () => J.road().max)) - 0.5 && dx < 0) break; }
  return [(p[0] - (await off())) * g.h / 402, p[1] * g.h / 402];
}
export const mems = (g) => P(g, () => J.mems());
// every panel's words and painting, as drawn (stage units), inside the safe area and clear of each other and of the corner mark
export const placed = (g) => P(g, () => { const R = geo.story().rd, v = P.view, s = E.safe, bad = []; const M = geo.markRect(E);
  R.boxes.forEach((b, i) => { if (!b) return; const px = (q) => [v.ox + q[0] * v.s, v.oy + q[1] * v.s, v.ox + q[2] * v.s, v.oy + q[3] * v.s];
    if (R.caps[i] && !b.lines.length) bad.push([i, 'no words']);
    const L = b.lines.map(px), pic = b.pic && px(b.pic);
    for (const q of [...L, ...(pic ? [pic] : [])]) if (q[0] < s.left || q[2] > E.w - s.right || q[1] < s.top || q[3] > E.h - s.bottom) bad.push([i, 'outside', q.map(Math.round)]);
    for (const q of L) { if (pic && q[1] < pic[3]) bad.push([i, 'over the painting']); if (q[2] > M.x && q[3] > M.y) bad.push([i, 'under the mark']); }
    L.forEach((q, j) => { if (j && q[1] < L[j - 1][3]) bad.push([i, 'lines overlap']); if (q[3] - q[1] < 9.5) bad.push([i, 'too small', q[3] - q[1]]); }); });
  return bad; });


// 2, 3: won dawns at these stops on every road: that road's pictures and exact words, once; words placed. The forest at each size, the rest at 874 with
// the notch
const NIGHT = { forest: 2, pass: 3, down: 4, gate: 5, theatre: 7 }, BAL = { earth: 0, mercy: 32, blood: -32 };
export const HEARD = { ...OPEN, readings: { student: { mercy: 'seen' } } }; // the confession behind him, so the gate has its mercy panels
export const rows = (R) => R && R.Q.map((f, i) => [f, R.caps[i]]);
export const again = async (g) => { await g.tapRect(await P(g, () => P.againRect(E))); await g.frames(3); };
export async function dawnRoads(t, keys) {
  for (const key of keys) for (const [tag, w, h, safe] of key === 'forest' ? SIZES : SIZES.slice(0, 1)) for (const road of ['earth', 'mercy', 'blood']) {
    const T = `${tag} ${key} ${road}`, g = await sized(t, w, h, safe, HEARD), want = DAWNS[key][road]; await winOn(g, NIGHT[key], BAL[road]);
    if (road === 'mercy') { await g.frames(100); await g.tap(w / 2, h / 2); await g.frames(2); } // an impatient tap skips the dawn's reveal, never the panels
    const before = await P(g, () => { const D = S.dawn; return [!!S.rd, S.rd && S.rd.at >= D.sealAt[0] + 0.3, S.rd && S.rd.on]; });
    t.eq(`${T}: the panels are due, after the seal`, before, [true, true, false]);
    t.ok(`${T}: they come`, await toRun(g)); const R = await rd(g);
    t.eq(`${T}: that road's pictures, that road's words`, rows(R), want);
    for (let i = 0; i < want.length; i++) { await waits(g); if (i === 0) await g.frames(40);
      const a = await P(g, () => [geo.story().rd.wait.i, geo.story().rd.pics[geo.story().rd.wait.i], S.over && S.now - S.overAt > 0.45, P.stripRects(E)]);
      if (i === 0 || a[0] !== i) t.eq(`${T}: panel ${i + 1} waits for him, its picture up; no button, no friends' card`, a, [i, true, false, null]);
      await g.tap(g.w / 2, g.h / 2); await g.frames(3); }
    t.eq(`${T}: every word and picture inside the safe area, none over another`, await placed(g), []);
    t.ok(`${T}: then the buttons wake`, await ready(g)); t.eq(`${T}: seen`, await P(g, () => E.save.get('readings', {})[arg[0]][arg[1]], [key, road]), 'seen');
    if (tag === '874') { await again(g); await endOn(g, BAL[road]); await g.frames(5); t.eq(`${T}: AGAIN, won on it again: none`, await rd(g), null); t.ok(`${T}: and the dawn as any`, await ready(g));
      if (key === 'forest') { const other = road === 'earth' ? 'blood' : 'earth'; await again(g); await endOn(g, BAL[other]); await toRun(g); t.eq(`${T}: won on another road, that road's`, rows(await rd(g)), DAWNS.forest[other]); } }
    t.eq(`${T}: no console errors`, g.errors(), []); await g.close();
  }
}
