// Verifier, v43: the marks' rules by real play, at their edges, and the wild looks leaving play alone. Set up directly (and said here): the save,
// the night picked, the waves off, his invulnerability where a blow must not land, the number (S.bal) and depth open (S.deep), the clock run
// down. The strokes are real: through a weapon hand, through a chest, across a kunai in flight.
import { put, cut, into } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const SAVE = (nights = {}) => ({ __v: 11, data: { lessonDone: true, dawnSeen: true, untouchedSeen: true, bloodlessSeen: true, nights } });
async function night(g, id, o = {}) {
  await P(g, () => { geo.pickNight(arg); E.setScene('play'); return 1; }, id); await g.frames(2);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = arg.inv ? 99 : 0; S.deep = { fire: 3, void: 3 }; if (arg.bal != null) S.bal = arg.bal; return 1; }, o);
  await g.frames(o.bal != null ? 150 : 40); // the look eases half a second a level
}
async function dawn(g) {
  await P(g, () => { S.fighters = S.fighters.filter((e) => e.dead || e.disarmed); S.shots = []; S.clock = 0.02; return 1; });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t >= S.dawn.readyAt; }, 3500);
  return P(g, () => ({ lost: S.dawn.lost, marks: S.dawn.marks, kills: S.kills, home: S.disarms, lives: S.lives, saved: (E.save.get('nights')[S.night.id] || {}).marks || null }));
}
const homeStroke = async (g, dx = -110) => { const id = await put(g, { kit: 'slash', dx }); const h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id); await cut(g, h, Math.PI / 2 + (dx < 0 ? 0.5 : -0.5), 70); await g.frames(30); return id; };
const killStroke = async (g, dx = 150) => { const id = await put(g, { kit: 'throw', dx, tell: 0.05 }); const m = await P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id); await into(g, [m[0] - 70, m[1] - 10], m, 70, 3); await g.frames(30); return id; };
// a thrower winds up and throws; the stroke crosses the kunai a few frames ahead of where it flies
async function parryKunai(g) {
  const id = await P(g, () => { const b = geo.spawn({ kit: 'throw', s: 1 }); b.x = 437 + 230; b.speed = 0; b.gt = 99; return b.id; });
  const ok = await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 400);
  if (!ok) return { id, thrown: false };
  await g.frames(4);
  const k = await P(g, () => { const k = S.shots[0]; return { x: k.x, y: k.y, vx: k.vx, vy: k.vy || 0 }; });
  const p = [k.x + k.vx * 3 / 60, k.y + k.vy * 3 / 60];
  await cut(g, p, Math.PI / 2, 90, 3); await g.frames(60);
  return { id, thrown: true, cutN: await P(g, () => S.kunaiCut), e: await P(g, () => { const e = S.fighters.find((f) => f.id === arg); return e ? { disarmed: !!e.disarmed, dead: !!e.dead } : 'gone'; }, id) };
}

export default async function (t) {
  // 1. a night where nothing was done at all: untouched, never bloodless
  {
    const g = await t.boot({ lean: true, slug: 'ronin', raw: SAVE() });
    await night(g, 2, { inv: true });
    const d = await dawn(g);
    t.eq('night 2 cleared with nothing done: untouched only (bloodless needs one sent home)', [d.lost, d.marks, d.kills, d.home], [false, ['untouched'], 0, 0]);
    t.eq('no console errors', g.errors(), []); await g.close();
  }
  // 2. a kunai cut from the air sends its thrower home: a parry alone earns bloodless, and untouched
  {
    const g = await t.boot({ lean: true, slug: 'ronin', raw: SAVE() });
    await night(g, 3, { inv: false });
    const r = await parryKunai(g);
    const d = await dawn(g);
    t.ok('night 3: a real stroke across a kunai in flight cuts it, and its thrower goes home', r.thrown && r.cutN === 1 && (r.e === 'gone' || r.e.disarmed), JSON.stringify(r));
    t.eq('night 3 cleared by that parry alone: both marks', [d.lost, d.marks, d.kills, d.lives], [false, ['untouched', 'bloodless'], 0, 3]);
    t.eq('no console errors', g.errors(), []); await g.close();
  }
  // 3. one home, one kill on night 2 (the kill second): bloodless is gone
  {
    const g = await t.boot({ lean: true, slug: 'ronin', raw: SAVE() });
    await night(g, 2, { inv: true }); await homeStroke(g); await killStroke(g);
    const d = await dawn(g);
    t.eq('night 2: one home then one cut: untouched only', [d.marks, d.kills >= 1, d.home], [['untouched'], true, 1]);
    t.eq('no console errors', g.errors(), []); await g.close();
  }
  // 4. the wild looks leave play alone: fire and void held (on other nights), the number at fire, then at void; the same strokes with the
  // looks on and with TUNING.wild.on = 0 give the same kills, men home, number, hearts and kunai cut
  const play = async (on, bal) => {
    const g = await t.boot({ lean: true, slug: 'ronin', raw: SAVE({ 3: { best: 5, seals: { fire: 'fire', void: 'void' } } }) });
    await P(g, () => { T.wild.on = arg; return 1; }, on);
    await night(g, 2, { inv: false, bal });
    const look = await P(g, () => geo.wild());
    await homeStroke(g); await killStroke(g, 160);
    const r = await parryKunai(g);
    const out = await P(g, () => ({ kills: S.kills, home: S.disarms, bal: S.bal, lives: S.lives, cut: S.kunaiCut, calls: geo.calls().map((c) => c.kind) }));
    const errs = g.errors(); await g.close();
    return { look, out, r, errs };
  };
  for (const bal of [-70, 90]) { // v0.27: night 2's fire is 65 and void 85 now (were 55 and 55: this said -60 and 60)
    const a = await play(1, bal), b = await play(0, bal);
    const lk = bal < 0 ? a.look.fire : a.look.void;
    t.ok(`number ${bal}: the ${bal < 0 ? 'fire' : 'void'} look is fully on with the looks on, and off with them off`, lk === 1 && Object.values(b.look).every((v) => v === 0), JSON.stringify([a.look, b.look]));
    t.eq(`number ${bal}: the same strokes give the same kills, men home, number, hearts, kunai cut and calls, looks on or off`, a.out, b.out);
    t.ok(`number ${bal}: the kunai crossing his blade's look was cut (looks on)`, a.r.thrown && a.r.cutN === 1, JSON.stringify(a.r));
    t.eq(`number ${bal}: no console errors`, [...a.errs, ...b.errs], []);
  }
}
