// v0.12 A (prd-v0.12 section 7): night 1 is at his hermitage and fought with the brush. The place on night 1 only, at both phone sizes;
// every arrival winds up as far from him on the right as on the left (v0.12.1: lit by his lamp before the dark), and a kunai cut there sends
// its thrower home, one stroke through kunai and man marks him; the brush's rules (a hand disarms, steel stops, a kunai
// cut from the air parries, a body is MARKED in black, whole, no tick, nothing below 0, no BEHEADED or BUTCHERED, bullet time in ink); he
// kneels at the start and stands before the first man can be reached; a frame's place work is a handful of small draws over the kept
// picture; an old save with a fire seal on night 1 keeps it; with the place's paintings blocked night 1 is the rooftop and plays.
import { boot } from '../exact.mjs';
import { put, cut, into, tapShu } from './_kit.mjs';

const geo = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function open(t, { w = 844, h = 390, n = 1, waves = false, block = false, save } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, save });
  if (block) { await g.page.route('**/assets/hermitage-*.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  await night(g, n, waves);
  return g;
}
const night = async (g, n, waves = false) => { await g.ev(([n, waves]) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } S.inv = 99; }, [n, waves]); await g.frames(3); };
const calls = (g) => g.ev(() => window.__engine.game.scenes.play.geo.calls());

export default async function (t) {
  // 1. the place: night 1 at both sizes, and only night 1
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await open(t, { w, h }); const on = [];
    for (const n of [1, 2, 3, 4]) { await night(g, n); await g.frames(10); on.push((await geo(g, () => geo.herm())).on); }
    const art = await geo(g, () => geo.art());
    t.ok(`${w}x${h}: night 1 is at the hermitage and nights 2 to 4 are not`, art.herm.ok && art.brush.ok && on.join() === 'true,false,false,false', JSON.stringify({ on, herm: art.herm }));
  }

  // 2. (v0.12.1, 5c) every arrival on the right winds up as far from him as the same arrival on the left (no kunai flies a shorter way
  // because of the painting); the man on the ledge is hidden until he steps out from behind the cliff
  const g = await open(t), bad = [], dist = {};
  for (const arr of ['walk', 'climb', 'drop', 'beam']) for (const s of [-1, 1]) for (const j of [0, 0.5, 1]) {
    await night(g, 1);
    await geo(g, () => { window.__b = geo.spawn({ kit: 'throw', s: arg[1], arr: arg[0], j: arg[2] }); S.kneel = null; return 1; }, [arr, s, j]);
    let r = null; for (let i = 0; i < 900; i++) { await g.frames(1); r = await geo(g, () => { const b = window.__b; return { st: b.state, x: Math.round(b.x), y: Math.round(b.y), hid: geo.hid(b), hx: b.hideX || 0 }; }); if (r.hx && r.st === 'walkh' && r.x > r.hx && !r.hid) bad.push({ arr, s, j, r, why: 'seen behind the cliff' }); if (r.st === 'tell') break; }
    if (r.st !== 'tell') bad.push({ arr, s, j, r }); else dist[`${arr}${s}:${j}`] = Math.abs(r.x - 437);
  }
  const uneven = Object.keys(dist).filter((k) => k.includes('-1:')).filter((k) => Math.abs(dist[k] - dist[k.replace('-1:', '1:')]) > 3);
  t.ok('every arrival winds up, and on the right as far from him as on the left (path, climb, rock/ledge, a roof beam turned to a drop)', !bad.length && !uneven.length, JSON.stringify({ bad: bad.slice(0, 4), dist }));
  t.ok(`a thrower along the path from the right winds up as far from him as one from the left (${dist['walk1:0.5']} and ${dist['walk-1:0.5']} px; both are 286.5 to 12 decimals, a tie that Math.round splits on float noise)`, Math.abs(dist['walk1:0.5'] - dist['walk-1:0.5']) <= 1 && dist['walk1:0.5'] > 200, JSON.stringify(dist));

  // 3. the brush: a body is MARKED, whole and in ink, no tick, nothing moved; a stroke through his head too; a hand disarms (+2); steel stops it
  await night(g, 1); await geo(g, () => { S.kneel = null; return 1; });
  let id = await put(g, { kit: 'throw', dx: -160, tell: 0.3 });
  let m = await geo(g, () => geo.marks(S.fighters.find((e) => e.id === arg)), id);
  await cut(g, m.chest, Math.PI / 2 + 0.3, 70); await g.frames(3);
  let st = await geo(g, () => ({ bal: S.bal, kills: S.kills, pieces: S.halves.length, whole: S.halves.every((h) => !h.clips.length && h.ink), red: S.parts.filter((p) => p.k === 'drop' && p.col !== '#0a0709' && p.col !== '#3a3034').length, decals: S.decals.every((d) => d.ink) }));
  let c = await calls(g);
  t.ok('a stroke across his body marks him: MARKED in black ink, no tick, he goes down whole, ink flies, the number does not move', st.kills === 1 && st.pieces === 1 && st.whole && !st.red && st.decals && st.bal === 0 && c.some((q) => q.kind === 'mark' && q.str === 'MARKED' && q.ticks === 0), JSON.stringify({ st, c }));
  await g.frames(60);
  id = await put(g, { kit: 'throw', dx: 160, tell: 0.3 });
  m = await geo(g, () => geo.marks(S.fighters.find((e) => e.id === arg)), id);
  await cut(g, m.head, 0.15, 50); await g.frames(3);
  c = await calls(g);
  t.ok('a stroke through his head is MARKED too: the brush cannot behead', !c.some((q) => q.kind === 'behead' || q.kind === 'butcher') && (await geo(g, () => S.kills)) === 2, JSON.stringify(c));
  await g.frames(60);
  id = await put(g, { kit: 'throw', dx: -170, tell: 0.3 });
  m = await geo(g, () => geo.marks(S.fighters.find((e) => e.id === arg)), id);
  await cut(g, m.hand, Math.PI / 2, 40); await g.frames(3);
  st = await geo(g, () => ({ bal: S.bal, dis: S.disarms }));
  t.ok('a stroke on his hand disarms him, and the number rises by two', st.dis === 1 && st.bal === 2, JSON.stringify(st));
  await g.frames(60);
  id = await put(g, { kit: 'throw', dx: 150 });
  const k = await geo(g, () => { const e = S.fighters.find((q) => q.id === arg); const n = geo.nKunai(e); return n && n.s; }, id);
  if (k) { await cut(g, [k[0] + (k[2] - k[0]) * 0.85, k[1] + (k[3] - k[1]) * 0.85], Math.PI / 2, 24); await g.frames(2); } // near its tip, clear of his fist
  st = await geo(g, () => ({ exp: S.rn.exp > 0 || S.exposures > 0, dis: S.fighters.some((e) => e.id === arg && e.disarmed && !e.dead) }), id);
  t.ok('v0.37: a stroke on his kunai, before his swing, is his hand: disarmed, the ronin not exposed (it was stopped by the steel)', !!k && !st.exp && st.dis, JSON.stringify({ k, st }));

  // 4. a kunai cut from the air: a parry, as ever; the number never went below 0
  await night(g, 1); await geo(g, () => { S.kneel = null; return 1; });
  await put(g, { kit: 'throw', dx: -230, tell: 0.99, move: true });
  let shot = null; for (let i = 0; i < 80 && !shot; i++) { await g.frames(1); shot = await geo(g, () => { const q = S.shots.find((k) => !k.dead); return q && [q.x, q.y, q.vx, q.vy]; }); }
  if (shot) { await g.frames(4); const q = await geo(g, () => { const k = S.shots.find((s) => !s.dead); return k && [k.x, k.y]; }); if (q) await cut(g, [q[0] + 4, q[1]], Math.PI / 2, 40, 3); await g.frames(2); }
  st = await geo(g, () => ({ kc: S.kunaiCut, lives: S.lives, bal: S.bal }));
  t.ok('a kunai cut from the air is cut, as on any night, and the number stays at or above 0', !!shot && st.kc >= 1 && st.bal >= 0, JSON.stringify({ shot: !!shot, st }));

  // 4b. (v0.12.1, joined with v0.11.3) a thrower from the right, wound up before his home: his kunai cut with the brush sends him home; one
  // stroke through a kunai and on through its thrower marks him (MARKED) and nobody goes home
  await night(g, 1); await geo(g, () => { S.kneel = null; window.__b = geo.spawn({ kit: 'throw', s: 1, arr: 'walk', j: 0.5 }); return 1; });
  let q4 = null; for (let i = 0; i < 900 && !q4; i++) { await g.frames(1); q4 = await geo(g, () => { const k = S.shots.find((s) => !s.dead); return k && Math.abs(k.x - 437) < 110 ? [k.x, k.y] : null; }); }
  if (q4) { await cut(g, q4, Math.PI / 2, 60, 3); await g.frames(4); }
  st = await geo(g, () => { const b = window.__b; return { kc: S.kunaiCut, home: S.disarms, kills: S.kills, b: { d: !!b.disarmed, st: b.state, x: Math.round(b.x) }, c: geo.calls().map((c) => c.str) }; });
  t.ok('night 1: a thrower before his home has his kunai cut by the brush: PARRY, and he goes home', !!q4 && st.kc === 1 && st.home === 1 && st.kills === 0 && st.b.d && (st.b.st === 'reel' || st.b.st === 'flee') && st.c.includes('PARRY'), JSON.stringify({ q4, st }));
  await night(g, 1); await geo(g, () => { S.kneel = null; return 1; });
  id = await put(g, { kit: 'throw', dx: 230 });
  await geo(g, () => { const b = S.fighters.find((f) => f.id === arg); b.state = 'tell'; b.wt = T.attacks.throw.wind; b.st = 0; b.done = false; b.thrown = 0; b.held = false; return 1; }, id);
  let q5 = null; for (let i = 0; i < 300 && !q5; i++) { await g.frames(1); q5 = await geo(g, () => { const k = S.shots.find((s) => !s.dead); return k && k.x - 437 < 190 ? [k.x, k.y] : null; }); }
  const bd = await geo(g, () => geo.bodySeg(S.fighters.find((e) => e.id === arg)), id);
  if (q5) await into(g, q5, [(bd[0] + bd[2]) / 2, (bd[1] + bd[3]) / 2], 25, 4);
  await g.frames(6);
  st = await geo(g, () => ({ kc: S.kunaiCut, home: S.disarms, kills: S.kills, c: geo.calls().map((c) => c.str) }));
  t.ok('night 1: one brush stroke through his kunai and on through him: MARKED, went home 0', !!q5 && st.kc === 1 && st.kills === 1 && st.home === 0 && st.c.includes('MARKED'), JSON.stringify({ q5, st }));

  // 5. bullet time: the hand and the body are marked, never the head; what it cuts resolves in ink
  await night(g, 1); await geo(g, () => { S.kneel = null; S.focus = 1; return 1; });
  const a = await put(g, { kit: 'throw', dx: -180, tell: 0.2 }), b = await put(g, { kit: 'throw', dx: 95, tell: 0.2 });
  await tapShu(g); // v0.37: the shuriken is the button
  for (let i = 0; i < 60 && (await geo(g, () => S.pk && S.pk.ph)) !== 'draw'; i++) await g.frames(1);
  const ma = await geo(g, () => geo.marks(S.fighters.find((e) => e.id === arg)), a), mb = await geo(g, () => geo.marks(S.fighters.find((e) => e.id === arg)), b);
  await cut(g, ma.head, 0.1, 40); await cut(g, mb.chest, Math.PI / 2 + 0.3, 60);
  const kinds = await geo(g, () => S.pk.marks.map((m) => m.kind));
  const said = new Set();
  for (let i = 0; i < 600 && (await geo(g, () => !!S.pk)); i++) { await g.frames(2); for (const q of await calls(g)) said.add(q.kind); }
  st = await geo(g, () => ({ kills: S.kills, bal: S.bal, whole: S.halves.every((h) => h.ink && !h.clips.length) }));
  c = [...said];
  t.ok('bullet time marks in ink: a stroke through his head is a mark, both resolve MARKED, the number does not fall', kinds.every((q) => q === 'mark') && kinds.length === 2 && st.kills === 2 && st.bal >= 0 && st.whole && c.includes('mark') && !c.includes('behead') && !c.includes('butcher'), JSON.stringify({ kinds, st, c }));

  // 6. the brush in his hands on night 1, the katana on night 4
  await night(g, 1); await geo(g, () => { S.kneel = null; return 1; }); await g.frames(4);
  const k1 = await geo(g, () => geo.kat()); await night(g, 4); await g.frames(4); const k4 = await geo(g, () => geo.kat());
  t.ok('night 1 is fought with the brush, night 4 with the katana', k1 && k1.brush && k4 && !k4.brush, JSON.stringify({ k1: !!k1 && k1.brush, k4: !!k4 && !!k4.brush }));

  // 7. a frame's own work for the place: a handful of small draws (the falls' strips, the mist, the lamp) over the one kept picture
  await night(g, 1); await geo(g, () => { S.kneel = null; return 1; }); await g.frames(20);
  const cost = await g.ev(() => {
    const C = { n: 0, big: 0 }, P = CanvasRenderingContext2D.prototype, f = P.drawImage, main = document.querySelector('canvas');
    P.drawImage = function (...a) { C.n++; const w = a.length >= 9 ? a[7] : a.length >= 5 ? a[3] : a[0].width, h = a.length >= 9 ? a[8] : a.length >= 5 ? a[4] : a[0].height, m = this.getTransform(); if (Math.abs(m.a * m.d) * w * h >= main.width * main.height * 0.5) C.big++; return f.apply(this, a); };
    window.__engine.game.scenes.play.render(main.getContext('2d'), window.__engine); P.drawImage = f; return C;
  });
  const fx = (await geo(g, () => geo.herm())).fx;
  t.ok('a night-1 frame draws the place as one kept picture plus at most 16 small images (falls, mist, lamp)', fx > 0 && fx <= 16 && cost.big <= 1, JSON.stringify({ fx, cost }));

  // 8. he kneels at the start, and stands before the first man can be reached
  await night(g, 1, true);
  const k0 = (await geo(g, () => geo.herm())).kneel; let up = null, reach = null;
  for (let i = 0; i < 400 && reach == null; i++) {
    await g.frames(1);
    const r = await geo(g, () => ({ k: geo.herm().kneel, near: S.fighters.some((e) => (e.state === 'tell' || Math.abs(e.x - 437) < 300) && !geo.hid(e)) }));
    if (up == null && r.k >= 1) up = i; if (r.near) reach = i;
  }
  t.ok('night 1 begins with him kneeling, and he is standing before the first man is within reach', k0 === 0 && up != null && reach != null && up <= reach, JSON.stringify({ k0, up, reach }));
  await g.close();

  // 9. an old save with a fire seal on night 1 keeps it; with the place's paintings blocked, night 1 is the rooftop and plays
  const g2 = await open(t, { block: true });
  await g2.ev(() => { const E = window.__engine; E.save.set('nights', { 1: { best: 1200, seals: { fire: 'fire', earth: 'earth' } } }); });
  await night(g2, 1);
  const h2 = await geo(g2, () => ({ herm: geo.herm(), seals: geo.nightSave(1).seals, bad: geo.art().herm.bad }));
  await geo(g2, () => { S.kneel = null; return 1; });
  id = await put(g2, { kit: 'throw', dx: -160, tell: 0.3 });
  m = await geo(g2, () => geo.marks(S.fighters.find((e) => e.id === arg)), id);
  await cut(g2, m.chest, Math.PI / 2 + 0.3, 70); await g2.frames(3);
  t.ok('with the hermitage blocked, night 1 is the rooftop and plays (with the brush); a fire seal on night 1 from an old save is still there', !h2.herm.on && h2.bad && h2.seals.fire === 'fire' && (await geo(g2, () => S.kills)) === 1, JSON.stringify(h2));

  // 10. (v0.14.2) his paintings: the six images load and are on the place (warm pale paper where the line and a scroll hang); with them blocked
  // night 1 is as before (no paper, no errors but the blocked requests) and a right-side thrower winds up as far from him as without them
  const paper = (g, pts) => g.ev(([pts]) => { const c = document.querySelector('canvas'), x = c.getContext('2d'), P = window.__engine.game.scenes.play, r = c.width / window.innerWidth; return pts.map(([sx, sy]) => { const p = P.geo.toScreen(sx, sy), d = x.getImageData(Math.round(p.x * r), Math.round(p.y * r), 1, 1).data; return [d[0], d[1], d[2]]; }); }, [pts]);
  const spots = [[531, 190], [545, 192], [629, 215], [631, 225], [646, 200]], warm = (q) => q[0] > 110 && q[0] - q[2] > 60; // the moon is pale but not warm
  const windUp = async (h) => { await geo(h, () => { window.__b = geo.spawn({ kit: 'throw', s: 1, arr: 'walk', j: 0.5 }); return 1; }); let r = null; for (let i = 0; i < 900; i++) { await h.frames(1); r = await geo(h, () => { const b = window.__b; return { st: b.state, x: Math.round(b.x) }; }); if (r.st === 'tell') break; } return r; };
  const seen = async (h) => { await night(h, 1); await geo(h, () => { S.kneel = null; return 1; }); await h.frames(3); return { art: await geo(h, () => geo.art()), px: await paper(h, spots) }; };
  const g4 = await open(t), on = await seen(g4); on.wind = await windUp(g4); await g4.close();
  const g3 = await t.boot({ slug: 'ronin', w: 844, h: 390 });
  await g3.page.route('**/assets/paint-*.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g3.page.reload(); await g3.page.waitForFunction(() => !!window.__engine);
  for (let i = 0; i < 300 && !(await g3.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g3.frames(1);
  const off = await seen(g3); off.wind = await windUp(g3);
  t.ok('his paintings: the six images load and the paper is on the place (warm and pale where the line and a scroll hang)', on.art.paint.ok && on.px.filter(warm).length >= 3, JSON.stringify({ paint: on.art.paint, px: on.px }));
  t.ok('with the six paintings blocked night 1 is as before: still the hermitage, no paper, and a right-side thrower winds up where he did', off.art.paint.bad && off.art.herm.ok && !off.px.some(warm) && off.wind.st === 'tell' && off.wind.x === on.wind.x, JSON.stringify({ off, on: on.wind }));
}
