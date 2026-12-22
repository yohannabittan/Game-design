// v0.15 (prd-v0.15.md, acceptance 2 to 5), with real taps on the road and real strokes: each night's line on its first entry from the road and
// never again (across a reload), a touch ends it, no man comes while it shows; on night 4 the first sword at rest bears the crest and the fight
// holds its breath once (a disarm, or with only kills a fallen sword), never costing a heart, the night never ending under it; night 4's first
// dawn shows the four held-back panels in order, touches doing nothing, then the character, the seal and both buttons; never again. A version-8
// save keeps everything and has seen none of it. Without the crest's painting the moment is its line alone; without the panels the dawn is as before.
import { put } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const AT = [[170, 325], [370, 360], [560, 295], [935, 347]]; // each night's stop on the road (the PRD of v0.13)
const LINES = { 1: 'AFTER ALL THESE YEARS, THEY HAVE FOUND YOU.', 2: 'THE BOY WOULD BE A MAN BY NOW.', 3: 'SOMETHING IN THAT CUT FEELS FAMILIAR.', 4: 'THE ROAD GOES DOWN INTO THE WORLD.' };
const PANELS4 = ['past-students', 'past-disarm', 'past-punished', 'past-vow'];
const st = (g) => P(g, () => geo.story());
const scene = (g) => g.ev(() => window.__engine.sceneName);
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);

async function open(t, { w = 844, h = 390, save = { lessonDone: true }, raw, block } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, save: raw ? undefined : save, raw });
  if (block) { await g.page.route(`**/assets/{${block.join(',')}}.webp`, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  await ready(g); await g.frames(10);
  await g.tap(w / 2, h / 2); await g.frames(30); // the title: the journey
  return g;
}
// from the journey, a real tap on night n's stop (scrolled into view by a drag if need be); then the walk and any painting, until the night begins
async function goNight(g, n) {
  for (let k = 0; k < 6; k++) {
    const r = await P(g, () => J.road()), x = (AT[n - 1][0] - r.off) * g.h / 402;
    if (x > 40 && x < g.w - 40) break;
    const dx = x < 40 ? g.w * 0.5 : -g.w * 0.5; await g.stroke(g.w / 2, g.h / 2, [[0, 0, 0], [20, dx, 0], [32, dx, 0]]); await g.frames(10);
  }
  const r = await P(g, () => J.road()); await g.tap((AT[n - 1][0] - r.off) * g.h / 402, (AT[n - 1][1] - 98) * g.h / 402);
  const ok = await g.until(() => window.__engine.sceneName === 'play', 900);
  await g.frames(2);
  return ok && (await P(g, () => S.night.id)) === n;
}
async function toJourney(g) { // the pause's journey
  await g.tapRect(await P(g, () => geo.pauseRect(E))); await g.frames(2); await g.tapRect((await P(g, () => geo.pauseRows(E)))[2]); await g.frames(20);
}
// a stroke through stage point p, down and to the right (30 across, 40 down either side of it), as a thumb: four frames across, held three, lifted
async function slash(g, p) {
  const v = await P(g, () => ({ a: geo.toScreen(arg[0] - 30, arg[1] - 40), b: geo.toScreen(arg[0] + 30, arg[1] + 40) }), p);
  await g.stroke(v.a.x, v.a.y, [[0, 0, 0], [4, v.b.x - v.a.x, v.b.y - v.a.y], [7, v.b.x - v.a.x, v.b.y - v.a.y]]);
}
const quiet = (g) => P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; return 1; });
const handOf = (g, id) => P(g, () => geo.handW(S.fighters.find((f) => f.id === arg)), id);
const chestOf = (g, id) => P(g, () => geo.marks(S.fighters.find((f) => f.id === arg)).chest, id);
// night 4 cleared: the incense out, the roof empty
const clear = (g) => P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.shots = []; S.clock = 0.01; return 1; });

export default async function (t) {
  // 2: every night's line on its first entry from the road, at 844 x 390; the night waits; a touch ends it
  let g = await open(t);
  for (const n of [1, 2, 3, 4]) {
    t.ok(`night ${n} begun from the road with real taps`, await goNight(g, n));
    let s = await st(g);
    t.ok(`night ${n}'s first entry: its line shows, held`, !!s.line && s.line.held && s.line.str === LINES[n], JSON.stringify(s.line));
    const c0 = await P(g, () => S.clock);
    await g.frames(150); s = await st(g);
    const q = await P(g, () => ({ men: S.fighters.length, clock: S.clock, shots: S.shots.length, lives: S.lives }));
    t.ok(`night ${n}: 2.5 s into its line no man has come, the incense waits, three hearts`, !!s.line && s.line.held && q.men === 0 && q.shots === 0 && q.clock === c0 && q.lives === 3, JSON.stringify({ q, c0 }));
    if (n % 2) { // a touch ends it (nights 1 and 3); nights 2 and 4 let it run out
      await g.tap(g.w / 2, g.h * 0.6); await g.frames(1); s = await st(g);
      t.ok(`night ${n}: a touch ends the line's hold, the night opens`, !!s.line === false || !s.line.held, JSON.stringify(s.line));
      t.ok(`night ${n}: the touch was not a stroke (no cut, no miss)`, (await P(g, () => !S.down && S.strokeId)) === 0);
    } else { await g.until(() => !window.__engine.game.scenes.play.state.line, 200); t.ok(`night ${n}: the line ends by itself in about four seconds`, !(await st(g)).line); }
    t.ok(`night ${n}: then the men come`, await g.until(() => window.__engine.game.scenes.play.state.fighters.length > 0, 600));
    await toJourney(g);
  }
  t.eq('the save holds the four nights\' lines as seen', JSON.stringify(await P(g, () => E.save.get('linesSeen'))), '[1,2,3,4]');
  for (const n of [4, 2]) { t.ok(`night ${n} again from the road`, await goNight(g, n)); t.ok(`night ${n}'s second entry: no line`, !(await st(g)).line); await toJourney(g); }
  const stored = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
  t.eq('no console errors (the lines)', g.errors(), []); await g.close();
  t.ok('stored as version 14 (v0.16; v0.19: 11, the marks; v0.29: 12, the smith; v0.30: 13, the duel; v0.44: 14, the friends\' answers)', stored.__v === 14, JSON.stringify(stored));
  g = await open(t, { raw: stored }); // the page opened again on the save as stored
  t.ok('after a reload, night 1 from the road', await goNight(g, 1));
  t.ok('after a reload: no line', !(await st(g)).line);
  t.eq('no console errors (reloaded)', g.errors(), []);

  // 2: at 667 x 375, a fresh save through the lesson: skipping it opens night 1 with its line
  g = await open(t, { w: 667, h: 375, save: {} });
  t.ok('667: night 1 from the road on a fresh save begins with the lesson', (await goNight(g, 1)) && !!(await P(g, () => S.lesson)));
  t.ok('667: the lesson has no line', !(await st(g)).line);
  await g.frames(30); await g.tapRect(await P(g, () => geo.lessonSkip(E))); await g.frames(3);
  let s = await st(g);
  t.ok('667: the lesson skipped, night 1 opens with its line', (await P(g, () => !S.lesson && S.night.id)) === 1 && !!s.line && s.line.str === LINES[1], JSON.stringify(s));
  t.eq('no console errors (667)', g.errors(), []);

  // 3: night 4, a real stroke through a swordsman's hand: his sword stands with the crest and the fight holds its breath, once; with a man
  // mid-swing; the night's last second does not end it under the moment; no heart lost in the 2 s after
  g = await open(t);
  await goNight(g, 4); await g.tap(g.w / 2, g.h * 0.6); await quiet(g); await g.frames(10);
  const sw = await put(g, { kit: 'slash', dx: 120 });
  const sw1 = await put(g, { kit: 'slash', dx: -60, tell: 0.1 }); // he will be mid-swing when time stops
  await g.frames(30);
  await P(g, () => { S.clock = 0.4; return 1; }); // the night's last second
  await slash(g, await handOf(g, sw));
  t.ok('night 4: the stroke through his hand disarmed him', (await P(g, () => S.disarms)) === 1);
  let moment = null, minTs = 1, over = false, cut = false;
  for (let i = 0; i < 600 && !moment; i++) { await g.frames(1); s = await st(g); if (s.crest && s.crest.t >= 0) moment = s; }
  await P(g, () => { const e = S.fighters.find((f) => f.id === arg); e.wt = 0.65; e.st = 0.6; return 1; }, sw1); // his blow a few hundredths from landing
  const lives0 = await P(g, () => S.lives), clock0 = await P(g, () => S.clock);
  t.ok('his sword comes to rest standing in the roof, bearing the crest, and the moment begins', !!moment && moment.wpn.some((p) => p.w === 'katana' && p.stuck && p.crest && !p.fell && Math.abs(p.rot - Math.PI / 2) < 0.6), JSON.stringify(moment));
  t.ok('v0.22: its painting (past-crest) is shipped and loaded, so the moment shows the panel with the line', moment && moment.crest.art === true);
  for (let i = 0; i < 30; i++) { await g.frames(1); s = await st(g); minTs = Math.min(minTs, s.ts); }
  const held = await P(g, () => ({ x: S.fighters.map((f) => [f.x, f.st]), shots: S.shots.map((k) => [k.x, k.y]) }));
  await g.frames(60);
  const held2 = await P(g, () => ({ x: S.fighters.map((f) => [f.x, f.st]), shots: S.shots.map((k) => [k.x, k.y]) }));
  t.ok('within about a third of a second time has stopped: the men and anything in the air frozen', minTs === 0 && JSON.stringify(held) === JSON.stringify(held2), JSON.stringify({ minTs, held, held2 }));
  await g.tap(g.w * 0.3, g.h * 0.5); await g.frames(2); // 1.4 s in, after the lock: a touch ends it
  cut = (await st(g)).crest?.cut;
  t.ok('a touch after its lock ends it early', cut === true);
  let done = null;
  let struck = false; // the man frozen mid-swing: his blow comes as time eases back, or after
  for (let i = 0; i < 400; i++) { await g.frames(1); s = await st(g); if (await P(g, () => S.over)) over = true; if ((await P(g, () => S.fighters.find((f) => f.id === arg)?.state, sw1)) === 'strike') struck = true; if (s.crestDone && !done) { done = await P(g, () => ({ lives: S.lives, now: S.now })); break; } }
  t.ok('the moment ends; the night did not end under it, its incense waited; the save holds it as seen', !!done && !over && (await P(g, () => S.clock)) === clock0 && (await P(g, () => E.save.get('crestSeen'))) === true, JSON.stringify({ done, over, clock0 }));
  let lost = false;
  for (let i = 0; i < 120; i++) { await g.frames(1); const q = await P(g, () => { const e = S.fighters.find((f) => f.id === arg); return [S.lives, e ? e.state : 'gone']; }, sw1); if (q[0] < lives0) lost = true; if (q[1] === 'strike') struck = true; }
  t.ok('no heart is lost from the moment\'s start to two seconds after it, though the man frozen mid-swing struck as time came back', !lost && struck && lives0 === 3, JSON.stringify({ lost, struck, lives0 }));
  t.eq('no console errors (the crest)', g.errors(), []);

  // 3: night 4 again ("again" keeps the story): the crest, no moment; automatic, with waves on, he is never hurt by the moment
  g = await open(t);
  await P(g, () => { E.save.set('crestSeen', true); return 1; });
  await goNight(g, 4); await g.tap(g.w / 2, g.h * 0.6); await quiet(g); await g.frames(10);
  const sw2 = await put(g, { kit: 'slash', dx: 120 }); await g.frames(20);
  await slash(g, await handOf(g, sw2)); await g.frames(90);
  s = await st(g);
  t.ok('a later run: the sword stands with the crest; no moment', s.wpn.some((p) => p.stuck && p.crest) && !s.crest && !s.crestDone, JSON.stringify(s));
  t.eq('no console errors (later run)', g.errors(), []);

  // 3: with only kills, the first fallen sword lies with the crest and the moment plays; with waves on, untouched, no heart in the 2 s after it
  g = await open(t);
  await goNight(g, 4); await g.tap(g.w / 2, g.h * 0.6); await g.frames(10);
  const k1 = await put(g, { kit: 'slash', dx: 110 }); await g.frames(20);
  await slash(g, await chestOf(g, k1));
  t.ok('a stroke across his chest kills him (no disarm)', JSON.stringify(await P(g, () => [S.kills, S.disarms])) === '[1,0]');
  moment = null; for (let i = 0; i < 400 && !moment; i++) { await g.frames(1); s = await st(g); if (s.crest && s.crest.t >= 0) moment = s; }
  t.ok('his sword falls from his hand and lies on the roof bearing the crest; the moment plays', !!moment && moment.wpn.some((p) => p.fell && p.stuck && p.crest && Math.abs(p.rot) < 0.2), JSON.stringify(moment));
  const l0 = await P(g, () => S.lives); let fallen = false; // from the moment's start
  await g.until(() => !!window.__engine.game.scenes.play.state.crestDone, 600);
  for (let i = 0; i < 120; i++) { await g.frames(1); if ((await P(g, () => S.lives)) < l0) fallen = true; }
  t.ok('waves on, no input: no heart lost in the two seconds after the moment', !fallen, '');
  t.eq('no console errors (kills)', g.errors(), []);

  // 4: night 4's first clear: the four panels in order, touches doing nothing, then the character, the seal, again and journey; the second clear none
  g = await open(t);
  await goNight(g, 4); await g.tap(g.w / 2, g.h * 0.6); await g.frames(5); await clear(g);
  t.ok('night 4 cleared the first time: its dawn waits for the held-back panels', await g.until(() => { const D = window.__engine.game.scenes.play.state.dawn; return D && D.p4 && D.p4.on; }, 600));
  const seenP = new Set(); let taps = 0, left = false, t0 = null, dur = 0;
  const rects = await P(g, () => geo.dawnRects(E));
  for (let i = 0; i < 400; i++) {
    s = await st(g); if (!s.p4 || s.p4.done) break; if (t0 == null) t0 = s.p4.t; dur = s.p4.t;
    s.p4.panels.filter((k) => k[0] === 'q').forEach((k) => seenP.add(k));
    if (i % 12 === 3) { await g.tap(g.w / 2, g.h / 2); await g.tap(rects.again.x + 20, rects.again.y + 20); await g.tap(rects.journey.x + 20, rects.journey.y + 20); taps += 3; }
    if ((await scene(g)) !== 'play' || (await P(g, () => !!S.pause || !!S.card))) { left = true; break; }
    await g.frames(4);
  }
  s = await st(g);
  t.ok('the four panels, in order, with their captions; a touch only turned a waiting panel (v0.28), nothing left the dawn', !left && taps >= 9 && JSON.stringify(s.p4.Q) === JSON.stringify(PANELS4) && ['q0', 'q1', 'q2', 'q3'].every((k) => seenP.has(k)) && s.p4.caps[0] === 'YOUR STUDENTS WANTED THE BOY DEAD.', JSON.stringify({ left, taps, p4: s.p4, seen: [...seenP] }));
  t.ok('their own clock runs about eight seconds (v0.28: it stops while a panel waits, and the taps turned them; 7 to 9)', dur >= 7 && dur <= 9, String(dur));
  t.ok('once watched it is saved', (await P(g, () => E.save.get('dawn4Seen'))) === true);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t >= S.dawn.readyAt + 0.5; }, 900);
  const end = await P(g, () => ({ seal: S.dawn.seal, said: S.dawn.said }));
  t.ok('then the dawn goes on: the character and its seal', !!end.seal && !!end.said, JSON.stringify(end));
  await g.frames(20); await g.tapRect(rects.again); await g.frames(4);
  t.ok('"again" begins night 4 afresh, the story kept, no line', (await scene(g)) === 'play' && (await P(g, () => !S.over && S.night.id === 4 && S.story)) && !(await st(g)).line);
  await clear(g);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > 3; }, 600);
  t.ok('the second clear: no panels', !(await st(g)).p4);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t >= S.dawn.readyAt + 0.5; }, 900); await g.frames(20);
  await g.tapRect(rects.journey); await g.frames(4);
  t.eq('"journey" at its dawn opens the journey', await scene(g), 'journey');
  t.eq('no console errors (dawn)', g.errors(), []);

  // 5: a version-8 save keeps everything and has seen none of it; with the four panels blocked, the dawn is as before
  const old = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3], impact: false, last: 4, nights: { 4: { best: 900, seals: { earth: 'earth' } } } };
  g = await open(t, { raw: { __v: 8, data: old }, block: PANELS4 });
  const d = await g.ev(() => window.__engine.save.data);
  t.ok('a version-8 save loads with everything kept and none of the new things seen', d.dawnSeen === true && JSON.stringify(d.roadSeen) === '[2,3]' && d.impact === false && d.nights[4].best === 900 && JSON.stringify(d.linesSeen) === '[]' && d.crestSeen === false && d.dawn4Seen === false, JSON.stringify(d));
  t.ok('and night 4 from the road opens with its line', (await goNight(g, 4)) && (await st(g)).line?.str === LINES[4]);
  await g.tap(g.w / 2, g.h * 0.6); await g.frames(5); await clear(g);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > 3; }, 600);
  t.ok('with the four panels blocked, night 4\'s first dawn is as before (no panels)', !(await st(g)).p4 && (await P(g, () => E.save.get('dawn4Seen'))) === false);
  t.eq('no console errors but the blocked pictures', g.errors().filter((e) => !/not a picture|Failed to load|webp/.test(e)), []);
}
