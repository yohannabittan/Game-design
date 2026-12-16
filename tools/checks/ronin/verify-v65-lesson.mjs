// Verifier v65, acceptance 3 and v0.37.1's lesson: the first lesson from a fresh save, start to end, by real strokes and taps, as a player who
// does what is asked, then as a clumsy first-time player. Set up by hand (said): a fresh save; night 1 picked and the play scene entered with the
// lesson, as the road's first tap on night 1 does (journey scene, line `lesson: NT.id === 1 && !lessonDone()`). Everything after is real input.
import { tap, line, scr } from './_verify-v65-kit.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

const OUT = process.env.OUT;
async function begin(t, w = 874, h = 402) {
  const g = await t.boot({ slug: 'ronin', w, h });
  await g.ev(() => { const E = window.__engine; E.game.scenes.play.geo.pickNight(1); E.setScene('play', { lesson: true, story: true }); return 1; });
  await g.until(() => window.__engine.game.scenes.play.geo.art().nin.ok, 900);
  g.S = (fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
  g.L = () => g.S(() => { const l = geo.lesson(); return l ? { ...l, scene: E.sceneName, lesson: !!S.lesson, pk: S.pk && S.pk.ph, kills: S.kills, dis: S.disarms, n: S.fighters.filter((f) => !f.dead && !f.disarmed).length, kit: (S.fighters.find((f) => f.id === l.e) || {}).kit || null } : { scene: E.sceneName, lesson: !!S.lesson, done: E.save.get('lessonDone', false) }; });
  g.ready = async (i, max = 900) => g.until((i) => { const l = window.__engine.game.scenes.play.geo.lesson(); return l && l.i === i && !l.busy; }, max, i);
  return g;
}
// a stroke across a segment's middle (stage), from `side` of it, n frames
async function across(g, s, u = 0.5, L = 22, n = 4) {
  const p = [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u], d = Math.hypot(s[2] - s[0], s[3] - s[1]) || 1, nx = -(s[3] - s[1]) / d, ny = (s[2] - s[0]) / d;
  const a = await scr(g, p[0] - nx * L, p[1] - ny * L), b = await scr(g, p[0] + nx * L, p[1] + ny * L); await line(g, [a.x, a.y], [b.x, b.y], n);
}
const man = (g) => g.S(() => { const l = geo.lesson(), e = S.fighters.find((f) => f.id === l.e) || S.fighters.find((f) => !f.dead && !f.disarmed); if (!e) return null; const k = geo.nKunai(e); return { id: e.id, kit: e.kit, state: e.state, body: geo.bodySeg(e), steel: geo.steelEdges(e).map((x) => x.s), hand: geo.handW(e), kunai: k && k.s, x: e.x }; });
const shot = async (g, name) => { if (OUT) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/lesson-${name}.png`, await g.page.screenshot()); } };

export default async function (t) {
  const log = [];
  // ---- the player who does what is asked
  { const g = await begin(t);
    t.ok('fresh save: the lesson begins at step 1', await g.ready(0), JSON.stringify(await g.L()));
    let m = await man(g); log.push({ step: 0, m: { kit: m.kit, state: m.state } }); await shot(g, '1-body');
    // step 1: through his body (low, clear of his kunai)
    await across(g, m.body, 0.6, 30, 5);
    t.ok('step 1 passed by a stroke through him', await g.ready(1, 900), JSON.stringify(await g.L()));
    m = await man(g); log.push({ step: 1, m: { kit: m.kit, state: m.state, steel: m.steel.length, x: m.x } }); await shot(g, '2-blade');
    t.eq('step 2 is taught with a swordsman', m.kit, 'slash');
    t.ok('step 2: his blade is steel that stops a stroke', m.steel.length > 0, JSON.stringify(m));
    t.eq('step 2 says HIS BLADE STOPS YOURS.', (await g.L()).line, 'HIS BLADE STOPS YOURS.');
    await across(g, m.steel[0], 0.7, 18, 3); await g.frames(20);
    let l = await g.L(); log.push({ after: 'blade stroke', l });
    t.ok(`step 2: a stroke on his blade clanks (line now ${l.line})`, l.line === 'STEEL BLOCKS. YOU ARE OPEN.', JSON.stringify(l));
    await g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return l && !l.busy && l.line === 'GO ROUND IT.'; }, 600); await g.frames(10);
    l = await g.L(); log.push({ after: 'clank wait', l }); await shot(g, '2b-round');
    m = await man(g);
    // go round it: through his body below the blade
    { const y = Math.max(m.body[1], m.body[3]) - 15, a = await scr(g, m.x + 60, y), b = await scr(g, m.x - 50, y); await line(g, [a.x, a.y], [b.x, b.y], 5); } // low, from his far side
    t.ok('step 2 passed by going round the blade into his body', await g.ready(2, 900), JSON.stringify(await g.L()));
    m = await man(g); log.push({ step: 2, m: { kit: m.kit, state: m.state, kunai: !!m.kunai } }); await shot(g, '3-hand');
    t.eq('step 3 is a thrower', m.kit, 'throw');
    // his kunai held out: a stroke on it near its tip
    { const s = m.kunai, h = m.hand, d0 = Math.hypot(s[0] - h[0], s[1] - h[1]), d1 = Math.hypot(s[2] - h[0], s[3] - h[1]), tip = d1 > d0 ? [s[2], s[3]] : [s[0], s[1]]; await across(g, [h[0], h[1], tip[0], tip[1]], 0.9, 9, 2); }
    await g.frames(20); l = await g.L(); log.push({ after: 'kunai stroke', l });
    t.ok(`step 3: a stroke on the kunai in his fist disarms him (line ${l.line})`, l.dis === 1 && l.line === 'DISARMED. NO BLOOD.', JSON.stringify(l));
    t.ok('step 3 passed', await g.ready(3, 900), JSON.stringify(await g.L()));
    // step 4: the kunai from the air: wait for it held, then cut it
    await g.until(() => window.__engine.game.scenes.play.state.shots.some((k) => !k.dead && k.held), 600);
    let k = await g.S(() => { const q = S.shots.find((k) => !k.dead); return q && [q.x, q.y]; }); await shot(g, '4-air');
    if (k) { const a = await scr(g, k[0], k[1] - 25), b = await scr(g, k[0], k[1] + 25); await line(g, [a.x, a.y], [b.x, b.y], 3); }
    l = await g.L(); log.push({ after: 'air cut 1', l });
    // second throw at full speed: wait until a kunai is within 90 of him and cut it
    for (let tries = 0; tries < 4 && (await g.L()).i === 3; tries++) {
      const ok = await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.shots.some((k) => !k.dead && Math.abs(k.x - 437) < 95); }, 600);
      if (!ok) break;
      k = await g.S(() => { const q = S.shots.find((k) => !k.dead); return q && [q.x, q.y]; });
      if (k) { const a = await scr(g, k[0] - 10, k[1] - 30), b = await scr(g, k[0] - 10, k[1] + 30); await line(g, [a.x, a.y], [b.x, b.y], 1); }
      await g.frames(30);
    }
    t.ok('step 4 passed by cutting the kunai from the air', await g.ready(4, 900), JSON.stringify(await g.L()));
    // step 5: the star: wait until the men stand ready, the ghost tap shows; tap the field first (nothing), then the shuriken
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.fighters.length && S.fighters.filter((f) => !f.dead).every((f) => f.held); }, 900);
    await g.frames(40); await shot(g, '5-star');
    const r = await g.S(() => geo.shu());
    const fld = await scr(g, 437, 150); await tap(g, fld.x, fld.y); await g.frames(5);
    if (OUT) { await g.page.screenshot({ path: `${OUT}/lesson-5-zoom.png`, clip: { x: 0, y: 0, width: 220, height: 160 } }); }
    t.eq('step 5: a tap in the field starts nothing', (await g.L()).pk, null);
    await tap(g, r.x + r.w / 2, r.y + r.h / 2);
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.pk && S.pk.ph === 'draw'; }, 200);
    t.eq('step 5: a tap on the shuriken starts bullet time', (await g.L()).pk, 'draw'); await shot(g, '5b-bt');
    // mark each man's hand
    const hands = await g.S(() => S.fighters.filter((f) => !f.dead && !f.disarmed).map((f) => geo.handW(f)).filter(Boolean));
    for (const h of hands) { const a = await scr(g, h[0] - 14, h[1] - 14), b = await scr(g, h[0] + 14, h[1] + 14); await line(g, [a.x, a.y], [b.x, b.y], 3); }
    await tap(g, fld.x, fld.y); t.eq('step 5: in bullet time, marked, a tap in the field does not sheathe', (await g.L()).pk, 'draw');
    await tap(g, r.x + r.w / 2, r.y + r.h / 2); await g.frames(2);
    t.ok('step 5: a tap on the shuriken sheathes', (await g.L()).pk !== 'draw', JSON.stringify(await g.L()));
    await g.until(() => !window.__engine.game.scenes.play.state.lesson, 900);
    l = await g.L(); log.push({ end: l });
    t.ok('the lesson ends into night 1 and is marked done', !l.lesson && (await g.ev(() => window.__engine.save.get('lessonDone', false))), JSON.stringify(l));
    await g.close(); }
  if (process.env.LOG) writeFileSync(process.env.LOG, JSON.stringify(log, null, 1));
}
