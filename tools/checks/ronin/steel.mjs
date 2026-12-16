// Steel (PRD 15.4-15.8): a stroke on his blade in the swing parries; on his raised steel before the glint it bites back, for that weapon's
// time, and strokes in that time do nothing, though a tap still spends a full shuriken; a plate bites back, drops and leaves him open to the
// next cut; the sash cuts at once; cutting the halberd's pole is never punished and disarms him (v0.4: he runs, untouchable); a thrown kunai can be cut, and one that isn't costs a heart.
import { duel, put, fighter, shape, mid, cut, into, outside, tapShu, S } from './_kit.mjs';

const ronin = (g) => S(g, (S) => ({ exp: +S.rn.exp.toFixed(3), expMax: S.rn.expMax, exposures: S.exposures || 0, parries: S.parries, lives: S.lives, kills: S.kills, pk: S.pk && S.pk.ph }));
const clear = (g) => S(g, (S) => { S.fighters = []; S.shots = []; S.rn.exp = 0; S.lives = 3; S.inv = 0; return true; });

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    // the parry: his blade in the swing (past the glint)
    let id = await put(g, { kit: 'slash', dx: 120, tell: 0.75 });
    let sw = await shape(g, id, 'sword'), body = await shape(g, id, 'body');
    await into(g, outside(body, mid(sw), 45), mid(sw), 10, 3);
    await g.frames(3);
    let f = await fighter(g, id), r = await ronin(g);
    t.ok(`${w}x${h}: a stroke on his blade in the swing parries (knocked back, the ronin open)`, f && f.state === 'knock' && r.exp === 0 && r.parries === 1, JSON.stringify({ f, r }));
    await clear(g);
    // raised steel before the glint: exposed for the katana's time, and he lunges in (no snap) and strikes with no wind-up left
    id = await put(g, { kit: 'slash', dx: 120, tell: 0.2 });
    sw = await shape(g, id, 'sword'); body = await shape(g, id, 'body');
    await into(g, outside(body, mid(sw), 45), mid(sw), 10, 3);
    f = await fighter(g, id); r = await ronin(g);
    t.ok(`${w}x${h}: a stroke on raised steel before the glint exposes the ronin for 0.5 s`, r.expMax === 0.5 && r.exp > 0 && r.exposures === 1 && f && !f.dead, JSON.stringify({ f, r }));
    let px = f.x, jump = 0, struck = null;
    for (let i = 0; i < 40 && !struck; i++) { await g.frames(1); const q = await fighter(g, id); jump = Math.max(jump, Math.abs(q.x - px)); px = q.x; if (q.state === 'strike') struck = { ...q, exp: (await ronin(g)).exp }; }
    const want = await S(g, (S, T) => { const e = S.fighters[0]; return T.attacks[e.atk].range * e.sc; });
    t.ok(`${w}x${h}: the one he hit lunges in and strikes with no wind-up left, while the ronin is still exposed`, struck && Math.abs(struck.x - 437) < want && jump < 12 && struck.exp > 0, JSON.stringify({ struck, jump, want }));
    // while exposed: a stroke through another body does nothing, and is drawn grey
    const id2 = await put(g, { kit: 'throw', dx: -140 });
    const b2 = await shape(g, id2, 'body');
    const v = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), mid(b2));
    await g.down(v.x, v.y - 30); await g.frames(1); await g.move(v.x, v.y); await g.frames(1);
    const grey = await S(g, (S) => S.deadId === S.strokeId && S.rn.exp > 0);
    await g.move(v.x, v.y + 30); await g.frames(1); await g.up(v.x, v.y + 30); await g.frames(1);
    t.ok(`${w}x${h}: a stroke while exposed is ignored (drawn grey, nobody cut)`, grey && (await fighter(g, id2)) && !(await fighter(g, id2)).dead, JSON.stringify({ grey }));
    // and a tap with a full shuriken still starts bullet time
    await S(g, (S) => { S.focus = 1; return true; });
    const stillExposed = (await ronin(g)).exp > 0;
    await tapShu(g); // v0.37: the shuriken is the button
    r = await ronin(g);
    t.ok(`${w}x${h}: a tap on the shuriken while exposed still starts bullet time`, stillExposed && r.pk === 'in' && r.exp === 0, JSON.stringify(r));
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900);
    await clear(g);
  }

  // each weapon's exposed time (PRD 7): a stroke from outside onto the steel in his hand
  const g = await duel(t, {});
  await clear(g);
  t.eq('v0.37: a thrower\'s kunai in his fist is no steel (it is his hand: notes37.mjs)', await shape(g, await put(g, { kit: 'throw', dx: 130, tell: 0.1 }), 'edges'), []);
  for (const [kit, want, dx] of [['slash', 0.5, 130], ['spear', 0.7, 190], ['brute', 0.7, 150], ['heavy', 0.7, 170]]) {
    await clear(g);
    const id = await put(g, { kit, dx, tell: 0.1 });
    const edges = await shape(g, id, 'edges'), body = await shape(g, id, 'body');
    const e = edges.find((x) => x.w !== 'kunai') || edges[0];
    const tip = [e.s[2], e.s[3]];
    await into(g, outside(body, tip, 45), tip, 4, 3);
    const r = await ronin(g);
    t.ok(`a stroke on the ${e.w} exposes for ${want} s`, r.expMax === want && r.exposures >= 1, JSON.stringify({ r, w: e.w }));
  }

  // armour: a plate bites back for 0.6 s, falls, the rest cracks; the next cut kills
  await clear(g);
  let id = await put(g, { kit: 'armor', dx: 150 });
  let pl = await shape(g, id, 'plates'), body = await shape(g, id, 'body');
  const chest = pl.find((p) => p.id === 'helm'), c = mid(chest.s); // v0.8: his helmet (the painted chest plate is at his low guard's fist height, where the blade or his hand is met first)
  await into(g, [c[0] - 70, c[1]], c, 4, 3); // from the front, at chest height: his guard keeps his hand behind the blade and the plates (v0.4 A1d)
  let f = await fighter(g, id), r = await ronin(g);
  t.ok('a stroke on a plate exposes for 0.6 s, the plate falls and the rest cracks', r.expMax === 0.6 && f && f.plates === 3 && f.cracked && !f.dead, JSON.stringify({ f, r }));
  await g.until(() => window.__engine.game.scenes.play.state.rn.exp === 0 && window.__engine.game.scenes.play.state.hs <= 0, 200);
  body = await shape(g, id, 'body');
  await cut(g, mid(body), Math.PI / 2, 90);
  await g.frames(4);
  t.ok('after a plate, the next cut kills him', !(await fighter(g, id)), JSON.stringify(await fighter(g, id)));
  // his chest plate: in his stride it is the front of him below his arm; a stroke rising into it from in front bites back for 0.6 s and it
  // falls (in his low guard his fists and arm stand in front of it, and a stroke there meets them first: prd-v0.8 2b)
  await clear(g);
  id = await put(g, { kit: 'armor', dx: 150 });
  await g.ev((id) => { const e = window.__engine.game.scenes.play.state.fighters.find((x) => x.id === id); e.ph = 4.3; e.x0 = e.x - 1; e.marked = true; }, id);
  { const cp = mid((await shape(g, id, 'plates')).find((p) => p.id === 'chest').s); await into(g, [cp[0] - 50, cp[1] + 50], cp, 4, 3); }
  f = await fighter(g, id); r = await ronin(g);
  const gone = await g.ev((id) => { const e = window.__engine.game.scenes.play.state.fighters.find((x) => x.id === id); return e ? Object.keys(e.pl) : null; }, id);
  t.ok('a stroke on his chest plate exposes for 0.6 s and the chest plate falls', r.expMax === 0.6 && f && !f.dead && f.cracked && gone && !gone.includes('chest'), JSON.stringify({ f, r, gone }));
  // the sash: one stroke across the waist, from behind him, kills at once
  await clear(g);
  const xs = (await ronin(g)).exposures;
  id = await put(g, { kit: 'armor', dx: 150 });
  const sash = await g.ev((id) => { const P = window.__engine.game.scenes.play, e = P.state.fighters.find((x) => x.id === id); return P.geo.sash(e) || [e.x, e.y - 27.2 * e.sc]; }, id); // the sash's middle (v0.8: the red band drawn on his painting)
  await into(g, [sash[0] + 60, sash[1]], [sash[0] - 20, sash[1]], 0, 4);
  await g.frames(4);
  r = await ronin(g);
  t.ok('a stroke through the red sash kills the armoured samurai at once', !(await fighter(g, id)) && r.exposures === xs, JSON.stringify(r));
  // the heavy (v0.8, Pack 37 step 3): his painted mask, pauldrons and chest plate are his plates, with v0.2's rule; his orange sash kills at once
  await clear(g);
  id = await put(g, { kit: 'heavy', dx: 170 });
  pl = await shape(g, id, 'plates');
  t.eq('the painted heavy has four plates: mask, both pauldrons, chest', pl.map((p) => p.id).sort(), ['chest', 'mask', 'padF', 'padR']);
  { const m = mid(pl.find((p) => p.id === 'mask').s); await into(g, [m[0] - 60, m[1] - 40], m, 4, 3); }
  f = await fighter(g, id); r = await ronin(g);
  t.ok('a stroke on the heavy\'s mask exposes for 0.8 s, the plate falls and the rest cracks', r.expMax === 0.8 && f && f.plates === 3 && f.cracked && !f.dead, JSON.stringify({ f, r }));
  await g.until(() => window.__engine.game.scenes.play.state.rn.exp === 0 && window.__engine.game.scenes.play.state.hs <= 0, 200);
  body = await shape(g, id, 'body');
  await cut(g, mid(body), Math.PI / 2, 90); await g.frames(4);
  t.ok('after a plate, the next cut kills the heavy', !(await fighter(g, id)), JSON.stringify(await fighter(g, id)));
  // his chest plate (prd-v0.8 2c): in his guard it sits between his pauldrons, his arms and his robe, which a stroke meets first; with the
  // nodachi raised in his wind-up it is open from in front and below, and a stroke rising into it bites back for 0.8 s and it falls
  await clear(g);
  id = await put(g, { kit: 'heavy', dx: 170, tell: 0.2 });
  { const cp = mid((await shape(g, id, 'plates')).find((p) => p.id === 'chest').s); await into(g, [cp[0] - 45, cp[1] + 45], cp, 4, 3); }
  f = await fighter(g, id); r = await ronin(g);
  { const left = await g.ev((id) => { const e = window.__engine.game.scenes.play.state.fighters.find((x) => x.id === id); return e ? Object.keys(e.pl) : null; }, id);
    t.ok("a stroke on the heavy's chest plate exposes for 0.8 s and the chest plate falls", r.expMax === 0.8 && f && !f.dead && f.cracked && left && !left.includes('chest'), JSON.stringify({ f, r, left })); }
  await clear(g);
  const xh = (await ronin(g)).exposures;
  id = await put(g, { kit: 'heavy', dx: 170 });
  const hs = await g.ev((id) => { const P = window.__engine.game.scenes.play; return P.geo.sash(P.state.fighters.find((x) => x.id === id)); }, id);
  await into(g, [hs[0] + 70, hs[1]], [hs[0] - 20, hs[1]], 0, 4); await g.frames(4);
  r = await ronin(g);
  t.ok('a stroke through the heavy\'s sash from behind kills him at once', !(await fighter(g, id)) && r.exposures === xh, JSON.stringify(r));
  await clear(g);
  id = await put(g, { kit: 'heavy', dx: 170 });
  const hh = await g.ev((id) => { const P = window.__engine.game.scenes.play; return P.geo.handW(P.state.fighters.find((x) => x.id === id)); }, id);
  await into(g, [hh[0] - 60, hh[1]], hh, 4, 3);
  r = await ronin(g); f = await fighter(g, id);
  t.ok("the heavy's low guard: a frontal stroke at his fist meets the nodachi (0.7 s)", r.expMax === 0.7 && f && !f.disarmed && !f.dead, JSON.stringify({ f, r }));

  // the halberd's pole: cut, never punished, and he is disarmed (v0.4 A1)
  await clear(g);
  const x0 = (await ronin(g)).exposures, k0 = (await ronin(g)).kills;
  id = await put(g, { kit: 'spear', dx: 190 });
  const pole = await shape(g, id, 'pole');
  await cut(g, mid(pole, 0.6), Math.atan2(pole[3] - pole[1], pole[2] - pole[0]) + Math.PI / 2, 50, 3);
  await g.frames(3);
  f = await fighter(g, id); r = await ronin(g);
  t.ok('cutting the halberd\'s pole is not punished and disarms him', f && f.disarmed && f.state === 'reel' && r.exp === 0 && r.exposures === x0 && r.kills === k0, JSON.stringify({ f, r }));
  // and running away he is untouchable: a stroke through his body does nothing (v0.4 A1)
  await g.frames(40);
  await cut(g, mid(await shape(g, id, 'body')), Math.PI / 2, 90);
  await g.frames(4);
  f = await fighter(g, id); r = await ronin(g);
  t.ok('the disarmed spearman running away is untouchable: no kill, no clank', f && !f.dead && f.state === 'flee' && r.kills === k0 && r.exp === 0, JSON.stringify({ f, r }));

  // the kunai thrower: one cut out of the air scores and costs nothing; one left alone costs a heart
  await clear(g);
  id = await put(g, { kit: 'throw', dx: -300, move: true });
  t.ok('the thrower throws', await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 600));
  const k = await S(g, (S) => ({ x: S.shots[0].x, y: S.shots[0].y, vx: S.shots[0].vx, vy: S.shots[0].vy }));
  const at = [k.x + k.vx * 6 / 60, k.y + k.vy * 6 / 60]; // where it will be as the stroke crosses its path
  await cut(g, at, Math.PI / 2 + 0.2, 70, 3);
  r = await S(g, (S) => ({ cut: S.kunaiCut, shots: S.shots.filter((k) => !k.dead).length, lives: S.lives, score: S.score }));
  t.ok('a thrown kunai is cut out of the air and scores', r.cut === 1 && r.shots === 0 && r.lives === 3 && r.score > 0, JSON.stringify(r));
  await put(g, { kit: 'throw', dx: 300, move: true }); // v0.11.3: the first has gone home; another throws
  await g.until(() => window.__engine.game.scenes.play.state.shots.some((k) => !k.dead), 600);
  await g.until(() => window.__engine.game.scenes.play.state.shots.length === 0, 300);
  t.eq('a kunai left alone costs a heart', await S(g, (S) => S.lives), 2);
}
