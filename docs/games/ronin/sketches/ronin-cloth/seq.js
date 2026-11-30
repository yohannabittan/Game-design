// the timeline: 18 fps frames. stand 2 s, cut, cut the other way, slow sheathe, settle.
const ready = Object.assign(P('ready'), { sh: 0 });
const mk = (o) => Object.assign({}, ready, o);
const KF = [
  [0, ready], [36, ready],
  [44, mk({ nm: 'windup', hx: -2, c: 6, lean: -0.1, fx: 13, bx: -14, al: -2.15, T: [8, -82], glint: 0.2, hl: -0.05 })],
  [48, P('swing')], [52, P('follow')], [58, P('follow')], [70, ready], [76, ready],
  [82, mk({ nm: 'low', hx: -3, c: 9, lean: 0.12, fx: 17, bx: -16, al: 1.05, T: [27, -38], glint: 0.2, hl: 0.05 })],
  [86, mk({ nm: 'up', hx: 7, c: 8, lean: 0.14, fx: 27, bx: -17, al: -0.75, T: [44, -62], glint: 0.4, hl: 0.06 })],
  [90, mk({ nm: 'up2', hx: 8, c: 10, lean: 0.06, fx: 29, bx: -17, al: -1.35, T: [34, -74], glint: 0.6, hl: 0.08 })],
  [96, mk({ nm: 'up2', hx: 8, c: 10, lean: 0.06, fx: 29, bx: -17, al: -1.35, T: [34, -74], glint: 0.6, hl: 0.08 })],
  [106, ready], [110, ready],
  [128, mk({ nm: 'sh0', hx: 6, c: 4, lean: 0.12, fx: 12, bx: -11, sh: 1, bl: 36, al: 2.68, glint: 0.3 })],
  [146, mk({ nm: 'sh1', hx: 5, c: 3, lean: 0.1, fx: 11, bx: -11, sh: 1, bl: 24, al: 2.82, glint: 0.3 })],
  [160, mk({ nm: 'sh2', hx: 2, c: 3, lean: 0.07, fx: 10, bx: -10, sh: 1, bl: 9, al: 2.95, glint: 0.2 })],
  [168, mk({ nm: 'sh3', hx: 1, c: 3, lean: 0.06, fx: 10, bx: -10, sh: 1, bl: 0, al: 3.0, glint: 0.2 })],
  [204, mk({ nm: 'sh3', hx: 1, c: 3, lean: 0.06, fx: 10, bx: -10, sh: 1, bl: 0, al: 3.0, glint: 0.2 })],
];
const FRAMES_ALL = 204;
const ease = (u) => u * u * (3 - 2 * u);
function poseAt(f) {
  f = clamp(f, 0, FRAMES_ALL); let i = 0; while (i < KF.length - 2 && f > KF[i + 1][0]) i++;
  const [n0, a] = KF[i], [n1, b] = KF[i + 1], u = ease(clamp((f - n0) / Math.max(1e-6, n1 - n0), 0, 1)), o = {};
  for (const k in a) o[k] = typeof a[k] === 'number' ? lerp(a[k], b[k], u) : Array.isArray(a[k]) ? a[k].map((v, j) => lerp(v, b[k][j], u)) : (u < 0.5 ? a[k] : b[k]);
  o.wind = 1; const br = Math.sin(f * 0.11); o.c += 0.5 * br; o.lean += 0.006 * br; o.hl = (o.hl || 0) + 0.012 * Math.sin(f * 0.07);
  return o;
}
