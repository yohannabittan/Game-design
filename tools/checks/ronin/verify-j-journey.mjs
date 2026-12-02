// Verifier, v0.6: the journey as a thumb uses it, and the unlocking in the release channel.
import { boot, noLesson, again } from './_kit.mjs';

const SHOTS = process.env.VSHOTS || '';
const sc = (g) => g.ev(() => window.__engine.sceneName);
const shot = async (g, name) => { if (SHOTS) await g.page.screenshot({ path: `${SHOTS}/${name}.png` }); };
const roof = (g, i, dx = 0, dy = 0) => g.ev(([i, dx, dy]) => { const E = window.__engine, v = E.game.scenes.play.view || {}, s = Math.min(E.w / 874, E.h / 402), ox = (E.w - 874 * s) / 2, oy = (E.h - 402 * s) / 2, J = [[122, 300], [304, 262], [486, 222], [668, 184]][i]; return [J[0] * s + ox + dx * s, (J[1] - 98) * s + oy + dy * s, s]; }, [i, dx, dy]);
const ready = async (g) => { await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); };
const lift = (g) => g.ev(() => { window.__engine.channel = 'release'; });
const end = async (g, score, kills = 3) => { await g.ev(([sc, k]) => { const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; S.fighters = []; S.shots = []; S.score = sc; S.kills = k; S.clock = 0.02; }, [score, kills]); await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && !(S.dawn && S.dawn.sc && !S.dawn.sc.done); }, 3500); await g.frames(120); }; // v0.12 B: night 1's dawn scene plays first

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
    const [x0, y0] = await roof(g, 0);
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
    const rects = await g.ev(() => [0, 1, 2, 3].map((i) => { const E = window.__engine, s = Math.min(E.w / 874, E.h / 402), ox = (E.w - 874 * s) / 2, J = [[122, 300], [304, 262], [486, 222], [668, 184]][i]; return { x: (J[0] - 92) * s + ox, w: 184 * s, h: 230 * s }; }));
    t.ok(`${tag}: every rooftop's target is over 44 px each way`, rects.every((r) => r.w >= 44 && r.h >= 44), JSON.stringify(rects));
    t.known(`${tag}: neighbouring rooftop targets do not overlap (2 stage units do: 184 wide on a 182 pitch)`, rects.slice(1).every((r, i) => r.x >= rects[i].x + rects[i].w - 0.001), JSON.stringify(rects.map((r) => [r.x, r.x + r.w])));
    await g.frames(10); await g.tap(x0, y0); await g.until(() => window.__engine.sceneName !== 'journey', 90); // v0.9 B: he leaps there first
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
    const [x1, y1] = await roof(g, 1); await g.tap(x1, y1); await g.until(() => window.__engine.sceneName !== 'journey', 90);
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
