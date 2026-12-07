// The night (PRD 15.1, 15.11, 15.12): the scene fills the screen at both phone sizes with the HUD inside the safe area; nothing strikes
// without being seen first and showing a tell; 60 seconds or three hearts end the run; "again" retries (v0.11); the best survives a reload;
// v0.1's save starts fresh.
import { duel, put, boot, S, again } from './_kit.mjs';

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h, waves: true });
    // the scene reaches every edge: the left and right walls, and the roof tiles in the bottom corners, not the engine's background
    await g.frames(3);
    const px = await g.ev(() => { const c = document.querySelector('canvas'), x = c.getContext('2d'), W = c.width, H = c.height, at = (a, b) => Array.from(x.getImageData(Math.round(a), Math.round(b), 1, 1).data.slice(0, 3)); return [at(1, H * 0.6), at(W - 2, H * 0.6), at(1, H - 2), at(W - 2, H - 2), at(W / 2, 1)]; });
    t.ok(`${w}x${h}: the scene is drawn out to every edge`, px.every((p) => p.join() !== '10,7,9'), JSON.stringify(px));
    // the HUD inside the insets of a notched phone (47 px each side, 21 below)
    const hud = await g.ev(() => { const E = window.__engine, r = document.documentElement.style; r.setProperty('--sal', '47px'); r.setProperty('--sar', '47px'); r.setProperty('--sab', '21px'); E.resize(); return true; });
    await g.frames(2);
    const v = await g.ev(() => { const P = window.__engine.game.scenes.play, V = P.view, E = window.__engine; return { l: V.hud.l * V.s + V.ox, r: V.hud.r * V.s + V.ox, t: V.hud.t * V.s + V.oy, w: E.w }; });
    t.ok(`${w}x${h}: hearts, shuriken and score sit inside the left and right insets`, hud && v.l >= 47 + 9 && v.r <= v.w - 47 - 9, JSON.stringify(v));
    await g.ev(() => { const r = document.documentElement.style; ['--sal', '--sar', '--sab'].forEach((k) => r.removeProperty(k)); window.__engine.resize(); return true; });
    // a whole night with nobody cutting: every fighter is on screen a while before his tell, and every blow comes after a full tell
    await g.ev(() => {
      const E = window.__engine, P = E.game.scenes.play, T = E.game.TUNING, log = window.__log = { seen: {}, tell: {}, bad: [], tells: 0, strikes: 0 };
      const raf = window.requestAnimationFrame;
      const f = () => {
        const S = P.state;
        if (S && !S.over) for (const e of S.fighters) {
          const x = (e.x - 0) * P.view.s + P.view.ox, on = x > -10 && x < E.w + 10;
          if (on && log.seen[e.id] == null) log.seen[e.id] = S.now;
          if (e.state === 'tell' && log.tell[e.id] == null) { log.tell[e.id] = S.now; log.tells++; if (log.seen[e.id] == null || S.now - log.seen[e.id] < 0.5) log.bad.push(`${e.kit} ${e.id} told after ${log.seen[e.id] == null ? 'never seen' : (S.now - log.seen[e.id]).toFixed(2)}`); }
          if ((e.state === 'strike' || e.state === 'fly') && log.tell[e.id] != null) { log.strikes++; const wind = T.attacks[e.atk].wind; if (S.now - log.tell[e.id] < wind * 0.95) log.bad.push(`${e.kit} ${e.id} struck after a ${(S.now - log.tell[e.id]).toFixed(2)} s tell`); log.tell[e.id] = null; }
          if (e.state !== 'tell' && e.state !== 'strike' && e.state !== 'fly') log.tell[e.id] = null;
        }
        raf(f);
      };
      raf(f);
      P.state.inv = 0;
      return true;
    });
    await g.until(() => window.__engine.game.scenes.play.state.over, 4000);
    const log = await g.ev(() => ({ bad: window.__log.bad, tells: window.__log.tells, strikes: window.__log.strikes, lives: window.__engine.game.scenes.play.state.lives }));
    t.ok(`${w}x${h}: nothing strikes without being seen first and a full tell`, log.bad.length === 0 && log.strikes > 2, JSON.stringify(log));
    t.eq(`${w}x${h}: three hearts lost ends the run`, log.lives, 0);
    // "again" retries (v0.11), but not in the first moment (a stroke in flight doesn't retry by accident)
    await g.tap(w / 2, h / 2);
    t.ok(`${w}x${h}: a tap at once does not retry`, await g.ev(() => window.__engine.game.scenes.play.state.over));
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.now - S.overAt > window.__engine.game.TUNING.over.wait; }, 900); await again(g); // v0.4 B: once the ending has played; v0.11: on "again"
    const fresh = await S(g, (S) => ({ over: S.over, score: S.score, lives: S.lives, clock: S.clock, scene: window.__engine.sceneName }));
    t.ok(`${w}x${h}: "again" starts a fresh night`, !fresh.over && fresh.lives === 3 && fresh.clock > 59 && fresh.scene === 'play', JSON.stringify(fresh));
  }

  // 60 seconds end it, the best is saved and survives a reload; v0.1's save starts fresh
  const g = await duel(t, {});
  const id = await put(g, { kit: 'throw', dx: 160 });
  await S(g, (S) => { S.score = 123; S.clock = 0.1; return true; });
  await g.frames(12);
  t.ok('the clock out with a fighter on the roof: the night waits for him (v0.4 B)', !(await S(g, (S) => S.over)));
  await S(g, (S) => { S.fighters = []; return true; }); await g.frames(2);
  const end = await S(g, (S) => ({ over: S.over, best: S.best, lives: S.lives }));
  t.ok('the clock out and the roof clear end the night with lives left', end.over && end.lives === 3, JSON.stringify(end));
  const stored = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
  t.ok('the best is written through the save (v0.6: per night, night 4 here)', stored.__v === 10 && stored.data.nights[4].best === 123, JSON.stringify(stored));
  const g2 = await boot({ slug: 'ronin', w: 844, h: 390, raw: stored });
  t.eq('the best survives a reload', await g2.ev(() => window.__engine.save.get('nights', {})[4].best), 123);
  await g2.ev(() => window.__engine.setScene('play')); await g2.frames(2);
  t.eq('and shows in play', await S(g2, (S) => S.best), 123);
  t.eq('no console errors after the reload', g2.errors(), []);
  await g2.close();
  const g3 = await boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 1, data: { bestChain: 7, bestTime: 41.2 } } });
  const d3 = await g3.ev(() => ({ ...window.__engine.save.data }));
  t.ok("v0.1's best chain and best time are dropped", d3.bestChain === undefined && d3.bestTime === undefined && !d3.best, JSON.stringify(d3));
  await g3.close();
  void id;
}
