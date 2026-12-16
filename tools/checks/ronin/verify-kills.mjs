// v0.11 A, the verifier's: by real strokes, one long zig-zag through a man is one CUT, strokes through close neighbours never butcher
// one by accident, three slow strokes are not BUTCHERED, and three screen-widths of line in bullet time end nothing.
import { duel, put, into, tapShu } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const mk = (g, id) => P(g, () => geo.marks(S.fighters.find((f) => f.id === arg)).chest, id);
const st = (g) => P(g, () => ({ bal: S.bal, kinds: S.calls.map((c) => c.kind), dead: S.kills }));
const flick = (g, p, d, len = 40) => into(g, [p[0] - d[0] * len, p[1] - d[1] * len], p, len, 3);

export default async function (t) {
  { // three ninjas 25 apart, cut one after another 0.1 s apart: three CUTs, nobody butchered
    const g = await duel(t, {});
    const ids = [await put(g, { kit: 'throw', dx: 150, tell: 0.05 }), await put(g, { kit: 'throw', dx: 175, tell: 0.05 }), await put(g, { kit: 'throw', dx: 200, tell: 0.05 })];
    await P(g, () => { S.inv = 99; S.bal = 0; return 1; });
    const cs = []; for (const id of ids) cs.push(await mk(g, id));
    for (let i = 0; i < 3; i++) { await flick(g, cs[i], [1, 0.1], 40 + 25 * i); await g.frames(6); }
    const r = await st(g);
    t.ok('three close neighbours cut in quick turn: three CUTs, -3, no BUTCHERED', r.dead === 3 && r.bal === -3 && !r.kinds.includes('butcher'), JSON.stringify(r));
  }
  { // one long zig-zag stroke back and forth through one man: v0.11 to v0.23, CUT once; v0.24 (prd-v0.24), each turn is a new cut on his falling body: BUTCHERED
    const g = await duel(t, {}); const id = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }); await P(g, () => { S.inv = 99; S.bal = 0; return 1; });
    const c = await mk(g, id); const v = await P(g, () => [geo.toScreen(arg[0] - 50, arg[1]), window.__engine.game.scenes.play.view.s], c);
    const keys = [[0, 0, 0]]; for (let i = 0; i < 6; i++) keys.push([3 * (i + 1), (i % 2 ? 0 : 100) * v[1], (10 + i * 8) * v[1]]);
    await g.stroke(v[0].x, v[0].y, keys); await g.frames(2);
    const r = await st(g);
    t.ok('one zig-zag stroke crossing him six times is one man BUTCHERED, -3 (v0.24: it was one CUT)', r.dead === 1 && r.bal === -3 && r.kinds.join() === 'butcher', JSON.stringify(r));
    // three strokes 0.4 s apart (a slow thumb): still CUT
    const id2 = await put(g, { kit: 'slash', dx: -160, tell: 0.05 }); await P(g, () => { S.bal = 0; S.calls = []; return 1; }); const d = await mk(g, id2);
    await flick(g, d, [-1, 0.1]); await g.frames(24); await flick(g, d, [0, 1]); await g.frames(24); await flick(g, d, [-1, -0.3]); await g.frames(2);
    const s = await st(g);
    t.ok('three strokes 0.4 s apart on one man: not BUTCHERED, -1', s.bal === -1 && !s.kinds.includes('butcher'), JSON.stringify(s));
  }
  { // bullet time: a man marked, then three screen-widths of line: still drawing; it resolves on its seconds
    const g = await duel(t, {}); const id = await put(g, { kit: 'throw', dx: 170, tell: 0.05 });
    await P(g, () => { S.focus = 1; S.inv = 99; return 1; }); await tapShu(g); // v0.37: the shuriken is the button
    await g.until(() => { const pk = window.__engine.game.scenes.play.state.pk; return pk && pk.ph === 'draw'; }, 120);
    const c = await mk(g, id); const m = await P(g, () => geo.toScreen(arg[0], arg[1]), c);
    await g.stroke(m.x - 40, m.y, [[0, 0, 0], [4, 80, 10]]);
    await g.stroke(20, 60, [[0, 0, 0], [20, 804, 0], [40, 0, 0], [60, 804, 0]]);
    const a = await P(g, () => ({ ph: S.pk.ph, rem: geo.btLeft(), n: S.pk.marks.length }));
    t.ok('three screen-widths of line in bullet time end nothing; the ring and bar still show time left', a.ph === 'draw' && a.n === 1 && a.rem > 0.5 && a.rem < 0.85, JSON.stringify(a));
    const ok = await g.until(() => { const pk = window.__engine.game.scenes.play.state.pk; return pk && pk.ph !== 'draw'; }, 300);
    const b = await P(g, () => ({ ph: S.pk && S.pk.ph, t: S.pk && S.pk.t }));
    t.ok('it ends on its seconds, with the mark cut', ok && b.ph === 'zip', JSON.stringify(b));
  }
}
