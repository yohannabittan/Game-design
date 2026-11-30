// v0.4 A and B joined: B reads A's counts (a night of disarms with nobody dead, at the saint's score, earns the sword saint's way by play and keeps a pale moon);
// impact frames fire on kills and on a bullet time's resolution with dead, never on a disarm; the multiplier is hidden at x1.0, shows from the
// second clean action, and sits under the incense stick; a tap ends bullet time once something is marked, and does nothing before.
import { run, RX } from './_verify-kit.mjs';

const hand = (g, id) => g.S(() => geo.handW(S.fighters.find((e) => e.id === arg)), id);
const down = (p) => [[p[0], p[1] - 25], [p[0], p[1] + 25]];

export default async function (t) {
  // a scripted night of disarms, by play: three men walk in one after another, each chopped through his fist; the incense burns out; dawn
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await run(t, { w, h });
    await g.S(() => { S.inv = 99; S.lives = 3; S.impLog = []; return 1; });
    const moon0 = await g.S(() => geo.moon());
    for (const [kit, x] of [['slash', RX + 170], ['hop', RX - 170], ['brute', RX + 190]]) {
      const id = await g.put(kit, x, { still: true }); await g.frames(3);
      await g.cut(down(await hand(g, id)), 3); await g.frames(2);
      const f = await g.f(id);
      t.ok(`${w}x${h}: the ${kit} chopped through his fist is disarmed`, f && f.disarmed && !f.dead, JSON.stringify(f && f.state));
    }
    const mid = await g.S(() => ({ night: geo.night(), imp: (S.impLog || []).length, moon: geo.moon() }));
    t.ok(`${w}x${h}: B reads A's counts: 3 disarmed, no casualties`, mid.night.dis === 3 && mid.night.cas === 0, JSON.stringify(mid.night));
    t.ok(`${w}x${h}: no impact frame for a disarm`, mid.imp === 0, JSON.stringify(mid));
    t.ok(`${w}x${h}: a night of only disarms keeps a pale moon`, mid.moon === moon0, JSON.stringify({ moon0, moon: mid.moon }));
    await g.S(() => { S.clock = 0.02; S.score = Math.max(S.score, T.ways.saintScore); return 1; }); // v0.5: the saint also needs the samurai's score
    await g.until(() => window.__engine.game.scenes.play.state.over, 900);
    const d = await g.S(() => S.dawn && { ways: S.dawn.ways, top: S.dawn.top, cas: S.dawn.cas, dis: S.dawn.dis });
    t.ok(`${w}x${h}: the disarmed run off, the roof clears, dawn; the sword saint's way earned by play`, d && d.top === 'saint' && d.ways.includes('saint') && d.dis === 3 && d.cas === 0, JSON.stringify(d));
  }
  // one kill reddens the moon a little and spoils the saint's way
  {
    const g = await run(t);
    await g.S(() => { S.inv = 99; return 1; });
    const m0 = await g.S(() => geo.moon());
    const id = await g.put('hop', RX + 170, { still: true }); await g.frames(3);
    const f = await g.f(id), y = Math.max(f.body[1], f.body[3]) - 12;
    await g.cut([[f.body[0] - 40, y], [f.body[0] + 40, y]], 3); await g.frames(2);
    const r = await g.S(() => ({ night: geo.night(), moon: geo.moon(), imp: (S.impLog || []).length }));
    t.ok('a kill: one casualty, an impact frame, a redder moon', r.night.cas === 1 && r.imp === 1 && r.moon !== m0, JSON.stringify({ r, m0 }));
  }
  // bullet time: two disarmed and one cut; a tap ends it; one impact frame, for the cut man only. A tap before any mark does nothing.
  {
    const g = await run(t);
    await g.S(() => { S.inv = 99; S.impLog = []; return 1; });
    const ids = [await g.put('slash', RX + 150, { still: true }), await g.put('brute', RX - 170, { still: true }), await g.put('hop', RX + 290, { still: true })];
    await g.frames(5); await g.full(); await g.press(RX, 60);
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    await g.press(RX, 60); await g.frames(3);
    const early = await g.S(() => S.pk && S.pk.ph);
    t.ok('in bullet time, a tap before anything is marked does nothing: it goes on', early === 'draw', String(early));
    for (const id of ids.slice(0, 2)) await g.cut(down(await hand(g, id)), 3);
    const f = await g.f(ids[2]), y = Math.max(f.body[1], f.body[3]) - 12;
    await g.cut([[f.body[0] - 30, y], [f.body[0] + 30, y]], 3);
    const m = await g.S(() => S.pk.marks.map((q) => q.k).sort().join(','));
    t.eq('two hands, one body: marks', m, 'cut,dis,dis');
    const t0 = await g.S(() => S.now);
    await g.press(RX, 60);
    await g.until(() => window.__engine.game.scenes.play.state.pk.ph !== 'draw', 200);
    const t1 = await g.S(() => S.now);
    t.ok('a tap ends bullet time at once: the replay starts', t1 - t0 < 0.3, `${(t1 - t0).toFixed(2)} s`);
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 600);
    const r = await g.S(() => ({ log: (S.impLog || []).length, cas: geo.night().cas, dis: geo.night().dis }));
    t.ok('resolved: one impact frame for the group (the one cut man), two disarmed, one casualty', r.log === 1 && r.cas === 1 && r.dis === 2, JSON.stringify(r));
  }
  // all disarmed in bullet time: no impact frame
  {
    const g = await run(t);
    await g.S(() => { S.inv = 99; S.impLog = []; return 1; });
    const id = await g.put('slash', RX + 150, { still: true });
    await g.frames(5); await g.full(); await g.press(RX, 60);
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    await g.cut(down(await hand(g, id)), 3);
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900);
    const r = await g.S(() => ({ log: (S.impLog || []).length, dis: geo.night().dis }));
    t.ok('a bullet time of disarms only resolves with no impact frame', r.log === 0 && r.dis === 1, JSON.stringify(r));
  }
  // the multiplier: hidden at x1.0 (no action, one action), shown from the second, under the incense stick
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await run(t, { w, h });
    const at = async (n) => { await g.S(() => { S.chain = arg; S.chainBreak = null; S.chainAt = -9; return 1; }, n); await g.frames(2); return g.S(() => geo.chainShown()); };
    const r = [await at(0), await at(1), await at(2), await at(6)];
    t.ok(`${w}x${h}: the multiplier is hidden at x1.0 and shows from the second clean action (x1.1, then x1.5 at six)`, r[0] === null && r[1] === null && Math.abs(r[2].m - 1.1) < 1e-9 && Math.abs(r[3].m - 1.5) < 1e-9, JSON.stringify(r));
    const inc = await g.S(() => ({ ...geo.incense(), w: T.incense.w }));
    t.ok(`${w}x${h}: the multiplier's numeral at its biggest bump stays below the incense stick`, r[3].top > inc.y + inc.w / 2 + 2, JSON.stringify({ top: r[3].top, inc }));
  }
}
