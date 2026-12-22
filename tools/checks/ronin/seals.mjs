// v0.11 B (prd-v0.11.md, B. Acceptance 2 at dawn, 5 and 6): paused in the dawn's reveal it waits; then a stray touch does nothing, the seal opens
// the seven seals and a touch closes them, again and journey work; the journey's seals open the seven seals and never start the night.
import { startNight, moonAt } from './_road.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
const tapR = (g, r) => g.tap(...mid(r));
const night = async (t, w, h, waves = true) => {
  const g = await t.boot({ slug: 'ronin', w, h });
  await g.ev((waves) => { const E = window.__engine; E.save.set('lessonDone', true); E.setScene('play'); const S = E.game.scenes.play.state; S.inv = 1e9; if (!waves) { S.waves = []; S.pending = []; } }, waves);
  await g.frames(2);
  return g;
};
// everything that moves: the clock, the night's time, every fighter, every kunai, bullet time, the dawn
const still = (g) => P(g, () => JSON.stringify({ now: S.now, clock: S.clock, wt: S.wtimer, f: S.fighters.map((e) => [e.id, e.x, e.y, e.state, e.st]), k: S.shots.map((k) => [k.x, k.y]), pk: S.pk && [S.pk.ph, S.pk.t], d: S.dawn && S.dawn.t, hs: S.hs }));
const results = (g) => P(g, () => E.ledger.entries.filter((e) => e.k === 'result').length);
const endNight = async (g, bal = 80) => {
  await P(g, () => { S.bal = arg; S.deep = { fire: 3, void: 3 }; S.fighters = []; S.shots = []; S.waves = []; S.pending = []; S.clock = 0.01; return 1; }, bal);
  await g.until(() => window.__engine.game.scenes.play.state.over, 120);
};
const skip = (g) => P(g, () => { const D = S.dawn; D.skip = true; D.t = Math.max(D.t, D.readyAt); S.hs = 0; S.overAt = S.now - T.over.wait + 0.3; return 1; }); // as a tap after the lock does (endTap)
const ready = (g) => g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.now - S.overAt > window.__engine.game.TUNING.over.wait + 0.35; }, 1500);

export default async function (t) {
  // 2 at dawn, 5: the dawn's reveal holds when paused; then a stray touch does nothing, the seal opens the seven seals, again and journey work
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await night(t, w, h, false);
    await endNight(g); await g.frames(50);
    await tapR(g, await P(g, () => geo.pauseRect(E)));
    const d0 = await still(g); await g.frames(240); const d1 = await still(g);
    t.ok(`${w}x${h}: paused during the dawn's reveal, it waits`, (await P(g, () => geo.paused())) && d0 === d1 && JSON.parse(d0).d > 0, d0.slice(0, 120));
    await tapR(g, (await P(g, () => geo.pauseRows(E)))[0]);
    await skip(g); await ready(g);
    const D = await P(g, () => ({ R: geo.dawnRects(E), s: geo.sealRect(E), seal: S.dawn.seal, pb: !!(geo.pauseRect && !geo.paused()) }));
    const all = [D.R.again, D.R.journey, D.s].map((r) => [r.x, r.y, r.x + r.w, r.y + r.h]), over = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    t.ok(`${w}x${h}: again and journey are 44 px, on the screen, clear of the seal and of each other`, [D.R.again, D.R.journey].every((r) => r.w >= 44 && r.h >= 44 && r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h) && !over(all[0], all[2]) && !over(all[1], all[2]) && !over(all[0], all[1]), JSON.stringify(D));
    if (w === 667) { await g.close(); continue; } // the rest once, at 844x390
    // v0.44: the top-left corner holds the feedback card at a won dawn, so the stray touch on the left is lower down
    for (const [x, y] of [[w / 2, h / 2], [w / 2, 60], [w - 40, 30], [40, 150]]) { await g.tap(x, y); await g.frames(2); }
    await g.stroke(200, 200, [[0, 0, 0], [3, 200, 30]]); await g.frames(2);
    t.ok(`${w}x${h}: at dawn, touches and a stroke that are not on a button or the seal do nothing`, await P(g, () => E.sceneName === 'play' && S.over && !S.card), '');
    await tapR(g, D.s); await g.frames(2);
    t.ok(`${w}x${h}: a touch on the seal (${D.seal}) opens the seven seals`, await P(g, () => geo.card()), '');
    await tapR(g, D.R.again); await g.frames(2);
    t.ok(`${w}x${h}: a touch closes them, and does nothing else (even on "again")`, await P(g, () => !geo.card() && S.over && E.sceneName === 'play'), '');
    await tapR(g, D.R.again); await g.frames(2);
    t.ok(`${w}x${h}: "again" starts the night again`, await P(g, () => E.sceneName === 'play' && !S.over && S.clock > S.night.secs - 0.1), '');
    await endNight(g, -80); await g.frames(70); await skip(g); await ready(g);
    await tapR(g, D.R.journey); await g.frames(2);
    t.eq(`${w}x${h}: "journey" goes to the journey`, await P(g, () => E.sceneName), 'journey');
    // 6: the journey's seals open the card for that night, and never start it; the rooftop still does
    await g.frames(20);
    await moonAt(g, 3); const js = await P(g, () => geo.jSeals(3)); // v0.13: night 4's stop brought into view first
    await tapR(g, js); await g.frames(3);
    t.ok(`${w}x${h}: on the journey, a touch on night 4's seals opens the seven seals and does not start the night`, await P(g, () => E.sceneName === 'journey' && geo.jCard() === 4), '');
    await g.down(w / 2, h / 2, 5); await g.frames(40); await g.up(w / 2, h / 2, 5); await g.frames(2); // a long touch closes it too
    t.ok(`${w}x${h}: a touch closes it and stays on the journey`, await P(g, () => E.sceneName === 'journey' && geo.jCard() == null), '');
    await startNight(g, 4); // v0.13: night 4's stop on the road
    t.eq(`${w}x${h}: a touch on the stop still starts it`, await P(g, () => E.sceneName), 'play');
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }
}
