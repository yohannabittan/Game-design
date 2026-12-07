// v0.18, the first powers (prd-v0.18.md): with no seal held nothing changes (a whole night 2 and night 4 by an automatic player give no heart
// and no wave); blood held and the number at blood: a real three-stroke butchery gives a heart back, seen flying, once in eight seconds and never
// above three; fire: a real beheading gives one, and sooner; light: five real disarms fill the ring and the wave sends home every armed man on
// the fuller side, none on the other, moving nothing but "went home"; void: both sides; even sides: the nearer; the thumb at a man's hand spares
// him; nothing in bullet time, the last two seconds, the crest's moment or the lesson; the dawn's line the first time only; an old save's seals.
// Set up directly (and said here): the seals held (the save), the night's number, his hearts, the men placed and held, his invulnerability, the
// night's clock, and for the fairness checks the ring's count (the ring is filled for real in the light and void checks).
// v0.18.1 (prd-v0.18.1): the heart is his the moment it is given (the flight is only its picture); the wave at the painted places on nights 1 to 3;
// void's line clear of the roofline. Set up directly there: the number, his hearts, the clock, his invulnerability off (so a placed man's blow lands),
// the ring's count (4, the fifth is a real disarm) and the men placed; every stroke and every blow goes through the game's own paths.
import { duel, put, into, cut, again } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const BLOOD = { 2: { seals: { fire: 'blood' } } }, FIRE = { 1: { seals: { fire: 'fire' } }, 2: { seals: { fire: 'fire' } }, 3: { seals: { fire: 'fire' } } };
const LIGHT = { 2: { seals: { void: 'light' } } }, VOID = { 1: { seals: { void: 'void' } }, 2: { seals: { void: 'void' } }, 3: { seals: { void: 'void' } } };
const quiet = async (g, nights, id = 4, o = {}) => { // a night with no waves, the seals held as given
  await P(g, () => { E.save.set('lessonDone', true); E.save.set('nights', arg.nights); geo.pickNight(arg.id); E.setScene('play', arg.o); return 1; }, { nights, id, o }); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
};
const pw = (g) => P(g, () => geo.power());
const flick = (g, p, dir, len = 70) => into(g, [p[0] - dir[0] * len, p[1] - dir[1] * len], p, len, 3);
const marks = (g, id) => P(g, () => { const e = S.fighters.find((f) => f.id === arg), m = geo.marks(e); return { head: m.head, chest: m.chest }; }, id);
async function butcher(g, dx = 150) { // three real strokes across one ninja inside the window
  const id = await put(g, { kit: 'throw', dx, tell: 0.05 }), m = await marks(g, id);
  await flick(g, m.chest, [1, 0.15]); await g.frames(4); await flick(g, [m.chest[0], m.chest[1] + 10], [0, 1]); await g.frames(4); await flick(g, [m.chest[0], m.chest[1] + 20], [1, -0.4]); await g.frames(2);
  return P(g, () => geo.calls().some((c) => c.kind === 'butcher'));
}
async function behead(g, dx = -160) { const id = await put(g, { kit: 'throw', dx, tell: 0.05 }), m = await marks(g, id); await flick(g, m.head, [-1, 0.1]); await g.frames(2); return P(g, () => geo.calls().some((c) => c.kind === 'behead')); }
async function disarmOne(g, dx = -110) { // a real stroke through a swordsman's weapon hand
  const id = await put(g, { kit: 'slash', dx }), h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id);
  await cut(g, h, Math.PI / 2 + (dx < 0 ? 0.5 : -0.5), 70); await g.frames(3); return id;
}
const armed = (g, ids) => P(g, () => arg.map((id) => { const e = S.fighters.find((f) => f.id === id); return e ? !e.disarmed : 'gone'; }), ids);

export default async function (t) {
  // 1: no seal held: a whole night 2 and night 4 fought by an automatic player (cuts, a stroke through a hand now and then, bullet time when ready)
  for (const id of [2, 4]) {
    const g = await duel(t, {}); await P(g, () => { E.save.set('lessonDone', true); E.save.set('nights', {}); geo.pickNight(arg); E.setScene('play'); return 1; }, id); await g.frames(2);
    let up = 0, last = await P(g, () => S.lives), i = 0;
    for (; i < 800; i++) {
      await g.frames(10);
      const tg = await P(g, () => { if (S.over) return null; if (S.focus >= 1 && !S.pk) return { tap: geo.toScreen(437, 120) }; let b = null; for (const e of S.fighters) if (!e.dead && !e.disarmed && !geo.hid(e) && e.y > 240 && (!b || Math.abs(e.x - 437) < Math.abs(b.x - 437))) b = e; if (!b) return { lives: S.lives }; const h = arg % 3 === 2 && geo.handW(b); const p = h ? [h[0], h[1]] : [b.x, b.y - 50]; return { a: geo.toScreen(p[0] - 40, p[1] - (h ? 30 : 10)), b: geo.toScreen(p[0] + 40, p[1] + (h ? 30 : 10)), lives: S.lives }; }, i);
      if (!tg) break;
      if (tg.lives > last) up++; if (tg.lives != null) last = tg.lives;
      if (tg.tap) { await g.tap(tg.tap.x, tg.tap.y); continue; }
      if (tg.a) await g.stroke(tg.a.x, tg.a.y, [[0, 0, 0], [3, tg.b.x - tg.a.x, tg.b.y - tg.a.y]]);
    }
    const r = await P(g, () => ({ over: S.over, clock: S.clock, men: S.fighters.map((e) => [e.kit, e.state, Math.round(e.x), Math.round(e.y)]), kills: S.kills, dis: S.disarms, bt: S.btDone, lives: S.lives, p: geo.power() }));
    t.ok(`no seal held, night ${id} by the automatic player: no heart given, no ring, no wave (fought: ${r.kills} fell, ${r.dis} home, ${r.bt} bullet times)`, r.over && up === 0 && r.p.given === 0 && r.p.waves === 0 && r.p.sent === 0 && r.p.ring === 0 && r.p.fly === 0 && Object.values(r.p.held).every((v) => !v) && r.kills > 5 && r.dis > 0, JSON.stringify({ r, up, i }));
  }
  for (const [w, h] of [[844, 390], [667, 375]]) {
    // 2: blood held, the number at blood: a real butchery with two hearts gives the third, seen flying to it
    const g = await duel(t, { w, h });
    await quiet(g, BLOOD);
    await P(g, () => { S.bal = -50; S.lives = 2; return 1; }); await g.frames(70);
    t.ok(`${w}x${h}: blood held at -50: the blood power is on, fire's not`, await P(g, () => geo.power().on.blood && !geo.power().on.fire));
    t.ok(`${w}x${h}: a real three-stroke butchery`, await butcher(g));
    await g.frames(12); const mid = await pw(g); const midLives = await P(g, () => S.lives);
    await g.frames(80);
    const a = await P(g, () => ({ lives: S.lives, p: geo.power() }));
    t.ok(`${w}x${h}: ...gives the third heart at once (v0.18.1: counted when given, its spark still flying), and the flight ends with nothing in the air`, mid.fly === 1 && midLives === 3 && mid.given === 1 && a.lives === 3 && a.p.given === 1 && a.p.fly === 0, JSON.stringify({ mid, midLives, a }));
    // a second within eight seconds gives none
    await P(g, () => { S.lives = 2; S.calls = []; return 1; }); await g.frames(30); await butcher(g, -150); await g.frames(90);
    const b = await P(g, () => ({ lives: S.lives, p: geo.power() }));
    t.ok(`${w}x${h}: a second butchery within eight seconds gives none`, b.lives === 2 && b.p.given === 1 && b.p.fly === 0, JSON.stringify(b));
    // past the eight seconds, with three hearts: none; with two: one
    await g.frames(420); await P(g, () => { S.lives = 3; S.calls = []; return 1; }); await butcher(g, 160); await g.frames(90);
    const c = await P(g, () => ({ lives: S.lives, p: geo.power() }));
    t.ok(`${w}x${h}: with three hearts none is given, never a fourth`, c.lives === 3 && c.p.given === 1 && c.p.fly === 0, JSON.stringify(c));
    await P(g, () => { S.lives = 2; S.calls = []; return 1; }); await butcher(g, -160); await g.frames(90);
    t.eq(`${w}x${h}: and past the wait, short again, one is given`, await P(g, () => [S.lives, geo.power().given]), [3, 2]);
    // the number above blood (the sword): none
    await quiet(g, BLOOD); await P(g, () => { S.bal = -30; S.lives = 1; return 1; }); await g.frames(70); await butcher(g); await g.frames(90);
    t.eq(`${w}x${h}: blood held but the number at the sword (-30, then the butchery's -3): no heart`, await P(g, () => [S.lives, geo.power().given, geo.balance().level]), [1, 0, -1]);
    t.eq(`${w}x${h}: no console errors (blood)`, g.errors(), []);
  }
  // 3: fire held, the number at fire: a real beheading gives a heart, and the wait is halved (a second at five seconds gives one too)
  {
    const g = await duel(t, {}); await quiet(g, FIRE);
    await P(g, () => { S.bal = -90; S.lives = 1; return 1; }); await g.frames(90);
    t.ok('fire held at -90: a real beheading', await behead(g));
    await g.frames(90); const a = await P(g, () => [S.lives, geo.power().given]);
    await g.frames(220); await P(g, () => { S.calls = []; return 1; }); await behead(g, 170); await g.frames(90);
    const b = await P(g, () => [S.lives, geo.power().given]);
    t.ok('...gives a heart; and a second five seconds later another (the wait halved)', a[0] === 2 && a[1] === 1 && b[0] === 3 && b[1] === 2, JSON.stringify({ a, b }));
    await quiet(g, BLOOD); await P(g, () => { S.bal = -90; S.lives = 1; return 1; }); await g.frames(90); await behead(g); await g.frames(90);
    t.eq('blood held but not fire: a beheading gives none', await P(g, () => [S.lives, geo.power().given]), [1, 0]);
  }
  // 4: light held, the number at light: five real disarms fill the ring; the wave sends home every armed man on the fuller side and none on the other
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h }); await quiet(g, LIGHT);
    await P(g, () => { S.bal = 50; return 1; }); await g.frames(70);
    for (let i = 0; i < 4; i++) { await disarmOne(g, i % 2 ? 110 : -110); await g.frames(50); }
    const four = await pw(g);
    const right = [await put(g, { kit: 'slash', dx: 170, tell: 0.05 }), await put(g, { kit: 'throw', dx: 250 }), await put(g, { kit: 'spear', dx: 320, tell: 0.05 })];
    const left = [await put(g, { kit: 'slash', dx: -260, tell: 0.05 })];
    const bal0 = await P(g, () => S.bal);
    await disarmOne(g, -110); const bal1 = await P(g, () => S.bal), dis1 = await P(g, () => S.disarms);
    await g.until(() => window.__engine.game.scenes.play.geo.power().waves > 0, 30); const mid = await pw(g);
    await g.frames(60);
    const r = await P(g, () => ({ bal: S.bal, dis: S.disarms, p: geo.power() })), R = await armed(g, right), L = await armed(g, left);
    t.ok(`${w}x${h}: four real disarms light four steps of the ring; the fifth fills it and the wave goes out to the right (three men to one)`, four.ring === 4 && four.waves === 0 && mid.waves === 1 && mid.ring === 0 && JSON.stringify(mid.wave.sides) === '[1]', JSON.stringify({ four, mid }));
    t.ok(`${w}x${h}: every armed man on the right went home, the one on the left still armed`, R.every((a) => a === false) && L[0] === true && r.p.sent === 3, JSON.stringify({ R, L, r }));
    t.ok(`${w}x${h}: the wave moved nothing: the number as the fifth disarm left it; "went home" counts the three`, bal1 === bal0 + 2 && r.bal === bal1 && r.dis === dis1 + 3, JSON.stringify({ bal0, bal1, dis1, r }));
    // the ring begins again
    await disarmOne(g, 110); await g.frames(10);
    t.eq(`${w}x${h}: the ring empties and begins again`, (await pw(g)).ring, 1);
    t.eq(`${w}x${h}: no console errors (light)`, g.errors(), []);
  }
  // 5: void held: the wave goes out to both sides
  {
    const g = await duel(t, {}); await quiet(g, VOID);
    await P(g, () => { S.bal = 90; return 1; }); await g.frames(90);
    for (let i = 0; i < 4; i++) { await disarmOne(g, i % 2 ? 110 : -110); await g.frames(50); }
    const ids = [await put(g, { kit: 'slash', dx: 200, tell: 0.05 }), await put(g, { kit: 'heavy', dx: 300, tell: 0.05 }), await put(g, { kit: 'armor', dx: -280, tell: 0.05 })];
    await disarmOne(g, -110); await g.frames(70);
    const p = await pw(g), A = await armed(g, ids);
    t.ok('void held at +90: the fifth real disarm sends the wave both ways and every armed man goes home', p.waves === 1 && p.sent === 3 && A.every((a) => a === false), JSON.stringify({ p, A }));
  }
  // 6: even sides: the side whose nearest man is nearer goes; a man whose hand the thumb is on is spared; the ring filled directly from here on
  {
    const g = await duel(t, {}); await quiet(g, LIGHT); await P(g, () => { S.bal = 50; return 1; }); await g.frames(70);
    const ids = [await put(g, { kit: 'slash', dx: -150, tell: 0.05 }), await put(g, { kit: 'slash', dx: 260, tell: 0.05 })];
    await P(g, () => { S.pw.ring = 5; return 1; }); await g.frames(100);
    t.eq('one man each side: the nearer side\'s goes home, the other keeps his sword', await armed(g, ids), [false, true]);
    const more = [await put(g, { kit: 'slash', dx: 150, tell: 0.05 }), await put(g, { kit: 'slash', dx: 330, tell: 0.05 })];
    const h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), more[0]), s = await P(g, () => geo.toScreen(arg[0] + 20, arg[1]), h);
    await g.down(s.x, s.y); await g.frames(1); await P(g, () => { S.pw.ring = 5; return 1; }); await g.frames(50); await g.up(s.x, s.y); await g.frames(2);
    t.eq('the thumb resting at a man\'s weapon hand as the wave passes: he is spared, the men behind him are not', [...await armed(g, more), ...await armed(g, [ids[1]])], [true, false, false]);
  }
  // 7: fairness: not in bullet time (it waits for it to end), not in the last two seconds, not in the lesson; a heart from bullet time waits too
  {
    const g = await duel(t, {}); await quiet(g, LIGHT); await P(g, () => { S.bal = 50; S.focus = 1; return 1; }); await g.frames(70);
    const ids = [await put(g, { kit: 'slash', dx: 200, tell: 0.05 })];
    const c = await P(g, () => geo.toScreen(437, 120)); await g.tap(c.x, c.y);
    await g.until(() => { const pk = window.__engine.game.scenes.play.state.pk; return pk && pk.ph === 'draw'; }, 60);
    await P(g, () => { S.pw.ring = 5; return 1; });
    let fired = false; for (let i = 0; i < 120 && (await P(g, () => !!S.pk)); i++) { await g.frames(10); if ((await pw(g)).waves && (await P(g, () => !!S.pk))) fired = true; }
    const pk = await P(g, () => !!S.pk); await g.frames(60);
    t.ok('the ring full in bullet time: no wave while it lasts; once it is over, the wave', !fired && !pk && (await pw(g)).waves === 1 && (await armed(g, ids))[0] === false, JSON.stringify({ fired, pk, p: await pw(g) }));
    await put(g, { kit: 'slash', dx: 200, tell: 0.05 }); await P(g, () => { S.clock = 1.9; S.pw.ring = 5; return 1; }); await g.frames(140);
    t.eq('in the night\'s last two seconds the full ring never sends the wave', (await pw(g)).waves, 1);
    // blood, bullet time: three marks across a man; the heart waits until bullet time is over
    await quiet(g, BLOOD); await P(g, () => { S.bal = -50; S.lives = 2; S.focus = 1; return 1; }); await g.frames(70);
    const id = await put(g, { kit: 'slash', dx: 160, tell: 0.05 }), m = await marks(g, id);
    await g.tap(c.x, c.y); await g.until(() => { const pk = window.__engine.game.scenes.play.state.pk; return pk && pk.ph === 'draw'; }, 60);
    for (const d of [[1, 0.2], [0, 1], [1, -0.5]]) await flick(g, m.chest, d, 40);
    let during = 0; for (let i = 0; i < 200 && (await P(g, () => !!S.pk)); i++) { await g.frames(5); const p = await pw(g); if (await P(g, () => !!S.pk)) during = Math.max(during, p.fly + p.given); }
    await g.frames(90);
    t.ok('a man butchered in bullet time: no heart while it lasts; after, the heart flies and fills', during === 0 && (await P(g, () => [S.lives, geo.power().given])).join() === '3,1', JSON.stringify({ during, after: await P(g, () => [S.lives, geo.power()]) }));
    // the lesson: nothing
    await P(g, () => { E.save.set('nights', { ...{ 2: { seals: { void: 'light', fire: 'blood' } } } }); E.setScene('play', { lesson: true }); return 1; }); await g.frames(5);
    await P(g, () => { S.pw.ring = 5; S.bal = 90; return 1; }); await g.frames(120);
    t.ok('in the lesson no power is on and the full ring sends nothing', await P(g, () => !!S.lesson && !Object.values(geo.power().on).some(Boolean) && geo.power().waves === 0), JSON.stringify(await pw(g)));
    t.eq('no console errors (fairness)', g.errors(), []);
  }
  // 8: the crest's moment (night 4, the first ever, entered the player's way): a full ring waits through it
  {
    const g = await duel(t, {}); await quiet(g, LIGHT, 4, { story: true });
    await P(g, () => { E.save.set('linesSeen', [1, 2, 3, 4]); S.line = null; S.bal = 50; return 1; }); await g.frames(70);
    const sw = await put(g, { kit: 'slash', dx: -120 }), other = await put(g, { kit: 'slash', dx: 260, tell: 0.05 });
    const h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), sw); await cut(g, h, Math.PI / 2 + 0.5, 70);
    await g.until(() => { const c = window.__engine.game.scenes.play.state.crest; return c && c.t >= 0; }, 300);
    await P(g, () => { S.pw.ring = 5; return 1; });
    let fired = false; for (let i = 0; i < 60 && (await P(g, () => !!S.crest)); i++) { await g.frames(10); if ((await pw(g)).waves && (await P(g, () => !!S.crest))) fired = true; }
    await g.frames(60);
    t.ok('the ring full during the crest\'s moment: no wave until it is over, then the wave', !fired && (await pw(g)).waves === 1 && (await armed(g, [other]))[0] === false, JSON.stringify({ fired, p: await pw(g) }));
  }
  // 9: the dawn's line the first time a power is held, and never again; the save needs nothing new (an old save's seals open their powers)
  {
    const g = await duel(t, {});
    const dawn = async (nights, bal) => { await quiet(g, nights); await P(g, () => { S.bal = arg; S.fighters = []; S.clock = 0.01; return 1; }, bal); await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > S.dawn.readyAt; }, 1200); return P(g, () => ({ seal: S.dawn.seal, gift: geo.gift(), boxes: S.dawn.boxes.length, ready: S.dawn.readyAt })); };
    const a = await dawn({ 2: { seals: { fire: 'sword' } } }, -50);
    t.ok('the dawn at which blood is first earned carries its line, brushed after the seal and before the buttons', a.seal === 'blood' && a.gift.gift === 'blood' && a.gift.at < a.ready, JSON.stringify(a));
    const b = await dawn(await P(g, () => E.save.get('nights')), -50);
    t.ok('blood earned again: no line', b.seal === 'blood' && b.gift.gift === null, JSON.stringify(b));
    const c = await dawn({ 1: { seals: { void: 'light' } }, 2: { seals: { void: 'wind' } }, 3: { seals: { void: 'wind' } } }, 90);
    t.ok('void first earned (light held): void\'s line, not light\'s', c.seal === 'void' && c.gift.gift === 'void', JSON.stringify(c));
    const rows = (await P(g, () => S.dawn.boxes.slice(-2))), GYc = await P(g, () => T.stage.ground), name = (await P(g, () => S.dawn.boxes))[3];
    t.ok('void\'s line (two rows at this width) stands between its name and the roofline, clear of both', rows.length === 2 && rows[0][1] > name[3] && rows.every((r) => r[3] < GYc - 3) && rows[1][3] < GYc - 3, JSON.stringify({ rows, GYc, name }));
    t.eq('the four lines', await P(g, () => geo.POWER_LINE), { blood: 'THE BLADE DRINKS.', light: 'THE LIGHT GOES BEFORE YOU.', fire: 'IT IS NEVER FULL.', void: 'NOTHING STANDS AGAINST NOTHING.' });
    const o = await t.boot({ slug: 'ronin', raw: { __v: 9, data: { lessonDone: true, impact: true, nights: { 3: { best: 900, seals: { fire: 'fire', void: 'wind' } } } } } });
    await o.ev(() => { window.__engine.setScene('play'); }); await o.frames(2);
    t.eq('a save from before: its fire seal holds blood\'s power and fire\'s; its wind none', await P(o, () => geo.power().held), { blood: true, fire: true, light: false, void: false });
  }

  // 10 (v0.18.1): the heart is his the moment it is given. One heart, blood held, the number below blood: a real three-stroke butchery, then a real
  // blow from a second man (placed in his wind-up with the game's own wind) while the spark is in the air: he lives
  const blow = (g, dx) => P(g, () => { S.inv = 0; const b = geo.spawn({ kit: 'slash', s: arg < 0 ? -1 : 1 }); b.x = 437 + arg; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = T.attacks[b.atk].wind; b.st = b.wt - 0.2; return b.id; }, dx);
  for (const [w, h] of [[844, 390], [667, 375]]) {
    for (const had of [1, 2]) {
      const g = await duel(t, { w, h }); await quiet(g, BLOOD);
      await P(g, () => { S.bal = -50; S.lives = arg; return 1; }, had); await g.frames(70);
      t.ok(`${w}x${h}: ${had} heart(s), blood held: a real three-stroke butchery`, await butcher(g));
      const k = await P(g, () => ({ lives: S.lives, fly: geo.power().fly, given: geo.power().given, over: S.over }));
      t.ok(`${w}x${h}: ${had} heart(s): the heart is counted the moment it is given (${had + 1}), its spark in the air`, k.lives === had + 1 && k.fly === 1 && k.given === 1 && !k.over, JSON.stringify(k));
      await blow(g, -80); let hit = null;
      for (let i = 0; i < 90 && !hit; i++) { await g.frames(1); const s = await P(g, () => ({ lives: S.lives, fly: geo.power().fly, over: S.over })); if (s.lives < had + 1) hit = s; }
      t.ok(`${w}x${h}: ${had} heart(s): a real blow while it flies takes a heart like any other and he is not dead`, !!hit && hit.lives === had && hit.fly === 1 && !hit.over, JSON.stringify(hit));
      await g.until(() => window.__engine.game.scenes.play.geo.power().fly === 0, 120); await g.frames(4);
      const f = await P(g, () => ({ lives: S.lives, fly: geo.power().fly, given: geo.power().given, over: S.over }));
      t.ok(`${w}x${h}: ${had} heart(s): after it lands he holds ${had} (the arriving slot was emptied by the blow), nothing in the air, still alive`, f.lives === had && f.fly === 0 && f.given === 1 && !f.over, JSON.stringify(f));
      t.eq(`${w}x${h}: no console errors (heart in flight)`, g.errors(), []);
      await g.close();
    }
  }
  // the same blow with no flight (a blow with one heart and no butchery) does kill him: the flight is what keeps him alive
  {
    const g = await duel(t, {}); await quiet(g, BLOOD); await P(g, () => { S.bal = -50; S.lives = 1; return 1; }); await g.frames(70);
    await blow(g, -80); await g.until(() => window.__engine.game.scenes.play.state.over, 90);
    t.eq('control: one heart and the same blow, no butchery: he falls', await P(g, () => [S.over, S.lives]), [true, 0]);
  }
  // a blow after the spark has landed takes a heart too (the landed heart is an ordinary one)
  {
    const g = await duel(t, {}); await quiet(g, BLOOD); await P(g, () => { S.bal = -50; S.lives = 1; return 1; }); await g.frames(70);
    await butcher(g); await g.until(() => window.__engine.game.scenes.play.geo.power().fly === 0, 120); await g.frames(4);
    await blow(g, -80); await g.until(() => window.__engine.game.scenes.play.state.lives < 2, 90);
    t.eq('the spark landed: the next blow takes the landed heart, he lives with one', await P(g, () => [S.lives, S.over]), [1, false]);
  }
  // a butchery in a night's last half second: the dawn counts the heart; and "again" (tapped) starts the next night with three and nothing in the air
  {
    const g = await duel(t, {}); await quiet(g, BLOOD); await P(g, () => { S.bal = -50; S.lives = 2; return 1; }); await g.frames(70);
    const id = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }), m = await marks(g, id);
    await P(g, () => { S.clock = 0.5; return 1; });
    await flick(g, m.chest, [1, 0.15]); await g.frames(4); await flick(g, [m.chest[0], m.chest[1] + 10], [0, 1]); await g.frames(4); await flick(g, [m.chest[0], m.chest[1] + 20], [1, -0.4]);
    const at = await P(g, () => ({ clock: S.clock, over: S.over, butcher: geo.calls().some((c) => c.kind === 'butcher'), lives: S.lives }));
    t.ok('a butchery inside the last half second (the clock still running as it fell): the heart is counted at once', at.butcher && at.clock > 0 && !at.over && at.lives === 3, JSON.stringify(at));
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t > S.dawn.readyAt + 0.2; }, 900); // v0.19: 900, not 600: this dawn is a little longer, untouched's first-time line follows the seal
    t.eq('the night ends with the heart still in the air: the dawn counts three hearts', await P(g, () => [S.over, S.lives]), [true, 3]);
    await again(g); await g.frames(3);
    t.eq('"again" mid-flight: the next night starts with three hearts and nothing in the air', await P(g, () => [S.over, S.lives, geo.power().fly, geo.power().q]), [false, 3, 0, 0]);
    t.eq('no console errors (the last half second)', g.errors(), []);
  }
  // never above three, with the spark in the air: a butchery at three hearts gives none and sends none
  {
    const g = await duel(t, {}); await quiet(g, BLOOD); await P(g, () => { S.bal = -50; S.lives = 3; return 1; }); await g.frames(70);
    await butcher(g); await g.frames(10);
    t.eq('three hearts and a butchery: still three, nothing in the air', await P(g, () => [S.lives, geo.power().fly, geo.power().given]), [3, 0, 0]);
  }
  // 11 (v0.18.1): the wave at the painted places, nights 1 (the hermitage and its brush, with light held), 2 (the forest) and 3 (the pass), as on the rooftop:
  // armed men on the ground on the fuller side go home; men climbing, or crouched on a bough or ledge, are untouched and fight on when they arrive;
  // nobody is left frozen. Placed: two armed men on the right, one on the left (disarmed by a real stroke: the fifth step), a climber and a man
  // dropping from the bough or ledge on the right; the ring set to four before the stroke.
  for (const n of [1, 2, 3, 4]) {
    const g = await duel(t, {}); await quiet(g, LIGHT, n); await P(g, () => { S.bal = 50; S.inv = 99; return 1; }); await g.frames(70);
    await P(g, () => { S.pw.ring = 4; S.pw.ringAt = -9; return 1; });
    const gr = [await put(g, { kit: 'slash', dx: 170, tell: 0.05 }), await put(g, { kit: 'heavy', dx: 260, tell: 0.05 })], lf = await put(g, { kit: 'slash', dx: -110 });
    const cl = await P(g, () => { const a = geo.spawn({ kit: 'slash', s: 1, arr: 'climb', j: 0 }), b = geo.spawn({ kit: 'slash', s: 1, arr: 'drop', j: 1 }); return [a.id, b.id]; });
    await g.frames(20);
    const h0 = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), lf); await cut(g, h0, Math.PI / 2 + 0.5, 70);
    await g.until(() => window.__engine.game.scenes.play.geo.power().waves > 0, 60);
    const st = await P(g, () => ({ waves: geo.power().waves, men: arg.map((id) => { const e = S.fighters.find((f) => f.id === id); return e ? [e.state, !e.disarmed] : null; }) }), cl);
    await g.until(() => !window.__engine.game.scenes.play.geo.power().wave, 200);
    const R = await armed(g, gr), C = await armed(g, cl), L = await armed(g, [lf]);
    t.ok(`night ${n}: the wave went out (five real steps) and every armed man on the ground on the right went home`, st.waves === 1 && R.every((a) => a === false) && L[0] === false, JSON.stringify({ st, R, L }));
    t.ok(`night ${n}: the climber and the man waiting on the bough or ledge were not on the ground when it passed, and are still armed`, st.men.every((m) => m && m[0] !== 'tell' && m[0] !== 'adv' && m[1]) && C.every((a) => a === true), JSON.stringify({ st, C }));
    await P(g, () => { S.inv = 99; return 1; });
    let frozen = null; const seen = [false, false];
    for (let i = 0; i < 900 && !seen.every(Boolean); i++) { await g.frames(2); const r = await P(g, () => arg.map((id, k) => { const e = S.fighters.find((f) => f.id === id); return !!e && !e.disarmed && e.y >= T.stage.ground - 1 && (k === 0 ? ['tell', 'strike'] : ['adv', 'tell', 'strike', 'recover']).includes(e.state); }), cl); r.forEach((v, k) => { if (v) seen[k] = true; }); }
    const fought = seen.every(Boolean);
    t.ok(`night ${n}: both fight on when they arrive (the climber reaches a wind-up, the dropper is down on the roof in the fight, both armed; only one man at a time winds up, so the second may wait his turn)`, fought, JSON.stringify(seen));
    // nobody frozen: every man still on the field changes state or place within three seconds, unless he is held in a wind-up by this check
    const snap = () => P(g, () => S.fighters.filter((e) => !e.dead && !e.gone).map((e) => [e.id, e.state, Math.round(e.x), Math.round(e.y), e.disarmed]));
    const a = await snap(); await g.frames(180); const b = await snap();
    frozen = a.filter((m) => { const q = b.find((r) => r[0] === m[0]); return q && q[1] === m[1] && q[2] === m[2] && q[3] === m[3] && !['tell', 'strike'].includes(m[1]); });
    t.ok(`night ${n}: nobody left frozen after the wave`, frozen.length === 0, JSON.stringify({ frozen, a, b }));
    t.eq(`night ${n}: no console errors (wave at the place)`, g.errors(), []);
    await g.close();
  }
  // night 1's brush: the wave with light held does not need the dark's help (the number is real, the ring four then five): checked above on night 1
}
