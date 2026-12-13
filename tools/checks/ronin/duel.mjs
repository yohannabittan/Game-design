// v0.30, a student's duel (prd-v0.30.md): the halberdier at the road down, fought alone. Real taps and strokes through the input path: the
// road's student tapped, his weapon parried in the window, his hand, pole, plates and body struck while he is open, knives cut, the tap with
// the shuriken full. Set up directly (and said where it is): the save (night 4 open, lessons passed), the next string he chains (duelSet plan),
// a bar or the shuriken filled near the end, his invulnerability. Everything is read from the game's own state (geo.duel), stage units.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const D = (g) => P(g, () => { const d = geo.duel(); if (d) delete d.log; return d; });
const LOG = (g) => P(g, () => geo.duel().log);
const scene = (g) => g.ev(() => window.__engine.sceneName);
const stored = (g) => g.ev(() => { window.__engine.save.set('probe', 1); return JSON.parse(localStorage.getItem('game:ronin')); });
const OPEN4 = { 3: { best: 5, seals: { void: 'wind' } } };
const BASE = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, wear: { sword: 'e1' } };
const v12 = (extra = {}) => ({ __v: 12, data: { ...BASE, nights: OPEN4, last: 4, ...extra } });
const v13 = (seen) => ({ __v: 13, data: { ...BASE, nights: OPEN4, last: 4, duels: {}, duelSeen: seen } });
const quiet = (g) => g.until(() => !window.__engine.game.scenes.play.geo.duel().word, 200); // the last word has gone
const ALL = ['parry', 'white', 'plate', 'body', 'tap', 'sweep', 'thrust', 'feint', 'knife', 'knife2', 'cross', 'leap'];
const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
async function line(g, a, b, frames = 4, hold = 0) { // a thumb from stage point a to b over frames, lifted (after hold frames resting)
  const [A, B] = await P(g, () => [geo.toScreen(arg[0][0], arg[0][1]), geo.toScreen(arg[1][0], arg[1][1])], [a, b]);
  const keys = [[0, 0, 0], [frames, B.x - A.x, B.y - A.y]]; if (hold) keys.push([frames + hold, B.x - A.x, B.y - A.y]);
  await g.stroke(A.x, A.y, keys);
}
async function duelFrom(g) { await P(g, () => { E.setScene('play', { duel: true }); return 1; }); await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(2); }
const waitWin = (g, max = 900) => g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.win && !d.open && d.ph === 'wind' && d.toBlow > 0.12; }, max);
const waitOpenEnd = (g) => g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return !d.open && d.ph !== 'knock'; }, 900);
async function parry(g) { // in the window, a stroke across his weapon, half way from his fist to the tip
  if (!await waitWin(g)) return false;
  const d = await D(g), m = mix(d.grip, d.tip, 0.55), u = unit(d.grip, d.tip), n = [-u[1], u[0]];
  await line(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45], 3);
  return true;
}
const awayFrom = (d, p, k = 60) => { const b = mix([d.body[0], d.body[1]], [d.body[2], d.body[3]], 0.5), u = unit(b, p); return [p[0] + u[0] * k, p[1] + u[1] * k]; };
async function strikeHand(g) { const d = await D(g); await line(g, [d.hand[0] - d.s * 50, d.hand[1] + 40], d.hand, 3); } // from in front and below: under his raised pole
async function strikePole(g) { const d = await D(g), m = mix([d.pole[0], d.pole[1]], [d.pole[2], d.pole[3]], 0.95), u = unit([d.pole[0], d.pole[1]], [d.pole[2], d.pole[3]]), n = [-u[1], u[0]]; await line(g, [m[0] + n[0] * 30, m[1] + n[1] * 30], [m[0] - n[0] * 30, m[1] - n[1] * 30], 3); }
async function strikePlate(g, z) { // the shoulder from above, the chest from behind, the thigh from behind and below: clear of his weapon
  const d = await D(g), c = d.plateAt[z].s, m = mix([c[0], c[1]], [c[2], c[3]], 0.5), from = z === 0 ? [m[0], m[1] - 70] : z === 1 ? [m[0] + d.s * 75, m[1] - 10] : [m[0] + d.s * 55, m[1] + 45]; await line(g, from, m, 3); }
async function strikeAt(g, p, above) { const d = await D(g); await line(g, above ? [p[0], p[1] - 70] : [p[0] + d.s * 80, p[1] - 40], p, 3); }

export default async function (t) {
  // 1: the road at three sizes: the student at the fourth stop, 44 px, clear of its moon, seals and scrolls; a tap reaches the duel; the stop's moon still begins the night
  for (const [w, h] of [[874, 402], [844, 390], [667, 375]]) {
    const tag = `${w}x${h}`, g = await t.boot({ slug: 'ronin', w, h, raw: v12() });
    await P(g, () => { E.setScene('journey'); return 1; }); await g.until(() => window.__engine.game.scenes.journey.road().on, 600); await g.frames(10);
    const r = await P(g, () => J.duelRect(E)), stop = await P(g, () => J.stopRect(3, E)), seals = await P(g, () => J.sealsRect(3, E));
    const clear = (a, b) => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
    t.ok(`${tag}: the student on the road is a target of 44 px or more, on screen`, r && r.w >= 44 && r.h >= 44 && r.x >= 0 && r.x + r.w <= w && r.y >= 0 && r.y + r.h <= h, JSON.stringify(r));
    t.ok(`${tag}: clear of the stop's moon and its seals`, r && clear(r, stop) && clear(r, seals), JSON.stringify({ r, stop, seals }));
    if (w === 844) {
      await g.tapRect(r); await g.until(() => window.__engine.sceneName === 'play', 300); await g.frames(2);
      t.ok('a tap on the student reaches the duel', (await scene(g)) === 'play' && !!(await D(g)), await scene(g));
      t.eq('the duel is the road down\'s ground, three hearts, empty bars, stage 1', await P(g, () => [E.game.scenes.play.state.night.id, geo.duel().lives, geo.duel().white, geo.duel().red, geo.duel().stage]), [4, 3, 0, 0, 1]);
      await P(g, () => { E.setScene('journey'); return 1; }); await g.until(() => window.__engine.game.scenes.journey.road().on, 600); await g.frames(10);
      await g.tapRect(await P(g, () => J.stopRect(3, E))); await g.until(() => window.__engine.sceneName === 'play', 600); await g.frames(2);
      t.eq('a tap on the stop\'s moon still begins night 4, no duel', await P(g, () => [E.game.scenes.play.state.night.id, !!S.duel]), [4, false]);
    }
    t.eq(`${tag}: no console errors`, g.errors(), []); await g.close();
  }

  // 2: the first try teaches: a stroke before the ring says TOO EARLY and costs nothing; the blow lands and costs nothing; a parry opens him long;
  // his hand fills white; a plate cracked twice flies; the body under it fills red; then the fight; duelSeen holds them; a second try shows none
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: v12() }); await duelFrom(g);
    t.eq('a v12 save loads as v13 with duels {} and duelSeen [] and nothing lost', await stored(g).then((s) => [s.__v, s.data.duelSeen, s.data.duels['4'].tries, s.data.wear, s.data.nights['3'].seals]), [13, [], 1, { sword: 'e1' }, { void: 'wind' }]);
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'wind' && d.t > 0.3; }, 400);
    let d = await D(g);
    t.eq('the first blow is the lesson\'s, slow (1.7 s), and it says WAIT', [d.tk, Math.round(d.wdur * 100) / 100, d.line && d.line[0]], ['lesson', 1.7, 'WAIT']);
    const m = mix(d.grip, d.tip, 0.55), u = unit(d.grip, d.tip), n = [-u[1], u[0]];
    await line(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45], 3);
    d = await D(g);
    t.ok('a stroke before the ring: TOO EARLY, he is exposed, no heart lost', d.word === 'TOO EARLY' && d.exp > 0 && d.lives === 3, JSON.stringify([d.word, d.exp, d.lives]));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'recover', 300); d = await D(g);
    t.ok('the lesson blow lands: TOO LATE, still three hearts', d.lives === 3 && (await LOG(g)).some((l) => /HIT \(practice/.test(l)), JSON.stringify([d.word, d.lives]));
    t.ok('the next blow is the lesson again (repeated until done)', await waitWin(g) && (await D(g)).tk === 'lesson', '');
    await g.frames(1); t.eq('in the window the line says NOW', (await D(g)).line[0], 'NOW');
    d = await D(g); { const m2 = mix(d.grip, d.tip, 0.55), u2 = unit(d.grip, d.tip), n2 = [-u2[1], u2[0]]; await line(g, [m2[0] - n2[0] * 45, m2[1] - n2[1] * 45], [m2[0] + n2[0] * 45, m2[1] + n2[1] * 45], 3); }
    d = await D(g);
    t.ok('a parry opens him long (the lesson\'s 7 s) and moves neither bar', d.open > 0 && d.openKind === 'lesson' && d.openDur === 7 && d.white === 0 && d.red === 0 && d.seen.parry, JSON.stringify([d.open, d.openKind, d.openDur, d.white, d.red]));
    t.eq('the shuriken took a parry\'s 0.15 (or a perfect\'s 0.3)', [0.15, 0.3].includes(Math.round(d.focus * 100) / 100), true);
    await quiet(g); t.eq('held open, the line says OPEN', (await D(g)).line[0], 'OPEN');
    await strikeHand(g); d = await D(g);
    t.eq('his hand while open: white rises by 2, red stays', [d.white, d.red, d.seen.white], [2, 0, true]);
    await parry(g); await quiet(g); d = await D(g);
    t.eq('the next lesson opening says ARMOUR (red, plates first)', [d.openKind, d.line && d.line[0]], ['lesson', 'ARMOUR']);
    await strikePlate(g, 0); d = await D(g);
    t.eq('a stroke on the shoulder plate cracks it and holds (2 strokes: 1 left), the lesson keeps him open', [d.plates[0].on, d.plates[0].hp, d.open > 0], [true, 1, true]);
    await quiet(g); t.eq('it says AGAIN', (await D(g)).line[0], 'AGAIN');
    await strikePlate(g, 0); d = await D(g);
    t.eq('the second stroke sends the shoulder plate flying', [d.plates[0].on, d.seen.plate], [false, true]);
    await parry(g); await quiet(g); d = await D(g);
    t.eq('then it says THE BODY', d.line && d.line[0], 'THE BODY');
    const sh = d.plateAt[0].s, at = mix([sh[0], sh[1]], [sh[2], sh[3]], 0.5), inside = await P(g, () => geo.duelSdf(arg[0], arg[1]), at);
    await strikeAt(g, at, true); d = await D(g);
    t.ok('his body where the shoulder plate was: red rises by 2; the lessons end', d.red === 2 && d.seen.body && inside <= 0, JSON.stringify([d.red, d.seen, inside, (await LOG(g)).slice(-3)]));
    t.eq('duelSeen holds the four lessons', (await stored(g)).data.duelSeen.slice().sort(), ['body', 'parry', 'plate', 'white']);
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'wind'; }, 600);
    t.ok('after them his blows are the fight\'s (stage 1, not the lesson)', ['chop', 'sweep'].includes((await D(g)).tk), (await D(g)).tk);
    t.eq('no heart was lost in the lessons', (await D(g)).lives, 3);
    await duelFrom(g); await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'wind', 600); d = await D(g);
    t.ok('a second try shows no lesson: the first blow is a chop at full speed, tries 2', d.tk === 'chop' && d.wdur === 0.95 && d.tries === 2 && (await stored(g)).data.duels['4'].tries === 2, JSON.stringify([d.tk, d.wdur, d.tries]));
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 3-6: the fight's rules, lessons passed (set up in the save)
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: v13(ALL) }); await duelFrom(g);
    await P(g, () => geo.duelSet({ plan: [] }));
    // 5a: his body while he is not open
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'idle'; }, 200);
    let d = await D(g); const b = mix([d.body[0], d.body[1]], [d.body[2], d.body[3]], 0.6);
    await strikeAt(g, b); d = await D(g);
    t.ok('a stroke at his body while he is not open bounces and exposes the ronin (0.4 s)', d.exp > 0.2 && d.n.bounce === 1 && d.white === 0 && d.red === 0, JSON.stringify([d.exp, d.n.bounce]));
    // 3: parry, then the pole (+1); parry alone moves nothing
    await g.frames(40); await parry(g); d = await D(g);
    t.ok('a parry in the fight opens him (0.6 s mid-string, 0.8 last, x1.5 when perfect) and moves no bar', d.open > 0 && [0.6, 0.8, 0.9, 1.2, 1.5, 2.25].includes(Math.round(d.openDur * 100) / 100) && d.white === 0 && d.red === 0, JSON.stringify([d.openKind, d.openDur]));
    await strikePole(g); d = await D(g);
    t.eq('parry, then his pole: white rises by 1', [d.white, d.red], [1, 0]);
    // 4: plates: the chest takes three, each in its own opening; a body stroke under a standing plate changes nothing
    let opens = 0;
    for (let k = 0; k < 3; k++) { await waitOpenEnd(g); if (await parry(g)) { opens++; await strikePlate(g, 1); } }
    d = await D(g);
    t.eq('the chest plate holds for two strokes and flies at the third', [opens, d.plates[1].on, d.n.plate], [3, false, 3]);
    await waitOpenEnd(g); await parry(g); d = await D(g);
    await g.frames(12); d = await D(g); // he settles in his knock-back
    // v0.30.1: a stroke that ends on his body under a plate, having met nothing else, rings (as it ends); one that goes on to a plate does not
    const seg = (x, y, s) => { const vx = s[2] - s[0], vy = s[3] - s[1], u = Math.max(0, Math.min(1, ((x - s[0]) * vx + (y - s[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - s[0] - vx * u, y - s[1] - vy * u); };
    const found = await P(g, () => { // searched in the page: a short stroke whose every point is clear of plate, fist and pole, and whose body points all lie under a standing plate
      const d = geo.duel(), sdf = geo.duelSdf, seg = (x, y, s) => { const vx = s[2] - s[0], vy = s[3] - s[1], u = Math.max(0, Math.min(1, ((x - s[0]) * vx + (y - s[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - s[0] - vx * u, y - s[1] - vy * u); };
      const near = (x, y) => { let z = 0, best = 1e9; d.plateAt.forEach((c, i) => { const v = seg(x, y, c.s) - c.r; if (v < best) { best = v; z = i; } }); return z; };
      const ok = (x, y) => d.plateAt.every((c, z) => !d.plates[z].on || seg(x, y, c.s) > c.r + 8) && Math.hypot(x - d.hand[0], y - d.hand[1]) > d.handR + 8 && seg(x, y, d.pole) > 16 && (sdf(x, y) > 0 || d.plates[near(x, y)].on);
      for (let u = -0.2; u <= 1.2; u += 0.04) for (let o = -40; o <= 40; o += 4) { const q = [d.body[0] + (d.body[2] - d.body[0]) * u + o, d.body[1] + (d.body[3] - d.body[1]) * u]; if (sdf(q[0], q[1]) > -3) continue;
        for (const v of [[0, -1], [d.s, 0], [-d.s, 0], [0, 1]]) { const from = [q[0] + v[0] * 36, q[1] + v[1] * 36]; if (Array.from({ length: 37 }, (_, j) => j / 36).every((k) => ok(from[0] + (q[0] - from[0]) * k, from[1] + (q[1] - from[1]) * k))) return [from, q]; } }
      return null; });
    const pt = found && found[1], from = found && found[0], red0 = d.red, c0 = d.n.clang;
    const open0 = d.open > 0; if (pt) { await line(g, from, pt, 3); await g.frames(2); d = await D(g); }
    t.ok('a stroke ending on his body under a standing plate, meeting nothing else, clangs as it ends and changes nothing', pt && d.red === red0 && d.n.clang === c0 + 1 && d.plates.every((q) => q.on || q.hp === 0), JSON.stringify([pt, open0, d.red, d.n.clang, d.plates, (await LOG(g)).slice(-2)]));
    await waitOpenEnd(g); await parry(g); d = await D(g);
    { const z = d.plates[0].on ? 0 : 2, c = d.plateAt[z].s, m = mix([c[0], c[1]], [c[2], c[3]], 0.5), b = mix([d.body[0], d.body[1]], [d.body[2], d.body[3]], 0.5), c1 = d.n.clang, p1 = d.n.plate;
      await line(g, b, m, 4); await g.frames(2); d = await D(g);
      t.ok('a stroke across his body on its way to a plate cracks the plate and does not ring ARMOUR FIRST', d.n.plate === p1 + 1 && d.n.clang === c1, JSON.stringify([d.n.plate, d.n.clang, d.word])); }
    // 5b: the feint fools; a knife cut from the air opens him
    await waitOpenEnd(g); await P(g, () => geo.duelSet({ plan: ['feint'] }));
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'feint' && d.t > 0.1; }, 600); d = await D(g);
    { const m = mix(d.grip, d.tip, 0.55), u = unit(d.grip, d.tip), n = [-u[1], u[0]]; await line(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45], 3); }
    d = await D(g); t.ok('a stroke at the feint fools him: exposed 0.8 s', d.n.fooled === 1 && d.exp > 0.5, JSON.stringify([d.n.fooled, d.exp]));
    await P(g, () => geo.duelSet({ inv: 5 })); // the feint's true blow may land meanwhile: he is made invulnerable for the rest (set directly)
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'idle', 600);
    await P(g, () => geo.duelSet({ plan: ['knife'] }));
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.kn.length > 0 && Math.abs(d.kn[0][0] - 437) < 80; }, 600); d = await D(g);
    { const k = d.kn[0], L = Math.hypot(k[2], k[3]), ux = k[2] / L, uy = k[3] / L, c = [k[0] + ux * 30, k[1] + uy * 30]; await line(g, [c[0] - uy * 40, c[1] + ux * 40], [c[0] + uy * 40, c[1] - ux * 40], 2); }
    d = await D(g); t.ok('a knife cut from the air opens him (0.55 s)', d.n.cuts === 1 && d.openKind === 'knife' && d.open > 0, JSON.stringify([d.n.cuts, d.openKind, d.open, (await LOG(g)).slice(-4)]));
    // 6: a whole string parried cleanly: the last opening is wide and counts double
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'idle' && !d.open; }, 600);
    await P(g, () => geo.duelSet({ plan: ['chop', 'chop'], inv: 0 })); d = await D(g); const w0 = d.white;
    await parry(g); await waitOpenEnd(g); await parry(g); d = await D(g);
    t.eq('both blows of a string parried cleanly: the last opening is wide (1.5 s or more), its strokes count double', [d.openKind, d.openDur >= 1.5, d.openVal], ['wide', true, 2]);
    await strikeHand(g); d = await D(g);
    t.eq('his hand in the wide opening: white rises by 4', d.white - w0, 4);
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // v0.30.1: a knife cut close to his fist reaches nothing else; the next stroke on his hand in its opening adds 2. A finished duel takes no pause.
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: v13(ALL) }); await duelFrom(g);
    await P(g, () => geo.duelSet({ plan: [], inv: 99 })); await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'idle', 300);
    await P(g, () => geo.duelSet({ plan: ['knife'] }));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().kn.length > 0, 600); let d = await D(g); const w0 = d.white;
    { const k = d.kn[0], c = [k[0] + k[2] * 0.02, k[1] + k[3] * 0.02]; await line(g, [c[0], c[1] - 50], [d.hand[0], d.hand[1] + 30], 3); } // across the knife by his fist, on through his fist
    d = await D(g);
    t.ok('a knife cut by his fist, the stroke going on through his fist: it opens him, white unchanged', d.n.cuts === 1 && d.openKind === 'knife' && d.open > 0 && d.white === w0, JSON.stringify([d.n.cuts, d.openKind, d.open, d.white, w0]));
    await strikeHand(g); d = await D(g);
    t.eq('the next stroke on his hand in that 0.55 s opening: white rises by 2', d.white - w0, 2);
    await P(g, () => { S.duel.white = 16; return 1; }); // white near full, directly
    await P(g, () => geo.duelSet({ plan: ['chop'] })); await parry(g); await strikeHand(g); d = await D(g);
    await P(g, () => { E.scene.onPause(E); return 1; }); // the page hidden, as the engine calls it
    t.eq('a finished duel: the page hidden opens no pause over its card', [d.over, await P(g, () => geo.paused())], ['spared', false]);
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 9, 10: the shuriken; the stages and the second stage's first new move shown alone
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: v13(['parry', 'white', 'plate', 'body', 'tap', 'sweep']) }); await duelFrom(g);
    await P(g, () => geo.duelSet({ plan: [] }));
    let f = 0; for (let k = 0; k < 2; k++) { await waitOpenEnd(g); await parry(g); f = (await D(g)).focus; }
    t.ok('the shuriken fills from parries (two: 0.3 to 0.6)', f >= 0.29 && f <= 0.61, f);
    await P(g, () => geo.duelSet({ focus: 1 })); // filled directly
    await waitOpenEnd(g); await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'idle', 300);
    const c = await P(g, () => geo.toScreen(437, 200)); await g.tap(c.x, c.y); await g.frames(10);
    let d = await D(g);
    t.ok('a tap with the shuriken full slows time and opens him once (1.1 s)', d.slow && d.ts < 0.5 && d.open > 0 && d.openKind === 'slow' && d.focus === 0, JSON.stringify([d.slow, d.ts, d.openKind, d.focus]));
    await strikeHand(g); d = await D(g); t.eq('a stroke in it counts as in any opening (hand: 2)', d.white, 2);
    while ((await D(g)).white < 6) { await waitOpenEnd(g); if (await parry(g)) await strikeHand(g); }
    d = await D(g); t.ok('white at a third (6 of 18): the next stage is due', d.stageUp === 2 || d.stage === 2, JSON.stringify([d.white, d.stageUp, d.stage]));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().stage === 2, 900);
    t.eq('stage 2 begins (a beat between: he steps back)', (await D(g)).stage, 2);
    await g.until(() => window.__engine.game.scenes.play.geo.duel().intro, 1500); d = await D(g);
    t.ok('the second stage\'s first new move is shown once alone, named, slower', ['thrust', 'feint', 'knife', 'cross'].includes(d.intro) && d.plan.length === 0, JSON.stringify([d.intro, d.plan, d.word]));
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 7, 8: the ends: spared, he falls, lost; the road's marks; AGAIN at once
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: v13(ALL) }); await duelFrom(g);
    await P(g, () => { S.duel.white = 16; return 1; }); // white filled near the end (16 of 18), directly
    await parry(g); await strikeHand(g); let d = await D(g);
    t.eq('white full: he is spared', [d.white, d.over, (await LOG(g)).slice(-3)], [18, 'spared', (await LOG(g)).slice(-3)]);
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400);
    t.eq('the save: duels[4].spared, one try', await stored(g).then((s) => [s.data.duels['4'].spared, s.data.duels['4'].fell, s.data.duels['4'].tries, s.data.duels['4'].best > 0]), [true, false, 1, true]);
    const R = await P(g, () => ({ a: P.againRect(E), m: P.menuRect(E) }));
    t.ok('the card\'s AGAIN and ROAD are 44 px targets on screen', [R.a, R.m].every((r) => r.w >= 44 && r.h >= 44 && r.x >= 0 && r.y + r.h <= 390), JSON.stringify(R));
    t.ok('the export holds this try: a header line, its blows, its totals', await g.ev(() => { const es = window.__engine.ledger.entries; return es.some((e) => e.k === 'duel' && /spared/.test(e.d.end)) && es.some((e) => e.k === 'duel_line') && es.some((e) => e.k === 'duel_totals'); }), '');
    await g.tapRect(R.m); await g.frames(3); await g.until(() => window.__engine.game.scenes.journey.road().on, 300); await g.frames(4);
    t.eq('ROAD goes to the road; it shows the white mark', [await scene(g), await P(g, () => [S.duel ? 1 : 0, JSON.parse(localStorage.getItem('game:ronin')).data.duels['4'].spared])], ['journey', [1, true]]);
    await duelFrom(g); await P(g, () => { S.duel.red = 16; S.duel.plates.forEach((q) => { q.on = false; }); return 1; }); // red near full (16 of 18), the plates gone, directly
    await parry(g); d = await D(g); const b = mix([d.body[0], d.body[1]], [d.body[2], d.body[3]], 0.5); await strikeAt(g, b); d = await D(g);
    t.eq('red full: he staggers', [d.red, d.ph], [18, 'stagger']);
    await g.frames(6); d = await D(g); await line(g, [b[0] + d.s * 60, b[1] - 70], [b[0] - d.s * 30, b[1] + 50], 3); d = await D(g);
    t.eq('one stroke through him: he falls', [d.over, d.dead], ['fell', true]);
    t.eq('the save: both spared and fell', await stored(g).then((s) => [s.data.duels['4'].spared, s.data.duels['4'].fell, s.data.duels['4'].tries]), [true, true, 2]);
    // 8: three hits: lost; AGAIN at once
    await duelFrom(g); await P(g, () => geo.duelSet({ plan: [] }));
    await g.until(() => window.__engine.game.scenes.play.geo.duel().over === 'lost', 3000); d = await D(g);
    t.eq('three blows taken: lost, no hearts', [d.over, d.lives, d.n.hits], ['lost', 0, 3]);
    await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400);
    const a = await P(g, () => P.againRect(E)); await g.tapRect(a);
    let k = 0; while (k < 60 && !(await P(g, () => !!(S.duel && !S.duel.over)))) { await g.frames(1); k++; }
    d = await D(g);
    t.ok('AGAIN starts a new try within a second: three hearts, empty bars', k <= 60 && d.lives === 3 && d.white === 0 && d.red === 0 && !d.over, JSON.stringify([k, d.lives, d.white, d.red]));
    t.eq('tries counts every try', (await stored(g)).data.duels['4'].tries, 4);
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 11: a night played before and after the duel is judged the same: the same seeded night 4, the same strokes at the same frames, the same result
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: v13(ALL) });
    const night = async () => {
      await P(g, () => { E.setScene('play'); return 1; }); await g.until(() => window.__engine.game.scenes.play.geo.art().five.spear.ok, 600); await g.frames(2);
      for (let i = 0; i < 24; i++) { await g.frames(25); const y = 200 + (i % 3) * 40, x = i % 2 ? 560 : 314; await line(g, [x - 60, y - 30], [x + 60, y + 30], 4); }
      return P(g, () => ({ kills: S.kills, home: S.disarms, bal: S.bal, lives: S.lives, score: S.score, parries: S.parries, men: S.fighters.length, exp: S.exposures || 0 }));
    };
    const before = await night(); await duelFrom(g); await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'wind', 400); await parry(g); await strikeHand(g); await g.frames(60);
    const after = await night();
    t.eq('night 4 before and after a duel: the same kills, sent home, number, hearts, score, parries and exposures', after, before);
    t.ok('and the night was a fight (strokes met men)', before.kills + before.home + before.parries + before.exp > 0, JSON.stringify(before));
    t.eq('no console errors', g.errors(), []); await g.close();
  }

  // 12: nothing important under a thumb, inside the safe area, at three sizes
  for (const [w, h] of [[874, 402], [844, 390], [667, 375]]) {
    const g = await t.boot({ slug: 'ronin', w, h, raw: v13(ALL) }); await duelFrom(g);
    const L = await P(g, () => { const v = P.view, sc = (x, y) => ({ x: x * v.s + v.ox, y: y * v.s + v.oy }), M = T.duel.bar, n = T.duel.need, l = sc(437 - M.mid - (n + 1) * M.gap, M.y), r = sc(437 + M.mid + (n + 1) * M.gap, M.y); return { l, r, top: sc(0, T.duel.mark[1]), pause: { x: E.w - 62 - E.safe.right } }; });
    t.ok(`${w}x${h}: the bars at the foot, inside the screen, clear of both thumbs' corners (120 px)`, L.l.x >= 120 && L.r.x <= w - 120 && L.l.y <= h - 14, JSON.stringify(L));
    t.eq(`${w}x${h}: no console errors`, g.errors(), []); await g.close();
  }
}
