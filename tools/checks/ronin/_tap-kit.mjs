// The v65 verifier's helpers (Ronin v0.37 / v0.37.1). Skipped by the suite (leading _). Every tap and stroke is a real pointer event on the canvas;
// the page is touched only to set a moment up (said at each use).
export const SIZES = [[667, 375], [844, 390], [874, 402]];

// a run on `night` (1..5), the lessons done; empty: no waves (men are placed by hand); safe: an inset in screen px, set on the engine
export async function open(t, { w = 874, h = 402, night = 1, empty = false, safe = null, root, boot } = {}) {
  const g = boot ? await boot({ slug: 'ronin', w, h, root, share: true }) : await t.boot({ slug: 'ronin', w, h, ...(root ? { root } : {}) });
  await g.ev(([n, safe]) => { const E = window.__engine; E.save.set('lessonDone', true); if (safe) E._safe = safe; E.game.scenes.play.geo.pickNight(n); E.setScene('play'); return 1; }, [night, safe]);
  await g.until(() => window.__engine.game.scenes.play.geo.art().nin.ok && window.__engine.game.scenes.play.geo.art().kat.ok, 900);
  await g.frames(4);
  g.S = (fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
  if (empty) await g.S(() => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; return 1; });
  g.shu = () => g.S(() => geo.shu());
  g.st = () => g.S(() => ({ pk: S.pk ? S.pk.ph : null, marks: S.pk ? S.pk.marks.length : 0, focus: +S.focus.toFixed(3), exp: +S.rn.exp.toFixed(3), lives: S.lives, kills: S.kills, disarms: S.disarms, swing: S.rn.sid === S.strokeId, dust: S.missDust || 0, down: S.down, men: S.fighters.filter((e) => !e.dead).length }));
  return g;
}
// a thrower held still at stage x (set up by hand: placed, his walk stopped, held so he never winds up)
export const putThrower = (g, x, o = {}) => g.S(() => { const e = geo.spawn({ kit: arg.kit || 'throw', s: arg.x > 437 ? 1 : -1 }); e.x = arg.x; e.touchAt = -9; if (arg.still !== false) { e.speed = 0; e.gt = 1e9; e.held = true; } return e.id; }, { x, ...o });
// a tap: down, `hold` frames, up (moved jx, jy before the lift)
export async function tap(g, x, y, { hold = 2, jx = 0, jy = 0, id = 9 } = {}) { await g.down(x, y, id); await g.frames(hold); if (jx || jy) { await g.move(x + jx, y + jy, id); await g.frames(1); } await g.up(x + jx, y + jy, id); await g.frames(1); }
// a stroke between screen points, over `n` frames
export async function line(g, a, b, n = 4, id = 7) { await g.down(a[0], a[1], id); for (let k = 1; k <= n; k++) { await g.frames(1); await g.move(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, id); } await g.frames(1); await g.up(b[0], b[1], id); await g.frames(1); }
export const scr = (g, x, y) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), [x, y]);
// set up by hand: the shuriken full again and bullet time cleared (between probes)
export const refill = (g) => g.S(() => { S.pk = null; S.ts = 1; S.focus = 1; S.readyAt = -9; S.rn.exp = 0; for (const e of S.fighters) e.peak = false; return 1; });
