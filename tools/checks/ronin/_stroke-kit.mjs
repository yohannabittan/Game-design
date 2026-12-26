// The verifier's helpers for Ronin (skipped as a check file: its name starts with _). Stage units throughout (874x402).
export const RX = 437;

// a run begun, on an empty roof unless `waves` is set
export async function run(t, o = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, ...o });
  await g.ev(() => window.__engine.setScene('play'));
  await g.frames(2);
  g.S = (fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
  if (!o.waves) await g.S(() => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; return 1; });
  g.scr = (x, y) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), [x, y]);
  // a stroke through stage points, `per` frames for each leg
  g.cut = async (pts, per = 2, id = 7) => {
    const sp = []; for (const [x, y] of pts) sp.push(await g.scr(x, y));
    await g.down(sp[0].x, sp[0].y, id);
    for (let i = 1; i < sp.length; i++) for (let k = 1; k <= per; k++) { await g.frames(1); const u = k / per; await g.move(sp[i - 1].x + (sp[i].x - sp[i - 1].x) * u, sp[i - 1].y + (sp[i].y - sp[i - 1].y) * u, id); }
    await g.frames(1); const l = sp[sp.length - 1]; await g.up(l.x, l.y, id); await g.frames(1);
  };
  // a thumb tap at a stage point, with an optional jitter in screen px
  g.press = async (x, y, jx = 0, jy = 0) => { const p = await g.scr(x, y); await g.down(p.x, p.y, 9); await g.frames(1); if (jx || jy) await g.move(p.x + jx, p.y + jy, 9); await g.frames(1); await g.up(p.x + jx, p.y + jy, 9); await g.frames(1); };
  // v0.37: a thumb tap on the shuriken's button (bullet time's only tap), with an optional jitter in screen px
  g.shu = async (jx = 0, jy = 0) => { const r = await g.ev(() => window.__engine.game.scenes.play.geo.shu()), x = r.x + r.w / 2, y = r.y + r.h / 2; await g.down(x, y, 9); await g.frames(1); if (jx || jy) await g.move(x + jx, y + jy, 9); await g.frames(1); await g.up(x + jx, y + jy, 9); await g.frames(1); };
  // a fighter placed at x; still: he neither walks nor hops; tell: the share of his wind-up already done
  g.put = (kit, x, o = {}) => g.S(() => {
    const e = geo.spawn({ kit: arg.kit, s: arg.x > 437 ? 1 : -1 }); e.x = arg.x;
    if (arg.o.still) { e.speed = 0; e.gt = 1e9; if (e.kit === 'throw' && arg.o.tell == null) e.held = true; } // v0.11: a thrower inside his range winds up at once
    if (arg.o.tell != null) { e.state = 'tell'; e.wt = T.attacks[e.atk].wind; e.st = e.wt * arg.o.tell; }
    return e.id;
  }, { kit, x, o });
  g.f = (id) => g.S(() => { const e = S.fighters.find((f) => f.id === arg); return e ? { state: e.state, x: e.x, dead: !!e.dead, disarmed: !!e.disarmed, cracked: !!e.cracked, pl: e.pl ? Object.keys(e.pl) : null, body: geo.bodySeg(e), sw: geo.swordWorld(e), pole: geo.poleWorld(e), steel: geo.steelEdges(e), plates: geo.plateCaps(e).map((c) => ({ id: c.id, s: c.s, r: c.r })) } : null; }, id);
  g.r = () => g.S(() => ({ exp: S.rn.exp, lives: S.lives, score: S.score, focus: S.focus, kills: S.kills, pk: S.pk && S.pk.ph, marks: S.pk ? S.pk.marks.length : 0, total: S.pk ? S.pk.total : 0, over: S.over, clock: S.clock, n: S.fighters.filter((e) => !e.dead).length, wi: S.wi, best: S.best, bestBT: S.bestBT }));
  g.full = () => g.S(() => { S.focus = 1; return 1; });
  return g;
}
export const mid = (s) => [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2];
// a stroke of half-length L through point p, across the segment s (perpendicular to it)
export function across(s, p, L = 30) { const dx = s[2] - s[0], dy = s[3] - s[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return [[p[0] - nx * L, p[1] - ny * L], [p[0] + nx * L, p[1] + ny * L]]; }
