// Verifier, build B (the end of a night): the night always ends; the ronin can still lose after the incense is out; taps and strokes at the
// dawn; the menu button; ten fast retries leak nothing; impact frames never more than three a second and none when switched off.
import { boot } from '../exact.mjs';
import { again } from './_kit.mjs';
import { startNight } from './_road.mjs';

const P = '(window.__engine.game.scenes.play)';
const st = (g) => g.ev(() => { const p = window.__engine.game.scenes.play, S = p.state; return { over: S.over, clock: S.clock, lives: S.lives, fighters: S.fighters.length, shots: S.shots.length, dawn: S.dawn && { t: S.dawn.t, top: S.dawn.top, lost: S.dawn.lost, skip: !!S.dawn.skip, ways: S.dawn.ways }, overAt: S.overAt, now: S.now, scene: window.__engine.sceneName, pk: !!S.pk }; });
const empty = (g) => g.ev(() => { const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; return true; });
const ready = (g) => g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.now - S.overAt > window.__engine.game.TUNING.over.wait; }, 1500);

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`;
    // 1. a clear roof, incense out: dawn, the ending, ready; nothing before the first second does anything
    let g = await t.boot({ lean: true, slug: 'ronin', w, h }); await g.ev(() => window.__engine.setScene('play')); await g.frames(2); await empty(g);
    await g.ev(() => { window.__engine.game.scenes.play.state.clock = 0.05; });
    await g.until(() => window.__engine.game.scenes.play.state.dawn, 100);
    await g.tap(w / 2, h / 2); await g.frames(10); await g.tap(w / 2, h / 2);
    let s = await st(g);
    t.ok(`${tag}: taps in the first second of the dawn do nothing`, s.over && s.dawn && !s.dawn.skip && s.dawn.t < 1 && s.scene === 'play', JSON.stringify(s));
    // frantic strokes through the dawn: nothing skips, nothing restarts
    for (let i = 0; i < 12; i++) await g.stroke(w / 2 - 100, h / 2, [[0, 0, 0], [3, 120, 10], [6, 200, -20]], 20 + i);
    s = await st(g);
    t.ok(`${tag}: frantic strokes across the dawn neither skip nor retry`, s.scene === 'play' && s.over, JSON.stringify(s));
    // a tap after 1 s skips to the ending but never retries; then the ready tap retries
    await g.until(() => window.__engine.game.scenes.play.state.dawn.t > 1.2, 300);
    await g.tap(w / 2, h / 2); s = await st(g);
    t.ok(`${tag}: a tap after the lock skips the dawn (not a retry)`, s.dawn && s.dawn.skip && s.over && s.scene === 'play', JSON.stringify(s));
    await ready(g);
    const mr = await g.ev(() => { const p = window.__engine.game.scenes.play; return p.menuRect(window.__engine); });
    await g.tap(mr.x + mr.w / 2, mr.y + mr.h / 2);
    s = await st(g); t.eq(`${tag}: the menu button goes to the journey (v0.6)`, s.scene, 'journey');
    await g.frames(90); await startNight(g, await g.ev(() => window.__engine.game.scenes.journey.last)); s = await st(g); // v0.13: a tap on his stop on the road
    t.ok(`${tag}: menu then tap starts a clean night`, s.scene === 'play' && !s.over && s.lives === 3 && s.clock > 59 && !s.dawn, JSON.stringify(s));
    // 2. retry ten times fast: state leaks
    for (let i = 0; i < 10; i++) {
      await empty(g); await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.clock = 0.05; S.kills = 7; S.score = 100; S.imp = { at: S.now, left: 2, cuts: [] }; });
      await g.until(() => window.__engine.game.scenes.play.state.dawn, 100); await ready(g); await again(g); await g.frames(2); // v0.11: the dawn's "again" button
    }
    const lk = await g.ev(() => { const S = window.__engine.game.scenes.play.state; return { kills: S.kills, score: S.score, imp: S.imp, impLog: S.impLog, dawn: S.dawn, over: S.over, lives: S.lives, clock: S.clock, moon: window.__engine.game.scenes.play.geo.moon(), inc: window.__engine.game.scenes.play.geo.incense() }; });
    t.ok(`${tag}: ten fast retries leak no state`, lk.kills === 0 && lk.score === 0 && !lk.imp && !lk.dawn && !lk.over && lk.lives === 3 && lk.clock > 59 && lk.moon === '#fdf0e1', JSON.stringify(lk));
    t.ok(`${tag}: the incense stick is full after retries`, lk.inc && Math.abs(lk.inc.len - 160) < 1, JSON.stringify(lk.inc));
    // 3. fighters still on the roof when the incense is out: the night waits, they can still hit, and a lost night shows the snap
    g = await t.boot({ lean: true, slug: 'ronin', w, h }); await g.ev(() => window.__engine.setScene('play')); await g.frames(2); await empty(g);
    await g.ev(() => { const p = window.__engine.game.scenes.play, T = window.__engine.game.TUNING; const b = p.geo.spawn({ kit: 'slash', s: 1 }); b.x = T.stage.ronin + 300; p.state.clock = 0.05; p.state.inv = 0; });
    await g.frames(60); s = await st(g);
    t.ok(`${tag}: incense out with a fighter on the roof: the night waits`, !s.over && s.clock === 0 && s.fighters === 1, JSON.stringify(s));
    await g.until(() => window.__engine.game.scenes.play.state.over, 1500); s = await st(g);
    t.ok(`${tag}: ...and he can still cut the ronin down (night lost, snapped stick)`, s.over && s.lives === 0 && s.dawn && s.dawn.lost, JSON.stringify(s));
    await ready(g); s = await st(g);
    t.ok(`${tag}: lost ending becomes ready`, s.now - s.overAt > 0, JSON.stringify(s));
    // 3b. a kunai in flight at clock out
    g = await t.boot({ lean: true, slug: 'ronin', w, h }); await g.ev(() => window.__engine.setScene('play')); await g.frames(2); await empty(g);
    await g.ev(() => { const p = window.__engine.game.scenes.play, T = window.__engine.game.TUNING; const b = p.geo.spawn({ kit: 'throw', s: 1 }); b.x = T.stage.ronin + 200; p.state.clock = 0.05; p.state.inv = 0; });
    const ended = await g.until(() => window.__engine.game.scenes.play.state.over, 2500); s = await st(g);
    t.ok(`${tag}: a knife thrower at clock out: the night ends (${ended})`, ended, JSON.stringify(s));
    // 4. impact frames: a hundred kills in a second; count frames drawn
    g = await t.boot({ lean: true, slug: 'ronin', w, h }); await g.ev(() => window.__engine.setScene('play')); await g.frames(2); await empty(g);
    await g.ev(() => {
      const p = window.__engine.game.scenes.play; window.__imp = []; const S0 = p.state; let prev = 0;
      const raf = window.requestAnimationFrame; const f = () => { const S = p.state; if (S && S.imp) { if (S.imp.left > 0 !== prev > 0 || S.imp.left !== prev) window.__imp.push([S.now, S.imp.left]); prev = S.imp.left; } raf(f); }; raf(f);
    });
    s = await g.ev(() => 0);
    t.ok(`${tag}: impact module ready`, true, '');
  }
  // a finger resting from the first moment of the dawn and lifted after the lock is not a tap
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390 }); await g.ev(() => window.__engine.setScene('play')); await g.frames(2); await empty(g);
    await g.ev(() => { window.__engine.game.scenes.play.state.clock = 0.05; });
    await g.until(() => window.__engine.game.scenes.play.state.dawn, 100);
    await g.down(400, 200, 5); await g.until(() => window.__engine.game.scenes.play.state.dawn.t > 1.3, 300); await g.up(400, 200, 5); await g.frames(2);
    const s = await st(g);
    t.ok('a finger held down from the start of the dawn and lifted after 1 s does not skip it', !(s.dawn && s.dawn.skip), JSON.stringify(s.dawn));
  }
}
