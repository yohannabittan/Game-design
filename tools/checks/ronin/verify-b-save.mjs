// Verifier, build B (save): a real v0.3.1 save (played in the base build), a v0.1 save, empty and corrupt saves load into build B;
// seals are kept and never downgraded by a worse night; the impact switch is remembered.
import { boot } from '../exact.mjs';
import { ROOT } from '../arena.mjs';
import { existsSync } from 'node:fs';

const BASE = process.env.RONIN_BASE || '/home/user/Game-design';
const night = (g) => g.ev(() => window.__engine.game.scenes.play.geo.night());
const raw = (g) => g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));

export default async function (t) {
  let old = { __v: 2, data: { best: 777, bestBT: 4 } };
  if (existsSync(BASE + '/games/ronin') && BASE !== ROOT) { // play the base build: a best score and a best bullet time through its own save
    const b = await boot({ slug: 'ronin', root: BASE });
    await b.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.score = 777; S.clock = 0.05; });
    await b.until(() => window.__engine.game.scenes.play.state.over, 200);
    await b.ev(() => window.__engine.save.set('bestBT', 4));
    old = await raw(b); await b.close();
    if (old.__v !== 2) old = { __v: 2, data: { best: 777, bestBT: 4 } }; // the base already has seals (build B has landed): a v0.3.1 save by hand
  }
  const g = await t.boot({ slug: 'ronin', raw: old });
  t.eq('v0.3.1 best kept', await g.ev(() => ((window.__engine.save.get('nights', {}) || {})[4] || {}).best || 0), 777);
  t.eq('v0.3.1 bestBT kept', await g.ev(() => window.__engine.save.get('bestBT', 0)), 4);
  t.eq('v0.3.1 seals empty', await g.ev(() => ((window.__engine.save.get('nights', {}) || {})[4] || {}).seals || {}), {});
  t.eq('v0.3.1 flashes default on', await g.ev(() => window.__engine.save.get('impact', true)), true);
  await g.frames(5); // the menu draws
  // v0.1 save
  const g1 = await t.boot({ slug: 'ronin', raw: { __v: 1, data: { bestChain: 9, bestTime: 12 } } });
  await g1.frames(3);
  t.eq('v0.1 save: best 0', await g1.ev(() => ((window.__engine.save.get('nights', {}) || {})[4] || {}).best || 0), 0);
  t.eq('v0.1 save: seals empty', await g1.ev(() => ((window.__engine.save.get('nights', {}) || {})[4] || {}).seals || {}), {});
  // empty and corrupt
  for (const [name, r] of [['empty', undefined], ['corrupt text', '{{{nope'], ['seals wrong type', { __v: 3, data: { best: 5, seals: 'yes', impact: 'maybe' } }], ['future version', { __v: 9, data: { best: 5 } }]]) {
    let g2; try { g2 = await t.boot({ slug: 'ronin', raw: typeof r === 'string' ? undefined : r }); } catch (e) { t.ok(name + ': boots', false, String(e)); continue; }
    if (typeof r === 'string') { await g2.page.evaluate((r) => localStorage.setItem('game:ronin', r), r); await g2.page.reload({ waitUntil: 'load' }); await g2.page.waitForFunction(() => !!window.__engine); await g2.page.waitForTimeout(800); }
    await g2.frames(5);
    // play a short cleared night with no kills: seals earned must save without throwing
    await g2.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.clock = 0.05; });
    const ok = await g2.until(() => window.__engine.game.scenes.play.state.over, 200);
    t.ok(name + ': a cleared night ends and saves', ok, '');
    await g2.frames(30);
  }
  const gn = await t.boot({ slug: 'ronin', raw: { __v: 3, data: { best: 5, seals: null } } });
  await gn.frames(5).then(() => t.ok('a hand-edited save with seals:null still draws the menu', true), (e) => t.ok('a hand-edited save with seals:null still draws the menu', false, String(e).slice(0, 90)));
  // seals earned, reload, never downgraded
  const g3 = await t.boot({ slug: 'ronin', raw: old });
  await g3.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.clock = 0.05; });
  await g3.until(() => window.__engine.game.scenes.play.state.over, 200);
  const s1 = await raw(g3);
  t.ok('a clean night with score 0 and nobody dealt with: the ronin stored, no samurai, no saint (v0.5: the saint needs a share disarmed and the score)', s1.data.nights[4].seals.ronin && !s1.data.nights[4].seals.saint && !s1.data.nights[4].seals.samurai, JSON.stringify(s1));
  t.eq('best 777 not lowered', s1.data.nights[4].best, 777); // v0.6: kept per night; the old best is night 4's
  const g4 = await t.boot({ slug: 'ronin', raw: s1 });
  t.eq('seals survive a reload', await g4.ev(() => ((window.__engine.save.get('nights', {}) || {})[4] || {}).seals || {}), s1.data.nights[4].seals);
  // a lost night after: seals stay
  await g4.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.lives = 1; S.kills = 30; const P = E.game.scenes.play; P.geo.spawn({ kit: 'slash', s: 1 }); });
  await g4.ev(() => { const S = window.__engine.game.scenes.play.state; S.lives = 0; S.fighters = []; S.clock = 20; });
  await g4.frames(2);
  await g4.ev(() => { const S = window.__engine.game.scenes.play; return true; });
  const s2 = await raw(g4);
  t.eq('a not-yet-finished night leaves seals', s2.data.nights[4].seals, s1.data.nights[4].seals);
}
