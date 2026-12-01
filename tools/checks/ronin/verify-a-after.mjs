// The verifier's checks for v0.4 A1 and A1b, after the stroke: a disarmed man never hurts, blocks or dies, runs off and is gone, and a stroke
// passes through him to the man behind; a man whose blow lands springs back and comes again only after a full tell; nobody lands two blows
// inside a second.
import { run, RX } from './_verify-kit.mjs';

const hand = (g, id) => g.S(() => geo.handW(S.fighters.find((e) => e.id === arg)), id);
const down = (p) => [[p[0], p[1] - 40], [p[0], p[1] + 40]];

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) for (const kit of ['throw', 'throw', 'slash', 'spear', 'brute', 'armor', 'heavy']) {
    const g = await run(t, { w, h });
    // he walks in from the right, with another of his kind behind him; the ronin can be hurt
    const a = await g.put(kit, RX + 160), b = await g.put('slash', RX + (kit === 'spear' ? 340 : 260), { still: true }); // v0.8: the painted spearman draws his halberd back in his wind-up, fists well behind him, so the man behind stands clear of the chop
    await g.S(() => { S.inv = 0; S.lives = 3; return 1; });
    await g.frames(3);
    const hd = await hand(g, a);
    if (!hd) { t.ok(`${w} ${kit}: has a hand to strike`, false, 'no hand'); continue; }
    await g.cut(down(hd), 3);
    let f = await g.f(a);
    t.ok(`${w} ${kit}: a chop straight down through his fist as he walks in disarms him`, f && f.disarmed && !f.dead, JSON.stringify(f && { st: f.state, dead: f.dead }));
    if (!f || !f.disarmed) continue;
    // strokes through him while he reels and runs: nothing happens to him, the man behind him is cut
    const log = [];
    let gone = false, hit = null;
    for (let i = 0; i < 200 && !gone; i++) {
      await g.frames(1);
      const s = await g.S(() => { const e = S.fighters.find((q) => q.id === arg); return { e: e ? { st: e.state, x: e.x, y: e.y, dead: !!e.dead, gone: !!e.gone } : null, shots: S.shots.filter((k) => !k.dead).length }; }, a);
      if (!s.e || s.e.gone) { gone = true; break; }
      log.push(s.e);
      if (s.e.st === 'tell' || s.e.st === 'strike' || s.e.st === 'fly' || (kit !== 'throw' && s.shots)) hit = s; // he never winds up or strikes again
      if (i === 12) {
        const fb = await g.f(b), m = [(fb.body[0] + fb.body[2]) / 2, (fb.body[1] + fb.body[3]) / 2];
        const fa = await g.f(a), ma = [(fa.body[0] + fa.body[2]) / 2, (fa.body[1] + fa.body[3]) / 2];
        await g.cut([[ma[0] - 40, ma[1] + 10], [ma[0] + 40, ma[1] - 10]], 3); // straight through the running man
        const after = await g.S(() => { const e = S.fighters.find((q) => q.id === arg); return { dead: !e || !!e.dead, steel: e ? geo.steelEdges(e).length : -1 }; }, a); // (the swordsman behind may be grazed by it: only the running man counts)
        t.ok(`${w} ${kit}: a stroke through the running man does nothing: no kill, and he has no steel to clank on`, after.steel === 0 && !after.dead, JSON.stringify(after));
        await g.cut([[ma[0] - 10, m[1]], [m[0] + 30, m[1]]], 4); // through him and on into the swordsman's body behind
        const fb2 = await g.f(b);
        t.ok(`${w} ${kit}: a stroke through the running man reaches the man behind him`, !fb2 || fb2.dead || fb2.disarmed || (await g.S(() => S.rn.exp > 0)), JSON.stringify(fb2 && fb2.state));
      }
    }
    t.ok(`${w} ${kit}: disarmed, he never winds up or strikes again`, !hit, JSON.stringify(hit));
    t.ok(`${w} ${kit}: he leaves the roof within 3 s`, gone, JSON.stringify(log.slice(-2)));
    const flee = log.filter((q) => q.st === 'flee');
    const back = flee.length > 1 && flee.every((q, i) => i === 0 || q.x >= flee[i - 1].x - 0.01);
    t.ok(`${w} ${kit}: he runs away from the ronin, the way he came`, back, JSON.stringify(flee.slice(0, 3).map((q) => Math.round(q.x))));
    const after = await g.S(() => S.fighters.map((e) => e.id));
    t.ok(`${w} ${kit}: he does not come back`, !after.includes(a), JSON.stringify(after));
  }

  // the spring back: each kind lands a blow and is then well away, and his next blow comes only after a full tell
  for (const kit of ['slash', 'spear', 'brute', 'armor', 'heavy']) { // v0.11: the ninja's blow is a thrown kunai now; he never closes to land one
    const g = await run(t);
    const a = await g.put(kit, RX + 200);
    await g.S(() => { S.inv = 0; S.lives = 9; return 1; });
    let landedAt = null, x0 = null, maxAway = 0, tellAt = null, strikeAt = null, n = 0, offRoof = false, done = false;
    for (let i = 0; i < 900 && !done; i++) {
      await g.frames(1);
      const s = await g.S(() => { const e = S.fighters.find((q) => q.id === arg); return { st: e.state, x: e.x, y: e.y, lives: S.lives, now: S.now, wind: T.attacks[e.atk].wind, W: 874 }; }, a);
      if (s.lives < 9 && landedAt == null) { landedAt = s.now; x0 = s.x; }
      if (landedAt != null) {
        maxAway = Math.max(maxAway, Math.abs(s.x - x0)); if (s.x < 0 || s.x > s.W) offRoof = true;
        if (s.st === 'tell' && tellAt == null) tellAt = s.now;
        if ((s.st === 'strike' || s.st === 'fly') && tellAt != null) { strikeAt = s.now; done = true; }
      }
      n++;
    }
    t.ok(`${kit}: after his blow lands he springs back at least 70 units`, landedAt != null && maxAway >= 70, JSON.stringify({ landedAt, maxAway }));
    t.ok(`${kit}: his next blow comes after a full tell`, tellAt != null && strikeAt != null && strikeAt - tellAt >= 0.95 * (await g.S(() => T.attacks[S.fighters[0].atk].wind)), JSON.stringify({ tellAt, strikeAt }));
    t.ok(`${kit}: he does not spring off the roof`, !offRoof);
  }
  // two men on either side, both landing blows: no two hearts inside a second
  {
    const g = await run(t);
    await g.put('slash', RX + 160); await g.put('brute', RX - 160); await g.put('throw', RX + 260);
    await g.S(() => { S.inv = 0; S.lives = 9; window.__lost = []; return 1; });
    let last = 9; const at = [];
    for (let i = 0; i < 900; i++) { await g.frames(1); const s = await g.S(() => ({ l: S.lives, now: S.now })); if (s.l < last) { at.push(s.now); last = s.l; } if (s.l <= 3) break; }
    const gaps = at.slice(1).map((v, i) => v - at[i]);
    t.ok('three men at once: never two hearts lost inside a second', gaps.every((d) => d >= 0.99), JSON.stringify(gaps.map((d) => +d.toFixed(2))));
  }
}
