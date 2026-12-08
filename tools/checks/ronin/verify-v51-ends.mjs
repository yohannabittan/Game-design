// v51 verifier (prd-v0.17): every night ends. Hands-off and unhurtable, night 1 reaches dawn, with nobody left on a perch, mid-climb or under the edge when the incense is out (nights 2 to 4 on their places:
// verify-v51-seen; nights 3 and 4 never reach dawn hands-off: swordsmen and the rest never leave, and dawn needs a clear field); hurtable and hands-off, each of nights 1 to 4 is lost in the ordinary way (three hearts, the fall). 844x390.
import { open, geo } from './_verify-v51-kit.mjs';

const UP = ['climb', 'walkh', 'run', 'cr', 'leap'];
async function toDawn(t, g, tag) {
  let stuck = [], out = null;
  for (let i = 0; i < 60 && !(await geo(g, () => !!S.dawn)); i++) {
    if (out == null) await g.until(() => { const S = window.__engine.game.scenes.play.state; return !!S.dawn || S.clock <= 0; }, 120); else await g.frames(60);
    if (out == null && (await geo(g, () => S.clock <= 0))) out = await geo(g, () => S.now);
    if (out != null) stuck = await geo(g, () => S.fighters.filter((e) => !e.dead && !e.gone && arg.includes(e.state)).map((e) => ({ id: e.id, kit: e.kit, st: e.state, t: e.st })), UP);
  }
  const end = await geo(g, () => ({ dawn: !!S.dawn, lost: S.dawn && S.dawn.lost, now: S.now, lives: S.lives, place: geo.place().on }));
  const longUp = stuck.filter((q) => q.t > 3);
  t.ok(`${tag}: reaches dawn, not lost; nobody up high or mid-climb for over 3 s once the incense is out`, end.dawn && !end.lost && !longUp.length, JSON.stringify({ end, out, longUp }));
  return { ...end, out };
}

export default async function (t) {
  {
    const g = await open(t, { n: 1 }); const e = await toDawn(t, g, 'night 1 (the hermitage), hands-off unhurtable');
    console.log('    night 1: ' + JSON.stringify(e)); t.eq('night 1: no console errors', g.errors(), []); await g.close();
  }
  {
    const g = await open(t, { n: 4, block: true });
    t.eq('night 4 with the road blocked is the rooftop', await geo(g, () => geo.place().on), null);
    await geo(g, () => { S.inv = 0; return 1; });
    await g.until(() => !!window.__engine.game.scenes.play.state.dawn, 60 * 75);
    const e = await geo(g, () => ({ dawn: !!S.dawn, lost: S.dawn && S.dawn.lost, lives: S.lives, clock: +S.clock.toFixed(1) }));
    console.log('    night 4 rooftop hurtable: ' + JSON.stringify(e));
    t.ok('night 4 on the rooftop fallback, hands-off and hurtable: plays and is lost the ordinary way', e.dawn && e.lost && e.lives === 0, JSON.stringify(e));
    t.eq('night 4 rooftop: no console errors but the blocked images', g.errors().filter((x) => !/road-(back|mid|ground)/.test(String(x))), []); await g.close();
  }
  for (const n of [1, 2, 3, 4]) {
    const g = await open(t, { n, inv: false });
    await geo(g, () => { S.inv = 0; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return !!S.dawn; }, 60 * 75);
    const e = await geo(g, () => ({ dawn: !!S.dawn, lost: S.dawn && S.dawn.lost, fall: S.dawn && !!S.dawn.fall, lives: S.lives, clock: +S.clock.toFixed(1), place: geo.place().on }));
    console.log(`    night ${n} hurtable: ${JSON.stringify(e)}`);
    t.ok(`night ${n}, hands-off and hurtable: lost the ordinary way (hearts gone, the fall) before the incense is out`, e.dawn && e.lost && e.fall && e.lives === 0 && e.clock > 0, JSON.stringify(e));
    t.eq(`night ${n} hurtable: no console errors`, g.errors(), []);
    await g.close();
  }
}
