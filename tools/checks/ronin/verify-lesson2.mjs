// v0.10.1 verifier: the lesson's parry step (the thrower) never waits for something that cannot happen.
import { menuReady, toNight1, shot, cutShotAt, man, cutBody } from './_lesson-kit.mjs';

const lesson = (g) => g.ev(() => window.__engine.game.scenes.play.geo.lesson());
const go = (g, i) => g.ev((i) => window.__engine.game.scenes.play.geo.lessonGo(i), i);
const start = async (t) => { const g = await t.boot({ slug: 'ronin', w: 667, h: 375 }); await menuReady(g); await toNight1(g); await g.frames(30); return g; };

export default async function (t) {
  const g = await start(t);
  // 1. a player who cuts the kunai once and then does nothing is moved on after three misses, with three hearts and no harm
  await go(g, 3); await g.until(() => window.__engine.game.scenes.play.state.lesson.f.held, 300);
  await cutShotAt(g, await shot(g)); await g.frames(3);
  t.eq('the cut kunai gives the slower throw', (await lesson(g)).sub, 'full');
  t.ok('three misses move the lesson on to lesson 5', await g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return l && l.i === 4; }, 1500), '');
  t.eq('a kunai that lands costs no heart', await g.ev(() => window.__engine.game.scenes.play.state.lives), 3);
  // 2. a player who never strokes: a ring leads the eye after a wait, the kunai is let go after a longer one, and night 1 comes without skip
  await go(g, 3); await g.until(() => window.__engine.game.scenes.play.state.lesson.f.held, 300);
  const moved = await g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return !l || l.i !== 3; }, 3000);
  t.ok('a player who never parries moves on from lesson 4 without skip', moved, 'idle: still waiting');
  // 2b. one who only ever cuts the thrower: the kunai is let go after three wrong strokes
  await go(g, 3); await g.until(() => window.__engine.game.scenes.play.state.lesson.f.held, 300);
  let letGo = false;
  for (let n = 0; n < 6 && !letGo; n++) {
    const m = await man(g); if (m) await cutBody(g, m);
    await g.frames(40);
    letGo = await g.ev(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return !l || l.i !== 3 || l.sub === 'full'; });
  }
  t.ok('three cuts at the thrower let the kunai go', letGo, '');
  t.ok('and the lesson reaches lesson 5 without skip', await g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return !l || l.i >= 4; }, 3000), '');
  // 3. skip from the held phase leaves a clean night
  const r = await g.ev(() => window.__engine.game.scenes.play.geo.lessonSkip(window.__engine)); await g.tapRect(r); await g.frames(60);
  const n = await g.ev(() => { const S = window.__engine.game.scenes.play.state; return { lesson: !!S.lesson, lives: S.lives, ts: S.ts, shots: S.shots.length, held: S.fighters.filter((f) => f.held || f.noHand).length, done: window.__engine.save.get('lessonDone', false) }; });
  t.eq('skip from lesson 4 starts night 1 clean and saves lessonDone', n, { lesson: false, lives: 3, ts: 1, shots: 0, held: 0, done: true });
}
