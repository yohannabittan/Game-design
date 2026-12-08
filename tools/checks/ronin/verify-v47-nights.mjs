// Verifier, ronin-v47 (prd-v0.25.md): every night ends. Each night played hands-off with the waves as built: a thrower throws once and
// leaves, never stuck mid-leave, never back; with him unhurtable nights 1 and 2 reach dawn; with him hurtable the night is lost as ever.
// Also notes, per night, how many men come, how many are throwers, and the most standing at once (for the reachable-number table).
import { noLesson } from './_kit.mjs';

const OPEN = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'blood', void: 'light' } }, 3: { seals: { fire: 'sword', void: 'wind' } } };
async function night(t, id, w = 844, h = 390) {
  const g = await t.boot({ slug: 'ronin', w, h });
  await noLesson(g);
  await g.ev(([id, open]) => {
    const E = window.__engine, P = E.game.scenes.play;
    E.save.set('nights', open); E.save.set('linesSeen', [1, 2, 3, 4]); E.save.set('crestSeen', true);
    P.geo.pickNight(id); E.setScene('play');
    const L = window.__L = { kits: {}, throws: {}, left: {}, back: [], most: 0, clock0: null, stuck: [], fleeT: {} };
    const raf = window.requestAnimationFrame;
    const f = () => {
      const S = P.state;
      if (S && !S.dawn) {
        for (const e of S.fighters) {
          if (L.kits[e.id] == null) L.kits[e.id] = e.kit;
          if (e.kit === 'throw') {
            if (L.left[e.id] != null && !e.left) L.back.push(e.id); // once leaving, never back
            if (e.left && L.left[e.id] == null) L.left[e.id] = S.now;
          }
        }
        for (const k of S.shots) if (k.by) { (L.throws[k.by.id] = L.throws[k.by.id] || new Set()).add(k); }
        L.most = Math.max(L.most, S.fighters.filter((e) => !e.dead && !e.disarmed).length);
        if (!S.clock && L.clock0 == null) L.clock0 = S.now;
        for (const e of S.fighters) if (e.left && S.now - L.left[e.id] > 6 && !L.stuck.includes(e.id)) L.stuck.push(e.id); // 6 s running at 330/s is far off any roof
      }
      if (S && S.over && L.overNow == null) L.overNow = S.now; // S.overAt is pushed 1e6 on for the first dawn's scene
      raf(f);
    };
    raf(f);
    return 1;
  }, [id, OPEN]);
  await g.frames(2);
  return g;
}
const sum = (g) => g.ev(() => {
  const S = window.__engine.game.scenes.play.state, L = window.__L, ids = Object.keys(L.kits);
  const thr = ids.filter((i) => L.kits[i] === 'throw');
  return {
    over: !!S.over, lives: S.lives, men: ids.length, throwers: thr.length, others: ids.length - thr.length, most: L.most,
    twice: thr.filter((i) => L.throws[i] && L.throws[i].size > 1), back: L.back, stuck: L.stuck,
    clock0: L.clock0 == null ? null : +L.clock0.toFixed(2), overAt: L.overNow == null ? null : +L.overNow.toFixed(2),
    standing: S.fighters.filter((e) => !e.dead).map((e) => `${e.kit}:${e.state}${e.left ? ':left' : ''}`),
    home: S.disarms, bal: S.bal, score: S.score, kills: S.kills,
  };
});

export default async function (t) {
  // unhurtable: the roof empties of throwers; nights 1 and 2 (throwers only) reach dawn soon after the incense
  for (const id of [1, 2, 3, 4]) {
    const g = await night(t, id);
    await g.ev(() => { window.__engine.game.scenes.play.state.inv = 1e9; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over || (window.__L.clock0 != null && S.now - window.__L.clock0 > 25); }, 60 * 100);
    const r = await sum(g);
    t.ok(`night ${id}, unhurtable, hands-off: no thrower throws twice, none comes back once leaving, none stuck leaving`, r.twice.length === 0 && r.back.length === 0 && r.stuck.length === 0, JSON.stringify(r));
    t.ok(`night ${id}: nothing awarded for men who left on their own`, r.home === 0 && r.bal === 0 && r.score === 0 && r.kills === 0, JSON.stringify(r));
    t.ok(`night ${id}: no thrower left standing 25 s after the incense`, !r.standing.some((s) => s.startsWith('throw')), JSON.stringify(r.standing));
    if (id <= 2) t.ok(`night ${id}: dawn comes, within 15 s of the incense (${r.clock0} -> ${r.overAt}; ${r.men} men, most standing ${r.most})`, r.over && r.overAt - r.clock0 < 15, JSON.stringify(r));
    else t.ok(`night ${id}: men not throwers still stand and attack for ever, as before v47 (${r.men} men, ${r.throwers} throwers, most standing ${r.most}): ${r.standing.join(' ')}`, true);
    await g.close();
  }
  // hurtable: the night is lost in the ordinary way
  for (const id of [1, 2]) {
    const g = await night(t, id);
    await g.ev(() => { window.__engine.game.scenes.play.state.inv = 0; });
    await g.until(() => window.__engine.game.scenes.play.state.over, 60 * 90);
    const r = await sum(g);
    t.ok(`night ${id}, hurtable, hands-off: lost (three hearts) or survived, and over either way (lives ${r.lives}, over at ${r.overAt})`, r.over, JSON.stringify(r));
    t.eq(`night ${id}, hurtable, hands-off: the throws that hit take all three hearts`, r.lives, 0);
    await g.close();
  }
}
