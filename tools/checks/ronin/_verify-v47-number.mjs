// Run by hand (about four minutes; not in the suite): node tools/checks/run.mjs ronin _verify-v47-number
// Verifier, ronin-v47 (prd-v0.25.md): what number and level a player can still reach on nights 1 and 2 (all throwers) now that every
// thrower throws once and leaves. A bot plays the whole night through real strokes, one of three ways:
//   dis:   a stroke into every thrower's hand before he throws (DISARMED, +2 each)
//   kunai: a stroke across every kunai in the air and nothing else (PARRY, +1 only up to the night's first number)
//   kill:  a stroke across every thrower's body before he throws (night 1 MARKED 0; night 2 CUT -1)
// He keeps 99 hearts so a miss does not end the night (a heart lost still breaks UNTOUCHED). The levels are read from the literal thresholds
// (night 1 10/25/45, night 2 12/30/55); nights 1 to 3 hold seals on both sides in the save, so no depth cap applies.
import { noLesson } from './_kit.mjs';

const OPEN = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'blood', void: 'light' } }, 3: { seals: { fire: 'sword', void: 'wind' } } };
const LV = { 1: [10, 25, 45], 2: [12, 30, 55] };
const NAME = { 3: 'VOID', 2: 'LIGHT', 1: 'WIND', 0: 'EARTH', '-1': 'SWORD', '-2': 'BLOOD', '-3': 'FIRE' };
const level = (id, b) => Math.sign(b) * LV[id].filter((n) => Math.abs(b) >= n).length || 0;

async function night(t, id, w = 844, h = 390) {
  const g = await t.boot({ slug: 'ronin', w, h });
  await noLesson(g);
  await g.ev(([id, open]) => {
    const E = window.__engine, P = E.game.scenes.play;
    E.save.set('nights', open); E.save.set('linesSeen', [1, 2, 3, 4]);
    P.geo.pickNight(id); E.setScene('play'); P.state.lives = 99;
    window.__men = new Set(); window.__minBal = 0; window.__maxBal = 0;
    const raf = window.requestAnimationFrame;
    const f = () => { const S = P.state; if (S && !S.over) { for (const e of S.fighters) window.__men.add(e.id); window.__minBal = Math.min(window.__minBal, S.bal); window.__maxBal = Math.max(window.__maxBal, S.bal); } raf(f); };
    raf(f);
  }, [id, OPEN]);
  await g.frames(2);
  return g;
}
// the next thing to strike, in stage units: [from, to] or null
const aim = (g, mode) => g.ev((mode) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, G = P.geo, RX = 437;
  if (S.over || S.pk || S.down || S.hs > 0) return null;
  if (S.rn.exp > 0) return null;
  const onScreen = (x) => { const v = G.toScreen(x, 0).x; return v > 20 && v < E.w - 20; };
  if (mode === 'kunai') {
    const k = G.shots().filter((k) => Math.abs(k.x - RX) < 200 && Math.abs(k.x - RX) > 40).sort((a, b) => Math.abs(a.x - RX) - Math.abs(b.x - RX))[0];
    return k ? [[k.x, k.y - 30], [k.x, k.y + 30]] : null;
  }
  const men = S.fighters.filter((e) => e.kit === 'throw' && !e.dead && !e.disarmed && !e.left && !G.hid(e) && onScreen(e.x) && !e.thrown)
    .sort((a, b) => (b.state === 'tell') - (a.state === 'tell') || Math.abs(a.x - RX) - Math.abs(b.x - RX));
  for (const e of men) {
    if (mode === 'kill') { const b = G.bodySeg(e); if (!b) continue; const m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; return [[m[0] - 35, m[1] + 10], [m[0] + 35, m[1] - 10]]; }
    const h = G.handW(e); if (!h) continue;
    let best = null, bs = -1; // aimed (only) with the game's own geometry: of 16 ways in, the one with the most room before anything but the hand
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, A = [h[0] + Math.cos(a) * 45, h[1] + Math.sin(a) * 45], t = G.firstTouch(e, A[0], A[1], h[0], h[1], false); if (!t.hand) continue; const o = Math.min(...['steel', 'plate', 'body'].map((k) => (t[k] ? t[k].u : 2))) - t.hand.u; if (o > bs) { bs = o; best = A; } }
    if (best) return [best, [h[0] + (h[0] - best[0]) * 0.15, h[1] + (h[1] - best[1]) * 0.15]];
  }
  return null;
}, mode);

async function play(g, mode) {
  for (let n = 0; n < 6000; n++) {
    const s = await g.ev(() => { const S = window.__engine.game.scenes.play.state; return { over: S.over }; });
    if (s.over) break;
    const a = await aim(g, mode);
    if (!a) { await g.frames(2); continue; }
    const p = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, a);
    await g.stroke(p[0].x, p[0].y, [[0, 0, 0], [2, p[1].x - p[0].x, p[1].y - p[0].y]]);
  }
  await g.frames(30);
  return g.ev(() => { const S = window.__engine.game.scenes.play.state; return { over: !!S.over, bal: S.bal, minBal: window.__minBal, maxBal: window.__maxBal, home: S.disarms, kills: S.kills, struck: !!S.struck, men: window.__men.size, marks: (S.dawn && S.dawn.marks) || [], lost: !!(S.dawn && S.dawn.lost), lv: window.__engine.game.scenes.play.geo && null }; });
}

export default async function (t) {
  for (const id of [1, 2]) for (const mode of ['dis', 'kunai', 'kill']) {
    if (id === 1 && mode === 'kill') continue; // night 1: every kill is MARKED, 0; the number cannot move down
    const g = await night(t, id);
    const r = await play(g, mode);
    const L = level(id, r.bal);
    t.ok(`night ${id}, ${mode}: the night ends (${r.men} men; number ${r.bal}, ${NAME[L]}; went home ${r.home}, fell ${r.kills}; hearts lost: ${r.struck}; marks ${r.marks.join('+') || 'none'})`, r.over, JSON.stringify(r));
    if (mode === 'kunai') t.ok(`night ${id}, kunai only: the number stops at the first threshold (${LV[id][0]}): WIND at most`, r.bal <= LV[id][0], JSON.stringify(r));
    if (mode === 'dis') t.ok(`night ${id}, disarm before the throw: VOID (${LV[id][2]}) is still reachable`, r.bal >= LV[id][2], JSON.stringify(r));
    if (mode === 'kill') t.ok(`night ${id}, kill before the throw: FIRE (-${LV[id][2]}) is still reachable`, r.bal <= -LV[id][2], JSON.stringify(r));
    if (id === 2 && mode !== 'kill') t.ok(`night 2, ${mode}: BLOODLESS when (and only when) nobody fell (fell ${r.kills}, went home ${r.home})`, r.marks.includes('bloodless') === (r.kills === 0 && r.home > 0), JSON.stringify(r));
    t.ok(`night ${id}, ${mode}: UNTOUCHED when (and only when) no heart was lost`, r.marks.includes('untouched') === !r.struck, JSON.stringify(r));
    await g.close();
  }
}
