// Call-out styles A (comic burst), B (brush slash), C (stamp). Each: fn(o, ev, age) with age in frames since the cut.
const PAL = { black: '#0a0709', pale: '#fdf0e1', pale2: '#f6cfba', red: '#e44a46', red2: '#a91d27', gold: '#e8c36a' };
const EVT = BT.map((B, b) => B.word && { b, f: fk(b) + 1, kind: B.kind, seed: 3 + b * 11 }).filter(Boolean);
// where each sits (near the fight, above the ronin's reach), the line it was cut along, and a width for the word
const SPOT = {
  graze: { x: 612, y: 196, ang: 0.3, w: 30 }, clean: { x: 172, y: 118, ang: -0.3, w: 200 }, neck: { x: 700, y: 104, ang: -0.04, w: 210 },
  parry: { x: 178, y: 150, ang: 0, w: 205 }, deflect: { x: 726, y: 92, ang: -0.18, w: 250 }, disarm: { x: 172, y: 64, ang: -0.2, w: 300 },
};
const WORD = { clean: 'CLEAN!', neck: 'THE NECK!', parry: 'PARRY!', deflect: 'DEFLECT!', disarm: 'DISARMED!' };
const isKill = (k) => k === 'clean' || k === 'neck' || k === 'graze';
const pop = (a) => cl01(a);
const burstPts = (cx0, cy0, rx, ry, N, seed, jag, rot) => { const r = mkRng(seed), P = []; for (let i = 0; i < N * 2; i++) { const a = rot + (i / (N * 2)) * 6.283 + (r() - 0.5) * 0.08, rr = i % 2 ? 0.66 + r() * 0.08 : 1 + (r() - 0.5) * jag; P.push([cx0 + Math.cos(a) * rx * rr, cy0 + Math.sin(a) * ry * rr]); } return P; };
const polyPath = (o, P) => { o.beginPath(); P.forEach((p, i) => (i ? o.lineTo(p[0], p[1]) : o.moveTo(p[0], p[1]))); o.closePath(); };

// ---------- A: comic burst ----------
const A_LINES = { clean: [['CLEAN!', 215]], neck: [['THE', 96], ['NECK!', 232]], parry: [['PARRY!', 222]], deflect: [['DEFLECT!', 250]], disarm: [['DISARMED!', 282]] };
function calloutA(o, ev, age) {
  const k = ev.kind, S0 = SPOT[k], LIFE = 14; if (age < 0 || age >= LIFE) return;
  if (k === 'graze') { // a small plain ten
    const up = age * 1.3, al = age < 9 ? 1 : 1 - (age - 9) / 4, sz = 21, sc = age === 0 ? 0.6 : age === 1 ? 1.2 : 1;
    drawText(o, '10', { x: S0.x, y: S0.y - up, size: sz, sx: 0.78, weight: 0.2, slant: 0.2, scale: sc, seed: 2, passes: [{ w: 6, col: PAL.black }, { w: 0, col: PAL.pale }] });
    return;
  }
  let sc, al = 1; const hold = age < 11;
  if (age === 0) { sc = 0.4; al = 0.7; } else if (age === 1) sc = 1.2; else if (age === 2) sc = 1.08; else if (age === 3) sc = 0.97; else if (hold) sc = 1 + (age % 2 ? 0.012 : 0); else if (age === 11) { sc = 1.1; } else if (age === 12) { sc = 1.3; al = 0.5; } else { sc = 1.55; al = 0.2; }
  const rot = (S0.ang * 0.3) + (ev.seed % 2 ? 0.05 : -0.05), lines = A_LINES[k], r = mkRng(ev.seed);
  // sizes and stack
  const info = lines.map(([s, w]) => { const size = widthSize(s, 0.78, 0.24, 0.21, w); return { s, size, w }; });
  const totH = info.reduce((a, l) => a + l.size * 1.06, 0), maxW = Math.max(...info.map((l) => l.w));
  const tier = { clean: 1, neck: 2, parry: 2, deflect: 2, disarm: 3 }[k];
  const bx = S0.x, by = S0.y + (k === 'neck' ? 6 : 0), rx = maxW * 0.62 + 18, ry = totH * 0.72 + 16;
  o.save(); o.translate(bx, by); o.rotate(rot); o.scale(sc, sc); o.globalAlpha = al; o.translate(-bx, -by);
  if (k === 'disarm') { // clean radiating rays, no jagged blood-burst
    const R = rx * 1.12, nR = 22; for (let i = 0; i < nR; i++) { const a = (i / nR) * 6.283 + 0.07, a2 = a + 0.1; o.beginPath(); o.moveTo(bx + Math.cos(a) * ry * 0.5, by + Math.sin(a) * ry * 0.5); o.lineTo(bx + Math.cos(a - 0.04) * R * (i % 2 ? 0.8 : 1), by + Math.sin(a - 0.04) * R * (i % 2 ? 0.8 : 1) * ry / rx * 1.3); o.lineTo(bx + Math.cos(a2) * ry * 0.5, by + Math.sin(a2) * ry * 0.5); o.closePath(); o.fillStyle = 'rgba(253,240,225,.9)'; o.fill(); }
    o.fillStyle = 'rgba(10,7,9,.78)'; o.beginPath(); o.ellipse(bx, by, rx * 0.8, ry * 0.8, 0, 0, 7); o.fill(); o.strokeStyle = PAL.pale; o.lineWidth = 3; o.stroke();
    o.strokeStyle = PAL.gold; o.lineWidth = 1.4; o.beginPath(); o.ellipse(bx, by, rx * 0.8 - 6, ry * 0.8 - 6, 0, 0, 7); o.stroke();
  } else {
    const N = 9 + tier * 3, P1 = burstPts(bx, by, rx, ry, N, ev.seed, 0.22, 0.1), P2 = burstPts(bx, by, rx * 0.8, ry * 0.8, N, ev.seed + 5, 0.2, 0.1 + 0.2);
    const kill = isKill(k);
    polyPath(o, P1.map((p) => [p[0] + 5, p[1] + 6])); o.fillStyle = PAL.black; o.fill();
    polyPath(o, P1); o.fillStyle = kill ? PAL.red2 : PAL.pale2; o.fill(); o.lineJoin = 'miter'; o.lineWidth = 4; o.strokeStyle = PAL.black; o.stroke();
    polyPath(o, P2); o.fillStyle = kill ? PAL.red : PAL.black; o.fill(); if (!kill) { o.lineWidth = 1.5; o.strokeStyle = PAL.pale; o.stroke(); }
    if (kill && tier >= 2) { polyPath(o, burstPts(bx, by, rx * 0.5, ry * 0.5, N - 2, ev.seed + 9, 0.2, 0.5)); o.fillStyle = 'rgba(255,150,130,.35)'; o.fill(); }
  }
  // the word
  let y = by - totH / 2; const gold = k === 'disarm';
  info.forEach((l, i) => {
    const cy = y + l.size * 0.53; y += l.size * 1.06;
    drawText(o, l.s, { x: bx + (i ? 6 : -4), y: cy, size: l.size, sx: 0.78, track: 0.24, weight: 0.21, slant: 0.24, jit: 1.0, seed: ev.seed + i, passes: [{ w: Math.min(15, l.size * 0.22), col: PAL.black, dx: 4, dy: 5 }, { w: Math.min(12, l.size * 0.17), col: PAL.black }, { w: 0, col: gold ? PAL.gold : PAL.pale }] });
  });
  o.restore();
}

// ---------- B: brush slash ----------
const B_W = { clean: 225, neck: 290, parry: 235, deflect: 275, disarm: 295 };
function brushPoly(L, Hh, seed, tail) { // a tapered streak along +x: sharp head, ragged dry-brush tail
  const r = mkRng(seed), top = [], bot = [], n = 14;
  for (let i = 0; i <= n; i++) { const u = i / n, x = -L / 2 + L * u, env = Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.02)), 0.55) * (u > 0.8 ? 1 - (u - 0.8) * 1.1 : 1); const w = Hh / 2 * env; top.push([x, -w * (0.92 + r() * 0.16) - (u > 0.5 ? (u - 0.5) * Hh * 0.18 : 0)]); bot.push([x, w * (0.92 + r() * 0.16) - (u > 0.5 ? (u - 0.5) * Hh * 0.18 : 0)]); }
  return [...top, [L / 2 + 40, -Hh * 0.18], ...bot.reverse(), [-L / 2 - tail, 2]];
}
function calloutB(o, ev, age) {
  const k = ev.kind, S0 = SPOT[k], LIFE = 20; if (age < 0 || age >= LIFE) return;
  if (k === 'graze') { const u = cl01(age / 3), al = age < 10 ? 1 : 1 - (age - 10) / 8; o.save(); o.globalAlpha = al; o.translate(S0.x, S0.y); o.rotate(S0.ang); const L = 44 * u; o.fillStyle = PAL.black; o.beginPath(); o.moveTo(-22, 2); o.lineTo(-10, -8); o.lineTo(L - 22, -5); o.lineTo(L - 16, 0); o.lineTo(L - 22, 7); o.lineTo(-10, 9); o.closePath(); o.fill(); drawText(o, '10', { x: -1 + (1 - u) * -16, y: 0, size: 20, sx: 0.6, weight: 0.2, slant: 0.18, seed: 2, passes: [{ w: 0, col: PAL.pale }] }); o.restore(); return; }
  const kill = isKill(k), word = WORD[k], ang = S0.ang, size = widthSize(word, 0.6, 0.22, 0.2, B_W[k]), tw = textMetrics(word, 0.6, 0.22) * size + size * 0.2;
  const inT = ease3(cl01(age / 4)), out = age >= 12 ? (age - 12) / 8 : 0, fade = 1 - out * out;
  const L = tw + 120, Hh = size * 1.78, off = -(1 - inT) * 110 + out * 46, thick = 1 + (age < 4 ? (1 - inT) * 0.2 : 0) - out * 0.35;
  o.save(); o.translate(S0.x, S0.y); o.rotate(ang); o.globalAlpha = fade;
  const P = brushPoly(L, Hh * thick, ev.seed, 46);
  o.save(); o.translate(off, 0);
  // reveal from the tail toward the head, as if the cut were writing it
  o.beginPath(); o.rect(-L / 2 - 60, -Hh, (L + 140) * inT, Hh * 2); o.clip();
  const base = kill ? PAL.red2 : PAL.black;
  polyPath(o, P.map((p) => [p[0] + 3, p[1] + 5])); o.fillStyle = 'rgba(10,7,9,.7)'; o.fill();
  polyPath(o, P); o.fillStyle = base; o.fill();
  // lit edge and dry-brush streaks
  o.save(); polyPath(o, P); o.clip(); o.lineCap = 'round';
  const rr = mkRng(ev.seed + 4); for (let i = 0; i < 6; i++) { const yy = (rr() - 0.5) * Hh * 0.9, x0 = -L / 2 - 30 + rr() * 60, x1 = x0 + 70 + rr() * L * 0.5; o.strokeStyle = kill ? 'rgba(228,74,70,.55)' : 'rgba(253,240,225,.18)'; o.lineWidth = 1 + rr() * 2.2; o.beginPath(); o.moveTo(x0, yy); o.lineTo(x1, yy + (rr() - 0.5) * 4); o.stroke(); }
  o.restore();
  polyPath(o, P); o.lineWidth = 2.2; o.lineJoin = 'round'; o.strokeStyle = k === 'disarm' ? PAL.gold : kill ? PAL.black : PAL.pale2; o.stroke();
  // flecks at the head
  o.fillStyle = base; for (let i = 0; i < 4; i++) { o.beginPath(); o.arc(L / 2 + 52 + i * 9 + rr() * 6, -10 + (rr() - 0.5) * 22, 3.5 - i * 0.7, 0, 7); o.fill(); }
  o.restore();
  const tx = off + (1 - inT) * -40 + 30, col = k === 'disarm' ? PAL.gold : PAL.pale;
  o.beginPath(); o.rect(-L / 2 - 60 + off, -Hh, (L + 140) * inT, Hh * 2); o.clip();
  drawText(o, word, { x: tx, y: 1, size, sx: 0.6, track: 0.22, weight: 0.2, slant: 0.2, jit: 0.8, seed: ev.seed, passes: [{ w: 8, col: PAL.black, dx: 2, dy: 3 }, { w: 5, col: kill ? PAL.black : PAL.black }, { w: 0, col }] });
  o.restore();
}

// ---------- C: stamp ----------
function roughRect(w, h, seed, j) { const r = mkRng(seed), P = [], seg = (a, b, n) => { for (let i = 0; i < n; i++) { const u = i / n; P.push([a[0] + (b[0] - a[0]) * u + (r() - 0.5) * j, a[1] + (b[1] - a[1]) * u + (r() - 0.5) * j]); } }; const x = w / 2, y = h / 2; seg([-x, -y], [x, -y], 14); seg([x, -y], [x, y], 6); seg([x, y], [-x, y], 14); seg([-x, y], [-x, -y], 6); return P; }
const C_W = { clean: 220, neck: 275, parry: 230, deflect: 265, disarm: 280 };
function calloutC(o, ev, age) {
  const k = ev.kind, S0 = SPOT[k], LIFE = 18; if (age < 0 || age >= LIFE) return;
  if (k === 'graze') { const al = age < 10 ? 1 : 1 - (age - 10) / 6, sc = age === 0 ? 1.5 : 1; o.save(); o.globalAlpha = al; o.translate(S0.x, S0.y - (age > 10 ? (age - 10) * 2 : 0)); o.rotate(-0.08); o.scale(sc, sc); const P = roughRect(44, 28, 4, 2.2); polyPath(o, P); o.fillStyle = PAL.red2; o.fill(); drawText(o, '10', { x: 0, y: 0, size: 17, sx: 0.8, weight: 0.22, seed: 1, passes: [{ w: 0, col: PAL.pale }] }); o.restore(); return; }
  const kill = isKill(k), word = WORD[k], size = widthSize(word, 0.78, 0.24, 0.21, C_W[k]), tw = textMetrics(word, 0.78, 0.24) * size + size * 0.21;
  const w = tw + 44, h = size * 1.42 + 22, tilt = (ev.seed % 2 ? -0.1 : 0.07) + (k === 'disarm' ? -0.03 : 0);
  let sc = 1, al = 1, dx = 0, dy = 0;
  if (age === 0) { sc = 2.2; al = 0.5; } else if (age === 1) { sc = 1.16; } else if (age === 2) { dx = 3; dy = 2; } else if (age === 3) { dx = -2; dy = 1; } else if (age === 4) { dx = 1; dy = -1; }
  if (age >= 13) { const u = (age - 13) / 5; dy -= 26 * u * u + 3 * (age - 12); al = 1 - u; sc = 1 + 0.06 * u; }
  const bx = S0.x + dx, by = S0.y + dy + (k === 'neck' ? 4 : 0);
  // impact ring on the landing
  if (age >= 2 && age <= 5) { o.save(); o.globalAlpha = 0.5 - (age - 2) * 0.12; o.strokeStyle = PAL.pale; o.lineWidth = 2; o.beginPath(); o.ellipse(bx, by, w / 2 + 6 + (age - 2) * 12, h / 2 + 4 + (age - 2) * 8, tilt, 0, 7); o.stroke(); o.restore(); }
  o.save(); o.translate(bx, by); o.rotate(tilt); o.scale(sc, sc); o.globalAlpha = al;
  const P = roughRect(w, h, ev.seed, 3.2), inset = roughRect(w - 14, h - 14, ev.seed + 3, 1.6);
  const fill = kill ? PAL.red2 : k === 'disarm' ? PAL.pale : PAL.black, ink = kill ? PAL.pale : k === 'disarm' ? PAL.black : PAL.pale, edge = kill ? PAL.red : k === 'disarm' ? PAL.gold : PAL.pale2;
  polyPath(o, P.map((p) => [p[0] + 4, p[1] + 5])); o.fillStyle = 'rgba(10,7,9,.75)'; o.fill();
  polyPath(o, P); o.fillStyle = fill; o.fill(); o.lineWidth = 2.5; o.strokeStyle = k === 'disarm' ? PAL.black : PAL.black; o.stroke();
  polyPath(o, inset); o.lineWidth = 2.2; o.strokeStyle = edge; o.stroke();
  if (k === 'disarm') { polyPath(o, roughRect(w - 26, h - 26, ev.seed + 8, 1.2)); o.lineWidth = 1.2; o.strokeStyle = PAL.gold; o.stroke(); }
  drawText(o, word, { x: 0, y: 1, size, sx: 0.78, track: 0.24, weight: 0.21, slant: 0.06, jit: 0.5, seed: ev.seed, passes: [{ w: 0, col: ink }] });
  // printed texture: ink dropouts on the block and on the letters
  const r = mkRng(ev.seed + 20); for (let i = 0; i < 46; i++) { o.fillStyle = i % 2 ? fill : ink; const px = (r() - 0.5) * (w - 10), py = (r() - 0.5) * (h - 10); o.globalAlpha = al * (i % 2 ? 0.9 : 0.35); o.beginPath(); o.arc(px, py, 0.8 + r() * 1.5, 0, 7); o.fill(); }
  o.restore();
  if (age >= 2 && age <= 6 && kill) { o.save(); o.fillStyle = PAL.red2; const r2 = mkRng(ev.seed + 30); for (let i = 0; i < 7; i++) { const a = r2() * 6.283, d = (w / 2 + 6 + (age - 2) * 5) * (0.9 + r2() * 0.2); o.globalAlpha = 1 - (age - 2) / 5; o.beginPath(); o.arc(bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.55, 2.4 - (age - 2) * 0.3, 0, 7); o.fill(); } o.restore(); }
}
const CALLOUT = { A: calloutA, B: calloutB, C: calloutC };
function drawCallouts(o, style, n) { for (const ev of EVT) CALLOUT[style](o, ev, n - ev.f); }
