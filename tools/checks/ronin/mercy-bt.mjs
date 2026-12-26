// Verifier v60 (prd-v0.32 items 1 and 3, acceptance 1 and 3): bullet time takes in a man who climbs into view while it is open, and a line
// goes on over a plate. Real taps (the shuriken) and strokes (lines) through the input path.
// Set up directly (and said here): night 4's ground with the waves off, the men placed (_kit.put) or spawned (geo.spawn, a climber), the
// shuriken filled (S.focus = 1), his hearts held (S.inv). Aim points are read from the game's own geometry (hand, plates, sword).
import { put, tapShu } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, G = P.geo, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const scr = (g, p) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p);
async function line(g, pts, frames = 6) {
  const S = []; for (const p of pts) S.push(await scr(g, p));
  const per = Math.max(1, Math.round(frames / (pts.length - 1))), keys = [[0, 0, 0]];
  for (let i = 1; i < pts.length; i++) keys.push([per * i, S[i].x - S[0].x, S[i].y - S[0].y]);
  await g.stroke(S[0].x, S[0].y, keys);
}
async function fresh(g) {
  await g.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.inv = 999; });
  await g.frames(2);
}
async function openBT(g, w, h) {
  await P(g, () => { S.focus = 1; S.inv = 999; return 1; });
  await tapShu(g); // v0.37: the shuriken is the button
  return g.until(() => { const S = window.__engine.game.scenes.play.state; return S.pk && S.pk.ph === 'draw'; }, 120);
}
const bt = (g) => P(g, () => S.pk ? { ph: S.pk.ph, total: S.pk.total, marks: S.pk.marks.map((m) => [m.e.id, m.k]) } : null);
// a short line through his hand from the side with most room before steel or body (the game's own probe)
// (re-aimed by the v0.32.1 builder: in bullet time firstTouch reports no steel, so the probe now reads the lit edges, weaponCaps, itself; with the
// heavy's guard part of his hand it otherwise chose a line skimming his blade into the guard, which meets the blade first)
const handLine = (g, id) => P(g, () => { const e = S.fighters.find((q) => q.id === arg), h = G.marks(e).hand; let best = null, bs = -9;
  const caps = G.weaponCaps(e), seg = (x, y, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], L = dx * dx + dy * dy, u = L ? Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / L)) : 0; return Math.hypot(x - s[0] - u * dx, y - s[1] - u * dy); };
  const steelU = (A, B) => { for (let i = 0; i <= 104; i++) { const u = i / 104, x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u; if (caps.some((c) => seg(x, y, c.s) <= c.r)) return u; } return 2; };
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, A = [h[0] + Math.cos(a) * 40, h[1] + Math.sin(a) * 40], B = [h[0] - Math.cos(a) * 12, h[1] - Math.sin(a) * 12], t = G.firstTouch(e, A[0], A[1], B[0], B[1], true);
    if (!t.hand) continue; let o = steelU(A, B); for (const q of ['steel', 'body']) if (t[q]) o = Math.min(o, t[q].u); if (o - t.hand.u > bs) { bs = o - t.hand.u; best = [A, B]; } }
  return best; }, id);

export default async function (t) {
  for (const [w, h] of [[874, 402], [667, 375]]) {
    const g = await t.boot({ lean: true, slug: 'ronin', w, h });
    await g.ev(() => window.__engine.save.set('lessonDone', true));

    // 1. a climber who comes into view while bullet time is open
    await fresh(g);
    const n = await P(g, () => { const b = G.spawn({ kit: 'slash', s: 1, arr: 'climb', j: 0.3 }); let n = 0; return b.id; });
    let f = 0; while (f < 600 && await P(g, () => G.hid(S.fighters.find((q) => q.id === arg)), n)) { await g.frames(1); f++; }
    await fresh(g);
    const tgt = await put(g, { kit: 'slash', dx: -170 });
    const c = await P(g, () => G.spawn({ kit: 'slash', s: 1, arr: 'climb', j: 0.3 }).id);
    await g.frames(Math.max(0, f - 40));
    const hidAtOpen = await P(g, () => G.hid(S.fighters.find((q) => q.id === arg)), c);
    t.ok(`${w}x${h}: the climber is still under the edge when bullet time opens`, hidAtOpen, `frames to clear ${f}`);
    t.ok(`${w}x${h}: bullet time opens`, await openBT(g, w, h));
    const b0 = await bt(g);
    t.eq(`${w}x${h}: it counts one man at first`, b0 && b0.total, 1);
    const cleared = await g.until((c) => { const P = window.__engine.game.scenes.play; return !P.geo.hid(P.state.fighters.find((q) => q.id === c)); }, 400, c);
    t.ok(`${w}x${h}: the climber clears the edge inside bullet time`, cleared && (await bt(g)) && (await bt(g)).ph === 'draw');
    const b1 = await bt(g), peak = await P(g, () => !!S.fighters.find((q) => q.id === arg).peak, c);
    t.ok(`${w}x${h}: the moment he can be touched he is in it and the count is 2`, peak && b1.total === 2, JSON.stringify(b1));
    let hf = 0; while (hf < 200 && !(await P(g, () => !!G.marks(S.fighters.find((q) => q.id === arg)).hand, c))) { await g.frames(1); hf++; }
    const stNow = await P(g, () => { const e = S.fighters.find((q) => q.id === arg); return { st: e.state, ph: S.pk && S.pk.ph }; }, c);
    t.ok(`${w}x${h}: his hand can be touched as soon as he can (frames in bullet time between touchable and a hand: ${hf}, then ${JSON.stringify(stNow)})`, hf <= 2, String(hf));
    const hl = hf < 200 ? await handLine(g, c) : null;
    if (hl) await line(g, hl, 4); await g.frames(2);
    const b2 = await bt(g);
    t.ok(`${w}x${h}: a line on his hand marks him disarmed`, b2 && b2.marks.some(([id, k]) => id === c && k === 'dis'), JSON.stringify(b2));

    // 2. armoured man: a line over his chest plate on to his hand; then his own blade in the same line; another man's blade
    await fresh(g);
    const a1 = await put(g, { kit: 'armor', dx: 160 }), a2 = await put(g, { kit: 'slash', dx: -160 });
    t.ok(`${w}x${h}: bullet time opens (two men)`, await openBT(g, w, h));
    const lit = await P(g, () => S.fighters.flatMap((e) => G.weaponCaps(e)).filter((c) => c.id != null).length);
    t.eq(`${w}x${h}: nothing lit is a plate`, lit, 0);
    const geo1 = await P(g, () => { const e = S.fighters.find((q) => q.id === arg), ch = G.plateCaps(e).find((c) => c.id === 'chest'); return { ch: ch && ch.s, hand: G.marks(e).hand, sw: G.swordWorld(e) }; }, a1);
    const cm = [(geo1.ch[0] + geo1.ch[2]) / 2, (geo1.ch[1] + geo1.ch[3]) / 2], H = geo1.hand, L = Math.hypot(H[0] - cm[0], H[1] - cm[1]), u = [(H[0] - cm[0]) / L, (H[1] - cm[1]) / L];
    await line(g, [[cm[0] - u[0] * 40, cm[1] - u[1] * 40], [H[0] + u[0] * 8, H[1] + u[1] * 8]], 6); await g.frames(2);
    const b3 = await bt(g);
    t.ok(`${w}x${h}: a line over his chest plate on to his hand: bullet time stays open and his hand is marked, nothing else`, b3 && b3.ph === 'draw' && b3.marks.length === 1 && b3.marks[0][0] === a1 && b3.marks[0][1] === 'dis', JSON.stringify(b3));
    // the swordsman: his hand, then on in the same line across the armoured man's blade (another man's steel): ends it
    const hl2 = await handLine(g, a2), sw = geo1.sw, sm = [(sw[0] + sw[2]) * 0.5, (sw[1] + sw[3]) * 0.5];
    if (hl2) await line(g, [hl2[0], hl2[1], [sm[0], sm[1] - 30], [sm[0], sm[1] + 30]], 9); await g.frames(3);
    const b4 = await bt(g);
    t.ok(`${w}x${h}: a line that marks one man's hand and goes on across another man's blade ends bullet time (that blade was lit)`, !b4 || b4.ph !== 'draw', JSON.stringify(b4));

    // 3. a line that marks his hand and then crosses his own blade does not end it
    await fresh(g);
    const s1 = await put(g, { kit: 'heavy', dx: 160 }), s2 = await put(g, { kit: 'slash', dx: -160 });
    t.ok(`${w}x${h}: bullet time opens (heavy)`, await openBT(g, w, h));
    const g3 = await P(g, () => { const e = S.fighters.find((q) => q.id === arg); return { hand: G.marks(e).hand, sw: G.swordWorld(e) }; }, s1);
    const hl3 = await handLine(g, s1), far = [g3.sw[0] + (g3.sw[2] - g3.sw[0]) * 0.6, g3.sw[1] + (g3.sw[3] - g3.sw[1]) * 0.6];
    const nrm = (() => { const dx = g3.sw[2] - g3.sw[0], dy = g3.sw[3] - g3.sw[1], L = Math.hypot(dx, dy); return [-dy / L, dx / L]; })();
    if (hl3) await line(g, [hl3[0], hl3[1], [far[0] + nrm[0] * 30, far[1] + nrm[1] * 30], [far[0] - nrm[0] * 30, far[1] - nrm[1] * 30]], 9); await g.frames(3);
    const b5 = await bt(g);
    t.ok(`${w}x${h}: a line that marks the heavy's hand and goes on across his own blade leaves bullet time open`, b5 && b5.ph === 'draw' && b5.marks.some(([id, k]) => id === s1 && k === 'dis'), JSON.stringify(b5));
    // 4. a new line straight into the swordsman's blade: ends it
    const sw2 = await P(g, () => G.swordWorld(S.fighters.find((q) => q.id === arg)), s2), m2 = [(sw2[0] + sw2[2]) * 0.6 + 0, (sw2[1] + sw2[3]) * 0.5];
    const m2b = [sw2[0] + (sw2[2] - sw2[0]) * 0.6, sw2[1] + (sw2[3] - sw2[1]) * 0.6];
    await line(g, [[m2b[0], m2b[1] - 35], [m2b[0], m2b[1] + 35]], 4); await g.frames(3);
    const b6 = await bt(g);
    t.ok(`${w}x${h}: a new line into a blade first ends bullet time`, !b6 || b6.ph !== 'draw', JSON.stringify(b6) + ' ' + JSON.stringify(m2));
    await g.close();
  }
}
