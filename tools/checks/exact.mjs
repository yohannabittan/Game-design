// The suite's harness: a game opened on tools/replay.mjs's fake clock, stepped one frame at a time, with pointer events sent between frames.
// Nothing here waits on real time, so a check gives the same answer every run.
//   const g = await boot({ w: 667, h: 375, save: FRESH });
//   await g.ev(() => ...)            run in the page (window.__engine), between frames
//   await g.frames(n)                step n frames of 1/60 s
//   await g.until(() => cond, max)   step until cond holds in the page (true), or max frames pass (false)
//   await g.down(x, y, id) / move / up    a pointer event, sent before the next frame
//   await g.tap(x, y)                down, two frames, up, one frame
//   await g.stroke(x0, y0, keys, id) a thumb path: keys [frame, dx, dy] from (x0, y0), a move each frame, then lifted
//   boot({ lean: true })             several times quicker: the screen is painted only on the last frame of each call (all the game's code
//                                    still runs; offscreen canvases are painted as ever). Reading a frame that was not painted throws.
//                                    A loop run in the page does the same by setting window.__noDraw around all but its last frame.
import { launch } from '../replay.mjs';
import { ROOT } from './arena.mjs';

// In the page: while __noDraw, nothing is painted on the screen's canvas. A read of pixels left unpainted that way throws, so a check can't
// pass on a stale frame.
function leanDraw() {
  const main = document.querySelector('canvas'), P = CanvasRenderingContext2D.prototype;
  let stale = false;
  const check = () => { if (stale) throw new Error('lean: the screen was read, and its last frame was not painted'); };
  for (const k of ['drawImage', 'fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'fillText', 'strokeText', 'putImageData']) {
    const f = P[k];
    P[k] = function (...a) {
      if (this.canvas === main) { if (window.__noDraw) { stale = true; return undefined; } stale = false; }
      else if (k === 'drawImage' && a[0] === main) check();
      return f.apply(this, a);
    };
  }
  const read = P.getImageData;
  P.getImageData = function (...a) { if (this.canvas === main) check(); return read.apply(this, a); };
  // the next __quiet frames are stepped unpainted: a count the page keeps, so a call costs one trip to the page more, or none
  const frame = window.__replay.frame;
  window.__replay.frame = (events) => {
    if (!(window.__quiet > 0)) return frame(events);
    window.__quiet--; const was = window.__noDraw; window.__noDraw = true;
    try { return frame(events); } finally { window.__noDraw = was; }
  };
}

export async function boot({ slug = 'arena', w = 844, h = 390, save, raw, seed = 1, root = ROOT, dpr = 1, share = false, lean = false } = {}) {
  const hh = await launch({ slug, w, h, dpr, seed, save: raw ? undefined : save, rawSave: raw, start: { scene: 'menu' } }, { root, share });
  const page = hh.page;
  // quiet: how many of the frames stepped next are left unpainted (lean boots only)
  const fire = (type, x, y, id, quiet = 0) => page.evaluate(([t, x, y, id, q]) => { if (q) window.__quiet = q; window.__replay.fire(t, x, y, id); }, [type, Math.round(x), Math.round(y), id, lean ? quiet : 0]);
  if (lean) await page.evaluate(leanDraw);
  // n frames, the last one painted; with nothing to follow (quiet), none
  const adv = async (n, quiet = false) => {
    const q = lean ? (quiet ? n : n - 1) : 0;
    if (q > 0) await page.evaluate((q) => { window.__quiet = q; }, q);
    await hh.step(n);
  };
  const g = {
    w, h, page, errors: hh.errors, close: hh.close,
    ev: (fn, arg) => page.evaluate(fn, arg),
    frames: (n, o) => adv(n, o && o.quiet), // quiet (lean boots): paint none of them, for a loop that reads only the game's state
    // frames in the page until the predicate holds; a frame that starts an image load stops the batch so the load can settle first
    async until(pred, max = 600, arg) {
      let left = max;
      while (left > 0) {
        const r = await page.evaluate(([src, n, arg, lean]) => {
          const f = new Function('arg', `return (${src})(arg);`);
          // a predicate that looks at the screen needs every frame painted
          window.__noDraw = lean && !/getImageData|canvas/.test(src);
          try {
            for (let i = 0; i < n; i++) {
              if (f(arg)) return { ok: true, ran: i };
              const before = window.__imgPending; window.__replay.frame([]);
              if (window.__imgPending > before) return { ok: false, ran: i + 1 };
            }
            return { ok: !!f(arg), ran: n };
          } finally { window.__noDraw = false; }
        }, [pred.toString(), Math.min(left, 240), arg, lean]);
        if (r.ok) return true;
        left -= r.ran;
        await hh.settle(100);
      }
      return false;
    },
    down: (x, y, id = 7) => fire('down', x, y, id),
    move: (x, y, id = 7) => fire('move', x, y, id),
    up: (x, y, id = 7) => fire('up', x, y, id),
    async tap(x, y, id = 9) { await fire('down', x, y, id, 2); await hh.step(2); await fire('up', x, y, id); await hh.step(1); },
    async tapRect(r, id = 9) { await g.tap(r.x + r.w / 2, r.y + r.h / 2, id); },
    // keys: [frame, dx, dy], the first at frame 0; one move per frame between keys, the lift a frame after the last
    async stroke(x0, y0, keys, id = 7) {
      await fire('down', x0 + keys[0][1], y0 + keys[0][2], id, 1);
      for (let i = 1; i < keys.length; i++) {
        const [a, ax, ay] = keys[i - 1], [b, bx, by] = keys[i];
        for (let t = a + 1; t <= b; t++) { await hh.step(1); const u = (t - a) / (b - a); await fire('move', x0 + ax + (bx - ax) * u, y0 + ay + (by - ay) * u, id, 1); }
      }
      await hh.step(1);
      const [, lx, ly] = keys[keys.length - 1];
      await fire('up', x0 + lx, y0 + ly, id); await hh.step(1);
    },
  };
  return g;
}

// A bout begun in the page: you (roll 777, the weapon and kit given, str 3) against the rack's foe. o: { w, kit, side, dual, mace, arena, seed, rack,
// knives, gold, begin } (begin: beginBout, so the intro card, the yard and the lessons run as in play; else the intro is dropped)
export const bout = (g, o = {}) => g.ev((o) => {
  const E = window.__engine, P = E.game.scenes.play, s = P.state;
  const me = { ...P.kitMe(P.rollMe(777, []), o.w || 'gladius', o.kit || ['chest'], !!o.dual), str: 3, side: o.side || null, mace: !!o.mace, origin: 'capua' };
  E.setScene('play', { seed: o.seed || 777, arena: o.arena || 'pit', me, buy: 'x', gold: o.gold || 0, knives: o.knives || 0 });
  if (o.rack != null) P.newRackAt(E, o.rack);
  if (o.begin) P.beginBout(E); else s.intro = false;
  return true;
}, o);

// He stands still and never swings (set every frame from the page's own frame loop, so it is exact): his swing timer held off, and the gap pinned
// when `gap` is a number (H). Calling it again changes the gap; null stops pinning.
export const still = (g, gap = null) => g.ev((gap) => {
  const E = window.__engine, P = E.game.scenes.play;
  window.__pinGap = gap;
  if (window.__stillOn) return; window.__stillOn = 1;
  const raf = window.requestAnimationFrame;
  const f = () => { const s = P.state; if (s && s.foe) { s.swingIn = 99; s.sw = null; s.plan = null; s.cover = null; s.stamina = s.staMax; if (window.__pinGap != null) s.step.x = s.step.tgt = window.__pinGap; } raf(f); };
  raf(f);
}, gap);
