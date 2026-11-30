// Living cloth for option A: small verlet chains pinned to the body, fixed step, seeded wind. Units: figure frame (pre-K).
const SUBS = 6; // substeps per 18 fps frame; every constant below is per frame and scaled by dt = 1/SUBS
const CH = { // pts incl. the pinned one; seg length; rest direction (angle; lean = follows the torso); pull to rest k (per frame); wind factor; width at root and tip
  sashA: { n: 6, seg: 5.8, ang: 2.55, lean: 1, k: 0.035, wf: 1.0, w0: 4.8, w1: 1.2 },
  sashB: { n: 4, seg: 6.2, ang: 2.0, lean: 1, k: 0.04, wf: 1.0, w0: 4.4, w1: 1.2 },
  hem0: { n: 3, seg: 4.2, ang: 1.62, lean: 1, k: 0.10, wf: 0.6, w0: 5.2, w1: 0.8 },
  hem1: { n: 3, seg: 5.0, ang: 1.57, lean: 1, k: 0.10, wf: 0.6, w0: 5.2, w1: 0.8 },
  hem2: { n: 3, seg: 4.4, ang: 1.57, lean: 1, k: 0.10, wf: 0.6, w0: 5.2, w1: 0.8 },
  hem3: { n: 3, seg: 5.2, ang: 1.5, lean: 1, k: 0.10, wf: 0.6, w0: 5.2, w1: 0.8 },
  cuff0: { n: 3, seg: 5.2, ang: 1.7, lean: 0, k: 0.05, wf: 0.9, w0: 7.5, w1: 4 },
  cuff2: { n: 3, seg: 5.2, ang: 1.7, lean: 0, k: 0.05, wf: 0.9, w0: 8, w1: 4.4 },
  ribbon: { n: 5, seg: 5.6, ang: 2.55, lean: 0.4, k: 0.03, wf: 1.3, w0: 2.6, w1: 0.8 },
};
const LAG = 0.4; // a little extra drag from the pin's own motion, so a cut whips
const PH = { D: 0.86, G: 1.0, ITER: 4 }; // damping per frame, gravity px/frame^2
const WIND = { base: 0.5, gust: 0.7, up: 0.2, rate: 0.55 }; // px/frame^2: steady push toward -x (a breeze from the front), gusts, small lift
const windTab = (() => { const r = mkRng(7), t = []; for (let i = 0; i < 64; i++) t.push(r()); return t; })();
const noise = (t) => { const i = Math.floor(t), u = t - i, a = windTab[((i % 64) + 64) % 64], b = windTab[(((i + 1) % 64) + 64) % 64]; return lerp(a, b, u * u * (3 - 2 * u)); };
function restPts(name, A) {
  const c = CH[name], a0 = A[name], ang = c.ang + (A.lean || 0) * c.lean, out = [[a0[0], a0[1]]];
  for (let i = 1; i < c.n; i++) out.push([a0[0] + Math.cos(ang) * c.seg * i, a0[1] + Math.sin(ang) * c.seg * i]);
  return out;
}
// one fixed step at time f (in 18 fps frames). poseFn(f) -> pose; dry draws the figure on a scratch canvas to read the anchors.
const scratch = (typeof document !== 'undefined') ? document.createElement('canvas').getContext('2d') : null;
function anchorsAt(poseFn, f) { const sv = cx, scl = CL; cx = scratch; CL = { cur: {} }; ANCH = {}; drawFigure('A', poseFn(f), 0, 0, 0); const A = ANCH; cx = sv; CL = scl; return A; }
function simulate(poseFn, frames, rigid) {
  const dt = 1 / SUBS, damp = Math.pow(PH.D, dt), states = [], P = {}, V = {};
  for (let s = 0; s <= frames * SUBS; s++) {
    const f = s * dt, A = anchorsAt(poseFn, f), wn = noise(f * WIND.rate / 18 * 18 / 3);
    const wx = -(WIND.base + WIND.gust * (wn * 2 - 1) * 1), wy = -WIND.up * Math.sin(f * 0.19 + 1);
    for (const name in CH) {
      const c = CH[name], rest = restPts(name, A);
      if (!P[name] || rigid) { P[name] = rest.map((q) => q.slice()); V[name] = rest.map((q) => q.slice()); }
      if (!rigid) {
        const p = P[name], pv = V[name], kk = 1 - Math.pow(1 - c.k, dt);
        const va = [rest[0][0] - p[0][0], rest[0][1] - p[0][1]]; p[0] = rest[0].slice(); pv[0] = rest[0].slice();
        for (let i = 1; i < c.n; i++) {
          const vx = (p[i][0] - pv[i][0]) * damp, vy = (p[i][1] - pv[i][1]) * damp; pv[i] = p[i].slice();
          const tw = 0.6 + 0.4 * (i / (c.n - 1)); // the free end catches more wind
          p[i][0] += -va[0] * LAG * (i / (c.n - 1)) + vx + (wx * c.wf * tw) * dt * dt + (rest[i][0] - p[i][0]) * kk;
          p[i][1] += -va[1] * LAG * (i / (c.n - 1)) + vy + (PH.G + wy * c.wf * tw) * dt * dt * 0.2 + (rest[i][1] - p[i][1]) * kk;
        }
        for (let it = 0; it < PH.ITER; it++) for (let i = 1; i < c.n; i++) {
          const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, e = (d - c.seg) / d;
          if (i - 1 === 0) { b[0] -= dx * e; b[1] -= dy * e; } else { a[0] += dx * e * 0.5; a[1] += dy * e * 0.5; b[0] -= dx * e * 0.5; b[1] -= dy * e * 0.5; }
        }
      }
    }
    states.push(JSON.parse(JSON.stringify(P)));
  }
  return states;
}
function chainDraw(name, col) { // a tapered black strip along the chain
  if (!CL || !CL.cur || !CL.cur[name]) return;
  const c = CH[name], p = CL.cur[name], L = [], R = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(c.w0, c.w1, i / (p.length - 1)) / 2;
    L.push([p[i][0] - dy / d * w, p[i][1] + dx / d * w]); R.push([p[i][0] + dy / d * w, p[i][1] - dx / d * w]);
  }
  cx.fillStyle = col; cx.beginPath(); L.forEach((q, i) => (i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]))); for (let i = R.length - 1; i >= 0; i--) cx.lineTo(R[i][0], R[i][1]); cx.closePath(); cx.fill();
}
