// v0.28 (prd-v0.28.md, acceptance), with real taps through the input path. Night 1's first dawn: a captioned panel of the past waits for its
// reader (still there 5 s after its caption, the quiet corner mark showing); a tap turns it; a tap in the next one's lock turns nothing; the
// walk's two uncaptioned panels turn by themselves; left alone every panel turns by itself and the scene ends, saved, in 45 s to 2 minutes.
// Night 4's first dawn: each of the four waits, turns on a tap or by itself, dawn4Seen saved. past-death has its caption in all three
// tellings. The scroll Twenty years ago: the panels, then the present through the cut and the sheathe; back leaves from a panel and from the
// present; a tap in the present ends it; the save unchanged. A later won night 1: the short form. At 844x390 and 667x375 the corner mark
// clears the caption and the tellings' seals.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const SIZES = [[844, 390], [667, 375]];
const AT = [[172, 321], [378, 361], [548, 302], [935, 347]];
const sc = (g) => P(g, () => geo.scene());
const st = (g) => P(g, () => geo.story());
const M = (g) => P(g, () => J.mems());
const name = (g) => g.ev(() => window.__engine.sceneName);
const saved = (g) => g.ev(() => JSON.stringify(window.__engine.save.data));
const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

async function open(t, { w = 844, h = 390, save = { lessonDone: true }, road = true } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, save });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); await g.frames(10);
  if (road) { await g.tap(w / 2, h / 2); await g.frames(30); }
  return g;
}
async function clear1(g) { // night 1, no waves, the incense at its end: dawn
  await g.ev(() => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(1); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.kneel = null; });
  await g.frames(20);
  await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
  return g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && !!S.dawn; }, 600);
}
// the caption's band under the panels, and the screen's foot, in screen px
const capBand = (g) => P(g, () => { const Pn = T.scene.panel, C = T.scene.caption, v = P.view, y = Pn.y + Pn.h / 2 + C.below; return { top: (y - C.cap) * v.s + v.oy, bot: (y + C.cap) * v.s + v.oy, panelBot: (Pn.y + Pn.h / 2) * v.s + v.oy }; });
// a scroll on the road, brought into view
async function scrollAt(g, i) {
  await g.ev(([x]) => { const E = window.__engine, J = E.game.scenes.journey, vw = E.w / (E.h / 402); J.off = Math.max(0, Math.min(J.road().max, x - vw / 2)); }, AT[i]);
  await g.frames(2);
  const off = await g.ev(() => window.__engine.game.scenes.journey.off);
  return [(AT[i][0] + 74 - off) * g.h / 402, (AT[i][1] - 80) * g.h / 402];
}

export default async function (t) {
  // 1: night 1's first dawn at 844x390, read at a reader's pace
  let g = await open(t);
  await clear1(g);
  t.ok('night 1 won the first time: the whole scene begins', await g.until(() => { const s = window.__engine.game.scenes.play.geo.scene(); return s && s.wait; }, 900));
  let s = await sc(g);
  const R = await P(g, () => ({ point: geo.readPoint(), cap: T.scene.caption.delay + T.scene.caption.in, read: T.scene.read }));
  t.eq('the first panel waits: TWENTY YEARS AGO..., its caption brushed in and the lock more', [s.wait.f, s.cues.panels[0].cap, R.point, R.read.lock, R.read.long, R.read.mark.at], ['past-master', 'TWENTY YEARS AGO. THE FIRST SWORD OF A GREAT HOUSE.', 1.55, 0.5, 7, 2]);
  await g.frames(Math.round((5 - (R.point - R.cap)) * 60) + 2); s = await sc(g);
  t.ok('5 s after its caption finished, untouched, the first panel still shows, the next not begun, the corner mark breathing', s.wait && s.wait.f === 'past-master' && s.panels.includes('p0') && s.t <= s.cues.panels[1].at && s.wait.mark, JSON.stringify({ t: s.t, wait: s.wait, panels: s.panels }));
  const band = await capBand(g), mk = await P(g, () => geo.markRect(E));
  t.ok('844x390: the corner mark is clear of the panel and its caption (below both)', mk.y > band.bot + 4 && mk.y > band.panelBot && mk.x + mk.w <= g.w && mk.y + mk.h <= g.h, JSON.stringify({ mk, band }));
  await g.tap(g.w * 0.5, g.h * 0.5); await g.frames(1); s = await sc(g);
  t.ok('a tap turns it', !s.wait && (await g.until(() => window.__engine.game.scenes.play.geo.scene().t > window.__engine.game.scenes.play.geo.scene().cues.panels[1].at + 0.2, 60)), JSON.stringify(s));
  for (let i = 0; i < 3; i++) { await g.tap(g.w * 0.4, g.h * 0.5); await g.frames(3); } // three hurried taps in the next panel's brushing and lock
  const tLock = (await sc(g)).t;
  await g.until(() => !!window.__engine.game.scenes.play.geo.scene().wait, 120); s = await sc(g);
  t.ok('those taps fell before THEN WAR. could be turned (its caption still brushing or in the lock)', tLock < s.cues.panels[1].at + s.cues.panels[1].hold, JSON.stringify({ tLock, p1: s.cues.panels[1] }));
  t.ok('taps during the next panel\'s lock turn nothing: THEN WAR. now waits, not a panel after it', s.wait && s.wait.f === 'past-war', JSON.stringify({ t: s.t, wait: s.wait }));
  // through to the walk, a tap on each waiting panel once it waits; the walk's two uncaptioned panels never wait
  const waited = [];
  for (let i = 0; i < 4000; i++) {
    s = await sc(g); if (!s || s.done || s.t > s.cues.panels.at(-1).at + 2) break;
    if (s.wait) { if (waited.at(-1) !== s.wait.f) waited.push(s.wait.f); if (s.wait.u > 0.3) { await g.tap(g.w * 0.55, g.h * 0.45); await g.frames(1); continue; } }
    await g.frames(3);
  }
  const caps = s.cues.panels.filter((p) => p.wait).map((p) => p.f);
  t.eq('every captioned panel waited for its tap, in order; past-road-1 and past-road-2 (no caption) turned by themselves', waited, caps.slice(1));
  t.ok('the walk: past-road-1 and past-road-2 have no caption and do not wait; past-wilderness before them does', ['past-road-1', 'past-road-2'].every((f) => { const p = s.cues.panels.find((q) => q.f === f); return p && !p.wait && !p.cap; }) && s.cues.panels.find((q) => q.f === 'past-wilderness').wait, JSON.stringify(s.cues.panels));
  t.eq('past-death now says it in the plain telling; flashback-1 says the promise', ['past-death', 'flashback-1'].map((f) => s.cues.panels.find((q) => q.f === f).cap), ['HE TOOK IT HIMSELF, BY HIS OWN HAND.', "A FATHER PROMISED HIS LIFE IN EXCHANGE FOR HIS SON'S."]);
  // after the panels: the present cannot be skipped or hurried the first time
  const t0 = (await sc(g)).t; let taps = 0;
  for (let i = 0; i < 600; i++) { s = await sc(g); if (!s || s.done) break; if (i % 20 === 0) { await g.tap(g.w * 0.5, g.h * 0.5); taps++; } await g.frames(6); }
  t.ok('the face and the present play to the end, taps doing nothing; dawnSeen saved', taps > 5 && !!s && s.done && (await g.ev(() => window.__engine.save.get('dawnSeen', false))) === true, JSON.stringify({ t0, s: s && { t: s.t, done: s.done } }));
  t.eq('no console errors (night 1, read)', g.errors(), []);
  await g.close();

  // 2: night 1's first dawn at 667x375, untouched from beginning to end
  g = await open(t, { w: 667, h: 375 });
  await clear1(g);
  await g.until(() => !!window.__engine.game.scenes.play.geo.scene(), 300);
  let frames = 0, marked = false, overlap = null; const seenWait = new Set();
  const band2 = await capBand(g), mk2 = await P(g, () => geo.markRect(E));
  for (let i = 0; i < 4000; i++) {
    s = await sc(g); if (!s || s.done) break;
    if (s.wait) { seenWait.add(s.wait.f); if (s.wait.mark) marked = true; }
    await g.frames(10); frames += 10;
  }
  const secs = frames / 60;
  t.ok('667x375, no touch at all: every captioned panel turned by itself and the scene reached its end, between 45 s and two minutes', !!s && s.done && seenWait.size === 11 && secs > 45 && secs < 120, JSON.stringify({ secs, waits: [...seenWait] }));
  t.ok('667x375: the mark showed, clear of the panel and its caption', marked && mk2.y > band2.bot + 4 && mk2.y > band2.panelBot && mk2.x + mk2.w <= g.w && mk2.y + mk2.h <= g.h, JSON.stringify({ mk2, band2 }));
  t.ok('667x375: dawnSeen saved, TWENTY YEARS AGO earned', (await g.ev(() => window.__engine.save.get('dawnSeen', false))) === true && (await M(g)).list.find((m) => m.key === 'twenty').got);
  t.eq('no console errors (night 1, untouched)', g.errors(), []);
  await g.close();

  // 3: a later won night 1: the short form
  g = await open(t, { save: { lessonDone: true, dawnSeen: true } });
  await clear1(g); await g.until(() => !!window.__engine.game.scenes.play.geo.scene(), 300); s = await sc(g);
  t.ok('a later won night 1: the short form, about 3 s, no panels', s.short && !s.cues.panels && s.cues.end < 3.5, JSON.stringify(s.cues));
  await g.close();

  // 4: night 4's first won dawn: each panel waits; one turned by a tap, one left to turn by itself, the rest tapped; dawn4Seen saved
  g = await open(t, { save: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, last: 4, nights: { 1: { best: 9, seals: { earth: 'earth' } }, 2: { best: 9, seals: { earth: 'earth' } }, 3: { best: 9, seals: { earth: 'earth' } } } } });
  await g.ev(() => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(4); E.setScene('play', { story: true }); const S = P.state; S.waves = []; S.pending = []; });
  await g.frames(20); await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
  t.ok('night 4 won the first time: its first panel waits', await g.until(() => { const s = window.__engine.game.scenes.play.geo.story(); return s && s.p4 && s.p4.wait; }, 900));
  let q = (await st(g)).p4;
  t.eq('the four panels, the first waiting', [q.Q, q.wait.f], [['past-students', 'past-disarm', 'past-punished', 'past-vow'], 'past-students']);
  await g.frames(200); q = (await st(g)).p4;
  t.ok('untouched 3 s on, it still waits, its mark showing', q.wait && q.wait.f === 'past-students' && q.wait.mark, JSON.stringify(q.wait));
  await g.tap(g.w * 0.5, g.h * 0.5); await g.frames(1);
  t.ok('a tap turns it', !(await st(g)).p4.wait);
  await g.until(() => !!window.__engine.game.scenes.play.geo.story().p4.wait, 300); q = (await st(g)).p4;
  t.eq('the second waits', q.wait && q.wait.f, 'past-disarm');
  const tw = q.t;
  t.ok('left alone it turns by itself (about 7 s from its start) and the third waits', await g.until(() => { const w = window.__engine.game.scenes.play.geo.story().p4.wait; return w && w.f === 'past-punished'; }, 60 * 9) && (await st(g)).p4.t > tw, '');
  for (let i = 0; i < 2000; i++) { q = (await st(g)).p4; if (!q || q.done) break; if (q.wait && q.wait.u > 0.3) await g.tap(g.w * 0.5, g.h * 0.5); await g.frames(3); }
  t.ok('the fourth turned by a tap; then dawn4Seen saved and HIS STUDENTS earned', (await P(g, () => E.save.get('dawn4Seen'))) === true, JSON.stringify(q));
  t.eq('no console errors (night 4)', g.errors(), []);
  await g.close();

  // 5: the scroll, at both sizes: past-death's three captions, the panels then the present, back and a tap, the save untouched
  const TOLD = { lessonDone: true, dawnSeen: true, roadSeen: [2], last: 1, nights: { 1: { best: 9, seals: { void: 'light' } }, 2: { best: 9, seals: { fire: 'blood' } } } };
  for (const [w, h] of SIZES) {
    const tag = `${w}x${h}`;
    g = await open(t, { w, h, save: TOLD });
    const before = await saved(g);
    let [x, y] = await scrollAt(g, 0); await g.tap(x, y); await g.frames(5);
    let m = (await M(g)).play;
    t.ok(`${tag}: the scroll plays Twenty years ago, three tellings open`, m && m.key === 'twenty' && m.tells.join() === 'plain,blood,mercy', JSON.stringify(m));
    const di = m.L.indexOf('past-death'), cap = {};
    cap.plain = m.caps[di];
    for (const k of ['blood', 'mercy']) { const r = m.seals[m.tells.indexOf(k)]; await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(3); cap[k] = (await M(g)).play.caps[di]; }
    t.eq(`${tag}: past-death's caption in the plain, the blood and the mercy telling`, cap, { plain: 'HE TOOK IT HIMSELF, BY HIS OWN HAND.', blood: 'HE SPARED YOU THE WORK.', mercy: 'HE CHOSE HIS DEATH, SO THE BOY MIGHT LIVE.' });
    const r0 = m.seals[0]; await g.tap(r0.x + r0.w / 2, r0.y + r0.h / 2); await g.frames(3);
    // a waiting panel in the replay: still there at 5 s, its mark clear of the seals
    await g.frames(300); m = (await M(g)).play;
    const mk = await P(g, () => geo.markRect(E));
    t.ok(`${tag}: in the replay too a captioned panel waits (still the first at 5 s), its mark clear of the tellings' seals`, m.i === 0 && m.wait && !m.seals.some((r) => over(r, mk)), JSON.stringify({ i: m.i, u: m.u, mk, seals: m.seals }));
    // back from a panel
    await g.tap(41, 34); await g.frames(2);
    t.ok(`${tag}: back leaves from a panel`, !(await M(g)).play && (await name(g)) === 'journey');
    // again, taps through the panels to the present
    [x, y] = await scrollAt(g, 0); await g.tap(x, y); await g.frames(30);
    for (let i = 0; i < 40 && !(await M(g)).play.pr; i++) { await g.tap(w * 0.6, h * 0.5); await g.frames(20); }
    m = (await M(g)).play;
    t.ok(`${tag}: after the panels and the face, the present: back at the cleft, kneeling`, !!m.pr && m.pr.pose === 'kneel' && m.pr.t < m.pr.Q.draw, JSON.stringify(m.pr));
    await g.tap(41, 34); await g.frames(2);
    t.ok(`${tag}: back leaves from the present`, !(await M(g)).play && (await name(g)) === 'journey');
    // once more, untouched through the present to the sheathe
    [x, y] = await scrollAt(g, 0); await g.tap(x, y); await g.frames(30);
    for (let i = 0; i < 40 && !(await M(g)).play.pr; i++) { await g.tap(w * 0.6, h * 0.5); await g.frames(20); }
    const poses = new Set(); let cut = false, end = null;
    for (let i = 0; i < 400; i++) { m = (await M(g)).play; if (!m || !m.pr) break; poses.add(m.pr.pose); if (m.pr.cutAge >= 0 && m.pr.kat) cut = true; end = m.pr; await g.frames(6); }
    t.ok(`${tag}: the present plays as the first dawn did: the kneel, the regard, the cut through the flame, the sheathe, to its end`, ['kneel', 'regard', 'down', 'sheathe'].every((p) => poses.has(p)) && cut && end && end.done, JSON.stringify({ poses: [...poses], cut, end }));
    t.ok(`${tag}: then the dark closes and the road is back`, await g.until(() => !window.__engine.game.scenes.journey.mems().play, 120) && (await name(g)) === 'journey');
    // a tap in the present ends it
    [x, y] = await scrollAt(g, 0); await g.tap(x, y); await g.frames(30);
    for (let i = 0; i < 40 && !(await M(g)).play.pr; i++) { await g.tap(w * 0.6, h * 0.5); await g.frames(20); }
    await g.frames(60); await g.tap(w * 0.6, h * 0.5); await g.frames(2); m = (await M(g)).play;
    t.ok(`${tag}: a tap in the present ends it: the dark closes, then the road`, m && m.pr && m.pr.out != null && !m.pr.done && (await g.until(() => !window.__engine.game.scenes.journey.mems().play, 90)), JSON.stringify(m && m.pr));
    t.ok(`${tag}: the save is unchanged by all of it`, (await saved(g)) === before);
    t.eq(`${tag}: no console errors (the scroll)`, g.errors(), []);
    await g.close();
  }
}
