// v0.23: a fallen night's dawn shows his death poem, three lines left of the moon, no count line; the buttons wait for the last line; a tap completes it.
import { nightN } from './_film-places.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const POEMS = {
  1: ['Twenty years of ink', 'and the last stroke is my own.', 'The moon keeps the page.'],
  2: ['Rain in the bamboo.', 'It was falling before me.', 'It is falling still.'],
  3: ['Snow on the high pass.', 'My footprints fill behind me.', 'No one walks this way.'],
  4: ['The road went on down.', 'I went as far as tonight.', 'Lanterns, one by one.'],
};
// a night really lost (the clock out with nothing scored), to its dawn; the watched scene of night 1 is past
export async function lostDawn(g) {
  await P(g, () => { S.kneel = null; S.fighters = []; S.lives = 1; S.inv = 0; const b = geo.spawn({ kit: 'throw', s: 1 }); b.x = 520; b.speed = 0; return 1; });
  for (let i = 0; i < 900 && !(await P(g, () => S.over && !!S.dawn)); i++) await g.frames(1);
  await P(g, () => { const d = S.dawn; if (d.sc) d.sc.done = true; return 1; });
}
export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) for (const n of [1, 2, 3, 4]) {
    const g = await nightN(n, { w, h, dpr: 1 });
    await lostDawn(g);
    const L = `night ${n} ${w}x${h}`;
    t.eq(`${L}: a lost night`, await P(g, () => S.dawn.lost), true);
    const R = await P(g, () => { const D = S.dawn, c = D.lost ? T.dawn.lost.cam : T.dawn.cam; return { ready: D.readyAt, text: D.textAt, last: D.textAt + 2 * 1.1 + 0.6 }; });
    t.ok(`${L}: the buttons wait for the third line`, R.ready >= R.last, JSON.stringify(R));
    await P(g, () => { const D = S.dawn; D.t = D.textAt + 1.5; S.overAt = S.now + D.readyAt - D.t - T.over.wait; return 1; }); await g.frames(2);
    t.ok(`${L}: with the third line still to come the buttons are not live`, await P(g, () => !(S.over && S.now - S.overAt > T.over.wait)), '');
    await P(g, () => { const D = S.dawn; D.t = Math.max(D.t, D.readyAt); return 1; }); await g.frames(3);
    t.eq(`${L}: the dawn says his three lines, and not "the night took you"`, await P(g, () => geo.said()), POEMS[n]);
    const B = await P(g, () => { const D = S.dawn, M = geo.endMoon(1), v = P.view; return { boxes: D.boxes.map((b) => b.map((x) => Math.round(x))), moonL: M.x - M.r, hudL: v.hud.l }; });
    const lines = B.boxes.slice(0, 3);
    t.ok(`${L}: three lines, one under another, left of the moon, inside the HUD edge`, lines.length === 3 && lines[0][3] <= lines[1][1] + 6 && lines[1][3] <= lines[2][1] + 6 && lines.every((b) => b[2] <= B.moonL && b[0] >= B.hudL), JSON.stringify(B));
    const sz = B.boxes[0][3] - B.boxes[0][1];
    t.ok(`${L}: set larger than the way's line was (22 px)`, sz >= 15, `${sz}`);
    await g.close();
  }
  // a real tap lands on the whole poem
  const g = await nightN(2, { w: 844, h: 390, dpr: 1 });
  await lostDawn(g);
  await P(g, () => { const D = S.dawn; D.t = D.textAt + 0.2; S.overAt = S.now + D.readyAt - D.t - T.over.wait; S.hs = 0; return 1; });
  await g.frames(2);
  const before = await P(g, () => ({ t: S.dawn.t, ready: S.dawn.readyAt }));
  await g.tap(300, 200); await g.frames(3);
  const after = await P(g, () => ({ t: S.dawn.t, skip: !!S.dawn.skip }));
  t.ok('a tap after the lock completes the poem at once', after.skip && after.t >= before.ready, JSON.stringify({ before, after }));
  await g.close();
}
