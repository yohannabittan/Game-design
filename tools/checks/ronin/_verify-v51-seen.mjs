// v51 verifier (prd-v0.17): nights 2, 3 and 4 played hands-off with him unhurtable, at 844x390 (verify-v51-seen-small: 667x375). Sampled
// every 3 frames from what is drawn: every man whole on screen (head included) whenever he can strike or be struck; every blow (a strike)
// from a man whole on screen and cuttable for his whole wind-up; nobody appears mid-screen from nowhere; climbers: how long drawn but
// uncuttable, how long cuttable before the blow, and whether two come up at the same spot at once; men by way and side, and pile-ups
// (more than three standing men within 60 units); each night reaches dawn.
import { open, sample } from './_verify-v51-kit.mjs';

export async function seen(t, w, h) {
  const all = {};
  for (const n of [2, 3, 4]) {
    const g = await open(t, { w, h, n });
    const men = new Map(); let f = 0, dawn = false, pile = { max: 0, at: null };
    while (f < 5400) {
      await g.frames(3); f += 3;
      const s = await sample(g);
      if (s.dawn) { dawn = true; break; }
      for (const m of s.men) { if (!men.has(m.id)) men.set(m.id, { kit: m.kit, first: m.st, smp: [] }); men.get(m.id).smp.push({ ...m, now: s.now }); }
      const ground = s.men.filter((m) => !m.hid && !m.dis && !['climb', 'walkh', 'run', 'cr', 'leap'].includes(m.st));
      for (const side of [-1, 1]) { const xs = ground.filter((m) => Math.sign(m.x - 437) === side).map((m) => m.x).sort((a, b) => a - b); for (let i = 0; i < xs.length; i++) { let k = i; while (k + 1 < xs.length && xs[k + 1] - xs[i] <= 60) k++; if (k - i + 1 > pile.max) pile = { max: k - i + 1, at: +s.now.toFixed(1), side, xs: xs.slice(i, k + 1) }; } }
    }
    const whole = (b) => b && b[0] >= 1 && b[1] >= 1 && b[2] <= w - 1 && b[3] <= h - 1;
    const way = {}, topBad = [], strikeBad = [], nowhere = [], climbs = [], sideBad = [];
    for (const [id, m] of men) {
      const S0 = m.smp, kind = m.first === 'climb' ? 'climb' : ['walkh', 'run', 'cr'].includes(m.first) ? 'above' : 'walk';
      const g0 = S0.find((q) => !['walkh', 'run', 'cr', 'leap'].includes(q.st)) || S0[S0.length - 1], side = Math.sign(g0.x - 437) < 0 ? 'L' : 'R';
      const k = `${kind}:${side}`; way[k] = (way[k] || 0) + 1;
      const fd = S0.find((q) => q.box);
      if (fd && kind !== 'climb' && fd.box[0] > 3 && fd.box[2] < w - 3) nowhere.push({ id, kit: m.kit, kind, st: fd.st, box: fd.box.map(Math.round) });
      for (const q of S0) if (q.box && q.box[1] < 1) { topBad.push({ id, kit: m.kit, kind, st: q.st, hid: q.hid, top: +q.box[1].toFixed(1), x: q.x, y: q.y }); break; }
      for (const q of S0) if (q.box && !q.hid && !q.dis && ['tell', 'strike', 'cr'].includes(q.st) && !whole(q.box)) { sideBad.push({ id, kit: m.kit, kind, st: q.st, box: q.box.map(Math.round) }); break; }
      for (let i = 1; i < S0.length; i++) if (S0[i].st === 'strike' && S0[i - 1].st === 'tell') {
        const from = S0[i].now - S0[i].t - S0[i - 1].wt, win = S0.filter((q) => q.now >= from - 1e-6 && q.now <= S0[i].now);
        const bad = win.filter((q) => !whole(q.box) || q.hid);
        if (bad.length || !win.length || win[0].now - from > 0.06) strikeBad.push({ id, kit: m.kit, kind, at: +S0[i].now.toFixed(2), from: +from.toFixed(2), first: win[0] && +win[0].now.toFixed(2), bad: bad.slice(0, 2).map((q) => ({ st: q.st, hid: q.hid, box: q.box && q.box.map(Math.round) })) });
      }
      if (kind === 'climb') {
        const drawn = S0.find((q) => q.box), cut = S0.find((q) => !q.hid), up = S0.find((q) => q.st !== 'climb'), tell = S0.find((q) => q.st === 'tell'), strike = S0.find((q) => q.st === 'strike');
        const t0 = S0[0].now;
        climbs.push({ id, kit: m.kit, x: S0[0].x, t0: +t0.toFixed(2), drawn: drawn && +(drawn.now - t0).toFixed(2), cut: cut && +(cut.now - t0).toFixed(2), up: up && +(up.now - t0).toFixed(2), tell: tell && +(tell.now - t0).toFixed(2), strike: strike && +(strike.now - t0).toFixed(2), uncutDrawn: drawn && cut ? +(cut.now - drawn.now).toFixed(2) : null, cutToStrike: cut && strike ? +(strike.now - cut.now).toFixed(2) : null, t1: +(up ? up.now : t0 + 1.05).toFixed(2) });
      }
    }
    // climbers up at the same spot at once: two climbs overlapping in time within 30 units
    const stack = [];
    for (let i = 0; i < climbs.length; i++) for (let j = i + 1; j < climbs.length; j++) { const a = climbs[i], b = climbs[j]; if (Math.abs(a.x - b.x) < 30 && a.t0 < b.t1 && b.t0 < a.t1) stack.push([a.kit, a.x, a.t0, b.kit, b.x, b.t0]); }
    const cutDrawn = climbs.filter((c) => c.uncutDrawn != null).map((c) => c.uncutDrawn), c2s = climbs.filter((c) => c.cutToStrike != null).map((c) => c.cutToStrike);
    all[n] = { dawn, frames: f, men: men.size, way, pile, topBad: topBad.length, strikeBad: strikeBad.length, sideBad: sideBad.length, nowhere: nowhere.length, stack: stack.length,
      climb: { n: climbs.length, drawnUncut: cutDrawn.length ? [Math.min(...cutDrawn), Math.max(...cutDrawn)] : null, cutToStrike: c2s.length ? [Math.min(...c2s), Math.max(...c2s)] : null } };
    console.log(`    ${w}x${h} night ${n}: ` + JSON.stringify(all[n]));
    if (stack.length) console.log(`      climbers at one spot at once: ${JSON.stringify(stack.slice(0, 6))}`);
    if (nowhere.length) console.log(`      first drawn away from a side edge (not climbing): ${JSON.stringify(nowhere.slice(0, 4))}`);
    if (sideBad.length) console.log(`      not whole while he can strike or be struck: ${JSON.stringify(sideBad.slice(0, 4))}`);
    t.ok(`${w}x${h} night ${n}, hands-off and unhurtable: reaches dawn`, dawn, `frames ${f}`);
    t.ok(`${w}x${h} night ${n}: no living man's drawn figure ever runs off the top of the screen`, !topBad.length, JSON.stringify(topBad.slice(0, 4)));
    t.ok(`${w}x${h} night ${n}: every blow comes from a man whole on screen and cuttable for his whole wind-up`, !strikeBad.length, JSON.stringify(strikeBad.slice(0, 3)));
    t.ok(`${w}x${h} night ${n}: a man in his wind-up, strike or perched crouch is whole on screen`, !sideBad.length, JSON.stringify(sideBad.slice(0, 3)));
    t.ok(`${w}x${h} night ${n}: nobody first appears mid-screen (walkers and perched men come in at a side edge)`, !nowhere.length, JSON.stringify(nowhere.slice(0, 3)));
    t.ok(`${w}x${h} night ${n}: never more than three standing men within 60 units of each other on one side`, pile.max <= 3, JSON.stringify(pile));
    t.ok(`${w}x${h} night ${n}: no two men climb up at the same spot (within 30 units) at the same time`, !stack.length, JSON.stringify(stack.slice(0, 3)));
    t.eq(`${w}x${h} night ${n}: no console errors`, g.errors(), []);
    await g.close();
  }
  return all;
}
export default (t) => seen(t, 844, 390);
