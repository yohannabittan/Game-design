// Body cuts (PRD 15.3): a stroke through the body kills every kind of fighter without armour, at both phone sizes, and a clean,
// a hurried, a slow and a short stroke all count. The cut shows on the frame the finger moves (15.2).
import { duel, put, fighter, shape, mid, cut, S } from './_kit.mjs';

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    for (const kit of ['throw', 'throw', 'slash', 'spear', 'brute']) {
      const id = await put(g, { kit, dx: kit === 'spear' ? 190 : 150 });
      await cut(g, mid(await shape(g, id, 'body')), Math.PI / 2, 90);
      await g.frames(6);
      const r = await S(g, (S) => ({ exp: S.rn.exp, kills: S.kills }));
      t.ok(`${w}x${h}: a body cut kills the ${kit}`, !(await fighter(g, id)) && r.exp === 0, JSON.stringify(r));
    }
    const k0 = await S(g, (S) => S.kills);
    // sloppy thumbs: hurried (one move of 160 units), slow (40 frames), short (20 units: just over a tap's 14 px at 667x375)
    for (const [name, len, frames] of [['hurried', 160, 1], ['slow', 90, 40], ['short', 20, 2]]) {
      const id = await put(g, { kit: 'throw', dx: -150 });
      const b = await shape(g, id, 'body');
      await cut(g, mid(b, 0.55), 0.3, len, frames);
      await g.frames(6);
      t.ok(`${w}x${h}: a ${name} stroke through the body kills`, !(await fighter(g, id)));
    }
    t.eq(`${w}x${h}: three more kills counted`, await S(g, (S) => S.kills), k0 + 3);
    // instant: after the finger's first move and one frame, the stroke is drawn and the cut has happened
    const id = await put(g, { kit: 'throw', dx: 140 });
    const b = await shape(g, id, 'body'), p = mid(b);
    const v = await g.ev(([x, y]) => { const P = window.__engine.game.scenes.play; return { ...P.geo.toScreen(x, y), s: P.view.s }; }, p);
    await g.down(v.x, v.y - 40 * v.s); await g.move(v.x, v.y + 30 * v.s); await g.frames(1);
    const now = await S(g, (S) => ({ trail: S.trail.length, kills: S.kills }));
    t.ok(`${w}x${h}: the cut shows on the frame the finger moves`, now.trail >= 2 && now.kills === k0 + 4, JSON.stringify(now));
    await g.up(v.x, v.y + 30 * v.s); await g.frames(2);
  }
}
