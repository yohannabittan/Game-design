// v0.37.2: a cut man falls apart. After a real cutting stroke, within half a second his drawn pieces are apart from where he stood and from each
// other, below FIRE and at FIRE on a painted night (night 2), and he lies away from where he stood on night 1's ink. Read from the canvas, not
// from the game's own numbers: the transform in force as each piece's drawing ends (the last restore of its save) must put the piece's pivot where
// its fall says and turn it by its angle, and (below FIRE, painted or ink) his figure's pixels no longer mostly lie where he stood.
// Set up by hand (said): the lessons done, an empty roof, one thrower placed and held, FIRE given by S.bal and S.pw.at. The stroke is a real one.
import { open, putThrower, line, scr } from './_verify-v65-kit.mjs';

const snap = (g, name, b) => g.ev(([name, b]) => { const c = document.querySelector('canvas'), k = c.width / window.innerWidth; (window.__snaps || (window.__snaps = {}))[name] = c.getContext('2d').getImageData(Math.max(0, Math.round(b[0] * k)), Math.max(0, Math.round(b[1] * k)), Math.round(b[2] * k), Math.round(b[3] * k)).data; return 1; }, [name, b]);
// how much of what stood (differs from the bare scene) in `stood` still differs from it in `now`
const share = (g) => g.ev(() => {
  const S = window.__snaps, d = (a, b) => { const m = []; for (let i = 0; i < a.length / 4; i++) m.push(Math.abs(a[i * 4] - b[i * 4]) + Math.abs(a[i * 4 + 1] - b[i * 4 + 1]) + Math.abs(a[i * 4 + 2] - b[i * 4 + 2]) > 90 ? 1 : 0); return m; };
  const m0 = d(S.stood, S.bg), m1 = d(S.now, S.bg); let n0 = 0, both = 0; for (let i = 0; i < m0.length; i++) if (m0[i]) { n0++; if (m1[i]) both++; }
  return { stood: n0, share: n0 ? both / n0 : 1 };
});
// one frame with the canvas's restore() watched: the transform at each restore; then, per piece, where its pivot is drawn and by how much it is turned
const drawn = (g) => g.ev(async () => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, c = document.querySelector('canvas'), cx = c.getContext('2d'), k = c.width / window.innerWidth, rec = [], orig = CanvasRenderingContext2D.prototype.restore;
  CanvasRenderingContext2D.prototype.restore = function () { if (this === cx) { const m = this.getTransform(); rec.push([m.a, m.b, m.e, m.f]); } return orig.call(this); };
  await window.__replay.frame([]);
  CanvasRenderingContext2D.prototype.restore = orig;
  return S.halves.map((h) => {
    const want = P.geo.toScreen(h.x + h.px, h.y + h.py), turn = ((h.r % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    let best = 1e9;
    for (const [a, b, e, f] of rec) {
      // the pivot (h.px, h.py) in the piece's own frame: it is drawn at the same point as the piece's pivot in the stage
      const a0 = Math.atan2(b, a), dang = Math.abs((((a0 % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - turn), da = Math.min(dang, 2 * Math.PI - dang);
      const sx = (a * h.px - b * h.py + e) / k, sy = (b * h.px + a * h.py + f) / k;
      best = Math.min(best, da * 100 + Math.hypot(sx - want.x, sy - want.y));
    }
    return { at: [+want.x.toFixed(1), +want.y.toFixed(1)], r: +h.r.toFixed(2), miss: +best.toFixed(2) };
  });
});

export default async function (t) {
  for (const [night, fire] of [[2, false], [2, true], [1, false]]) {
    const tag = `night ${night}${night === 1 ? ' (ink)' : ''}, ${fire ? 'at FIRE' : 'below FIRE'}`;
    const g = await open(t, { w: 874, h: 402, night, empty: true });
    if (fire) await g.S(() => { S.bal = -200; S.pw.at.blood = 0; S.pw.at.fire = 0; return 1; });
    await g.frames(6);
    const x0 = 437 + 120, box = await scr(g, x0, 150), bx = [box.x - 110, box.y - 130, 220, 260];
    await snap(g, 'bg', bx);
    const id = await putThrower(g, x0); await g.frames(30);
    const b = await g.S(() => geo.bodySeg(S.fighters.find((f) => f.id === arg)), id);
    const m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], a = await scr(g, m[0] - 40, m[1] - 30), c = await scr(g, m[0] + 40, m[1] + 30);
    await snap(g, 'stood', bx);
    const stood = await g.S(() => ({ x: S.fighters[0].x }));
    await line(g, [a.x, a.y], [c.x, c.y], 4);
    t.eq(`${tag}: the stroke fells him`, await g.S(() => S.kills), 1);
    await g.frames(29);
    const pieces = await drawn(g); // the frame 0.5 s after the cut
    await snap(g, 'now', bx);
    const sh = await share(g);
    const n = pieces.length;
    t.ok(`${tag}: ${night === 2 ? 'two pieces' : 'one piece, whole in ink'} are drawn at their fall (pivot and turn as the fall has them)`, n === (night === 2 ? 2 : 1) && pieces.every((p) => p.miss < 1.5), JSON.stringify(pieces));
    t.ok(`${tag}: each piece is drawn turned, and away from where he stood`, pieces.every((p) => Math.abs(Math.sin(p.r / 2)) > 0.15) && (await g.S(() => S.halves.every((h) => Math.hypot(h.x, h.y) > 4))), JSON.stringify(pieces));
    if (n === 2) t.ok(`${tag}: the two pieces are apart from each other`, Math.hypot(pieces[0].at[0] - pieces[1].at[0], pieces[0].at[1] - pieces[1].at[1]) > 25, JSON.stringify(pieces));
    if (!fire) t.ok(`${tag}: his figure's pixels no longer mostly lie where he stood (${Math.round(sh.share * 100)}% do)`, sh.stood > 500 && sh.share < 0.5, JSON.stringify(sh));
    t.eq(`${tag}: no console errors`, g.errors(), []);
    await g.close();
  }
}
