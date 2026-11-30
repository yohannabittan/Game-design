// Ronin ending sketch: a seeded bristle brush, the circle ending, the moon-character ending, the sheet.
const W = 874, H = 402;
const INK = '#0a0709';
const PALE = ['#f6cfba', '#fdf0e1'], RED = ['#a91d27', '#e44a46'];

function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function noise1(seed, x) { // smooth 1-D value noise, 0..1
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return hash(seed * 57.3 + i) * (1 - u) + hash(seed * 57.3 + i + 1) * u;
}
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
function mix(c1, c2, t) {
  const p = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}

// ---- path: polyline -> chaikin -> resampled at 1 px with normals ----
function chaikin(pts, n) {
  for (let k = 0; k < n; k++) {
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]);
    }
    out.push(pts[pts.length - 1]); pts = out;
  }
  return pts;
}
function resample(pts) {
  const out = []; let acc = 0, next = 0;
  out.push({ x: pts[0][0], y: pts[0][1], s: 0 });
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (acc + d >= next + 1) { next += 1; const u = (next - acc) / d; out.push({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), s: next }); }
    acc += d;
  }
  const L = out[out.length - 1].s;
  const K = 6;
  out.forEach((p, i) => {
    const a = out[Math.max(0, i - K)], b = out[Math.min(out.length - 1, i + K)];
    const dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1;
    p.nx = -dy / m; p.ny = dx / m; p.t = p.s / L;
  });
  out.L = L; return out;
}

// ---- the brush ----
// S: { path, W, seed, tones:[dark,light], tail0, dry0, dryAmt, bumps:[[t,amp,sd]], wet }
function pressure(S, t) {
  const rise = 0.6 + 0.4 * sstep(0, 0.05, t);
  const wetBoost = 1 + 0.22 * Math.exp(-Math.pow(t / 0.05, 2));
  const body = 0.86 + 0.14 * Math.sin(t * 6.2 + S.seed) * 0.8 + 0.1 * Math.sin(t * 2.4 + S.seed * 2);
  const taper = 1 - Math.pow(sstep(S.tail0, 1, t), 0.85) * 0.96;
  let b = 1; for (const [c, amp, sd] of S.bumps || []) b += amp * Math.exp(-Math.pow((t - c) / sd, 2));
  return rise * wetBoost * body * taper * b;
}
const NB = 38;
function drawStroke(ctx, S, p, alpha = 1, opts = {}) {
  const P = S.path, n = Math.min(P.length - 1, Math.floor(p * (P.length - 1)));
  if (n < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const wet = S.wet !== false && !opts.ghost;
  // wet start: a pooled blob and a soft bleed
  if (wet) {
    const p0 = P[0], w0 = S.W * pressure(S, 0.02) * 0.5;
    const g = ctx.createRadialGradient(p0.x, p0.y, 0, p0.x, p0.y, w0 * 1.7);
    g.addColorStop(0, mix(S.tones[1], S.tones[1], 0)); g.addColorStop(0.55, S.tones[1]); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.14 * alpha; ctx.fillStyle = S.tones[0];
    ctx.beginPath(); ctx.arc(p0.x, p0.y, w0 * 1.5, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.95 * alpha; ctx.fillStyle = S.tones[1];
    ctx.beginPath(); ctx.ellipse(p0.x, p0.y, w0 * 0.95, w0 * 0.8, Math.atan2(P[8].y - p0.y, P[8].x - p0.x), 0, 7); ctx.fill();
  }
  for (let i = 0; i < NB; i++) {
    const o = ((i + 0.5) / NB) * 2 - 1 + (hash(S.seed + i * 3.1) - 0.5) * 0.04;
    const thr = 0.35 + 0.75 * hash(S.seed + i * 7.7) + Math.abs(o) * 0.45;
    const cmix = 0.15 + 0.85 * hash(S.seed + i * 1.9);
    const bal = (0.55 + 0.45 * hash(S.seed + i * 5.3)) * alpha * (opts.ghost ? 1 : 1);
    ctx.strokeStyle = mix(S.tones[0], S.tones[1], cmix * (1 - Math.abs(o) * 0.35));
    ctx.globalAlpha = opts.ghost ? alpha : Math.min(1, bal + 0.25);
    let down = false;
    ctx.beginPath();
    for (let k = 0; k <= n; k += 2) {
      const q = P[k], t = q.t;
      const w = S.W * pressure(S, t);
      const D = sstep(S.dry0, 1, t) * S.dryAmt + 0.06 * Math.abs(o) * (t > 0.2 ? 1 : 0);
      const vis = noise1(S.seed + i * 13.7, q.s / 9) + (t < 0.05 ? 0.6 : 0) > D * thr * 1.6;
      const edge = (noise1(S.seed + i * 3.3, q.s / 16) - 0.5) * w * (0.06 + 0.1 * Math.abs(o) * Math.abs(o));
      const off = o * w / 2 + edge;
      const x = q.x + q.nx * off, y = q.y + q.ny * off;
      if (vis) { if (!down) { ctx.moveTo(x, y); down = true; } else ctx.lineTo(x, y); } else down = false;
    }
    ctx.lineWidth = Math.max(0.9, S.W / NB * 2.1);
    ctx.stroke();
  }
  ctx.restore();
}
function drops(ctx, S, p, alpha) { // flung drops near the brush's start
  if (p < 0.04) return;
  const a = S.path[0], b = S.path[20];
  const dx = a.x - b.x, dy = a.y - b.y, m = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  ctx.save(); ctx.fillStyle = S.tones[1];
  for (let i = 0; i < 9; i++) {
    const h1 = hash(S.seed + i * 11.1), h2 = hash(S.seed + i * 4.7), h3 = hash(S.seed + i * 9.3);
    const th = ang + (h1 - 0.5) * 1.9, d = 22 + h2 * 62, r = 1 + h3 * 3.6 * (1 - d / 120);
    const x = a.x + Math.cos(th) * d, y = a.y + Math.sin(th) * d;
    const show = sstep(0.04 + i * 0.012, 0.08 + i * 0.012, p);
    ctx.globalAlpha = 0.9 * alpha * show;
    ctx.beginPath(); ctx.ellipse(x, y, r * (1 + h1), r, th, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// ---- strokes ----
function circleStroke(frac, o) {
  const cx = 437, cy = 172, r0 = 128, a0 = -2.15; // starts upper left, runs clockwise
  const turn = frac * Math.PI * 2, pts = [];
  const N = Math.max(40, Math.round(turn * 40));
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = a0 + turn * u;
    let r = r0 - 7 * u * frac + (noise1(o.seed, u * 5 * frac + 1) - 0.5) * 5;
    r += 14 * Math.pow(sstep(0.92, 1, u), 2); // the flick leaves the circle
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return Object.assign({ path: resample(pts), W: 30, bumps: [[0.82, 0.1, 0.08]], tail0: 0.88, dry0: 0.72, dryAmt: 0.8, seed: 5 }, o);
}
function charStroke(def, o) {
  const CH = window.CH || {}, X0 = CH.X0 ?? 305, Y0 = CH.Y0 ?? 18, Z = CH.Z ?? 290;
  const pts = chaikin(def.pts.map(([u, v]) => [X0 + u * Z, Y0 + v * Z]), 3);
  return Object.assign({ path: resample(pts), tail0: 0.8, dry0: 0.6, dryAmt: 1 }, def, o, { pts: undefined });
}
const MOON = [
  { pts: [[.31, .03], [.295, .3], [.255, .62], [.17, .86], [.06, .99]], W: 27, seed: 21, bumps: [[0.05, 0.1, 0.06]], tail0: 0.7 },
  { pts: [[.29, .075], [.55, .065], [.79, .055], [.805, .1], [.805, .5], [.80, .82], [.78, .91], [.72, .89], [.65, .79]], W: 24, seed: 33, bumps: [[0.38, 0.28, 0.035], [0.02, 0.2, 0.04]], tail0: 0.9 },
  { pts: [[.285, .33], [.55, .315], [.80, .30]], W: 19, seed: 47, bumps: [[0.97, 0.3, 0.05]], tail0: 0.88 },
  { pts: [[.265, .58], [.55, .565], [.805, .55]], W: 19, seed: 59, bumps: [[0.97, 0.3, 0.05]], tail0: 0.88 },
];

// ---- seals ----
function wobbleRect(ctx, s, seed) {
  const r = s * 0.2, h = s / 2, pts = [];
  const corners = [[h - r, -h + r, -Math.PI / 2], [h - r, h - r, 0], [-h + r, h - r, Math.PI / 2], [-h + r, -h + r, Math.PI]];
  corners.forEach(([cx, cy, a0]) => { for (let k = 0; k <= 5; k++) { const a = a0 + (k / 5) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } });
  ctx.beginPath();
  pts.forEach(([x, y], i) => { const j = (hash(seed + i * 2.1) - 0.5) * 1.6; i ? ctx.lineTo(x + j, y + j * 0.6) : ctx.moveTo(x + j, y + j * 0.6); });
  ctx.closePath();
}
function drawSeal(ctx, kind, x, y, k, f) { // f: frames since the stamp began
  const s = 38, tone = kind === 'ring' ? PALE : RED;
  const u = Math.max(0, Math.min(1, f / 4)), sc = 1 + 0.45 * Math.pow(1 - u, 2), al = Math.min(1, f / 2.5);
  if (f < 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = al;
  wobbleRect(ctx, s, 3 + k); ctx.fillStyle = tone[1]; ctx.fill();
  ctx.lineWidth = 1.4; ctx.strokeStyle = tone[0]; ctx.stroke();
  for (let i = 0; i < 7; i++) { // worn ink: a few specks
    ctx.globalAlpha = al * 0.35; ctx.fillStyle = tone[0];
    ctx.beginPath(); ctx.arc((hash(k * 9 + i) - .5) * s * .8, (hash(k * 5 + i * 3) - .5) * s * .8, 0.8 + hash(i + k) * 1.2, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = al; ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'hat') { // straw hat outline
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(-13, 5); ctx.lineTo(13, 5); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 11); ctx.lineTo(5, 11); ctx.stroke();
  } else if (kind === 'blade') { // a single blade stroke
    ctx.beginPath(); ctx.moveTo(-10, 12); ctx.quadraticCurveTo(2, 2, 11, -12); ctx.quadraticCurveTo(5, 2, -7, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else { // closed ring
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.stroke();
  }
  ctx.restore();
}

// ---- scene ----
let silMask = null;
function buildSil() {
  const img = document.getElementById('sil'); if (!img || !img.complete) return;
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), px = d.data;
  let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
  for (let i = 0; i < px.length; i += 4) {
    const l = (px[i] + px[i + 1] + px[i + 2]) / 3, a = (px[i + 3] / 255) * (1 - sstep(40, 75, l));
    const pi = i / 4, X = pi % c.width, Y = (pi / c.width) | 0;
    px[i] = 10; px[i + 1] = 7; px[i + 2] = 9; px[i + 3] = a * 255;
    if (a > 0.5) { x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  }
  x.putImageData(d, 0, 0);
  silMask = { c, x0, y0, w: x1 - x0, h: y1 - y0 };
}
window.addEventListener('load', buildSil);
function drawScene(ctx, dim) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
  if (dim < 1) {
    const g = ctx.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, '#2a0b12'); g.addColorStop(1, '#c23038');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 340);
    ctx.fillStyle = '#f6cfba'; ctx.beginPath(); ctx.arc(690, 105, 34, 0, 7); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(0, 345); ctx.lineTo(W, 330); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    ctx.fillStyle = 'rgba(10,7,9,' + dim + ')'; ctx.fillRect(0, 0, W, H);
  }
  // the ronin stays, small, at the bottom left, with a low red glow so he reads on black
  const gl = ctx.createRadialGradient(92, 392, 0, 92, 392, 80);
  gl.addColorStop(0, 'rgba(228,74,70,' + (0.16 + 0.1 * (1 - dim)) + ')'); gl.addColorStop(1, 'rgba(228,74,70,0)');
  ctx.fillStyle = gl; ctx.fillRect(0, 300, 220, 102);
  ctx.fillStyle = 'rgba(246,207,186,0.22)'; ctx.fillRect(40, 391, 105, 1.4);
  if (silMask) { const h = 98, w = h * silMask.w / silMask.h; ctx.drawImage(silMask.c, silMask.x0, silMask.y0, silMask.w, silMask.h, 92 - w / 2, 392 - h, w, h); }
}
function label(ctx, text, x, y, size, alpha, align = 'center', col = '#f6cfba') {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = col; ctx.font = size + 'px "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.textAlign = align; ctx.letterSpacing = '1.5px'; ctx.fillText(text, x, y); ctx.restore();
}

// ---- endings ----
const WAY = { lost: 'the night took you', ronin: 'the way of the ronin', samurai: 'the way of the samurai', saint: 'the way of the sword saint' };
const ENDINGS = {
  lost:  { kind: 'circle', frac: 0.2,  tones: RED, drops: false, seals: [], way: 'lost', score: '120', cap: 'a night lost: a short broken arc, no seal', thin: true, seed: 11 },
  ronin: { kind: 'circle', frac: 0.5,  tones: RED, drops: true, seals: ['hat'], way: 'ronin', score: '640', cap: 'the way of the ronin: half round, red (someone died)', seed: 11 },
  samurai: { kind: 'circle', frac: 0.93, tones: RED, drops: true, seals: ['hat', 'blade'], way: 'samurai', score: '1,480', cap: 'the way of the samurai: nearly closed, red', seed: 17 },
  saint: { kind: 'circle', frac: 1.04, tones: PALE, drops: false, seals: ['hat', 'blade', 'ring'], way: 'saint', score: '2,210', cap: 'the way of the sword saint: closed, pale (nobody died)', seed: 23 },
  moon2: { kind: 'moon', strokes: 2, tones: RED, drops: false, seals: ['hat', 'blade'], way: 'samurai', score: '1,480', cap: 'moon 月: two strokes earned, red', seed: 0 },
  moon4: { kind: 'moon', strokes: 4, tones: PALE, drops: false, seals: ['hat', 'blade', 'ring'], way: 'saint', score: '2,210', cap: 'moon 月: all four strokes, pale', seed: 0 },
};
const DIM = 10, DRAW = 24, TXT = 8, SEAL = 6, HOLD = 18, SGAP = 12, SDUR = 10;
function endingLength(e) { return DIM + (e.kind === 'circle' ? DRAW : e.strokes * SDUR + (e.strokes - 1) * 3) + TXT + Math.max(1, e.seals.length) * SEAL + HOLD; }
const FPE = 78; // frames per ending in a GIF

function drawEnding(ctx, e, f) {
  const dim = Math.min(1, f / DIM); drawScene(ctx, 1 - (1 - dim) * 1); // dim 0 -> 1
  let t = f - DIM, tEnd;
  if (e.kind === 'circle') {
    const S = circleStroke(e.frac, { tones: e.tones, seed: e.seed, W: e.thin ? 22 : 30, dry0: e.thin ? 0.3 : 0.72, dryAmt: e.thin ? 1.5 : 0.8 });
    const u = Math.max(0, Math.min(1, t / DRAW)), p = 1 - Math.pow(1 - u, 2.3); // quick, slowing at the end
    drawStroke(ctx, S, p);
    if (e.drops) drops(ctx, S, p, 1);
    tEnd = DRAW;
  } else {
    MOON.forEach((m, i) => {
      const S = charStroke(m, { tones: e.tones });
      if (i >= e.strokes) { drawStroke(ctx, S, 1, 0.09, { ghost: true }); return; }
      const u = Math.max(0, Math.min(1, (t - i * (SDUR + 3)) / SDUR)), p = 1 - Math.pow(1 - u, 1.8);
      drawStroke(ctx, S, p);
    });
    tEnd = e.strokes * SDUR + (e.strokes - 1) * 3;
  }
  const tt = t - tEnd;
  if (tt > 0) {
    const a = Math.min(1, tt / TXT);
    label(ctx, WAY[e.way], 437, 356, 15, 0.85 * a);
    label(ctx, e.score, 437, 380, 12, 0.5 * a);
    e.seals.forEach((k, i) => drawSeal(ctx, k, 836 + (i - (e.seals.length - 1)) * 46, 352, i, tt - TXT * 0.5 - i * SEAL));
  }
}
function caption(ctx, text) { label(ctx, text, 14, 22, 11, 0.5, 'left'); }
function setup(canvas, w, h) { canvas.width = w; canvas.height = h; return canvas.getContext('2d'); }
window.WAYS = { ENDINGS, drawEnding, caption, setup, FPE, endingLength, W, H, label, INK };
