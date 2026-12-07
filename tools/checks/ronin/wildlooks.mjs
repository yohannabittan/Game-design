// v0.20, the wild looks (prd-v0.20.md): with no seal held nothing is drawn differently (a fight at each deep level, the same seed and real
// strokes, filmed with the looks on and switched off, pixel for pixel; and with the seals in the save but none held for a look); each seal held:
// its look on at its level, off one level shallower, easing in over about half a second; each look drawn (frames differ from the look off);
// the men's weapon hands untouched by what is drawn behind them; night 1 (the brush) wears light; the frame cost of each, counted.
// Set up directly (and said here): the seals (the save, written before the play scene starts), the night's number, the men placed and held,
// his invulnerability, T.wild.on (the switch); every cut is a real stroke.
import { createHash } from 'node:crypto';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const FIRE = { 1: { seals: { fire: 'fire' } }, 2: { seals: { fire: 'fire' } }, 3: { seals: { fire: 'fire' } } }, VOID = { 1: { seals: { void: 'void' } }, 2: { seals: { void: 'void' } }, 3: { seals: { void: 'void' } } };
const BLOOD = { 2: { seals: { fire: 'blood' } } }, LIGHT = { 2: { seals: { void: 'light' } } };
const LOOK = { blood: [BLOOD, -50, -30], fire: [FIRE, -90, -50], light: [LIGHT, 50, 30], void: [VOID, 90, 50] }; // seals, the number at its level, one shallower
const hash = async (g) => createHash('sha1').update(await g.page.screenshot()).digest('hex').slice(0, 12);
async function night(t, nights, bal, o = {}) {
  const g = await t.boot({ slug: 'ronin', w: o.w || 844, h: o.h || 390 });
  await g.ev(([nights, id, on]) => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', nights); E.game.TUNING.wild.on = on; E.game.scenes.play.geo.pickNight(id); E.setScene('play'); }, [nights, o.id || 4, o.on ?? 1]);
  await g.frames(2); await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = arg; return 1; }, bal);
  if (o.unheld) await P(g, () => { for (const k in S.pw.held) S.pw.held[k] = false; return 1; });
  await g.frames(110); // the look eases a level each half second: fire and void are three away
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
  // 1: no seal held, nothing differs: at each deep level, the same fight with the looks on and switched off
  for (const [k, [, bal]] of Object.entries(LOOK)) {
    const a = await night(t, {}, bal), ha = await fight(a), b = await night(t, {}, bal, { on: 0 }), hb = await fight(b);
    t.eq(`no seal held, the number at ${k} (${bal}): a fight's seven frames with the looks on and off are pixel-identical`, ha, hb);
    await a.close(); await b.close();
  }
  // and the seals in the save (so the number reaches the deep level) but none held for a look (the powers then off too): the same, on and off
  for (const k of ['fire', 'void']) {
    const [nights, bal] = LOOK[k], a = await night(t, nights, bal, { unheld: true }), ha = await fight(a), b = await night(t, nights, bal, { unheld: true, on: 0 }), hb = await fight(b);
    t.eq(`${k}'s seals in the save, none held for a look, at ${bal}: identical to the looks off`, ha, hb);
    await a.close(); await b.close();
  }
  // 2: each held: on at its level and drawn; off one shallower; eases; the men's weapon hands untouched; its cost
  for (const [k, [nights, bal, above]] of Object.entries(LOOK)) {
    for (const [w, h] of [[844, 390], [667, 375]]) {
      const g = await night(t, nights, bal, { w, h }), off = await night(t, nights, bal, { w, h, on: 0 });
      const on1 = await P(g, () => geo.wild()[arg], k);
      t.eq(`${w}x${h}: ${k} held, the number at ${bal}: its look is on`, on1, 1);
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
    const g = await night(t, { 2: { seals: { void: 'light', fire: 'blood' } } }, 90, { id: 1 }), wl = await P(g, () => [geo.wild(), geo.balance().level]); await fight(g);
    const lo = await night(t, { 2: { seals: { void: 'light', fire: 'blood' } } }, -60, { id: 1 }), wb = await P(lo, () => [geo.wild(), geo.balance().level]);
    t.ok(`night 1 (the brush): light held at +90 (level ${wl[1]}) wears its look (${wl[0].light}); at -60 blood's is off (${wb[0].blood}, level ${wb[1]})`, wl[0].light === 1 && wb[0].blood === 0 && wb[0].fire === 0, JSON.stringify({ wl, wb }));
    t.eq('night 1: no console errors', [...g.errors(), ...lo.errors()], []);
  }
  // 4: at dawn he wears the look of the level the night ended at
  {
    const g = await night(t, FIRE, -90, { men: false }); await P(g, () => { S.clock = 0.05; return 1; }); await g.frames(300);
    t.ok('at dawn, fire held and the night ended at fire: the dawn is up and he still wears fire', await P(g, () => !!S.over && geo.wild().fire === 1));
    t.eq('dawn: no console errors', g.errors(), []);
  }
}
