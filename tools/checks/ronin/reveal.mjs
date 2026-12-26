// v0.5, the fall and the reveal (prd-v0.5.md, acceptance 1 to 8): the fall plays in order and nothing strikes him in it; no foot or knee slide
// and no size change between its paintings; taps and strokes do nothing for 1.5 s; every ending shows the ghost before any ink, then black ink
// as far as the score, then the way's change, then the name, the score and the seals, in that order.
import { duel, put } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const at = (g, t) => g.until((t) => window.__engine.game.scenes.play.state.dawn.t >= t, 1500, t);
async function lose(g, score) { // the last heart taken by a swordsman's blow, with two more men on the roof
  await P(g, () => { S.score = arg; S.lives = 1; S.inv = 0; return 1; }, score);
  await put(g, { kit: 'spear', dx: 190 }); await put(g, { kit: 'throw', dx: -150 });
  await put(g, { kit: 'slash', dx: 66, tell: 0.999 }); await P(g, () => { const e = S.fighters[S.fighters.length - 1]; e.wt = 0.2; e.st = 0.2; return 1; });
  return g.until(() => window.__engine.game.scenes.play.state.dawn, 200);
}
export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`, g = await duel(t, { lean: true, w, h });
    t.ok(`${tag}: the last blow ends the night`, await lose(g, 5200), '');
    const L = await P(g, () => T.dawn.lost), seen = [];
    let hurtAfter = false, prev = null;
    for (const s of [0.05, L.stop + 0.05, L.sword[1] + 0.05, L.kneel + 0.05, L.back[0] + 0.6, L.fall + 0.05, L.snap + L.snapDur, L.lanterns[1] + L.lanternOut + 0.05]) {
      await at(g, s); const f = await P(g, () => geo.fall()); seen.push(f); if (f.lives !== 0) hurtAfter = true; prev = f;
    }
    const [a, b, c, k, back, fall, snap] = seen;
    t.ok(`${tag}: he reels, then kneels, then falls (exposed, kneel, fallen)`, a.p === 'exposed' && c.p === 'exposed' && k.p === 'kneel' && fall.p === 'fallen', JSON.stringify(seen.map((s) => s.p)));
    t.ok(`${tag}: his katana is in his hands at the blow, then stands tip-down in the roof behind him`, !a.sword && c.sword && Math.sin(c.sword.a) > 0.9 && Math.abs(c.sword.g[0] - c.pin[0]) > 40 && Math.abs(c.sword.g[1] + Math.sin(c.sword.a) * 75.5 - 333) < 3, JSON.stringify({ sw: c.sword, pin: c.pin }));
    t.ok(`${tag}: the fighters lower their weapons and back away, fading into the dark`, back.fighters.length > 0 && back.fighters.every((e) => e.lower || e.fade < 1) && prev.fighters.every((e) => e.fade <= 0.01), JSON.stringify(back.fighters));
    t.ok(`${tag}: nothing strikes him in the fall (no heart taken, no blow)`, !hurtAfter, '');
    t.ok(`${tag}: the stick has snapped by the fall's end`, snap.inc && snap.inc.glow < 0.05, JSON.stringify(snap.inc));
    // no slide, no size change: kneel's front foot on the reel's planted foot; fallen's knees on the kneel's knee; one scale
    t.ok(`${tag}: no foot slide from the reel to the kneel`, Math.hypot(k.pin[0] - c.pin[0], k.pin[1] - c.pin[1]) < 0.5, JSON.stringify([c.pin, k.pin]));
    t.ok(`${tag}: no knee slide from the kneel to the fall`, Math.hypot(fall.pin[0] - k.knee[0], fall.pin[1] - k.knee[1]) < 0.5, JSON.stringify([k.knee, fall.pin]));
    t.ok(`${tag}: one scale through the fall`, seen.every((s) => s.sc === a.sc && s.sy === 1), JSON.stringify(seen.map((s) => [s.sc, s.sy])));
    await g.close();
  }
  // the fall's paintings did not load: he holds the reel, then fades out; nothing breaks
  {
    const g = await duel(t, { lean: true }); await P(g, () => { const F = geo.art().fall; F.ok = false; F.bad = true; return 1; });
    await lose(g, 1000); const L = await P(g, () => T.dawn.lost);
    await at(g, L.fall + L.fade + 0.1); const f = await P(g, () => geo.fall());
    t.ok('without the fall paintings he holds the reel to the end', f.p === 'exposed', JSON.stringify(f.p));
    await at(g, L.brush + 0.5); t.eq('and the ending plays on without an error', g.errors(), []);
  }
  // taps in a lost night: nothing for 1.5 s (a tap or a stroke), then one skips to the finished ending and does not start a night
  {
    const g = await duel(t, { lean: true }); await lose(g, 3000);
    await at(g, 1.2); await g.tap(422, 200); await g.stroke(300, 150, [[0, 0, 0], [3, 200, 20]]); await g.frames(2);
    const a = await P(g, () => ({ skip: !!S.dawn.skip, t: S.dawn.t, over: S.over }));
    t.ok('a lost night: a tap and a stroke before 1.5 s do nothing', !a.skip && a.over, JSON.stringify(a));
    await at(g, 1.6); await g.tap(422, 200); await g.frames(2);
    const b = await P(g, () => ({ skip: !!S.dawn.skip, t: S.dawn.t, ready: S.dawn.readyAt, over: S.over, f: geo.fall() }));
    t.ok('after 1.5 s a tap finishes the ending whole (fallen, fighters gone), and is not a new night', b.skip && b.t >= b.ready && b.over && b.f.p === 'fallen' && b.f.fighters.every((e) => e.fade <= 0.01), JSON.stringify(b));
  }
  // the reveal's order, for each way and a lost night
  for (const [what, o] of [['the samurai', { score: 8200, kills: 14, dis: 3, bal: -50 }], ['the sword saint', { score: 8400, kills: 3, dis: 11, bal: 50 }], ['the ronin', { score: 3750, kills: 6, dis: 1, bal: 0 }], ['a lost night', { score: 7000, kills: 9, lost: true }]]) {
    const g = await duel(t, { lean: true });
    if (o.lost) await lose(g, o.score);
    else { await P(g, () => { S.score = arg.score; S.kills = arg.kills; S.disarms = arg.dis; S.bal = arg.bal; S.deep = { fire: 3, void: 3 }; S.clock = 0.01; return 1; }, o); await g.until(() => window.__engine.game.scenes.play.state.dawn, 60); }
    const D = await P(g, () => { const D = S.dawn; return { top: D.top, n: D.strokeAt.length, strokes: D.strokes, brushAt: D.brushAt, first: D.strokeAt[0][0], inkEnd: D.strokeAt.at(-1)[0] + D.strokeAt.at(-1)[1], changeAt: D.changeAt, nameAt: D.nameAt, textAt: D.textAt, sealAt: D.sealAt, readyAt: D.readyAt }; });
    const want = await P(g, () => (S.dawn.lost ? geo.strokesFor(S.night.samurai * (1 - S.clock / S.night.secs)) : S.dawn.n), o.score); // v0.10: cleared, whole; lost, as far as the night got
    await at(g, D.brushAt + 0.2); const gh = await P(g, () => geo.ink());
    t.ok(`${what}: the ghost of the whole character shows before any ink`, gh.ghost > 0 && gh.done === 0 && !gh.black.length && D.first > D.brushAt, JSON.stringify(gh));
    t.ok(`${what}: black strokes, whole when cleared, as far as the night got when lost (${want})`, D.n === Math.ceil(want) && Math.abs(D.strokes - want) < 1e-6, JSON.stringify(D));
    t.ok(`${what}: the change after the ink, then the name, then the score, then the seals`, D.changeAt > D.inkEnd && D.nameAt > D.changeAt && D.textAt > D.nameAt && D.sealAt.every((s) => s > D.textAt) && D.readyAt > Math.max(D.textAt, ...D.sealAt), JSON.stringify(D));
    const span = (D.sealAt.length ? D.sealAt.at(-1) + (await P(g, () => T.ending.seal)) : D.readyAt - 0.2) - D.brushAt; // v0.18: to the last seal pressed (readyAt waits longer when a power's line follows it)
    if (D.top === 'samurai' || D.top === 'saint') t.ok(`${what}: from the first ghost to the last seal in five to six and a half seconds (${span.toFixed(2)})`, span >= 5 && span <= 6.5, '');
    else t.ok(`${what}: shorter than the samurai's (${span.toFixed(2)})`, span < 5.2, '');
    await at(g, D.readyAt + 0.1); t.eq(`${what}: no console errors through the reveal`, g.errors(), []);
  }
}
