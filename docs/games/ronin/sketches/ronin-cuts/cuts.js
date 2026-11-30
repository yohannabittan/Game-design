// Ronin cut-style sketch: three styles (A clean line, B crescent, C impact frame) x three beats.
const Q = new URLSearchParams(location.search), MODE = Q.get('m') || 'full', STY = Q.get('s') || 'A';
const NS = 0.155, KS = 0.25, BOX = 260, SSX = 3, GND = 328, FPSN = 20;
const ease = (u) => u * u * (3 - 2 * u);
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let Z = 1;
const layer = document.createElement('canvas'), lx = layer.getContext('2d');
function setZ(z) { Z = z; layer.width = W * z; layer.height = H * z; }
setZ(1);
const S = (p, m = 1, o = {}) => Object.assign({ p, m, bob: 0 }, o);

// ---------- ninjas ----------
const NK = { run1: { g: [340, 350], a: 165 }, run2: { g: [765, 228], a: -25 }, tell: { g: [328, 160], a: -30 }, strike: { g: [965, 355], a: 0 }, reel: { g: [320, 185], a: -125 } };
const KIMG = document.getElementById('n-kunai');
for (const k in NK) {
  const n = NK[k]; n.img = document.getElementById('n-' + k);
  const c = document.createElement('canvas'); c.width = n.img.naturalWidth; c.height = n.img.naturalHeight; const g = c.getContext('2d'); g.drawImage(n.img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  n.bc = [(x0 + x1) / 2, (y0 + y1) / 2]; n.hh = (y1 - y0) * NS;
}
const gy = (pose) => GND - NK[pose].hh / 2; // center y of a grounded ninja
const SPR = {};
function mkSprite(pose, flip) {
  const key = pose + flip; if (SPR[key]) return SPR[key];
  const n = NK[pose], c = document.createElement('canvas'); c.width = c.height = BOX * SSX; const g = c.getContext('2d');
  g.scale(SSX, SSX); g.translate(BOX / 2, BOX / 2); g.scale(flip * NS, NS); g.translate(-n.bc[0], -n.bc[1]); g.drawImage(n.img, 0, 0);
  g.save(); g.translate(n.g[0], n.g[1]); g.rotate(rad(n.a)); g.scale(KS, KS); g.drawImage(KIMG, -320, -256); g.restore();
  return (SPR[key] = c);
}
function variant(spr, fn) { const c = document.createElement('canvas'); c.width = spr.width; c.height = spr.height; const g = c.getContext('2d'); g.drawImage(spr, 0, 0); g.globalCompositeOperation = 'source-atop'; fn(g); return c; }

// ---------- strokes: sampled paths with tangents ----------
function sampleStroke(ctrl, bow) { // ctrl: 2 points (straight, with a bow) or many (catmull-rom)
  const P = [];
  if (ctrl.length === 2) { const [a, b] = ctrl, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; for (let i = 0; i <= 60; i++) { const u = i / 60, w = bow * 4 * u * (1 - u); P.push([a[0] + dx * u + nx * w, a[1] + dy * u + ny * w]); } }
  else { const q = ctrl; for (let s = 0; s < q.length - 1; s++) { const p0 = q[Math.max(0, s - 1)], p1 = q[s], p2 = q[s + 1], p3 = q[Math.min(q.length - 1, s + 2)]; for (let i = 0; i < 20; i++) { const t = i / 20, t2 = t * t, t3 = t2 * t; P.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); } } P.push(q[q.length - 1].slice()); }
  const T = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; });
  const Ls = [0]; for (let i = 1; i < P.length; i++) Ls.push(Ls[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const tot = Ls[Ls.length - 1]; return { P, T, Ls, tot, u: Ls.map((l) => l / tot) };
}
const at = (s, i) => ({ p: s.P[i], t: s.T[i], n: [-s.T[i][1], s.T[i][0]] });
function nearest(s, c) { let bi = 0, bd = 1e9; s.P.forEach((p, i) => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]); if (d < bd) { bd = d; bi = i; } }); return bi; }
function polyline(o, pts) { o.beginPath(); pts.forEach((p, i) => (i ? o.lineTo(p[0], p[1]) : o.moveTo(p[0], p[1]))); }
function extended(s, ext) { const a = s.P[0], b = s.P[s.P.length - 1], ta = s.T[0], tb = s.T[s.T.length - 1]; return [[a[0] - ta[0] * ext, a[1] - ta[1] * ext], ...s.P, [b[0] + tb[0] * ext, b[1] + tb[1] * ext]]; }

// ---------- the beats ----------
const POST = { A: 40, B: 32, C: 30 };
const CFG = { A: { H: 3, hn: 7, mv: 7 }, B: { H: 4, hn: 4, mv: 4 }, C: { H: 4, hn: 4, mv: 4 } };
const B = [null, null, null];
// beat 1: a ninja runs in from the right; a diagonal stroke kills him
{ const X = 560, Y = gy('run1'), c = [X, Y - 5], d = [Math.cos(rad(40)), Math.sin(rad(40))], L = 95;
  B[0] = { name: '1  runs in, diagonal cut', tk: 18, stroke: sampleStroke([[c[0] - d[0] * L, c[1] - d[1] * L], [c[0] + d[0] * L, c[1] + d[1] * L]], 14),
    ninjas: [{ kt: 18, X, Y, flip: -1, pose: 'run1', c, pos: (s) => { const tau = 18 - s, ph = Math.floor(tau / 2) % 2; return { pose: ph ? 'run2' : 'run1', X: X + 20 * tau, Y: ph ? gy('run2') : Y, flip: -1 }; } }] }; }
// beat 2: a ninja leaps in from the left; a rising stroke cuts him out of the air
{ const X = 332, Y = 128, c = [X, Y], d = [-Math.cos(rad(50)), -Math.sin(rad(50))], L = 95;
  B[1] = { name: '2  leaps, rising cut', tk: 14, stroke: sampleStroke([[c[0] - d[0] * L, c[1] - d[1] * L], [c[0] + d[0] * L, c[1] + d[1] * L]], 14),
    ninjas: [{ kt: 14, X, Y, flip: 1, pose: 'strike', c, pos: (s) => { const tau = 14 - s; return { pose: 'strike', X: X - 27 * tau, Y: 120 + 0.75 * (tau - 3) * (tau - 3), flip: 1 }; } }] }; }
// beat 3: bullet time, three ninjas frozen mid-attack, one curving stroke, then the replay
{ const cs = [[590, gy('tell')], [695, 215], [790, 168]], poses = ['tell', 'strike', 'run2'];
  const s3 = sampleStroke([[520, 300], cs[0], cs[1], cs[2], [880, 188]]);
  const simN = (t) => (t <= 26 ? 0.2 * t : 5.2 + (t - 26));
  B[2] = { name: '3  bullet time, one stroke', tk: 31, stroke: s3, bullet: true,
    ninjas: cs.map((c, i) => ({ kt: 31 + (STY === 'C' ? 0 : i), X: c[0], Y: c[1], flip: -1, pose: poses[i], c: c.slice(), pos: (s, t) => { const sk = simN(31 + (STY === 'C' ? 0 : i)), q = Math.min(simN(t), sk); return { pose: poses[i], X: c[0] - (i === 1 ? 9 : 6) * (q - sk), Y: c[1] - (i === 1 ? 3 : i === 2 ? -1 : 0) * (q - sk), flip: -1 }; } })) };
  B[2].simN = simN; }
const blen = (s, b) => B[b].tk + POST[s];
const offs = (s) => [0, blen(s, 0), blen(s, 0) + blen(s, 1)];
const totalFrames = (s) => offs(s)[2] + blen(s, 2);

// ---------- kills (the split of one painted ninja along one stroke line) ----------
const KILLS = {};
function halfPoly(K, s) { const [cx_, cy_] = K.c, d = K.d, n = [-d[1] * s, d[0] * s], R = 600; return [[cx_ - d[0] * R, cy_ - d[1] * R], [cx_ + d[0] * R, cy_ + d[1] * R], [cx_ + d[0] * R + n[0] * R, cy_ + d[1] * R + n[1] * R], [cx_ - d[0] * R + n[0] * R, cy_ - d[1] * R + n[1] * R]]; }
function clipPoly(o, poly) { polyline(o, poly); o.closePath(); o.clip(); }
function mkKill(style, b, i) {
  const key = style + b + i; if (KILLS[key]) return KILLS[key];
  const N = B[b].ninjas[i], st = B[b].stroke, idx = nearest(st, N.c), tg = st.T[idx];
  const K = { N, c: N.c, d: tg, n: [-tg[1], tg[0]], flip: N.flip, pose: N.pose, X: N.X, Y: N.Y, style, rng: mkRng(7 + b * 13 + i * 5), half: {} };
  K.plain = mkSprite(N.pose, N.flip);
  const ox = N.X - BOX / 2, oy = N.Y - BOX / 2, W3 = K.plain.width, lineIn = (g, w, col) => { g.strokeStyle = col; g.lineWidth = w * SSX; g.lineCap = 'butt'; g.beginPath(); g.moveTo((K.c[0] - K.d[0] * 300 - ox) * SSX, (K.c[1] - K.d[1] * 300 - oy) * SSX); g.lineTo((K.c[0] + K.d[0] * 300 - ox) * SSX, (K.c[1] + K.d[1] * 300 - oy) * SSX); g.stroke(); };
  if (style === 'A') K.edge = variant(K.plain, (g) => { lineIn(g, 3.4, 'rgba(255,240,232,0.35)'); lineIn(g, 1.5, '#fffaf5'); });
  if (style === 'C') { K.white = variant(K.plain, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W3, W3); }); }
  for (const s of [1, -1]) { // each half: centroid and lowest points
    const poly = halfPoly(K, s), c = document.createElement('canvas'); c.width = c.height = W3; const g = c.getContext('2d');
    g.save(); polyline(g, poly.map((p) => [(p[0] - ox) * SSX, (p[1] - oy) * SSX])); g.closePath(); g.clip(); g.drawImage(K.plain, 0, 0); g.restore();
    const d = g.getImageData(0, 0, W3, W3).data; let sx = 0, sy = 0, cnt = 0; const low = {};
    for (let y = 0; y < W3; y += 2) for (let x = 0; x < W3; x += 2) if (d[(y * W3 + x) * 4 + 3] > 100) { sx += x; sy += y; cnt++; const col = x >> 3; if (low[col] == null || y > low[col][1]) low[col] = [x, y]; }
    const toS = (p) => [ox + p[0] / SSX, oy + p[1] / SSX];
    K.half[s] = { poly, g: toS([sx / cnt, sy / cnt]), pts: Object.values(low).map(toS), area: cnt };
  }
  // cosmetic spray (seeded)
  const r = K.rng, away = Math.sign(K.c[0] - AX) || 1; K.away = away; K.da = K.d[0] * away >= 0 ? K.d : [-K.d[0], -K.d[1]];
  K.drops = []; for (let q = 0; q < 6; q++) { const sg = q % 2 ? 1 : -1, ang = Math.atan2(K.da[1], K.da[0]) + sg * (0.25 + r() * 1.0) - 0.25, sp = 5 + r() * 6.5; K.drops.push({ v: [Math.cos(ang) * sp, Math.sin(ang) * sp - 2.5], r: 4.2 + r() * 4.2 }); }
  K.specks = []; for (let q = 0; q < 4; q++) { const ang = Math.atan2(K.da[1], K.da[0]) + (r() - 0.5) * 1.6, sp = 2 + r() * 3; K.specks.push({ v: [Math.cos(ang) * sp, Math.sin(ang) * sp - 1.5], r: 1.1 + r() * 0.8 }); }
  K.fan = []; for (let q = 0; q < 9; q++) K.fan.push({ a: Math.atan2(K.da[1], K.da[0]) + (q - 4) * 0.13 + (r() - 0.5) * 0.06, L: 22 + r() * 30 });
  // half motion, by style
  K.sim = {};
  for (const s of [1, -1]) {
    const H = K.half[s], nv = [K.n[0] * s, K.n[1] * s], upper = nv[1] < 0;
    let vx, vy, w, g_, fr = 1, acc = null;
    if (style === 'A') { vx = -s * K.d[0] * 2.6 + nv[0] * 0.9 + away * 0.5; vy = -s * K.d[1] * 2.6 + nv[1] * 0.9; w = -away * s * 0.03; g_ = 0.62; acc = [-s * K.d[0] * 0.3, -s * K.d[1] * 0.3, 8]; fr = 0.94; }
    else if (style === 'B') { vx = away * (upper ? 8 : 4.5) + nv[0] * 1.5; vy = ((upper ? -6.5 : -3) + nv[1] * 1.5 + K.da[1] * 1.5) * (K.Y < 250 ? 0.35 : 1); w = away * (upper ? 0.16 : 0.07); g_ = 0.85; fr = 0.97; }
    else { vx = nv[0] * 1.5 + away * 1.4; vy = nv[1] * 1.2 - 0.5; w = away * s * 0.045; g_ = 0.8; fr = 0.97; }
    const out = []; let ox2 = style === 'C' ? nv[0] * 3.5 : 0, oy2 = style === 'C' ? nv[1] * 3.5 : 0, th = 0; const GR = GND + 4;
    for (let j = 0; j < 90; j++) {
      out.push({ ox: ox2, oy: oy2, th });
      if (acc && j < acc[2]) { vx += acc[0]; vy += acc[1]; }
      vx *= fr; vy += g_; ox2 += vx; oy2 += vy; th += w;
      const c = Math.cos(th), sn = Math.sin(th); let mx = -1e9; for (const p of H.pts) { const rx = p[0] - H.g[0], ry = p[1] - H.g[1], y = H.g[1] + ry * c + rx * sn + oy2; if (y > mx) mx = y; }
      if (mx > GR) { oy2 -= mx - GR; if (vy > 1.2) vy = -vy * 0.22; else vy = 0; vx *= 0.6; w *= 0.5; }
    }
    K.sim[s] = out;
  }
  return (KILLS[key] = K);
}
const fadeOf = (style, j) => { const a = { A: [26, 38], B: [14, 26], C: [14, 26] }[style]; return j < a[0] ? 1 : Math.max(0, 1 - (j - a[0]) / (a[1] - a[0])); };

// ---------- frame descriptions ----------
function locate(style, n) { const o = offs(style); const b = n >= o[2] ? 2 : n >= o[1] ? 1 : 0; return { b, t: n - o[b] }; }
function simTime(style, b, t, ninja) { const tk = B[b].tk, H = ninja ? CFG[style].hn : CFG[style].H; return t < tk ? t : t < tk + H ? tk : t - H + (ninja ? H - H : 0); }
function roninAt(style, b, t) {
  const tk = B[b].tk, r = simTime(style, b, t, false) - tk; let p, m = 1, tr = 0;
  if (b === 0) { p = r < -6 ? 'ready' : r < 0 ? 'windup' : r < 4 ? 'down' : r < 12 ? 'follow' : 'ready'; tr = (p === 'down' || (p === 'follow' && r < 8)) ? 1 : 0; }
  else if (b === 1) { m = -1; p = r < 0 ? 'ready' : r < 9 ? 'up' : 'ready'; tr = p === 'up' && r < 6 ? 1 : 0; }
  else { p = r < 0 ? 'ready' : r < 9 ? 'across' : 'ready'; tr = p === 'across' && r < 6 ? 1 : 0; }
  return { st: S(p, m), tr };
}
function descAt(style, n) {
  const { b, t } = locate(style, n), tk = B[b].tk, C = CFG[style], R = roninAt(style, b, t);
  let dark = 0, sp = 1;
  if (b === 2) { dark = t < 29 ? ease(Math.min(1, t / 5)) : t === 29 ? 0.5 : 0; sp = t <= 29 ? 0.2 : 1; }
  if (t >= tk && t < tk + C.H) sp = 0.15;
  return { b, t, k: t - tk, st: R.st, tr: R.tr, dark, sp };
}
const CACHE = {};
function prep(style) {
  if (CACHE[style]) return CACHE[style];
  const TL = []; for (let n = 0; n < totalFrames(style); n++) TL.push(descAt(style, n));
  TL.forEach((f, i) => { const p = TL[i - 1]; f.sm = null; if (p && (p.st.p !== f.st.p || p.st.m !== f.st.m)) { f.smear = p.st; f.sa = 1; } });
  for (let i = 0; i < TL.length; i++) TL[i].bob = 0;
  TL.forEach((f, i) => { if (f.st.p === 'ready') f.st.bob = 0.006 * Math.sin(i * 2 * Math.PI / 54); });
  return (CACHE[style] = { TL, SIM: simulate(TL.map((f) => ({ st: f.st, sp: f.sp }))) });
}
const infoOf = (st) => { const g = geom(st); return { tip: g.tip, mid: [g.T[0] + g.u[0] * g.bl * 0.55, g.T[1] + g.u[1] * g.bl * 0.55], a: g.a, T: g.T, vis: true }; };

// ---------- drawing ----------
function drawRonin(o, TL, SIM, n, white) {
  const fr = TL[n], st = fr.st, S1 = SIM[n];
  if (white) { // whole ronin as a white shape
    lx.setTransform(Z, 0, 0, Z, 0, 0); lx.clearRect(0, 0, W, H); cx = lx; clothDraw(lx, S1); figureLayer(lx, st, 1);
    if (fr.tr) { const tips = []; for (let k = Math.max(0, n - 5); k <= n; k++) if (TL[k].tr) tips.push(infoOf(TL[k].st)); if (tips.length > 1) trailDraw(lx, tips, 1); }
    lx.globalCompositeOperation = 'source-in'; lx.fillStyle = '#fff'; lx.fillRect(0, 0, W, H); lx.globalCompositeOperation = 'source-over';
    o.drawImage(layer, 0, 0, W, H); return;
  }
  clothDraw(o, S1);
  if (fr.smear) {
    lx.setTransform(Z, 0, 0, Z, 0, 0); lx.clearRect(0, 0, W, H); figureLayer(lx, fr.smear, 1); o.save(); o.globalAlpha = 0.5 * fr.sa; o.drawImage(layer, 0, 0, W, H); o.restore();
    const a = infoOf(fr.smear), b = infoOf(st); if (POSE[st.p].M === undefined) { let d = Math.abs(b.a - a.a); d = Math.min(d, 2 * Math.PI - d); if (d > 0.35 && d < 3.1) fanDraw(o, a.a, b.a, b.T, fr.sa); }
    lx.clearRect(0, 0, W, H); figureLayer(lx, st, 1); o.save(); o.globalAlpha = 0.85; o.drawImage(layer, 0, 0, W, H); o.restore();
  } else figureLayer(o, st, 1);
  if (fr.tr) { const tips = []; for (let k = Math.max(0, n - 5); k <= n; k++) if (TL[k].tr) tips.push(infoOf(TL[k].st)); if (tips.length > 1) trailDraw(o, tips, fr.sp < 0.5 ? 0.7 : 1); }
}
function drawHalves(o, K, kk, style, white) {
  const C = CFG[style], j = kk - C.mv;
  for (const s of [1, -1]) {
    const H = K.half[s]; let st;
    if (style === 'C') st = K.sim[s][Math.max(0, j)]; else st = j < 0 ? { ox: 0, oy: 0, th: 0 } : K.sim[s][Math.min(89, j)];
    const al = j < 0 ? 1 : fadeOf(style, j); if (al <= 0) continue;
    const spr = white ? K.white : (style === 'A' ? (j < 7 ? K.edge : K.plain) : K.plain);
    o.save(); o.globalAlpha = al; o.translate(H.g[0] + st.ox, H.g[1] + st.oy); o.rotate(st.th); o.translate(-H.g[0], -H.g[1]);
    clipPoly(o, H.poly); o.drawImage(spr, K.X - BOX / 2, K.Y - BOX / 2, BOX, BOX); o.restore();
  }
}
function drawNinjas(o, style, b, t, white) {
  B[b].ninjas.forEach((N, i) => {
    const kk = t - N.kt, ps = N.pos(simTime(style, b, t, true), t);
    if (kk < 0 || (style === 'C' && kk < 1 && false)) { const spr = mkSprite(ps.pose, ps.flip); const w = white ? variant(spr, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, spr.width, spr.height); }) : spr; o.drawImage(w, ps.X - BOX / 2, ps.Y - BOX / 2, BOX, BOX); return; }
    const K = mkKill(style, b, i);
    if (style === 'A' && kk < CFG.A.mv) { o.drawImage(kk < 2 ? K.plain : K.edge, K.X - BOX / 2, K.Y - BOX / 2, BOX, BOX); return; }
    if (style === 'B' && kk < CFG.B.mv) { o.drawImage(K.plain, K.X - BOX / 2, K.Y - BOX / 2, BOX, BOX); return; }
    if (style === 'C' && kk < 1) { o.drawImage(white ? K.white : K.plain, K.X - BOX / 2, K.Y - BOX / 2, BOX, BOX); return; }
    drawHalves(o, K, kk, style, white);
  });
}
function strokeOverlay(o, b, t) { // the finger's stroke in bullet time (shared by every style)
  const st = B[b].stroke; if (!B[b].bullet) return;
  const prog = t < 8 ? 0 : ease(Math.min(1, (t - 8) / 16)), al = t <= 29 ? 1 : t === 30 ? 0.35 : 0; if (prog <= 0 || al <= 0) return;
  const n = Math.max(2, Math.round(prog * (st.P.length - 1))), pts = st.P.slice(0, n + 1);
  o.save(); o.lineCap = 'round'; o.lineJoin = 'round';
  polyline(o, pts); o.strokeStyle = `rgba(255,70,80,${0.4 * al})`; o.lineWidth = 7; o.stroke();
  polyline(o, pts); o.strokeStyle = `rgba(253,240,225,${0.95 * al})`; o.lineWidth = 2; o.stroke();
  B[b].ninjas.forEach((N) => { const idx = nearest(st, N.c); if (idx <= n) { o.globalAlpha = al; o.strokeStyle = '#fdf0e1'; o.lineWidth = 1.3; o.beginPath(); o.arc(N.c[0], N.c[1], 9, 0, 7); o.stroke(); o.fillStyle = '#ff3340'; o.beginPath(); o.arc(N.c[0], N.c[1], 3.2, 0, 7); o.fill(); } });
  o.restore();
}

// ---------- style effects ----------
function fxA(o, b, k) {
  const st = B[b].stroke, ext = extended(st, 14);
  if (k >= 0 && k < 2) { const a = k === 0 ? 1 : 0.55; o.save(); o.lineCap = 'round'; polyline(o, ext); o.strokeStyle = `rgba(255,236,226,${0.28 * a})`; o.lineWidth = 4.5; o.stroke(); polyline(o, ext); o.strokeStyle = `rgba(255,255,255,${a})`; o.lineWidth = 1.6; o.stroke(); o.restore(); }
  B[b].ninjas.forEach((N, i) => { // the fan of red as he comes apart
    const K = mkKill('A', b, i), j = t_ - N.kt - CFG.A.mv; if (j < 0 || j > 7) return;
    o.save(); const al = 1 - j / 8; K.fan.forEach((f) => { const r0 = 5 + j * 6, r1 = r0 + f.L * Math.min(1, (j + 1) / 2.5), ca = Math.cos(f.a), sa = Math.sin(f.a), w = 3.4 * (1 - j / 10);
      o.beginPath(); o.moveTo(K.c[0] + ca * r0 - sa * w, K.c[1] + sa * r0 + ca * w); o.lineTo(K.c[0] + ca * r1, K.c[1] + sa * r1); o.lineTo(K.c[0] + ca * r0 + sa * w, K.c[1] + sa * r0 - ca * w); o.closePath();
      o.globalAlpha = al; o.fillStyle = '#ff2a3a'; o.fill(); o.strokeStyle = 'rgba(255,236,224,0.8)'; o.lineWidth = 0.7; o.stroke(); }); o.restore();
  });
}
function fxB(o, b, k) {
  const st = B[b].stroke, nP = st.P.length, long_ = st.tot > 300, W0 = long_ ? 30 : 25;
  if (k >= 0 && k < 7) {
    const sweep = long_ ? 3 : 2, u1 = Math.min(1, (k + 1) / sweep), u0 = Math.max(0, (k - 2) / 5) * 0.85, al = 1 - Math.max(0, k - 1) / 6, wk = 1 - 0.45 * Math.max(0, k - 1) / 6;
    const i0 = Math.floor(u0 * (nP - 1)), i1 = Math.round(u1 * (nP - 1)); if (i1 > i0 + 1) {
      const edge = (fa, fb) => { const A = [], Bq = []; for (let i = i0; i <= i1; i++) { const u = st.u[i], w = W0 * wk * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0) ))), 0.75), q = at(st, i); A.push([q.p[0] + q.n[0] * w * fa, q.p[1] + q.n[1] * w * fa]); Bq.push([q.p[0] - q.n[0] * w * fb, q.p[1] - q.n[1] * w * fb]); } return [...A, ...Bq.reverse()]; };
      o.save(); o.globalAlpha = al; o.lineJoin = 'round';
      polyline(o, edge(0.9, 0.12)); o.closePath(); o.fillStyle = '#ff2a3a'; o.shadowColor = 'rgba(255,40,50,0.9)'; o.shadowBlur = 14; o.fill(); o.shadowBlur = 0; o.strokeStyle = '#3a0610'; o.lineWidth = 1.2; o.stroke();
      polyline(o, edge(0.5, 0.1)); o.closePath(); o.fillStyle = '#fffaf2'; o.fill(); o.restore();
    }
  }
  B[b].ninjas.forEach((N, i) => {
    const K = mkKill('B', b, i), j = t_ - N.kt - CFG.B.mv + 1; if (j < 0) return;
    o.save(); o.lineJoin = 'round';
    K.drops.forEach((d) => { if (j > 18) return; const x = K.c[0] + d.v[0] * j, y = K.c[1] + d.v[1] * j + 0.5 * 0.6 * j * j, sz = d.r * (1 - j / 26), vl = Math.hypot(d.v[0], d.v[1] + 0.6 * j), ux = d.v[0] / vl, uy = (d.v[1] + 0.6 * j) / vl;
      if (y > GND + 8) return; const ph = Math.atan2(uy, ux), tx = x - ux * sz * 3.6, ty = y - uy * sz * 3.6;
      o.beginPath(); o.moveTo(tx, ty); o.quadraticCurveTo(x - ux * sz * 1.6 - uy * sz * 1.0, y - uy * sz * 1.6 + ux * sz * 1.0, x - uy * sz, y + ux * sz); o.arc(x, y, sz, ph + Math.PI / 2, ph - Math.PI / 2, true); o.quadraticCurveTo(x - ux * sz * 1.6 + uy * sz * 1.0, y - uy * sz * 1.6 - ux * sz * 1.0, tx, ty); o.closePath(); o.fillStyle = '#e8182b'; o.fill(); o.strokeStyle = '#fff0e4'; o.lineWidth = 1.4; o.stroke(); });
    // one long streak
    if (j <= 9) { const da = K.da, ang = Math.atan2(da[1], da[0]) - 0.55 * K.away, dir = [Math.cos(ang), Math.sin(ang)], p0 = K.c, p1 = [K.c[0] + dir[0] * 80, K.c[1] + dir[1] * 80 - 10], p2 = [K.c[0] + dir[0] * 150, K.c[1] + dir[1] * 150 + 34];
      const t1 = Math.min(1, (j + 1) / 2.5), t0 = Math.max(0, (j - 2) / 7), pts = [], L = [], R = []; for (let q = 0; q <= 14; q++) { const u = t0 + (t1 - t0) * q / 14, a = (1 - u) * (1 - u), bq = 2 * u * (1 - u), cc = u * u; pts.push([a * p0[0] + bq * p1[0] + cc * p2[0], a * p0[1] + bq * p1[1] + cc * p2[1]]); }
      pts.forEach((p, q) => { const a = pts[Math.max(0, q - 1)], c2 = pts[Math.min(pts.length - 1, q + 1)], dl = Math.hypot(c2[0] - a[0], c2[1] - a[1]) || 1, nx = -(c2[1] - a[1]) / dl, ny = (c2[0] - a[0]) / dl, w = 5 * Math.sin(Math.PI * q / 14) * (1 - 0.5 * t0); L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]); });
      polyline(o, [...L, ...R.reverse()]); o.closePath(); o.fillStyle = '#e8182b'; o.fill(); o.strokeStyle = '#fff0e4'; o.lineWidth = 1.2; o.stroke(); }
    o.restore();
  });
}
function slashC(o, b, w) { // the red slash across the whole stage, thick in the middle, sharp at the screen edges
  const st = B[b].stroke, ext = extended(st, 900), A = [], Bq = [], m = ext.length, cum = [0];
  for (let i = 1; i < m; i++) cum.push(cum[i - 1] + Math.hypot(ext[i][0] - ext[i - 1][0], ext[i][1] - ext[i - 1][1]));
  const tot = cum[m - 1], mid = (cum[1] + cum[m - 2]) / 2;
  ext.forEach((p, i) => { const a = ext[Math.max(0, i - 1)], c = ext[Math.min(m - 1, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, tx = (c[0] - a[0]) / d, ty = (c[1] - a[1]) / d, u = Math.abs(cum[i] - mid) / (tot / 2), ww = w * Math.pow(Math.max(0, 1 - u), 0.7);
    A.push([p[0] - ty * ww / 2, p[1] + tx * ww / 2]); Bq.push([p[0] + ty * ww / 2, p[1] - tx * ww / 2]); });
  o.save(); polyline(o, [...A, ...Bq.reverse()]); o.closePath(); o.fillStyle = '#e8101e'; o.fill(); o.restore();
}
function impactC(o, TL, SIM, n, d) {
  o.fillStyle = '#000'; o.fillRect(-10, -10, W + 20, H + 20); o.fillStyle = '#fff'; o.fillRect(0, GND + 1, W, 2.5);
  drawRonin(o, TL, SIM, n, true); drawNinjas(o, 'C', d.b, d.t, true);
  const w = d.k === 0 ? 30 : 18; slashC(o, d.b, w);
}
function fxC(o, b, k) {
  B[b].ninjas.forEach((N, i) => { const K = mkKill('C', b, i), j = k - CFG.C.mv + 1; if (j < 0 || j > 12) return; o.save(); K.specks.forEach((s) => { const x = K.c[0] + s.v[0] * j, y = K.c[1] + s.v[1] * j + 0.3 * j * j; o.globalAlpha = 1 - j / 13; o.fillStyle = '#fdf0e1'; o.beginPath(); o.arc(x, y, s.r, 0, 7); o.fill(); }); o.restore(); });
}
const LABEL = { A: 'A   THE CLEAN LINE', B: 'B   THE CRESCENT', C: 'C   THE IMPACT FRAME' };
function caption(o, style, b) {
  o.setTransform(1, 0, 0, 1, 0, 0); o.font = '600 13px sans-serif'; const t1 = LABEL[style], t2 = B[b].name, w1 = o.measureText(t1).width + 16, w2 = o.measureText(t2).width + 16, cw = o.canvas.width, ch = o.canvas.height;
  o.fillStyle = 'rgba(0,0,0,0.62)'; o.fillRect(8, ch - 30, w1, 22); o.fillRect(cw - 8 - w2, ch - 30, w2, 22); o.fillStyle = '#fff'; o.fillText(t1, 16, ch - 14); o.fillStyle = '#fdf0e1'; o.fillText(t2, cw - 16 - w2 + 8, ch - 14);
}
let t_ = 0;
function drawFrame(o, style, n) {
  const { TL, SIM } = prep(style), d = TL[n], b = d.b; t_ = d.t; const C = CFG[style];
  if (style === 'C' && d.k >= 0 && d.k < 2) { impactC(o, TL, SIM, n, d); return; }
  o.save();
  if (style === 'B' && d.k >= 0 && d.k < 5) { const a = 3 * (1 - d.k / 5); o.translate((d.k % 2 ? -1 : 1) * a, (d.k % 2 ? 1 : -1) * a * 0.5); }
  cx = o; world();
  if (d.dark > 0) { o.fillStyle = `rgba(70,0,10,${0.9 * d.dark})`; o.fillRect(0, 0, W, H); }
  drawRonin(o, TL, SIM, n, false); cx = o;
  drawNinjas(o, style, b, d.t, false);
  if (style === 'A') fxA(o, b, d.k); if (style === 'B') fxB(o, b, d.k); if (style === 'C') fxC(o, b, d.k);
  strokeOverlay(o, b, d.t);
  o.restore();
}
const frameAt = (o, style, n) => { drawFrame(o, style, n); };

// ---------- modes ----------
function renderFull(style, n) { setZ(1); cv.width = W; cv.height = H; ctx.setTransform(1, 0, 0, 1, 0, 0); drawFrame(ctx, style, n); caption(ctx, style, locate(style, n).b); }
function renderCrop(style, n, x0, y0, cw, ch, z) { setZ(z); cv.width = cw * z; cv.height = ch * z; ctx.setTransform(z, 0, 0, z, -x0 * z, -y0 * z); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, cw, ch); ctx.clip(); drawFrame(ctx, style, n); ctx.restore(); caption(ctx, style, locate(style, n).b); }
if (MODE === 'full') { window.FRAMES = totalFrames(STY); window.renderFrame = (n) => renderFull(STY, n); }
if (MODE === 'close') { // beat 1, three styles one after another, half speed, 2x
  const SL = ['A', 'B', 'C'], per = 30, lead = 6; window.FRAMES = per * 3;
  window.renderFrame = (n) => { const style = SL[Math.floor(n / per)], t = B[0].tk - lead + (n % per); renderCrop(style, t, 372, 128, 408, 232, 2); };
}
if (MODE === 'sheet') { window.FRAMES = 3; const SL = ['A', 'B', 'C'], pk = { A: 4, B: 1, C: 0 };
  window.renderFrame = (n) => { const style = SL[n]; renderCrop(style, B[0].tk + pk[style], 395, 95, 360, 290, 1.5); };
}
if (MODE === 'one') { window.FRAMES = 1; window.renderFrame = () => { const n = +Q.get('n'); renderFull(STY, n); }; }
