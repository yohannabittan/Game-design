// v0.18, the powers, as v0.27 (prd-v0.27.md) leaves them: the dawn's first-time line under a seal (THE BLADE DRINKS. and the rest), once,
// and an old save's seals opening nothing in a fight; BLOOD's hearts (v0.27: all of them, the first time the night's number reaches BLOOD) are
// his the moment they are given, the sparks only their picture: a real blow while they fly takes a heart like any other; a crossing in the
// night's last half second is counted at the dawn; "again" starts clean. v0.18's own rules (a heart for a butchered man, the ring and the wave,
// a seal holding a power) are gone: what replaced them is checked in levels.mjs.
// Set up directly (and said here): the save, the night's number one short of BLOOD (the crossing is a real cut), his hearts, the men placed and
// held, his invulnerability, the night's clock.
import { duel, put, into, again } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const quiet = async (g, nights = {}, id = 4, o = {}) => { // a night with no waves, the seals as given
  await P(g, () => { E.save.set('lessonDone', true); E.save.set('nights', arg.nights); geo.pickNight(arg.id); E.setScene('play', arg.o); return 1; }, { nights, id, o }); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
};
const flick = (g, p, dir, len = 70) => into(g, [p[0] - dir[0] * len, p[1] - dir[1] * len], p, len, 3);
const marks = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg), m = geo.marks(e); return { head: m.head, chest: m.chest }; }, id);
async function toBlood(g, dx = 150) { // night 4: the number one short of BLOOD (-45), and a real cut across a ninja's chest
  await P(g, () => { S.bal = -44; return 1; }); await g.frames(2);
  const id = await put(g, { kit: 'throw', dx, tell: 0.05 }), m = await marks(g, id); await flick(g, m.chest, [1, 0.15]); await g.frames(1);
  return P(g, () => geo.balance().level === -2 && geo.power().on.blood);
}

export default async function (t) {
  // 1: the dawn's line the first time a seal is earned, and never again (as v0.18); v0.27: an old save's seals open nothing in a fight
  {
    const g = await duel(t, {});
    const dawn = async (nights, bal) => { await quiet(g, nights); await P(g, () => { S.bal = arg; S.fighters = []; S.clock = 0.01; return 1; }, bal); await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > S.dawn.readyAt; }, 1200); return P(g, () => ({ seal: S.dawn.seal, gift: geo.gift(), boxes: S.dawn.boxes.length, ready: S.dawn.readyAt })); };
    const a = await dawn({ 2: { seals: { fire: 'sword' } } }, -50);
    t.ok('the dawn at which blood is first earned carries its line, brushed after the seal and before the buttons', a.seal === 'blood' && a.gift.gift === 'blood' && a.gift.at < a.ready, JSON.stringify(a));
    const b = await dawn(await P(g, () => E.save.get('nights')), -50);
    t.ok('blood earned again: no line', b.seal === 'blood' && b.gift.gift === null, JSON.stringify(b));
    const c = await dawn({ 1: { seals: { void: 'light' } }, 2: { seals: { void: 'wind' } }, 3: { seals: { void: 'wind' } } }, 110); // v0.27: night 4's VOID is 105 now (was 80; this said 90)
    t.ok('void first earned (light held): void\'s line, not light\'s', c.seal === 'void' && c.gift.gift === 'void', JSON.stringify(c));
    const rows = (await P(g, () => S.dawn.boxes.slice(-2))), GYc = await P(g, () => T.stage.ground), name = (await P(g, () => S.dawn.boxes))[3];
    t.ok('void\'s line (two rows at this width) stands between its name and the roofline, clear of both', rows.length === 2 && rows[0][1] > name[3] && rows.every((r) => r[3] < GYc - 3) && rows[1][3] < GYc - 3, JSON.stringify({ rows, GYc, name }));
    t.eq('the four lines', await P(g, () => geo.POWER_LINE), { blood: 'THE BLADE DRINKS.', light: 'THE LIGHT GOES BEFORE YOU.', fire: 'IT IS NEVER FULL.', void: 'NOTHING STANDS AGAINST NOTHING.' });
    const o = await t.boot({ lean: true, slug: 'ronin', raw: { __v: 9, data: { lessonDone: true, impact: true, nights: { 3: { best: 900, seals: { fire: 'fire', void: 'wind' } } } } } });
    await o.ev(() => { window.__engine.setScene('play'); }); await o.frames(2);
    t.eq('a save from before (v0.27): its fire seal opens nothing; no power is on when a night starts', await P(o, () => geo.power().on), { blood: false, fire: false, light: false, void: false });
  }

  // 2: the hearts are his the moment they are given. One or two hearts, the number one short of BLOOD: a real cut reaches it; then a real blow
  // from a second man (placed in his wind-up with the game's own wind) while the sparks are in the air: he lives
  const blow = (g, dx) => P(g, () => { S.inv = 0; const b = geo.spawn({ kit: 'slash', s: arg < 0 ? -1 : 1 }); b.x = 437 + arg; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = T.attacks[b.atk].wind; b.st = b.wt - 0.2; return b.id; }, dx);
  for (const [w, h] of [[844, 390], [667, 375]]) {
    for (const had of [1, 2]) {
      const g = await duel(t, { lean: true, w, h }); await quiet(g);
      await P(g, () => { S.lives = arg; return 1; }, had);
      t.ok(`${w}x${h}: ${had} heart(s): a real cut reaches BLOOD`, await toBlood(g));
      const k = await P(g, () => ({ lives: S.lives, fly: geo.power().fly, given: geo.power().given, over: S.over }));
      t.ok(`${w}x${h}: ${had} heart(s): every heart is counted the moment it is given (3), ${3 - had} spark(s) in the air`, k.lives === 3 && k.fly === 3 - had && k.given === 3 - had && !k.over, JSON.stringify(k));
      await blow(g, -80); let hit = null;
      for (let i = 0; i < 90 && !hit; i++) { await g.frames(1); const s = await P(g, () => ({ lives: S.lives, fly: geo.power().fly, over: S.over })); if (s.lives < 3) hit = s; }
      t.ok(`${w}x${h}: ${had} heart(s): a real blow (v0.38: it lands once he has eaten the heart; nothing hurts him while he eats) takes a heart like any other and he is not dead`, !!hit && hit.lives === 2 && !hit.over, JSON.stringify(hit));
      await g.until(() => window.__engine.game.scenes.play.geo.power().fly === 0, 150); await g.frames(4);
      const f = await P(g, () => ({ lives: S.lives, fly: geo.power().fly, given: geo.power().given, over: S.over }));
      t.ok(`${w}x${h}: ${had} heart(s): after they land he holds 2 (the top slot was emptied by the blow), nothing in the air, still alive`, f.lives === 2 && f.fly === 0 && f.given === 3 - had && !f.over, JSON.stringify(f));
      t.eq(`${w}x${h}: no console errors (hearts in flight)`, g.errors(), []);
      await g.close();
    }
  }
  // the same blow with one heart and no BLOOD: he falls (the hearts given are what keep him alive)
  {
    const g = await duel(t, {}); await quiet(g); await P(g, () => { S.bal = -30; S.lives = 1; return 1; }); await g.frames(10);
    await blow(g, -80); await g.until(() => window.__engine.game.scenes.play.state.over, 90);
    t.eq('control: one heart and the same blow, BLOOD not reached: he falls', await P(g, () => [S.over, S.lives]), [true, 0]);
  }
  // BLOOD reached in the night's last half second: the dawn counts the hearts; and "again" (tapped) starts the next night with three and nothing in the air
  {
    const g = await duel(t, {}); await quiet(g); await P(g, () => { S.lives = 1; S.clock = 0.5; return 1; });
    const ok = await toBlood(g);
    const at = await P(g, () => ({ clock: S.clock, over: S.over, lives: S.lives }));
    t.ok('BLOOD reached inside the last half second (the clock still running): the hearts are counted at once', ok && at.clock > 0 && !at.over && at.lives === 3, JSON.stringify(at));
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t > S.dawn.readyAt + 0.2; }, 900);
    t.eq('the night ends with the sparks still in the air: the dawn counts three hearts', await P(g, () => [S.over, S.lives]), [true, 3]);
    await again(g); await g.frames(3);
    t.eq('"again" mid-flight: the next night starts with three hearts, nothing in the air, no power on', await P(g, () => [S.over, S.lives, geo.power().fly, Object.values(geo.power().on).some(Boolean)]), [false, 3, 0, false]);
    t.eq('no console errors (the last half second)', g.errors(), []);
  }
}
