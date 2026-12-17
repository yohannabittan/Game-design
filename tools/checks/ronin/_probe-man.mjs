// Probe map of one man's painted figure: what a REAL stroke does at each moment of his coming in, grid-probed. Not a check (the leading _):
//   MAN=spear NIGHT=6 POWER=fire npm run -s check ronin _probe-man
// Env: MAN (kit: spear, slash, brute, armor, heavy; default spear), NIGHT (default 6), POWER (earth | fire; default earth: the number's level),
// MOMENTS (comma list of moment names; default all), STEP (grid, stage units, default 12), LEN (short stroke, default 40), DPR (pictures, default 3),
// W/H (default 874x402), OUT (default docs/games/ronin/frames-v41), TAG (file prefix; default n<NIGHT>-<POWER>-<MAN>), SIDE (+1 right, -1 left).
// Every stroke is real pointer events (down, a move each frame, up) sent to the page; the man is put in each moment by the game's own play
// (spawn, then frames until the moment comes) or, for a posed moment, by setting his state by hand (said in its label). Each probe starts from
// the same restored state: the man copied back from the moment's snapshot, the world's counters cleared, the number put back. He is held still
// (the stasis' hold flag on him: it stops his own update and nothing else), set after the picture is taken, so the picture has no frost.
// The outcome is read from the game's state after the stroke (e.dead, e.disarmed, the call-out kinds, S.exposures, S.parries, S.deadId, the
// parts list), never from a judging function. `meets` (what the rules say the stroke meets first) is read with geo.firstTouch BEFORE the
// stroke is sent, and is only a label beside the outcome (it is how FIRE's "felled by fist or pole" is told from a body cut).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../arena.mjs';
import { SAVE } from './_verify-v67-kit.mjs';

const ENV = process.env;
const KIT = ENV.MAN || 'spear', NIGHT = +(ENV.NIGHT || 6), POWER = ENV.POWER || 'earth', STEP = +(ENV.STEP || 12), LEN = +(ENV.LEN || 40), DPR = +(ENV.DPR || 3);
const W = +(ENV.W || 874), H = +(ENV.H || 402), SIDE = +(ENV.SIDE || 1), TAG = ENV.TAG || `n${NIGHT}-${POWER}-${KIT}`;
const OUT = ENV.OUT || join(ROOT, 'docs/games/ronin/frames-v41');
const ONLY = ENV.MOMENTS ? ENV.MOMENTS.split(',') : null;

// ---- the page's side: one helper object, installed once (a plain function, sent as text)
function pageHelper() {
  const E = window.__engine, P = E.game.scenes.play, G = P.geo, T = E.game.TUNING;
  const st = () => P.state;
  const pm = { snap: null, pw0: null, tiles: [], bladeR: [], shot: null, z: null };
  window.__pm = pm;
  const seg = (x, y, a) => { const dx = a[2] - a[0], dy = a[3] - a[1], L = dx * dx + dy * dy || 1; const u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)); return Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u); };
  pm.setup = (night, power) => {
    P.geo.pickNight(night); E.setScene('play'); const S = st();
    S.waves = []; S.pending = []; S.wtimer = 1e9; S.kneel = null; S.inv = 99; S.fighters = [];
    pm.power = power; pm.S0 = S;
    if (power === 'fire') { S.bal = -100; S.lv = -3; S.pw.at.fire = 0; S.pw.at.blood = 0; } // set by hand: the designer's level on night 6 (FIRE)
    pm.pw0 = JSON.stringify(S.pw.at); pm.bal0 = S.bal; pm.lv0 = S.lv;
    const cv = document.querySelector('canvas');
    return { s: P.view.s, ox: P.view.ox, oy: P.view.oy, cw: cv.width, cl: cv.clientWidth, rx: T.stage.ronin };
  };
  const clearWorld = () => {
    const S = st();
    S.halves = []; S.parts = []; S.slashes = []; S.calls = []; S.floats = []; S.shots = []; if (S.decals) S.decals = [];
    S.burns = []; S.flash = 0; S.redFlash = 0; S.hurtT = 0; S.missDust = 0; S.kills = 0; S.disarms = 0; S.parries = 0; S.exposures = 0; S.kunaiCut = 0; S.hs = 0; S.shake = 0; S.chain = 0;
    S.rn.exp = 0; S.rn.brace = 0; S.down = false; S.trail = []; S.pend = []; S.legHit = -1; S.strokeHit = false; S.bouncedId = -1; S.deadId = -1; S.over = false;
    S.clock = 1e6; S.bal = pm.bal0; S.lv = pm.lv0; S.pw.at = JSON.parse(pm.pw0); S.inv = 99; S.focus = 0;
  };
  pm.spawn = (kit, s) => { const S = st(); clearWorld(); S.fighters = []; if (S.p2) S.p2.stz = 0; const b = G.spawn({ kit, s }); return b.id; };
  pm.man = () => st().fighters[0];
  pm.facts = () => { const e = st().fighters[0], S = st(); return { id: e.id, x: +e.x.toFixed(1), y: +e.y.toFixed(1), state: e.state, st: +e.st.toFixed(3), wt: e.wt, pose: G.fpn(e), hid: G.hid(e), hop: !!e.hopping, f: e.f, done: !!e.done, rec: e.rec, sc: +e.sc.toFixed(3), wd: e.wd, range: G.rangeOf(e), now: S.now, ts: S.ts, hs: S.hs, pk: !!S.pk, over: !!S.over, eat: !!(S.pw && S.pw.eat), crest: !!S.crest, lineHeld: !!(S.line && S.line.held), clock: S.clock, same: S === pm.S0, nf: S.fighters.length, sceneIsPlay: E.scene === P, paused: !!E.paused, ron: S.rn && S.rn.exp }; };
  pm.release = () => { const S = st(); for (const e of S.fighters) e.stz = false; if (S.p2) S.p2.stz = 0; };
  pm.draw = (on) => { if (!on) { if (!pm.rend) { pm.rend = P.render; P.render = () => {}; } } else if (pm.rend) { P.render = pm.rend; pm.rend = null; } return !!pm.rend; }; // probes need no drawing: the scene's render is switched off between the picture and the sheet
  pm.grab = () => { const cv = document.querySelector('canvas'), C = document.createElement('canvas'); C.width = cv.width; C.height = cv.height; C.getContext('2d').drawImage(cv, 0, 0); pm.shot = C; return [cv.width, cv.height]; };
  pm.zones = (e) => {
    const m = G.marks(e), sd = (x, y) => m.sd([x, y]), Wp = G.fWeapon(e), z = { hand: m.hand, handR: T.hand.r, pole: null, blade: [], sil: [], bbox: null, bladeJudged: false };
    if (Wp && Wp.pole) z.pole = { s: Wp.pole.s, r: Wp.pole.r };
    const se = G.steelEdges(e);
    if (se.length) { z.blade = se.map((c) => ({ s: c.s, r: c.r })); pm.bladeR = se.map((c) => c.r); z.bladeJudged = true; }
    else if (Wp && Wp.steel) { const pts = Wp.steel; for (let i = 0; i + 1 < pts.length; i++) z.blade.push({ s: [pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]], r: pm.bladeR[0] || 12 }); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let y = Math.max(-20, e.y - 330); y <= Math.min(430, e.y + 20); y += 1) for (let x = e.x - 230; x <= e.x + 230; x += 1) {
      const d = sd(x, y); if (d <= 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (Math.abs(d) < 0.75) z.sil.push([x, y]);
    }
    const grow = (p, r) => { x0 = Math.min(x0, p[0] - r); x1 = Math.max(x1, p[0] + r); y0 = Math.min(y0, p[1] - r); y1 = Math.max(y1, p[1] + r); };
    if (z.pole) { grow([z.pole.s[0], z.pole.s[1]], z.pole.r); grow([z.pole.s[2], z.pole.s[3]], z.pole.r); }
    for (const c of z.blade) { grow([c.s[0], c.s[1]], c.r); grow([c.s[2], c.s[3]], c.r); }
    z.bbox = [x0, y0, x1, y1]; z.head = m.head; z.chest = m.chest; z.body = G.bodySeg(e);
    return z;
  };
  pm.snapshot = () => { const e = st().fighters[0]; pm.snap = Object.assign({}, e); pm.z = pm.zones(e); return pm.z; };
  // which painted part each stage point lies on, for a list of points, on the man as snapshotted (the painting's silhouette, the pole, the blade at its painted width: the judged radius less cut.steel)
  pm.insideAll = (pts) => {
    const e = pm.reset(), z = pm.z, m = G.marks(e), sd = (x, y) => m.sd([x, y]);
    return pts.map(([x, y]) => {
      const d = sd(x, y), r = { body: d <= 0, pole: false, blade: false, hand: !!z.hand && Math.hypot(x - z.hand[0], y - z.hand[1]) <= z.handR, halo: d > 0 && d <= T.cut.paint };
      if (z.pole && seg(x, y, z.pole.s) <= z.pole.r - T.cut.steel) r.pole = true;
      for (const c of z.blade) if (seg(x, y, c.s) <= c.r - T.cut.steel) r.blade = true;
      return r;
    });
  };
  const reset = () => { const S = st(); clearWorld(); const e = Object.assign({}, pm.snap); e.stz = true; S.fighters = [e]; S.p2.stz = 1e9; return e; };
  pm.reset = reset;
  const meets = (e, a, b) => { // the first meeting the rules name along the stroke (a label only)
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / T.cut.step));
    for (let i = 0; i < n; i++) {
      const ax = a[0] + (b[0] - a[0]) * i / n, ay = a[1] + (b[1] - a[1]) * i / n, bx = a[0] + (b[0] - a[0]) * (i + 1) / n, by = a[1] + (b[1] - a[1]) * (i + 1) / n;
      const t = G.firstTouch(e, ax, ay, bx, by, false); let best = 2, k = null;
      for (const [name, h] of [['plate', t.plate], ['steel', t.steel], ['hand', t.hand], ['body', t.body]]) if (h && h.u < best) { best = h.u; k = name; }
      if (k) return { k, pole: !!(t.hand && t.hand.pole && k === 'hand'), halo: !!(t.body && t.body.halo), piece: i };
    }
    return null;
  };
  const sc = (x, y) => { const q = G.toScreen(x, y); return [Math.round(q.x), Math.round(q.y)]; };
  // one stroke, real events: down, a move each frame, up, two frames. pts: stage points. keep: no reset first (a second stroke).
  pm.stroke = (pts, keep) => {
    if (!Array.isArray(pts)) pts = pm.line(pts.a, pts.b, 10);
    const S = st(), R = window.__replay, e = keep ? S.fighters[0] : reset();
    const last = pts[pts.length - 1], pre = { hid: G.hid(e), meets: meets(e, pts[0], last), minSd: 1e9 };
    const n = Math.ceil(Math.hypot(last[0] - pts[0][0], last[1] - pts[0][1])), mk = G.marks(e), sdf = (x, y) => mk.sd([x, y]);
    for (let i = 0; i <= n; i++) { const u = i / n; pre.minSd = Math.min(pre.minSd, sdf(pts[0][0] + (last[0] - pts[0][0]) * u, pts[0][1] + (last[1] - pts[0][1]) * u)); }
    const k0 = S.kills, d0 = S.disarms, p0 = S.parries, x0 = S.exposures || 0, id0 = S.strokeId;
    const A = sc(pts[0][0], pts[0][1]); R.frame([['down', A[0], A[1], 7]]);
    for (let i = 1; i < pts.length; i++) { const B = sc(pts[i][0], pts[i][1]); R.frame([['move', B[0], B[1], 7]]); }
    const Z = sc(last[0], last[1]); R.frame([['up', Z[0], Z[1], 7]]); R.frame([]); R.frame([]);
    const e2 = e;
    return { pre, ignored: S.deadId === S.strokeId && S.strokeId > id0, dead: !!e2.dead, dis: !!e2.disarmed, state: e2.state, kills: S.kills - k0, disarms: S.disarms - d0, parries: S.parries - p0, exposures: (S.exposures || 0) - x0,
      exp: S.rn.exp, calls: S.calls.map((c) => c.kind), polePart: S.parts.some((q) => q.k === 'wpn' && q.w === 'pole'), pending: window.__imgPending };
  };
  pm.line = (a, b, step) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / (step || 10))), out = []; for (let i = 0; i <= n; i++) out.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); return out; };
  // a bounce, then a second stroke begun `d` frames later while the ronin is exposed (0.7 s = 42 frames for the halberd)
  pm.expTest = (bounce, kill, d) => {
    const S = st(), R = window.__replay; reset();
    const r1 = pm.stroke(bounce, true);
    for (let i = 0; i < d; i++) R.frame([]);
    const exp = S.rn.exp, r2 = pm.stroke(kill, true);
    return { r1: { exposures: r1.exposures, exp: r1.exp }, expAtSecond: +exp.toFixed(3), r2 };
  };
  // the sheet: the moment's own frame (grabbed before any probe), enlarged round him, a tick per probe, the zones, a legend
  pm.sheet = (title, probes, cats, head, side, key) => {
    const z = pm.z, shot = pm.shot, cv = document.querySelector('canvas'), k = cv.width / cv.clientWidth, v = P.view, OS = 3;
    const pad = 24, bx0 = Math.max(0, z.bbox[0] - pad), by0 = Math.max(0, z.bbox[1] - pad), bx1 = Math.min(874, z.bbox[2] + pad), by1 = Math.min(402, z.bbox[3] + pad);
    const iw = Math.round((bx1 - bx0) * OS), ih = Math.round((by1 - by0) * OS), lw = 400, hh = 84;
    const C = document.createElement('canvas'); C.width = Math.max(iw + lw, 1000); C.height = Math.max(ih, 470) + hh; const x = C.getContext('2d');
    x.fillStyle = '#16120f'; x.fillRect(0, 0, C.width, C.height);
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(shot, (bx0 * v.s + v.ox) * k, (by0 * v.s + v.oy) * k, (bx1 - bx0) * v.s * k, (by1 - by0) * v.s * k, 0, hh, iw, ih);
    const X = (sx) => (sx - bx0) * OS, Y = (sy) => (sy - by0) * OS + hh;
    x.save(); x.beginPath(); x.rect(0, hh, iw, ih); x.clip();
    const capsule = (s, r, col, al) => { x.save(); x.globalAlpha = al; x.strokeStyle = col; x.lineWidth = 2 * r * OS; x.lineCap = 'round'; x.beginPath(); x.moveTo(X(s[0]), Y(s[1])); x.lineTo(X(s[2]), Y(s[3])); x.stroke(); x.restore(); };
    for (const c of z.blade) capsule(c.s, c.r, z.bladeJudged ? '#ff9a2e' : '#999', 0.17);
    if (z.pole) capsule(z.pole.s, z.pole.r, '#ffe14d', 0.2);
    if (z.hand) { x.save(); x.globalAlpha = 0.25; x.fillStyle = '#40e0ff'; x.beginPath(); x.arc(X(z.hand[0]), Y(z.hand[1]), z.handR * OS, 0, 7); x.fill(); x.restore(); }
    x.fillStyle = 'rgba(255,255,255,0.9)'; for (const q of z.sil) x.fillRect(X(q[0]) - 1, Y(q[1]) - 1, 2, 2);
    for (const p of probes) {
      if (p.long) continue;
      const c = cats[p.cat], mx = X(p.mid[0]), my = Y(p.mid[1]);
      if (p.cat === 'nothing_fig') { x.strokeStyle = c.col; x.lineWidth = 3; x.beginPath(); x.arc(mx, my, 11, 0, 7); x.stroke(); }
      x.strokeStyle = c.col; x.lineWidth = p.cat === 'nothing' ? 2 : 4.5; x.lineCap = 'round'; x.beginPath();
      if (p.dir === 'H') { x.moveTo(mx - 8, my); x.lineTo(mx + 8, my); } else { x.moveTo(mx, my - 8); x.lineTo(mx, my + 8); }
      if (p.cat === 'untouch') x.setLineDash([3, 3]);
      x.stroke(); x.setLineDash([]);
    }
    x.restore();
    x.fillStyle = '#fff'; x.font = 'bold 21px sans-serif'; x.fillText(title, 10, 27);
    x.font = '15px sans-serif'; x.fillStyle = '#ddd'; head.forEach((s, i) => x.fillText(s, 10, 50 + i * 19));
    let ly = hh + 22; x.font = 'bold 15px sans-serif'; x.fillStyle = '#fff'; x.fillText('tick = a short stroke through that centre', iw + 12, ly); ly += 18; x.font = '13px sans-serif'; x.fillStyle = '#bbb'; x.fillText('horizontal tick: left to right. vertical: top to bottom', iw + 12, ly); ly += 24;
    const cnt = {}; for (const p of probes) if (!p.long) cnt[p.cat] = (cnt[p.cat] || 0) + 1;
    for (const kk of Object.keys(cats)) { if (!cnt[kk]) continue; const c = cats[kk]; x.strokeStyle = c.col; x.lineWidth = 5; x.beginPath(); x.moveTo(iw + 14, ly - 4); x.lineTo(iw + 34, ly - 4); x.stroke(); x.fillStyle = kk === 'nothing_fig' ? '#ff6adf' : '#eee'; x.font = (kk === 'nothing_fig' ? 'bold ' : '') + '14px sans-serif'; x.fillText(`${c.label}: ${cnt[kk]}`, iw + 42, ly); ly += 19; }
    ly += 8; x.font = '13px sans-serif';
    for (const [col, lab] of [['#ffffff', 'white dots: painted silhouette edge'], ['#ffe14d', 'yellow: pole, as judged'], ['#ff9a2e', 'orange: blade, as judged'], ['#999999', 'grey: blade painted, not judged now'], ['#40e0ff', 'cyan: fist disc']]) { x.fillStyle = col; x.fillRect(iw + 14, ly - 10, 20, 10); x.fillStyle = '#ccc'; x.fillText(lab, iw + 42, ly); ly += 17; }
    ly += 8; x.fillStyle = '#ccc'; for (const s of side) { x.fillText(s, iw + 12, ly); ly += 17; }
    pm.tiles.push({ C, key, title });
    return C.toDataURL('image/png');
  };
  pm.contact = (width, cols) => {
    const tl = pm.tiles, tw = Math.floor(width / cols), f = (t) => (tw - 6) / t.C.width;
    const rows = []; for (let i = 0; i < tl.length; i += cols) rows.push(tl.slice(i, i + cols));
    const hs = rows.map((r) => Math.max(...r.map((t) => t.C.height * f(t))) + 6);
    const C = document.createElement('canvas'); C.width = tw * cols; C.height = Math.ceil(hs.reduce((a, b) => a + b, 0)); const x = C.getContext('2d');
    x.fillStyle = '#0c0a08'; x.fillRect(0, 0, C.width, C.height); x.imageSmoothingQuality = 'high';
    let y = 0; rows.forEach((r, ri) => { r.forEach((t, ci) => x.drawImage(t.C, ci * tw + 3, y + 3, t.C.width * f(t), t.C.height * f(t))); y += hs[ri]; });
    return C.toDataURL('image/png');
  };
  return true;
}

const CATS = {
  nothing_fig: { col: '#ff2bd6', label: 'NOTHING, inside painted man' },
  nothing: { col: '#7a7a7a', label: 'nothing, outside him' },
  untouch: { col: '#ffffff', label: 'untouchable (hid)' },
  ignored: { col: '#9b59ff', label: 'ignored (ronin exposed)' },
  kill_cut: { col: '#37d67a', label: 'CUT' },
  kill_behead: { col: '#b8f23a', label: 'BEHEADED' },
  graze_kill: { col: '#1fb5a3', label: 'CUT by a graze (outside paint)' },
  felled_hand: { col: '#ffc400', label: 'FELLED by fist (FIRE)' },
  felled_pole: { col: '#ff8a00', label: 'FELLED by pole (FIRE)' },
  dis_fist: { col: '#40e0ff', label: 'DISARMED by fist' },
  dis_pole: { col: '#ffe14d', label: 'POLE CUT (disarmed)' },
  bounce: { col: '#ff6a1f', label: 'bounce off blade (exposed)' },
  parry: { col: '#3d7bff', label: 'PARRY (his swing met)' },
  other: { col: '#ff3030', label: 'other' },
};

// the outcome, from the game's state after the stroke; `meets` only tells FIRE's felling by fist or pole from a body cut
function classify(p, fire) {
  const r = p.res, pre = r.pre;
  if (r.ignored) return 'ignored';
  if (r.dead) {
    if (fire && pre.meets && pre.meets.k === 'hand') return pre.meets.pole ? 'felled_pole' : 'felled_hand';
    if (pre.minSd > 0) return 'graze_kill';
    return r.calls.includes('behead') ? 'kill_behead' : 'kill_cut';
  }
  if (r.dis) return r.polePart ? 'dis_pole' : 'dis_fist';
  if (r.exposures > 0) return 'bounce';
  if (r.parries > 0) return 'parry';
  if (pre.hid) return 'untouch';
  if (p.in.body || p.in.pole || p.in.blade) return 'nothing_fig';
  return 'nothing';
}

export default async function (t) {
  mkdirSync(OUT, { recursive: true });
  const g = await t.boot({ slug: 'ronin', w: W, h: H, save: SAVE, dpr: DPR });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  await g.ev('(' + pageHelper.toString() + ')()');
  const view = await g.ev(([n, p]) => window.__pm.setup(n, p), [NIGHT, POWER]);
  await g.until(([k]) => { const a = window.__engine.game.scenes.play.geo.art(), d = (f) => f.ok || f.bad; return d(a.five[k]) && d(a.steps[k]) && d(a.palace) && d(a.down); }, 1500, [KIT]);
  await g.frames(30);
  console.log('view', JSON.stringify(view));
  const fire = POWER === 'fire', RX = view.rx;
  const call = (fn, ...a) => g.ev(`window.__pm.${fn}(...${JSON.stringify(a)})`);
  const spawnAt = () => call('spawn', KIT, SIDE);
  const waitPose = (pose, maxF) => g.until((a) => { const f = window.__pm.facts(); return f.pose === a && !f.hop && f.y >= 325.5 && f.x > 0 && f.x < 860; }, maxF, pose);
  const inRange = async (extra) => { // placed at his range, standing (a posed moment: state and place set by hand)
    await spawnAt(); const f = await call('facts');
    await g.ev(([x, ex]) => { const e = window.__pm.man(); e.stair = 0; e.pal = 0; e.rope = null; e.state = 'adv'; e.x = x; e.x0 = x; e.y = 326; e.gy = 326; e.vx = e.vy = 0; e.speed = 0; e.gt = 99; e.touchAt = window.__engine.game.scenes.play.state.now; e.hopping = false; e.f = -e.s; Object.assign(e, ex); return 1; }, [RX + SIDE * f.range, extra || {}]);
    await g.frames(4); // a placed man's first frames draw a red flash over the screen (seen in the picture, not in the play); let it pass before the picture
  };
  const moments = [];
  if (NIGHT === 6) {
    await spawnAt(); let nFirst = -1, nFoot = -1; // the flight, measured: frames to the first touchable frame and to the foot
    for (let i = 1; i < 400 && (nFirst < 0 || nFoot < 0); i++) { await g.frames(1); const f = await call('facts'); if (nFirst < 0 && !f.hid) nFirst = i; if (nFoot < 0 && f.state === 'adv') nFoot = i; }
    const run = (n) => async () => { await spawnAt(); await g.frames(n); };
    moments.push(['stair-top', 'at the top of the stair (frame 1 of the flight)', run(1)]);
    moments.push(['stair-mid', `mid-flight on the stair, untouchable (frame ${Math.round(nFirst / 2)})`, run(Math.round(nFirst / 2))]);
    moments.push(['stair-hidlast', `last frame still untouchable (frame ${nFirst - 1})`, run(nFirst - 1)]);
    moments.push(['stair-first', `first touchable frame of the flight (frame ${nFirst})`, run(nFirst)]);
    moments.push(['stair-last', `last frame of the flight on the stair (frame ${nFoot - 1})`, run(nFoot - 1)]);
    moments.push(['stair-foot', `resting at the stair's foot, first frame (frame ${nFoot})`, run(nFoot)]);
    for (const pose of ['walk', 'walk2', 'walk3']) moments.push([pose, `walking in on the floor, painting ${KIT}-${pose} (placed 330 from him by hand, then his own walk)`, async () => { await inRange({ speed: 100, gt: 0.15 }); await g.ev((x) => { const e = window.__pm.man(); e.x = x; e.x0 = x; e.wd = 0; }, RX + SIDE * 330); if (!(await waitPose(pose, 400))) throw new Error('never showed ' + pose); }]);
  } else {
    for (const pose of ['walk', 'walk2', 'walk3']) moments.push([pose, `walking in from the edge, painting ${KIT}-${pose}`, async () => { await spawnAt(); if (!(await waitPose(pose, 900))) throw new Error('never showed ' + pose); }]);
  }
  moments.push(['guard', 'standing in guard in his range (waiting out arrive.rest); placed by hand, touchAt = now so arrive.rest has not run out and he does not begin', async () => { await inRange(); }]);
  moments.push(['wind-early', 'wind-up, first part (10%: blade not yet in his swing); state set by hand', async () => { await inRange(); await g.ev(() => { const e = window.__pm.man(); e.state = 'tell'; e.wt = 0.85; e.st = 0.085; }); await g.frames(1); }]);
  moments.push(['wind-late', 'wind-up, late (70%: in his swing, steel meeting it parries); state set by hand', async () => { await inRange(); await g.ev(() => { const e = window.__pm.man(); e.state = 'tell'; e.wt = 0.85; e.st = 0.595; }); await g.frames(1); }]);
  moments.push(['strike', 'in his strike, before the blow lands (lands at 0.12 s; here 0.06 s); state set by hand', async () => { await inRange(); await g.ev(() => { const e = window.__pm.man(); e.state = 'strike'; e.st = 0.06; e.done = false; }); await g.frames(1); }]);
  moments.push(['after', 'after the blow (state recover, first frame; the strike ran out in the game)', async () => { await inRange(); await g.ev(() => { const e = window.__pm.man(); e.state = 'strike'; e.st = 0.29; e.done = true; }); if (!(await g.until(() => window.__pm.facts().state === 'recover', 6))) throw new Error('no recover'); }]);

  const results = {};
  for (const [name, label, setup] of moments) {
    if (ONLY && !ONLY.includes(name)) continue;
    const t0 = Date.now();
    await setup(); if (ENV.WAIT) await g.frames(+ENV.WAIT); if (ENV.DEBUG) console.log('after setup', name, JSON.stringify(await call('facts'))); await call('grab'); const facts = await call('facts'); const z = await call('snapshot');
    const probes = [];
    const gx0 = Math.ceil((z.bbox[0] - 14) / STEP) * STEP, gx1 = z.bbox[2] + 14, gy0 = Math.ceil((z.bbox[1] - 14) / STEP) * STEP, gy1 = z.bbox[3] + 14;
    let off = 0;
    for (let cy = gy0; cy <= gy1; cy += STEP) for (let cx = gx0; cx <= gx1; cx += STEP) for (const dir of ['H', 'V']) {
      const a = dir === 'H' ? [cx - LEN / 2, cy] : [cx, cy - LEN / 2], b = dir === 'H' ? [cx + LEN / 2, cy] : [cx, cy + LEN / 2];
      if (Math.min(a[0], b[0]) < 1 || Math.max(a[0], b[0]) > W - 1 || Math.min(a[1], b[1]) < 1 || Math.max(a[1], b[1]) > H - 1) { off++; continue; } // a thumb cannot touch off the screen
      probes.push({ dir, mid: [cx, cy], a, b });
    }
    const x0 = Math.max(2, z.bbox[0] - 30), x1 = Math.min(W - 2, z.bbox[2] + 30);
    for (const [nm, yy] of [['head', z.head[1]], ['chest', z.chest[1]], ['hip', z.body[1]], ['knee', facts.y - 40]]) {
      if (yy < 2 || yy > H - 2) continue;
      probes.push({ long: nm + ' L>R', dir: 'H', mid: [(x0 + x1) / 2, yy], a: [x0, yy], b: [x1, yy] }); probes.push({ long: nm + ' R>L', dir: 'H', mid: [(x0 + x1) / 2, yy], a: [x1, yy], b: [x0, yy] });
    }
    const cxm = z.body[0], cyc = z.chest[1], cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    probes.push({ long: 'diag down L>R', dir: 'D', mid: [cxm, cyc], a: [cl(cxm - 70, 2, W - 2), cl(cyc - 60, 2, H - 2)], b: [cl(cxm + 70, 2, W - 2), cl(cyc + 60, 2, H - 2)] });
    probes.push({ long: 'diag down R>L', dir: 'D', mid: [cxm, cyc], a: [cl(cxm + 70, 2, W - 2), cl(cyc - 60, 2, H - 2)], b: [cl(cxm - 70, 2, W - 2), cl(cyc + 60, 2, H - 2)] });
    probes.push({ long: 'overhead down', dir: 'V', mid: [cxm, cyc], a: [cxm, Math.max(2, z.bbox[1] - 10)], b: [cxm, Math.min(H - 2, z.bbox[3] + 5)] });
    await call('draw', false);
    const ins = await g.ev((pts) => window.__pm.insideAll(pts), probes.map((p) => p.mid));
    probes.forEach((p, i) => { p.in = ins[i]; });
    for (const p of probes) {
      p.res = await g.ev((o) => window.__pm.stroke(o), { a: p.a, b: p.b });
      if (p.res.pending) await g.frames(1);
      p.cat = classify(p, fire);
    }
    // the exposed follow-up: a blade bounce, then a body stroke begun d frames later (the halberd exposes him for 0.7 s = 42 frames)
    let expo = null;
    const bnc = probes.find((p) => p.cat === 'bounce' && !p.long), body = probes.find((p) => p.long === 'chest R>L'), body2 = probes.find((p) => p.long === 'chest L>R');
    if (bnc && body) {
      expo = [];
      const bp = await g.ev(([a, b]) => window.__pm.line(a, b, 10), [bnc.a, bnc.b]);
      for (const side of [body, body2]) {
        const kp = await g.ev(([a, b]) => window.__pm.line(a, b, 10), [side.a, side.b]);
        for (const d of [2, 20, 40, 46]) { const r = await g.ev(([b, k, d]) => window.__pm.expTest(b, k, d), [bp, kp, d]); expo.push({ delay: d, bounce: { a: bnc.a, b: bnc.b }, stroke: { name: side.long, a: side.a, b: side.b }, bounced: r.r1.exposures, expAtSecond: r.expAtSecond, second: r.r2.ignored ? 'ignored' : r.r2.dead ? 'killed' : r.r2.dis ? 'disarmed' : r.r2.exposures ? 'bounced' : 'nothing' }); }
      }
    }
    await call('draw', true); await g.frames(1);
    const shortP = probes.filter((p) => !p.long), inFig = shortP.filter((p) => p.in.body || p.in.pole || p.in.blade);
    const tally = (arr) => { const c = {}; for (const p of arr) c[p.cat] = (c[p.cat] || 0) + 1; return c; };
    const tFig = tally(inFig), nFig = inFig.length, nNothing = tFig.nothing_fig || 0, nUn = tFig.untouch || 0;
    const pct = (n) => (nFig ? Math.round((100 * n) / nFig) : 0);
    const named = (c) => Object.keys(c).filter((k) => k !== 'nothing_fig').map((k) => `${CATS[k].label.split(' (')[0]} ${c[k]}`).join(', ');
    const head = [`${KIT} night ${NIGHT} ${POWER.toUpperCase()} ${W}x${H}: ${shortP.length} short probes (${STEP}px grid, ${LEN}px strokes), ${nFig} with their centre inside painted body, pole or blade${off ? `, ${off} off screen` : ''}`,
      `inside: NOTHING ${nNothing} (${pct(nNothing)}%), untouchable ${nUn} (${pct(nUn)}%); ${named(tFig)}`,
      `man at x ${facts.x} y ${facts.y}, state ${facts.state}, painting ${facts.pose}, untouchable now: ${facts.hid}`];
    const side = probes.filter((p) => p.long).map((p) => `${p.long}: ${CATS[p.cat].label.split(' (')[0]}`);
    const url = await g.ev(([title, probes, cats, head, side, key]) => window.__pm.sheet(title, probes, cats, head, side, key), [`${TAG} · ${name}: ${label}`, probes.map((p) => ({ long: p.long, dir: p.dir, mid: p.mid, cat: p.cat })), CATS, head, side, name]);
    writeFileSync(join(OUT, `probe-${TAG}-${name}.png`), Buffer.from(url.split(',')[1], 'base64'));
    writeFileSync(join(OUT, `probe-${TAG}-${name}.json`), JSON.stringify({ tag: TAG, moment: name, label, man: KIT, night: NIGHT, power: POWER, size: [W, H], dpr: DPR, facts, zones: { hand: z.hand, pole: z.pole, blade: z.blade, bladeJudged: z.bladeJudged, bbox: z.bbox }, step: STEP, len: LEN, tally: tFig, nInFig: nFig, nShort: shortP.length, off, exposedFollowup: expo,
      probes: probes.map((p) => ({ dir: p.dir, long: p.long, mid: p.mid, a: p.a, b: p.b, cat: p.cat, in: p.in, meets: p.res.pre.meets, hid: p.res.pre.hid, minSd: +p.res.pre.minSd.toFixed(1), calls: p.res.calls })) }));
    results[name] = { facts: { x: facts.x, y: facts.y, state: facts.state, pose: facts.pose, hid: facts.hid }, nShort: shortP.length, nFig, tFig, long: Object.fromEntries(probes.filter((p) => p.long).map((p) => [p.long, p.cat])), expo: expo && expo.map((e) => `${e.stroke.name}@${e.delay}f(exp ${e.expAtSecond}): ${e.second}`), secs: (Date.now() - t0) / 1000 };
    console.log(name, JSON.stringify(results[name]));
    await call('release');
  }
  const cu = await g.ev(() => window.__pm.contact(1600, 3));
  writeFileSync(join(OUT, `probe-${TAG}-contact.png`), Buffer.from(cu.split(',')[1], 'base64'));
  writeFileSync(join(OUT, `probe-${TAG}-summary.json`), JSON.stringify(results, null, 1));
  t.ok('probe map written', true);
}
