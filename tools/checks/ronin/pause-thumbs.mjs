// v0.11 B verifier: pause under careless thumbs. Literals only.
import { duel, put, S, tapShu } from './_kit.mjs';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
const snap = (g) => P(g, () => JSON.stringify({ now: S.now, clock: S.clock, f: S.fighters.map((e) => [e.id, e.x, e.y, e.state, e.st]), k: S.shots.map((k) => [k.x, k.y]), pk: S.pk && [S.pk.ph, S.pk.t], hs: S.hs, bal: S.bal, inc: S.clock }));
const hide = (g, v) => P(g, () => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => arg }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (arg ? 'hidden' : 'visible') }); if (arg) document.dispatchEvent(new Event('visibilitychange')); return 1; }, v);

export default async function (t) {
  const g = await duel(t, { lean: true, waves: true });
  await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.setScene('play'); E.game.scenes.play.state.inv = 1e9; });
  await g.frames(200);
  const r = await P(g, () => geo.pauseRect(E)), rows = () => P(g, () => geo.pauseRows(E));
  const paused = () => P(g, () => geo.paused());
  // a stroke that begins left of the button and passes over it: not a pause
  let id0 = await P(g, () => S.strokeId);
  await g.stroke(r.x - 60, r.y + 20, [[0, 0, 0], [6, 120, 0]]); await g.frames(2);
  t.ok('a stroke passing over the button does not pause', !(await paused()), '');
  // begins on the button, leaves: a stroke, not a pause
  await g.down(...mid(r), 5); await g.frames(1); await g.move(r.x - 80, r.y + 40, 5); await g.frames(1); await g.up(r.x - 80, r.y + 40, 5); await g.frames(2);
  t.ok('a stroke begun on the button does not pause (v0.17: the button pauses on a tap, so a slash begun there is a slash)', !(await paused()), '');
  await g.tap(...mid(r)); await g.frames(2);
  t.ok('a tap on the button pauses', await paused(), '');
  const a = await snap(g); await g.frames(120); t.ok('still frozen', a === (await snap(g)), '');
  // pause twice: tap where the button was while paused
  await g.tap(...mid(r)); await g.frames(2);
  t.ok('tapping the button position while paused does nothing', await paused(), '');
  // down on resume, lift on again: nothing
  const R = await rows(); await g.down(...mid(R[0]), 6); await g.move(...mid(R[1]), 6); await g.up(...mid(R[1]), 6); await g.frames(2);
  t.ok('down on resume, lift on again: no choice', await paused(), '');
  // rapid pause/resume x10
  await g.tap(...mid(R[0])); await g.frames(1);
  for (let i = 0; i < 10; i++) { await g.tap(...mid(r)); await g.tap(...mid(R[0])); }
  t.ok('rapid pause/resume ends running', !(await paused()), '');
  // full shuriken, tap the button: not bullet time
  await P(g, () => { S.focus = 1; return 1; }); await g.tap(...mid(r)); await g.frames(2);
  t.ok('button tap with full shuriken: paused, no bullet time', (await paused()) && !(await P(g, () => !!S.pk)), '');
  await g.tap(...mid(R[0])); await g.frames(1);
  t.ok('resume (tap on resume) with full shuriken starts no bullet time', !(await P(g, () => !!S.pk)), '');
  // hide while running, while paused, resume after
  await hide(g, true); await g.frames(5);
  t.ok('hidden pauses', await paused(), '');
  const h0 = await snap(g); await g.frames(300); await hide(g, true);
  t.ok('hidden again while paused: still the same pause', h0 === (await snap(g)) && (await paused()), '');
  await hide(g, false); await g.tap(...mid(R[0])); await g.frames(1);
  t.ok('resume after hidden', !(await paused()), '');
  // bullet time phases, pause at each
  await g.close();
  const b = await duel(t, {});
  for (const ph of ['in', 'draw', 'zip', 'rest', 'fall']) {
    const id = await put(b, { kit: 'throw', dx: 150 }); void id;
    await P(b, () => { S.focus = 1; S.inv = 1e9; return 1; });
    await tapShu(b); await b.frames(1); // v0.37: the shuriken is the button
    let ok = await P(b, () => !!S.pk);
    if (!ok) { t.ok('bt started for ' + ph, false, ''); continue; }
    if (ph !== 'in') {
      if (ph === 'draw') await b.until(() => window.__engine.game.scenes.play.state.pk.ph === 'draw', 60);
      else { await b.until(() => window.__engine.game.scenes.play.state.pk.ph === 'draw', 60); await P(b, () => { S.pk.t = S.pk.limit; return 1; }); await b.until((p) => !window.__engine.game.scenes.play.state.pk || window.__engine.game.scenes.play.state.pk.ph === p, 200, ph); }
    }
    const here = await P(b, () => S.pk && S.pk.ph);
    const rr = await P(b, () => geo.pauseRect(E));
    await b.tap(...mid(rr)); await b.frames(1);
    const s0 = await snap(b); await b.frames(200); const s1 = await snap(b);
    const Rb = await P(b, () => geo.pauseRows(E)); await b.tap(...mid(Rb[0])); await b.frames(3);
    t.ok(`bullet time ${ph} (was ${here}): frozen, resumes`, s0 === s1 && !(await P(b, () => geo.paused())), s0.slice(0, 120));
    await b.until(() => !window.__engine.game.scenes.play.state.pk, 600); await b.frames(60);
  }
  // pause then again: clean night
  await b.tap(...mid(await P(b, () => geo.pauseRect(E)))); const Rr = await P(b, () => geo.pauseRows(E));
  await b.tap(...mid(Rr[1])); await b.frames(2);
  const c = await P(b, () => ({ f: S.fighters.length, k: S.shots.length, tr: S.trail.length, kills: S.kills, clock: S.clock, secs: S.night.secs, pk: !!S.pk, focus: S.focus, pa: geo.paused(), bal: S.bal, burnt: window.__engine.game.scenes.play.geo.incense && 0 }));
  t.ok('again: clean night', c.f === 0 && c.k === 0 && c.tr === 0 && c.kills === 0 && !c.pk && !c.pa && c.clock > c.secs - 0.1, JSON.stringify(c));
  // dawn: pause during reveal, hide at dawn
  await P(b, () => { S.bal = 80; S.deep = { fire: 3, void: 3 }; S.fighters = []; S.shots = []; S.waves = []; S.pending = []; S.clock = 0.01; return 1; });
  await b.until(() => window.__engine.game.scenes.play.state.over, 200); await b.frames(30);
  const rn = await P(b, () => ({ res: E.ledger.entries.filter((e) => e.k === 'result').length, nights: JSON.stringify(E.save.get('nights', {})) }));
  await b.tap(...mid(await P(b, () => geo.pauseRect(E)))); const Rd = await P(b, () => geo.pauseRows(E));
  t.ok('dawn reveal: pausable', await P(b, () => geo.paused()), '');
  await b.tap(...mid(Rd[2])); await b.frames(3);
  const rn2 = await P(b, () => ({ sc: E.sceneName, res: E.ledger.entries.filter((e) => e.k === 'result').length, nights: JSON.stringify(E.save.get('nights', {})) }));
  t.ok('dawn reveal paused then journey: result already written, once', rn2.sc === 'journey' && rn2.res === rn.res, JSON.stringify([rn, rn2]).slice(0, 300));
  // journey: hide does nothing bad; tap roof with card open
  await hide(b, true); await b.frames(5); await hide(b, false);
  t.ok('hide on journey fine', (await P(b, () => E.sceneName)) === 'journey', '');
  await b.frames(30);
  const js = await P(b, () => geo.jSeals(3)); await b.tap(...mid(js)); await b.frames(2);
  const roof = await b.ev(() => { const E = window.__engine, s = Math.min(E.w / 874, E.h / 402); return [668 * s + (E.w - 874 * s) / 2, (184 - 98) * s + (E.h - 402 * s) / 2]; });
  await b.tap(...roof); await b.frames(60);
  t.ok('journey: tap on the rooftop while the card is open only closes it', await P(b, () => E.sceneName === 'journey' && !geo.jCard()), await P(b, () => E.sceneName));
  t.eq('no console errors besides the harness\'s missing service worker', b.errors().filter((e) => !/reading 'update'/.test(e)), []);
  await b.close();
}
