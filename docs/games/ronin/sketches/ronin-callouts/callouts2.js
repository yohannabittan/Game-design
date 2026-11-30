// Small on-theme call-outs. D brushed word, E seal, F steel engraving. Each: fn(o, ev, age), age in frames since the cut.
const PAL = { black: '#0a0709', pale: '#fdf0e1', pale2: '#f6cfba', red: '#e44a46', red2: '#a91d27', gold: '#e8c36a', steel: '#e6edf3' };
const EVT = BT.map((B, b) => B.word && { b, f: fk(b) + 1, kind: B.kind, seed: 3 + b * 11 }).filter(Boolean);
const WORD = { clean: 'CLEAN', neck: 'THE NECK', parry: 'PARRY', deflect: 'DEFLECT', disarm: 'DISARMED' };
// anchor = centre of the whole call-out; ang = the line the cut ran along; to = which way the cut point lies (+1 right, -1 left)
const SPOT = {
  graze: { x: 604, y: 198, ang: 0.3 },
  clean: { x: 214, y: 206, ang: -0.32, to: 1 },
  neck: { x: 706, y: 146, ang: -0.04, to: -1 },
  parry: { x: 172, y: 172, ang: 0, to: 1 },
  deflect: { x: 706, y: 150, ang: -0.18, to: -1 },
  disarm: { x: 186, y: 188, ang: -0.22, to: 1 },
};
const LIFE = { clean: 12, neck: 12, parry: 12, deflect: 12, disarm: 15, graze: 11 };
const CAP = { clean: 15, neck: 15, parry: 15, deflect: 15, disarm: 20, graze: 12 };
const hsh = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const nzz = (seed, x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hsh(seed * 57.3 + i) * (1 - u) + hsh(seed * 57.3 + i + 1) * u; };
const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mixc = (a, b, t) => { const p = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
const isGold = (k) => k === 'disarm';

// ---- glyph layout: word -> polylines in px, centred on (0,0). Uses font.js's glyph skeletons. ----
function layout(str, cap, sx, track, slant, jit, seed) {
  const r = mkRng(seed), paths = []; let pen = 0;
  for (const ch of str) {
    const g = GL[ch] || GL[' '], lw = g.w * sx * cap, rt = (r() - 0.5) * jit * 0.1, dy = (r() - 0.5) * jit * cap * 0.06, wk = 0.82 + r() * 0.4 * (jit ? 1 : 0), cr = Math.cos(rt), sr = Math.sin(rt);
    for (const sb of g.subs) { if (sb.pts.length < 2) continue;
      const pts = sb.pts.map(([u, v]) => { const x0 = (u - g.w / 2) * sx * cap, y0 = (v - 0.5) * cap, x = x0 * cr - y0 * sr, y = x0 * sr + y0 * cr + dy; return [pen + lw / 2 + x - slant * y, y]; });
      if (sb.closed) pts.push(pts[0].slice());
      paths.push({ pts, wk });
    }
    pen += lw + track * cap;
  }
  const w = pen - track * cap; paths.forEach((p) => p.pts.forEach((q) => (q[0] -= w / 2)));
  return { paths, w };
}
const chaikin = (pts, n) => { for (let k = 0; k < n; k++) { const out = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } out.push(pts[pts.length - 1]); pts = out; } return pts; };
function resamp(pts, step) {
  const out = [{ x: pts[0][0], y: pts[0][1], s: 0 }]; let acc = 0, next = step;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (acc + d >= next) { const u = (next - acc) / d; out.push({ x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, s: next }); next += step; } acc += d; }
  const L = out[out.length - 1].s || 1, K = 3;
  out.forEach((p, i) => { const a = out[Math.max(0, i - K)], b = out[Math.min(out.length - 1, i + K)], dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1; p.nx = -dy / m; p.ny = dx / m; p.t = p.s / L; });
  return out;
}
// one dry brush stroke: bristle lines of uneven weight and ragged edges; fades to dry at the tail
function bristles(g, P, W, seed, tones, o) {
  const NBr = o.nb || 9, dryS = o.dry0 == null ? 0.55 : o.dry0, dryA = o.dryAmt == null ? 0.9 : o.dryAmt, base = o.base == null ? 0.08 : o.base;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < NBr; i++) {
    const off = ((i + 0.5) / NBr) * 2 - 1, thr = 0.3 + 0.75 * hsh(seed + i * 7.7) + Math.abs(off) * 0.4, cm = 0.15 + 0.85 * hsh(seed + i * 1.9);
    g.strokeStyle = mixc(tones[0], tones[1], cm * (1 - Math.abs(off) * 0.3)); g.globalAlpha = Math.min(1, 0.6 + 0.4 * hsh(seed + i * 5.3) + 0.2);
    g.lineWidth = Math.max(1, (W / NBr) * 2.2);
    let down = false; g.beginPath();
    for (const q of P) {
      const t = q.t, w = W * (0.7 + 0.3 * Math.pow(Math.sin(Math.PI * (0.04 + 0.92 * t)), 0.5)) * (0.82 + 0.36 * nzz(seed * 3.1, q.s / (o.ws || 14))) * (o.taper ? 1 - 0.85 * sst(o.taper, 1, t) : 1);
      const D = base + sst(dryS, 1, t) * dryA, vis = nzz(seed + i * 13.7, q.s / (o.ds || 7)) + (t < 0.06 ? 0.5 : 0) > D * thr * 1.6;
      const e = (nzz(seed + i * 3.3, q.s / 12) - 0.5) * w * 0.22 * Math.abs(off), d = off * w / 2 + e, x = q.x + q.nx * d, y = q.y + q.ny * d;
      if (vis) { if (!down) { g.moveTo(x, y); down = true; } else g.lineTo(x, y); } else down = false;
    }
    g.stroke();
  }
  g.restore();
}

// ---- D: brushed word + underline, cached as ink canvases at 4x ----
const SS = 4, INK_C = {};
function inkWord(k, str) {
  const key = k; if (INK_C[key]) return INK_C[key];
  const cap = CAP[k], L = layout(str, cap, 0.8, 0.28, 0.1, 0.8, 5 + str.length), cw = Math.ceil((L.w + cap) * SS), ch = Math.ceil(cap * 2 * SS), c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'); g.translate(cw / 2, ch / 2); g.scale(SS, SS);
  const tones = isGold(k) ? ['#c99a3a', '#f4dc94'] : ['#e8c3ab', '#fff6ea'];
  L.paths.forEach((p, i) => { const P = resamp(chaikin(p.pts, 2), 0.3); bristles(g, P, cap * 0.25 * p.wk, 31 + i * 7, tones, { nb: 8, ws: 3.5, ds: 2.6, dry0: 0.78, dryAmt: 0.5, taper: 0.88, base: 0.02 }); });
  return (INK_C[key] = { c, cw, ch, w: L.w, cap });
}
const ULN_C = {};
function inkLine(k, len) {
  if (ULN_C[k]) return ULN_C[k]; const th = CAP[k] * 0.3, c = document.createElement('canvas'); c.width = Math.ceil((len + 20) * SS); c.height = Math.ceil(th * 3 * SS); const g = c.getContext('2d'); g.translate(10 * SS, c.height / 2); g.scale(SS, SS);
  const pts = chaikin([[0, 0.8], [len * 0.3, -0.5], [len * 0.7, 0.4], [len, -0.6]], 3), tones = isGold(k) ? ['#b98a2f', '#e8c36a'] : ['#cfae98', '#f6e4d2'];
  bristles(g, resamp(pts, 0.3), th * 0.8, 77 + len, tones, { nb: 6, ws: 8, ds: 3, dry0: 0.3, dryAmt: 1.1, taper: 0.55 });
  return (ULN_C[k] = { c, th });
}
function calloutD(o, ev, age) {
  const k = ev.kind, S = SPOT[k], life = LIFE[k]; if (age < 0 || age >= life) return;
  if (k === 'graze') { plainTen(o, S, age, 'D'); return; }
  const I = inkWord(k, WORD[k]), a = age < life - 6 ? 1 : Math.max(0, 1 - (age - (life - 6)) / 6), u = cl01((age + 1) / 3), sc = age === 0 ? 1.12 : age === 1 ? 1.04 : 1;
  const rot = S.ang * 0.18, wW = I.cw / SS, hH = I.ch / SS;
  o.save(); o.translate(S.x, S.y); o.rotate(rot); o.scale(sc, sc); o.globalAlpha = a;
  o.save(); o.beginPath(); o.rect(-wW / 2, -hH / 2, wW * u, hH); o.clip();
  o.shadowColor = 'rgba(10,7,9,.95)'; o.shadowBlur = 5; o.drawImage(I.c, -wW / 2, -hH / 2, wW, hH); o.shadowBlur = 3; o.drawImage(I.c, -wW / 2, -hH / 2, wW, hH); o.restore();
  const len = I.w * 0.92, U = inkLine(k, len), u2 = cl01((age - 1) / 3.5);
  if (u2 > 0) { o.save(); o.translate(0, I.cap * 0.78 + 1); o.rotate(S.ang * 0.5 - rot); const uw = U.c.width / SS, uh = U.c.height / SS; o.beginPath(); o.rect(-len / 2 - 10, -uh, (len + 20) * u2, uh * 2); o.clip(); o.shadowColor = 'rgba(10,7,9,.9)'; o.shadowBlur = 4; o.drawImage(U.c, -len / 2 - 10, -uh / 2, uw, uh); o.restore(); }
  o.restore();
}

// ---- plain small ten for a graze, in each style's own hand ----
function plainTen(o, S, age, st) {
  const al = age < 6 ? 1 : Math.max(0, 1 - (age - 6) / 5), up = age * 0.9, cap = CAP.graze;
  o.save(); o.globalAlpha = al; o.translate(S.x, S.y - up);
  if (st === 'D') { const c = inkWord('graze', '10'); const w = c.cw / SS, h = c.ch / SS; o.shadowColor = 'rgba(10,7,9,.9)'; o.shadowBlur = 4; o.drawImage(c.c, -w / 2, -h / 2, w, h); }
  else strokeWord(o, '10', cap, { sx: 0.8, track: st === 'F' ? 0.5 : 0.3, lw: st === 'F' ? 1.2 : 1.7, col: st === 'F' ? PAL.steel : PAL.pale, x: 0, y: 0, halo: true, cap: st === 'F' ? 'butt' : 'square' });
  o.restore();
}

// ---- shared: stroke a laid-out word as thin vector lines, with a dark halo underneath for legibility ----
function strokeWord(o, str, cap, c) {
  const L = layout(str, cap, c.sx, c.track, c.slant || 0, 0, 1); o.save(); o.translate(c.x, c.y); o.lineJoin = 'miter'; o.miterLimit = 4; o.lineCap = c.cap || 'square';
  const path = () => { o.beginPath(); for (const p of L.paths) p.pts.forEach((q, i) => (i ? o.lineTo(q[0], q[1]) : o.moveTo(q[0], q[1]))); };
  if (c.halo) { path(); o.strokeStyle = 'rgba(10,7,9,.62)'; o.lineWidth = c.lw + 5.5; o.lineJoin = 'round'; o.stroke(); o.lineJoin = 'miter'; }
  if (c.shadow) { o.save(); o.translate(c.shadow, c.shadow); path(); o.strokeStyle = 'rgba(10,7,9,.9)'; o.lineWidth = c.lw + 0.6; o.stroke(); o.restore(); }
  path(); o.strokeStyle = c.col; o.lineWidth = c.lw; o.stroke(); o.restore(); return L;
}

// ---- E: the seal ----
function sealMark(o, k, col, ink) {
  o.lineCap = 'round'; o.lineJoin = 'round'; o.strokeStyle = col; o.fillStyle = col; o.lineWidth = 1.9;
  if (k === 'clean') { o.beginPath(); o.moveTo(-5.5, 5); o.lineTo(5.5, -5); o.stroke(); o.lineWidth = 1; o.beginPath(); o.moveTo(-5, 6.6); o.lineTo(-1, 3.2); o.stroke(); }
  else if (k === 'neck') { o.beginPath(); o.moveTo(-6, -4.5); o.lineTo(-1.6, -4.5); o.lineTo(0, -1); o.lineTo(1.6, -4.5); o.lineTo(6, -4.5); o.lineTo(6, 5.5); o.lineTo(-6, 5.5); o.closePath(); o.fill(); }
  else if (k === 'parry') { o.beginPath(); o.moveTo(-5, -5); o.lineTo(5, 5); o.moveTo(5, -5); o.lineTo(-5, 5); o.stroke(); }
  else if (k === 'deflect') { o.beginPath(); o.moveTo(-6, 5); o.lineTo(0, -3); o.lineTo(6, 5); o.stroke(); o.beginPath(); o.moveTo(-2.5, 6.5); o.lineTo(2.5, 6.5); o.stroke(); }
  else if (k === 'disarm') { // an open hand: palm and four fingers and a thumb, no more
    o.lineWidth = 1.7; o.fillStyle = col; o.beginPath(); o.arc(0, 3.4, 3.1, 0, 7); o.fill();
    [[-3.6, -1.2, -5.1, -5.6], [-1.2, -1.8, -1.8, -7], [1.3, -1.8, 1.8, -7], [3.6, -1.2, 5.1, -5.6]].forEach(([a, b, c, d]) => { o.beginPath(); o.moveTo(a, b + 2); o.lineTo(c, d); o.stroke(); });
    o.beginPath(); o.moveTo(-3, 4.4); o.lineTo(-6.6, 1.2); o.stroke();
  }
}
function drawSeal(o, k, x, y, tilt, sc, al, size) {
  const hs = size / 2, r = 4;
  o.save(); o.translate(x, y); o.rotate(tilt); o.scale(sc, sc); o.globalAlpha = al;
  const rr = (m) => { o.beginPath(); o.moveTo(-hs + m + r, -hs + m); o.arcTo(hs - m, -hs + m, hs - m, hs - m, r); o.arcTo(hs - m, hs - m, -hs + m, hs - m, r); o.arcTo(-hs + m, hs - m, -hs + m, -hs + m, r); o.arcTo(-hs + m, -hs + m, hs - m, -hs + m, r); o.closePath(); };
  const gold = isGold(k);
  rr(-1.6); o.fillStyle = PAL.black; o.fill();
  rr(0); o.fillStyle = gold ? PAL.pale : '#c0262e'; o.fill(); o.lineWidth = gold ? 1.7 : 1; o.strokeStyle = gold ? PAL.gold : '#f08a7e'; o.stroke();
  rr(2.4); o.lineWidth = 0.8; o.strokeStyle = gold ? 'rgba(232,195,106,.7)' : 'rgba(253,240,225,.5)'; o.stroke();
  const rz = mkRng(size * 7 + k.length); for (let i = 0; i < 5; i++) { o.fillStyle = gold ? PAL.pale : '#c0262e'; o.globalAlpha = al * 0.9; o.fillRect((rz() - 0.5) * (size - 4), (rz() - 0.5) * (size - 4), 1.2, 1.2); }
  o.globalAlpha = al; o.save(); o.scale(size / 20, size / 20); sealMark(o, k, gold ? '#8d1620' : PAL.pale); o.restore();
  o.restore();
}
function calloutE(o, ev, age) {
  const k = ev.kind, S = SPOT[k], life = LIFE[k]; if (age < 0 || age >= life) return;
  if (k === 'graze') { plainTen(o, S, age, 'E'); return; }
  const cap = k === 'disarm' ? 18 : 15, size = k === 'disarm' ? 24 : 20, track = 0.5, a = age < life - 5 ? 1 : Math.max(0, 1 - (age - (life - 5)) / 5);
  const L = layout(WORD[k], cap, 0.78, track, 0, 0, 1), gap = 8, tot = size + gap + L.w, x0 = S.x - tot / 2, sx = x0 + size / 2, wx = x0 + size + gap + L.w / 2;
  const tilt = (ev.seed % 2 ? -0.1 : 0.08), sc = age === 0 ? 1.7 : age === 1 ? 0.9 : age === 2 ? 1.06 : age === 3 ? 0.99 : 1, sal = age === 0 ? 0.55 : 1;
  // the dust ring that thumps out from under the seal
  if (age >= 1 && age <= 6) { const q = (age - 1) / 5; o.save(); o.globalAlpha = 0.55 * (1 - q); o.strokeStyle = PAL.pale2; o.lineWidth = 1.5 * (1 - q) + 0.5; o.beginPath(); o.ellipse(sx, S.y + size * 0.3, size * 0.55 + q * 20, size * 0.2 + q * 7, 0, 0, 7); o.stroke();
    const r = mkRng(ev.seed + 3); o.fillStyle = PAL.pale2; for (let i = 0; i < 7; i++) { const an = (i / 7) * 6.283 + r() * 0.5, d = size * 0.6 + q * (14 + r() * 10); o.globalAlpha = 0.5 * (1 - q); o.beginPath(); o.arc(sx + Math.cos(an) * d, S.y + size * 0.3 + Math.sin(an) * d * 0.35, 1.2 * (1 - q) + 0.3, 0, 7); o.fill(); } o.restore(); }
  o.save(); o.globalAlpha = a; drawSeal(o, k, sx, S.y, tilt, sc, sal, size); o.restore();
  if (age >= 1) { const wa = a * cl01((age - 0.5) / 2); o.save(); o.globalAlpha = wa; strokeWord(o, WORD[k], cap, { sx: 0.78, track, lw: cap * 0.13, col: PAL.pale, x: wx, y: S.y, halo: true }); o.restore(); }
}

// ---- F: steel engraving ----
const GT = document.createElement('canvas'); GT.width = 300; GT.height = 60; const gt = GT.getContext('2d');
function calloutF(o, ev, age) {
  const k = ev.kind, S = SPOT[k], life = LIFE[k]; if (age < 0 || age >= life) return;
  if (k === 'graze') { plainTen(o, S, age, 'F'); return; }
  const cap = k === 'disarm' ? 19 : 15, track = 0.62, gold = isGold(k), col = gold ? PAL.gold : PAL.steel, lw = cap * 0.1 + 0.3;
  const a = age < life - 5 ? 1 : Math.max(0, 1 - (age - (life - 5)) / 5), wa = a * cl01((age + 1) / 2.5), L = layout(WORD[k], cap, 0.74, track, 0, 0, 1);
  o.save(); o.translate(S.x, S.y); o.globalAlpha = wa;
  // letters resolve from the middle out: the reveal opens symmetrically
  const open = cl01((age + 1) / 3); o.beginPath(); o.rect(-L.w / 2 * open - 3, -cap, (L.w * open + 6), cap * 2); o.clip();
  strokeWord(o, WORD[k], cap, { sx: 0.74, track, lw, col, x: 0, y: 0, halo: true, shadow: 0.9, cap: 'butt' });
  o.restore();
  // hairline glint, once (twice and longer for DISARMED)
  const sweeps = gold ? [[1, 5.5], [5, 11]] : [[2, 7]];
  for (const [a0, a1] of sweeps) {
    if (age < a0 || age > a1) continue; const u = (age - a0) / (a1 - a0), gx = -L.w / 2 - 14 + (L.w + 28) * u;
    gt.setTransform(1, 0, 0, 1, 0, 0); gt.clearRect(0, 0, 300, 60); gt.translate(150, 30); gt.save(); gt.lineJoin = 'miter'; gt.lineCap = 'butt'; gt.strokeStyle = '#fff'; gt.lineWidth = lw + 0.6; gt.beginPath(); for (const p of L.paths) p.pts.forEach((q, i) => (i ? gt.lineTo(q[0], q[1]) : gt.moveTo(q[0], q[1]))); gt.stroke(); gt.restore();
    gt.globalCompositeOperation = 'source-in'; gt.fillStyle = 'rgba(255,255,255,1)'; gt.beginPath(); const sl = 0.5; gt.moveTo(gx - 1.2 + sl * cap, -cap); gt.lineTo(gx + 1.2 + sl * cap, -cap); gt.lineTo(gx + 1.2 - sl * cap, cap); gt.lineTo(gx - 1.2 - sl * cap, cap); gt.closePath(); gt.fill();
    gt.globalCompositeOperation = 'source-over';
    o.save(); o.globalAlpha = a; o.globalCompositeOperation = 'lighter'; o.drawImage(GT, S.x - 150, S.y - 30); o.drawImage(GT, S.x - 150, S.y - 30); o.restore();
    o.save(); o.globalAlpha = a * 0.8 * Math.sin(Math.PI * u); o.strokeStyle = '#fff'; o.lineWidth = 0.7; o.beginPath(); o.moveTo(S.x + gx - 5 + 0, S.y + cap * 0.0); o.lineTo(S.x + gx + 5, S.y); o.stroke(); o.restore();
  }
  // the line along the cut, from the word's end that faces the cut
  const dir = S.to, ex = S.x + dir * (L.w / 2 + 6), ey = S.y, len = (gold ? 74 : 52) * cl01((age - 0.5) / 3), ca = Math.cos(S.ang * 0.9) * dir, sa = Math.sin(S.ang * 0.9) * dir * (dir > 0 ? 1 : 1);
  if (len > 0) { const x1 = ex + ca * len, y1 = ey + sa * len, g = o.createLinearGradient(ex, ey, x1, y1); g.addColorStop(0, gold ? 'rgba(232,195,106,.95)' : 'rgba(230,237,243,.95)'); g.addColorStop(1, gold ? 'rgba(232,195,106,0)' : 'rgba(230,237,243,0)');
    o.save(); o.globalAlpha = a; o.lineWidth = 0.9; o.strokeStyle = g; o.beginPath(); o.moveTo(ex, ey); o.lineTo(x1, y1); o.stroke(); o.lineWidth = 0.7; o.strokeStyle = 'rgba(10,7,9,.5)'; o.beginPath(); o.moveTo(ex, ey + 1.2); o.lineTo(x1, y1 + 1.2); o.stroke(); o.fillStyle = gold ? PAL.gold : PAL.steel; o.beginPath(); o.arc(ex - dir * 0, ey, 1.2, 0, 7); o.fill(); o.restore(); }
}
const CALLOUT = { D: calloutD, E: calloutE, F: calloutF };
function drawCallouts(o, style, n) { for (const ev of EVT) CALLOUT[style](o, ev, n - ev.f); }
