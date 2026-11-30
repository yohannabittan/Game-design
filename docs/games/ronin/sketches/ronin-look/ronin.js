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

// ---------- options ----------
// each: leg/torso lengths, arm length, and the pieces that make the silhouette
const OPTS = {
  A: { name: 'A  Lean and still', leg: 49, tor: 39, arm: 40, hipW: 4.5, flare: 3.5, hatW: 26, hatH: 8, tilt: 0.1, shW: 9, legW: 5, st: 0.8 },
  B: { name: 'B  Cloaked and ragged', leg: 40, tor: 31, arm: 36, hipW: 5.5, flare: 8, hatW: 38, hatH: 14, tilt: 0.16, shW: 10, legW: 7, st: 1 },
  C: { name: 'C  Broad and grounded', leg: 31, tor: 27, arm: 36, hipW: 9, flare: 11, hatW: 24, hatH: 12, tilt: -0.1, shW: 20, legW: 10, st: 1.35 },
};
const flut = (a, f = 1, ph = 0) => Math.sin(TT * 5 * f + ph) * a;
function ragged(x0, y0, x1, y1, n, depth, seed) { const r = mkRng(seed), pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(x0, x1, u) + (i % 2 ? -depth * 0.3 : 0), lerp(y0, y1, u) + (i % 2 ? depth * (0.5 + r()) : -depth * 0.2 * r())]); } return pts; }

function hat(o, head, tilt, shade) { // a wide sloped straw kasa, shading the face
  cx.save(); cx.translate(head[0], head[1] - 2); cx.rotate(tilt);
  const w = o.hatW, h = o.hatH;
  cx.beginPath(); cx.moveTo(-w * 0.95, 3); cx.quadraticCurveTo(-w * 0.42, -h * 0.35, -2, -h - 3); cx.quadraticCurveTo(w * 0.4, -h * 0.4, w, 4);
  cx.quadraticCurveTo(w * 0.35, 8.5, -w * 0.95, 3); cx.closePath(); cx.fill();
  cx.restore();
}
function head(o, p, S, tl, hot, id) { // S in torso frame: head centre; face turned +x, beard hint, lit eyes
  const hx = S[0], hy = S[1];
  disc(hx, hy, 5.3); poly([[hx - 1, hy + 3], [hx + 5, hy + 2], [hx + 4.5, hy + 8.5 + (id === 'C' ? 2.5 : 0)], [hx + 1, hy + 10 + (id === 'C' ? 2.5 : 0)], [hx - 2, hy + 6]]); // jaw and beard
  ln([[hx - 1, hy + 4], [hx - 2, hy + 12]], 4.2); // neck into the collar
}

function figure(o, id, p, rim) {
  const lean = p.lean + (id === 'B' ? 0.1 : 0), c = p.c * (id === 'C' ? 1.2 : id === 'A' ? 0.7 : 1), H0 = [p.hx, -(o.leg - c)];
  const rt = (q) => { const r = rot(q, lean); return [H0[0] + r[0], H0[1] + r[1]]; }; // torso frame -> figure frame
  const L = o.tor, SF = rt([o.shW * 0.42 + 1, -L + 3]), SB = rt([-o.shW * 0.42 - 1, -L + 4]);
  const fx = p.fx * o.st, bx = p.bx * o.st, fy = -(p.fl || 0), by = -(p.bl_ || 0);
  const t = TT, fl = (a, f, ph) => Math.sin(t * 5 * f + ph) * a * (p.wind || 1);
  cx.fillStyle = GC;
  // ---- hakama: two wide legs that flare toward the hem, a ragged hem ----
  const leg = (foot, fyy, kb, wscale) => {
    const hipL = [H0[0] - o.hipW, H0[1]], hipR = [H0[0] + o.hipW, H0[1]], fw = o.legW * wscale + o.flare * 0.6;
    const ankle = [foot, fyy], K1 = bend([H0[0], H0[1]], [foot, fyy], kb), kw = (o.hipW + fw * 0.5) * 0.9;
    cx.beginPath(); cx.moveTo(hipL[0], hipL[1]); cx.lineTo(K1[0] - kw, K1[1]); cx.lineTo(foot - fw, fyy - 1);
    const n = 5; for (let i = 0; i <= n; i++) { const u = i / n; cx.lineTo(lerp(foot - fw, foot + fw, u), fyy - (i % 2 ? 1 : -0.5) - (i % 2 ? 0 : 0)); }
    cx.lineTo(K1[0] + kw, K1[1]); cx.lineTo(hipR[0], hipR[1]); cx.closePath(); cx.fill();
    cx.beginPath(); cx.ellipse(foot + 2, fyy + 0.5, fw * 0.9, 2.2, 0, 0, 7); cx.fill();
  };
  leg(bx, by, 5 + (p.kb || 0), 1); leg(fx, fy, -4 - (p.kf || 0), 1);
  cx.beginPath(); cx.moveTo(H0[0] - o.hipW - 2, H0[1] - 3); cx.lineTo(H0[0] + o.hipW + 2, H0[1] - 3); cx.lineTo((fx + bx) / 2 + o.legW + o.flare, -2); cx.lineTo((fx + bx) / 2 - o.legW - o.flare, -2); cx.closePath(); cx.fill();
  // ---- torso frame ----
  cx.save(); cx.translate(H0[0], H0[1]); cx.rotate(lean);
  if (id === 'A') {
    poly([[-3, -L - 5], [4.5, -L - 5], [10, -L - 1], [15, -L + 6], [11, -L * 0.5], [10, 3], [-10, 3], [-10, -L * 0.5], [-15, -L + 7], [-10, -L - 1]]); // sloped shoulders, a robe that tapers to the waist
    cx.beginPath(); cx.moveTo(-10, 0); for (const q of ragged(-10, 0, 10.5, 0, 6, 8 + fl(1.5, 1, 0), 11)) cx.lineTo(q[0] - 0.5 * (q[1] > 3 ? 1 : 0), q[1] + 12); cx.lineTo(10.5, 3); cx.closePath(); cx.fill(); // robe skirt, ragged
    poly([[-9, -15], [10, -15], [10.5, -9], [-9.5, -9]]); // obi
    const kt = flut(4, 1.1, 1); poly([[-9, -13], [-18 - kt, -10], [-31 - kt * 1.6, -3 + flut(2, 1.3)], [-29 - kt * 1.6, 1 + flut(2, 1.3)], [-17 - kt, -6], [-9, -9]]); poly([[-9, -11], [-16 - kt, -3], [-22 - kt, 9 + flut(2, 1.5, 2)], [-26 - kt, 8 + flut(2, 1.5, 2)], [-18 - kt, -4], [-9, -8]]); // sash tails
  } else if (id === 'B') {
    poly([[-3, -L - 5], [5.5, -L - 5], [12, -L + 3], [10, -L * 0.5], [10.5, 3], [-10.5, 3], [-10, -L * 0.5], [-12, -L + 3]]);
    cx.beginPath(); cx.moveTo(-10, 0); for (const q of ragged(-10, 0, 11, 0, 6, 8 + fl(1.5, 1, 0), 21)) cx.lineTo(q[0], q[1] + 11); cx.lineTo(11, 3); cx.closePath(); cx.fill();
    poly([[-10, -14], [11, -14], [11, -8], [-10, -8]]);
    // the ragged cloak: hangs from the shoulders, streams behind, tattered edge
    const wv = fl(5, 0.9, 0), wv2 = fl(4, 1.3, 2);
    cx.beginPath(); cx.moveTo(-3, -L - 3); cx.quadraticCurveTo(-18 - wv * 0.4, -L - 1, -30 - wv, -L * 0.45); // down the back of the shoulders
    const hem = [[-48 - wv * 1.4, -L * 0.2], [-42 - wv, -L * 0.2 + 9], [-50 - wv * 1.5, 0 + 4 + wv2 * 0.4], [-40 - wv, 10], [-47 - wv2, 20 + wv * 0.3], [-33 - wv * 0.6, 14], [-34, 28 + wv2 * 0.5], [-24, 17], [-22, 31], [-14, 18], [-11, 28 + wv2 * 0.3]];
    hem.forEach((q) => cx.lineTo(q[0], q[1])); cx.lineTo(-5, 6); cx.lineTo(-4, -L * 0.4); cx.closePath(); cx.fill();
    ln([[-4, -L - 3], [8, -L + 2]], 5); // front fold at the neck, the cloak clasped
  } else {
    poly([[-3, -L - 4], [5, -L - 4], [10, -L], [30 * 0 + o.shW + 6, -L + 3], [o.shW + 8, -L + 8], [14, -L * 0.45], [15.5, 3], [-15.5, 3], [-14, -L * 0.45], [-o.shW - 8, -L + 8], [-o.shW - 6, -L + 3], [-10, -L]]); // wide stiff shoulders
    cx.beginPath(); cx.moveTo(-15.5, 0); for (const q of ragged(-15.5, 0, 16, 0, 6, 7 + fl(1, 1, 0), 31)) cx.lineTo(q[0], q[1] + 9); cx.lineTo(16, 3); cx.closePath(); cx.fill();
    poly([[-14, -13], [15, -13], [15.5, -6], [-14.5, -6]]);
    ln([[-15, -9], [-23 - fl(3, 1.1, 1), -5], [-31 - fl(4, 1.2, 1), 3]], 3.4);
  }
  // sash line accents (the moon catches them), collar, the lit hint inside the body
  const accent = 'rgba(255,214,196,0.0)';
  cx.restore();
  // ---- the scabbard at the hip: stays on his belt ----
  const sa = 3.0 + lean * 0.6, M = p.mouth || rt([5.5, -13]), su = [Math.cos(sa), Math.sin(sa)], sl = p.saya || 40;
  const tail = [M[0] + su[0] * sl, M[1] + su[1] * sl];
  // ---- arms: a shoulder, an elbow that bends like an elbow, a hand on the grip ----
  const ux = Math.cos(p.al), uy = Math.sin(p.al), T = p.sheathe ? [M[0] - ux * p.bl, M[1] - uy * p.bl] : p.T;
  const Fh = [T[0] - ux * 5.5, T[1] - uy * 5.5], Rh = [T[0] - ux * 13.5, T[1] - uy * 13.5];
  const armW = id === 'C' ? 7.2 : id === 'B' ? 6 : 5.4, slv = id === 'B' ? 18 : id === 'C' ? 9 : 15;
  const arm = (Sh, Hd, k, w, fut) => {
    const d = Math.hypot(Hd[0] - Sh[0], Hd[1] - Sh[1]), ratio = d / o.arm; if (ratio > 1.02) (window.__over = window.__over || []).push(`${id} ${p.nm || ''} arm ${ratio.toFixed(2)}`);
    const E = bend(Sh, Hd, k * Math.max(0.2, 1 - ratio * 0.6) * 1.6); const sv = cx.fillStyle; if (!rim) cx.fillStyle = '#1e141b'; line([Sh, E, Hd], w, rim ? GC : '#1e141b'); if (!rim) line([[Sh[0], Sh[1] - w * 0.3], [E[0], E[1] - w * 0.38], [Hd[0], Hd[1] - w * 0.3]], 0.9, 'rgba(255,200,185,0.38)');
    // the sleeve: loose cloth falling from the elbow, fluttering
    const mid = [(E[0] + Hd[0]) / 2, (E[1] + Hd[1]) / 2], drop = [mid[0] - 3 + fl(2.5, 1.4, fut), mid[1] + slv + fl(2, 1.1, fut)], drop2 = [E[0] - 1, E[1] + slv * 0.85 + fl(2, 1.3, fut + 1)];
    cx.beginPath(); cx.moveTo(E[0] - 1, E[1] - 2); cx.lineTo(drop2[0], drop2[1]); if (id === 'B') { cx.lineTo(drop2[0] + 4, drop2[1] - 5 + fl(1, 1, 1)); cx.lineTo(drop[0] - 5, drop[1] + 2); cx.lineTo(drop[0] + 1, drop[1] - 4); } cx.lineTo(drop[0], drop[1]); cx.lineTo(Hd[0] - 2, Hd[1] + 2); cx.closePath(); cx.fill();
    if (!rim) { cx.strokeStyle = 'rgba(255,200,185,0.3)'; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(E[0] - 1, E[1] - 2); cx.lineTo(drop2[0], drop2[1]); cx.stroke(); }
    disc(Hd[0], Hd[1], 3.4); cx.fillStyle = sv;
    return E;
  };
  const eb = id === 'C' ? 7 : 6;
  const rimTop = []; // arm edges
  GC_arms(arm, SB, Rh, SF, Fh, eb, armW);
  // ---- head, beard, hat ----
  const hd = rt([id === 'B' ? 8 : id === 'A' ? 6 : 4, -L - 9 - (id === 'C' ? 1 : 0)]);
  cx.fillStyle = GC; const hs = id === 'C' ? 1.12 : 1;
  cx.save(); cx.translate(hd[0], hd[1]); cx.rotate(lean * 0.4 + (p.hl || 0)); cx.scale(hs, hs);
  disc(0, 0, 5.3); poly([[-1, 3], [5, 2], [4.8, 8.5], [1, 11], [-2, 6]]); if (id !== 'A') poly([[0, 6], [5.5, 6], [4, 13], [-1, 10]]);
  ln([[-1, 2], [-2, 10]], 4.4);
  cx.restore();
  cx.save(); cx.translate(hd[0], hd[1]); cx.rotate(lean * 0.3 + o.tilt + (p.hl || 0)); cx.scale(hs, hs); hat(o, [0, -2], 0); cx.restore();
  if (!rim) { cx.save(); cx.translate(hd[0], hd[1]); cx.rotate(lean * 0.4 + (p.hl || 0)); cx.fillStyle = p.hot ? '#ff6a6a' : '#f3dccf'; cx.fillRect(1.6, 2.6, 4, 1.5); cx.restore(); }
  return { M, tail, T, sa, su };
}
function GC_arms(arm, SB, Rh, SF, Fh, eb, w) { arm(SB, Rh, -eb, w, 0); arm(SF, Fh, -eb, w + 0.8, 2); }

function drawFigure(optId, pose, x, y, t, o2) {
  const o = OPTS[optId]; TT = t || 0; const p = pose;
  cx.save(); cx.translate(x, y); cx.scale(K, K);
  const ro = [clamp((MCX - x) / 60, -1, 1) * 1.9, -1.4];
  window.__over = window.__over || [];
  // rim pass (offset toward the moon), then the black figure
  cx.save(); cx.translate(ro[0] / K * 1.15, ro[1] / K * 1.15); GC = RIMC; const info = figure(o, optId, p, true); sayaDraw(info, p, true); cx.restore();
  GC = BLK; const f = figure(o, optId, p, false); sayaDraw(f, p, false);
  // eyes: lit slits under the brim
  // katana over the figure
  const hot = p.hot; katana(f.T, p.al, p.bl, p.es, hot, p.glint || 0);
  // the lit eye
  cx.restore();
  return f;
}
function sayaDraw(f, p, rim) {
  const { M, tail } = f; cx.save(); line([M, bendSaya(M, tail), tail], 4.6, rim ? RIMC : '#120b0f'); if (!rim) { line([[M[0], M[1] - 1.4], [(M[0] + tail[0]) / 2, (M[1] + tail[1]) / 2 - 1.4]], 0.8, 'rgba(255,214,196,0.35)'); cx.fillStyle = '#ff3a3a'; disc(tail[0], tail[1], 1.6); } cx.restore();
}
function bendSaya(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 1.5]; }

// ---------- poses ----------
const D = { hx: 2, c: 5, lean: 0.05, fx: 14, bx: -12, fl: 0, bl_: 0, al: 0.42, bl: 76, es: 1, hl: 0, wind: 1, hot: false, glint: 0.55, T: [24, -47], kb: 0, kf: 0 };
const POSES = {
  ready: { nm: 'ready', hx: 2, c: 5, lean: 0.05, fx: 15, bx: -13, al: 0.42, T: [25, -47], glint: 0.6 },
  swing: { nm: 'swing', hx: 6, c: 8, lean: 0.24, fx: 26, bx: -18, al: -0.5, T: [44, -66], glint: 0.4, wind: 2.2, hl: 0.06 },
  follow: { nm: 'follow', hx: 9, c: 12, lean: 0.3, fx: 30, bx: -17, al: 0.66, T: [37, -50], glint: 0.75, wind: 1.8, hl: 0.1 },
  exposed: { nm: 'exposed', hx: -9, c: 9, lean: -0.3, fx: 20, bx: -30, fl: 5, al: -2.5, T: [-6, -83], hot: true, glint: 0.3, wind: 2.5, hl: -0.1, kf: 4 },
  sheathe: { nm: 'sheathe', hx: 1, c: 3, lean: 0.07, fx: 10, bx: -10, sheathe: true, bl: 36, al: 3.0 + 0.04, glint: 0.2, mouth: null },
};
function P(nm) { return Object.assign({}, D, POSES[nm]); }
// ---------- helpers for the pages ----------
function render(ctx) { cx = ctx; }
function trailDraw(pts) { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], k = i / pts.length; cx.fillStyle = `rgba(255,48,60,${0.5 * k})`; cx.beginPath(); cx.moveTo(a[0][0], a[0][1]); cx.lineTo(a[1][0], a[1][1]); cx.lineTo(b[1][0], b[1][1]); cx.lineTo(b[0][0], b[0][1]); cx.closePath(); cx.fill(); line([a[1], b[1]], 1 + 3 * k, `rgba(255,255,255,${k})`); } }
