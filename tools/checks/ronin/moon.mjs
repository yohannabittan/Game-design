// v0.11.2, the painted moon: it is the moon on all four nights, in bullet time, at dawn and on the menu, at both phone sizes; a frame draws at
// most one moon image (two only in bullet time's fade), from tints made once and kept; with the painting blocked the code moon is drawn and the night plays.
import { duel, put, S, noLesson, tapShu } from './_kit.mjs';
import { startNight, moonAt } from './_road.mjs';

const mw = (g) => g.ev(() => window.__engine.game.scenes.play.geo.moonWork());
const night = (g, n) => g.ev((n) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); E.save.set('nights', { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'fire', void: 'void' } }, 3: { seals: { fire: 'fire', void: 'void' } } }); P.geo.pickNight(n); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; }, n);

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    await noLesson(g);
    // 1. each night: painted, and once its picture is made a frame draws no moon at all (it is in the world's kept picture)
    const per = [];
    for (const n of [1, 2, 3, 4]) {
      await night(g, n); await g.frames(20);
      const a = await mw(g); await g.frames(10); const b = await mw(g);
      per.push({ n, art: b.art, made: b.made - a.made, md: b.md });
    }
    t.ok(`${w}x${h}: the painted moon on each of the four nights, and a settled frame draws no moon and makes no tint`, per.every((p) => p.art && p.made === 0 && p.md === 0), JSON.stringify(per));

    // 2. bullet time: the fade draws two moon images a frame at most, and makes one tint (the blood moon) at most
    await night(g, 1); await g.frames(10);
    await put(g, { kit: 'slash', dx: 200, tell: 0.1 });
    await S(g, (S) => { S.focus = 1; return 1; }); await g.frames(2);
    const m0 = await mw(g); let most = 0, sawIn = false;
    await tapShu(g); // v0.37: the shuriken is the button
    for (let i = 0; i < 40; i++) { await g.frames(1); const r = await mw(g); most = Math.max(most, r.md); const ph = await S(g, (S) => S.pk && S.pk.ph); if (ph) sawIn = true; }
    const m1 = await mw(g);
    t.ok(`${w}x${h}: bullet time's moon is painted; its fade draws at most two moon images a frame and makes at most one tint`, sawIn && m1.art && most <= 2 && m1.made - m0.made <= 1 && m1.kept <= 6, JSON.stringify({ sawIn, most, made: m1.made - m0.made, kept: m1.kept }));

    // 3. dawn: the moon behind the character is painted; as the view rises at most one moon is drawn a frame, and the tints kept stay few
    await night(g, 4);
    await S(g, (S) => { S.bal = -80; S.kills = 7; S.disarms = 5; return 1; }); await g.frames(60);
    await S(g, (S) => { S.fighters = []; S.clock = 0.01; return 1; });
    let dmost = 0, frames = 0;
    const d0 = await mw(g);
    for (let i = 0; i < 400; i++) { await g.frames(1); const r = await mw(g); dmost = Math.max(dmost, r.md); frames++; const done = await S(g, (S) => S.dawn && S.dawn.t > S.dawn.readyAt + 0.5); if (done) break; }
    const d1 = await mw(g);
    t.ok(`${w}x${h}: dawn's moon is painted, at most one moon image a frame as the view rises, a tint for each eighth of colour it passes (not one a frame)`, d1.art && dmost <= 1 && d1.made - d0.made <= 16 && d1.made - d0.made < frames / 4 && d1.kept <= 6, JSON.stringify({ dmost, made: d1.made - d0.made, frames, kept: d1.kept }));
  }

  // 4. the painting blocked: the code moon, and the night plays (as look.mjs's shuriken)
  const b = await duel(t, {});
  await b.page.route('**/assets/moon.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' }));
  await b.page.reload(); await b.page.waitForFunction(() => !!window.__engine);
  for (let i = 0; i < 100 && !(await b.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) { await new Promise((r) => setTimeout(r, 30)); await b.frames(1); }
  const cc = await b.ev(() => ({ x: window.__engine.w / 2, y: window.__engine.h / 2 })); await b.tap(cc.x, cc.y); await b.frames(10); await startNight(b, await b.ev(() => window.__engine.game.scenes.journey.last)); // v0.13: the stop he stands at on the road
  await b.frames(10);
  const bs = await b.ev(() => ({ moon: window.__engine.game.scenes.play.geo.moonWork(), play: window.__engine.scene === window.__engine.game.scenes.play }));
  t.ok('with the moon\'s painting blocked, the code moon is drawn and the night begins', bs.moon.bad && !bs.moon.art && bs.play, JSON.stringify(bs));
}
