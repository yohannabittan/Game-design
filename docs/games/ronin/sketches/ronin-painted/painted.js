// Painted ronin sketch: eight painted poses, code arms/katana/cloth, snaps with smear. Stage 874x402.
const SC = 150 / 932, AX = 437, BASE = 329, BLEN = 82;
const rad = (d) => d * Math.PI / 180;
// img-space data: fx = mean x of the feet (planted foot for exposed), by = baseline, T = tsuba (front hand is 5.5 units behind it, rear hand 13.5), a = blade angle deg
const POSE = {
  ready:  { fx: 509, by: 981, T: [520, 512], a: -6, es: 1, sF: [655, 430], sN: [345, 425], hip: [410, 480], chin: [500, 172] },
  windup: { fx: 516, by: 924, T: [150, 95], a: -135, es: 1, sF: [165, 110], sN: [250, 60], hip: [470, 482], chin: [461, 215] },
  down:   { fx: 494, by: 835, T: [810, 370], a: 35, es: 1, sF: [780, 380], sN: [700, 330], hip: [532, 490], chin: [348, 328] },
  up:     { fx: 508, by: 973, T: [870, 95], a: -50, es: -1, sF: [835, 75], sN: [740, 200], hip: [560, 445], chin: [410, 225] },
  across: { fx: 484, by: 957, T: [985, 238], a: -5, es: 1, sF: [900, 250], sN: null, hip: [370, 505], chin: [430, 192] },
  follow: { fx: 515, by: 962, T: [1010, 688], a: 20, es: 1, sF: [952, 676], sN: null, free: [[410, 665], [362, 672]], hip: [553, 758], chin: [748, 574] },
  exposed:{ fx: 662, by: 884, T: [790, 270], a: -20, es: 1, sF: [737, 287], sN: null, free: [[225, 328], [186, 334]], hip: [590, 395], chin: [440, 184] },
  sheathe:{ fx: 527, by: 974, M: [565, 410], a: 158, es: 1, sF: [585, 385], sN: [560, 395], hip: [520, 430], chin: [502, 174] },
};
const NAMES = Object.keys(POSE);
const IMG = {}; const FILE = { ready: 'ready', windup: 'windup', down: 'cut-down', up: 'cut-up', across: 'cut-across', follow: 'follow', exposed: 'exposed', sheathe: 'sheathe' };
for (const k of NAMES) IMG[k] = document.getElementById('i-' + k);

// a state: { p: pose name, m: +1/-1, bob: 0..1 phase, L: visible blade for sheathe (stage px) or null }
function xf(st) { // img -> stage
  const P = POSE[st.p], m = st.m, sy = 1 + (st.bob || 0);
  return (q) => [AX + m * (q[0] - P.fx) * SC, BASE - (P.by - q[1]) * SC * sy];
}
function geom(st) {
  const P = POSE[st.p], f = xf(st), m = st.m, a = m > 0 ? rad(P.a) : Math.PI - rad(P.a), u = [Math.cos(a), Math.sin(a)];
  let T, bl = BLEN;
  if (P.M) { const M = f(P.M); const L = st.L == null ? 46 : st.L; T = [M[0] - u[0] * L, M[1] - u[1] * L]; bl = L; }
  else T = f(P.T);
  const Fh = [T[0] - u[0] * 5.5, T[1] - u[1] * 5.5], Rh = [T[0] - u[0] * 13.5, T[1] - u[1] * 13.5];
  const one = !!P.free || st.p === 'follow' || st.p === 'exposed';
  return { P, f, a, u, T, bl, Fh, Rh, one, es: P.es * m, tip: [T[0] + u[0] * bl, T[1] + u[1] * bl] };
}
function forearm(S, H, w) { // black forearm with a slight bend, from the cuff to the hand
  const E = bend(S, H, 3); line([S, E, H], w + 0.6, '#0a0709'); line([S, E, H], w, '#1b1117');
  const up = [[S[0], S[1] - w * 0.4], [E[0], E[1] - w * 0.45], [H[0], H[1] - w * 0.4]]; line(up, 0.7, 'rgba(255,205,185,0.4)');
}
function arms(g) {
  const { P, f } = g, hand = (h) => { cx.fillStyle = '#0a0709'; disc(h[0], h[1], 3.6); cx.fillStyle = '#1b1117'; disc(h[0], h[1], 3); };
  const sF = P.sF && f(P.sF), sN = P.sN && f(P.sN);
  if (sF) forearm(sF, g.Fh, 5);
  if (sN) forearm(sN, g.Rh, 5);
  if (P.free) { const s = f(P.free[0]), h = f(P.free[1]); forearm(s, h, 4.6); hand(h); }
  if (!g.one || sN) hand(g.Rh); hand(g.Fh);
}
function figureLayer(ctx, st, alpha, hideCode) {
  const g = geom(st), P = g.P; cx = ctx;
  ctx.save(); ctx.globalAlpha = alpha;
  const sy = 1 + (st.bob || 0);
  ctx.save(); ctx.translate(AX, BASE); ctx.scale(st.m * SC, SC * sy); ctx.translate(-P.fx, -P.by); ctx.drawImage(IMG[st.p], 0, 0); ctx.restore();
  if (!hideCode) { cx.globalAlpha = alpha * (st.codeA == null ? 1 : st.codeA); arms(g); katana(g.T, g.a, g.bl, g.es, st.hot, st.glint || 0); }
  ctx.restore();
  return g;
}

// ---------- cloth: long chains, verlet, fixed substeps, seeded wind ----------
const SUBS = 6;
const CHN = {
  sashA: { n: 9, seg: 7.2, k: 0.012, wf: 1.0, w0: 7, w1: 1.6, ang: 2.8, ph: 0, off: [-75, 20] },
  sashB: { n: 7, seg: 7.2, k: 0.014, wf: 1.0, w0: 6, w1: 1.5, ang: 2.35, ph: 2, off: [-60, 60] },
  cordA: { n: 5, seg: 4.6, k: 0.02, wf: 1.3, w0: 2.4, w1: 1.0, ang: 2.6, ph: 1, off: [-25, 8], chin: true },
  cordB: { n: 5, seg: 4.0, k: 0.02, wf: 1.3, w0: 2.2, w1: 1.0, ang: 2.2, ph: 3, off: [22, 14], chin: true },
};
const PHY = { D: 0.9, G: 0.9, ITER: 4, LAGC: 14, LAGF: 0.85 };
const WIND = { base: 0.65, gust: 0.9 };
const nz = (() => { const r = mkRng(11), t = []; for (let i = 0; i < 128; i++) t.push(r()); return (x) => { const i = Math.floor(x), u = x - i, a = t[((i % 128) + 128) % 128], b = t[(((i + 1) % 128) + 128) % 128]; return a + (b - a) * u * u * (3 - 2 * u); }; })();
function pinOf(name, st) { const c = CHN[name], P = POSE[st.p], q = c.chin ? P.chin : P.hip; return xf(st)([q[0] + c.off[0], q[1] + c.off[1]]); }
function restPts(name, pin, m) {
  const c = CHN[name], ang = m > 0 ? c.ang : Math.PI - c.ang, out = [pin.slice()];
  for (let i = 1; i < c.n; i++) out.push([pin[0] + Math.cos(ang) * c.seg * i, pin[1] + Math.sin(ang) * c.seg * i]);
  return out;
}
// frames[i] = { st, sp }  -> returns states[] at SUBS per frame (index f*SUBS+s), plus chain positions after each frame's last substep
function simulate(FR) {
  const P = {}, V = {}, out = [], wt = { t: 0 };
  let spPrev = 1;
  FR.forEach((fr, fi) => {
    const sp = fr.sp == null ? 1 : fr.sp;
    for (const n in P) for (let i = 0; i < P[n].length; i++) { const k = sp / spPrev; V[n][i][0] = P[n][i][0] - (P[n][i][0] - V[n][i][0]) * k; V[n][i][1] = P[n][i][1] - (P[n][i][1] - V[n][i][1]) * k; }
    spPrev = sp;
    const dt = sp / SUBS;
    for (let s = 0; s < SUBS; s++) {
      wt.t += dt;
      const m = fr.st.m, wn = nz(wt.t / 14) , wx = -m * (WIND.base + WIND.gust * (wn * 2 - 1)), wy = -0.15 * Math.sin(wt.t * 0.17 + 1);
      for (const name in CHN) {
        const c = CHN[name], pin = pinOf(name, fr.st), rest = restPts(name, pin, m);
        if (!P[name]) { P[name] = rest.map((q) => q.slice()); V[name] = rest.map((q) => q.slice()); }
        const p = P[name], pv = V[name], kk = 1 - Math.pow(1 - c.k, dt), damp = Math.pow(PHY.D, dt);
        let dx = pin[0] - p[0][0], dy = pin[1] - p[0][1]; const dl = Math.hypot(dx, dy);
        if (dl > PHY.LAGC) { dx *= PHY.LAGC / dl; dy *= PHY.LAGC / dl; }
        // the pin moved: the root follows it, the free end lags and whips
        for (let i = 1; i < c.n; i++) { const w = 1 - PHY.LAGF * (i / (c.n - 1)); p[i][0] += (pin[0] - p[0][0]) * 0 + dx * w; p[i][1] += dy * w; pv[i][0] += dx * w; pv[i][1] += dy * w; }
        p[0] = pin.slice(); pv[0] = pin.slice();
        for (let i = 1; i < c.n; i++) {
          const vx = (p[i][0] - pv[i][0]) * damp, vy = (p[i][1] - pv[i][1]) * damp; pv[i] = p[i].slice();
          const tw = 0.6 + 0.4 * (i / (c.n - 1));
          p[i][0] += vx + wx * c.wf * tw * dt * dt + (rest[i][0] - p[i][0]) * kk;
          p[i][1] += vy + (PHY.G + wy * c.wf * tw + 0.9 * Math.sin(wt.t * 0.42 - i * 0.9 + c.ph)) * dt * dt * 0.25 + (rest[i][1] - p[i][1]) * kk;
        }
        for (let i = 2; i < c.n; i++) { // a little bending stiffness: streamers, not tangles
          const a = p[i - 2], b = p[i - 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, tx = b[0] + dx / d * c.seg, ty = b[1] + dy / d * c.seg, bs = 1 - Math.pow(1 - 0.35, dt);
          p[i][0] += (tx - p[i][0]) * bs; p[i][1] += (ty - p[i][1]) * bs;
        }
        for (let it = 0; it < PHY.ITER; it++) for (let i = 1; i < c.n; i++) {
          const a = p[i - 1], b = p[i], ddx = b[0] - a[0], ddy = b[1] - a[1], d = Math.hypot(ddx, ddy) || 1e-6, e = (d - c.seg) / d;
          if (i === 1) { b[0] -= ddx * e; b[1] -= ddy * e; } else { a[0] += ddx * e * 0.5; a[1] += ddy * e * 0.5; b[0] -= ddx * e * 0.5; b[1] -= ddy * e * 0.5; }
        }
      }
    }
    out.push(JSON.parse(JSON.stringify(P)));
  });
  return out;
}
function chainDraw(p, c) { // tapered black strip with a thin pale rim
  const L = [], R = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = (c.w0 + (c.w1 - c.w0) * i / (p.length - 1)) / 2;
    L.push([p[i][0] - dy / d * w, p[i][1] + dx / d * w]); R.push([p[i][0] + dy / d * w, p[i][1] - dx / d * w]);
  }
  cx.beginPath(); L.forEach((q, i) => (i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]))); for (let i = R.length - 1; i >= 0; i--) cx.lineTo(R[i][0], R[i][1]); cx.closePath();
  cx.fillStyle = '#0a0709'; cx.fill(); cx.strokeStyle = 'rgba(246,207,186,0.75)'; cx.lineWidth = 0.7; cx.lineJoin = 'round'; cx.stroke();
}
function clothDraw(ctx, S) { cx = ctx; for (const n in CHN) if (S && S[n]) chainDraw(S[n], CHN[n]); }

// ---------- trail and smear ----------
function trailDraw(ctx, tips, fade) { // tips: recent [x,y,mid] points, oldest first
  cx = ctx;
  for (let i = 1; i < tips.length; i++) {
    const a = tips[i - 1], b = tips[i], k = i / (tips.length - 1), al = Math.pow(k, 1.8) * fade;
    line([a.tip, b.tip], 0.6 + 2.0 * k, `rgba(255,240,232,${al})`); line([a.mid, b.mid], 0.5 + 1.0 * k, `rgba(255,110,110,${al * 0.5})`);
  }
}
function fanDraw(ctx, from, to, pv, al) { // the swept sector between two blade angles
  cx = ctx; let d = to - from; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const r0 = BLEN * 0.55, r1 = BLEN;
  ctx.save(); ctx.fillStyle = `rgba(255,232,224,${0.22 * al})`; ctx.beginPath(); ctx.arc(pv[0], pv[1], r1, from, from + d, d < 0); ctx.arc(pv[0], pv[1], r0, from + d, from, d > 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = `rgba(255,248,244,${0.8 * al})`; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(pv[0], pv[1], r1, from, from + d, d < 0); ctx.stroke(); ctx.restore();
}
