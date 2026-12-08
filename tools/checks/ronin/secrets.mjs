// v0.26, the secrets (prd-v0.26.md). UNTOUCHED and BLOODLESS show nothing until earned; then UNTOUCHED lights the stop's moon from behind and the
// light falls on the land, BLOODLESS sets a wreath of flowers on its rim (always on top, in its own white), and at the dawn that earns one the
// dawn's moon takes it. Set up directly (and said here): the saves (literals, written before boot), the road's scroll position, the waves off,
// his invulnerability until a blow is wanted, and the night's clock run down to end it. The dawns are won by real strokes (a swordsman sent home
// through his hand; a thrower cut down; a placed man's real blow for a lost heart). Pixels are read from the game's own canvas at dpr 1.
import { put, cut, into } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const AT = [[172, 321], [378, 361], [548, 302], [935, 347]], MOON = 98, MR = 31;
const base = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], last: 4, untouchedSeen: true, bloodlessSeen: true };
const nights = (m) => ({ 1: { best: 500, seals: { fire: 'sword' }, ...(m[1] ? { marks: m[1] } : {}) }, 2: { best: 900, seals: { void: 'light', earth: 'earth' }, ...(m[2] ? { marks: m[2] } : {}) },
  3: { best: 700, seals: { fire: 'blood' }, ...(m[3] ? { marks: m[3] } : {}) }, 4: { best: 800, seals: { void: 'wind', fire: 'sword' }, ...(m[4] ? { marks: m[4] } : {}) } });
const U = { untouched: true }, B = { bloodless: true }, UB = { untouched: true, bloodless: true };
const SECRETS = { __v: 11, data: { ...base, nights: nights({ 1: U, 2: U, 3: B, 4: UB }) } };
const NONE = { __v: 11, data: { ...base, nights: nights({}) } };

async function road(g, off) { // the road, its left edge at `off` road units, the breath held at its brightest
  if (await g.ev(() => window.__engine.sceneName) !== 'journey') { await g.ev(() => window.__engine.setScene('journey')); await g.frames(40); }
  await P(g, () => { J.off = Math.max(0, Math.min(J.road().max, arg)); J.vel = 0; J.t = 100.75 * T.secret.breath[1]; return 1; }, off); await g.frames(1);
  await P(g, () => { J.t = 100.75 * T.secret.breath[1]; return 1; }); await g.frames(1);
  return P(g, () => J.off);
}
const setMarks = async (g, m) => { await P(g, () => { E.save.set('nights', arg); return 1; }, nights(m)); await g.frames(2); };
// luminance of the game canvas over a box (css px = canvas px at dpr 1)
const grab = (g, x, y, w, h) => g.ev(([x, y, w, h]) => { const c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(Math.round(x), Math.round(y), Math.round(w), Math.round(h)).data, L = new Float32Array(d.length / 4); for (let i = 0; i < L.length; i++) L[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]; return Array.from(L); }, [x, y, w, h]);
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const moonPx = (g, i, off) => { const k = g.h / 402; return [(AT[i][0] - off) * k, (AT[i][1] - MOON) * k, MR * k]; };
async function ring(g, i, off, r0, r1, right = false) { // the land's mean luminance in a ring round stop i's moon, below it (r0, r1 in moon radii; right: its right side only)
  const [x, y, r] = moonPx(g, i, off), S = Math.ceil(r * r1), a = await grab(g, x - S, y - S, 2 * S, 2 * S), out = [];
  for (let py = 0; py < 2 * S; py++) for (let px = 0; px < 2 * S; px++) { const dx = px - S, dy = py - S, d = Math.hypot(dx, dy) / r; if (d >= r0 && d <= r1 && dy > r * 0.4 && Math.abs(dx) > r * 1.3 && (!right || dx > 0)) out.push(a[py * 2 * S + px]); }
  return mean(out);
}

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const k = h / 402;
    // 1: no secret held: nothing of them on the road; the seals' tap box is the three seals only; the card is the seven
    let g = await t.boot({ slug: 'ronin', w, h, raw: NONE });
    let off = await road(g, 0);
    const plain = { s2: await ring(g, 1, off, 1.6, 3.2) };
    const sr = await P(g, () => J.sealsRect(1, E));
    t.ok(`${w}x${h}: no secret held: the seals' box on the road is the three seals and nothing after them`, Math.abs(sr.w - 3 * 31 * k) < 0.5, JSON.stringify(sr));
    await g.tap(sr.x + sr.w + 12, sr.y + sr.h / 2); await g.frames(3);
    t.eq(`${w}x${h}: a tap just past the third seal (where the marks' faint places were) opens no card`, await P(g, () => geo.jCard()), null);
    await g.tap(sr.x + sr.w - 10, sr.y + sr.h / 2); await g.frames(3);
    t.eq(`${w}x${h}: a tap on the third seal opens night 2's card`, await P(g, () => geo.jCard()), 2);
    const cardNone = await grab(g, 0, 0, w, h);
    await g.tap(w / 2, 20); await g.frames(3);
    // 2: the same save holding every secret
    await setMarks(g, { 1: U, 2: U, 3: B, 4: UB }); off = await road(g, 0);
    const lit = { s2: await ring(g, 1, off, 1.6, 3.2) };
    t.ok(`${w}x${h}: UNTOUCHED on night 2: the land round its moon is lit (${plain.s2.toFixed(1)} to ${lit.s2.toFixed(1)})`, lit.s2 > plain.s2 * 1.25 && lit.s2 > plain.s2 + 12, JSON.stringify({ plain, lit }));
    const far = await ring(g, 1, off, 5.2, 6, true), farN = await (async () => { await setMarks(g, {}); await road(g, 0); const v = await ring(g, 1, off, 5.2, 6, true); await setMarks(g, { 1: U, 2: U, 3: B, 4: UB }); await road(g, 0); return v; })();
    t.ok(`${w}x${h}: and the light is gone within its reach (five moon radii out the land is as it was)`, Math.abs(far - farN) < 1.5, JSON.stringify({ far, farN }));
    const s2 = await P(g, () => J.sealsRect(1, E)); await g.tap(s2.x + s2.w - 10, s2.y + s2.h / 2); await g.frames(3);
    const cardAll = await grab(g, 0, 0, w, h);
    // the card itself (the veil lets the road through round it): stage 236 wide, the seven's 300 high, in the middle
    const s = Math.min(w / 874, h / 402), ox = (w - 874 * s) / 2, oy = (h - 402 * s) / 2, cx0 = Math.round((437 - 118 + 14) * s + ox), cx1 = Math.round((437 + 118 - 14) * s + ox), cy0 = Math.round((201 - 150 + 3) * s + oy), cy1 = Math.round((201 + 150 - 3) * s + oy);
    let diff = 0; for (let y = cy0; y < cy1; y++) for (let x = cx0; x < cx1; x++) if (Math.abs(cardAll[y * w + x] - cardNone[y * w + x]) > 2) diff++;
    t.eq(`${w}x${h}: the card of the seven is the same with and without night 2's secret`, diff, 0);
    await g.tap(w / 2, 20); await g.frames(3); const bare = await grab(g, 0, 0, w, h);
    let card = 0, nb = 0; const by0 = Math.round((201 + 150 + 4) * s + oy), by1 = Math.min(h, Math.round((201 + 150 + 70) * s + oy)); // where v0.19's two rows were: the veil over the road, no card
    for (let y = by0; y < by1; y++) for (let x = cx0; x < cx1; x++) { nb++; if (Math.abs(cardAll[y * w + x] - (0.3 * bare[y * w + x] + 2.7)) > 3) card++; }
    t.ok(`${w}x${h}: and it is the seven and nothing else: below the seven's rows only the veil over the road (${card} of ${nb} px otherwise)`, nb > 100 && card < nb * 0.01, String(card));
    // the wreath: its pixels are its own white with and without the light (night 4: BLOODLESS alone, then both); the name, the seals keep their contrast
    off = await road(g, 935 - w / k / 2);
    const [mx, my, r] = moonPx(g, 3, off), S = Math.ceil(r * 1.4), boxW = [mx - S, my - S, 2 * S, 2 * S];
    const both = await grab(g, ...boxW); await setMarks(g, { 4: B }); await road(g, off); const wr = await grab(g, ...boxW); await setMarks(g, {}); await road(g, off); const none = await grab(g, ...boxW);
    let n = 0, dim = 0, worst = 0;
    for (let py = 0; py < 2 * S; py++) for (let px = 0; px < 2 * S; px++) { const i = py * 2 * S + px, d = Math.hypot(px - S, py - S) / r; if (d < 1.02 || wr[i] - none[i] < 60 || wr[i] < 150) continue; n++; if (both[i] < wr[i] - 2) { dim++; worst = Math.max(worst, wr[i] - both[i]); } }
    t.ok(`${w}x${h}: the wreath on night 4's moon: ${n} of its pixels found outside the disc, none dimmer under the light than without it`, n > 40 && dim === 0, JSON.stringify({ n, dim, worst }));
    const inside = []; for (let py = 0; py < 2 * S; py++) for (let px = 0; px < 2 * S; px++) { const i = py * 2 * S + px, d = Math.hypot(px - S, py - S) / r; if (d < 0.7 && Math.abs(both[i] - none[i]) > 3) inside.push([px - S, py - S, Math.round(both[i] - none[i])]); }
    t.ok(`${w}x${h}: the moon's own face and character (within 0.7 of its radius; the wreath's flowers and their shadow reach in from the rim) are untouched by either secret`, !inside.length, JSON.stringify(inside.slice(0, 12)));
    await setMarks(g, { 1: U, 2: U, 3: B, 4: UB }); await road(g, off);
    const word = await grab(g, mx - 26 * k, my + (MOON - 52 - 7) * k, 52 * k, 14 * k), seals = await P(g, () => J.sealsRect(3, E)), sp = await grab(g, seals.x, seals.y, seals.w, seals.h);
    t.ok(`${w}x${h}: night 4 holding both: its name keeps its contrast (dark edge, pale letters)`, Math.min(...word) < 50 && Math.max(...word) > 215, JSON.stringify([Math.min(...word), Math.max(...word)]));
    t.ok(`${w}x${h}: and its seals keep theirs`, Math.min(...sp) < 40 && Math.max(...sp) > 180, JSON.stringify([Math.min(...sp), Math.max(...sp)]));
    // the breath: a few per cent, slow
    const br = []; for (const q of [0, 0.5]) { await P(g, () => { J.t = arg; return 1; }, (100.75 + q) * (await P(g, () => T.secret.breath[1]))); await g.frames(1); br.push(await ring(g, 3, off, 1.6, 3.2)); }
    t.ok(`${w}x${h}: the light breathes a little (${br.map((v) => v.toFixed(1))})`, br[0] > br[1] && br[0] - br[1] < br[0] * 0.08, JSON.stringify(br));
    // a tap on a decorated moon does what a tap on the moon does: he walks there
    await P(g, () => { E.save.set('last', 3); J.last = 3; return 1; }); await road(g, 300);
    const m2 = moonPx(g, 1, await P(g, () => J.off)); await g.tap(m2[0], m2[1]); await g.frames(3);
    t.ok(`${w}x${h}: a tap on night 2's lit moon starts his walk there`, await P(g, () => !!(J.walk && J.walk.to === 1)));
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
    // 3: the tied scrolls' lines stay clear of the wreaths (stops 3 and 4 wreathed, every memory tied)
    g = await t.boot({ slug: 'ronin', w, h, raw: { __v: 11, data: { lessonDone: true, last: 4, nights: nights({ 3: UB, 4: UB }) } } });
    for (const [i, keys] of [[2, ['pass']], [3, ['down', 'crest', 'students']]]) for (let j = 0; j < keys.length; j++) {
      const sx = AT[i][0] + 74 + 48 * j, sy = AT[i][1] - 80, o = await road(g, sx - w / k * 0.4), q = 31 * 1.07 * (1 + 0.17 / 0.85);
      await g.tap((sx - o) * k, sy * k); await g.frames(3);
      const u = await P(g, () => J.mems().tied); if (!u) { t.ok(`${w}x${h}: ${keys[j]}'s line`, false); continue; }
      const hitW = AT.slice(2).some(([x, y]) => u.x + u.w / 2 > x - q && u.x - u.w / 2 < x + q && u.y + u.h / 2 > y - MOON - q && u.y - u.h / 2 < y - MOON + q);
      t.ok(`${w}x${h}: ${keys[j]}'s tied line clears the wreaths`, !hitW && u.clear, JSON.stringify(u));
      await g.frames(200);
    }
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 4: the dawns, won by real strokes: both (nights 2 and 4), each alone, and neither, at both sizes for both
  for (const [w, h, id, want] of [[844, 390, 2, 'both'], [667, 375, 4, 'both'], [844, 390, 4, 'untouched'], [667, 375, 3, 'bloodless'], [844, 390, 2, 'neither']]) {
    const g = await t.boot({ slug: 'ronin', w, h, raw: NONE }), tag = `${w}x${h} night ${id}, ${want}`;
    await P(g, () => { E.save.set('nights', {}); geo.pickNight(arg); E.setScene('play'); return 1; }, id); await g.frames(2);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
    if (want !== 'untouched') await home(g); // a swordsman sent home through his hand
    if (want === 'untouched' || want === 'neither') await fell(g); // a thrower cut down
    if (want === 'bloodless' || want === 'neither') await struck(g); // a real blow: a heart lost
    await P(g, () => { S.fighters = S.fighters.filter((e) => e.dead || e.disarmed); S.shots = []; S.clock = 0.02; return 1; });
    await g.until(() => !!window.__engine.game.scenes.play.state.dawn, 900);
    const d = await P(g, () => ({ marks: S.dawn.marks, name: S.dawn.nameAt, text: S.dawn.textAt, at: S.dawn.markAt, fl: S.dawn.flowerAt, ready: S.dawn.readyAt, seal: S.dawn.sealAt[0], Q: T.secret.dawn }));
    const exp = { both: ['untouched', 'bloodless'], untouched: ['untouched'], bloodless: ['bloodless'], neither: [] }[want];
    t.eq(`${tag}: earned ${exp.join(' and ') || 'nothing'}`, d.marks, exp);
    // the light: a point just outside the dawn moon's rim, above it, before the name and once the name is in
    const at = async (tt) => { await P(g, () => { S.dawn.t = arg; return 1; }, tt); await g.frames(1); await P(g, () => { S.dawn.t = arg; return 1; }, tt); await g.frames(1); };
    const rimPx = await P(g, () => { const v = P.view, x = 437, y = 172 + 12 - 165 * 1.0 - 14; return [x * v.s + v.ox - 30, y * v.s + v.oy + 2]; });
    const lum = async () => mean(await grab(g, rimPx[0] - 3, Math.max(0, rimPx[1] - 3), 6, 6));
    await at(d.name - 0.05); const before = await lum(); await at(d.text + 0.5); const after = await lum();
    if (exp.includes('untouched')) t.ok(`${tag}: the light grows behind the moon as its name is brushed (${before.toFixed(0)} to ${after.toFixed(0)})`, after > before + 15, JSON.stringify({ before, after, rimPx }));
    else t.ok(`${tag}: no light behind the moon`, Math.abs(after - before) < 6, JSON.stringify({ before, after }));
    if (exp.includes('bloodless')) {
      t.ok(`${tag}: the flowers open after the light and after the seal, from when BLOODLESS is named`, d.fl > d.seal && d.fl > d.name + d.Q.light && d.fl === d.at[exp.indexOf('bloodless')], JSON.stringify(d));
      await at(d.fl + d.Q.gap * 3 + 0.05); const some = await P(g, () => S.dawn.flowerBoxes.length);
      t.eq(`${tag}: one after another (four begun ${(d.Q.gap * 3 + 0.05).toFixed(2)} s in)`, some, 4);
      t.ok(`${tag}: the buttons wait for the last flower`, d.ready >= d.fl + (d.Q.n - 1) * d.Q.gap + d.Q.open, JSON.stringify(d));
    } else t.eq(`${tag}: no flowers`, d.fl, null);
    // a skip, once the lock passes, lands on the whole final frame; nothing it draws overlaps or leaves the screen; the moon's face stays clear
    await P(g, () => { S.dawn.t = T.dawn.lock + 0.05; return 1; }); await g.frames(1); await g.tap(w / 2, h / 2); await g.frames(4);
    const k2 = await P(g, () => ({ skip: !!S.dawn.skip, t: S.dawn.t, ready: S.dawn.readyAt, fb: (S.dawn.flowerBoxes || []).length, mb: S.dawn.markBoxes || [], boxes: S.dawn.boxes || [] }));
    t.ok(`${tag}: a skip lands at the end`, k2.skip && k2.t >= k2.ready, JSON.stringify(k2));
    if (exp.includes('bloodless')) t.ok(`${tag}: every flower drawn after the skip (all but any cut by the top edge)`, k2.fb >= d.Q.n - 1, JSON.stringify(k2.fb));
    const all = [...k2.boxes, ...k2.mb], ov = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const [a, c] = [all[i], all[j]]; if (a[0] < c[2] - 1 && c[0] < a[2] - 1 && a[1] < c[3] - 1 && c[1] < a[3] - 1) ov.push([a, c]); }
    t.ok(`${tag}: the words, the seal, the names, the lines and the flowers do not overlap and stay on the screen`, !ov.length && all.every((b) => b[0] >= 0 && b[2] <= 874 && b[1] >= 0 && b[3] <= 402), JSON.stringify(ov.slice(0, 2)));
    const btn = await P(g, () => P.geo ? geo.dawnRects(E) : null), v = await P(g, () => ({ s: P.view.s, ox: P.view.ox, oy: P.view.oy }));
    const toS = (b) => ({ x: b[0] * v.s + v.ox, y: b[1] * v.s + v.oy, w: (b[2] - b[0]) * v.s, h: (b[3] - b[1]) * v.s }), hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    t.ok(`${tag}: nothing of it under the buttons`, k2.mb.every((b) => !hit(toS(b), btn.journey) && !hit(toS(b), btn.again)));
    t.eq(`${tag}: no console errors`, g.errors(), []);
    await g.close();
  }
}
async function home(g, dx = -110) {
  const id = await put(g, { kit: 'slash', dx }), h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id);
  await cut(g, h, Math.PI / 2 + (dx < 0 ? 0.5 : -0.5), 70); await g.frames(30);
}
async function fell(g, dx = 150) {
  const id = await put(g, { kit: 'throw', dx, tell: 0.05 }), m = await P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id);
  await into(g, [m[0] - 70, m[1] - 10], m, 70, 3); await g.frames(30);
}
async function struck(g) {
  const before = await P(g, () => S.lives);
  await P(g, () => { S.inv = 0; const b = geo.spawn({ kit: 'slash', s: 1 }); b.x = 437 + 60; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = T.attacks[b.atk].wind; b.st = b.wt - 0.2; return b.id; });
  await g.until((n) => { const S = window.__engine.game.scenes.play.state; return S.lives < n || S.over; }, 300, before);
  await P(g, () => { S.fighters = []; S.shots = []; S.inv = 99; return 1; }); await g.frames(2);
}
