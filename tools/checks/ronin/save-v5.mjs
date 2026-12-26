// Verifier, v0.6: the save. A real v0.5 save made by playing the base headlessly, then loaded into this build; older and broken saves; seals per night.
import { boot } from './_kit.mjs';

const nights = (g) => g.ev(() => window.__engine.save.get('nights', null));
const rawOf = (g) => g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
const endNight = async (g, score, kills = 3, dis = 0) => {
  await g.ev(([score, kills, dis]) => { const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; S.fighters = []; S.shots = []; S.score = score; S.kills = kills; S.bal = -kills; S.clock = 0.02; if (dis) S.dis = dis; }, [score, kills, dis]);
  await g.until(() => window.__engine.game.scenes.play.state.over, 1500);
  await g.frames(5);
};

export default async function (t) {
  // a v0.5 save, written out as v0.5 wrote it (version 3). The verifier first made it by playing the v0.5 build; once this build is the main checkout there is no v0.5 build to play, so it is a literal here.
  const old = { __v: 3, data: { best: 7600, bestBT: 4, seals: { ronin: true, samurai: true }, impact: false } };

  const g = await t.boot({ slug: 'ronin', raw: old });
  const n = await nights(g);
  t.ok('v0.5 save: best and seals move to night 4', n && n[4] && n[4].best === old.data.best && JSON.stringify(n[4].seals) === JSON.stringify({ earth: 'earth', fire: 'sword' }), JSON.stringify(n)); // v0.10: the ronin's seal earth, the samurai's sword
  t.eq('v0.5 save: nights 1 to 3 empty', [1, 2, 3].map((i) => n && n[i] || null), [null, null, null]);
  t.eq('v0.5 save: flashes stay off', await g.ev(() => window.__engine.save.get('impact', true)), false);
  t.eq('v0.5 save: bestBT kept', await g.ev(() => window.__engine.save.get('bestBT', 0)), old.data.bestBT || 0);
  t.eq('v0.5 save: no stray best/seals left', await g.ev(() => [window.__engine.save.get('best', 'gone'), window.__engine.save.get('seals', 'gone')]), ['gone', 'gone']);
  await g.frames(5);
  // night 4 shows open + kept in the journey (release): tap through
  await g.ev(() => { window.__engine.channel = 'release'; });
  t.eq('v0.5 save, release: night 4 open', await g.ev(() => [1, 2, 3, 4].map((i) => window.__engine.game.scenes.play.geo.nightOpen(i))), [true, false, false, true]);

  // other saves
  const cases = [
    ['v0.3', { __v: 2, data: { best: 2342, bestBT: 4, __muted: true } }, (d) => d.nights && d.nights[4].best === 2342],
    ['v0.1', { __v: 1, data: { bestChain: 9, bestTime: 12 } }, (d) => !d.nights || Object.keys(d.nights).length === 0],
    ['empty', undefined, (d) => !d.nights || Object.keys(d.nights).length === 0],
    ['garbage nights: string', { __v: 4, data: { nights: 'yes' } }, () => true],
    ['garbage nights: array', { __v: 4, data: { nights: [1, 2, 3] } }, () => true],
    ['garbage nights: nested junk', { __v: 4, data: { nights: { 1: 'x', 2: { best: 'lots', seals: [1] }, 3: { best: -5, seals: { ronin: 1 } }, 4: null, 9: { best: 1 } } } }, () => true],
    ['garbage nights: null', { __v: 4, data: { nights: null } }, () => true],
    ['v0.5 with seals as text', { __v: 3, data: { best: 5, seals: 'yes' } }, () => true],
  ];
  for (const [name, raw, ok] of cases) {
    let h; try { h = await t.boot({ slug: 'ronin', raw }); } catch (e) { t.ok(name + ': boots', false, String(e)); continue; }
    const d = await h.ev(() => ({ ...window.__engine.save.data }));
    t.ok(`${name}: loads as expected`, ok(d), JSON.stringify(d));
    await h.frames(10);
    // the journey draws and a night plays and ends on it
    await h.ev(() => window.__engine.setScene('journey')); await h.frames(40);
    await h.ev(() => { window.__engine.game.scenes.play.geo.pickNight(1); window.__engine.setScene('play'); }); await h.frames(3);
    await endNight(h, 100, 2);
    t.eq(`${name}: no console errors through the journey and a night`, h.errors(), []);
    const st = await h.ev(() => window.__engine.save.get('nights', null));
    t.ok(`${name}: a night 1 result is stored as an object`, st && typeof st === 'object' && !Array.isArray(st) && st[1] && st[1].best === 100, JSON.stringify(st));
  }

  // seals earned on night 2 and 3 are per night and never downgraded (v0.27: night 1, the brush night, has no red side, so the sword is earned on night 2)
  const s = await t.boot({ slug: 'ronin' });
  const go = async (id) => { await s.ev((id) => { window.__engine.game.scenes.play.geo.pickNight(id); window.__engine.setScene('play'); }, id); await s.frames(3); };
  await go(2); await endNight(s, 3100, 15);       // the sword on night 2 (its first red number, 15)
  await go(3); await endNight(s, 100, 2);         // earth only on 3
  let r = await nights(s);
  t.ok('night 2 has the sword seal, night 3 only the earth', JSON.stringify(r[2].seals) === '{"fire":"sword"}' && JSON.stringify(r[3].seals) === '{"earth":"earth"}' && !r[1], JSON.stringify(r));
  const raw = await rawOf(s);
  const s2 = await t.boot({ slug: 'ronin', raw });
  r = await nights(s2);
  t.ok('reload keeps both', r[2].seals.fire === 'sword' && r[3].seals.earth === 'earth' && r[2].best === 3100 && r[3].best === 100, JSON.stringify(r));
  const go2 = async (id) => { await s2.ev((id) => { window.__engine.game.scenes.play.geo.pickNight(id); window.__engine.setScene('play'); }, id); await s2.frames(3); };
  await go2(2); await endNight(s2, 50, 2);          // a worse night 2: nothing downgraded
  r = await nights(s2);
  t.ok('a worse night does not lower the best or the seals (it adds earth beside the sword)', r[2].best === 3100 && r[2].seals.fire === 'sword' && r[2].seals.earth === 'earth', JSON.stringify(r));
  await go2(2);
  await s2.ev(() => { const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; S.fighters = []; S.lives = 1; S.kills = 4; S.score = 9000; }); await s2.ev(() => { window.__engine.game.scenes.play.state.lives = 0; }); await s2.frames(120);
  r = await nights(s2);
  t.ok('a lost night 2 keeps the seals and best', r[2].best >= 3100 && r[2].seals.fire === 'sword' && r[2].seals.earth === 'earth', JSON.stringify(r));
}
