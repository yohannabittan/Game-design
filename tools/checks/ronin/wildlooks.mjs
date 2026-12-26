// v0.20, the wild looks (prd-v0.20.md), as v0.27 (prd-v0.27.md) has them: no seal is needed, each look is worn at its level on any save;
// v0.34 (prd-v0.34.md, the deep looks) changed what they are, not when. At EARTH nothing is drawn differently (a fight, the same seed and real
// strokes, filmed with the looks on and switched off, pixel for pixel); at the first level (SWORD, WIND) only BLOOD's rim and LIGHT's edge,
// faint (v0.34: before, nothing); on a fresh save each look on at its level, off one level shallower, easing in over about half a second;
// each look drawn (frames differ from the look off); the men's weapon hands untouched by what is drawn behind them; night 1 (the brush) wears
// light; the frame cost of each, counted. Set up directly (and said here): a fresh save (none of the old seals), the night's number, the men
// placed and held, his invulnerability, T.wild.on (the switch); every cut is a real stroke.
import { createHash } from 'node:crypto';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const LOOK = { blood: [{}, -50, -30], fire: [{}, -90, -50], light: [{}, 70, 40], void: [{}, 110, 70] }; // a fresh save, the number at its level on night 4, one shallower (v0.27: light 65, void 105)
const T_FAINT = 0.35; // TUNING.wild.faint, pinned
const hash = async (g) => createHash('sha1').update(await g.page.screenshot()).digest('hex').slice(0, 12);
async function night(t, nights, bal, o = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w: o.w || 844, h: o.h || 390 });
  await g.ev(([nights, id, on, still]) => { const E = window.__engine, T = E.game.TUNING; E.save.set('lessonDone', true); E.save.set('nights', nights); T.wild.on = on; if (still) for (const k in T.balance.acts) T.balance.acts[k] = 0; E.game.scenes.play.geo.pickNight(id); E.setScene('play'); }, [nights, o.id || 4, o.on ?? 1, !!o.still]);
  await g.frames(2); await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = arg; return 1; }, bal);
  await g.frames(240); // the look eases a level each half second: fire and void are three away; v0.34: and FIRE's poses bake, one frame a frame
  if (o.men !== false) for (const [kit, dx] of [['slash', -150], ['throw', 200]]) await P(g, () => { const b = geo.spawn({ kit: arg[0], s: arg[1] < 0 ? -1 : 1 }); b.x = 437 + arg[1]; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = 100; b.st = 5; return 1; }, [kit, dx]);
  await g.frames(10);
  return g;
}
async function fight(g) { // a moment standing, a real cut each way, the trail after: a hash of each
  const out = [await hash(g)], scr = (p) => P(g, () => geo.toScreen(arg[0], arg[1]), p);
  for (const [p, d] of [[[520, 250], [0.9, 0.45]], [[350, 220], [-0.9, 0.5]]]) {
    const a = await scr([p[0] - d[0] * 70, p[1] - d[1] * 70]), b = await scr([p[0] + d[0] * 70, p[1] + d[1] * 70]);
    await g.down(a.x, a.y); for (let i = 1; i <= 4; i++) { await g.frames(1); await g.move(a.x + (b.x - a.x) * i / 4, a.y + (b.y - a.y) * i / 4); }
    out.push(await hash(g)); await g.frames(1); await g.up(b.x, b.y); await g.frames(3); out.push(await hash(g)); await g.frames(12); out.push(await hash(g));
  }
  return out;
}
function install() { // counts what one frame asks of the 2D context (darkcost's way, shorter)
  if (window.__wc) return; const C = window.__wc = { on: false, n: 0, d: 0 }, PR = CanvasRenderingContext2D.prototype, D = new Set(['fill', 'stroke', 'drawImage', 'fillRect']);
  for (const k of Object.getOwnPropertyNames(PR)) { const de = Object.getOwnPropertyDescriptor(PR, k); if (typeof de.value !== 'function' || k === 'constructor') continue; const f = de.value; PR[k] = function (...a) { if (C.on) { C.n++; if (D.has(k)) C.d++; } return f.apply(this, a); }; }
}
const cost = async (g) => { await g.ev(install); await g.ev(() => { window.__wc.n = window.__wc.d = 0; window.__wc.on = true; }); await g.frames(1); return g.ev(() => { window.__wc.on = false; return [window.__wc.n, window.__wc.d]; }); };

export default async function (t) {
  // 1: at EARTH (0) nothing differs: the same fight with the looks on and switched off; at the first level of each side (sword -30, wind +40)
  // only the faint edge is worn (v0.34; before v0.34 nothing was)
  {
    const a = await night(t, {}, 0, { still: true }), ha = await fight(a), b = await night(t, {}, 0, { on: 0, still: true }), hb = await fight(b); // the acts move nothing: a cut would lean him toward fire, and the faint edge with him
    t.eq('a fresh save, the number at 0 (EARTH): a fight\'s seven frames with the looks on and off are pixel-identical', ha, hb);
    await a.close(); await b.close();
  }
  for (const [bal, k] of [[-30, 'rb'], [40, 'rl']]) {
    const a = await night(t, {}, bal), b = await night(t, {}, bal, { on: 0 }), L = await P(a, () => geo.looks());
    t.ok(`the number at ${bal} (the first level): only the faint edge is worn (${k} ${L[k].toFixed(2)}, the deep looks 0) and it is drawn`, Math.abs(L[k] - T_FAINT) < 0.01 && !L.wb && !L.wf && !L.wl && !L.wv && (await hash(a)) !== (await hash(b)), JSON.stringify(L));
    await a.close(); await b.close();
  }
  // 2: each, on a fresh save: on at its level and drawn; off one shallower; eases; the men's weapon hands untouched; its cost
  for (const [k, [nights, bal, above]] of Object.entries(LOOK)) {
    for (const [w, h] of [[844, 390], [667, 375]]) {
      const g = await night(t, nights, bal, { w, h }), off = await night(t, nights, bal, { w, h, on: 0 });
      const on1 = await P(g, () => geo.wild()[arg], k);
      t.eq(`${w}x${h}: ${k}, a fresh save, the number at ${bal}: its look is on`, on1, 1);
      t.ok(`${w}x${h}: ...and drawn (the frame differs from the same moment with the looks off)`, (await hash(g)) !== (await hash(off)));
      const hands = async (x) => x.ev(() => { const P = window.__engine.game.scenes.play, c = document.querySelector('canvas'), r = c.getBoundingClientRect(), q = c.getContext('2d');
        return P.state.fighters.map((e) => { const hd = P.geo.handW(e); if (!hd) return null; const s = P.geo.toScreen(hd[0], hd[1]), k = c.width / r.width; return Array.from(q.getImageData(Math.round(s.x * k) - 4, Math.round(s.y * k) - 4, 9, 9).data).join(','); }); });
      if (w === 844) t.eq(`${k}: the men's weapon hands are drawn exactly as with the looks off`, await hands(g), await hands(off));
      if (w === 844) { const [c1, d1] = await cost(g), [c0, d0] = await cost(off); t.ok(`${k}: a frame's cost: ${c1 - c0} more calls on the context, ${d1 - d0} more draws (of ${c0} and ${d0})`, d1 - d0 <= 40, JSON.stringify({ c1, c0, d1, d0 })); }
      await P(g, () => { S.bal = arg; return 1; }, above); await g.frames(12);
      const mid = await P(g, () => geo.wild()[arg], k); await g.frames(60);
      t.ok(`${w}x${h}: ${k}: the number one level shallower (${above}): it eases out (${mid.toFixed(2)} after 0.2 s), then is off`, mid > 0.05 && mid < 0.95 && (await P(g, () => geo.wild()[arg], k)) === 0, String(mid));
      await P(g, () => { S.bal = arg; return 1; }, bal); await g.frames(15);
      const back = await P(g, () => geo.wild()[arg], k); await g.frames(45);
      t.ok(`${w}x${h}: ${k}: and back at its level it eases in (${back.toFixed(2)} after 0.25 s), then is whole`, back > 0.05 && back < 0.95 && (await P(g, () => geo.wild()[arg], k)) === 1, String(back));
      t.eq(`${w}x${h}: no console errors (${k})`, [...g.errors(), ...off.errors()], []);
      await g.close(); await off.close();
    }
  }
  // 3: the brush night: light worn (a real stroke with it on), blood and fire never
  {
    const g = await night(t, {}, 90, { id: 1 }), wl = await P(g, () => [geo.wild(), geo.balance().level]); await fight(g);
    const lo = await night(t, {}, -60, { id: 1 }), wb = await P(lo, () => [geo.wild(), geo.balance().level]);
    t.ok(`night 1 (the brush), a fresh save: at +90 (level ${wl[1]}) wears its look (${wl[0].light}); at -60 blood's is off (${wb[0].blood}, level ${wb[1]})`, wl[0].light === 1 && wb[0].blood === 0 && wb[0].fire === 0, JSON.stringify({ wl, wb }));
    t.eq('night 1: no console errors', [...g.errors(), ...lo.errors()], []);
  }
  // 4: at dawn he wears the look of the level the night ended at
  {
    const g = await night(t, {}, -90, { men: false }); await P(g, () => { S.clock = 0.05; return 1; }); await g.frames(300);
    t.ok('at dawn, a fresh save, the night ended at fire: the dawn is up and he still wears fire', await P(g, () => !!S.over && geo.wild().fire === 1));
    t.eq('dawn: no console errors', g.errors(), []);
  }
}
