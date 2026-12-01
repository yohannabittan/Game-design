// v0.11 B (prd-v0.11.md, B. Acceptance 1 to 4): the pause button top right, in the safe area and clear of the HUD; a touch on it pauses and is
// never a stroke or the bullet-time tap; paused, nothing moves (in the fight and in bullet time) and resume carries on with no jump; a stroke in
// hand ends cleanly; "again" and "journey" write nothing; the page hidden pauses. The dawn and the journey: seals.mjs.
import { boot, put } from './_kit.mjs';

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
const ready = (g) => g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.now - S.overAt > window.__engine.game.TUNING.over.wait + 0.35; }, 1500);

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await night(t, w, h);
    await g.frames(180); // three seconds in: fighters on the roof
    // 1: where it is, and a touch on it
    const L = await P(g, () => { const r = geo.pauseRect(E), q = geo.incense(), a = geo.toScreen(q.x0 - 12, q.y - 8), b = geo.toScreen(q.x0 + 160 + 12, q.y + 8), hud = P.view.hud, hl = geo.toScreen(hud.l, hud.t), sh = geo.toScreen(hud.l + 28 + 40, hud.t + 66 + 40); return { r, inc: [a.x, a.y, b.x, b.y], left: [0, 0, sh.x, sh.y], safe: E.safe, w: E.w, h: E.h }; });
    const R = [L.r.x, L.r.y, L.r.x + L.r.w, L.r.y + L.r.h], over = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    t.ok(`${w}x${h}: the pause button is 44 px, top right, inside the safe area`, L.r.w >= 44 && L.r.h >= 44 && L.r.y >= L.safe.top && R[2] <= L.w - L.safe.right && L.r.x > L.w * 0.8, JSON.stringify(L.r));
    t.ok(`${w}x${h}: it covers neither the incense nor the hearts and the shuriken`, !over(R, L.inc) && !over(R, L.left), JSON.stringify(L));
    await P(g, () => { S.focus = 1; return 1; });
    const id0 = await P(g, () => S.strokeId);
    await tapR(g, L.r); await g.frames(1);
    const a = await P(g, () => ({ paused: geo.paused(), id: S.strokeId, pk: !!S.pk, down: S.down }));
    t.ok(`${w}x${h}: a touch on it pauses; it is not a stroke and not the bullet-time tap`, a.paused && a.id === id0 && !a.pk && !a.down, JSON.stringify(a));
    // 2: ten seconds paused, then resume: nothing moved, and no jump
    const s0 = await still(g); await g.frames(w === 844 ? 600 : 180); const s1 = await still(g);
    t.ok(`${w}x${h}: ten seconds paused: the clock, every fighter and every kunai are where they were`, s0 === s1 && JSON.parse(s0).f.length > 0, s0.slice(0, 200));
    const n0 = JSON.parse(s1).now;
    await tapR(g, (await P(g, () => geo.pauseRows(E)))[0]); // the lift resumes, and one frame is stepped after it
    const n1 = await P(g, () => ({ now: S.now, p: geo.paused() }));
    t.ok(`${w}x${h}: resume carries on, one frame later (no jump in time)`, !n1.p && Math.abs(n1.now - n0 - 1 / 60) < 1e-9, JSON.stringify({ n0, n1 }));
    await g.close();
  }
  // a stroke in hand when the pause is touched with another thumb: the stroke ends there, its lift does nothing; after resume strokes work
  {
    const g = await night(t, 844, 390, false);
    const r = await P(g, () => geo.pauseRect(E));
    await P(g, () => { S.focus = 1; return 1; }); await put(g, { kit: 'slash', dx: 200 });
    await g.down(300, 200, 3); await g.frames(1); await g.move(330, 210, 3); await g.frames(1);
    await g.down(...mid(r), 4); await g.frames(2); await g.up(...mid(r), 4); await g.frames(1);
    await g.move(360, 220, 3); await g.frames(1); await g.up(360, 220, 3); await g.frames(5);
    const a = await P(g, () => ({ p: geo.paused(), down: S.down, pk: !!S.pk, pid: S.pid }));
    t.ok('a stroke in hand ends when the pause is touched; moving and lifting that thumb while paused does nothing', a.p && !a.down && !a.pk && a.pid == null, JSON.stringify(a));
    await g.tap(20, 380); await g.frames(3);
    t.ok('a touch beside the three choices leaves it paused', await P(g, () => geo.paused()), '');
    await tapR(g, (await P(g, () => geo.pauseRows(E)))[0]); await g.frames(2);
    const id0 = await P(g, () => S.strokeId); await g.stroke(300, 150, [[0, 0, 0], [4, 120, 60]]); await g.frames(2);
    t.ok('after resume a stroke is a stroke', (await P(g, () => S.strokeId)) === id0 + 1 && !(await P(g, () => geo.paused())), '');
    // paused in bullet time
    await P(g, () => { S.focus = 1; return 1; }); await g.tap(300, 150); await g.frames(20);
    const inBT = await P(g, () => !!S.pk);
    await tapR(g, r); const b0 = await still(g); await g.frames(240); const b1 = await still(g);
    t.ok('paused in bullet time: ten seconds and nothing moved, bullet time\'s own clock included', inBT && b0 === b1 && JSON.parse(b0).pk, b0.slice(0, 160));
    await tapR(g, (await P(g, () => geo.pauseRows(E)))[0]); await g.frames(1);
    t.ok('resumed, bullet time carries on', await P(g, () => !!S.pk && !geo.paused()), '');
    await g.close();
  }
  // 3: again and journey write nothing; 4: the page hidden pauses
  {
    const g = await night(t, 844, 390);
    await g.frames(60);
    const before = { r: await results(g), n: await P(g, () => JSON.stringify(E.save.get('nights', {}))) };
    await P(g, () => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); return 1; });
    const h0 = await still(g); await g.frames(120); const h1 = await still(g);
    t.ok('the page hidden during a night pauses it; nothing advances', (await P(g, () => geo.paused())) && h0 === h1, '');
    await P(g, () => { delete document.hidden; delete document.visibilityState; return 1; }); await g.frames(10); // back (the page's own 'visible' handler asks the stubbed service worker for an update, which the harness has not got)
    t.ok('coming back shows the pause', await P(g, () => geo.paused()), '');
    const rows = await P(g, () => geo.pauseRows(E));
    await tapR(g, rows[1]); await g.frames(2);
    const a = await P(g, () => ({ sc: E.sceneName, clock: S.clock, secs: S.night.secs, p: geo.paused(), f: S.fighters.length, inc: geo.incense() && geo.incense().len }));
    t.ok('"again" restarts the night clean', a.sc === 'play' && a.clock > a.secs - 0.1 && !a.p && a.f === 0, JSON.stringify(a));
    await g.frames(60); await tapR(g, await P(g, () => geo.pauseRect(E))); await tapR(g, rows[2]); await g.frames(2);
    t.eq('"journey" returns to the journey', await P(g, () => E.sceneName), 'journey');
    const after = { r: await results(g), n: await P(g, () => JSON.stringify(E.save.get('nights', {}))) };
    t.ok('neither writes a result line, a seal or a best', after.r === before.r && after.n === before.n, JSON.stringify({ before, after }));
    await g.close();
  }
}
