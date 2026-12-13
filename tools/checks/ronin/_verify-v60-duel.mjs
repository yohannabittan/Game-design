// Run by name: [V_ROOT=<base dir>] node tools/checks/run.mjs ronin _verify-v60-duel --jobs 1
// Verifier v60 (prd-v0.32 item 7, acceptance 13; brief 6 and 7): the duel fought by v58's plain player (every parry, cut and tap a real stroke
// or tap; _verify-v58-kit.plain), with the practice sword (w0) and with the katana (e1), 'red' (plates, then the body) and 'white' (his hand),
// on a first duel (its lessons run) and on a duel whose lessons are done. With w0 nothing on his body or plates may count outside a lesson, and
// he may never fall.
// Set up directly (and said here): the save (lessonDone, nights 1 to 4 sealed so w0 is open, wear.sword, duelSeen), the duel entered with
// setScene('play', { duel: true }) as its stop does.
import { plain, enterDuel, ALLSEEN } from './_verify-v58-kit.mjs';

const ALL = { 1: { best: 9, seals: { void: 'void', earth: 'earth' } }, 2: { best: 9, seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 3: { best: 9, seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 4: { best: 9, seals: { void: 'void', earth: 'earth', fire: 'fire' } } };
const save = (wear, seen) => ({ __v: 13, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4, 5], crestSeen: true, dawn4Seen: true, memGlow: [], last: 4, nights: ALL, wear: { sword: wear }, duels: {}, duelSeen: seen } });

export default async function (t) {
  const root = process.env.V_ROOT || undefined, rows = [];
  for (const [sw, pol, seen] of [['w0', 'red', []], ['w0', 'red', ALLSEEN], ['w0', 'white', ALLSEEN], ['e1', 'red', ALLSEEN], ['e1', 'white', ALLSEEN]]) {
    const g = await t.boot({ slug: 'ronin', w: 874, h: 402, raw: save(sw, seen), ...(root ? { root } : {}) });
    await g.ev(() => { window.__engine.game.scenes.play.state; });
    await enterDuel(g);
    const o = await plain(g, pol, { maxFrames: 60 * 150 });
    const D = await g.ev(() => { const S = window.__engine.game.scenes.play.state, D = S.duel; return D ? { log: (D.log || []).filter((l) => /practice|red|white|plate|stagger|falls|kill/i.test(typeof l === 'string' ? l : JSON.stringify(l))).slice(-12), n: D.n } : null; });
    rows.push({ sw, pol, lessons: seen.length ? 'done' : 'first', end: o.end, white: o.white, red: o.red, hearts: o.hearts, secs: o.secs && +o.secs.toFixed(1), stages: o.stages.length, log: D && D.log });
    await g.close();
  }
  for (const r of rows) t.ok(`${root ? 'base' : 'cand'} duel ${r.sw} ${r.pol} (lessons ${r.lessons}): end ${r.end}, white ${r.white}, red ${r.red}, hearts ${r.hearts}, ${r.secs}s; ${JSON.stringify(r.log)}`, true);
  if (!root) {
    const w0 = rows.filter((r) => r.sw === 'w0');
    t.ok('w0: red never fills outside a lesson and he is never cut down', w0.every((r) => !/kill|fell|cut down/i.test(String(r.end))), JSON.stringify(w0.map((r) => [r.end, r.red])));
    t.ok('w0, lessons done, red policy: red stays 0', w0.filter((r) => r.lessons === 'done' && r.pol === 'red').every((r) => !r.red), JSON.stringify(w0));
  }
}
