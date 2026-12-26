// Verifier, v64 (prd-v0.35 as amended 2026-12-16): helpers for the duel-is-a-fight checks. Every bat, cut, stroke and tap is a pointer event
// on the canvas, aimed from the game's own reading of where his weapon, fist, plates and body are (geo.duel, stage units). What a caller sets
// up directly (the save, the stage, his side, his string) is said in its own file. Nothing here reads git or another checkout.
export const OUT = '/tmp/claude-0/-home-user-Game-design/c932dd82-9e8d-5f8c-a293-93f6599709c5/scratchpad/verify-v64/';
export const SIZES = [[667, 375], [844, 390], [874, 402]];
export const D = (g) => g.ev(() => { const P = window.__engine.game.scenes.play; return P.state && P.state.duel ? P.geo.duel() : null; });
export const scr = (g, p) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p);
export const set = (g, o) => g.ev((o) => window.__engine.game.scenes.play.geo.duelSet(o), o);
// the save: night 4 open (as the road needs), with the duel's lessons as given and the try count (the try's seed is seed*1000 + tries)
export function save({ seen = [], tries = 0, sword = 'e1', duels } = {}) {
  return { __v: 13, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], last: 3,
    nights: { 1: { best: 9, seals: { void: 'light' } }, 2: { best: 9, seals: { fire: 'blood' } }, 3: { best: 9, seals: { earth: 'earth' } } },
    wear: { sword }, duels: duels || (tries ? { 4: { tries } } : {}), duelSeen: seen } };
}
export const OLD = ['parry', 'white', 'plate', 'body', 'tap', 'knifecut', 'sweep', 'thrust', 'feint', 'knife', 'knife2', 'cross', 'leap']; // every lesson passed under the old rule (no 'guard')
export const ALL = [...OLD, 'guard'];
export async function enterDuel(g) {
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
  await g.ev(() => { window.__engine.setScene('play', { duel: true }); });
  await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(2);
}
// a recorder in the page, one row a frame after the game's own update: what the checks read back (fight clock, phase, where he is, time's speed)
export const record = (g) => g.ev(() => {
  const E = window.__engine, P = E.game.scenes.play; if (window.__rec) return; window.__rec = [];
  const u = P.update; P.update = function (dt, E2) { u.call(this, dt, E2); const S = P.state, D = S && S.duel; if (!D) return; const d = P.geo.duel();
    window.__rec.push({ f: window.__rec.length, T: d.fightT, ph: d.ph, x: d.x, s: d.s, face: d.face, ts: d.ts, hs: d.hs, open: d.open, over: d.over, g: d.guard, st: d.stage, sr: D.sr, swR: D.swR, tk: d.tk, fs: d.fs, les: d.tk === 'lesson' || !!d.intro, intro: d.intro, exp: d.exp, slow: d.slow, kn: d.kn.length, down: d.down, nb: d.nb, lives: d.lives, w: d.white, r: d.red, feint: d.feint, res: D.resolved }); };
});
export const rec = (g, from = 0) => g.ev((from) => window.__rec.slice(from), from);
// a haptic spy: every E.haptic(ms) the game asks for
export const spyBuzz = (g) => g.ev(() => { const E = window.__engine; window.__buzz = []; const h = E.haptic; E.haptic = (ms) => { window.__buzz.push(ms); return h && h.call(E, ms); }; });
// a stroke from stage point a to b over `frames` frames (straight), or through the points of a path
export async function line(g, a, b, frames = 3, id = 7) {
  const A = await scr(g, a), B = await scr(g, b);
  await g.stroke(A.x, A.y, [[0, 0, 0], [frames, B.x - A.x, B.y - A.y]], id);
}
export async function path(g, pts, per = 1, id = 7) { // stage points, `per` frames between each
  const S = []; for (const p of pts) S.push(await scr(g, p));
  await g.stroke(S[0].x, S[0].y, S.map((p, i) => [i * per, p.x - S[0].x, p.y - S[0].y]), id);
}
export const mid = (s, u = 0.5) => [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u];
const norm = (x, y) => { const L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
// a stroke across segment s at share u, perpendicular, len long
export function across(s, u = 0.5, len = 60, flip = false) {
  const m = mid(s, u), [ux, uy] = norm(s[2] - s[0], s[3] - s[1]); const n = flip ? [uy, -ux] : [-uy, ux];
  return [[m[0] + n[0] * len / 2, m[1] + n[1] * len / 2], [m[0] - n[0] * len / 2, m[1] - n[1] * len / 2]];
}
// a stroke coming in at point p from the side away from c
export function inAt(p, c, out = 60, past = 10) { const [ux, uy] = norm(p[0] - c[0], p[1] - c[1]); return [[p[0] + ux * out, p[1] + uy * out], [p[0] - ux * past, p[1] - uy * past]]; }
// the bat a person makes: across his blade where it is (the steel's end of his pole), from his outer side
export function bat(d, u = 0.85, len = 60) { const s = d.pole; const c = d.body ? mid(d.body) : [d.x, 250]; const m = mid(s, u); let [a, b] = across(s, u, len); if (Math.hypot(a[0] - c[0], a[1] - c[1]) < Math.hypot(b[0] - c[0], b[1] - c[1])) [a, b] = [b, a]; void m; return [a, b]; }
// step frames in the page until pred(d) holds (d = geo.duel()), or max frames
export const untilD = (g, pred, max = 600) => g.until(`(() => { const P = window.__engine.game.scenes.play; const d = P.state && P.state.duel ? P.geo.duel() : null; return !d || (${pred})(d, P.state.duel); })`, max);

// A scripted player. o: aim 'white' | 'red' | 'none'; react: real seconds after the slowing begins before the bat lands; late: share of blows
// batted too late (after the window); gap: seconds between strokes in a break; first: seconds into a break before its first stroke;
// readFeint: does not bat a feint's swing; cut: cuts knives; rand: a seeded generator for the late blows; max: frames
export async function player(g, o = {}) {
  const { aim = 'white', react = 0.3, late = 0, gap = 0.3, first = 0.25, readFeint = true, cut = true, rand = Math.random, max = 60 * 200, sloppy = 0 } = o;
  const out = { strokes: 0, bats: 0, lateBats: 0, end: null, secs: 0 };
  let lastStroke = -9, decided = null, f = 0;
  while (f < max) {
    // skip to the next thing a player acts on
    const want = `(d, D) => d.over || d.ph === 'stagger' || d.waitTap || (d.open > 0 && d.bs < 3) || (d.kn.some((k) => Math.abs(k[0] - 437) < 150 && Math.abs(k[0] - 437) > 30)) || ((d.ph === 'swing' && !D.resolved) || (d.ph === 'feint' && d.fs === 0))`;
    const okw = await untilD(g, want, 600); f += 1;
    const d = await D(g);
    if (!d) { out.end = 'left'; break; }
    if (d.over) { out.end = d.over; out.secs = d.fightT; out.hearts = d.lives; out.white = d.white; out.red = d.red; out.stage = d.stage; out.nb = d.nb; out.n = d.n; out.br = d.br; break; }
    if (!okw) { f += 600; continue; }
    if (d.exp > 0) { await g.frames(1); f++; continue; }
    if (d.waitTap) { const v = await g.ev(() => window.__engine.game.scenes.play.geo.shu()); await g.tap(v.x + v.w / 2, v.y + v.h / 2); out.strokes++; continue; } // v0.38: on the shuriken
    const c = d.body ? mid(d.body) : [d.x, 250], sd = Math.sign(d.x - 437) || 1;
    const kn = d.kn.find((k) => Math.abs(k[0] - 437) < 150 && Math.abs(k[0] - 437) > 30);
    if (kn && cut) { const ah = [kn[0] + kn[2] * 0.03, kn[1] + kn[3] * 0.03]; await line(g, [ah[0], ah[1] - 45], [ah[0], ah[1] + 45], 2); out.strokes++; continue; }
    if (d.ph === 'stagger') { await line(g, [c[0] - sd * 70, c[1] - 30], [c[0] + sd * 40, c[1] + 20], 3); out.strokes++; await g.frames(2); continue; }
    if (d.open > 0 && d.bs < 3) {
      const waitT = d.bs === 0 ? first : gap;
      if (d.openT < waitT || d.fightT - lastStroke < gap) { await g.frames(1); f++; continue; }
      if (aim === 'none') { await g.frames(1); f++; continue; }
      let a, b;
      if (aim === 'white' && d.hand) [a, b] = inAt(d.hand, c, 60, 8);
      else {
        const gone = d.plates.map((p, i) => [p, i]).filter(([p]) => !p.on), on = d.plates.map((p, i) => [p, i]).filter(([p]) => p.on);
        const z = gone.length ? gone[0][1] : on.sort((x, y) => x[0].hp - y[0].hp)[0][1];
        const pm = mid(d.plateAt[z].s); [a, b] = [[pm[0] + sd * 55, pm[1] - 25], [pm[0] - sd * 4, pm[1] + 2]];
      }
      lastStroke = d.fightT; await line(g, a, b, 3); out.strokes++; await g.frames(1); continue;
    }
    const swingOn = (d.ph === 'swing') || (d.ph === 'feint' && d.fs === 0);
    if (swingOn) {
      const key = (d.fightT - d.sr).toFixed(2) + ':' + d.tk + ':' + d.ph; // fightT and sr both run on real time: one key a swing
      if (decided && decided.key === key) { // waiting for this swing's moment
        if (decided.skip) { await g.frames(1); f++; continue; }
        if (d.sr >= decided.at) { const [a, b] = bat(d, 0.85 + (rand() - 0.5) * sloppy, 60); await line(g, a, b, 2); out.strokes++; out.bats++; decided.skip = true; continue; }
        await g.frames(1); f++; continue;
      }
      const isLate = rand() < late;
      decided = { key, skip: (readFeint && d.ph === 'feint'), at: isLate ? d.swR + 0.05 : Math.min(react, d.swR - 0.08) };
      if (isLate) { out.lateBats++; decided.skip = true; } // a late bat comes after the blow has landed: it does nothing in the window
      continue;
    }
    await g.frames(1); f++;
  }
  if (!out.end) { const d = await D(g); out.end = 'timeout'; out.secs = d && d.fightT; out.state = d && { ph: d.ph, white: d.white, red: d.red, stage: d.stage }; }
  return out;
}
