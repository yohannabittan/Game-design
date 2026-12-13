// Run by name: [V_ROOT=<base dir>] V_NIGHTS=1,2,3,4,5 V_SIZES=874x402,844x390,667x375 [V_OUT=<file.jsonl>] node tools/checks/run.mjs ronin _verify-v60-arrive --jobs 1
// Verifier v60 (prd-v0.32 items 5 and 6, acceptance 5 and 6): whole untouched nights. A watcher in the page notes, for every man, where he is
// the first frame he can be touched (not hid): his distance from the ronin against his range plus 30, whether he is inside the screen, whether
// he stands on air, and when his first wind-up begins (seconds after he could first be touched); and the men of each wave by kind.
// Set up directly (and said here): the save (lessonDone, lines seen, nights 1 to 4 sealed), the night picked (geo.pickNight), his hearts set
// to 99 so the night runs to its end (hearts lost are counted). Nobody is touched.
import { appendFileSync } from 'node:fs';

const WATCH = `(() => {
  const E = window.__engine, P = E.game.scenes.play, G = P.geo, T = E.game.TUNING;
  const V = window.__V = { men: {}, waves: {}, lost: 0, last: null };
  const hook = () => {
    const S = P.state;
    if (S && !S.over) {
      const RX = G.gate ? G.gate().rx : 437, vw = P.view, sx = (x) => x * vw.s + vw.ox;
      for (const e of S.fighters) {
        let m = V.men[e.id];
        if (!m) { m = V.men[e.id] = { id: e.id, kit: e.kit, wave: S.wi, born: S.now, st0: e.state, door: !!e.door, eave: !!e.eave, x0: Math.round(e.x) }; V.waves[S.wi] = V.waves[S.wi] || {}; V.waves[S.wi][e.kit] = (V.waves[S.wi][e.kit] || 0) + 1; }
        if (m.touch == null && !e.dead && !e.disarmed && !G.hid(e)) {
          const sxp = sx(e.x);
          m.touch = S.now; m.tx = Math.round(e.x); m.ty = Math.round(e.y); m.tst = e.state; m.thop = !!e.hopping; m.side = Math.sign(e.x - RX);
          m.dist = Math.round(Math.abs(e.x - RX)); m.need = Math.round(G.rangeOf(e) + 30); m.onScreen = sxp > 0 && sxp < E.w; m.sx = Math.round(sxp);
        }
        if (m.touch != null && m.onScreen === false && m.seen == null) { const sxp = sx(e.x); if (sxp > 0 && sxp < E.w) m.seen = S.now; }
        if (m.wind == null && e.state === 'tell') { m.wind = S.now; m.windDist = Math.round(Math.abs(e.x - RX)); m.windTst = m.touch; }
        if (m.tst != null && m.landX == null && m.tst !== 'adv' && e.state === 'adv' && !e.hopping) { m.landX = Math.round(Math.abs(e.x - RX)); m.landY = Math.round(e.y); }
        if (e.state === 'adv' && e.hopping && Math.abs(e.vx) < 1 && !e.dead) m.hopInPlace = (m.hopInPlace || 0) + 1;
      }
      if (V.last != null && S.lives < V.last) V.lost++;
      V.last = S.lives;
    }
    requestAnimationFrame(hook);
  };
  requestAnimationFrame(hook);
})()`;

export default async function (t) {
  const root = process.env.V_ROOT || undefined, out = process.env.V_OUT;
  const nights = (process.env.V_NIGHTS || '1,2,3,4,5').split(',').map(Number), sizes = (process.env.V_SIZES || '874x402').split(',').map((s) => s.split('x').map(Number));
  for (const [w, h] of sizes) for (const id of nights) {
    const g = await t.boot({ slug: 'ronin', w, h, ...(root ? { root } : {}) });
    await g.ev((id) => { const E = window.__engine, P = E.game.scenes.play;
      E.save.set('lessonDone', true); E.save.set('linesSeen', [1, 2, 3, 4, 5]);
      E.save.set('nights', { 1: { seals: { fire: 'fire' } }, 2: { seals: { fire: 'blood' } }, 3: { seals: { fire: 'sword' } }, 4: { seals: { fire: 'fire' } } });
      P.geo.pickNight(id); E.setScene('play'); P.state.lives = 99; }, id);
    await g.ev(WATCH);
    await g.until(() => window.__engine.game.scenes.play.state.over, 60 * 120);
    const r = await g.ev(() => { const V = window.__V, S = window.__engine.game.scenes.play.state; return { over: !!S.over, lost: V.lost, waves: V.waves, men: Object.values(V.men) }; });
    const men = r.men.filter((m) => m.touch != null);
    const inside = men.filter((m) => ['climb', 'walkh', 'run', 'leap'].includes(m.st0) && !m.door && !m.eave && m.landX != null && m.landX < m.need);
    const near = men.filter((m) => m.st0 !== 'adv' && m.dist < m.need);
    const fastWind = men.filter((m) => m.wind != null && m.wind - m.touch < 0.4 - 1e-6);
    const off = men.filter((m) => !m.onScreen && m.st0 !== 'adv');
    const air = men.filter((m) => m.tst === 'adv' && !m.thop && m.ty < 320);
    const left = id === 5 ? men.filter((m) => m.side < 0) : [];
    const hop = men.filter((m) => m.hopInPlace);
    const row = { root: root ? 'base' : 'cand', night: id, size: `${w}x${h}`, over: r.over, lost: r.lost, men: r.men.length, waves: r.waves,
      landInside: inside.map((m) => [m.kit, m.st0, m.landX, m.need]), touchNear: near.map((m) => [m.kit, m.st0, m.tst, m.dist, m.need]),
      fastWind: fastWind.map((m) => [m.kit, m.st0, +(m.wind - m.touch).toFixed(2), m.windDist]), offScreen: off.map((m) => [m.kit, m.st0, m.tx, m.sx]),
      onAir: air.map((m) => [m.kit, m.st0, m.tx, m.ty]), fromLeft: left.map((m) => [m.kit, m.st0, m.tx]), hopInPlace: hop.map((m) => [m.kit, m.hopInPlace]) };
    if (out) appendFileSync(out, JSON.stringify(row) + '\n');
    t.ok(`${row.root} night ${id} ${row.size}: ${row.men} men, lost ${row.lost}; came down inside reach+30: ${JSON.stringify(row.landInside)}; touchable inside reach+30 (not walkers): ${JSON.stringify(row.touchNear)}; wind-up < 0.4 s after touchable: ${JSON.stringify(row.fastWind)}; touchable off screen: ${JSON.stringify(row.offScreen)}; on air: ${JSON.stringify(row.onAir)}; from the left (n5): ${JSON.stringify(row.fromLeft)}; hop in place: ${row.hopInPlace.length}`, r.over);
    await g.close();
  }
}
