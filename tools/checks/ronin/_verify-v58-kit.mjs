// Verifier, v58 (prd-v0.30): helpers for the duel checks. A plain player driven through the real input path: every parry, cut and tap is a
// pointer stroke or tap on the canvas, aimed from the game's own reading of where his pole, hand, plates and body are (geo.duel, stage units).
// What a caller sets up directly is said in its own file.
export const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
export const D = (g) => g.ev(() => { const P = window.__engine.game.scenes.play; return P.state && P.state.duel ? P.geo.duel() : null; });
export const scr = (g, p) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p);
export const sceneName = (g) => g.ev(() => window.__engine.sceneName);
// a stroke from stage point a to stage point b over `frames` frames, as a thumb draws it
export async function sweep(g, a, b, frames = 3, id = 7) {
  const A = await scr(g, a), B = await scr(g, b);
  await g.stroke(A.x, A.y, [[0, 0, 0], [frames, B.x - A.x, B.y - A.y]], id);
}
const mid = (s, u = 0.5) => [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u];
const norm = (x, y) => { const L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
// a stroke across a segment s at its middle, perpendicular, starting on the side away from point c
export function across(s, c, len = 70) {
  const m = mid(s), [ux, uy] = norm(s[2] - s[0], s[3] - s[1]); let n = [-uy, ux];
  if ((m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return [[m[0] + n[0] * len / 2, m[1] + n[1] * len / 2], [m[0] - n[0] * len / 2, m[1] - n[1] * len / 2]];
}
// a careful parry: a short stroke across the far part of his pole (0.85 of the way from his fist), moving away from the fist's side
export function safeParry(d, u = 0.85, len = 50) {
  const s = d.pole, p = [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u], [ux, uy] = norm(s[2] - s[0], s[3] - s[1]), n = [-uy, ux];
  return [[p[0] + n[0] * len / 2 + ux * 4, p[1] + n[1] * len / 2 + uy * 4], [p[0] - n[0] * len / 2 + ux * 4, p[1] - n[1] * len / 2 + uy * 4]];
}
// a stroke coming in at point p from outside (away from c), running `past` beyond it
export function inAt(p, c, out = 60, past = 12) { const [ux, uy] = norm(p[0] - c[0], p[1] - c[1]); return [[p[0] + ux * out, p[1] + uy * out], [p[0] - ux * past, p[1] - uy * past]]; }

// The plain player. policy: 'white' (an opening: one stroke at his hand), 'red' (plates, then the body where one is gone), 'pole'.
// In the lessons it does what the line asks. It parries every blow at the middle of its window, cuts every knife, taps when told TAP.
// Returns the numbers of the try.
export async function plain(g, policy = 'white', { maxFrames = 60 * 240, parryAt = 0.5, onFrame, swipe = false, stubborn = false } = {}) {
  const out = { blows: [], knives: [], strokes: 0, end: null, secs: 0, hearts: 0, stages: [], minWind: 9, stuck: null, misses: 0 };
  let lastBlow = null, lastStroke = -9, lastKn = 0, idleSince = 0, lastPh = '';
  for (let f = 0; f < maxFrames; f++) {
    const d = await D(g);
    if (!d) { out.end = 'left'; break; }
    if (onFrame) await onFrame(d, f);
    if (d.over) { out.end = d.over; out.secs = d.fightT; out.hearts = d.lives; out.n = d.n; out.white = d.white; out.red = d.red; out.stage = d.stage; break; }
    if (!out.stages.includes(d.stage)) out.stages.push(d.stage);
    // a new blow: note its wind-up (the time the player has to see it)
    if (d.ph === 'swing' && (!lastBlow || lastBlow.t0 !== d.fightT - d.t || lastPh !== 'swing')) {
      if (lastPh !== 'swing') { lastBlow = { tk: d.tk, stage: d.stage, wdur: d.wdur, lead: d.lead, t0: d.fightT - d.t, intro: d.intro, parried: false }; out.blows.push(lastBlow); if (!d.intro && d.tk !== 'lesson') out.minWind = Math.min(out.minWind, d.wdur); }
    }
    lastPh = d.ph;
    if (d.kn.length > lastKn) for (let i = lastKn; i < d.kn.length; i++) out.knives.push({ stage: d.stage, at: d.fightT, x: d.kn[i][0], vx: d.kn[i][2] });
    lastKn = d.kn.length;
    if (d.exp > 0) { await g.frames(1); continue; }
    if (d.waitTap || (d.line && d.line[0] === 'TAP')) { const v = await g.ev(() => window.__engine.game.scenes.play.geo.shu()); await g.tap(v.x + v.w / 2, v.y + v.h / 2); out.strokes++; continue; } // v0.38: on the shuriken
    const c = d.body ? mid(d.body) : [d.x, 250];
    // a knife in the air near enough: cut it across its path
    const kn = d.kn.find((k) => Math.abs(k[0] - 437) < 150 && Math.abs(k[0] - 437) > 40);
    if (kn) { const ahead = [kn[0] + kn[2] * 0.03, kn[1] + kn[3] * 0.03]; await sweep(g, [ahead[0], ahead[1] - 45], [ahead[0], ahead[1] + 45], 2); out.strokes++; continue; }
    if (d.ph === 'stagger') { const sd = Math.sign(c[0] - 437) || 1; await sweep(g, [c[0] - sd * 70, c[1] - 30], [c[0] + sd * 40, c[1] + 20], 3); out.strokes++; await g.frames(2); continue; }
    if (d.open > 0 && d.openT > 0.25 && d.fightT - lastStroke > 0.25 && d.bs < (d.openKind === 'lesson' ? 1 : 3) && (policy !== 'none' || d.openKind === 'lesson')) { // v0.35 (builder): a break takes up to three strokes, at a human's pace (was one stroke an opening)
      // in the lessons it learns what is still to learn (plates, the body, then the hand), unless stubborn; else the policy
      let want = policy;
      if (d.openKind === 'lesson' && !stubborn) want = (!d.seen.plate && d.plates.some((p) => p.on)) || !d.seen.body ? 'red' : 'white';
      const sd = Math.sign(d.x - 437) || 1;
      let a, b;
      if (want === 'white' && d.hand) [a, b] = inAt(d.hand, c, 60, 8);
      else if (want === 'pole' && d.pole) [a, b] = across(d.pole, c, 60);
      else {
        const on = d.plates.map((p, i) => [p, i]).filter(([p]) => p.on);
        const gone = d.plates.map((p, i) => [p, i]).filter(([p]) => !p.on);
        const z = gone.length && (on.length === 0 || d.red > 0 || d.seen.plate && !d.seen.body || policy === 'red' && d.openKind !== 'lesson') ? gone[0][1] : on.length ? on.sort((x, y) => x[0].hp - y[0].hp)[0][1] : null;
        const pm = z == null ? c : mid(d.plateAt[z].s);
        [a, b] = [[pm[0] + sd * 55, pm[1] - 25], [pm[0] - sd * 4, pm[1] + 2]]; // from behind him, where his fist is not
      }
      lastStroke = d.fightT;
      await sweep(g, a, b, 3); out.strokes++; await g.frames(1);
      continue;
    }
    if (d.win && lastBlow && !lastBlow.parried) {
      const tot = d.lead + d.hitT;
      if (d.toBlow <= tot * parryAt + 0.04) {
        lastBlow.parried = true; lastBlow.parriedAt = d.toBlow;
        const [a, b] = swipe ? across(d.pole, c, 70) : safeParry(d);
        await sweep(g, a, b, 2); out.strokes++; continue;
      }
    }
    if (d.ph === 'idle' && !d.over) { idleSince++; if (idleSince > 60 * 12) { out.stuck = 'idle 12 s: ' + JSON.stringify({ line: d.line, waitTap: d.waitTap, plan: d.plan, focus: d.focus }); break; } } else idleSince = 0;
    await g.frames(1);
  }
  if (!out.end) { const d = await D(g); out.end = 'timeout'; out.secs = d && d.fightT; out.hearts = d && d.lives; out.state = d && { ph: d.ph, line: d.line, white: d.white, red: d.red, plates: d.plates, stage: d.stage }; }
  return out;
}
export const ALLSEEN = ['parry', 'white', 'plate', 'body', 'tap', 'knifecut', 'sweep', 'thrust', 'feint', 'knife', 'knife2', 'cross', 'leap', 'guard']; // v0.35 (builder): 'guard', the new rule's line shown
export const FRESH4 = { __v: 13, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], last: 3, nights: { 1: { best: 9, seals: { void: 'light' } }, 2: { best: 9, seals: { fire: 'blood' } }, 3: { best: 9, seals: { earth: 'earth' } } }, wear: { sword: 'e1' }, duels: {}, duelSeen: [] } };
export async function enterDuel(g) { await g.ev(() => { window.__engine.setScene('play', { duel: true }); }); await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(5); }
