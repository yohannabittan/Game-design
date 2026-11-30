// Main ending: the character brushed across the moon. Colour is the way.
window.CH = { X0: 318, Y0: 42, Z: 278 };
const AW = window.WAYS; AW.WAYSTR = WAY;
window.charStrokeX = (i, o) => charStroke(MOON[i], o); window.drawStrokeX = drawStroke; window.drawSealX = drawSeal;
function silDraw(ctx, x, y, hh) { if (silMask) { const w = hh * silMask.w / silMask.h; ctx.drawImage(silMask.c, silMask.x0, silMask.y0, silMask.w, silMask.h, x - w / 2, y - hh, w, hh); } }
const BLACK = ['#0a0709', '#2b2125'], DEEP = ['#6e0f18', '#a91d27'], WHITE = ['#f6cfba', '#ffffff'], GREY = ['#5d575a', '#8d8588'];
const E2 = {
  lost:  { strokes: 1,   tones: GREY,  way: 'lost', score: '120', seals: [], cap: 'a night lost: one grey stroke', W: 0.8 },
  ronin: { strokes: 2.6, tones: BLACK, way: 'ronin', score: '640', seals: ['hat'], cap: 'the way of the ronin: black, 2 strokes and a dry third' },
  samurai: { strokes: 4, tones: DEEP, way: 'samurai', score: '1,480', seals: ['hat', 'blade'], cap: 'the way of the samurai: all four strokes, deep red' },
  saint: { strokes: 4, tones: WHITE, way: 'saint', score: '2,210', seals: ['hat', 'blade', 'ring'], cap: 'the way of the sword saint: white, glowing, the sky goes dark', dark: true },
};
const CAM = 14, PRE = 12, SD = 10, SG = 3, TX = 8, SL = 6, HD = 24;

function nStr(e) { return Math.ceil(e.strokes); }
function len(e) { return CAM + (e.dark ? PRE : 0) + nStr(e) * SD + (nStr(e) - 1) * SG + TX + Math.max(1, e.seals.length) * SL + HD; }
const lens = Object.fromEntries(Object.keys(E2).map((k) => [k, len(E2[k])]));

function moonScene(ctx, cam, dark, f) {
  const ease = 1 - Math.pow(1 - cam, 3), r = 70 + 108 * ease, cx = 437, cy = 128 + 52 * ease;
  const g = ctx.createLinearGradient(0, 0, 0, 345);
  const top = dark ? mixc([42, 11, 18], [12, 7, 10], dark) : [42, 11, 18], bot = dark ? mixc([194, 48, 56], [30, 10, 14], dark) : [194, 48, 56];
  g.addColorStop(0, `rgb(${top})`); g.addColorStop(1, `rgb(${bot})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 874, 402);
  // the moon
  ctx.save(); ctx.globalAlpha = 1 - 0.72 * (dark || 0);
  const mg = ctx.createRadialGradient(cx - r * .25, cy - r * .3, r * .1, cx, cy, r);
  mg.addColorStop(0, '#fdf0e1'); mg.addColorStop(1, '#f0bfa8');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.clip();
  for (let i = 0; i < 9; i++) { // faint seas
    ctx.fillStyle = 'rgba(180,120,110,0.07)'; ctx.beginPath();
    ctx.ellipse(cx + (hash(i) - .5) * r * 1.3, cy + (hash(i + 9) - .5) * r * 1.3, r * (.08 + hash(i + 3) * .16), r * (.06 + hash(i + 5) * .12), hash(i) * 3, 0, 7); ctx.fill();
  }
  ctx.restore();
  // roof and the ronin, small
  ctx.fillStyle = '#0a0709'; ctx.beginPath(); ctx.moveTo(0, 342); ctx.lineTo(874, 330); ctx.lineTo(874, 402); ctx.lineTo(0, 402); ctx.fill();
  ctx.fillStyle = 'rgba(246,207,186,0.2)'; ctx.fillRect(40, 391, 105, 1.4);
  silDraw(ctx, 92, 392, 98);
}
function mixc(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }

let oc = null;
function drawE2(ctx, e, f) {
  const n = nStr(e), t0 = CAM + (e.dark ? PRE : 0);
  const dark = e.dark ? sstep(CAM - 4, CAM + PRE, f) : 0;
  moonScene(ctx, Math.min(1, f / CAM), dark, f);
  if (dark > 0.9) { // halo behind the character, slow rays, motes
    const cx = 455, cy = 182, pulse = 0.85 + 0.15 * Math.sin(f / 7);
    const hg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 230); hg.addColorStop(0, `rgba(255,240,225,${0.22 * pulse})`); hg.addColorStop(1, 'rgba(255,240,225,0)');
    ctx.fillStyle = hg; ctx.fillRect(0, 0, 874, 402);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(f * 0.004);
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2, w = 0.05 + 0.03 * hash(i);
      const rg = ctx.createLinearGradient(0, 0, 0, -300); rg.addColorStop(0, `rgba(253,240,225,${0.035 + 0.02 * hash(i + 4)})`); rg.addColorStop(1, 'rgba(253,240,225,0)');
      ctx.save(); ctx.rotate(a); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(300 * w, -300); ctx.lineTo(-300 * w, -300); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  // strokes (on a layer so the saint's can glow)
  if (!oc) { oc = document.createElement('canvas'); oc.width = 874; oc.height = 402; }
  const lx = oc.getContext('2d'); lx.clearRect(0, 0, 874, 402);
  const MOON = window.MOON_DEFS;
  for (let i = 0; i < 4; i++) {
    const wsc = e.W || 1;
    const S = window.charStrokeX(i, { tones: e.tones, W: MOON_W[i] * (e.W || 1), seed: MOON_SEED[i] });
    if (f < t0) continue;
    const ts = t0 + i * (SD + SG);
    if (i >= e.strokes) { if (e.dark) continue; window.drawStrokeX(lx, S, 1, 0.025, { ghost: true }); continue; }
    const cap = e.strokes - i < 1 ? e.strokes - i : 1;
    const u = Math.max(0, Math.min(1, (f - ts) / SD)), p = (1 - Math.pow(1 - u, 1.8)) * cap;
    if (cap < 1) { S.dry0 = 0.35; S.dryAmt = 1.1; S.tail0 = 0.97; }
    if (u > 0) window.drawStrokeX(lx, S, p);
  }
  if (e.dark) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(14px)'; ctx.globalAlpha = 0.85; ctx.drawImage(oc, 0, 0);
    ctx.filter = 'blur(4px)'; ctx.globalAlpha = 0.5; ctx.drawImage(oc, 0, 0); ctx.restore();
  }
  ctx.drawImage(oc, 0, 0);
  if (e.dark && dark > 0.9) { // slow motes
    ctx.save();
    for (let i = 0; i < 22; i++) {
      const sp = 0.25 + hash(i) * 0.35, x = 300 + hash(i + 7) * 300 + Math.sin(f / 18 + i) * 10, y = 330 - ((f * sp + hash(i + 3) * 300) % 300);
      ctx.globalAlpha = (0.15 + 0.35 * hash(i + 11)) * (0.7 + 0.3 * Math.sin(f / 5 + i)) * sstep(30, 80, 330 - y) * (1 - sstep(220, 300, 330 - y));
      ctx.fillStyle = '#fdf0e1'; ctx.beginPath(); ctx.arc(x, y, 0.9 + hash(i + 2) * 1.5, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  const tEnd = t0 + n * SD + (n - 1) * SG, tt = f - tEnd;
  if (tt > 0) {
    const a = Math.min(1, tt / TX);
    AW.label(ctx, AW.WAYSTR[e.way], 437, 366, 15, 0.9 * a); AW.label(ctx, e.score, 437, 387, 12, 0.55 * a);
    e.seals.forEach((k, i) => window.drawSealX(ctx, k, 836 + (i - (e.seals.length - 1)) * 46, 366, i, tt - TX * 0.5 - i * SL));
  }
}
const MOON_W = [27, 24, 19, 19], MOON_SEED = [21, 33, 47, 59];
function frameMap(order) { // n -> [key, local]
  const total = order.reduce((s, k) => s + lens[k], 0);
  return { total, at(n) { for (const k of order) { if (n < lens[k]) return [k, n]; n -= lens[k]; } const k = order[order.length - 1]; return [k, lens[k] - 1]; } };
}
window.MOONEND = { E2, drawE2, lens, frameMap };
