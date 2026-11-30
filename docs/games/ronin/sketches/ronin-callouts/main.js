const Q = new URLSearchParams(location.search), STY = Q.get('s') || 'A', MODE = Q.get('m') || 'full';
const CHN_OF = { A: 1, B: 2, C: 3 };
const LABEL = { A: 'A  comic burst   +   chain 1: big numeral, shatters', B: 'B  brush slash   +   chain 2: tally strokes, wiped', C: 'C  stamp   +   chain 3: ring, cracks' };
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
function frameTo(o, style, n, chainStyle, cap) {
  drawScene(o, n); drawCallouts(o, style, n); CHAIN[chainStyle || CHN_OF[style]](o, n);
  if (cap) { o.font = '600 13px sans-serif'; const w = o.measureText(LABEL[style]).width + 16; o.fillStyle = 'rgba(0,0,0,.66)'; o.fillRect(8, H - 28, w, 20); o.fillStyle = '#fff'; o.fillText(LABEL[style], 16, H - 13); }
}
const PEAK = { A: 3, B: 5, C: 3 };
if (MODE === 'full') { cv.width = W; cv.height = H; window.FRAMES = TOTAL; window.renderFrame = (n) => frameTo(ctx, STY, n, null, true); }
if (MODE === 'one') { cv.width = W; cv.height = H; window.FRAMES = 1; window.renderFrame = () => frameTo(ctx, STY, +Q.get('n'), null, false); }
if (MODE === 'sheet') {
  const CW = 437, CHH = 402, LB = 24, GAP = 6; cv.width = CW * 3 + GAP * 2; cv.height = (CHH + LB) * 3 + GAP * 2; window.FRAMES = 1;
  const st = document.createElement('canvas'); st.width = W; st.height = H; const sx = st.getContext('2d');
  window.renderFrame = () => {
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, cv.width, cv.height);
    ['A', 'B', 'C'].forEach((style, r) => {
      const y0 = r * (CHH + LB + GAP), cols = [['CLEAN!', fk(1) + 1 + PEAK[style], 20, 0, CW, CHH, 1], ['DISARMED!', fk(5) + 1 + PEAK[style], 20, 0, CW, CHH, 1], ['chain at x2.0', fk(3) + 1 + 3, 187, 0, 500, 402, 0.874]];
      cols.forEach(([lab, n, x, y, w, h, z], c) => {
        const x0 = c * (CW + GAP); ctx.fillStyle = '#222'; ctx.fillRect(x0, y0, CW, LB); ctx.fillStyle = '#fff'; ctx.font = '600 13px sans-serif'; ctx.fillText(`${style}  ${lab}${c === 2 ? '   (chain ' + CHN_OF[style] + ')' : ''}`, x0 + 8, y0 + 16);
        frameTo(sx, style, n, null, false); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 + LB, CW, CHH); ctx.clip(); ctx.drawImage(st, x, y, w, h, x0 + (CW - w * z) / 2, y0 + LB, w * z, h * z); ctx.restore();
      });
    });
  };
}
