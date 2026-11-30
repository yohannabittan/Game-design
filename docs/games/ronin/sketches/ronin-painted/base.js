// Ronin look sketch: three figure options, shared katana, shared poses. Facing +x. Local units are game units; K scales to stage.
const W = 874, H = 402, GY = 326, RX = 437, K = 1.18, MCX = 437, MCY = 172, MR = 150;
const BLK = '#0a0709', RIMC = '#f6cfba';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let cx, GC = BLK, TT = 0;
const line = (pts, w, col) => { cx.strokeStyle = col; cx.lineWidth = w; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.beginPath(); pts.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); cx.stroke(); };
const ln = (pts, w) => line(pts, w, GC);
const poly = (pts) => { cx.beginPath(); pts.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); cx.closePath(); cx.fill(); };
const disc = (x, y, r) => { cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); };
const bend = (a, b, k) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [mx + dy / L * k, my - dx / L * k]; };
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
function mkRng(s) { return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// ---------- the world (the game's sky, moon, roofs and roof, redrawn) ----------
function roofs(col, base, hmin, hmax, seed) {
  const r = mkRng(seed); let x = -120 - r() * 60; cx.fillStyle = col;
  while (x < W + 60) {
    const w = 60 + r() * 90, h = hmin + r() * (hmax - hmin);
    cx.beginPath(); cx.moveTo(x - 8, base - h + 6); cx.quadraticCurveTo(x + w * 0.25, base - h + 2, x + w / 2, base - h - 10); cx.quadraticCurveTo(x + w * 0.75, base - h + 2, x + w + 8, base - h + 6);
    cx.lineTo(x + w, base - h + 10); cx.lineTo(x + w, base); cx.lineTo(x, base); cx.lineTo(x, base - h + 10); cx.closePath(); cx.fill(); x += w - 6;
  }
}
function world() {
  let g = cx.createLinearGradient(0, 0, 0, GY);
  g.addColorStop(0, '#06020a'); g.addColorStop(0.35, '#3a0914'); g.addColorStop(0.72, '#a91d27'); g.addColorStop(1, '#e44a46'); cx.fillStyle = g; cx.fillRect(0, 0, W, GY + 2);
  g = cx.createRadialGradient(MCX, MCY, MR * 0.9, MCX, MCY, MR * 2.1); g.addColorStop(0, 'rgba(255,226,204,0.42)'); g.addColorStop(1, 'rgba(255,226,204,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  cx.fillStyle = '#fdf0e1'; disc(MCX, MCY, MR);
  cx.fillStyle = 'rgba(226,190,170,0.16)'; [[-60, -30, 34], [40, 20, 46], [-10, 64, 24], [70, -62, 18]].forEach((c) => disc(MCX + c[0], MCY + c[1], c[2]));
  roofs('#5a0c18', GY - 2, 22, 54, 3); roofs('#2c0610', GY, 10, 30, 9);
  cx.fillStyle = '#0b0508'; cx.fillRect(0, GY, W, H - GY);
  g = cx.createLinearGradient(0, GY, 0, GY + 46); g.addColorStop(0, 'rgba(228,74,70,0.32)'); g.addColorStop(1, 'rgba(228,74,70,0)'); cx.fillStyle = g; cx.fillRect(0, GY, W, 46);
  cx.globalAlpha = 0.8;
  for (let row = 0, y = GY + 16, h_ = 9; y < H + 30; row++, y += h_, h_ *= 1.12) {
    const w = h_ * 2.6; cx.fillStyle = row % 2 ? '#2b2933' : '#24232c';
    cx.beginPath(); for (let x = -w * 2 + (row % 2) * w / 2; x < W + w; x += w) { cx.moveTo(x, y); cx.lineTo(x + w * 0.88, y); cx.lineTo(x + w * 0.88 - h_ * 0.7, y + h_ * 0.8); cx.lineTo(x - h_ * 0.7, y + h_ * 0.8); cx.closePath(); } cx.fill();
  }
  cx.globalAlpha = 1; cx.fillStyle = BLK; cx.fillRect(0, GY, W, 11); cx.fillStyle = '#f6bba5'; cx.fillRect(0, GY - 0.5, W, 1.8);
}

// ---------- the katana: long, slightly curved, single edge. The edge is on the convex side and leads the cut ----------
function bladePts(a, b, w, sori, es) { // es: which side (+1 / -1 of the blade's normal) the edge is on
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * es, ny = dx / L * es, N = 12, sp = [], ed = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, bow = sori * 4 * t * (1 - t) * (1 + 0.5 * t), px = a[0] + dx * t + nx * bow, py = a[1] + dy * t + ny * bow;
    const tw = t < 0.88 ? w * (1 - 0.3 * t) : w * 0.74 * (1 - t) / 0.12; // kissaki: a short point
    sp.push([px - nx * tw * 0.42, py - ny * tw * 0.42]); ed.push([px + nx * tw * 0.58, py + ny * tw * 0.58]);
  }
  return { sp, ed };
}
function katana(T, al, bl, es, hot, gl) {
  const ux = Math.cos(al), uy = Math.sin(al), nx = -uy, ny = ux;
  const grip = [[T[0] - ux * 17, T[1] - uy * 17], [T[0] - ux * 1.5, T[1] - uy * 1.5]];
  line(grip, 4.8, '#2a1218'); // tsuka
  for (let i = 0; i < 5; i++) { const c = [T[0] - ux * (3 + i * 3), T[1] - uy * (3 + i * 3)]; line([[c[0] + nx * 2.3 + ux * 1.4, c[1] + ny * 2.3 + uy * 1.4], [c[0] - nx * 2.3 - ux * 1.4, c[1] - ny * 2.3 - uy * 1.4]], 0.9, 'rgba(255,214,196,0.85)'); }
  disc2(T[0] - ux * 18, T[1] - uy * 18, 2.5, '#3a1a20'); // kashira
  if (bl > 8) {
    const a = [T[0] + ux * 2, T[1] + uy * 2], b = [T[0] + ux * bl, T[1] + uy * bl], { sp, ed } = bladePts(a, b, 4.3, 3.0, es);
    cx.beginPath(); sp.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); for (let i = ed.length - 1; i >= 0; i--) cx.lineTo(ed[i][0], ed[i][1]); cx.closePath(); cx.fillStyle = '#dfe7f2'; cx.fill();
    line(sp, 0.9, '#6b7790'); line(ed, 1.4, hot ? '#ffb0b0' : '#fff');
    if (gl > 0) { const q = ed[Math.round(gl * (ed.length - 1))]; cx.fillStyle = '#fff'; cx.globalAlpha = 0.9; star(q[0], q[1], 5.5); cx.globalAlpha = 1; }
  }
  cx.save(); cx.translate(T[0], T[1]); cx.rotate(al); cx.fillStyle = '#16101a'; cx.beginPath(); cx.ellipse(0, 0, 1.9, 5.4, 0, 0, 7); cx.fill(); cx.strokeStyle = '#f0dcb8'; cx.lineWidth = 1; cx.stroke(); cx.restore(); // tsuba, round
}
function disc2(x, y, r, c) { cx.fillStyle = c; disc(x, y, r); }
function star(x, y, r) { cx.beginPath(); cx.moveTo(x - r, y); cx.lineTo(x, y - r * 0.28); cx.lineTo(x + r, y); cx.lineTo(x, y + r * 0.28); cx.closePath(); cx.moveTo(x, y - r); cx.lineTo(x + r * 0.28, y); cx.lineTo(x, y + r); cx.lineTo(x - r * 0.28, y); cx.closePath(); cx.fill(); }
