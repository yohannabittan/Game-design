// The verifier's checks for Ronin v0.2 (prd-v0.2.md section 15), written from the acceptance list, plus the sloppy-thumb and
// edge cases that broke it. Stage units; a fighter is placed on an empty roof unless a check needs the waves.
import { run, RX, mid, across } from './_stroke-kit.mjs';
import { again } from './_kit.mjs';

export default async function (t) {
  // 3. a body cut kills each unarmoured kind, from either side of him, at the hips (clear of the weapon)
  {
    const g = await run(t);
    for (const kit of ['throw', 'throw', 'slash', 'spear', 'brute']) for (const dir of [1, -1]) {
      await g.S(() => { S.fighters = []; S.rn.exp = 0; return 1; });
      const id = await g.put(kit, RX + 190, { still: true }); await g.frames(1);
      const e = await g.f(id), y = e.body[1] - 14, x = e.body[0];
      await g.cut(dir > 0 ? [[x - 45, y], [x + 45, y]] : [[x + 45, y], [x - 45, y]], 3);
      await g.frames(8);
      const f = await g.f(id), r = await g.r();
      t.ok(`a hip cut ${dir > 0 ? 'from the ronin\'s side' : 'from behind'} kills the ${kit}`, !f || f.dead, `state ${f && f.state}, exposed ${r.exp}`);
    }
  }
  // 4. his blade in the swing (after the glint) parries: knocked back, the ronin not exposed, no heart lost
  {
    const g = await run(t);
    for (const kit of ['slash', 'heavy', 'brute']) {
      await g.S(() => { S.fighters = []; S.rn.exp = 0; S.inv = 0; return 1; });
      const id = await g.put(kit, RX + 120, { still: true, tell: 0.72 }); await g.frames(1);
      const e = await g.f(id), s = e.steel[0].s, tip = [s[0] + (s[2] - s[0]) * 0.85, s[1] + (s[3] - s[1]) * 0.85];
      await g.cut(across(s, tip, 26), 1); await g.frames(4);
      const f = await g.f(id), r = await g.r();
      t.ok(`a stroke on the ${kit}'s raised steel after the glint parries him`, f && (f.state === 'knock' || f.state === 'recover') && r.exp === 0 && r.lives === 3, `state ${f && f.state}, exposed ${r.exp.toFixed(2)}, hearts ${r.lives}`);
    }
  }
  // 5. steel before the glint exposes for that weapon's time; strokes then do nothing; a tap with a full shuriken still starts bullet time
  {
    const g = await run(t);
    for (const [kit, want] of [['slash', 0.5], ['spear', 0.7], ['heavy', 0.7], ['brute', 0.7]]) {
      await g.S(() => { S.fighters = []; S.rn.exp = 0; S.pk = null; S.ts = 1; return 1; });
      const id = await g.put(kit, RX + 140, { still: true, tell: 0.15 }); await g.frames(1);
      const e = await g.f(id), s = e.steel[0].s, tip = [s[0] + (s[2] - s[0]) * 0.9, s[1] + (s[3] - s[1]) * 0.9];
      await g.cut(across(s, tip, 24), 1);
      const r = await g.r();
      t.is(`steel on the ${kit} before the glint exposes the ronin for ${want} s`, r.exp, (v) => v > want - 0.1 && v <= want, `about ${want}`);
    }
    // while exposed: a stroke through a second fighter's body does nothing
    await g.S(() => { S.fighters = []; S.rn.exp = 0; S.inv = 9; return 1; });
    const a = await g.put('slash', RX + 140, { still: true, tell: 0.15 }), b = await g.put('throw', RX - 150, { still: true }); await g.frames(1);
    let e = await g.f(a); const s = e.steel[0].s; await g.cut(across(s, [s[0] + (s[2] - s[0]) * 0.9, s[1] + (s[3] - s[1]) * 0.9], 24), 1);
    const eb = await g.f(b), y = eb.body[1] - 14;
    await g.cut([[eb.body[0] + 45, y], [eb.body[0] - 45, y]], 2); await g.frames(2);
    t.ok('a body stroke while exposed does nothing', !(await g.f(b)).dead, '');
    await g.full(); await g.S(() => { S.rn.exp = 0.4; S.rn.expMax = 0.5; return 1; });
    await g.shu(2, 1); // v0.37: the shuriken is the button
    t.eq('exposed, a tap on the shuriken (full) starts bullet time', (await g.r()).pk, 'in');
  }
  // 6. a plate exposes, drops, and the next cut kills; the sash kills at once (the armoured samurai and, v0.8 Pack 37 step 3, the heavy's painted armour)
  {
    const g = await run(t);
    for (const [kit, plate, want] of [['armor', 'helm', 0.6], ['heavy', 'mask', 0.8]]) { // v0.8: the heavy's mask, from in front and above (from behind, his mane is body and meets the stroke first: prd-v0.8 2b)
      await g.S(() => { S.fighters = []; S.rn.exp = 0; S.inv = 9; return 1; });
      const id = await g.put(kit, RX + 190, { still: true }); await g.frames(1);
      const e = await g.f(id), c = e.plates.find((p) => p.id === plate).s;
      const m = [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2];
      await g.cut(kit === 'heavy' ? [[m[0] - 55, m[1] - 20], [m[0] + 4, m[1] + 2]] : [[c[0] + 50, c[1]], [c[0] - 30, c[1]]], 2);
      const r = await g.r(), f = await g.f(id);
      t.ok(`the ${kit}'s ${plate} bounces the stroke and drops`, r.exp > want - 0.1 && !f.pl.includes(plate) && f.cracked, `exposed ${r.exp.toFixed(2)}, plates ${f.pl}`);
      await g.S(() => { S.rn.exp = 0; const e = S.fighters[0]; e.state = 'adv'; e.speed = 0; e.gt = 1e9; e.x = 437 + 190; return 1; }); await g.frames(1);
      const f2 = await g.f(id), y2 = (f2.body[1] + f2.body[3]) / 2;
      await g.cut([[f2.body[0] + 45, y2], [f2.body[0] - 45, y2]], 2); await g.frames(8);
      const f3 = await g.f(id); t.ok(`once cracked, a chest cut kills the ${kit}`, !f3 || f3.dead, `state ${f3 && f3.state}`);
      await g.S(() => { S.fighters = []; S.rn.exp = 0; return 1; });
      const id2 = await g.put(kit, RX + 190, { still: true }); await g.frames(1);
      const f4 = await g.f(id2), sh = await g.S(() => geo.sash(S.fighters.find((e) => e.id === arg)), id2), ys = sh ? sh[1] : f4.body[1] - 14; // v0.8: the sash drawn on his painting
      await g.cut([[f4.body[0] + 45, ys], [f4.body[0] - 45, ys]], 2); await g.frames(8);
      const f5 = await g.f(id2); t.ok(`a sash cut kills the ${kit} at once`, (!f5 || f5.dead) && (await g.r()).exp === 0, `state ${f5 && f5.state}`);
    }
  }
  // 7. the halberd's pole: never punished, leaves a stump
  {
    const g = await run(t);
    const id = await g.put('spear', RX + 190, { still: true }); await g.frames(1);
    const e = await g.f(id); await g.cut(across(e.pole, mid(e.pole), 30), 2);
    const r = await g.r(), f = await g.f(id);
    t.ok('a cut on the halberd\'s pole disarms him and does not expose the ronin', f.disarmed && r.exp === 0 && r.lives === 3, `disarmed ${f.disarmed}, exposed ${r.exp}`);
  }
  // 8. a thrown kunai is cut out of the air; one that isn't costs a heart
  {
    const g = await run(t);
    const id = await g.put('throw', RX + 240, { still: true, tell: 0.99 });
    await g.until(() => window.__engine.game.scenes.play.state.shots.length > 0, 60);
    await g.frames(12);
    const k = await g.S(() => ({ x: S.shots[0].x, y: S.shots[0].y }));
    await g.cut([[k.x - 25, k.y - 35], [k.x - 25, k.y + 35]], 1); await g.frames(2);
    const r = await g.r(); t.ok('a kunai cut out of the air scores and costs nothing', r.lives === 3 && r.score > 0, JSON.stringify(r));
    await g.S(() => { const e = S.fighters[0]; e.state = 'tell'; e.st = e.wt; S.inv = 0; return 1; });
    await g.frames(90);
    t.eq('a kunai not cut costs a heart', (await g.r()).lives, 2);
  }
  // 9 and 10. six clean kills fill it; it waits for a tap; bullet time brings no new fighters; a blade stops the stroke; v0.11: the line's length is not limited;
  // then the replay, the sheathe, the fall, and the score
  {
    const g = await run(t);
    for (let i = 0; i < 6; i++) {
      const id = await g.put('throw', RX + 190, { still: true }); await g.frames(1);
      const e = await g.f(id), y = e.body[1] - 14; await g.cut([[e.body[0] + 45, y], [e.body[0] - 45, y]], 2); await g.frames(10);
    }
    let r = await g.r(); t.eq('six clean kills fill the shuriken', r.focus, 1);
    await g.frames(180); t.eq('a full shuriken waits', (await g.r()).focus, 1);
    await g.S(() => { S.waves = [{ items: [{ kit: 'throw', s: 1, arr: 'walk', d: 0, j: 0.5, seed: 3 }], gap: 1 }]; S.wi = 0; S.wtimer = 0.05; return 1; });
    const a = await g.put('slash', RX + 200, { still: true }), b = await g.put('throw', RX - 200, { still: true });
    await g.shu(); r = await g.r();
    t.eq('a tap starts bullet time', r.pk, 'in');
    await g.frames(200); r = await g.r();
    t.ok('bullet time brings no new fighters', r.wi === 0 && r.n === 2, `wave ${r.wi}, fighters ${r.n}`);
    // a stroke at the swordsman's katana first: it stops on the blade
    const ea = await g.f(a), s = ea.sw;
    await g.cut([[s[0] - 20, s[1] - 30], [s[0] - 20, s[1] + 30]], 3);
    r = await g.r(); t.ok('a blade stops the bullet-time stroke, cuts nobody, and the clang ends bullet time (v0.4 A3)', r.pk === 'fall' && r.marks === 0, JSON.stringify(r));
    await g.frames(100); await g.S(() => { S.focus = 1; return 1; }); await g.shu(); await g.frames(40);
    // cut the ninja, then a long scribble: v0.11 A2b, the line's length ends nothing; the seconds do
    const eb = await g.f(b), y = eb.body[1] - 14;
    await g.cut([[eb.body[0] + 40, y], [eb.body[0] - 40, y]], 3);
    r = await g.r(); t.eq('a bullet-time stroke through a body marks him', r.marks, 1);
    const s0 = r.score, zig = []; for (let i = 0; i < 40; i++) zig.push([RX - 300 + (i % 2) * 120, 30 + i * 2]);
    await g.cut(zig, 1); r = await g.r();
    t.ok('a long bullet-time scribble (about 4800 units) ends nothing: bullet time draws on (v0.11 A2b)', r.pk === 'draw', `phase ${r.pk}`);
    const phases = [];
    for (let i = 0; i < 900; i++) { const q = await g.r(); if (phases[phases.length - 1] !== q.pk) phases.push(q.pk); if (!q.pk && i > 5) break; await g.frames(1); }
    r = await g.r();
    t.ok('bullet time ends in the replay, the sheathe, the fall, and the score counts', ['zip', 'rest', 'fall', null].every((p) => phases.includes(p)) && r.score > s0 && r.kills >= 7, `phases ${phases}, score ${s0} -> ${r.score}`);
  }
  // 11. nothing hurts the ronin without an arrival and a tell he could see coming: a swordsman, brute or heavy far off, his steel clipped
  // as he walks in, closes the distance visibly (no snap), and a blow only lands from within its reach
  {
    const g = await run(t);
    for (const kit of ['slash', 'brute', 'heavy']) {
      await g.S(() => { S.fighters = []; S.rn.exp = 0; S.lives = 3; S.inv = 0; return 1; });
      const id = await g.put(kit, RX + 330, { still: true }); await g.frames(1);
      const reach = await g.ev((id) => { const P = window.__engine.game.scenes.play, T = window.__engine.game.TUNING, e = P.state.fighters.find((f) => f.id === id); return T.attacks[e.atk].range * e.sc + T.move.reach; }, id); // his own size: grown men reach further
      const e = await g.f(id), s = e.steel.find((w) => w.w !== 'kunai').s, m = mid(s);
      await g.cut(across(s, m, 40), 2);
      const r0 = await g.r();
      let lost = false, at = 0, px = (await g.f(id)).x, jump = 0, close = 1e9;
      for (let i = 0; i < 120 && !lost; i++) {
        await g.frames(1); const f = await g.f(id), r = await g.r(); if (!f) break;
        jump = Math.max(jump, Math.abs(f.x - px)); px = f.x; close = Math.min(close, Math.abs(f.x - RX));
        if (r.lives < 3) { lost = true; at = Math.abs(f.x - RX); }
      }
      t.ok(`the ${kit} whose steel you clip far off walks or lunges in, with no snap`, r0.exp > 0 && jump < 12 && close < reach, `exposed ${r0.exp.toFixed(2)}, biggest step ${jump.toFixed(1)}, closest ${Math.round(close)}`);
      t.ok(`the ${kit} whose steel you clip far off cannot hurt you from out of reach`, !lost || at <= reach, `a heart lost from ${Math.round(at)} units away (reach ${Math.round(reach)})`);
    }
    // a blow begun out of reach whiffs
    await g.S(() => { S.fighters = []; S.rn.exp = 0; S.lives = 3; S.inv = 0; return 1; });
    await g.put('slash', RX + 200, { still: true, tell: 0.99 }); await g.frames(40);
    t.eq('a slash from 200 units away whiffs', (await g.r()).lives, 3);
  }
  // sloppy thumbs: a tap that wobbles 3 px
  {
    const g = await run(t);
    let id = await g.put('slash', RX + 200, { still: true }); await g.frames(1);
    let e = await g.f(id); await g.press(e.body[0], (e.body[1] + e.body[3]) / 2, 3, 1); await g.frames(8);
    let f = await g.f(id);
    t.ok('a tap (3 px wobble) on a fighter does nothing (PRD 4: a tap at any other time does nothing)', f && !f.dead, 'the tap cut him in two; the ronin never swung');
    await g.S(() => { S.fighters = []; S.rn.exp = 0; return 1; });
    id = await g.put('slash', RX + 200, { still: true }); await g.full(); await g.frames(1);
    e = await g.f(id); await g.press(e.body[0], (e.body[1] + e.body[3]) / 2, 3, 1);
    let r = await g.r();
    t.ok('v0.37: with a full shuriken, a wobbly tap on a fighter neither kills him nor starts bullet time (only the shuriken does)', r.pk === null && !(await g.f(id)).dead, `kills ${r.kills}, bullet time ${r.pk}`);
    await g.shu(3, 1); r = await g.r();
    t.ok('with a full shuriken, a wobbly tap on the shuriken starts bullet time', r.pk === 'in', `bullet time ${r.pk}`);
    await g.S(() => { S.fighters = []; S.rn.exp = 0; S.pk = null; S.ts = 1; S.focus = 1; return 1; });
    id = await g.put('slash', RX + 200, { still: true }); await g.frames(1);
    e = await g.f(id); const m = mid(e.sw); await g.press(m[0], m[1], 2, 2);
    r = await g.r();
    t.ok('v0.37: with a full shuriken, a wobbly tap near a katana does not clank and does not start bullet time', r.pk === null && r.exp === 0, `exposed ${r.exp.toFixed(2)}, bullet time ${r.pk}`);
  }
  // bullet time with everyone cut: the replay should not wait out the clock
  {
    const g = await run(t);
    const a = await g.put('throw', RX + 150, { still: true }), b = await g.put('throw', RX - 150, { still: true });
    await g.full(); await g.frames(1); await g.shu();
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const ea = await g.f(a), y = (ea.body[1] + ea.body[3]) / 2;
    await g.cut([[RX - 220, y], [RX + 220, y]], 8);
    let n = 0; while ((await g.r()).pk === 'draw' && n < 600) { await g.frames(1); n++; }
    t.ok('with every fighter cut, the replay starts within a second', n < 60, `the slowed night waits ${(n / 60).toFixed(1)} s more with nothing left to cut`);
  }
  // the last heart lost in bullet time: what was cut still replays, sheathes, falls and scores, then the run ends
  {
    const g = await run(t);
    await g.S(() => { S.lives = 1; S.inv = 0; S.score = 40; return 1; });
    const a = await g.put('throw', RX - 150, { still: true }); await g.put('slash', RX + 70, { still: true, tell: 0.5 });
    await g.full(); await g.frames(1); await g.shu();
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const ea = await g.f(a), y = ea.body[1] - 14;
    await g.cut([[ea.body[0] + 40, y], [ea.body[0] - 40, y]], 3);
    const phases = []; let r = await g.r(), atOver = null;
    for (let i = 0; i < 900 && !r.over; i++) { await g.frames(1); r = await g.r(); if (phases[phases.length - 1] !== r.pk) phases.push(r.pk); }
    atOver = await g.S(() => ({ ts: S.ts, lastBT: S.lastBT, kills: S.kills }));
    t.ok('the last heart in bullet time still gets the replay, the sheathe and the fall, then the run ends', r.over && r.lives === 0 && ['zip', 'rest', 'fall'].every((p) => phases.includes(p)) && phases.indexOf('fall') < phases.length, `phases ${phases}, over ${r.over}`);
    t.ok('and what was cut still scores', atOver.kills === 1 && atOver.lastBT === 1 && r.score > 40 && atOver.ts === 1, JSON.stringify({ ...atOver, score: r.score }));
  }
  // 12. three hearts end it; 60 s end it; "again" retries; the best survives a reload; a v0.1 save starts fresh
  {
    const g = await run(t);
    await g.S(() => { S.score = 77; S.lives = 1; S.inv = 0; return 1; });
    await g.put('slash', RX + 70, { still: true, tell: 0.99 }); await g.until(() => window.__engine.game.scenes.play.state.over, 60);
    let r = await g.r(); t.ok('the last heart ends the run', r.over && r.lives === 0, JSON.stringify(r));
    await g.press(RX, 200); t.ok('a tap too soon after the end does not retry', (await g.r()).over, '');
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.now - S.overAt > window.__engine.game.TUNING.over.wait; }, 900); await again(g); r = await g.r(); // v0.4 B: once the ending has played; v0.11: on the dawn's "again"
    t.ok('"again" retries', !r.over && r.lives === 3 && r.score === 0 && r.best === 77, JSON.stringify(r));
    const stored = await g.ev(() => localStorage.getItem('game:ronin'));
    const g2 = await t.boot({ lean: true, slug: 'ronin', w: 667, h: 375, raw: JSON.parse(stored) });
    t.eq('the best survives a reload', await g2.ev(() => (window.__engine.save.get('nights', {})[4] || {}).best), 77); // v0.6: per night
    const g3 = await t.boot({ lean: true, slug: 'ronin', w: 667, h: 375, raw: { __v: 1, data: { bestChain: 14, bestTime: 41.5, __muted: true } } });
    const d3 = await g3.ev(() => ({ best: window.__engine.save.get('best', 0), chain: window.__engine.save.get('bestChain', null) }));
    t.ok('a v0.1 save loads and starts fresh', d3.best === 0 && d3.chain === null, JSON.stringify(d3));
    await g3.ev(() => window.__engine.setScene('play')); await g3.frames(120);
    const g4 = await run(t, { w: 667, h: 375 });
    await g4.S(() => { S.clock = 0.05; return 1; }); await g4.frames(6);
    t.ok('60 seconds end the run', (await g4.r()).over, '');
  }
}
