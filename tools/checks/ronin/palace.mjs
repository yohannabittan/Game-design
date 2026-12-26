// v0.36 (prd-v0.36 acceptance 1 to 11): night 6, the palace hall, under the lord's fan. The sixth stop on the road (open after a seal on
// night 5, a small unlit moon without one, in the release channel; the city's heart between stays unlit); the first arrival's painting, A
// MEMORY RETURNS, the night's line; the hall at three sizes and the rooftop when its paintings are blocked; the whole seeded night untouched:
// every man down a stair or a rope, only throwers and swordsmen by the ropes, every signal true and shown for its lead (its lantern or its
// ropes), the two-way waves in order, the hand-written opening; a man on a stair or a rope untouchable until wholly shown and touchable from
// then on; the lord never struck, his seat empty at a won dawn and kept through a lost night; the levels and the seal in night 6's place; the
// tellings and the scroll; the rims; nights 1 to 5 played by the same strokes end as pinned (each from a fresh page with `botNight`, v0.37's own). Set up directly (and said here): saves, the channel, the night picked, the waves off where one man is
// placed, his invulnerability where a night must run untouched, the clock run down for a dawn, the night's number set for the levels' seals, a
// man's slide or run held still where a stroke is timed against him. Every cut is a real stroke through the input path; every tap a real tap.
import { cut } from './_kit.mjs';
import { moonAt } from './_road.mjs';
import { botNight } from './gate.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, J = E.game.scenes.journey, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const SIZES = [[874, 402], [844, 390], [667, 375]];
const NIGHTS5 = { 1: { best: 10, seals: { void: 'wind' } }, 2: { best: 10, seals: { fire: 'sword' } }, 3: { best: 10, seals: { earth: 'earth' } }, 4: { best: 10, seals: { fire: 'fire' } } };
const SAVE = (n5, extra = {}) => ({ __v: 13, data: { lessonDone: true, dawnSeen: true, last: 5, roadSeen: [2, 3, 4, 5], linesSeen: [1, 2, 3, 4, 5], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, wear: { sword: 'e1' }, nights: n5 ? { ...NIGHTS5, 5: { best: 10, seals: { fire: 'blood' } } } : NIGHTS5, ...extra } });
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
const scene = (g) => g.ev(() => window.__engine.sceneName);
async function night(g, n, waves = false) {
  await g.ev(([n, waves]) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } }, [n, waves]);
  await g.frames(2);
}
async function open(t, { w = 844, h = 390, raw, block = false } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw });
  if (block) { await g.page.route('**/assets/palace-{back,mid,ground}.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  await ready(g); return g;
}
// the box of everything drawn for one man (screen px), from the frame rendered with and without him; null when nothing is
const drawnBox = (g, id) => g.ev((id) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, c = document.querySelector('canvas'), x = c.getContext('2d'), d = E.dpr, W = c.width, H = c.height, keep = S.fighters;
  P.render(x, E); const A = x.getImageData(0, 0, W, H).data; S.fighters = keep.filter((f) => f.id !== id); P.render(x, E); const B = x.getImageData(0, 0, W, H).data; S.fighters = keep;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const i = (yy * W + xx) * 4; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 30) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; } }
  return x1 < 0 ? null : [x0 / d, y0 / d, x1 / d, y1 / d];
}, id);
// in one man's drawn box: how many pixels turn pale (a rim) and how many turn black, with him against without
const inkOf = (g, id) => g.ev((id) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, c = document.querySelector('canvas'), x = c.getContext('2d'), W = c.width, H = c.height, keep = S.fighters;
  P.render(x, E); const A = x.getImageData(0, 0, W, H).data; S.fighters = keep.filter((f) => f.id !== id); P.render(x, E); const B = x.getImageData(0, 0, W, H).data; S.fighters = keep;
  let pale = 0, black = 0; const L = (D, i) => 0.3 * D[i] + 0.59 * D[i + 1] + 0.11 * D[i + 2];
  for (let i = 0; i < A.length; i += 4) { const a = L(A, i), b = L(B, i); if (a > 150 && a - b > 60) pale++; if (a < 30 && b - a > 60) black++; }
  return { pale, black };
}, id);
// one man by the night's own arrival (a stair: L or R; the ropes), the others cleared
const one = (g, kit, way, j = 0.5) => P(g, () => { S.fighters = []; S.shots = []; const [kit, way, j] = arg; const b = geo.spawn({ kit, s: way === 'R' ? 1 : -1, arr: way === 'rope' ? 'rope' : 'stair', j }); return b.id; }, [kit, way, j]);
const man = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { st: e.state, x: e.x, y: e.y, dead: !!e.dead || !!e.disarmed, hid: geo.hid(e) } : null; }, id);

// measured on this build (v0.37, at 844x390), each night from a fresh page with botNight. v0.37 moved nights 3, 4 and 5 on purpose (a kunai in a
// thrower's fist is his hand and no longer bounces a stroke; a thrower waits 1.6 s; a man up high under the shuriken's button cannot be struck);
// night 2's kunai fly straight but the bot's strokes land the same. Were on ronin-v62: 3: bal -62, kills 69, home 4; 4: bal -74, kills 77, home 2; 5: bal -61, kills 66, home 2
// v0.38 moved nights 2 to 5 on purpose (once SWORD gives the second button, a thrower up high under it cannot be struck: night 2's bough, night 4's
// pine; BLOOD's eaten heart slows the world 0.9 s and keeps blows off him: nights 3, 4, 5). Were 2: bal -56, kills 60, home 2, lives 3;
// 3: -56, 67, 6, 3; 4: -71, 76, 3, 3; 5: -59, 65, 3, 2.
// v0.43 retook nights 2 to 5 once, with the night's time counted in ticks of 1/3600 s (they now agree with gate.mjs's nights 1 to 4); before: 2: bal -50, kills 58, home 4, lives 3; 3: -50, 65, 8, 2; 4: -74, 77, 2, 1; 5: -65, 67, 1, 3
const NIGHTS = { 1: { n: 1, bal: 10, kills: 46, home: 5, lives: 3, dawn: true }, 2: { n: 2, bal: -53, kills: 59, home: 3, lives: 3, dawn: true }, 3: { n: 3, bal: -58, kills: 68, home: 5, lives: 3, dawn: true },
  4: { n: 4, bal: -65, kills: 74, home: 5, lives: 3, dawn: true }, 5: { n: 5, bal: -62, kills: 66, home: 2, lives: 3, dawn: true } }; // v0.39 moved night 5 as well (a walking man is judged on the walking painting drawn): with v0.38's heart it was bal -59, kills 65, home 3, lives 3

export default async function (t) {
  // 1. the road: the sixth stop open after a seal on night 5, with 殿 and PALACE; without one a small unlit moon a tap leaves alone; the city's
  // heart between unlit in both; the first arrival: his walk past the heart, the painting and its line, A MEMORY RETURNS, the night and its line, once
  {
    const res = {};
    for (const n5 of [true, false]) {
      const g = await open(t, { raw: SAVE(n5) }); await g.ev(() => { window.__engine.channel = 'release'; });
      await g.tap(422, 195); await g.until(() => window.__engine.sceneName === 'journey', 60); await g.frames(20);
      const r = { open: await P(g, () => [1, 2, 3, 4, 5, 6].map((id) => geo.nightOpen(id))), stops: await P(g, () => [T.road.stops.length, T.road.stops[5].at, T.road.stops[6].at, !!T.road.stops[6].past, geo.NIGHTS[5].ch, geo.NIGHTS[5].word]) };
      const lum = ([x, y]) => g.ev(([x, y]) => { const c = document.querySelector('canvas'), q = c.getContext('2d').getImageData(Math.round(x) - 30, Math.round(y) - 30, 60, 60).data; let n = 0; for (let i = 0; i < q.length; i += 4) if (0.3 * q[i] + 0.59 * q[i + 1] + 0.11 * q[i + 2] > 190) n++; return n; }, [x, y]);
      r.rest = await P(g, () => { const k = E.h / 402; return Math.round((T.road.stops[5].at[0] - J.off) * k); }); // where the road opened: with the sixth open, its moon clear of the buttons
      await P(g, () => { J.off = J.road().max; return 1; }); await g.frames(2); // the road's right end: the heart and the palace
      const [x, y] = await moonAt(g, 5); await g.frames(2); r.moon = await lum([x, y]);
      const hx = await P(g, () => { const k = E.h / 402; return [(1380 - J.off) * k, Math.max(218 - 98, 37) * k]; }); r.heart = await lum(hx);
      if (!n5) { await g.tap(hx[0], hx[1]); await g.frames(3); } r.heartTap = { scene: await scene(g), walk: await P(g, () => !!J.road().walk) }; // v0.42: the heart is the theatre's stop: open with the palace (theatre.mjs taps it there), shut without the seal
      await g.tap(x, y); await g.frames(3);
      r.after = { scene: await scene(g), walk: await P(g, () => { const w = J.road().walk; return w && { to: w.to, past: w.past }; }) };
      if (n5) {
        let past = false;
        for (let k = 0; k < 400 && (await P(g, () => !!J.road().walk)); k++) { const a = await P(g, () => J.road().walk && J.road().walk.at); if (a && Math.abs(a.x - 1380) < 25) past = true; await g.frames(5); } // he walks the road there, past the city's heart
        r.past = past;
        r.show = await P(g, () => J.road().show && J.road().show.i);
        r.line = await P(g, () => T.road.stops[5].past);
        await g.tap(x, y); await g.frames(2);
        r.note = await P(g, () => J.note && { key: J.note.m.key, i: J.note.i });
        for (let k = 0; k < 6 && (await scene(g)) === 'journey'; k++) { await g.tap(x, y); await g.frames(3); }
        r.play = await P(g, () => E.sceneName === 'play' && { id: S.night.id, story: geo.story().line && geo.story().line.str, on: geo.palace().on, rx: geo.gate().rx });
        r.seen = await P(g, () => ({ road: E.save.get('roadSeen'), lines: E.save.get('linesSeen'), hall: J.mems().list.find((m) => m.key === 'hall').got }));
        await P(g, () => { E.setScene('journey'); return 1; }); await g.frames(10); await P(g, () => { geo.pickNight(6); E.setScene('play', { story: true }); return 1; }); await g.frames(2);
        r.again = await P(g, () => !!geo.story().line);
      }
      res[n5 ? 'seal' : 'none'] = r;
      t.eq(`night 5 ${n5 ? 'sealed' : 'unsealed'}: no console errors`, g.errors(), []);
      await g.close();
    }
    t.eq('the road: seven stops; the sixth the palace (1688, 184), the city\'s heart last (1380, 218; v0.42: the theatre\'s stop, with its painting); night 6 is 殿 PALACE', res.seal.stops, [7, [1688, 184], [1380, 218], true, '殿', 'palace']);
    t.eq('release, a seal on night 5: nights 1 to 6 open', res.seal.open, [true, true, true, true, true, true]);
    t.ok('open, the road opens with the sixth stop\'s moon left of the buttons at the top right (its x on the screen)', res.seal.rest + 31 < 742, JSON.stringify(res.seal.rest)); // the lesson button's left edge at 844 wide, the moon's radius 31
    t.eq('release, no seal on night 5: nights 1 to 5 open, the sixth shut', res.none.open, [true, true, true, true, true, false]);
    t.ok('the sixth stop open shows its lit moon (pale pixels about its moon), shut a small unlit one; the heart (v0.42: the theatre\'s stop) lit with it and unlit without', res.seal.moon > 600 && res.none.moon < 60 && res.seal.heart > 600 && res.none.heart < 60, JSON.stringify([res.seal.moon, res.none.moon, res.seal.heart, res.none.heart]));
    t.ok('shut, a tap on the city\'s heart does nothing', [res.seal, res.none].every((r) => r.heartTap.scene === 'journey' && !r.heartTap.walk), JSON.stringify([res.seal.heartTap, res.none.heartTap]));
    t.ok('shut: a tap on the sixth does nothing (still the road, no walk)', res.none.after.scene === 'journey' && res.none.after.walk === null, JSON.stringify(res.none.after));
    t.eq('open: a tap walks him to the sixth stop, its painting the hall\'s, past the city\'s heart', [res.seal.after.walk, res.seal.past], [{ to: 5, past: 'past-hall' }, true]);
    t.eq('on arrival the painting of the hall shows, with its line', [res.seal.show, res.seal.line], [5, ['past-hall', 'MY LORD GAVE THE ORDER FROM THAT SEAT. I BOWED, AND WENT.']]);
    t.eq('then A MEMORY RETURNS: the hall\'s', res.seal.note, { key: 'hall', i: 5 });
    t.eq('then the night: night 6, its line, in the hall, he at the middle', res.seal.play, { id: 6, story: 'THE HALL I WAS SENT FROM.', on: true, rx: 437 });
    t.eq('saved: the hall\'s painting seen (6), its line seen, THE HALL earned', res.seal.seen, { road: [2, 3, 4, 5, 6], lines: [1, 2, 3, 4, 5, 6], hall: true });
    t.eq('the night\'s line shows once', res.seal.again, false);
  }

  // 2. the hall at three sizes, the lord on his seat; the paintings blocked: the rooftop, and the night still runs to a won dawn
  for (const [w, h] of SIZES) {
    const g = await open(t, { w, h }); await night(g, 6);
    t.eq(`${w}x${h}: night 6 in the hall, the lord's paintings in, he at x 437`, await P(g, () => [geo.palace().on, geo.place().on, geo.palace().lord, geo.gate().rx]), [true, 'palace', true, 437]);
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }
  {
    const g = await open(t, { block: true }); await night(g, 6, true);
    await P(g, () => { S.inv = 1e9; S.clock = 10; return 1; });
    await g.until(() => window.__engine.game.scenes.play.state.clock <= 0, 900);
    const r = await P(g, () => ({ on: geo.place().on, n: S.fighters.filter((e) => !e.dead && !e.gone).length, ways: [...new Set(S.fighters.map((e) => e.way))] }));
    const end = await (async () => { for (let k = 0; k < 400 && !(await P(g, () => !!S.dawn)); k++) { const p = await P(g, () => { const e = S.fighters.find((f) => !f.dead && !f.disarmed && !f.gone && !f.left && !geo.hid(f) && geo.inView(f)); if (!e) return null; const b = geo.bodySeg(e); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }); if (p) await cut(g, p, Math.PI / 2, 110, 4); await g.frames(p ? 6 : 20); } return P(g, () => ({ dawn: !!S.dawn, won: S.dawn && !S.dawn.fall })); })();
    t.ok('the hall\'s paintings blocked: night 6 is the rooftop, men came, and it runs to a won dawn', r.on === null && r.n > 0 && end.dawn && end.won, JSON.stringify({ r, end }));
    t.eq('blocked: no console errors but the refused images', g.errors().filter((e) => !/palace-|Failed to load/.test(e)), []);
    await g.close();
  }

  // 3, 4, 7. the whole seeded night, nobody touched, hearts kept: each man's first frame and the frame he is first seen; each signal, what the
  // lord showed and how lit its lantern was while he gave it; the ropes
  {
    const g = await open(t); await night(g, 6, true);
    await P(g, () => { S.inv = 1e9; window.__rec = { men: {}, seen: {}, climb: 0, shown: {}, lamp: {} }; return 1; });
    await g.until(() => {
      const P = window.__engine.game.scenes.play, S = P.state, G = P.geo, q = G.palace(), R = window.__rec;
      for (const m of q.men) {
        if (!R.men[m.id]) R.men[m.id] = { kit: m.kit, way: m.way, st: m.state, x: Math.round(m.x), y: Math.round(m.y * 10) / 10, vt: q.vt, hid: m.hid, sg: m.sg, rope: m.rope, t: S.now };
        if (R.seen[m.id] == null && (m.state !== 'rope' || m.y > q.vt)) R.seen[m.id] = S.now;
        if (m.state === 'climb') R.climb++;
      }
      if (q.cur >= 0) { const sw = q.sigs[q.cur].way, L = R.shown[q.cur] = R.shown[q.cur] || {}; L[q.sig] = (L[q.sig] || 0) + 1; if (sw !== 'rope') R.lamp[q.cur] = Math.max(R.lamp[q.cur] || 0, q.lamps[sw === 'L' ? 0 : 1]); }
      return S.clock <= 0;
    }, 4200);
    const r = await P(g, () => ({ rec: window.__rec, sigs: geo.palace().sigs, lives: S.lives, lead: T.palace.lead, second: T.palace.second,
      waves: S.waves.slice(0, 8).map((w) => w.items.map((i) => (i.sig ? `sig:${i.sig}:${i.d}` : `${i.kit}:${i.arr}:${i.s}`))),
      two: S.waves.map((w) => w.items.filter((i) => i.sig).map((i) => i.d)).filter((d) => d.length > 1) }));
    const men = Object.entries(r.rec.men).map(([id, m]) => ({ id: +id, ...m, seen: r.rec.seen[id] })), by = (w) => men.filter((m) => m.way === w);
    const F = 1 / 60 + 1e-6;
    t.ok(`the whole night: ${men.length} men, hearts kept`, men.length >= 50 && r.lives === 3, JSON.stringify({ n: men.length, lives: r.lives }));
    t.ok('every man comes down a stair or a rope: from beyond the edges 0, climbing 0', men.every((m) => (m.st === 'walkh' || m.st === 'rope') && m.x >= 0 && m.x <= 874) && r.rec.climb === 0, JSON.stringify(men.filter((m) => !(m.st === 'walkh' || m.st === 'rope')).slice(0, 3)));
    t.ok('a stair\'s men are first seen at its top on the gallery (46, 130 left; 828, 130 right; less his first step), struck from there (v0.41: no longer untouchable)', by('L').concat(by('R')).every((m) => m.st === 'walkh' && m.y >= 130 && m.y < 133 && (m.way === 'L' ? m.x >= 46 && m.x <= 48 : m.x >= 826 && m.x <= 828) && !m.hid), JSON.stringify(by('L').concat(by('R')).filter((m) => !(m.y >= 130 && m.y < 133)).slice(0, 3)));
    t.ok('only throwers and swordsmen by the ropes; a rope man starts above the view, untouchable', by('rope').length >= 8 && by('rope').every((m) => (m.kit === 'throw' || m.kit === 'slash') && m.st === 'rope' && m.y < m.vt && m.hid), JSON.stringify(by('rope').filter((m) => m.y >= m.vt || !['throw', 'slash'].includes(m.kit)).slice(0, 3)));
    const given = r.sigs.map((s, i) => ({ ...s, i })).filter((s) => s.first != null); // the last, its men never come once the incense is out
    const wrong = men.filter((m) => m.sg < 0 || r.sigs[m.sg].way !== m.way), late = men.filter((m) => m.sg >= 0 && r.sigs[m.sg].first != null && m.seen - r.sigs[m.sg].at < r.lead - F);
    const firsts = given.map((s) => men.filter((m) => m.sg === s.i).sort((a, b) => a.seen - b.seen)[0]).filter(Boolean);
    t.ok(`every man came the way his signal named (${men.length} men, ${given.length} signals; wrong 0)`, wrong.length === 0 && given.length >= 15, JSON.stringify(wrong.slice(0, 3)));
    t.ok(`every signal was given at least palace.lead (${r.lead} s) before its first man could be seen`, late.length === 0 && firsts.length === given.length, JSON.stringify(late.slice(0, 3)));
    const shown = given.map((s) => [s.way, r.rec.shown[s.i]]), shownOk = shown.every(([w, c]) => c && c[w] >= Math.floor(r.lead * 60) - 1 && Object.keys(c).length === 1);
    t.ok(`while a signal is the lord's, he shows its way and no other, for at least its lead (${given.length} signals)`, shownOk, JSON.stringify(shown.filter(([w, c]) => !c || c[w] < 59 || Object.keys(c).length !== 1).slice(0, 4)));
    const lamps = given.map((s) => [s.way, r.rec.lamp[s.i]]).filter(([w]) => w !== 'rope');
    t.ok(`a point lights its side's lantern fully (${lamps.length} points)`, lamps.length >= 8 && lamps.every(([, u]) => u > 0.95), JSON.stringify(lamps.filter(([, u]) => !(u > 0.95)).slice(0, 4)));
    const ropeMen = by('rope');
    t.ok('a rope is on screen (dropped at its signal) before its first man: every rope man\'s rope was there lead before he was seen', ropeMen.every((m) => m.rope != null && m.seen - r.sigs[m.sg].at >= r.lead - F), JSON.stringify(ropeMen.slice(0, 2)));
    const ways = { L: by('L').length, R: by('R').length, rope: by('rope').length };
    t.ok(`count by way over the night: ${JSON.stringify(ways)}`, ways.L > 8 && ways.R > 8 && ways.rope > 8, '');
    t.ok(`two-way waves (${r.two.length}): the second signal ${r.second} s after the first`, r.two.length >= 5 && r.two.every((d) => d.length === 2 && d[0] === 0 && Math.abs(d[1] - r.second) < 1e-9), JSON.stringify(r.two.slice(0, 3)));
    t.eq('the first eight waves are the hand-written ones, in order, by kind and way', r.waves, [
      ['sig:L:0', 'slash:stair:-1', 'slash:stair:-1'], ['sig:R:0', 'spear:stair:1', 'slash:stair:1'], ['sig:rope:0', 'throw:rope:1', 'throw:rope:-1'], ['sig:L:0', 'armor:stair:-1'],
      ['sig:R:0', 'heavy:stair:1'], ['sig:L:0', 'slash:stair:-1', 'brute:stair:-1'], ['sig:rope:0', 'slash:rope:-1', 'slash:rope:1', 'slash:rope:-1'], ['sig:R:0', 'spear:stair:1', 'armor:stair:1', 'throw:stair:1']]);
    t.eq('the whole night: no console errors', g.errors(), []);
    await g.close();
  }

  // v0.37.3: a rope man is held at the swordsmen's mark (x 330), clear of the shuriken's button (a thrower's rope hangs near it, where he is untouchable lower: `notes37.mjs`)
  // 5. a man on a rope can't be struck before
  // he is wholly on screen and can be from then on (his run or slide held still; a real stroke down through what is drawn of him)
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await open(t, { w, h }); await night(g, 6);
    const res = [];
    for (const [kit, way] of [['slash', 'rope'], ['throw', 'rope']]) { // (v0.41: the stairs' men are struck from the first frame, at five points, three sizes, under the buttons too: `stairs41.mjs`)
      for (const k of [-1, 1]) {
        const id = await one(g, kit, way);
        const at = await P(g, () => { // where his hid turns: the stair's x, or the rope's height, stepped in half units
          const e = S.fighters[0], [way, k] = arg, Pp = T.place.palace;
          if (way === 'rope') { let y = -200; e.x = 330; e.y = y; while (geo.hid(e) && y < 400) e.y = y += 0.5; e.y = y + k * 3; return { y: e.y, flip: y }; }
          const st = Pp.stairs[way === 'L' ? 0 : 1], u = (x) => (x - st[0]) / (st[2] - st[0]); let x = st[0];
          const put = (x) => { e.x = x; e.y = st[1] + (st[3] - st[1]) * u(x); };
          put(x); while (geo.hid(e) && Math.abs(x - st[2]) > 1) put(x += 0.5 * Math.sign(st[2] - st[0])); put(x + k * 3 * Math.sign(st[2] - st[0])); return { x: e.x, flip: x };
        }, [way, k]);
        await P(g, () => { T.palace.run = 0; T.palace.rope.v = 0; return 1; });
        const before = (await man(g, id)).hid, B = await drawnBox(g, id), v = await P(g, () => P.view);
        const top = await P(g, () => geo.palace().men[0].top), vt = await P(g, () => geo.palace().vt);
        const cx_ = ((B[0] + B[2]) / 2 - v.ox) / v.s, cy_ = (Math.max(B[1], 2) + B[3]) / 2; // the middle of what shows of him
        await cut(g, [cx_, (cy_ - v.oy) / v.s], Math.PI / 2, 90, 4); await g.frames(3);
        const m = await man(g, id); res.push({ kit, way, k, hid: before, dead: !m || m.dead, top: Math.round(top), vt: Math.round(vt), ...at });
        await P(g, () => { T.palace.run = 120; T.palace.rope.v = 170; S.fighters = []; return 1; }); await g.frames(20);
      }
    }
    t.ok(`${w}x${h}: 3 units before his whole figure shows (inside the screen's top on a rope) a stroke through what is drawn of him does nothing; 3 units after, it strikes him`,
      res.every((r) => r.hid === (r.k < 0) && r.dead === (r.k > 0)), JSON.stringify(res));
    t.ok(`${w}x${h}: on a rope the turn is at the screen's top plus 4: his top just short of it and just past it`, res.filter((r) => r.way === 'rope').every((r) => { const at = r.vt + 4; return r.k < 0 ? r.top < at && r.top > at - 8 : r.top >= at && r.top < at + 8; }), JSON.stringify(res.filter((r) => r.way === 'rope').map((r) => [r.way, r.k, r.top, r.vt])));
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 6. the lord: strokes through him change nothing; his seat is empty at a won dawn, and he sits there through a lost night's dawn
  {
    const g = await open(t, { w: 874, h: 402 }); await night(g, 6);
    const [sx, sy] = await P(g, () => T.place.palace.seat);
    const before = await P(g, () => ({ bal: S.bal, kills: S.kills, home: S.disarms, n: S.fighters.length }));
    for (const a of [Math.PI / 2, 0, Math.PI / 4]) { await cut(g, [sx, sy - 22], a, 70, 4); await g.frames(8); }
    const after = await P(g, () => ({ bal: S.bal, kills: S.kills, home: S.disarms, n: S.fighters.length }));
    t.eq('three strokes through the lord: the number, kills, sent home and the men unchanged', after, before);
    const lordDrawn = () => g.ev(([sx, sy]) => { // the frame with the lord's paintings against without them, about his seat
      const E = window.__engine, P = E.game.scenes.play, c = document.querySelector('canvas'), x = c.getContext('2d'), v = P.view, d = E.dpr, art = P.geo.art().lord;
      const box = () => { const X = Math.round((v.ox + (sx - 40) * v.s) * d), Y = Math.round((v.oy + (sy - 70) * v.s) * d); return x.getImageData(X, Math.max(0, Y), Math.round(80 * v.s * d), Math.round(200 * v.s * d)).data; };
      P.render(x, E); const A = box(); art.ok = false; P.render(x, E); const B = box(); art.ok = true; P.render(x, E);
      let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 30) n++; return n;
    }, [sx, sy]);
    const fight = await lordDrawn();
    await P(g, () => { S.clock = 0.05; return 1; }); await g.until(() => { const D = window.__engine.game.scenes.play.state.dawn; return D && D.t > 3; }, 400);
    const won = await lordDrawn();
    await night(g, 6); await P(g, () => { S.lives = 1; S.inv = 0; return 1; });
    await P(g, () => { const b = geo.spawn({ kit: 'throw', s: 1, arr: 'stair', j: 0.5 }); b.state = 'adv'; b.x = 600; b.y = b.gy = T.stage.ground; b.touchAt = -9; return 1; });
    await g.until(() => { const D = window.__engine.game.scenes.play.state.dawn; return D && D.t > 3; }, 900);
    const lost = await P(g, () => !!S.dawn && !!S.dawn.lost) && await lordDrawn();
    t.ok('the lord is drawn on his seat in the fight and through a lost night\'s dawn; at a won dawn his seat is empty', fight > 200 && lost > 200 && won === 0, JSON.stringify({ fight, won, lost }));
    t.eq('the lord: no console errors', g.errors(), []);
    await g.close();
  }

  // 8, 9. the levels on night 6 and the seal saved in its place; a BLOOD seal opens the hall's blood telling, a VOID its mercy's; the scroll replays
  {
    const g = await open(t, { raw: SAVE(true, { roadSeen: [2, 3, 4, 5, 6], linesSeen: [1, 2, 3, 4, 5, 6], last: 6 }) }); await night(g, 6);
    t.eq('night 6\'s thresholds', await P(g, () => geo.NIGHTS[5].lv), { fire: [25, 55, 100], void: [25, 55, 90] });
    t.eq('night 6: -24 -25 -55 -100 and 24 25 55 90 give EARTH SWORD BLOOD FIRE and EARTH WIND LIGHT VOID', await P(g, () => [-24, -25, -55, -100, 24, 25, 55, 90].map((b) => geo.levelOf(b, 6))), [0, -1, -2, -3, 0, 1, 2, 3]);
    t.eq('before: the hall\'s memory told plain only', await P(g, () => geo.tells('hall')), ['plain']);
    const seals = [];
    for (const bal of [-55, 90, 55]) {
      await night(g, 6); await P(g, () => { S.bal = arg; S.clock = 0.05; S.story = true; return 1; }, bal);
      await g.until(() => !!window.__engine.game.scenes.play.state.dawn, 120); await g.frames(5);
      seals.push({ bal, seal: await P(g, () => (E.save.get('nights', {})[6] || {}).seals), tells: await P(g, () => geo.story().tells) });
    }
    t.eq('a dawn at -55 saves BLOOD, at +90 VOID, in night 6\'s place for its side (a LIGHT after VOID keeps VOID)', seals.map((s) => s.seal), [{ fire: 'blood' }, { fire: 'blood', void: 'void' }, { fire: 'blood', void: 'void' }]);
    t.eq('the dawn that earns BLOOD says ANOTHER TELLING OPENS for the hall\'s blood telling; VOID for its mercy', seals.slice(0, 2).map((s) => s.tells), [['hall:blood'], ['hall:mercy']]);
    t.eq('the hall\'s memory told three ways, the blood and mercy words on its panel', await P(g, () => [geo.tells('hall'), geo.memCaps('hall', 'plain'), geo.memCaps('hall', 'blood'), geo.memCaps('hall', 'mercy')]),
      [['plain', 'blood', 'mercy'], ['MY LORD GAVE THE ORDER FROM THAT SEAT. I BOWED, AND WENT.'], ['I WON HIS WAR. HE NEVER SAID MY NAME AGAIN.'], ['HE GAVE THE ORDER. I CARRIED IT. THE HAND WAS MINE.']]);
    t.eq('levels and seals: no console errors', g.errors(), []);
    await g.close();
  }
  {
    const g = await open(t, { raw: SAVE(true, { roadSeen: [2, 3, 4, 5, 6], last: 6 }) });
    await g.tap(422, 195); await g.until(() => window.__engine.sceneName === 'journey', 60); await g.frames(30);
    const r = await P(g, () => J.mems().list.find((q) => q.key === 'hall'));
    const rect = await P(g, () => { const k = E.h / 402, M = T.mem, s = T.road.stops[5].at, x = s[0] + M.at[0], y = s[1] + M.at[1]; return [(x - J.off) * k, y * k]; });
    await g.tap(rect[0], rect[1]); await g.frames(10);
    const p = await P(g, () => { const M = J.mems().play; return M && { key: M.key, L: M.L }; });
    t.ok('THE HALL is kept at the sixth stop, earned; a tap on its scroll replays the hall\'s painting', r.got && r.stop === 5 && p && p.key === 'hall' && p.L[0] === 'past-hall', JSON.stringify({ r, p, rect }));
    await g.close();
  }

  // 10. rims: a man before each stair, before the edge posts and high on a rope before the gallery is rimmed (pale pixels about him); in the
  // open middle, against the moon and the far roofs, he is not
  for (const [w, h] of SIZES) {
    const g = await open(t, { w, h }); await night(g, 6);
    const r = {};
    for (const [k, x, y, way] of [['stairL', 150, 0, 'L'], ['stairR', 724, 0, 'R'], ['post', 838, 326, 'R'], ['rope', 330, 250, 'rope'], ['middle', 520, 326, 'R']]) {
      const id = await one(g, way === 'rope' ? 'slash' : 'armor', way === 'rope' ? 'L' : way);
      await P(g, () => { const e = S.fighters[0], [x, y, way] = arg, Pp = T.place.palace; T.palace.run = 0; T.palace.rope.v = 0; e.x = x;
        if (way === 'rope') { e.state = 'rope'; e.stair = 0; e.rope = { x }; e.y = y; } else if (y) { e.state = 'adv'; e.stair = 0; e.y = e.gy = y; e.speed = 0; e.gt = 99; } else { const st = Pp.stairs[way === 'L' ? 0 : 1]; e.y = st[1] + (st[3] - st[1]) * (x - st[0]) / (st[2] - st[0]); }
        return 1; }, [x, y, way]);
      await g.frames(1);
      r[k] = { zone: await P(g, () => +geo.place().zoneOf(S.fighters[0]).toFixed(2)), ...(await inkOf(g, id)) };
      await P(g, () => { T.palace.run = 120; T.palace.rope.v = 170; return 1; });
    }
    t.ok(`${w}x${h}: rimmed on each stair, before the edge post and on a rope before the gallery; unrimmed in the middle`,
      ['stairL', 'stairR', 'post', 'rope'].every((k) => r[k].zone === 1 && r[k].pale > 40) && r.middle.zone === 0, JSON.stringify(r));
    await g.close();
  }

  // 11. nights 1 to 5, each from a fresh page, played by the same strokes, end as pinned (v0.37's own numbers)
  {
    const got = {};
    for (const n of [1, 2, 3, 4, 5]) { const g = await open(t, { raw: SAVE(true) }); got[n] = await botNight(g, n); await g.close(); }
    t.eq('nights 1 to 5, each from a fresh page, played by the same strokes end with the pinned number, kills, sent home and hearts (v0.37 moved 3, 4 and 5 from ronin-v62 on purpose)', got, NIGHTS);
  }
}
