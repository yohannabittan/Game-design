// v0.39 (prd-v0.39.md): the paintings go in. The five men walk in three paintings, 1, 2, 3, 2, a painting to each half step of ground; a
// stroke finds the same hand, steel and body whichever walking painting shows; the student's plates are paintings that lie inside the
// capsules that judge them, a stroke on each in a break cracks it; he rushes in for the overhead in his rush painting, lunges in for the
// thrust and is thrown back in his slide; with the new paintings blocked the game draws what it drew before. Set up directly (and said
// here): men placed and held (`marked`, his update waits) with a walking painting chosen by the ground he has covered (`wd`), the duel's
// next string (duelSet plan), the save (lessons passed). Strokes go through the input path.
import { duel } from './_kit.mjs';
import { v13, ALL } from './duel.mjs';

const KITS = ['slash', 'spear', 'brute', 'armor', 'heavy'];
const WALKS = ['walk', 'walk2', 'walk3'];
const NEW = ['swordsman-walk2', 'swordsman-walk3', 'spearman-walk2', 'spearman-walk3', 'brute-walk2', 'brute-walk3', 'armoured-walk2', 'armoured-walk3', 'heavy-walk2', 'heavy-walk3', 'spearman-rush', 'spearman-lunge', 'spearman-slide', 'plate-shoulder', 'plate-chest', 'plate-thigh'];
const geo = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function stroke(g, a, b, frames = 3) {
  const p = await g.ev(([a, b]) => { const G = window.__engine.game.scenes.play.geo; return [G.toScreen(a[0], a[1]), G.toScreen(b[0], b[1])]; }, [a, b]);
  await g.stroke(p[0].x, p[0].y, [[0, 0, 0], [frames, p[1].x - p[0].x, p[1].y - p[0].y]]);
}
const clear = (g) => geo(g, () => { S.fighters = []; S.shots = []; S.halves = []; S.parts = []; S.rn.exp = 0; S.inv = 99; S.hs = 0; return 1; });
// a man held (marked) as if walking, in walking painting pn: his ground covered (wd) stepped until that painting shows
const walker = (g, o) => geo(g, () => {
  const e = geo.spawn({ kit: arg.kit, s: 1 }); e.x = 437 + 175; e.speed = 0; e.gt = 99; e.marked = true; e.x0 = e.x - 0.5; e.wd = 0;
  for (let i = 0; i < 400 && geo.fpn(e) !== arg.pn; i++) e.wd += 1;
  const Wp = geo.fWeapon(e), b = geo.bodySeg(e), st = Wp.steel;
  return { id: e.id, pn: geo.fpn(e), hand: Wp.g, steel: st[Math.floor(st.length * 0.6)], chest: [(b[0] + 3 * b[2]) / 4, (b[1] + 3 * b[3]) / 4] };
}, o);
const after = (g, id) => geo(g, () => { const e = S.fighters.find((q) => q.id === arg); return { dead: !e || !!e.dead, dis: !!(e && e.disarmed), exp: S.rn.exp > 0 }; }, id);

export default async function (t) {
  // 1. on nights 3 and 5, a man walking in shows walk, walk2, walk3, walk2 in that order, one to each half step of ground (on the ground or
  // in a hop), and over a whole cycle his ground is his painted stride; standing, he shows his guard
  for (const night of [3, 5]) {
    const g = await duel(t, { w: 844, h: 390 });
    await geo(g, () => { E.save.set('lessonDone', true); geo.pickNight(arg); E.setScene('play'); P.state.waves = []; P.state.pending = []; P.state.wtimer = 1e9; P.state.inv = 99; P.state.kneel = null; return 1; }, night);
    await g.frames(2);
    await geo(g, () => { S.fighters = []; for (const [kit, x] of [['slash', -260], ['spear', -420], ['brute', 1130], ['armor', 1290], ['heavy', -580]]) { const e = geo.spawn({ kit, s: x < 437 ? -1 : 1 }); e.x = x; e.touchAt = -9; } window.__seq = {}; return 1; });
    for (let f = 0; f < 420; f++) {
      await g.frames(1);
      await geo(g, () => { for (const e of S.fighters) { const q = (window.__seq[e.kit] = window.__seq[e.kit] || []), p = geo.fpn(e), l = q[q.length - 1]; if (!l || l[0] !== p) q.push([p, Math.floor((e.wd || 0) / geo.wHalf(e)), e.state]); } return 1; });
    }
    const seq = await geo(g, () => window.__seq);
    for (const kit of KITS) {
      const s = seq[kit] || [], walks = s.filter((q) => WALKS.includes(q[0])), names = walks.map((q) => q[0]).filter((n, i, a) => !i || n !== a[i - 1]); // a stop in his guard between two of the same painting (queueing) is one
      let order = names.length >= 5;
      for (let i = 1; i < names.length; i++) { const a = names[i - 1], b = names[i]; if (!((a === 'walk' && b === 'walk2') || (a === 'walk2' && (b === 'walk3' || b === 'walk')) || (a === 'walk3' && b === 'walk2'))) order = false; }
      t.ok(`night ${night}: the ${kit} walks in walk, walk2, walk3, walk2 in turn (at least five changes)`, order, JSON.stringify(names.slice(0, 30)));
      const dw = []; for (let i = 2; i < walks.length; i++) if (s.indexOf(walks[i]) === s.indexOf(walks[i - 1]) + 1) dw.push(walks[i][1] - walks[i - 1][1]);
      t.ok(`night ${night}: the ${kit}'s paintings change once each half step of ground covered, so a cycle is his painted stride`, dw.length >= 3 && dw.every((d) => d === 1), JSON.stringify(dw));
    }
    await geo(g, () => { for (const e of S.fighters) { e.speed = 0; e.gt = 99; e.rush = false; } return 1; });
    await g.until(() => window.__engine.game.scenes.play.state.fighters.every((e) => !e.hopping), 120); await g.frames(20);
    const stand = await geo(g, () => S.fighters.filter((e) => e.state === 'adv').map((e) => e.kit + ':' + geo.fpn(e)));
    t.ok(`night ${night}: a man standing still shows his guard`, stand.length && stand.every((s) => s.endsWith(':guard')), JSON.stringify(stand));
    t.eq(`night ${night}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 2. a stroke on his hand, his steel and his chest gives the same result whichever walking painting shows, for each of the five
  {
    const g = await duel(t, { w: 844, h: 390 }), res = {};
    for (const kit of KITS) for (const pn of WALKS) for (const what of ['hand', 'steel', 'chest']) {
      await clear(g);
      const w = await walker(g, { kit, pn }), p = w[what];
      await stroke(g, [p[0] - 30, p[1] - 30], [p[0] + 30, p[1] + 30]); await g.frames(4);
      const r = await after(g, w.id); (res[`${kit} ${what}`] = res[`${kit} ${what}`] || []).push(w.pn + ':' + (r.dead ? 'dead' : r.dis ? 'disarmed' : r.exp ? 'bit back' : 'nothing'));
    }
    for (const k in res) { const outs = res[k].map((s) => s.split(':')[1]); t.ok(`the ${k} stroke gives the same result in walk, walk2 and walk3`, outs.every((o) => o === outs[0]) && res[k].map((s) => s.split(':')[0]).join() === WALKS.join(), JSON.stringify(res[k])); }
    t.eq('the strokes: no console errors', g.errors(), []);
    await g.close();
  }

  // 3. the student's plates are paintings, each lying inside the capsule that judges it (plus its pad) in every pose, at both facings
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: v13(ALL) });
    await geo(g, () => { E.setScene('play', { duel: true }); return 1; });
    await g.until(() => { const a = window.__engine.game.scenes.play.geo.art(); return a.five.spear.ok && a.plates.ok && a.dpose.ok && a.steps.spear.ok; }, 600);
    const out = await geo(g, () => {
      const D = S.duel, e = D.e, r = {};
      for (const side of [1, -1]) for (const pn of ['guard', 'walk', 'walk2', 'walk3', 'tell', 'strike', 'reel', 'rush', 'lunge', 'slide']) {
        e.s = side; e.f = -side; e.pose = pn; e.x = 437 + side * 150; e.y = 330;
        for (let z = 0; z < 3; z++) {
          const A = geo.plateArt(z), c = A.cap, seg = (p) => { const dx = c.s[2] - c.s[0], dy = c.s[3] - c.s[1], L = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - c.s[0]) * dx + (p[1] - c.s[1]) * dy) / L)); return Math.hypot(p[0] - c.s[0] - dx * u, p[1] - c.s[1] - dy * u); };
          const outN = A.pts.filter((p) => seg(p) > c.r + A.pad).length; r[`${side > 0 ? 'right' : 'left'} ${pn} ${['shoulder', 'chest', 'thigh'][z]}`] = [outN, A.pts.length];
        }
      }
      return r;
    });
    const bad = Object.entries(out).filter(([, v]) => v[0] > 0 || v[1] < 50);
    t.ok('every painted plate lies inside its capsule and pad, in all ten of his paintings, facing either way', !bad.length, JSON.stringify(bad));
    // 4. in a break, a stroke onto the middle of each painted plate cracks that plate
    for (let z = 0; z < 3; z++) {
      await geo(g, () => { const D = S.duel; D.ph = 'idle'; D.plates.forEach((q) => { q.on = true; q.hp = q.max; }); D.open = 0; return 1; });
      await geo(g, () => geo.duelSet({ plan: ['chop'], inv: 99, guard: 1 }));
      let opened = false;
      for (let k = 0; k < 600 && !opened; k++) { // parry his blow until his guard breaks
        const d = await geo(g, () => { const d = geo.duel(); return { win: d.win, ph: d.ph, open: d.open, toBlow: d.toBlow, grip: d.grip, tip: d.tip }; });
        if (d.open > 0) { opened = true; break; }
        if (d.win && !d.open && d.ph === 'swing' && d.toBlow > 0.12) { const m = [d.grip[0] + (d.tip[0] - d.grip[0]) * 0.55, d.grip[1] + (d.tip[1] - d.grip[1]) * 0.55], L = Math.hypot(d.tip[0] - d.grip[0], d.tip[1] - d.grip[1]), n = [-(d.tip[1] - d.grip[1]) / L, (d.tip[0] - d.grip[0]) / L]; await stroke(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45]); await geo(g, () => geo.duelSet({ plan: ['chop'], guard: 1 })); }
        else await g.frames(2);
        await geo(g, () => { S.rn.exp = 0; return 1; });
      }
      await g.until(() => window.__engine.game.scenes.play.geo.duel().openT > 0.35, 120);
      const before = await geo(g, () => { const D = S.duel, c = geo.plateArt(arg).cap; return { hp: D.plates[arg].hp, m: [(c.s[0] + c.s[2]) / 2, (c.s[1] + c.s[3]) / 2], s: D.e.s, open: D.open }; }, z);
      const from = z === 0 ? [before.m[0], before.m[1] - 70] : z === 1 ? [before.m[0] + before.s * 75, before.m[1] - 10] : [before.m[0] + before.s * 55, before.m[1] + 45];
      await stroke(g, from, before.m); await g.frames(4);
      const hp = await geo(g, () => S.duel.plates[arg].hp, z);
      t.ok(`in a break, a stroke onto the middle of the painted ${['shoulder', 'chest', 'thigh'][z]} plate cracks it`, opened && before.open > 0 && hp < before.hp, JSON.stringify({ opened, before, hp }));
    }
    t.eq('the plates: no console errors', g.errors(), []);
    await g.close();
  }

  // 5. he runs in for the overhead in his rush painting, lunges in for the thrust, and is thrown back in his slide when parried
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: v13(ALL) });
    await geo(g, () => { E.setScene('play', { duel: true }); return 1; });
    await g.until(() => { const a = window.__engine.game.scenes.play.geo.art(); return a.five.spear.ok && a.dpose.ok; }, 600);
    for (const [blow, want] of [['chop', 'rush'], ['thrust', 'lunge']]) {
      await geo(g, () => geo.duelSet({ plan: [arg], inv: 99 }), blow);
      const ok = await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'rush', 600);
      const pose = await geo(g, () => geo.duel().pose);
      t.ok(`his ${blow} begins with his run in, in his ${want} painting`, ok && pose === want, JSON.stringify({ ok, pose }));
      await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'idle'; }, 900);
    }
    await geo(g, () => geo.duelSet({ plan: ['chop'], inv: 99 }));
    let thrown = null;
    for (let k = 0; k < 600 && !thrown; k++) {
      const d = await geo(g, () => { const d = geo.duel(); return { win: d.win, ph: d.ph, toBlow: d.toBlow, grip: d.grip, tip: d.tip, pose: d.pose }; });
      if (d.ph === 'thrown') { thrown = d.pose; break; }
      if (d.win && d.ph === 'swing' && d.toBlow > 0.12) { const m = [d.grip[0] + (d.tip[0] - d.grip[0]) * 0.55, d.grip[1] + (d.tip[1] - d.grip[1]) * 0.55], L = Math.hypot(d.tip[0] - d.grip[0], d.tip[1] - d.grip[1]), n = [-(d.tip[1] - d.grip[1]) / L, (d.tip[0] - d.grip[0]) / L]; await stroke(g, [m[0] - n[0] * 45, m[1] - n[1] * 45], [m[0] + n[0] * 45, m[1] + n[1] * 45]); }
      else await g.frames(1);
    }
    t.eq('parried, he is thrown back in his slide painting', thrown, 'slide');
    t.eq('his poses: no console errors', g.errors(), []);
    await g.close();
  }

  // 6. with the sixteen new paintings blocked, the men walk in walk and guard as before, the student wears the drawn plates and takes his old
  // poses, and nothing errs
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: v13(ALL) });
    await g.page.route(`**/assets/{${NEW.join(',')}}.webp`, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' }));
    await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine);
    await geo(g, () => { E.setScene('play', { duel: true }); return 1; });
    await g.until(() => { const a = window.__engine.game.scenes.play.geo.art(); return a.five.spear.ok && a.plates.bad && a.dpose.bad && a.steps.spear.bad; }, 900);
    const ok = await geo(g, () => { const a = geo.art(); return Object.values(a.five).every((s) => s.ok) && a.plates.bad && a.dpose.bad && Object.values(a.steps).every((s) => s.bad); });
    t.ok('blocked: the five load, the sixteen new paintings fail', ok);
    await geo(g, () => geo.duelSet({ plan: ['chop', 'thrust'], inv: 99 }));
    const poses = new Set();
    for (let k = 0; k < 500; k++) { await g.frames(2); poses.add(await geo(g, () => geo.duel().pose)); }
    t.ok('blocked: he takes only his old paintings', [...poses].every((p) => ['guard', 'walk', 'tell', 'strike', 'reel'].includes(p)) && poses.has('walk'), JSON.stringify([...poses]));
    await geo(g, () => { E.save.set('lessonDone', true); geo.pickNight(4); E.setScene('play'); P.state.waves = []; P.state.pending = []; P.state.wtimer = 1e9; P.state.inv = 99; P.state.kneel = null; return 1; });
    await g.frames(2);
    await geo(g, () => { S.fighters = []; const e = geo.spawn({ kit: 'slash', s: -1 }); e.x = 150; e.touchAt = -9; window.__p = new Set(); return 1; });
    for (let f = 0; f < 90; f++) { await g.frames(1); await geo(g, () => { window.__p.add(geo.fpn(S.fighters[0])); return 1; }); }
    const wp = await geo(g, () => [...window.__p]);
    t.ok('blocked: a walking man shows walk and guard by turns, as before', wp.includes('walk') && wp.includes('guard') && !wp.includes('walk2'), JSON.stringify(wp));
    t.eq('blocked: no console errors', g.errors().filter((e) => !/not a picture|Failed to load|ERR_|webp/i.test(e)), []);
    await g.close();
  }
}
