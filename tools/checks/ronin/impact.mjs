// v0.4 B5, the impact frame (prd-v0.4.md, B acceptance 5): on a kill the screen snaps for one or two frames to a stark still; under a burst of
// kills never more than three a second; a bullet time's kills share one; off when the menu's switch is off.
import { duel, put, shape, mid, cut, S, tapShu } from './_kit.mjs';

const log = (g) => S(g, (S) => ({ log: S.impLog || [], left: S.imp ? S.imp.left : null, cuts: S.imp ? S.imp.cuts.length : 0, kills: S.kills }));

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    // a burst: ten kills as fast as strokes allow
    const g = await duel(t, { w, h });
    const first = await put(g, { kit: 'throw', dx: 140 });
    await cut(g, mid(await shape(g, first, 'body')), Math.PI / 2, 90, 3);
    const f0 = await log(g);
    t.ok(`${w}x${h}: a kill shows an impact frame`, f0.log.length === 1, JSON.stringify(f0));
    let shown = 0; for (let i = 0; i < 4; i++) { if ((await log(g)).left > 0) shown++; await g.frames(1); }
    t.ok(`${w}x${h}: it shows for one or two frames`, (await log(g)).left === 0 && shown <= 2, `shown ${shown}`);
    for (let i = 0; i < 9; i++) { const id = await put(g, { kit: 'throw', dx: i % 2 ? -140 : 140 }); await cut(g, mid(await shape(g, id, 'body')), Math.PI / 2, 90, 2); await g.frames(3); }
    const b = await log(g), gaps = b.log.slice(1).map((v, i) => v - b.log[i]);
    t.ok(`${w}x${h}: under a burst of kills, never more than three a second`, b.kills === 10 && b.log.length >= 2 && b.log.length < 10 && gaps.every((x) => x >= 1 / 3 - 1e-9), JSON.stringify({ kills: b.kills, at: b.log.map((x) => +x.toFixed(3)) }));
  }
  // bullet time: three cut, one impact frame for the group when it resolves
  {
    const g = await duel(t, {});
    await put(g, { kit: 'throw', dx: -130 }); await put(g, { kit: 'throw', dx: 110 }); await put(g, { kit: 'throw', dx: 220 });
    await S(g, (S) => { S.focus = 1; return true; });
    await tapShu(g); // v0.37: the shuriken is the button
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const ys = await g.ev(() => window.__engine.game.scenes.play.state.fighters.map((e) => e.y - 40 * e.sc));
    const v = await g.ev(([y]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(437 - 180, y), G.toScreen(437 + 240, y)]; }, [ys[0]]);
    await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [10, v[1].x - v[0].x, v[1].y - v[0].y]]);
    await g.frames(2); await tapShu(g); // all three cut: a tap on the shuriken ends bullet time (v0.4 A1d, v0.37)
    let seen = null; for (let i = 0; i < 300 && !seen; i++) { await g.frames(1); const l = await log(g); if (l.log.length) seen = l; }
    t.ok('a bullet time that resolves shows one impact frame for the whole group', seen && seen.log.length === 1 && seen.cuts === 3 && seen.kills === 3, JSON.stringify(seen));
  }
  // the switch on the menu turns them off, and it is saved
  {
    const g = await duel(t, {});
    await g.ev(() => window.__engine.setScene('menu')); await g.frames(30);
    const r = await g.ev(() => window.__engine.game.scenes.play.geo.impactRect(window.__engine));
    t.ok('the switch is a 44 px button on the menu', r.h >= 44 && r.w >= 44, JSON.stringify(r));
    await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(2);
    t.eq('a tap on it turns impact frames off, saved', await g.ev(() => window.__engine.save.get('impact', true)), false);
    t.eq('and does not start a night', await g.ev(() => window.__engine.sceneName), 'menu');
    await g.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; }); await g.frames(2);
    const id = await put(g, { kit: 'throw', dx: 140 });
    await cut(g, mid(await shape(g, id, 'body')), Math.PI / 2, 90, 3);
    const l = await log(g);
    t.ok('off: a kill shows no impact frame', l.kills === 1 && l.log.length === 0, JSON.stringify(l));
  }
}
