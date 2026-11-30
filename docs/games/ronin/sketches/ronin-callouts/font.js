// Hand-built block lettering: each glyph is centre-line strokes on a 0..w by 0..1 cell, drawn thick with square caps and mitred joins.
const GL = {};
const defG = (ch, w, d) => { GL[ch] = { w, subs: d.split(/(?=M)/).map((s) => ({ closed: /Z/.test(s), pts: (s.match(/-?\d*\.?\d+/g) || []).map(Number).reduce((a, v, i) => { if (i % 2) a[a.length - 1].push(v); else a.push([v]); return a; }, []) })) }; };
defG('A', .8, 'M0,1 L.4,0 L.8,1 M.15,.68 L.65,.68');
defG('B', .8, 'M0,0 L0,1 M0,0 L.55,0 L.78,.17 L.78,.35 L.55,.5 L0,.5 M.55,.5 L.8,.67 L.8,.85 L.55,1 L0,1');
defG('C', .8, 'M.8,.2 L.62,0 L.2,0 L0,.2 L0,.8 L.2,1 L.62,1 L.8,.8');
defG('D', .8, 'M0,1 L0,0 L.5,0 L.8,.25 L.8,.75 L.5,1 Z');
defG('E', .72, 'M.72,0 L0,0 L0,1 L.72,1 M0,.5 L.55,.5');
defG('F', .7, 'M.7,0 L0,0 L0,1 M0,.5 L.52,.5');
defG('H', .8, 'M0,0 L0,1 M.8,0 L.8,1 M0,.5 L.8,.5');
defG('I', .12, 'M0,0 L0,1');
defG('K', .8, 'M0,0 L0,1 M.8,0 L0,.6 M.25,.46 L.8,1');
defG('L', .7, 'M0,0 L0,1 L.7,1');
defG('M', .95, 'M0,1 L0,0 L.475,.7 L.95,0 L.95,1');
defG('N', .8, 'M0,1 L0,0 L.8,1 L.8,0');
defG('O', .8, 'M.2,0 L.6,0 L.8,.2 L.8,.8 L.6,1 L.2,1 L0,.8 L0,.2 Z');
defG('P', .8, 'M0,1 L0,0 L.55,0 L.8,.2 L.8,.4 L.55,.6 L0,.6');
defG('R', .8, 'M0,1 L0,0 L.55,0 L.8,.2 L.8,.4 L.55,.58 L0,.58 M.42,.58 L.8,1');
defG('S', .8, 'M.8,.15 L.62,0 L.2,0 L0,.18 L0,.34 L.2,.5 L.6,.5 L.8,.66 L.8,.84 L.62,1 L.2,1 L0,.85');
defG('T', .9, 'M0,0 L.9,0 M.45,0 L.45,1');
defG('Y', .8, 'M0,0 L.4,.52 L.8,0 M.4,.52 L.4,1');
defG('!', .1, 'M0,0 L0,.62 M0,.9 L0,1');
defG('0', .72, 'M.18,0 L.54,0 L.72,.18 L.72,.82 L.54,1 L.18,1 L0,.82 L0,.18 Z');
defG('1', .5, 'M0,.22 L.32,0 L.32,1');
defG('2', .72, 'M0,.2 L.2,0 L.54,0 L.72,.2 L.72,.4 L0,1 L.76,1');
defG('5', .72, 'M.7,0 L.05,0 L.0,.46 L.45,.4 L.72,.6 L.72,.82 L.54,1 L.18,1 L0,.84');
defG('7', .72, 'M0,0 L.72,0 L.25,1');
defG('.', .2, 'M.1,.88 L.1,1');
defG('x', .62, 'M0,.4 L.62,1 M.62,.4 L0,1');
defG(' ', .32, '');

// draw one line of text centred at (c.x, c.y). c: size, sx (width scale), track, weight, slant, rot, scale, jit, seed, passes:[{w (extra width), col, dx, dy}]
function textMetrics(str, sx, tr) { let tot = 0; for (const ch of str) tot += (GL[ch] || GL[' ']).w * sx + tr; return tot - tr; }
function drawText(o, str, c) {
  const size = c.size, sx = c.sx || 0.75, tr = c.track == null ? 0.16 : c.track, wt = (c.weight || 0.24) * size, r = mkRng(c.seed || 1);
  const tot = textMetrics(str, sx, tr), items = []; let pen = -tot * size / 2;
  for (const ch of str) {
    const g = GL[ch] || GL[' '], j = c.jit || 0;
    items.push({ g, x0: pen + g.w * sx * size / 2, rot: (r() - 0.5) * j * 0.12, sc: 1 + (r() - 0.5) * j * 0.16, dy: (r() - 0.5) * j * size * 0.1 });
    pen += (g.w * sx + tr) * size;
  }
  const sl = c.slant || 0;
  const tf = (it, u, v) => {
    let x = (u - it.g.w / 2) * sx * size * it.sc, y = (v - 0.5) * size * it.sc;
    const cr = Math.cos(it.rot), sr = Math.sin(it.rot), X = x * cr - y * sr, Y = x * sr + y * cr;
    return [it.x0 + X - sl * (Y + it.dy), Y + it.dy];
  };
  o.save(); o.translate(c.x, c.y); o.rotate(c.rot || 0); o.scale(c.scale || 1, c.scale || 1);
  for (const ps of c.passes) {
    o.lineWidth = wt + ps.w; o.strokeStyle = ps.col; o.lineCap = ps.cap || 'square'; o.lineJoin = 'miter'; o.miterLimit = 3;
    o.beginPath();
    for (const it of items) for (const sb of it.g.subs) { sb.pts.forEach((p, i) => { const q = tf(it, p[0], p[1]); const x = q[0] + (ps.dx || 0), y = q[1] + (ps.dy || 0); i ? o.lineTo(x, y) : o.moveTo(x, y); }); if (sb.closed) o.closePath(); }
    o.stroke();
  }
  o.restore();
  return { w: tot * size + wt, h: size + wt };
}
const widthSize = (str, sx, tr, weight, W) => W / (textMetrics(str, sx, tr) + weight);
