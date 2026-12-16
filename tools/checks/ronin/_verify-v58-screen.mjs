// Verifier, v58 (prd-v0.30), acceptance 1 and 12, the brief's point 5: small screens. At 667x375, 844x390 and 874x402: the student on the
// road (his touch box's size, whether it overlaps the stop's moon or its seals, a real tap on him reaching the duel, a real tap on the moon
// still beginning the night), and in the duel, at each blow's parry window (overhead, sweep, thrust, as his strings bring them), whether his
// weapon's steel, pole and fist are on screen and clear of the pause button. Stills are saved for looking at. Set up directly: the save
// (night 4 open, every lesson passed) and the road scrolled to stop 4 (as a drag would). Taps are real.
import { D, FRESH4, ALLSEEN } from './_verify-v58-kit.mjs';
const OUT = '/tmp/claude-0/-home-user-Game-design/c932dd82-9e8d-5f8c-a293-93f6599709c5/scratchpad/verify-v58/';
const SAVE = { ...FRESH4, data: { ...FRESH4.data, duelSeen: ALLSEEN } };
const inter = (a, b) => a && b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
export default async function (t) {
  for (const [w, h] of [[667, 375], [844, 390], [874, 402]]) {
    const tag = `${w}x${h}`;
    const g = await t.boot({ slug: 'ronin', w, h, raw: SAVE });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); await g.frames(10);
    await g.tap(w / 2, h / 2); await g.frames(40);
    await g.until(() => window.__engine.game.scenes.journey.road().on, 600);
    await g.ev(() => { const E = window.__engine, J = E.game.scenes.journey; J.off = Math.max(0, Math.min(J.road().max, 935 - (E.w / (E.h / 402)) / 2)); J.vel = 0; }); await g.frames(5);
    const R = await g.ev(() => { const E = window.__engine, J = E.game.scenes.journey; return { duel: J.duelRect(E), stop: J.stopRect(3, E), seals: J.sealsRect(3, E) }; });
    await g.page.screenshot({ path: OUT + `road-${tag}.png` });
    t.ok(`${tag}: the student's touch box is at least 44 px each way`, R.duel && R.duel.w >= 44 && R.duel.h >= 44, JSON.stringify(R.duel));
    t.ok(`${tag}: it is clear of the moon's and the seals' boxes`, !inter(R.duel, R.stop) && !inter(R.duel, R.seals), JSON.stringify(R));
    t.ok(`${tag}: it is on screen`, R.duel.x >= 0 && R.duel.x + R.duel.w <= w && R.duel.y >= 0 && R.duel.y + R.duel.h <= h, JSON.stringify(R.duel));
    // a tap on the moon: the night (not the duel)
    await g.tapRect(R.stop); await g.frames(5);
    for (let i = 0; i < 20 && (await g.ev(() => window.__engine.sceneName)) === 'journey'; i++) { await g.tap(w / 2, h / 2); await g.frames(10); }
    const nightOn = await g.ev(() => { const S = window.__engine.game.scenes.play.state; return window.__engine.sceneName === 'play' && S && !S.duel ? S && window.__engine.game.scenes.play.geo.pickNight() : null; });
    t.eq(`${tag}: a tap on the fourth stop's moon begins night 4`, nightOn, 4);
    await g.ev(() => window.__engine.setScene('journey')); await g.frames(10);
    await g.ev(() => { const E = window.__engine, J = E.game.scenes.journey; J.off = Math.max(0, Math.min(J.road().max, 935 - (E.w / (E.h / 402)) / 2)); J.vel = 0; }); await g.frames(5);
    const R2 = await g.ev(() => window.__engine.game.scenes.journey.duelRect(window.__engine));
    await g.tapRect(R2); await g.frames(5);
    for (let i = 0; i < 20 && (await g.ev(() => window.__engine.sceneName)) === 'journey'; i++) { await g.tap(w / 2, h / 2); await g.frames(10); }
    t.ok(`${tag}: a tap on the student begins the duel`, await g.ev(() => !!(window.__engine.sceneName === 'play' && window.__engine.game.scenes.play.state.duel)));
    await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600);
    // each blow's window: his weapon on screen and clear of the pause button
    const pr = await g.ev(() => window.__engine.game.scenes.play.geo.pauseRect(window.__engine));
    const seen = {};
    for (let f = 0; f < 60 * 40 && Object.keys(seen).length < 4; f += 2) {
      const d = await D(g);
      if (d.win && d.ph === 'swing' && !seen[d.tk] && d.toBlow < d.lead * 0.6) {
        const pts = await g.ev((d) => { const G = window.__engine.game.scenes.play.geo; return [d.tip, d.hand, d.pole && [d.pole[2], d.pole[3]]].filter(Boolean).map((p) => G.toScreen(p[0], p[1])); }, d);
        seen[d.tk] = pts.map((p) => [Math.round(p.x), Math.round(p.y)]);
        await g.page.screenshot({ path: OUT + `win-${d.tk}-${tag}.png` });
        const off = pts.filter((p) => p.x < 0 || p.x > w || p.y < 0 || p.y > h), under = pts.filter((p) => p.x >= pr.x - 10 && p.x <= pr.x + pr.w + 10 && p.y >= pr.y - 10 && p.y <= pr.y + pr.h + 10);
        t.ok(`${tag}: ${d.tk}: tip, fist and pole on screen and clear of the pause button`, !off.length && !under.length, JSON.stringify({ pts: seen[d.tk], pause: pr }));
        // parry it so he goes on (a careful stroke is not needed: let it land? no, parry)
      }
      await g.frames(2);
    }
    await g.ev(() => window.__engine.game.scenes.play.geo.duelSet({ inv: 99 }));
    console.log('VERIFY screen ' + tag + ' ' + JSON.stringify({ road: R, pause: pr, weapon: seen }));
    await g.close();
  }
}
