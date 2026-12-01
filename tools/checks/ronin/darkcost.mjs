// v0.11.1: what a night-3 frame asks of the canvas, counted (the rig's timings can't show a phone's GPU cost, so the work is counted instead).
// Night 3, every lantern out, eight fighters beyond the moonlit middle (two winding up): the 2D context is wrapped for one frame and every
// call, state change, gradient, shadow blur, canvas made and change of drawing target is counted. Then the frames a lantern takes to die.
import { duel } from './_kit.mjs';

const geo = (g, fn, arg) => g.ev(`(() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo, T = window.__engine.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const CAST = [['slash', -250], ['spear', -310], ['brute', -370], ['throw', -220], ['armor', 240], ['heavy', 300], ['throw', 360], ['slash', 410]];

function install() { // wraps CanvasRenderingContext2D once; window.__cc.on switches counting
  if (window.__cc) return;
  const C = window.__cc = { on: false, n: {} }, P = CanvasRenderingContext2D.prototype, inc = (k, d = 1) => { C.n[k] = (C.n[k] || 0) + d; };
  const DRAW = new Set(['fillRect', 'clearRect', 'strokeRect', 'fill', 'stroke', 'drawImage', 'putImageData', 'fillText', 'strokeText']);
  const area = (x, w, h) => { const m = x.getTransform(); return Math.abs(m.a * m.d - m.b * m.c) * Math.abs(w * h); };
  for (const k of Object.getOwnPropertyNames(P)) {
    const d = Object.getOwnPropertyDescriptor(P, k);
    if (typeof d.value === 'function' && k !== 'constructor') {
      const f = d.value;
      P[k] = function (...a) {
        if (C.on) {
          inc('calls'); inc('call.' + k);
          if (k === 'save' || k === 'restore') inc('saveRestore');
          if (k === 'setTransform' || k === 'translate' || k === 'scale' || k === 'rotate' || k === 'transform' || k === 'resetTransform') inc('transforms');
          if (k === 'createRadialGradient' || k === 'createLinearGradient') inc('gradients');
          if (k === 'getImageData' || k === 'putImageData' || k === 'createImageData') inc('pixelReads/writes');
          if (DRAW.has(k)) {
            inc('draws'); if (this.canvas !== C.last) { if (C.last) inc('targetSwitches'); C.last = this.canvas; }
            if (this.canvas !== C.main) inc('offscreenDraws');
            const big = this.canvas.width * this.canvas.height * 0.5;
            let A = 0; if (k === 'fillRect' || k === 'clearRect') A = area(this, a[2], a[3]);
            else if (k === 'drawImage') { inc('images'); A = a.length >= 9 ? area(this, a[7], a[8]) : a.length >= 5 ? area(this, a[3], a[4]) : area(this, a[0].width, a[0].height); }
            if (A >= big) inc('fullScreenOps');
            if (A) inc('screensFilled', A / (C.main.width * C.main.height));
            if (this.shadowBlur > 0 && this.shadowColor !== 'rgba(0, 0, 0, 0)') inc('shadowBlurDraws');
          }
        }
        return f.apply(this, a);
      };
    } else if (d.set) {
      const set = d.set, get = d.get;
      Object.defineProperty(P, k, { configurable: true, get, set(v) {
        if (C.on) { inc('stateSets'); if (k === 'globalCompositeOperation' && get.call(this) !== v) inc('compositeChanges'); if (k === 'filter' && v !== 'none') inc('filters'); }
        set.call(this, v);
      } });
    }
  }
  const ce = document.createElement.bind(document);
  document.createElement = (t, o) => { if (C.on && String(t).toLowerCase() === 'canvas') { C.n.canvasesMade = (C.n.canvasesMade || 0) + 1; C.made = (C.made || []).concat(new Error().stack.split('\n')[2]); } return ce(t, o); };
}

export async function stage(t, { w = 874, h = 402, dpr = 3 } = {}) { // night 3, lanterns out, the cast placed and held
  const g = await duel(t, { w, h, dpr });
  await geo(g, () => { geo.pickNight(3); window.__engine.setScene('play'); return 1; }); await g.frames(2);
  await geo(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; S.inv = 99; S.clock = S.night.secs - (Math.max(...T.shadow.out) + 1); return 1; });
  await geo(g, () => { arg.forEach(([kit, dx], i) => { const e = geo.spawn({ kit, s: dx < 0 ? -1 : 1 }); e.x = 437 + dx; e.speed = 0; e.gt = 99; e.held = true; if (i === 1 || i === 5) { e.state = 'tell'; e.wt = 100; e.st = 95; } }); return S.fighters.length; }, CAST);
  await g.frames(4);
  return g;
}
export async function count(g, n = 1) {
  await g.ev(install);
  await g.ev(() => { const C = window.__cc; C.n = {}; C.last = null; C.main = window.__engine.ctx.canvas; C.on = true; });
  await g.frames(n);
  return g.ev(() => { const C = window.__cc; C.on = false; return C.n; });
}
const KEYS = ['screensFilled', 'calls', 'draws', 'images', 'fullScreenOps', 'targetSwitches', 'offscreenDraws', 'compositeChanges', 'gradients', 'shadowBlurDraws', 'saveRestore', 'stateSets', 'canvasesMade', 'pixelReads/writes'];
export const row = (c, n = 1) => KEYS.map((k) => `${k}=${Math.round(10 * (c[k] || 0) / n) / 10}`).join(' ');

export default async function (t) {
  const g = await stage(t);
  const dark = await geo(g, () => S.fighters.filter((e) => geo.nightDim(e) < 0.5).length);
  const one = await count(g, 1);
  console.log('    a night-3 frame, 8 fighters (' + dark + ' in the dark), lanterns out: ' + row(one));
  t.eq('the staged frame has eight fighters, all in the dark', dark, 8);
  // v0.11.1: before, 32 switches of drawing target (two scratch passes per man) and 17.3 screens of pixels filled; now two per run of dark
  // men (a run ends after a man winding up: three here) and two per layer of rims (as many as fit at the phone's pixels: four here)
  t.ok('the dark men are drawn in runs and their rims in batches: at most 16 changes of drawing target (32 before)', (one.targetSwitches || 0) <= 16, row(one));
  t.ok('and under 13.5 screens of pixels filled in the frame (17.3 before)', (one.screensFilled || 0) < 13.5, row(one));
  t.eq('a frame makes no canvas', one.canvasesMade || 0, 0);
  // a lantern dying: 40 frames over its gutter and death (its light steps down in quarters, each a redraw of the dark)
  await geo(g, () => { const k = T.shadow.out[5]; S.lanternsOut = T.shadow.out.map((o, i) => (i === 5 ? k : -10)); S.clock = S.night.secs - (k - 0.1); return 1; });
  const die = await count(g, 40);
  console.log('    40 frames of a lantern dying, per frame: ' + row(die, 40) + ' (canvases made in all: ' + (die.canvasesMade || 0) + ')');
  const made = await g.ev(() => (window.__cc.made || []).filter((s) => !/\bat pre\b/.test(s)));
  t.eq('a lantern dying makes no canvas (a painting copied once at a new size aside)', made, []);
  t.eq('night 3 staged: no console errors', g.errors(), []);
  await g.close();
  // the export: a night 3 played to its end says where its time went (frames with men in the dark, slow frames by a repaint of the dark)
  const n3 = await duel(t, { waves: true });
  await geo(n3, () => { geo.pickNight(3); window.__engine.setScene('play'); return 1; });
  await n3.until(() => window.__engine.game.scenes.play.state.over, 4200);
  const r = await n3.ev(() => { const E = window.__engine, es = E.ledger.entries.filter((e) => e.k === 'result'); return { d: es[es.length - 1].d, text: E.ledger.text(E).split('\n').pop() }; });
  console.log('    night 3 export line: ' + r.text);
  t.ok('a night 3 result line carries slowN, msDark, darkN, slowDark, darkMost, re and slowRe', ['slowN', 'msDark', 'darkN', 'slowDark', 'darkMost', 're', 'slowRe'].every((k) => Number.isFinite(r.d[k])) && r.d.re > 0, JSON.stringify(r.d));
  await n3.close();
}
