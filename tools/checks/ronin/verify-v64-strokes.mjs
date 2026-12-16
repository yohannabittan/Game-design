// Verifier, v64 (prd-v0.35 as amended): sloppy thumbs at his slowed swing, both sides, at 667x375 and 874x402. Each kind of stroke is drawn
// once into a fresh swing (the overhead) and the result read: a bat (a mark out, he is thrown) or nothing. Should bat: a short stroke across
// his blade (24 units), a long one across the whole view, a slow one (20 frames), a curved one, one across his pole near his fist, one at the
// very end of the window. Should not: a stroke that stops short of his weapon, a tap on his blade, a stroke lifted just before the slowing.
// Set up directly: the save, his string (overheads), his side, his guard (3 again before each), inv (blows that land cost nothing).
import { D, save, ALL, enterDuel, set, line, path, bat, across, mid, untilD } from './_verify-v64-kit.mjs';
const KINDS = {
  short: async (g, d) => { const [a, b] = bat(d, 0.85, 24); await line(g, a, b, 2); },
  long: async (g, d) => { const [a, b] = bat(d, 0.85, 60), m = mid([...a, ...b]), u = [(b[0] - a[0]) / 60, (b[1] - a[1]) / 60]; await line(g, [m[0] - u[0] * 200, m[1] - u[1] * 200], [m[0] + u[0] * 200, m[1] + u[1] * 200], 4); },
  slow: async (g, d) => { const [a, b] = bat(d, 0.85, 60); await line(g, a, b, 20); },
  curved: async (g, d) => { const [a, b] = bat(d, 0.85, 70), m = mid([...a, ...b]), n = [(b[1] - a[1]) * 0.4, -(b[0] - a[0]) * 0.4]; const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8, k = 4 * u * (1 - u); pts.push([a[0] + (b[0] - a[0]) * u + n[0] * k, a[1] + (b[1] - a[1]) * u + n[1] * k]); } await path(g, pts, 1); },
  nearFist: async (g, d) => { const [a, b] = across(d.pole, 0.2, 50); await line(g, a, b, 2); },
  atEnd: async (g, d) => { await untilD(g, `(d) => d.ph !== 'swing' || d.swR - d.sr <= 0.06`, 120); const q = await D(g); if (q.ph === 'swing') { const [a, b] = bat(q); await line(g, a, b, 1); } },
  shortOfIt: async (g, d) => { const [a, b] = bat(d, 0.85, 60), c = [437, 250], s = Math.sign(d.x - 437); await line(g, [437 + s * 20, 150], [437 + s * 20, 300], 3); void a; void b; void c; },
  tap: async (g, d) => { const p = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), mid(d.pole, 0.85)); await g.tap(p.x, p.y); },
};
const WANT = { short: true, long: true, slow: true, curved: true, nearFist: true, atEnd: true, shortOfIt: false, tap: false };
export default async function (t) {
  for (const [w, h] of [[667, 375], [874, 402]]) {
    const g = await t.boot({ slug: 'ronin', w, h, raw: save({ seen: ALL }) });
    await enterDuel(g);
    const got = {};
    for (const side of [1, -1]) for (const k of Object.keys(KINDS)) {
      await g.ev(() => window.__engine.setScene('play', { duel: true })); await g.frames(1);
      await set(g, { side, inv: 99, plan: ['chop', 'chop', 'chop'] });
      await untilD(g, `(d) => d.ph === 'swing' && d.sr >= 0.2`, 900); const d = await D(g);
      await KINDS[k](g, d); await g.frames(2);
      const q = await D(g); got[k + (side > 0 ? 'R' : 'L')] = { bat: q.n.parries === 1 && q.guard === (k === 'atEnd' ? 1 : 2), exp: q.exp > 0 }; // at the end: a PERFECT, two marks
      t.ok(`${w}x${h} ${side > 0 ? 'right' : 'left'}: ${k} ${WANT[k] ? 'bats him' : 'does nothing'}`, got[k + (side > 0 ? 'R' : 'L')].bat === WANT[k] && !got[k + (side > 0 ? 'R' : 'L')].exp, JSON.stringify({ guard: q.guard, parries: q.n.parries, exp: q.exp, ph: q.ph }));
    }
    await g.close();
  }
}
