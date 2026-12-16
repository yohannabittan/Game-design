// v0.30, the duel's stills and GIF for docs/games/ronin/frames-v30/ (run by name: node tools/checks/run.mjs ronin _film-duel --jobs 1):
// the road with the student; the ring lesson; held open with the white and red marks; a plate flying; the stagger; each end card; half a
// minute of fight. Real taps and strokes through the input path; set up directly (and said): the save, a bar filled near its end.
import { mkdirSync, rmSync } from 'node:fs';
import { framesToGif } from '../../sketch.mjs';

const OUT = new URL('../../../docs/games/ronin/frames-v30/', import.meta.url).pathname, TMP = OUT + '_tmp/';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const D = (g) => P(g, () => { const d = geo.duel(); delete d.log; return d; });
const BASE = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, wear: { sword: 'e1' }, nights: { 3: { best: 5, seals: { void: 'wind' } } }, last: 4 };
const ALL = ['parry', 'white', 'plate', 'body', 'tap', 'sweep', 'thrust', 'feint', 'knife', 'knife2', 'cross', 'leap'];
const save = (seen, duels = {}) => ({ __v: 13, data: { ...BASE, duels, duelSeen: seen } });
const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
async function line(g, a, b, frames = 4, each) {
  const [A, B] = await P(g, () => [geo.toScreen(arg[0][0], arg[0][1]), geo.toScreen(arg[1][0], arg[1][1])], [a, b]);
  await g.down(A.x, A.y); for (let i = 1; i <= frames; i++) { await g.frames(1); await g.move(A.x + (B.x - A.x) * i / frames, A.y + (B.y - A.y) * i / frames); if (each) await each(); } await g.frames(1); await g.up(B.x, B.y); await g.frames(1);
}
const across = (d) => { const m = mix(d.grip, d.tip, 0.55), u = unit(d.grip, d.tip), n = [-u[1], u[0]]; return [[m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45]]; };
const handLine = (d) => [[d.hand[0] - d.s * 50, d.hand[1] + 40], d.hand];
const plateLine = (d, z) => { const c = d.plateAt[z].s, m = mix([c[0], c[1]], [c[2], c[3]], 0.5); return [z === 0 ? [m[0], m[1] - 70] : z === 1 ? [m[0] + d.s * 75, m[1] - 10] : [m[0] + d.s * 55, m[1] + 45], m]; };
async function duel(g) { await P(g, () => { E.setScene('play', { duel: true }); return 1; }); await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok && window.__engine.game.scenes.play.geo.art().ron.ok, 600); await g.frames(2); }
const shot = (g, name) => g.page.screenshot({ path: OUT + name });

export default async function (t) {
  mkdirSync(OUT, { recursive: true });
  // the road with the student, and with both his marks
  for (const [name, duels] of [['road-student.png', {}], ['road-student-marks.png', { 4: { spared: true, fell: true, tries: 3, best: 41.2 } }]]) {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, dpr: 1, raw: save([], duels) });
    await P(g, () => { E.setScene('journey'); return 1; }); await g.until(() => window.__engine.game.scenes.journey.road().on, 600); await g.frames(30);
    await shot(g, name); await g.close();
  }
  // the first try: the ring lesson, held open with both sets of marks, a plate flying
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, dpr: 1, raw: save([]) }); await duel(g);
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.win && d.toBlow < 0.55; }, 600); await shot(g, 'lesson-ring.png');
    const d0 = await D(g); await line(g, ...across(d0), 3); await g.frames(40); await shot(g, 'lesson-open-marks.png');
    await line(g, ...plateLine(await D(g), 1), 3); await g.frames(30);
    await line(g, ...plateLine(await D(g), 1), 3); await g.frames(30);
    await line(g, ...plateLine(await D(g), 1), 3); await g.frames(5); await shot(g, 'plate-flying.png');
    t.ok('filmed: the chest plate flew in the lesson opening', !(await D(g)).plates[1].on, '');
    await g.close();
  }
  // the stagger and the fall; spared; lost
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, dpr: 1, raw: save(ALL) }); await duel(g);
    await P(g, () => { S.duel.red = 16; S.duel.plates.forEach((q) => { q.on = false; }); return 1; }); // red near full (16 of 18), plates gone (set directly)
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.win && d.toBlow > 0.15; }, 600);
    await line(g, ...across(await D(g)), 3); let d = await D(g); const b = mix([d.body[0], d.body[1]], [d.body[2], d.body[3]], 0.5);
    await line(g, [b[0] + d.s * 80, b[1] - 40], b, 3); await g.frames(30); await shot(g, 'stagger.png');
    d = await D(g); await line(g, [b[0] + d.s * 60, b[1] - 70], [b[0] - d.s * 30, b[1] + 50], 3); await g.frames(20); await shot(g, 'fell.png');
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400); await g.frames(20); await shot(g, 'card-fell.png');
    await duel(g); await P(g, () => { S.duel.white = 16; return 1; }); // white near full (16 of 18, set directly)
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.win && d.toBlow > 0.15; }, 600);
    await line(g, ...across(await D(g)), 3); await line(g, ...handLine(await D(g)), 3); await g.frames(50); await shot(g, 'spared-kneel.png');
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400); await g.frames(20); await shot(g, 'card-spared.png');
    await duel(g); await g.until(() => window.__engine.game.scenes.play.geo.duel().over === 'lost', 3000); await g.frames(70); await shot(g, 'lost-fall.png');
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400); await g.frames(20); await shot(g, 'card-lost.png');
    await g.close();
  }
  // half a minute of fight, lessons passed: parries, hands, plates, a knife, the tap
  {
    const g = await t.boot({ slug: 'ronin', w: 667, h: 375, dpr: 1, raw: save(ALL) }); await duel(g);
    const dir = TMP + 'fight/'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    let n = 0, f = 0, k = 0; const snap = async () => { if (f++ % 8 === 0) await g.page.screenshot({ path: `${dir}${String(n++).padStart(4, '0')}.png` }); };
    const want = ['hand', 1, 'pole', 1, 0, 'hand', 2, 0, 'hand', 1];
    while (f < 1800) {
      const d = await D(g); if (d.over) break;
      if (d.kn.length && Math.abs(d.kn[0][0] - 437) < 80) { const q = d.kn[0], L = Math.hypot(q[2], q[3]), ux = q[2] / L, uy = q[3] / L, c = [q[0] + ux * 30, q[1] + uy * 30]; await line(g, [c[0] - uy * 40, c[1] + ux * 40], [c[0] + uy * 40, c[1] - ux * 40], 2, snap); continue; }
      if (d.focus >= 1 && d.ph === 'idle') { const c = await P(g, () => geo.shu()); await g.tap(c.x + c.w / 2, c.y + c.h / 2); f += 3; continue; } // v0.38: on the shuriken
      if (d.open > 0 && d.openT > 0.12 && d.ph !== 'stagger') { const w = want[k++ % want.length]; let L;
        if (w === 'hand') L = handLine(d); else if (w === 'pole') { const m = mix([d.pole[0], d.pole[1]], [d.pole[2], d.pole[3]], 0.95), u = unit([d.pole[0], d.pole[1]], [d.pole[2], d.pole[3]]), nn = [-u[1], u[0]]; L = [[m[0] + nn[0] * 30, m[1] + nn[1] * 30], [m[0] - nn[0] * 30, m[1] - nn[1] * 30]]; }
        else { const z = d.plates[w].on ? w : d.plates.findIndex((q) => q.on); if (z < 0) L = handLine(d); else L = plateLine(d, z); }
        await line(g, ...L, 3, snap); continue; }
      if (d.win && !d.open && d.toBlow < 0.3 && d.toBlow > 0.12 && d.ph === 'wind') { await line(g, ...across(d), 3, snap); continue; }
      await g.frames(1); await snap();
    }
    await framesToGif(dir, OUT + 'fight.gif', 7.5, 380);
    t.ok('filmed: half a minute of fight', n > 200, n);
    await g.close();
  }
  rmSync(TMP, { recursive: true, force: true });
}
