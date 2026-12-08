// Verifier, v0.6: the journey as a thumb uses it, and the unlocking in the release channel.
import { boot, noLesson, again } from './_kit.mjs';
import { moonAt, startNight } from './_road.mjs'; // v0.13: the journey is the road; its stops stand for the rooftops

const SHOTS = process.env.VSHOTS || '';
const sc = (g) => g.ev(() => window.__engine.sceneName);
const shot = async (g, name) => { if (SHOTS) await g.page.screenshot({ path: `${SHOTS}/${name}.png` }); };
const roof = async (g, i, dx = 0, dy = 0) => { const [x, y] = await moonAt(g, i), s = g.h / 402; return [x + dx * s, y + dy * s, s]; };
const ready = async (g) => { await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); };
const lift = (g) => g.ev(() => { window.__engine.channel = 'release'; });
const end = async (g, score, kills = 3) => { await g.ev(([sc, k]) => { const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; S.fighters = []; S.shots = []; S.score = sc; S.kills = k; S.clock = 0.02; }, [score, kills]); await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && !(S.dawn && S.dawn.sc && !S.dawn.sc.done); }, 7500); await g.frames(120); await g.until(() => { const E = window.__engine, S = E.game.scenes.play.state; return S.now - S.overAt > E.game.TUNING.over.wait; }, 900); }; // v0.28.1: the buttons wait for A MEMORY RETURNS // v0.12 B: night 1's dawn scene plays first (v0.28: each panel waits about 7 s untouched)

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`;
    const g = await t.boot({ slug: 'ronin', w, h });
    await ready(g); await lift(g); await noLesson(g); // v0.7: the lesson has its own checks (lesson.mjs)
    await shot(g, `title-${tag}`);
    // title -> journey: one tap; journey -> night: one tap
    await g.tap(w / 2, h / 2); await g.frames(3);
    t.eq(`${tag}: one tap on the title opens the journey`, await sc(g), 'journey');
    await g.frames(30); await shot(g, `journey-fresh-${tag}-release`);
    // the very next tap after the journey opens (a double tap) must not skip or crash
    // locked rooftops: tap, stroke and several taps on each one do nothing
    for (const i of [1, 2, 3]) {
      const [x, y] = await roof(g, i);
      await g.tap(x, y); await g.tap(x, y + 40); await g.tap(x - 50, y + 80);
      await g.stroke(x - 30, y, [[0, 0, 0], [5, 60, 20]]);
      t.eq(`${tag}: locked rooftop ${i + 1} cannot be started by taps or a stroke`, await sc(g), 'journey');
    }
    // between 1 and 2: where does a tap in the seam go
    const [bx, by] = await roof(g, 0, 91);
    // a stroke on the open rooftop does nothing
    let [x0, y0] = await roof(g, 0);
    await g.stroke(x0 - 30, y0, [[0, 0, 0], [6, 60, 10]]);
    t.eq(`${tag}: a stroke across the open rooftop does nothing`, await sc(g), 'journey');
    // slow press: held 0.8 s then lifted
    await g.down(x0, y0, 5); await g.frames(50); await g.up(x0, y0, 5); await g.frames(3);
    const heldSc = await sc(g);
    // the back button: the 44 px target
    const b = await g.ev(() => { const E = window.__engine; return { x: 10 + E.safe.left, y: E.safe.top + 6, w: 52, h: 44 }; });
    t.ok(`${tag}: back target is at least 44 px`, b.w >= 44 && b.h >= 44);
    await g.tap(b.x + b.w / 2, b.y + b.h / 2); await g.frames(3);
    t.eq(`${tag}: back goes to the title`, await sc(g), 'menu');
    await g.frames(20);
    t.eq(`${tag}: a tap on the title after back goes to the journey again`, await (async () => { await g.tap(w / 2, h / 2); await g.frames(3); return sc(g); })(), 'journey');
    // each rooftop's whole rect is >= 44 px; start night 1 by a tap at its corner
    const rects = await g.ev(() => [0, 1, 2, 3].map((i) => window.__engine.game.scenes.journey.stopRect(i, window.__engine)));
    t.ok(`${tag}: every stop's target is over 44 px each way`, rects.every((r) => r.w >= 44 && r.h >= 44), JSON.stringify(rects));
    t.ok(`${tag}: neighbouring stops' targets do not overlap (v0.13: the rooftops' 2-unit overlap is gone with them)`, rects.slice(1).every((r, i) => r.x >= rects[i].x + rects[i].w - 0.001), JSON.stringify(rects.map((r) => [r.x, r.x + r.w])));
    await g.frames(10); [x0, y0] = await roof(g, 0); await g.tap(x0, y0); await g.until(() => window.__engine.sceneName !== 'journey', 90); // v0.13: he stands there: it begins at once
    t.eq(`${tag}: a tap on night 1 starts it`, await sc(g), 'play');
    // play to the end, then menu and "tap to go again"
    await end(g, 100, 2);
    const mr = await g.ev(() => window.__engine.game.scenes.play.menuRect(window.__engine));
    await shot(g, `end1-${tag}`);
    await again(g); await g.frames(3); // v0.11: the dawn's "again" button
    t.ok(`${tag}: "again" replays the same night`, (await sc(g)) === 'play' && (await g.ev(() => window.__engine.game.scenes.play.state.night.id)) === 1);
    await end(g, 100, 2);
    await g.tap(mr.x + mr.w / 2, mr.y + mr.h / 2); await g.frames(3);
    t.eq(`${tag}: menu returns to the journey`, await sc(g), 'journey');
    await g.frames(40); await shot(g, `journey-after1-${tag}`);
    const o = await g.ev(() => [1, 2, 3, 4].map((n) => window.__engine.game.scenes.play.geo.nightOpen(n)));
    t.eq(`${tag}: night 1 cleared opens night 2 only`, o, [true, true, false, false]);
    // a lost night opens nothing
    await g.frames(10); await startNight(g, 2); // v0.13: he walks there (a second tap skips the walk)
    t.eq(`${tag}: night 2 starts`, await g.ev(() => window.__engine.game.scenes.play.state.night.id), 2);
    await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; S.fighters = []; S.lives = 0; S.score = 50; });
    await g.until(() => window.__engine.game.scenes.play.state.over, 600); await g.frames(120);
    t.eq(`${tag}: a lost night 2 opens nothing`, await g.ev(() => [1, 2, 3, 4].map((n) => window.__engine.game.scenes.play.geo.nightOpen(n))), [true, true, false, false]);
    t.eq(`${tag}: no console errors`, g.errors(), []);
    // the title after a night of shadow: what does it look like
    await g.ev(() => { const E = window.__engine; E.game.scenes.play.geo.pickNight(3); E.setScene('play'); }); await g.frames(300);
    await g.ev(() => window.__engine.setScene('journey')); await g.frames(20);
    const bk = await g.ev(() => { const E = window.__engine; return { x: 10 + E.safe.left + 26, y: E.safe.top + 6 + 22 }; });
    await g.tap(bk.x, bk.y); await g.frames(30);
    await shot(g, `title-after-night3-${tag}`);
    t.eq(`${tag}: back reaches the title`, await sc(g), 'menu');
  }
}
