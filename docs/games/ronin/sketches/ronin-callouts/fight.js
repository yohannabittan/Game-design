// The scripted fight: seven beats, 28 frames each at 20 fps. Same for every style; only the call-outs and the chain differ.
const FPS = 20, BEAT = 28, TK = 12, LEAD = 6, NB = 7, TOTAL = LEAD + NB * BEAT + 24;
const NS = 0.155, KS = 0.25, BOX = 260, SSX = 2, GND = 328;
const NK = { run1: { g: [340, 350], a: 165 }, run2: { g: [765, 228], a: -25 }, tell: { g: [328, 160], a: -30 }, strike: { g: [965, 355], a: 0 }, reel: { g: [320, 185], a: -125 } };
const KIMG = document.getElementById('n-kunai');
for (const k in NK) {
  const n = NK[k]; n.img = document.getElementById('n-' + k);
  const c = document.createElement('canvas'); c.width = n.img.naturalWidth; c.height = n.img.naturalHeight; const g = c.getContext('2d'); g.drawImage(n.img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  n.bc = [(x0 + x1) / 2, (y0 + y1) / 2]; n.hh = (y1 - y0) * NS;
}
const gy = (pose) => GND - NK[pose].hh / 2;
const SPR = {};
function mkSprite(pose, flip, noK) {
  const key = pose + flip + (noK ? 'n' : ''); if (SPR[key]) return SPR[key];
  const n = NK[pose], c = document.createElement('canvas'); c.width = c.height = BOX * SSX; const g = c.getContext('2d');
  g.scale(SSX, SSX); g.translate(BOX / 2, BOX / 2); g.scale(flip * NS, NS); g.translate(-n.bc[0], -n.bc[1]); g.drawImage(n.img, 0, 0);
  if (!noK) { g.save(); g.translate(n.g[0], n.g[1]); g.rotate(rad(n.a)); g.scale(KS, KS); g.drawImage(KIMG, -320, -256); g.restore(); }
  return (SPR[key] = c);
}
const handOf = (pose, flip, X, Y) => [X + flip * NS * (NK[pose].g[0] - NK[pose].bc[0]), Y + NS * (NK[pose].g[1] - NK[pose].bc[1])];
function drawKunai(o, x, y, flip, aDeg, spin, al = 1) { o.save(); o.globalAlpha = al; o.translate(x, y); o.rotate(spin); o.scale(flip * NS, NS); o.rotate(rad(aDeg)); o.scale(KS, KS); o.drawImage(KIMG, -320, -256); o.restore(); }
function drawSpr(o, spr, X, Y, al = 1) { o.save(); o.globalAlpha = al; o.drawImage(spr, X - BOX / 2, Y - BOX / 2, BOX, BOX); o.restore(); }
const ease3 = (u) => u * u * (3 - 2 * u), cl01 = (u) => Math.max(0, Math.min(1, u));
const nrm = (d) => [-d[1], d[0]];

// ---------- the seven beats ----------
// side +1: ninja on the right, ronin faces right. kind drives the ninja's script and the call-out.
const BT = [
  { kind: 'graze', side: 1, pose: ['down', 'follow'], word: 'graze' },
  { kind: 'clean', side: -1, pose: ['down', 'follow'], word: 'clean' },
  { kind: 'neck', side: 1, pose: ['across'], word: 'neck' },
  { kind: 'parry', side: -1, pose: ['across'], word: 'parry' },
  { kind: 'deflect', side: 1, pose: ['across'], word: 'deflect' },
  { kind: 'disarm', side: -1, pose: ['up'], word: 'disarm' },
  { kind: 'hit', side: 1, pose: ['exposed'], word: null },
];
const bs = (b) => LEAD + b * BEAT, fk = (b) => bs(b) + TK; // frame of contact
const where = (n) => { if (n < LEAD) return { b: -1, t: n }; const b = Math.min(NB, Math.floor((n - LEAD) / BEAT)); return { b, t: n - bs(b) }; };

// ---------- ronin timeline ----------
const RST = (p, m, o) => Object.assign({ p, m, bob: 0 }, o || {});
function roninState(n) {
  const { b, t } = where(n); if (b < 0 || b >= NB) return { st: RST('ready', b < 0 ? 1 : BT[NB - 1].side), tr: 0, sp: 1 };
  const B = BT[b], m = B.side; let p = 'ready', tr = 0;
  if (B.kind === 'graze' || B.kind === 'clean' || B.kind === 'disarm') { p = t < TK - 6 ? 'ready' : t < TK ? 'windup' : t < TK + 4 ? 'down' : t < TK + 11 ? 'follow' : 'ready'; tr = (p === 'down' || (p === 'follow' && t < TK + 8)) ? 1 : 0; }
  else if (B.kind === 'neck') { p = t < TK ? 'ready' : t < TK + 9 ? 'across' : 'ready'; tr = p === 'across' && t < TK + 6 ? 1 : 0; }
  else if (B.kind === 'parry') { p = t < TK - 2 ? 'ready' : t < TK + 10 ? 'across' : 'ready'; }
  else if (B.kind === 'deflect') { p = t < TK - 3 ? 'ready' : t < TK + 10 ? 'across' : 'ready'; }
    else { p = t < TK ? 'ready' : t < TK + 18 ? 'exposed' : 'ready'; }
  const sp = (t >= TK && t < TK + 3 && ['graze', 'clean', 'neck', 'disarm'].includes(B.kind)) ? 0.2 : 1;
  return { st: RST(p, m), tr, sp };
}
const TLN = []; for (let n = 0; n < TOTAL; n++) { const r = roninState(n), pv = TLN[n - 1]; const f = { st: r.st, tr: r.tr, sp: r.sp }; if (pv && (pv.st.p !== f.st.p || pv.st.m !== f.st.m)) { f.smear = pv.st; f.sa = 1; } if (f.st.p === 'ready') f.st.bob = 0.006 * Math.sin(n * 2 * Math.PI / 54); TLN.push(f); }
const SIM = simulate(TLN.map((f) => ({ st: f.st, sp: f.sp })));
const infoOf = (st) => { const g = geom(st); return { tip: g.tip, mid: [g.T[0] + g.u[0] * g.bl * 0.55, g.T[1] + g.u[1] * g.bl * 0.55], a: g.a, T: g.T }; };
function drawRonin(o, n) {
  const fr = TLN[n], st = fr.st; clothDraw(o, SIM[n]);
  if (fr.smear) {
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); figureLayer(lx, fr.smear, 1); o.save(); o.globalAlpha = 0.5; o.drawImage(layer, 0, 0); o.restore();
    const a = infoOf(fr.smear), b = infoOf(st); let d = Math.abs(b.a - a.a); d = Math.min(d, 2 * Math.PI - d); if (d > 0.35 && d < 3.1 && POSE[st.p].M === undefined) fanDraw(o, a.a, b.a, b.T, 1);
    lx.clearRect(0, 0, W, H); figureLayer(lx, st, 1); o.save(); o.globalAlpha = 0.85; o.drawImage(layer, 0, 0); o.restore();
  } else figureLayer(o, st, 1);
  if (fr.tr) { const tips = []; for (let k = Math.max(0, n - 5); k <= n; k++) if (TLN[k].tr) tips.push(infoOf(TLN[k].st)); if (tips.length > 1) trailDraw(o, tips, 1); }
}
const layer = document.createElement('canvas'); layer.width = W; layer.height = H; const lx = layer.getContext('2d');

// ---------- kills ----------
const KC = {};
function halfPoly(c, d, s) { const n = [-d[1] * s, d[0] * s], R = 600; return [[c[0] - d[0] * R, c[1] - d[1] * R], [c[0] + d[0] * R, c[1] + d[1] * R], [c[0] + d[0] * R + n[0] * R, c[1] + d[1] * R + n[1] * R], [c[0] - d[0] * R + n[0] * R, c[1] - d[1] * R + n[1] * R]]; }
function drawHalfClip(o, spr, X, Y, poly, al) { o.save(); o.globalAlpha = al; o.beginPath(); poly.forEach((p, i) => (i ? o.lineTo(p[0], p[1]) : o.moveTo(p[0], p[1]))); o.closePath(); o.clip(); o.drawImage(spr, X - BOX / 2, Y - BOX / 2, BOX, BOX); o.restore(); }
// halves of a killed ninja after kk frames; v: per-half initial velocity
function killHalves(o, K, kk) {
  const spr = mkSprite(K.pose, K.flip);
  for (const s of [1, -1]) {
    const nv = [K.n[0] * s, K.n[1] * s], up = nv[1] < 0, v = K.v(s, nv, up), g = [K.c[0] + nv[0] * 16, K.c[1] + nv[1] * 16];
    const t = kk; let ox = v[0] * t * (1 - 0.012 * t), oy = v[1] * t + 0.5 * v[2] * t * t, th = v[3] * t; oy = Math.min(oy, Math.max(0, GND - g[1] - 36)); if (oy >= GND - g[1] - 36 && t > 6) th *= 0.85;
    const al = kk < 9 ? 1 : Math.max(0, 1 - (kk - 9) / 7); if (al <= 0) continue;
    o.save(); o.translate(g[0] + ox, g[1] + oy); o.rotate(th); o.translate(-g[0], -g[1]); drawHalfClip(o, spr, K.X, K.Y, halfPoly(K.c, K.d, s), al); o.restore();
  }
}
function bloodFx(o, K, kk) { // red fan and drops; cosmetic
  if (kk < 0 || kk > 12) return; const r = mkRng(K.seed), da = K.da; o.save();
  for (let q = 0; q < 9; q++) { const a = Math.atan2(da[1], da[0]) + (q - 4) * 0.14 + (r() - 0.5) * 0.06, L = 18 + r() * 26, r0 = 5 + kk * 6, r1 = r0 + L * Math.min(1, (kk + 1) / 2.5), ca = Math.cos(a), sa = Math.sin(a), w = 3.2 * (1 - kk / 13);
    o.beginPath(); o.moveTo(K.c[0] + ca * r0 - sa * w, K.c[1] + sa * r0 + ca * w); o.lineTo(K.c[0] + ca * r1, K.c[1] + sa * r1); o.lineTo(K.c[0] + ca * r0 + sa * w, K.c[1] + sa * r0 - ca * w); o.closePath(); o.globalAlpha = 1 - kk / 13; o.fillStyle = '#e44a46'; o.fill(); o.strokeStyle = 'rgba(253,240,225,.8)'; o.lineWidth = 0.7; o.stroke(); }
  for (let q = 0; q < 6; q++) { const sg = q % 2 ? 1 : -1, ang = Math.atan2(da[1], da[0]) + sg * (0.25 + r() * 1.0) - 0.25, sp = 5 + r() * 6, vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp - 2.5, rr = 3.6 + r() * 3.6, x = K.c[0] + vx * kk, y = K.c[1] + vy * kk + 0.3 * kk * kk; if (y > GND + 6) continue; o.globalAlpha = 1 - kk / 13; o.fillStyle = '#e44a46'; o.beginPath(); o.arc(x, y, rr * (1 - kk / 20), 0, 7); o.fill(); o.strokeStyle = '#fdf0e1'; o.lineWidth = 1.2; o.stroke(); }
  o.restore();
}
function cutFlash(o, c, d, kk) { if (kk < 0 || kk > 1) return; const a = kk === 0 ? 1 : 0.5; o.save(); o.lineCap = 'round'; for (const [w, col, al] of [[4.5, 'rgba(255,236,226,.3)', a], [1.6, '#fff', a]]) { o.globalAlpha = al; o.strokeStyle = col; o.lineWidth = w; o.beginPath(); o.moveTo(c[0] - d[0] * 140, c[1] - d[1] * 140); o.lineTo(c[0] + d[0] * 140, c[1] + d[1] * 140); o.stroke(); } o.restore(); }
function sparks(o, P, kk, n = 9, R = 38) { if (kk < 0 || kk > 5) return; const r = mkRng(5); o.save(); o.lineCap = 'round'; for (let q = 0; q < n; q++) { const a = (q / n) * 6.283 + r() * .5, r0 = 4 + kk * 6, r1 = r0 + (R * (0.5 + r() * 0.5)) * (1 - kk / 6); o.globalAlpha = 1 - kk / 6; o.strokeStyle = q % 2 ? '#fdf0e1' : '#f6cfba'; o.lineWidth = 2.2 - kk * 0.25; o.beginPath(); o.moveTo(P[0] + Math.cos(a) * r0, P[1] + Math.sin(a) * r0); o.lineTo(P[0] + Math.cos(a) * r1, P[1] + Math.sin(a) * r1); o.stroke(); } o.globalAlpha = Math.max(0, 1 - kk / 3); o.fillStyle = '#fff'; o.beginPath(); o.arc(P[0], P[1], Math.max(0, 9 - kk * 2), 0, 7); o.fill(); o.restore(); }

// ---------- per-beat ninja scripts ----------
const q_flip = () => 1;
const runPose = (t) => (Math.floor(t / 2) % 2 ? 'run2' : 'run1');
function mkK(b, pose, flip, X, Y, c, d, vfn) { const K = { pose, flip, X, Y, c, d, n: nrm(d), seed: 7 + b * 13, v: vfn }; const away = Math.sign(c[0] - AX) || 1; K.da = d[0] * away >= 0 ? d : [-d[0], -d[1]]; return K; }
const BK = [];
{ // beat 0, graze: diagonal, an edge shaved
  const X = 560, Y = gy('run1'), d = [Math.cos(rad(40)), Math.sin(rad(40))], n = nrm(d), c = [X - n[0] * 26, Y - 5 - n[1] * 26];
  BK[0] = mkK(0, 'run1', -1, X, Y, c, d, (s, nv, up) => [nv[0] * 1.4 + 1.2, nv[1] * 1.2 - 1, 0.7, 0.04 * s]);
  const K1 = { X: 314, Y: gy('run1'), d: [-Math.cos(rad(40)), Math.sin(rad(40))] }; K1.c = [K1.X, K1.Y - 5];
  BK[1] = mkK(1, 'run1', 1, K1.X, K1.Y, K1.c, K1.d, (s, nv, up) => [nv[0] * 1.8 - 1.2, nv[1] * 1.4 - 1.2, 0.75, -0.05 * s]);
  const X2 = 575, Y2 = gy('tell') - 37.5, c2 = [X2 - 2, Y2 - NK.tell.hh * 0.27];
  BK[2] = mkK(2, 'tell', -1, X2, Y2, c2, [1, -0.05], (s, nv, up) => (up ? [3.2, -7, 0.9, 0.2] : [0.4, -0.5, 0.8, -0.02]));
}
function ninjaDraw(o, b, t) {
  const B = BT[b], kk = t - TK;
  if (B.kind === 'graze' || B.kind === 'clean' || B.kind === 'neck') {
    const K = BK[b];
    if (kk < 0) { let pose = 'run1', X = K.X, Y = K.Y; const tau = TK - t; if (B.kind === 'neck') { pose = tau <= 6 ? 'tell' : runPose(tau); X = tau <= 6 ? K.X + (tau - 0) * 4 : K.X + 22 * (tau - 6) + 24; Y = tau <= 6 ? K.Y + 37.5 * (1 - Math.sin(1.5708 * (6 - tau) / 6)) : gy(pose); } else { pose = runPose(tau); X = K.X - B.side * -1 * 0 + B.side * 22 * tau; Y = gy(pose); } drawSpr(o, mkSprite(pose, K.flip), X, Y); return; }
    if (kk < 1) { drawSpr(o, mkSprite(K.pose, K.flip), K.X, K.Y); cutFlash(o, K.c, K.d, kk); return; }
    killHalves(o, K, kk - 1); cutFlash(o, K.c, K.d, kk); bloodFx(o, K, kk - 1); return;
  }
  if (B.kind === 'parry') { // ninja leaps in from the left, blades meet at the ronin's tip, he is thrown back
    const HX = 66, HY = -18, tipP = [278, 206], XC = tipP[0] - HX, YC = tipP[1] - HY; let pose, X, Y;
    if (t < TK - 7) { pose = runPose(TK - t); X = XC - 24 * (TK - 7 - t) - 7 * 20; Y = gy(pose); }
    else if (t <= TK) { pose = 'strike'; const u = (t - (TK - 7)) / 7; X = XC - 140 * (1 - u); Y = YC - 30 * Math.sin(Math.PI * (1 - u) * 0.5) * 1 - 0 * u; Y = YC - 36 * (1 - u) * (1 - u) * 0 - 30 * (1 - u); }
    else { const q = t - TK; pose = q < 7 ? 'reel' : runPose(q); X = XC - (q < 7 ? 6 * q - 0.25 * q * q : 6 * 7 - 0.25 * 49 + 22 * (q - 7)); Y = q < 7 ? Math.min(gy('reel'), YC + 4 * q * q * 0.5) : gy(pose); }
    drawSpr(o, mkSprite(pose, q_flip(t)), X, Y); return;
  }
  if (B.kind === 'deflect') {
    const X = 790; let pose = 'tell', Xp = X + Math.max(0, (TK - 11 - t)) * 22, Y = gy('tell');
    if (t > TK + 8) { pose = runPose(t); Xp = X + 22 * (t - TK - 8); Y = gy(pose); }
    if (Xp < 920) drawSpr(o, mkSprite(pose, t > TK + 8 ? 1 : -1, t > TK + 8 ? true : false), Xp, Y);
    const t0 = TK - 9; if (t >= t0 - 0) { const T = [598, 208]; let x, y, sp, al = 1; if (t < TK) { const u = (t - t0) / 9; x = 770 + (T[0] - 770) * u; y = 232 + (T[1] - 232) * u; sp = -u * 4; } else { const q = t - TK; x = T[0] + 16 * q; y = T[1] - 15 * q + 1.2 * q * q; sp = -4 + q * 0.9; al = q > 8 ? 0 : 1; }
      if (al > 0) drawKunai(o, x, y, -1, 165, sp); }
    return;
  }
  if (B.kind === 'disarm') { // he lunges, the ronin's blade meets his hand, the weapon flies, he runs
    const HP = [355, 275], X0 = HP[0] - 66; let pose, X, Y, flip = 1;
    if (t < TK - 4) { pose = runPose(TK - t); X = X0 - 22 * (TK - 4 - t) - 40; Y = gy(pose); }
    else if (t <= TK + 1) { pose = 'strike'; X = X0 - 10 * (TK + 1 - t); Y = gy('strike'); }
    else { const q = t - TK - 1; pose = runPose(q + 1); flip = -1; X = X0 - 8 - 24 * q; Y = gy(pose); }
    if (X > -80) drawSpr(o, mkSprite(pose, flip, kk >= 0), X, Y);
    if (kk >= 0 && kk < 24) { const q = kk; drawKunai(o, HP[0] - 4 * q, HP[1] - 24 * q + 1.2 * q * q, 1, 0, q * 0.6 + 0.2); }
    return;
  }
  if (B.kind === 'hit') {
    const X1 = 552; let pose, X, Y = gy('strike'), flip = -1;
    if (t < TK - 4) { pose = runPose(TK - t); X = X1 + 22 * (TK - 4 - t) + 60; Y = gy(pose); }
    else if (t < TK + 8) { pose = 'strike'; X = X1 + 60 - (t - (TK - 4)) * 60 / 16 * 1.0; X = Math.max(X1, X); }
    else { pose = 'strike'; X = X1 + (t - TK - 8) * 5; }
    if (X < 960) drawSpr(o, mkSprite(pose, flip), X, Y);
  }
}
function worldFx(o, b, t) { // sparks for parry and deflect
  const B = BT[b]; if (!B) return; const kk = t - TK;
  if (B.kind === 'parry') sparks(o, [278, 206], kk);
  if (B.kind === 'deflect') sparks(o, [598, 206], kk);
  if (B.kind === 'disarm' && kk >= 0 && kk < 5) { o.save(); o.strokeStyle = '#fdf0e1'; o.lineWidth = 2; o.globalAlpha = 1 - kk / 5; const P = [355, 272]; for (let q = 0; q < 6; q++) { const a = -2.4 + q * 0.55, r0 = 6 + kk * 5; o.beginPath(); o.moveTo(P[0] + Math.cos(a) * r0, P[1] + Math.sin(a) * r0); o.lineTo(P[0] + Math.cos(a) * (r0 + 14), P[1] + Math.sin(a) * (r0 + 14)); o.stroke(); } o.restore(); }
  if (B.kind === 'hit' && kk >= 0 && kk < 14) { // a red gash across the ronin and a flash
    o.save(); o.globalAlpha = Math.max(0, 1 - kk / 6) * 0.9; o.strokeStyle = '#e44a46'; o.lineWidth = 6; o.lineCap = 'round'; o.beginPath(); o.moveTo(400, 200); o.lineTo(478, 262); o.stroke(); o.strokeStyle = '#fdf0e1'; o.lineWidth = 1.8; o.beginPath(); o.moveTo(404, 204); o.lineTo(474, 258); o.stroke(); o.restore();
  }
}
function shakeOf(n) { const { b, t } = where(n); if (b < 0 || b >= NB) return [0, 0]; const kk = t - TK, B = BT[b]; if (kk < 0 || kk > 4) return [0, 0]; const big = { hit: 6, disarm: 3, neck: 3, clean: 2, parry: 2, deflect: 2, graze: 0 }[B.kind], a = big * (1 - kk / 5); return [(kk % 2 ? -1 : 1) * a, (kk % 2 ? 1 : -1) * a * 0.5]; }
function redFlash(o, n) { const { b, t } = where(n); if (b < 0 || b >= NB || BT[b].kind !== 'hit') return; const kk = t - TK; if (kk >= 0 && kk < 6) { o.fillStyle = `rgba(228,74,70,${0.45 * (1 - kk / 6)})`; o.fillRect(-10, -10, W + 20, H + 20); } }
function drawScene(o, n) {
  const { b, t } = where(n), sh = shakeOf(n);
  o.save(); o.translate(sh[0], sh[1]); cx = o; world(); drawRonin(o, n); cx = o;
  if (b >= 0 && b < NB) { ninjaDraw(o, b, t); worldFx(o, b, t); }
  o.restore(); redFlash(o, n);
}
