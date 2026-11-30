const Q = new URLSearchParams(location.search), STY = Q.get('s') || 'D', MODE = Q.get('m') || 'full';
const LABEL = { D: 'D  brushed word', E: 'E  the seal', F: 'F  steel engraving' };
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
function chainSmall(o, n) { o.save(); o.translate(CX, 4); o.scale(0.667, 0.667); o.translate(-CX, -4); CHAIN[1](o, n); o.restore(); }
function frameTo(o, style, n, cap) {
  drawScene(o, n); drawCallouts(o, style, n); chainSmall(o, n);
  if (cap) { const t = LABEL[style] + '   +   chain 1 (numeral, shatters)'; o.font = '600 12px sans-serif'; const w = o.measureText(t).width + 16; o.fillStyle = 'rgba(0,0,0,.66)'; o.fillRect(8, H - 26, w, 19); o.fillStyle = '#fff'; o.fillText(t, 16, H - 12); }
}
const PEAK = 4;
if (MODE === 'full') { cv.width = W; cv.height = H; window.FRAMES = TOTAL; window.renderFrame = (n) => frameTo(ctx, STY, n, true); }
if (MODE === 'one') { cv.width = W; cv.height = H; window.FRAMES = 1; window.renderFrame = () => frameTo(ctx, STY, +Q.get('n'), false); }
if (MODE === 'grid') {
  cv.width = W * 2; cv.height = H * 3; window.FRAMES = 1; const st = document.createElement('canvas'); st.width = W; st.height = H; const sx = st.getContext('2d');
  window.renderFrame = () => { ['graze', 'neck', 'parry', 'deflect', 'clean', 'disarm'].forEach((kind, i) => { const ev = EVT.find((e) => e.kind === kind); frameTo(sx, STY, ev.f + (+Q.get('a') || PEAK), false); ctx.drawImage(st, (i % 2) * W, Math.floor(i / 2) * H); }); };
}
if (MODE === 'sheet') {
  const G = 8, LB = 22, CRW = 420, CRH = 110, ROW = LB + H + 4 + CRH * 2 + G;
  cv.width = W * 2 + G; cv.height = ROW * 3 + G; window.FRAMES = 1;
  const st = document.createElement('canvas'); st.width = W; st.height = H; const sx = st.getContext('2d');
  const hi = document.createElement('canvas'); hi.width = W * 2; hi.height = H * 2; const hx2 = hi.getContext('2d');
  window.renderFrame = () => {
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.imageSmoothingEnabled = true;
    ['D', 'E', 'F'].forEach((style, r) => {
      const y0 = r * ROW;
      [['clean', 'CLEAN'], ['disarm', 'DISARMED']].forEach(([kind, lab], c) => {
        const ev = EVT.find((e) => e.kind === kind), n = ev.f + PEAK, x0 = c * (W + G);
        ctx.fillStyle = '#222'; ctx.fillRect(x0, y0, W, LB); ctx.fillStyle = '#fff'; ctx.font = '600 13px sans-serif'; ctx.fillText(`${LABEL[style]}   ${lab}   (full stage, 1x)`, x0 + 8, y0 + 15);
        frameTo(sx, style, n, false); ctx.drawImage(st, x0, y0 + LB);
        hx2.setTransform(2, 0, 0, 2, 0, 0); frameTo(hx2, style, n, false); hx2.setTransform(1, 0, 0, 1, 0, 0);
        const S = SPOT[kind], cx0 = Math.max(0, Math.min(W - CRW, S.x - CRW / 2)), cy0 = Math.max(0, Math.min(H - CRH, S.y - CRH / 2));
        const yy = y0 + LB + H + 4; ctx.drawImage(hi, cx0 * 2, cy0 * 2, CRW * 2, CRH * 2, x0, yy, CRW * 2, CRH * 2);
        ctx.fillStyle = '#aaa'; ctx.font = '12px sans-serif'; ctx.fillText('2x crop', x0 + 8, yy + 14);
      });
    });
  };
}
