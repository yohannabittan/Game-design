// v0.42 (prd-v0.42 acceptance 1 to 11): night 7, the theatre, shadows first. The seventh stop on the road (open after a seal on night 5, a
// small unlit moon without one, in the release channel), on a save made by ronin-v69 itself, which keeps every seal, memory and sword it had;
// the first arrival's painting, A MEMORY RETURNS, the night's line; the stage at three sizes and the rooftop when its paintings are blocked;
// the whole seeded night untouched: every man first a shadow on the screen he then steps out of, for at least its lead, nobody any other way,
// nobody out inside his own reach, the hand-written opening; a man untouchable while a screen's edge is across him and touchable from then; the
// one open rule both ways (theatre.cut 0: the paper only; 1: a sharp shadow is cut down, a kill only), at three sizes, and the TUNE panel's
// switch; a shadow only on its paper, never rimmed, never black; the powers; the dawn. Set up directly (and said here): saves, the channel, the
// night picked, the waves off where one man is put on a screen, his invulnerability where a night must run untouched, the clock run down for a
// dawn, the night's number or a button's filling set for a power, the switch theatre.cut. Every cut is a real stroke through the input path;
// every tap a real tap.
import { cut, tapShu } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, J = E.game.scenes.journey, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const SIZES = [[874, 402], [844, 390], [667, 375]];
// a save as ronin-v69 stores it, made by running that build (nights 5 and 6 won in it, so their seals, bests, marks and `last` are its own writing)
const V69 = { lessonDone: true, dawnSeen: true, last: 6, roadSeen: [2, 3, 4, 5, 6], linesSeen: [1, 2, 3, 4, 5, 6], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: false, impact: true, bestBT: 4, wear: { sword: 'e5' },
  duels: { 4: { spared: true, tries: 3, best: 41.2 } }, duelSeen: ['parry', 'white', 'plate', 'body', 'tap', 'guard'],
  nights: { 1: { best: 1210, seals: { void: 'light', earth: 'earth' }, marks: { untouched: true } }, 2: { best: 2300, seals: { fire: 'blood' } }, 3: { best: 800, seals: { earth: 'earth', void: 'wind' } }, 4: { best: 4100, seals: { fire: 'fire', void: 'void' } },
    5: { best: 3885, seals: { fire: 'sword' }, marks: { untouched: true } }, 6: { best: 4662, seals: { void: 'light' }, marks: { untouched: true } } }, __opens: 1 };
const RAW = (n5) => { const d = JSON.parse(JSON.stringify(V69)); if (!n5) { delete d.nights[5]; delete d.nights[6]; d.last = 4; d.roadSeen = [2, 3, 4]; d.linesSeen = [1, 2, 3, 4]; } return { __v: 13, data: d }; };
const PLAIN = { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5, 6, 7], crestSeen: true, dawn4Seen: true, roadSeen: [2, 3, 4, 5, 6, 7] };
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
const scene = (g) => g.ev(() => window.__engine.sceneName);
async function open(t, { w = 844, h = 390, raw, save = PLAIN, block = null } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw, save: raw ? undefined : save });
  if (block) { await g.page.route(block, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  await ready(g); return g;
}
async function night(g, waves = false, cutOn = null) {
  await g.ev(([waves, cutOn]) => { const E = window.__engine, P = E.game.scenes.play; if (cutOn != null) E.game.TUNING.theatre.cut = cutOn; P.geo.pickNight(7); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } S.inv = 1e9; }, [waves, cutOn]);
  await g.frames(2);
}
// a real stroke from stage point a to b over n frames; hold: the finger left down that many frames more
async function line(g, a, b, n = 4, hold = 0) {
  const [A, B] = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, [a, b]);
  await g.down(A.x, A.y, 7); for (let k = 1; k <= n; k++) { await g.frames(1); await g.move(A.x + (B.x - A.x) * k / n, A.y + (B.y - A.y) * k / n, 7); } await g.frames(1 + hold); await g.up(B.x, B.y, 7); await g.frames(1);
}
const shade = (g, kit, s, door) => P(g, () => geo.spawn({ kit: arg[0], s: arg[1], door: arg[2], seed: 5 }).id, [kit, s, door]);
const th = (g) => P(g, () => geo.theatre());
const tally = (g) => P(g, () => ({ kills: S.kills, home: S.disarms, bal: S.bal, slits: geo.theatre().slits.length, blots: geo.theatre().blots.length, shades: geo.theatre().shades.length, men: geo.theatre().men.filter((m) => !m.dead).map((m) => m.state), calls: geo.calls().map((c) => c.kind) }));
const until = (g, fn, max = 400) => g.until(`() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo; return (${fn})(); }`, max);
// what one thing adds to the picture: the frame drawn with and without it (hide, show: run in the page). The changed pixels: how many, how many
// outside the boxes (stage units [left, top, right, foot]) and the spans of x given, how many made paler, the darkest of those that were paper
const added = (g, hide, show, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, arg = ${JSON.stringify(arg)};
  const c = document.querySelector('canvas'), x = c.getContext('2d'), W = c.width, H = c.height, k = W / E.w;
  P.render(x, E); const A = x.getImageData(0, 0, W, H).data; const kept = (${hide})(); P.render(x, E); const B = x.getImageData(0, 0, W, H).data; (${show})(kept); P.render(x, E);
  const L = (D, i) => 0.3 * D[i] + 0.59 * D[i + 1] + 0.11 * D[i + 2], box = arg.boxes.map((b) => { const p = geo.toScreen(b[0], b[1]), q = geo.toScreen(b[2], b[3]); return [p.x * k - 1.5, p.y * k - 1.5, q.x * k + 1.5, q.y * k + 1.5]; }), span = arg.spans.map((s) => [geo.toScreen(s[0], 0).x * k - 1.5, geo.toScreen(s[1], 0).x * k + 1.5]);
  let n = 0, out = 0, paler = 0, dark = 255;
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const i = (yy * W + xx) * 4, a = L(A, i), b = L(B, i); if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) <= 24) continue; n++;
    if (!box.some((r) => xx >= r[0] && xx <= r[2] && yy >= r[1] && yy <= r[3]) && !span.some((r) => xx >= r[0] && xx <= r[1])) out++;
    if (a > b + 12) paler++; if (b > 150 && a < dark) dark = a; }
  return { n, out, paler, dark: Math.round(dark) };
})()`);

export default async function (t) {
  // 1, 10. the road on ronin-v69's own save: the seventh stop open after a seal on night 5, with 座 and THEATRE; without one a small unlit moon a
  // tap leaves alone; nights 1 to 6, their seals, bests, marks, memories, his sword and his duel as they were; his walk there from the palace,
  // the painting and its line, A MEMORY RETURNS, the night and its line, once; the title's count one more
  {
    const res = {};
    for (const n5 of [true, false]) {
      const g = await open(t, { raw: RAW(n5) }); await g.ev(() => { window.__engine.channel = 'release'; });
      const r = { title: await g.ev(() => { const m = window.__engine.game.scenes.menu; return { shown: m.shown, scrolls: m.scrolls }; }) };
      await g.tap(422, 195); await g.until(() => window.__engine.sceneName === 'journey', 60); await g.frames(20);
      r.open = await P(g, () => [1, 2, 3, 4, 5, 6, 7].map((id) => geo.nightOpen(id)));
      r.stops = await P(g, () => [T.road.stops.length, T.road.stops[5].at, T.road.stops[6].at, T.road.stops[6].past, geo.NIGHTS.length, geo.NIGHTS[6].id, geo.NIGHTS[6].ch, geo.NIGHTS[6].word, geo.NIGHTS[5].id]);
      r.kept = await P(g, () => ({ nights: [1, 2, 3, 4, 5, 6].map((id) => geo.nightSave(id)), sword: E.game.scenes.smith.geo.worn(), duel: E.save.get('duels'), lessons: E.save.get('duelSeen'), mems: J.mems().list.map((m) => [m.key, m.stop, m.got]), bt: E.save.get('bestBT'), v: E.game.saveVersion }));
      const lum = ([x, y]) => g.ev(([x, y]) => { const c = document.querySelector('canvas'), q = c.getContext('2d').getImageData(Math.round(x) - 30, Math.round(y) - 30, 60, 60).data; let n = 0; for (let i = 0; i < q.length; i += 4) if (0.3 * q[i] + 0.59 * q[i + 1] + 0.11 * q[i + 2] > 190) n++; return n; }, [x, y]);
      await P(g, () => { J.off = J.road().max; return 1; }); await g.frames(2); // the road's right end: the theatre and the palace
      const at = await P(g, () => { const k = E.h / 402; return [(1380 - J.off) * k, (218 - 98) * k]; });
      r.moon = await lum(at);
      await g.tap(at[0], at[1]); await g.frames(3);
      r.after = { scene: await scene(g), walk: await P(g, () => { const w = J.road().walk; return w && { to: w.to, past: w.past }; }) };
      if (n5) {
        const xs = [];
        for (let k = 0; k < 400 && (await P(g, () => !!J.road().walk)); k++) { const a = await P(g, () => J.road().walk && J.road().walk.at); if (a) xs.push(Math.round(a.x)); await g.frames(5); } // he walks the road back from the palace
        r.walk = { from: xs[0], to: xs[xs.length - 1], back: xs.every((x, i) => !i || x <= xs[i - 1]) };
        r.show = await P(g, () => J.road().show && J.road().show.i);
        await g.tap(at[0], at[1]); await g.frames(2);
        r.note = await P(g, () => J.note && { key: J.note.m.key, i: J.note.i });
        for (let k = 0; k < 6 && (await scene(g)) === 'journey'; k++) { await g.tap(at[0], at[1]); await g.frames(3); }
        r.play = await P(g, () => E.sceneName === 'play' && { id: S.night.id, story: geo.story().line && geo.story().line.str, on: geo.theatre().on, rx: geo.gate().rx });
        r.seen = await P(g, () => ({ road: E.save.get('roadSeen'), lines: E.save.get('linesSeen'), got: J.mems().list.find((m) => m.key === 'theatre').got }));
        await P(g, () => { E.setScene('journey'); return 1; }); await g.frames(10); await P(g, () => { geo.pickNight(7); E.setScene('play', { story: true }); return 1; }); await g.frames(2);
        r.again = await P(g, () => !!geo.story().line);
        await P(g, () => { E.setScene('menu'); return 1; }); await g.frames(10);
        r.title2 = await g.ev(() => window.__engine.game.scenes.menu.shown);
      }
      res[n5 ? 'seal' : 'none'] = r;
      t.eq(`night 5 ${n5 ? 'sealed' : 'unsealed'}: no console errors`, g.errors(), []);
      await g.close();
    }
    const S = res.seal, N = res.none;
    t.eq('the road: seven stops, the sixth still the palace (night 6), the seventh the theatre at the city\'s heart (1380, 218) with its painting and line; night 7 is 座 THEATRE', S.stops, [7, [1688, 184], [1380, 218], ['past-theatre', 'THAT NIGHT NO ONE TURNED TO LOOK AT ME.'], 7, 7, '座', 'theatre', 6]);
    t.eq('release, a seal on night 5: nights 1 to 7 open (the palace and the theatre both)', S.open, [true, true, true, true, true, true, true]);
    t.eq('release, no seal on night 5: nights 1 to 5 open, the palace and the theatre shut', N.open, [true, true, true, true, true, false, false]);
    t.ok('the seventh stop open shows its lit moon (pale pixels about its moon), shut a small unlit one', S.moon > 600 && N.moon < 60, JSON.stringify([S.moon, N.moon]));
    t.ok('shut: a tap on it does nothing (still the road, no walk)', N.after.scene === 'journey' && N.after.walk === null, JSON.stringify(N.after));
    t.eq('the ronin-v69 save keeps every night\'s best, seals and marks (nights 1 to 6), the v0.44 migration adding the empty answers, v0.45\'s the readings (save version 15)', [S.kept.nights, S.kept.v], [[1, 2, 3, 4, 5, 6].map((id) => V69.nights[id]), 15]);
    t.eq('and his sword, his duel, its lessons and his best bullet time', [S.kept.sword, S.kept.duel, S.kept.lessons, S.kept.bt], ['e5', V69.duels, V69.duelSeen, 4]);
    t.eq('and its memories, each at its stop, earned as before (v0.45: but the crest and his students; the student spared before holds his confession); the theatre\'s and the three endings not yet', S.kept.mems, [['twenty', 0, true], ['forest', 1, true], ['pass', 2, true], ['down', 3, true], ['student', 3, true], ['gate', 4, true], ['hall', 5, true], ['theatre', 6, false], ['brush', 5, false], ['mirror', 5, false], ['question', 5, false]]);
    t.eq('the title: seven scrolls, nights 1 to 6 dressed as their deepest seals, the theatre\'s blank; its count 7 (of 11)', S.title, { shown: 7, scrolls: ['light', 'blood', 'wind', 'void', 'sword', 'light', null] });
    t.eq('open: a tap walks him to the seventh stop, its painting the theatre\'s', S.after.walk, { to: 6, past: 'past-theatre' });
    t.ok('he walks the road back from the palace (1688) to the city\'s heart (1380), never forward', S.walk.from > 1600 && S.walk.to < 1400 && S.walk.back, JSON.stringify(S.walk));
    t.eq('on arrival the painting of the theatre shows; then A MEMORY RETURNS: the theatre\'s', [S.show, S.note], [6, { key: 'theatre', i: 6 }]);
    t.eq('then the night: night 7, its line, on the stage, he at the middle', S.play, { id: 7, story: 'THE STAGE IS EMPTY. THE PLAY GOES ON.', on: true, rx: 437 });
    t.eq('saved: the theatre\'s painting seen (7), its line seen, THE THEATRE earned', [S.seen.road, S.seen.lines, S.seen.got], [[2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6, 7], true]);
    t.eq('the night\'s line shows once; the title then counts eight (v0.45)', [S.again, S.title2], [false, 8]);
  }
  // 10. the memory's three tellings: plain always, blood with BLOOD or FIRE on night 7, mercy with LIGHT or VOID on it
  {
    const g = await open(t, { save: { ...PLAIN, nights: { 7: { best: 5, seals: { fire: 'blood', void: 'light' } } } } });
    const a = await P(g, () => geo.tells('theatre'));
    await P(g, () => { E.save.set('nights', { 7: { best: 5, seals: { fire: 'sword', void: 'wind' } } }); return 1; });
    t.eq('THE THEATRE: plain, blood and mercy with BLOOD and LIGHT held on night 7; plain alone with SWORD and WIND', [a, await P(g, () => geo.tells('theatre'))], [['plain', 'blood', 'mercy'], ['plain']]);
    await g.close();
  }

  // 2. the stage at three sizes; the paintings blocked (the layers, or the screen alone): the rooftop, men come as on night 4, and it runs to a won dawn
  for (const [w, h] of SIZES) {
    const g = await open(t, { w, h }); await night(g);
    t.eq(`${w}x${h}: night 7 on the theatre's stage, six doorways, he at x 437`, await P(g, () => [geo.theatre().on, geo.place().on, geo.theatre().doors.length, geo.gate().rx]), [true, 'theatre', 6, 437]);
    await g.close();
  }
  for (const block of ['**/assets/theatre-{back,mid,ground}.webp', '**/assets/theatre-screen.webp']) {
    const g = await open(t, { block }); await night(g, true);
    await P(g, () => { S.clock = 10; return 1; });
    await g.until(() => window.__engine.game.scenes.play.state.clock <= 0, 900);
    const r = await P(g, () => ({ on: geo.place().on, th: geo.theatre().on, n: S.fighters.filter((e) => !e.dead && !e.gone).length, shades: geo.theatre().shades.length, door: S.fighters.filter((e) => e.state === 'door').length }));
    const end = await (async () => { for (let k = 0; k < 400 && !(await P(g, () => !!S.dawn)); k++) { const p = await P(g, () => { const e = S.fighters.find((f) => !f.dead && !f.disarmed && !f.gone && !f.left && !geo.hid(f) && geo.inView(f)); if (!e) return null; const b = geo.bodySeg(e); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }); if (p) await cut(g, p, Math.PI / 2, 110, 4); await g.frames(p ? 6 : 20); } return P(g, () => ({ dawn: !!S.dawn, won: S.dawn && !S.dawn.fall })); })();
    t.ok(`${block.includes('screen') ? 'the screen' : 'the layers'} blocked: night 7 is the rooftop, men came with no shadows, and it runs to a won dawn`, r.on === null && r.th === false && r.n > 0 && r.shades === 0 && r.door === 0 && end.dawn && end.won, JSON.stringify({ r, end }));
    t.eq('blocked: no console errors but the refused images', g.errors().filter((e) => !/theatre-|Failed to load/.test(e)), []);
    await g.close();
  }
  { // on the stage itself: a short night cut down as they step out runs to a won dawn
    const g = await open(t); await night(g, true); await P(g, () => { S.clock = 9; return 1; });
    const end = await (async () => { for (let k = 0; k < 500 && !(await P(g, () => !!S.dawn)); k++) { const p = await P(g, () => { const e = S.fighters.find((f) => !f.dead && !f.disarmed && !f.gone && !f.left && !geo.hid(f) && geo.inView(f)); if (!e) return null; const b = geo.bodySeg(e); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }); if (p) await cut(g, p, Math.PI / 2, 110, 4); await g.frames(p ? 6 : 20); } return P(g, () => ({ dawn: !!S.dawn, won: S.dawn && !S.dawn.fall, kills: S.kills, seal: geo.nightSave(7).seals })); })();
    t.ok('on the stage: a short night, each man cut down as he steps out, runs to a won dawn and night 7 holds its seal', end.dawn && end.won && end.kills > 0 && Object.keys(end.seal).length === 1, JSON.stringify(end));
    await g.close();
  }

  // 3, 4, 5, 8. the whole seeded night, nobody touched, hearts kept: every frame, each shadow and each man
  {
    const g = await open(t, { w: 874, h: 402 }); await night(g, true);
    await P(g, () => { window.__rec = { sh: {}, men: {}, states: {}, wholeHid: 0, otherHid: 0, hidOut: 0, most: 0 }; return 1; });
    await g.until(() => {
      const P = window.__engine.game.scenes.play, S = P.state, q = P.geo.theatre(), R = window.__rec;
      for (const s of q.shades) { const o = R.sh[s.id] = R.sh[s.id] || { kit: s.kit, s: s.s, di: s.di, x: s.x, t0: S.now, a0: s.a, q0: s.q }; o.t1 = S.now; o.a1 = s.a; o.q1 = s.q; }
      R.most = Math.max(R.most, q.shades.length);
      for (const m of q.men) {
        const o = R.men[m.id] = R.men[m.id] || { kit: m.kit, s: m.s, di: m.di, st: m.state, t: S.now, x: m.x, was: !!R.sh[m.id] };
        R.states[m.state] = 1;
        if (m.hid && m.state === 'door' && m.whole) R.wholeHid++;
        if (m.hid && m.state === 'door' && m.box && m.show) { const D = q.doors[m.di]; if (m.show.some(([a, b]) => Math.max(a, m.box[0]) < Math.min(b, D[0], m.box[1]) || Math.max(a, D[2], m.box[0]) < Math.min(b, m.box[1]))) R.hidOut++; }
        if (m.hid && m.state !== 'door') R.otherHid++;
        if (!m.hid && o.out == null) { o.out = S.now; o.xo = m.x; o.range = m.range; }
      }
      return S.clock <= 0;
    }, 4200);
    const r = await P(g, () => ({ rec: window.__rec, lives: S.lives, lead: T.theatre.lead, slide: T.theatre.slide, step: T.theatre.step, doors: geo.theatre().doors,
      waves: S.waves.slice(0, 8).map((w) => w.items.map((i) => [i.kit, i.s, i.door, i.d])),
      late: S.waves.slice(8, 30).map((w) => ({ sides: new Set(w.items.map((i) => i.s)).size, shared: w.items.length - new Set(w.items.map((i) => i.s * 4 + i.door)).size, n: w.items.length })) }));
    const men = Object.entries(r.rec.men).map(([id, m]) => ({ id: +id, ...m, sh: r.rec.sh[id] })), F = 1 / 60 + 1e-6, mid = r.doors.map((d) => (d[0] + d[2]) / 2);
    t.ok(`the whole night: ${men.length} men, hearts kept`, men.length >= 40 && r.lives === 3, JSON.stringify({ n: men.length, lives: r.lives }));
    t.ok('every man was first a shadow on a screen, for at least theatre.lead, and is then in that screen\'s doorway, on that side (wrong 0)', men.every((m) => m.was && m.sh && m.st === 'door' && m.sh.t1 - m.sh.t0 + F >= r.lead - F && m.sh.s === m.s && m.sh.di === m.di && Math.abs(m.sh.x - mid[m.di]) < 0.01 && (m.s < 0 ? m.di < 3 : m.di > 2)), JSON.stringify(men.filter((m) => !(m.was && m.st === 'door' && m.sh.t1 - m.sh.t0 + F >= r.lead - F)).slice(0, 3)));
    t.ok('nobody arrives any other way: no man walking in from an edge, climbing, on a higher roof, leaping or on a rope', !Object.keys(r.rec.states).some((s) => ['climb', 'walkh', 'run', 'cr', 'leap', 'rope'].includes(s)) && men.every((m) => m.x > 60 && m.x < 814), JSON.stringify(Object.keys(r.rec.states)));
    t.ok('a shadow comes up from a third of its strength at 1.3 times his size to 0.8 at his size', men.every((m) => m.sh.q0 > 1.25 && m.sh.a0 < 0.3 && Math.abs(m.sh.q1 - 1) < 1e-6 && Math.abs(m.sh.a1 - 0.8) < 1e-6), JSON.stringify(men.slice(0, 2).map((m) => m.sh)));
    const outs = men.filter((m) => m.out != null);
    t.ok(`no man steps out inside his own reach of the ronin (${outs.length} stepped out)`, outs.length >= 40 && outs.every((m) => Math.abs(m.xo - 437) > m.range), JSON.stringify(outs.filter((m) => Math.abs(m.xo - 437) <= m.range).slice(0, 3)));
    const far = (m) => m.di === 0 || m.di === 5, midd = (m) => m.di === 1 || m.di === 4;
    t.ok('the halberdier and the thrower only from the far screens; the armoured man and the heavy from the middle; swordsmen and the brute from the near or middle', men.every((m) => (m.kit === 'spear' || m.kit === 'throw' ? far(m) : m.kit === 'armor' || m.kit === 'heavy' ? midd(m) : !far(m))) && ['spear', 'throw', 'armor', 'heavy', 'slash', 'brute'].every((k) => men.some((m) => m.kit === k)), JSON.stringify(men.filter((m) => (m.kit === 'spear' || m.kit === 'throw') && !far(m)).slice(0, 3)));
    t.ok('from his shadow\'s end he is a man within the slide and the step (and a frame each)', outs.every((m) => m.out - m.t <= r.slide + r.step + 3 * F), JSON.stringify(outs.map((m) => +(m.out - m.t).toFixed(3)).sort().slice(-3)));
    t.eq('in every frame a man cannot be struck he is in his doorway with an edge still across him (untouchable and whole: 0 frames; untouchable elsewhere: 0)', [r.rec.wholeHid, r.rec.otherHid], [0, 0]);
    t.eq('in no frame of the whole night is any of a man drawn past his doorway\'s jambs while he cannot be struck (his painting outside the opening, untouchable: 0 frames)', r.rec.hidOut, 0);
    t.eq('the first eight waves are the hand-written ones: kind, side, screen (0 nearest him), seconds', r.waves, [
      [['slash', -1, 0, 0]], [['slash', -1, 0, 0], ['slash', 1, 0, 0.5]], [['spear', 1, 2, 0]], [['throw', -1, 2, 0], ['slash', 1, 0, 0.6]], [['armor', -1, 1, 0]],
      [['brute', 1, 0, 0], ['slash', 1, 0, 0.9]], [['heavy', 1, 1, 0], ['throw', -1, 2, 0.5]], [['spear', -1, 2, 0], ['armor', 1, 1, 0.5], ['slash', -1, 0, 1]]]);
    t.ok('from the ninth wave some waves come from both wings and some put two men on one screen; five men a wave, six from the tenth', r.late.some((w) => w.sides === 2) && r.late.some((w) => w.sides === 1) && r.late.some((w) => w.shared > 0) && r.late[0].n === 5 && r.late[1].n === 5 && r.late[2].n === 6, JSON.stringify(r.late.slice(0, 6)));
    t.ok(`two shadows were on the paper at once (the most: ${r.rec.most})`, r.rec.most >= 2, '');
    t.eq('the whole night: no console errors', g.errors(), []);
    await g.close();
  }

  // 5, 6, 7. one shadow at a time, at three sizes: the paper, the doorway, the man; theatre.cut 0, then 1
  for (const [w, h] of SIZES) {
    const g = await open(t, { w, h }), tag = `${w}x${h}`;
    // theatre.cut 0: a stroke on a shadow not yet sharp, and on a sharp one: a slash in the paper each, and nothing else
    await night(g, false, 0);
    let id = await shade(g, 'slash', -1, 0);
    await until(g, () => geo.theatre().shades[0].st >= 0.25);
    const d0 = await P(g, () => geo.theatre().doors[2]), X = (d0[0] + d0[2]) / 2;
    // 7. the shadow alone, part way and sharp: only on its wing's paper, nothing made paler, the paper under it never black
    const paper = await P(g, () => geo.theatre().paper.slice(0, 3));
    const hideSh = `() => { const k = S.th.shades; S.th.shades = []; return k; }`, showSh = `(k) => { S.th.shades = k; }`;
    const soft = await added(g, hideSh, showSh, { boxes: paper, spans: [] });
    await line(g, [X - 26, 200], [X + 24, 252]);
    const a = await tally(g);
    await until(g, () => geo.theatre().shades[0].ripe);
    const sharp = await added(g, hideSh, showSh, { boxes: paper, spans: [] });
    await line(g, [X - 24, 262], [X + 26, 214]);
    const b = await tally(g);
    t.ok(`${tag}, cut 0: a stroke on a shadow not yet sharp, then one on it sharp: a slash in the paper each, nobody fallen, nobody sent home, the number unmoved, no call-out, the shadow still there`, a.slits === 1 && b.slits === 2 && b.kills === 0 && b.home === 0 && b.bal === 0 && b.blots === 0 && b.calls.length === 0 && b.shades === 1, JSON.stringify([a, b]));
    t.ok(`${tag}: a shadow, part way and sharp, is drawn only on its wing's paper (outside 0), makes nothing paler (no rim) and leaves the paper under it short of black`, soft.n > 200 && sharp.n > 200 && soft.out === 0 && sharp.out === 0 && soft.paler === 0 && sharp.paler === 0 && sharp.dark >= 30 && soft.dark > sharp.dark, JSON.stringify({ soft, sharp }));
    // 5. in his doorway: what is drawn of him lies in what the doorway shows, or is his shadow on the paper; a stroke through what shows of him does nothing; once whole, it cuts him
    await until(g, () => geo.theatre().men.some((m) => m.state === 'door' && geo.theatre().open[m.di] > 0.6));
    const dm = await P(g, () => { const q = geo.theatre(), m = q.men.find((e) => e.state === 'door'); return { x: m.x, show: m.show, hid: m.hid, whole: m.whole, paper: q.paper.slice(0, 3) }; });
    const inDoor = await added(g, `() => { const k = S.fighters; S.fighters = []; return k; }`, `(k) => { S.fighters = k; }`, { boxes: dm.paper, spans: dm.show });
    await line(g, [dm.x + 2, 190], [dm.x + 6, 300], 3);
    const c = await tally(g), cm = await P(g, () => geo.theatre().men.map((m) => [m.state, m.hid, m.dead]));
    t.ok(`${tag}, cut 0: in his doorway, the screen sliding, he cannot be struck, and all that is drawn of him is in what the doorway shows or on the paper (outside 0); a stroke down through him there does nothing`, dm.hid && dm.whole === false && inDoor.n > 100 && inDoor.out === 0 && c.kills === 0 && c.home === 0 && cm.length === 1 && !cm[0][2], JSON.stringify({ dm, inDoor, c, cm }));
    await until(g, () => geo.theatre().men.some((m) => m.state === 'adv' && !m.hid));
    const om = await P(g, () => { const m = geo.theatre().men[0], e = S.fighters[0], b = geo.bodySeg(e); return { x: m.x, state: m.state, box: m.box, door: geo.theatre().doors[m.di], p: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] }; });
    await cut(g, [om.p[0] - 8, om.p[1]], Math.PI / 2, 110, 4); await g.frames(3);
    const d = await tally(g);
    t.ok(`${tag}, cut 0: he steps out where he stood (his doorway's middle) and fights, a man walking in; a stroke through him then cuts him down`, om.state === 'adv' && Math.abs(om.x - (om.door[0] + om.door[2]) / 2) < 4 && d.kills === 1 && d.calls.length === 1, JSON.stringify({ om, d }));
    // 1(a). from the first frame any of him is drawn past his doorway's jambs, in front of the wall, he can be struck: a real stroke through him there fells him, cut 0 and 1
    for (const cutOn of [0, 1]) {
      await night(g, false, cutOn); await shade(g, 'slash', -1, 0);
      await until(g, () => geo.theatre().men.some((m) => m.state === 'door' && !m.hid));
      const sm = await P(g, () => { const m = geo.theatre().men[0], e = S.fighters[0], b = geo.bodySeg(e), D = geo.theatre().doors[m.di]; return { st: m.state, hid: m.hid, over: m.show.some(([a, z]) => a < D[0] - 0.5 || z > D[2] + 0.5), p: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] }; });
      await cut(g, [sm.p[0] - 8, sm.p[1]], Math.PI / 2, 110, 4); await g.frames(3);
      const q = await tally(g);
      t.ok(`${tag}, cut ${cutOn}: in the first frames of his step, drawn past his doorway's jambs, he can be struck: a stroke through him fells him (one kill, nobody sent home)`, sm.st === 'door' && !sm.hid && sm.over && q.kills === 1 && q.home === 0, JSON.stringify({ sm, q }));
    }
    // theatre.cut 1
    await night(g, false, 1);
    id = await shade(g, 'slash', -1, 0);
    await until(g, () => geo.theatre().shades[0].st >= 0.25);
    await line(g, [X - 26, 200], [X + 24, 252]);
    const e = await tally(g);
    await until(g, () => geo.theatre().shades[0].ripe);
    await line(g, [X - 24, 262], [X + 26, 214], 4, 20); // the finger left down after it
    const f = await tally(g); await g.frames(120); const f2 = await tally(g);
    t.ok(`${tag}, cut 1: a stroke on a shadow not yet sharp only cuts paper; across it sharp (the finger left down) it fells the man behind: counted fallen once, the number -1, CUT, blood on the paper; nobody sent home; no man steps out`, e.slits === 1 && e.kills === 0 && e.shades === 1 && f.kills === 1 && f.bal === -1 && f.home === 0 && f.blots === 1 && f.calls.join() === 'cut' && f.shades === 0 && f2.kills === 1 && f2.men.length === 0 && f2.shades === 0, JSON.stringify([e, f, f2]));
    // a stroke at the fist of a sharp shadow (where a stroke would send a man home): a kill or nothing, never sent home; and a man in his doorway is cut down there too
    await night(g, false, 1);
    id = await shade(g, 'slash', 1, 0);
    await until(g, () => geo.theatre().shades[0].ripe);
    const fist = await P(g, () => { const b = S.th.shades[0], k = { ...b, state: 'adv', pose: 'walk' }; const h = geo.fWeapon(k, 'walk'); return h ? h.g : [b.x - 24, 230]; });
    await line(g, [fist[0] - 3, fist[1] - 16], [fist[0] + 3, fist[1] + 16], 3);
    const h1 = await tally(g); await g.frames(100); const h2 = await tally(g);
    t.ok(`${tag}, cut 1: a short stroke on a sharp shadow's sword fist sends nobody home: he falls (a kill) or the paper alone is cut`, h1.home === 0 && h2.home === 0 && !h2.men.includes('reel') && !h2.men.includes('flee') && h1.kills + h1.shades === 1, JSON.stringify([h1, h2]));
    await night(g, false, 1);
    id = await shade(g, 'brute', -1, 1);
    await until(g, () => geo.theatre().men.some((m) => m.state === 'door' && geo.theatre().open[m.di] > 0.5));
    const bx = await P(g, () => geo.theatre().men[0].x);
    await line(g, [bx - 20, 215], [bx + 20, 255], 3);
    const j = await tally(g);
    t.ok(`${tag}, cut 1: a stroke across a man in his doorway fells him there (a kill, nobody sent home)`, j.kills === 1 && j.home === 0 && j.bal === -1 && j.men.length === 0, JSON.stringify(j));
    t.eq(`${tag}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 6. the TUNE panel's switch: SHADOWS CAN BE CUT, first in the list; dragged to its left end it is 0 and saved with the panel's others; a page opened with that save has it 0
  {
    const g = await open(t, { w: 874, h: 402 });
    const row = await g.ev(() => { const E = window.__engine; E.setScene('tune'); const r = E.scene.layout()[0]; return { key: r.e.key, label: r.e.label, min: r.e.min, max: r.e.max, step: r.e.step, def: E.game.TUNING.theatre.cut, x0: r.track.x, x1: r.track.x + r.track.w, y: r.track.y + 12, n: E.scene.layout().length, bottom: Math.max(...E.scene.layout().map((q) => q.track.y + 24)) }; });
    await g.frames(2);
    await g.down(row.x1 - 4, row.y, 7); await g.frames(1); await g.move(row.x0 + 2, row.y, 7); await g.frames(1); await g.up(row.x0 + 2, row.y, 7); await g.frames(2);
    const off = await g.ev(() => ({ cut: window.__engine.game.TUNING.theatre.cut, saved: window.__engine.save.get('__tune', {}) }));
    await g.down(row.x0 + 2, row.y, 7); await g.frames(1); await g.move(row.x1 - 4, row.y, 7); await g.frames(1); await g.up(row.x1 - 4, row.y, 7); await g.frames(2);
    const on = await g.ev(() => ({ cut: window.__engine.game.TUNING.theatre.cut, saved: window.__engine.save.get('__tune', {}) }));
    t.eq('the TUNE panel\'s first row is the switch theatre.cut, 0 or 1, off (0) as shipped; every row\'s track is on an 874 x 402 screen', [row.key, row.min, row.max, row.step, row.def, /SHADOWS CAN BE CUT/.test(row.label), row.bottom <= 402], ['theatre.cut', 0, 1, 1, 0, true, true]);
    t.eq('dragged left it is 0 and saved; dragged right 1 and saved', [off, on], [{ cut: 0, saved: { 'theatre.cut': 0 } }, { cut: 1, saved: { 'theatre.cut': 1 } }]);
    await g.close();
    const g2 = await open(t, { save: { ...PLAIN, __tune: { 'theatre.cut': 0 } } });
    t.eq('a page opened with the switch saved off has theatre.cut 0', await g2.ev(() => window.__engine.game.TUNING.theatre.cut), 0);
    await g2.close();
  }

  // 9. the powers on this night, as on night 6: a shadow is not among the men in bullet time or stasis; corrosion strips an armoured man as he steps out; the eaten heart; the levels night 6's
  {
    const g = await open(t, { w: 874, h: 402 }); await night(g);
    const put = (kit, dx) => P(g, () => { const b = geo.spawn({ kit: arg[0], s: arg[1] < 0 ? -1 : 1 }); b.x = 437 + arg[1]; b.speed = 0; b.gt = 99; b.touchAt = -9; b.held = true; return b.id; }, [kit, dx]);
    t.eq('night 7\'s levels are night 6\'s', await P(g, () => geo.NIGHTS[6].lv), await P(g, () => geo.NIGHTS[5].lv));
    await put('slash', 150); await shade(g, 'slash', -1, 0); await g.frames(12);
    await P(g, () => { S.focus = 1; return 1; }); await tapShu(g); await g.frames(30);
    const bt = await P(g, () => ({ on: !!S.pk, total: S.pk && S.pk.total, peak: S.fighters.filter((e) => e.peak).length, shades: geo.theatre().shades.length, st: geo.theatre().shades[0] && geo.theatre().shades[0].st }));
    await g.frames(30); const st2 = await P(g, () => geo.theatre().shades[0] && geo.theatre().shades[0].st);
    t.ok('bullet time from the shuriken\'s button: the one man on the stage is in it, the shadow is not (of 1); the shadow comes on at the slowed pace', bt.on && bt.total === 1 && bt.peak === 1 && bt.shades === 1 && st2 - bt.st > 0.05 && st2 - bt.st < 0.2, JSON.stringify({ bt, st2 }));
    await night(g);
    await put('slash', 150); await shade(g, 'slash', -1, 0); await shade(g, 'slash', 1, 1); await g.frames(52);
    await shade(g, 'spear', 1, 2);
    await until(g, () => geo.theatre().men.some((m) => m.state === 'door'));
    await P(g, () => { S.p2.mercy = { f: 1, at: 0 }; S.p2.show = 'mercy'; S.bal = 25; return 1; }); await g.frames(1);
    const r2 = await P(g, () => geo.p2Rect()); await g.tap(r2.x + r2.w / 2, r2.y + r2.h / 2); await g.frames(4);
    const z0 = await P(g, () => ({ stz: S.p2.stz > 0, men: S.p2.n.stzMen, held: S.fighters.filter((e) => e.stz).map((e) => e.state), sh: geo.theatre().shades.map((q) => q.st) }));
    await g.frames(90);
    const z1 = await P(g, () => ({ sh: geo.theatre().shades.length, states: geo.theatre().men.map((m) => m.state), stz: S.p2.stz > 0 }));
    t.ok('stasis from the second button: it stops the one man on the stage (of 1), not the man in his doorway nor the shadow: both come on and step out while it lasts', z0.stz && z0.men === 1 && z0.held.join() === 'adv' && z0.sh.length === 1 && z1.stz && z1.sh === 0 && z1.states.filter((s) => s === 'door').length === 0 && z1.states.length === 4, JSON.stringify({ z0, z1 }));
    await night(g);
    await shade(g, 'armor', -1, 1);
    await until(g, () => geo.theatre().men.some((m) => m.state === 'door'));
    await P(g, () => { S.p2.blood = { f: 1, at: 0 }; S.p2.show = 'blood'; S.bal = -25; return 1; }); await g.frames(1);
    const r3 = await P(g, () => geo.p2Rect()); await g.tap(r3.x + r3.w / 2, r3.y + r3.h / 2); await g.frames(3);
    const c0 = await P(g, () => ({ cor: S.p2.cor > 0, st: S.fighters[0].state, plates: Object.keys(S.fighters[0].pl || {}).length }));
    await until(g, () => geo.theatre().men[0].state === 'adv'); await g.frames(3);
    const c1 = await P(g, () => ({ cor: S.p2.cor > 0, st: S.fighters[0].state, plates: Object.keys(S.fighters[0].pl || {}).length }));
    t.ok('corrosion from the second button with an armoured man in his doorway: his plates are whole there, and run off him as he steps out while it lasts', c0.cor && c0.st === 'door' && c0.plates === 4 && c1.cor && c1.st === 'adv' && c1.plates === 0, JSON.stringify({ c0, c1 }));
    await night(g);
    const m1 = await put('slash', 150); await g.frames(3);
    await P(g, () => { S.lives = 2; S.bal = -54; return 1; });
    const bp = await P(g, () => { const b = geo.bodySeg(S.fighters[0]); return [(b[0] + b[2]) / 2 + 8, (b[1] + b[3]) / 2]; });
    await cut(g, bp, Math.PI / 2, 110, 4); await g.frames(90);
    t.eq('the eaten heart: a cut that reaches BLOOD (55) gives the lost heart back', await P(g, () => [S.kills, S.bal <= -55, S.lives]), [1, true, 3]);
    t.eq('the powers: no console errors', g.errors(), []);
    await g.close();
  }

  // 11. the dawn at three sizes: the screens dark, the place's top piece above it as the view rises, the character brushed
  for (const [w, h] of SIZES) {
    const g = await open(t, { w, h }); await night(g);
    const lum = (box) => g.ev(([b]) => { const E = window.__engine, G = E.game.scenes.play.geo, c = document.querySelector('canvas'), k = c.width / E.w, p = G.toScreen(b[0] + 8, b[1] + 60), q = G.toScreen(b[2] - 8, b[1] + 120), d = c.getContext('2d').getImageData(Math.round(p.x * k), Math.round(p.y * k), Math.max(1, Math.round((q.x - p.x) * k)), Math.max(1, Math.round((q.y - p.y) * k))).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; return Math.round(s / (d.length / 4)); }, [box]);
    const door = await P(g, () => geo.theatre().doors[1]), lit = await lum(door);
    await P(g, () => { S.clock = 0.2; return 1; });
    await g.until(() => !!window.__engine.game.scenes.play.state.dawn, 200); await g.frames(120);
    const dk = await lum(door);
    const top = await g.ev(() => { const E = window.__engine, P = E.game.scenes.play, c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, Math.round(c.height * 0.12)).data; let pale = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150 && d[i + 1] > 120) pale++; return { pale, top: P.geo.art().tops ? P.geo.art().tops.theatre : null, ch: P.state.night.ch, dawn: !!P.state.dawn && !P.state.dawn.lost }; });
    t.ok(`${w}x${h}: at a won dawn the screens are dark (lit ${lit}, then ${dk}), and the roof's rafters (the top piece's pale lines) are in the top of the view as it rises`, lit > 150 && dk < 0.45 * lit && top.dawn && top.pale > 150 && top.ch === '座', JSON.stringify({ lit, dk, top }));
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }
}
