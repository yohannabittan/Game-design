// Chain styles 1 (big numeral that shatters), 2 (tally strokes, wiped), 3 (ring that fills and cracks). Top centre.
const ACT = [0, 1, 2, 3, 4, 5].map((b) => fk(b) + 1), BF = fk(6) + 1, CX = 437;
function chainAt(n) {
  let c = 0, last = -1; ACT.forEach((f, i) => { if (n >= f) { c = i + 1; last = f; } });
  const ba = n >= BF ? n - BF : -1; if (ba >= 0) c = 0;
  return { c, v: 1 + 0.25 * c, age: last >= 0 && ba < 0 ? n - last : 99, ba, lastV: 2.5 };
}
const fmtV = (v) => { let s = v.toFixed(2); if (s.endsWith('0')) s = s.slice(0, -1); return 'x' + s; };
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixC = (a, b, t) => { const A = hx(a), B2 = hx(b); return `rgb(${A.map((v, i) => Math.round(v + (B2[i] - v) * t)).join(',')})`; };
const heat = (t) => (t < 0.5 ? mixC(PAL.pale, PAL.pale2, t * 2) : mixC(PAL.pale2, PAL.red, (t - 0.5) * 2));
const bump = (age) => (age >= 6 ? 1 : 1 + [0.5, 0.3, 0.16, 0.07, 0.02, 0][Math.floor(age)] * 1);

// ---- 1: big numeral ----
function numeralCanvas(str, size, col) { const c = document.createElement('canvas'); c.width = 260; c.height = 120; const g = c.getContext('2d'); drawText(g, str, { x: 130, y: 60, size, sx: 0.78, track: 0.24, weight: 0.26, slant: 0.2, seed: 4, passes: [{ w: 12, col: PAL.black, dx: 3, dy: 4 }, { w: 9, col: PAL.black }, { w: 0, col }] }); return c; }
function chain1(o, n) {
  const s = chainAt(n), y = 52;
  if (s.ba >= 0) { // shatter: triangles of the last numeral fly apart
    const cv = numeralCanvas(fmtV(2.5), 58, heat(1)), r = mkRng(9), cols = 8, rows = 4, cw = 260 / cols, rh = 120 / rows, J = []; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) J.push([i * cw + (i && i < cols ? (r() - 0.5) * cw * 0.6 : 0), j * rh + (j && j < rows ? (r() - 0.5) * rh * 0.6 : 0)]);
    const q = s.ba, T = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = J[j * (cols + 1) + i], b = J[j * (cols + 1) + i + 1], c = J[(j + 1) * (cols + 1) + i], d = J[(j + 1) * (cols + 1) + i + 1]; T.push([a, b, c], [b, d, c]); }
    const rr = mkRng(21);
    T.forEach((t) => { const cxm = (t[0][0] + t[1][0] + t[2][0]) / 3 - 130, cym = (t[0][1] + t[1][1] + t[2][1]) / 3 - 60, sp = 0.5 + rr() * 1.1, vx = cxm * 0.13 * sp + (rr() - 0.5) * 2, vy = cym * 0.1 * sp - 2 - rr() * 3, w = (rr() - 0.5) * 0.35;
      const al = q < 8 ? 1 : Math.max(0, 1 - (q - 8) / 8); if (al <= 0) return; const gx = (t[0][0] + t[1][0] + t[2][0]) / 3, gy_ = (t[0][1] + t[1][1] + t[2][1]) / 3;
      o.save(); o.globalAlpha = al; o.translate(CX - 130 + gx + vx * q, y - 60 + gy_ + vy * q + 0.55 * q * q); o.rotate(w * q); o.translate(-gx, -gy_); o.beginPath(); o.moveTo(t[0][0], t[0][1]); o.lineTo(t[1][0], t[1][1]); o.lineTo(t[2][0], t[2][1]); o.closePath(); o.clip(); o.drawImage(cv, 0, 0); o.restore(); });
    if (q < 3) { o.save(); o.globalAlpha = 0.8 - q * 0.25; o.strokeStyle = PAL.pale; o.lineWidth = 2; o.beginPath(); o.arc(CX, y, 30 + q * 22, 0, 7); o.stroke(); o.restore(); }
    if (q >= 9) { o.save(); o.globalAlpha = Math.min(1, (q - 9) / 5) * 0.8; drawText(o, 'x1.0', { x: CX, y, size: 28, sx: 0.78, track: 0.24, weight: 0.26, slant: 0.2, passes: [{ w: 8, col: PAL.black }, { w: 0, col: PAL.pale2 }] }); o.restore(); }
    return;
  }
  const t = (s.v - 1) / 1.5, size = 32 + 20 * t, sc = bump(s.age), wob = s.age < 6 ? (s.age % 2 ? 1 : -1) * 0.07 * (1 - s.age / 6) : 0, hot = s.v >= 2, jx = hot ? Math.sin(n * 7.1) * 1.2 * t : 0, jy = hot ? Math.cos(n * 5.3) * 1.2 * t : 0;
  if (t > 0.5) { const g = o.createRadialGradient(CX, y, 6, CX, y, 70); g.addColorStop(0, `rgba(228,74,70,${0.35 * t})`); g.addColorStop(1, 'rgba(228,74,70,0)'); o.fillStyle = g; o.fillRect(CX - 80, y - 70, 160, 140); }
  drawText(o, fmtV(s.v), { x: CX + jx, y: y + jy, size, sx: 0.78, track: 0.24, weight: 0.26, slant: 0.2, rot: wob, scale: sc, seed: 4, passes: [{ w: 12, col: PAL.black, dx: 3, dy: 4 }, { w: 9, col: PAL.black }, { w: 0, col: heat(t) }] });
}

// ---- 2: tally strokes ----
const TX0 = CX - 128;
function tallyPos(i) { const g = Math.floor(i / 5), j = i % 5, gx = TX0 + g * 78; return j < 4 ? { a: [gx + j * 16 + 6, 12], b: [gx + j * 16 - 2, 78], red: false } : { a: [gx - 10, 68], b: [gx + 66, 26], red: true }; }
function brushStroke(o, a, b, u, w, col, seed, rimCol) {
  if (u <= 0) return; const r = mkRng(seed), N = 10, L = [], R = []; const dx = b[0] - a[0], dy = b[1] - a[1], ln = Math.hypot(dx, dy), nx = -dy / ln, ny = dx / ln;
  for (let i = 0; i <= N * u; i++) { const t = i / N, ww = w * (0.35 + 0.65 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * t)), 0.5)) * (0.9 + r() * 0.2) / 2, x = a[0] + dx * t, y = a[1] + dy * t; L.push([x + nx * ww, y + ny * ww]); R.push([x - nx * ww, y - ny * ww]); }
  const P = [...L, ...R.reverse()]; polyPath(o, P); o.lineJoin = 'round'; o.lineWidth = 4; o.strokeStyle = rimCol || PAL.black; o.stroke(); o.fillStyle = col; o.fill();
}
function chain2(o, n) {
  const s = chainAt(n), y = 48; let wipe = s.ba >= 0 ? s.ba : -1; const front = wipe >= 0 ? TX0 - 30 + (wipe / 5) * 230 : -1e9;
  o.save(); if (wipe >= 0) { o.beginPath(); o.rect(front, 0, 900, 120); o.clip(); }
  for (let i = 0; i < ACT.length; i++) { if (n < ACT[i] && !(wipe >= 0)) continue; const f = ACT[i], u = cl01((n - f + 1) / 3), p = tallyPos(i), fresh = n - f < 4; brushStroke(o, p.a, p.b, u, p.red ? 10 : 12, p.red ? PAL.red : (fresh ? PAL.pale : PAL.pale), 40 + i, PAL.black); }
  o.restore();
  if (wipe >= 0 && wipe < 8) { // a big brush swipe takes them away
    const a = Math.max(0, 1 - wipe / 8); o.save(); o.globalAlpha = a; o.translate(front - 60, 46); o.rotate(-0.12); const P = brushPoly(300, 70, 5, 40); polyPath(o, P); o.fillStyle = PAL.red2; o.fill(); o.lineWidth = 2.5; o.strokeStyle = PAL.black; o.stroke(); o.restore();
  }
  const sc = bump(s.age), mx = CX + 92, wob = s.age < 6 ? (s.age % 2 ? 1 : -1) * 0.06 * (1 - s.age / 6) : 0;
  if (s.ba < 0 || s.ba >= 6) { const al = s.ba < 0 ? 1 : Math.min(1, (s.ba - 6) / 4); o.save(); o.globalAlpha = al; drawText(o, fmtV(s.v), { x: mx, y: y + 2, size: 38, sx: 0.78, track: 0.24, weight: 0.26, slant: 0.2, rot: wob, scale: sc, seed: 3, passes: [{ w: 9, col: PAL.black, dx: 2, dy: 3 }, { w: 7, col: PAL.black }, { w: 0, col: s.v >= 2 ? PAL.red : PAL.pale }] }); o.restore(); }
}

// ---- 3: ring ----
function chain3(o, n) {
  const s = chainAt(n), y = 56, R = 38, t = (s.v - 1) / 1.5, frac = 0.06 + 0.94 * t;
  if (s.ba >= 0) {
    const q = s.ba, cr = mkRng(3);
    o.save(); o.translate(CX, y);
    for (let i = 0; i < 6; i++) { const a0 = i * 1.0472 + 0.1, a1 = a0 + 0.9, v = 2 + (i % 3) * 0.8, ang = a0 + 0.45, al = q < 4 ? 1 : Math.max(0, 1 - (q - 4) / 9); if (al <= 0) continue; o.save(); o.globalAlpha = al; const d = q < 2 ? 0 : (q - 2) * v; o.translate(Math.cos(ang) * d, Math.sin(ang) * d + (q > 3 ? 0.3 * (q - 3) * (q - 3) : 0)); o.rotate((i % 2 ? 1 : -1) * 0.03 * Math.max(0, q - 2)); o.lineWidth = 15; o.strokeStyle = PAL.black; o.beginPath(); o.arc(0, 0, R, a0, a1); o.stroke(); o.lineWidth = 9; o.strokeStyle = PAL.red; o.stroke(); o.restore(); }
    if (q < 7) { o.save(); o.strokeStyle = PAL.pale; o.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * 1.0472 + 0.1 + 0.45, u = cl01((q + 1) / 3), pts = [[0, 0]]; let px = 0, py = 0; for (let k = 1; k <= 4; k++) { px = Math.cos(a + (cr() - 0.5) * 0.6) * k * 12; py = Math.sin(a + (cr() - 0.5) * 0.6) * k * 12; pts.push([px, py]); } o.globalAlpha = q < 4 ? 1 : 1 - (q - 4) / 3; o.lineWidth = 2; o.beginPath(); pts.forEach((p, k) => { if (k / 4 <= u) (k ? o.lineTo(p[0], p[1]) : o.moveTo(0, 0)); }); o.stroke(); } o.restore(); }
    o.restore();
    if (q >= 8) { const al = Math.min(1, (q - 8) / 5) * 0.9; o.save(); o.globalAlpha = al; o.translate(CX, y); o.lineWidth = 7; o.strokeStyle = PAL.black; o.beginPath(); o.arc(0, 0, R * 0.8, 0, 7); o.stroke(); o.lineWidth = 3; o.strokeStyle = 'rgba(246,207,186,.5)'; o.stroke(); o.restore(); drawText(o, 'x1.0', { x: CX, y: y + 1, size: 14, sx: 0.78, track: 0.24, weight: 0.26, slant: 0.2, passes: [{ w: 5, col: PAL.black }, { w: 0, col: PAL.pale2 }] }); }
    return;
  }
  const pulse = 1 + (s.age < 6 ? [0.3, 0.2, 0.12, 0.06, 0.02, 0][Math.floor(s.age)] : 0) + 0.03 * Math.sin(n * (0.5 + t * 0.9)) * (0.4 + t);
  if (t > 0.3) { const g = o.createRadialGradient(CX, y, 14, CX, y, 74 + 14 * t); g.addColorStop(0, `rgba(228,74,70,${0.7 * t})`); g.addColorStop(1, 'rgba(228,74,70,0)'); o.fillStyle = g; o.fillRect(CX - 100, y - 90, 200, 180); }
  o.save(); o.translate(CX, y); o.scale(pulse, pulse);
  o.fillStyle = 'rgba(10,7,9,.82)'; o.beginPath(); o.arc(0, 0, R + 1, 0, 7); o.fill();
  o.lineWidth = 15; o.strokeStyle = PAL.black; o.beginPath(); o.arc(0, 0, R, 0, 7); o.stroke();
  o.lineWidth = 9; o.strokeStyle = 'rgba(246,207,186,.2)'; o.stroke();
  o.lineWidth = 10; o.strokeStyle = heat(t); o.lineCap = 'butt'; o.beginPath(); o.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + 6.2832 * frac); o.stroke();
  if (t > 0.55) { o.shadowColor = PAL.red; o.shadowBlur = 8 + 14 * t; o.lineWidth = 3.5; o.strokeStyle = 'rgba(253,240,225,.85)'; o.stroke(); o.shadowBlur = 0; }
  o.restore();
  drawText(o, fmtV(s.v), { x: CX, y: y + 1, size: 22 + 3 * t, sx: 0.78, track: 0.24, weight: 0.26, slant: 0.2, scale: s.age < 5 ? 1 + 0.15 * (1 - s.age / 5) : 1, passes: [{ w: 6, col: PAL.black }, { w: 0, col: t > 0.6 ? PAL.pale : PAL.pale }] });
}
const CHAIN = { 1: chain1, 2: chain2, 3: chain3 };
