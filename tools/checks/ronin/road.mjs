// v0.13, the road (prd-v0.13.md, acceptance 2 to 7), with real taps and drags: every open night from its stop with one tap and the walk, a
// locked stop does nothing, a second tap skips; a drag slides and never starts a night, a tap never slides, the buttons work during and after a
// slide; the moons and seals read at every stop and open the card; each stop's painting once, across a reload, a version-7 save kept; he stands
// at the right stop after a night, from pause, from dawn, after a loss; with the scroll blocked, the rooftops.
import { boot, put } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const AT = [[170, 325], [370, 360], [560, 295], [935, 347]]; // the PRD's ground points (the forest's about x 370); the game's may differ by 15
const R = (g) => P(g, () => J.road());
const sc = (g) => g.ev(() => window.__engine.sceneName);
const k = (h) => h / 402;
// stop i's moon on the screen, from the PRD's point and the scroll as it stands
const moon = async (g, i) => { const r = await R(g); return [(AT[i][0] - r.off) * k(g.h), (AT[i][1] - 98) * k(g.h)]; };
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
const V7 = { __v: 7, data: { lessonDone: true, dawnSeen: true, last: 1, nights: { 1: { best: 1200, seals: { fire: 'sword', void: 'wind' } }, 3: { best: 0, seals: { earth: 'earth' } } } } };
async function open(t, w, h, raw = V7) { const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw }); await ready(g); await g.tap(w / 2, h / 2); await g.frames(30); return g; }
// the night ends: lost (his last heart to a thrower's kunai) or won (the samurai's score); then the dawn's "journey" button
async function endNight(g, won) {
  await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.shots = []; if (arg) { S.score = S.night.samurai; S.clock = 0.02; } else { S.lives = 1; S.inv = 0; } return 1; }, won);
  if (!won) await put(g, { kit: 'throw', dx: 200, tell: 0.95 });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t >= S.dawn.readyAt + 1; }, 3500); await g.frames(10);
  for (let i = 0; i < 3 && (await sc(g)) === 'play'; i++) { const r = await P(g, () => P.menuRect(E)); await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(3); } // the first tap may only finish the ending
}
// a thumb drag across the road: dx screen px over n frames, then held still `hold` frames before the lift (0: let go moving)
const drag = (g, x, y, dx, n = 20, hold = 0) => g.stroke(x, y, hold ? [[0, 0, 0], [n, dx, 0], [n + hold, dx, 0]] : [[0, 0, 0], [n, dx, 0]]);

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`;
    // 2, 5, 6: the whole road walked, at both sizes
    let g = await open(t, w, h);
    let r = await R(g);
    t.ok(`${tag}: the journey is the road, and he stands at night 1's stop`, r.on && !r.bad && r.last === 1 && !r.walk && r.tiles >= 2, JSON.stringify(r));
    t.eq(`${tag}: a version-7 save loads with its nights kept and no painting seen`, await P(g, () => [E.save.get('nights')[1].best, E.save.get('nights')[1].seals.void, E.save.get('roadSeen')]), [1200, 'wind', []]);
    const stops = await g.ev(() => { const E = window.__engine; return [0, 1, 2, 3, 4, 5, 6].map((i) => E.game.scenes.journey.stopRect(i, E)); });
    t.ok(`${tag}: every stop's target is 44 px or more each way, none over another`, stops.every((a, i) => a.w >= 44 && a.h >= 44 && stops.every((b, j) => i === j || !(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h))), JSON.stringify(stops));
    // night 2: one tap, the walk on the road, the scroll keeping him in view, the forest's painting, then the night
    let [x, y] = await moon(g, 1); await g.tap(x, y); await g.frames(1);
    r = await R(g);
    t.ok(`${tag}: a tap on night 2's stop: he walks there (the night has not begun)`, (await sc(g)) === 'journey' && r.walk && r.walk.from === 0 && r.walk.to === 1 && r.walk.past === 'past-road-2', JSON.stringify(r));
    let path = [], inView = true, f = 0;
    while ((await R(g)).walk && f < 400) { await g.frames(6); f += 6; const q = await R(g); if (q.walk) { path.push([q.walk.at.x, q.walk.at.y]); const sx = (q.walk.at.x - q.off) * k(h); if (sx < 0 || sx > w) inView = false; } }
    t.ok(`${tag}: the walk to the forest follows the road from x 170 to x 370, low on the painting, and takes about 2 s`, path.length > 10 && path[0][0] < 240 && path.at(-1)[0] > 340 && path.every(([px, py]) => py > 315 && py < 375) && f >= 90 && f <= 200, JSON.stringify({ f, n: path.length, a: path[0], b: path.at(-1) }));
    t.ok(`${tag}: he stays on the screen all the way`, inView, '');
    r = await R(g);
    t.ok(`${tag}: arrived at the forest the first time: its painting is shown, not yet counted seen (v0.14: that waits for the night)`, (await sc(g)) === 'journey' && r.show && r.show.i === 1 && JSON.stringify(r.seen) === '[]', JSON.stringify(r));
    await g.frames(60);
    t.ok(`${tag}: the painting is on the screen (the panel is made)`, await P(g, () => J.road().show !== null), '');
    t.ok(`${tag}: after about three seconds the painting is over: A MEMORY RETURNS for the forest, and now the painting counts as seen (v0.16)`, await g.until(() => !!window.__engine.game.scenes.journey.mems().note, 200) && (await P(g, () => J.mems().note.key)) === 'forest' && (await sc(g)) === 'journey' && JSON.stringify(await P(g, () => E.save.get('roadSeen'))) === '[2]', '');
    t.ok(`${tag}: about two seconds later night 2 begins on its own`, await g.until(() => window.__engine.sceneName === 'play', 180) && (await P(g, () => S.night.id)) === 2, '');
    // 6: lost, back to the journey from the dawn: at night 2's stop, in view about a third across
    await endNight(g, false);
    r = await R(g);
    const sx2 = (AT[1][0] - r.off) * k(h);
    t.ok(`${tag}: after a lost night 2 and "journey" at dawn, he stands at the forest, in view about a third of the way across`, (await sc(g)) === 'journey' && r.last === 2 && !r.walk && sx2 > w * 0.2 && sx2 < w * 0.5, JSON.stringify({ r, sx2 }));
    // 2: a tap on the stop he stands at begins the night at once; 6: "journey" from pause brings him back there
    await g.frames(30); [x, y] = await moon(g, 1); await g.tap(x, y);
    t.ok(`${tag}: a tap on the stop he stands at begins its night at once`, (await sc(g)) === 'play' && (await P(g, () => S.night.id)) === 2, '');
    await g.frames(30); await g.tapRect(await P(g, () => geo.pauseRect(E))); await g.frames(2); await g.tapRect((await P(g, () => geo.pauseRows(E)))[2]); await g.frames(3);
    r = await R(g);
    t.ok(`${tag}: "journey" from pause: he stands at the forest`, (await sc(g)) === 'journey' && r.last === 2, JSON.stringify(r));
    // 2: a second tap skips the walk; v0.16.1: the pass's painting is still shown (unseen), then the notice, then the night
    await g.frames(30); [x, y] = await moon(g, 2); await g.tap(x, y); await g.frames(20);
    const mid = await R(g); await g.tap(w / 2, h * 0.2); await g.frames(2);
    const sk = await R(g);
    t.ok(`${tag}: v0.16.1: a second tap during the walk to the pass skips the walk but not the painting: it shows, not yet counted seen, the night not begun`, mid.walk && mid.walk.to === 2 && (await sc(g)) === 'journey' && !sk.walk && sk.show && sk.show.i === 2 && sk.last === 3 && JSON.stringify(sk.seen) === '[2]', JSON.stringify({ mid, sk }));
    await g.tap(w / 2, h * 0.2); await g.frames(2);
    t.ok(`${tag}: a tap ends the pass's painting: counted seen, A MEMORY RETURNS for the pass`, (await sc(g)) === 'journey' && (await P(g, () => J.mems().note?.key)) === 'pass' && JSON.stringify(await P(g, () => E.save.get('roadSeen'))) === '[2,3]', '');
    await g.tap(w / 2, h * 0.2); await g.frames(2);
    t.ok(`${tag}: a tap ends the notice and night 3 begins`, (await sc(g)) === 'play' && (await P(g, () => S.night.id)) === 3, '');
    // won, from the dawn: at the pass
    await endNight(g, true);
    r = await R(g);
    t.ok(`${tag}: after night 3 won and "journey" at dawn, he stands at the pass`, (await sc(g)) === 'journey' && r.last === 3, JSON.stringify(r));
    // night 4: the walk down past the rise (where he is hidden a while), the painting cut short by a tap
    await g.frames(30); [x, y] = await moon(g, 3);
    t.ok(`${tag}: night 4's stop is on the screen from the pass`, x > 0 && x < w, String(x));
    await g.tap(x, y); let hid = false; f = 0;
    while ((await R(g)).walk && f < 500) { await g.frames(5); f += 5; const q = await R(g); if (q.walk && q.walk.at.a < 0.05) hid = true; }
    r = await R(g);
    t.ok(`${tag}: the walk to the road down passes behind the rise (he is hidden a while) and ends in the painting (not yet counted seen)`, hid && r.show && r.show.i === 3 && JSON.stringify(r.seen) === '[2,3]', JSON.stringify({ hid, f, r }));
    await g.frames(40); await g.tap(w / 2, h / 2); await g.frames(2);
    t.ok(`${tag}: a tap ends the painting early: the painting now counts as seen, and A MEMORY RETURNS (v0.16)`, (await sc(g)) === 'journey' && (await P(g, () => J.mems().note?.key)) === 'down' && JSON.stringify(await P(g, () => E.save.get('roadSeen'))) === '[2,3,4]', '');
    await g.tap(w / 2, h / 2); await g.frames(2);
    t.ok(`${tag}: a second tap ends the notice and night 4 begins`, (await sc(g)) === 'play' && (await P(g, () => S.night.id)) === 4, '');
    t.eq(`${tag}: the road walked: no console errors`, g.errors(), []);
    const stored = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
    await g.close();
    // 5: after a reload the paintings seen stay seen; walking back to the forest shows nothing; so does the pass (v0.16.1: its painting was seen when the walk was skipped)
    g = await t.boot({ lean: true, slug: 'ronin', w, h, raw: stored }); await ready(g); await g.tap(w / 2, h / 2); await g.frames(30);
    r = await R(g);
    t.ok(`${tag}: after a reload: saved as version 14 (v0.16; v0.19: 11, the marks; v0.29: 12, the smith; v0.30: 13, the duel; v0.44: 14, the friends\' answers), the paintings of the forest, the pass and the road down seen, he stands at night 4`, stored.__v === 15 && JSON.stringify(r.seen) === '[2,3,4]' && r.last === 4, JSON.stringify({ v: stored.__v, r }));
    await drag(g, w * 0.3, h * 0.25, w * 0.6, 16, 10); await g.frames(30); // the forest into view
    [x, y] = await moon(g, 1); await g.tap(x, y);
    const back = await g.until(() => window.__engine.sceneName === 'play', 600);
    t.ok(`${tag}: walking back to the forest, its painting is not shown again; night 2 begins on arrival`, back && (await P(g, () => S.night.id)) === 2 && JSON.stringify(await P(g, () => E.save.get('roadSeen'))) === '[2,3,4]', '');
    await g.ev(() => window.__engine.setScene('journey')); await g.frames(30);
    [x, y] = await moon(g, 2); await g.tap(x, y);
    t.ok(`${tag}: the pass, its painting already seen, begins its night on arrival with no painting`, await g.until(() => window.__engine.sceneName === 'play', 600) && (await P(g, () => S.night.id)) === 3 && JSON.stringify(await P(g, () => E.save.get('roadSeen'))) === '[2,3,4]', '');
    t.eq(`${tag}: after the reload: no console errors`, g.errors(), []);
    await g.close();

    // 3: a drag slides and never starts a night; a tap never slides; the ends are firm; the buttons work after a slide
    g = await open(t, w, h);
    r = await R(g);
    const [mx, my] = await moon(g, 1);
    await drag(g, mx, my, -w * 0.4, 18, 8);
    let r1 = await R(g);
    t.ok(`${tag}: a drag that starts on a stop's moon slides the road by the finger and starts nothing`, (await sc(g)) === 'journey' && !r1.walk && Math.abs((r1.off - r.off) * k(h) - w * 0.4) < 3, JSON.stringify([r.off, r1.off]));
    await drag(g, w * 0.7, h * 0.3, -w * 0.3, 6); const r2 = await R(g); await g.frames(30); const r3 = await R(g); await g.frames(120); const r4 = await R(g);
    t.ok(`${tag}: let go moving, it glides on a little and stops`, r2.vel > 0 && r3.off > r2.off && r4.vel === 0 && r4.off - r2.off < w / k(h), JSON.stringify([r2.off, r2.vel, r3.off, r4.off]));
    for (let i = 0; i < 4; i++) await drag(g, w * 0.9, h * 0.3, -w * 0.8, 8);
    await g.frames(60); r = await R(g);
    t.ok(`${tag}: dragged hard to the right end, it stops there (no further)`, Math.abs(r.off - r.max) < 0.01 && r.max > 900 && r.max < 1200, JSON.stringify(r));
    await drag(g, w * 0.5, h * 0.3, -w * 0.4, 10); r1 = await R(g);
    t.ok(`${tag}: pushed against the end, it stays`, Math.abs(r1.off - r.max) < 0.01, JSON.stringify(r1));
    await g.tap(w * 0.5, h * 0.3); await g.frames(10); r1 = await R(g);
    t.ok(`${tag}: a tap never slides`, Math.abs(r1.off - r.max) < 0.01 && (await sc(g)) === 'journey', JSON.stringify(r1));
    for (let i = 0; i < 4; i++) await drag(g, w * 0.1, h * 0.3, w * 0.8, 8);
    await g.frames(60); r = await R(g);
    t.ok(`${tag}: and to the left end, it stops at the hermitage`, r.off === 0, JSON.stringify(r));
    // sloppy thumbs: a tap that wanders 5 px is still a tap; a slow drag of 30 px is not
    [x, y] = await moon(g, 2); await g.stroke(x, y, [[0, 0, 0], [5, 5, 2]]); await g.frames(1);
    r = await R(g);
    t.ok(`${tag}: a tap that wanders 5 px on a stop still starts the walk`, r.walk && r.walk.to === 2, JSON.stringify(r));
    await g.close();
    g = await open(t, w, h);
    [x, y] = await moon(g, 1); await g.stroke(x, y, [[0, 0, 0], [3, 10, 0]]); await g.frames(5);
    r = await R(g);
    t.ok(`${tag}: a quick 10 px flick on a stop (a tap to the engine) is a drag here: nothing starts`, (await sc(g)) === 'journey' && !r.walk, JSON.stringify(r));
    // the buttons, during a glide and after it
    await drag(g, w * 0.7, h * 0.3, -w * 0.3, 5); await g.frames(2);
    const glide = (await R(g)).vel;
    const L = await P(g, () => geo.jLesson(E)); await g.tapRect(L); await g.frames(2);
    t.ok(`${tag}: during a glide a tap on "lesson" opens the lesson`, glide > 50 && (await sc(g)) === 'play' && (await P(g, () => S.lesson && true)), String(glide));
    await g.ev(() => window.__engine.setScene('journey')); await g.frames(30);
    await drag(g, w * 0.7, h * 0.3, -w * 0.3, 18, 10); await g.frames(10);
    const B = await P(g, () => ({ x: 10 + E.safe.left, y: E.safe.top + 6, w: 52, h: 44 })); await g.tapRect(B); await g.frames(2);
    t.eq(`${tag}: after a slide, back goes to the title`, await sc(g), 'menu');
    t.eq(`${tag}: dragging: no console errors`, g.errors(), []);
    await g.close();

    // 4: at every stop the moon and its seals are on the screen, clear of the buttons, the seals beside the stop and not under it; the card opens from each
    g = await open(t, w, h, { __v: 8, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], nights: { 1: { best: 1, seals: { fire: 'sword' } }, 2: { best: 1, seals: { void: 'light' } }, 3: { best: 1, seals: { fire: 'fire', earth: 'earth', void: 'void' } }, 4: { best: 1, seals: { fire: 'blood' } } } } });
    const bad = [];
    for (let i = 0; i < 4; i++) {
      await g.ev((n) => { const E = window.__engine; E.save.set('last', n); E.setScene('journey'); }, i + 1); await g.frames(25);
      const [ax, ay] = await moon(g, i), rr = k(h) * 31, S = await P(g, () => J.sealsRect(arg, E), i), foot = (AT[i][1]) * k(h), fx = (AT[i][0] - (await R(g)).off) * k(h);
      const lum = await g.ev(([x, y, r]) => { let c = window.__engine.ctx, d = window.__engine.dpr, n = 0, sum = 0; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { if (i * i + j * j > 16) continue; const p = c.getImageData(Math.round((x + i * r / 5) * d), Math.round((y + j * r / 5) * d), 1, 1).data; sum += Math.max(p[0], p[1], p[2]); n++; } return Math.round(sum / n); }, [ax, ay, rr]);
      const ok = ax - rr > 64 && ax + rr < w && ay - rr > 0 && S.x > fx + 4 && S.y + S.h / 2 < foot && S.y + S.h < h && S.x + S.w < w && S.w >= 3 * 26 * k(h) && lum > 150;
      await g.tapRect(S); await g.frames(3);
      const card = await P(g, () => geo.jCard());
      await g.tap(w / 2, h / 2); await g.frames(3);
      if (!ok || card !== i + 1 || (await sc(g)) !== 'journey') bad.push({ i, ax, ay, S, fx, foot, lum, card });
    }
    t.ok(`${tag}: at each of the four stops its pale moon and its seals are on the screen, the seals beside him and above his feet, and they open the card of the seven`, bad.length === 0, JSON.stringify(bad));
    // v0.42: the city's heart is the theatre's stop, open in this channel (every night is): a tap there walks him to it
    for (let i = 0; i < 4; i++) await drag(g, w * 0.9, h * 0.3, -w * 0.8, 8);
    await g.frames(60);
    const gate = [(1380 - (await R(g)).off) * k(h), 218 * k(h)]; // v0.31: the city's heart (the gate is a stop now)
    await g.tap(gate[0], gate[1] - 20); await g.frames(5);
    t.ok(`${tag}: a tap at the city's heart (v0.42: the theatre's stop, the seventh) walks him there`, (await sc(g)) === 'journey' && ((await R(g)).walk || {}).to === 6, JSON.stringify((await R(g)).walk));
    t.eq(`${tag}: the stops: no console errors`, g.errors(), []);
    await g.close();
  }

  // v0.16.1 (prd-v0.16.1.md, 1): a night entered from the road shows its unseen painting first: walked, skipped, or already standing there
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`, seenOf = (g) => P(g, () => E.save.get('roadSeen'));
    const SAVE = (last, roadSeen) => ({ __v: 10, data: { lessonDone: true, dawnSeen: true, last, roadSeen, nights: { 1: { best: 5, seals: { fire: 'sword' } } } } });
    // skipped walk, from a fresh road: the forest's painting shows, is earned, then the night
    let g = await open(t, w, h, SAVE(1, []));
    let [x, y] = await moon(g, 1); await g.tap(x, y); await g.frames(20); await g.tap(w / 2, h * 0.2); await g.frames(2);
    let r = await R(g);
    t.ok(`${tag}: a skipped first walk to the forest: the painting shows, the walk is over, no night yet, not yet counted seen`, (await sc(g)) === 'journey' && !r.walk && r.show && r.show.i === 1 && r.last === 2 && JSON.stringify(r.seen) === '[]', JSON.stringify(r));
    await g.frames(30); await g.tap(w / 2, h * 0.2); await g.frames(2);
    t.ok(`${tag}: a tap ends that painting: it is earned (the forest's memory returns)`, (await sc(g)) === 'journey' && (await P(g, () => J.mems().note?.key)) === 'forest' && JSON.stringify(await seenOf(g)) === '[2]', '');
    await g.tap(w / 2, h * 0.2); await g.frames(2);
    t.ok(`${tag}: and then the night begins`, (await sc(g)) === 'play' && (await P(g, () => S.night.id)) === 2, '');
    t.eq(`${tag}: the skipped walk: no console errors`, g.errors(), []);
    await g.close();
    // already standing at an unseen stop: a tap on its moon shows the painting, then the night (left alone, all of it)
    g = await open(t, w, h, SAVE(3, []));
    [x, y] = await moon(g, 2); await g.tap(x, y); await g.frames(3); r = await R(g);
    t.ok(`${tag}: standing at the pass with its painting unseen, a tap on its moon shows the painting, not the night`, (await sc(g)) === 'journey' && r.show && r.show.i === 2 && !r.walk && JSON.stringify(r.seen) === '[]', JSON.stringify(r));
    t.ok(`${tag}: left alone, the painting runs out: earned, its notice, then the night`, await g.until(() => window.__engine.sceneName === 'play', 900) && (await P(g, () => S.night.id)) === 3 && JSON.stringify(await seenOf(g)) === '[3]', '');
    await g.close();
    // seen: straight into the night
    g = await open(t, w, h, SAVE(3, [3]));
    [x, y] = await moon(g, 2); await g.tap(x, y); await g.frames(2);
    t.ok(`${tag}: standing at the pass with its painting seen, a tap on its moon begins the night at once`, (await sc(g)) === 'play' && (await P(g, () => S.night.id)) === 3, '');
    await g.close();
  }

  // 2: release, a fresh save: night 1 only; the locked stops do nothing to taps
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: { __v: 8, data: { lessonDone: true } } });
    await ready(g); await g.ev(() => { window.__engine.channel = 'release'; }); await g.tap(422, 195); await g.frames(30);
    const r = await R(g);
    for (const i of [1, 2]) { const [x, y] = await moon(g, i); await g.tap(x, y); await g.tap(x, y + 60); await g.frames(5); }
    t.ok('release, a fresh save: a tap on a locked stop does nothing (no walk, no night)', (await sc(g)) === 'journey' && !(await R(g)).walk && r.last === 1, JSON.stringify(r));
    const [x, y] = await moon(g, 0); await g.tap(x, y); await g.frames(2);
    t.ok('release, a fresh save: night 1, where he stands, begins at once', (await sc(g)) === 'play' && (await P(g, () => S.night.id)) === 1, '');
    t.eq('release: no console errors', g.errors(), []);
    await g.close();
  }

  // v0.14 (prd-v0.14 section 5): the buttons win over a walk and over the painting; a walk never begins with him off the screen; a painting
  // counts as seen only once the night after it has begun, so leaving mid-painting shows it again
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`, back = (g) => P(g, () => ({ x: 10 + E.safe.left, y: E.safe.top + 6, w: 52, h: 44 })), lesson = (g) => P(g, () => geo.jLesson(E));
    const toForest = async (g) => { const [x, y] = await moon(g, 1); await g.tap(x, y); await g.frames(1); };
    const painting = async (g) => { await toForest(g); await g.until(() => !!window.__engine.game.scenes.journey.road().show, 600); await g.frames(20); };
    // back during the walk: the title; the walk dropped, he stands where he started; nothing seen
    let g = await open(t, w, h);
    await toForest(g); await g.frames(30); let r = await R(g);
    await g.tapRect(await back(g)); await g.frames(2);
    const s1 = await sc(g); await g.ev(() => window.__engine.setScene('journey')); await g.frames(20); let r2 = await R(g);
    t.ok(`${tag}: back during the walk goes to the title (no night); on the road again he stands where he started, no walk`, r.walk && s1 === 'menu' && r2.last === 1 && !r2.walk && !r2.show && JSON.stringify(r2.seen) === '[]', JSON.stringify({ s1, r2 }));
    // lesson during the walk: the lesson, not the night
    await toForest(g); await g.frames(30); await g.tapRect(await lesson(g)); await g.frames(2);
    t.ok(`${tag}: lesson during the walk opens the lesson, not night 2`, (await sc(g)) === 'play' && (await P(g, () => !!S.lesson)), '');
    await g.ev(() => window.__engine.setScene('journey')); await g.frames(20);
    // back during the painting: the title, the painting not counted; the next arrival shows it again
    await painting(g); r = await R(g); await g.tapRect(await back(g)); await g.frames(2);
    const s2 = await sc(g), seen2 = await P(g, () => E.save.get('roadSeen'));
    await g.ev(() => window.__engine.setScene('journey')); await g.frames(20); r2 = await R(g);
    t.ok(`${tag}: back during the forest's painting goes to the title, the night not begun and the painting not counted seen; he stands where he started`, r.show && r.show.i === 1 && s2 === 'menu' && JSON.stringify(seen2) === '[]' && r2.last === 1 && !r2.show, JSON.stringify({ s2, seen2, r2 }));
    await painting(g); r = await R(g);
    t.ok(`${tag}: walking to the forest again, its painting is shown again`, r.show && r.show.i === 1, JSON.stringify(r));
    await g.tapRect(await lesson(g)); await g.frames(2);
    t.ok(`${tag}: lesson during the painting opens the lesson; the painting still not counted seen`, (await sc(g)) === 'play' && (await P(g, () => !!S.lesson)) && JSON.stringify(await P(g, () => E.save.get('roadSeen'))) === '[]', '');
    t.eq(`${tag}: the buttons over a walk and a painting: no console errors`, g.errors(), []);
    await g.close();
    // the road slid so his stop is off the screen, then the pass's stop tapped: the road is brought back to him first; he is never off screen
    g = await open(t, w, h);
    await drag(g, w * 0.8, h * 0.3, -w * 0.5, 16, 10); await g.frames(20); r = await R(g);
    const sx0 = (AT[0][0] - r.off) * k(h), [px, py] = await moon(g, 2);
    await g.tap(px, py); await g.frames(1); r2 = await R(g);
    let seen = [], f = 0;
    while ((await R(g)).walk && f < 600) { const q = await R(g); seen.push([Math.round((q.walk.at.x - q.off) * k(h)), +q.walk.t.toFixed(2), q.walk.wait]); await g.frames(4); f += 4; }
    const out = seen.filter(([x, , wait]) => !wait && (x < 0 || x > w)), held = seen.filter((q) => q[2]).every((q) => q[1] === 0);
    t.ok(`${tag}: with his stop slid off the screen, a tap on the pass's stop first brings the road back to him (he waits at his stop, not walking, until he is in view), and once walking he is never off the screen`, sx0 < 0 && px > 0 && px < w && r2.walk && r2.walk.wait && r2.walk.t === 0 && held && seen.some((q) => !q[2] && q[1] > 0) && !out.length, JSON.stringify({ sx0, px, first: seen.slice(0, 4), out: out.slice(0, 4) }));
    t.eq(`${tag}: the walk brought back: no console errors`, g.errors(), []);
    await g.close();
  }

  // v0.15.1: the places not yet reached (two since v0.31) are small unlit moons (the size of a stop's moon, dark and ringed, no character) and the seals of a
  // night with nothing earned sit on dark discs with a pale edge, at every stop and both sizes. Pixels are read from the drawn frame, the road
  // slid by a real drag. (v0.31: the city gate is the fifth stop now, lit; gate.mjs reads it.)
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`, g = await open(t, w, h), d = await g.ev(() => { window.__engine.channel = 'release'; return window.__engine.dpr; }); // v0.42: the release channel, where a stop not yet open is still an unlit moon (this save has no seal on night 5)
    await drag(g, w * 0.2, h * 0.5, w * 3, 20, 4); await g.frames(120); // far right of the scroll's left end, then a fling's slowing
    for (let i = 0; i < 4 && (await R(g)).off > 0; i++) await drag(g, w * 0.1, h * 0.5, w * 0.8, 10, 4);
    await g.frames(90);
    const px = (x, y) => g.ev(([x, y]) => { const c = document.querySelector('canvas'), d = window.__engine.dpr, q = c.getContext('2d').getImageData(Math.round(x * d), Math.round(y * d), 1, 1).data; return [q[0], q[1], q[2]]; }, [x, y]);
    const lum = (q) => 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2];
    const sweep = async (cx0, cy0, r, n = 12) => { const out = []; for (let i = 0; i < n; i++) out.push(await px(cx0 + Math.cos(i * 6.2832 / n) * r, cy0 + Math.sin(i * 6.2832 / n) * r)); return out; };
    await drag(g, w * 0.9, h * 0.5, -w * 3, 20, 4); await g.frames(150);
    const r = await R(g), kk = k(h);
    // the three marks: moon centres at the stop's x and 98 above its point, the palace's kept 37 down from the top
    const marks = [[1380, 120]], got = []; // v0.31: the gate is lit now (gate.mjs); v0.36: the palace is a stop too (palace.mjs), the heart the one left
    for (const [mx, my] of marks) {
      const sx = (mx - r.off) * kk, sy = my * kk, inX = (q) => q > 4 && q < w - 4;
      const probes = [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14], [24, 0], [10, 10], [10, -10]].map(([a, b]) => [sx + a * kk, sy + b * kk]).filter(([x, y]) => inX(x) && y > 4);
      const cols = []; for (const [x, y] of probes) cols.push(await px(x, y));
      const ring = (await sweep(sx, sy, 32.5 * kk)).filter((_, i) => inX(sx + Math.cos(i * 0.5236) * 32.5 * kk));
      got.push({ mx, probes: probes.length, dark: cols.every((c) => Math.abs(c[0] - 28) < 14 && Math.abs(c[1] - 12) < 14 && Math.abs(c[2] - 18) < 14), ring: ring.map(lum).sort((a, b) => a - b)[Math.floor(ring.length / 2)] });
    }
    t.ok(`${tag}: slid to its right end, the road shows the city's heart as a small unlit moon (v0.36: the palace is a stop now; v0.42: the heart is the theatre's stop, shut here: a dark disc of a stop's moon's size, ringed)`, r.off > r.max - 2 && got.every((m) => m.probes >= 3 && m.dark), JSON.stringify({ off: r.off, max: r.max, got }));
    // the faint seals at night 2's stop (nothing earned): each on a disc darker than the dark it sits on, with a pale edge
    await drag(g, w * 0.1, h * 0.5, w * 3, 20, 4); await g.frames(150); await drag(g, w * 0.1, h * 0.5, w * 3, 20, 4); await g.frames(150);
    const r2 = await R(g), seals = [];
    for (let q = 0; q < 3; q++) {
      const sx = (378 + 34 + q * 31 - r2.off) * kk, sy = (361 - 12) * kk, rad = 28 * 0.55 * kk;
      const edge = (await sweep(sx, sy, rad, 16)).map(lum).sort((a, b) => a - b), outer = (await sweep(sx, sy, rad + 5 * kk, 16)).map(lum).sort((a, b) => a - b);
      seals.push({ q, sx: Math.round(sx), edge: Math.round(edge[8]), out: Math.round(outer[8]) });
    }
    t.ok(`${tag}: at night 2's stop (nothing earned) each faint seal's disc has a pale edge (about 85 to 105 of 255 against about 15 to 30 of the dark ground beside it)`, r2.off < 400 && seals.length === 3 && seals.every((q) => q.sx > 0 && q.sx < w && q.out < 60 && q.edge - q.out >= 40), JSON.stringify({ off: r2.off, seals }));
    await g.close();
  }

  // 7: the scroll's image blocked: the four rooftops, working as before; nothing errors but the blocked request
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await t.boot({ lean: true, slug: 'ronin', w, h, raw: V7 });
    await g.page.route('**/assets/road-scroll.webp', (q) => q.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine);
    await ready(g); await g.tap(w / 2, h / 2); await g.frames(30);
    const r = await R(g);
    t.ok(`${w}x${h}, the road blocked: the journey is the rooftops`, !r.on && r.bad, JSON.stringify(r));
    const s = Math.min(w / 874, h / 402), ox = (w - 874 * s) / 2, oy = (h - 402 * s) / 2;
    await g.tap(304 * s + ox, (262 - 98) * s + oy); await g.frames(2);
    t.ok(`${w}x${h}, the road blocked: a tap on rooftop 2 begins night 2 at once`, (await sc(g)) === 'play' && (await P(g, () => S.night.id)) === 2, '');
    await g.ev(() => window.__engine.setScene('journey')); await g.frames(30);
    await g.tapRect(await P(g, () => J.sealsRect(0, E))); await g.frames(2);
    t.eq(`${w}x${h}, the road blocked: night 1's seals open the card`, await P(g, () => geo.jCard()), 1);
    t.eq(`${w}x${h}, the road blocked: no console errors (the image refused, nothing else complains)`, g.errors(), []);
    await g.close();
  }
}
